"""Rebuild the three search indexes from the included books, without changing their rules."""
from pathlib import Path
from html.parser import HTMLParser
import re,json
ROOT=Path(__file__).resolve().parent.parent
class Text(HTMLParser):
 def __init__(self):super().__init__();self.parts=[];self.skip=0
 def handle_starttag(self,tag,attrs):
  if tag in ('script','style','svg'):self.skip+=1
 def handle_endtag(self,tag):
  if tag in ('script','style','svg'):self.skip=max(0,self.skip-1)
 def handle_data(self,s):
  if not self.skip:self.parts.append(s)
def plain(s):
 p=Text();p.feed(s);return ' '.join(' '.join(p.parts).split())
def strings(v):
 if isinstance(v,str):return [v]
 if isinstance(v,list):return sum((strings(x) for x in v),[])
 if isinstance(v,dict):return sum((strings(x) for k,x in v.items() if k not in ('id','start','end','image','img','src')),[])
 return []
items=[]
for c in json.loads((ROOT/'regras.json').read_text()):
 text=plain(' '.join(strings(c)))
 excerpt=plain(c.get('subtitle') or ' '.join(strings(c.get('intro') or c.get('paragraphs') or []))).replace('## ','')
 items.append(dict(system='heartsoul',title=c['title'],url='livro-de-regras.html#/'+c['id'],text=text,excerpt=(excerpt[:180]+'…') if len(excerpt)>180 else excerpt))
sh=(ROOT/'shinigamis-hollows/index.html').read_text()
pages=list(re.finditer(r'<div class="page(?: fxs)?" id="p-([^\"]+)"[^>]*>',sh))
titles={'sistema':'Sistema e fundamentos','regras':'Regras gerais e combate','shinigamis':'Shinigamis: técnicas e transformações','kido':'Kidō: Hadō, Bakudō e Kaidō','mundo':'Mundo espiritual','hollows':'Hollows e Arrancars','fullbringers':'Fullbringers','quincys':'Quincys: anomalias e técnicas'}
for i,p in enumerate(pages):
 key=p.group(1)
 if key not in titles:continue
 text=plain(sh[p.end():pages[i+1].start() if i+1<len(pages) else len(sh)])
 items.append(dict(system='shinigamis',title=titles[key],url='shinigamis-hollows/index.html#'+key,text=text,excerpt=text[:175]+'…'))
murim=(ROOT/'murim/index.html').read_text()
for title,hash_,start,end in [('Destinos de origem','#destinos','<div id="p-dest">','<section id="p-sis"'),('Cultivo, treinamento e calculadoras','#sistema','<section id="p-sis"','<section id="p-mat"'),('Materiais e metais','#materiais','<section id="p-mat"','<button id="top"')]:
 text=plain(murim[murim.index(start):murim.index(end)])
 desc={'#destinos':'Consulte e sorteie destinos, filtre por raridade, atributos e efeitos.','#sistema':'Reinos de cultivo, requisitos de evolução, treinamento e calculadoras de Qi.','#materiais':'Catálogo de materiais, metais, madeiras, pedras, cristais e essências.'}[hash_]
 items.append(dict(system='murim',title=title,url='murim/index.html'+hash_,text=text,excerpt=desc))
from urllib.parse import quote
legacy=0
for item in items:
 slug=item['url'].split('/')[-1]
 if slug in ('equipamentos55','encantamentos55','criaturas56','anatomia56','encontros56','recompensas56','classes57','formas57','afinidades58','elementos58','invocacoes58','vinculos58','marcas58','pactos58','mesa58','comercio59','viagem59','sobrevivencia59','reputacao59','sobrevivencia67'):
  id_='book-'+slug
 else:
  id_='book-'+str(legacy)
  legacy+=1
 item.update(id=id_,category='Capítulos')
items.extend(json.loads((ROOT/'scripts/catalogos.json').read_text()))
# Raças, antecedentes e categorias de traços aparecem como resultados próprios.
kinds={'racas':'Raças','antecedentes':'Antecedentes','tracos-catalogo':'Traços'}
for c in json.loads((ROOT/'regras.json').read_text()):
 if c['id'] not in kinds: continue
 for s in c['subsections']:
  text=plain(' '.join(strings({k:v for k,v in s.items() if k!='icon'})))
  body=plain(s.get('desc') or ' '.join(strings(s.get('paragraphs') or [])))
  items.append(dict(id=f"hs-{c['id']}-{s['id']}",system='heartsoul',category=kinds[c['id']],title=s['title'],url=f"livro-de-regras.html#/{c['id']}/{s['id']}",text=text,excerpt=body[:180]+('…' if len(body)>180 else '')))
for var,end,key,title in [('D','const fold=','destinos','Destinos de origem'),('MD','const ND=','materiais','Metais'),('ND','const CT=','materiais','Materiais')]:
 raw=murim.split('const '+var+'={',1)[1].split(end,1)[0]
 for rarity,block in re.findall(r'(\w+):`([^`]+)`',raw):
  for n,line in enumerate(block.strip().splitlines()):
   fields=line.split('|')
   if len(fields)<2:continue
   name=fields.pop(0).strip()
   text=' · '.join(fields)
   items.append(dict(id=f'{var}-{rarity}-{n}',category=title,system='murim',title=name,rarity=rarity.capitalize(),text=text,excerpt=text[:180],url='murim/index.html?buscar='+quote(name)+'#'+key))
assert len(set(i['id'] for i in items))==len(items)
for system in ('heartsoul','shinigamis','murim'):
 rows=[item for item in items if item['system']==system]
 assert rows
 (ROOT/'shared'/f'library-{system}.json').write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n')
 print(system,len(rows))
