// Run with a local HTTP server at the site root. Reads the same adapters as the editor.
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 const base=process.argv[2]||'http://localhost:8000/';
 await p.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 await p.goto(base+'shinigamis-hollows/index.html#kido');
 if(!await p.evaluate(()=>!!window.SHCat))await p.addScriptTag({url:base+'shinigamis-hollows/catalogos.js'});
 const book=fs.readFileSync('shinigamis-hollows/index.html','utf8');
 const racial=fs.readFileSync('shinigamis-hollows/raciais.js','utf8');
 const sources=Function(racial.match(/var fontes = \{[\s\S]*?\n  \};/)[0]+'return fontes;')();
 const bundle=await p.evaluate(sources=>{
 const guides={shTable:document.getElementById('shTable').outerHTML};
 for(const [k,[page,title]] of Object.entries(sources)){
 const e=document.querySelector('#p-'+page+' > .blk[data-t="'+title+'"]')?.cloneNode(true);
 if(!e)continue;
 e.querySelectorAll('script,.tool,.gav-bar').forEach(el=>el.remove());
 e.querySelectorAll('img[src]').forEach(img=>{const src=img.getAttribute('src');if(!src.includes(':'))img.setAttribute('src','shinigamis-hollows/'+src)});
 guides[k]=e.outerHTML;
 }
 const aspects=SHAsp.nomes.map(n=>[n,SHAsp.cartao(n).replace('src="art/','src="shinigamis-hollows/art/'),SHAsp.texto(n)]);
 const fb=Object.fromEntries(SH_DADOS.FB.map(t=>[t[0],SH_DADOS.fbParametros(t[3],t[0])]));
 return JSON.stringify({guides,aspects,fb,d:SH_DADOS});
 },sources);
 const between=(start,end)=>{const i=book.indexOf(start),j=book.indexOf(end,i);if(i<0||j<0)throw Error(start);return book.slice(i,j+end.length)};
 const runtime=[
 between('var RAR=[[',';'),between('(window.SH_DADOS=window.SH_DADOS||{}).sortearAnomalia','\n};'),
 between('var mod = window.SHModificador','};'),between('var clamp = function (v, lo, hi) {','};'),
 between('var PRESS = [','{}).pressao = pressao;'),between('var KIDO_COST = [','kidoPeso: concentrationWeight });')];
 fs.writeFileSync('shared/spirit-data.js',`// Gerado por scripts/catalogs.cjs a partir das regras do livro.
(()=>{
const {guides,aspects,fb,d}=${bundle};
window.SH_DADOS=d;
d.fbParametros=(_,numero)=>fb[numero];
window.spiritGuides=guides;
window.SHAsp={nomes:aspects.map(a=>a[0]),cartao:n=>aspects.find(a=>a[0]===n)?.[1]||'',texto:n=>aspects.find(a=>a[0]===n)?.[2]||''};
${runtime.join('\n')}
})();`);
 const data=await p.evaluate(()=>Object.entries(SHCat.CATS).flatMap(([key,c])=>c.linhas().map(x=>{
 const id=key+'-'+x.i, info=[x.sub,...(x.tags||[])].filter(Boolean).join(' · ');
 const text=[x.efeito,x.desc,x.extra].filter(Boolean).join('\n');
 return {id,system:'shinigamis',category:c.titulo,key,n:x.i,title:x.nome,info,text,excerpt:text.slice(0,175),rarity:key==='an'?x.f1:'',url:'biblioteca.html?item='+id};
 })));
 for(const [k,c] of Object.entries(await p.evaluate(()=>Object.fromEntries(Object.entries(SHCat.CATS).map(([k,c])=>[k,c.linhas().length])))))console.log(k,c);
 if(data.filter(i=>i.key==='hado'||i.key==='bakudo').length!==198||data.length<900)throw Error('Catálogos incompletos');
 fs.writeFileSync("shared/spirit-rules.js","window.SH_DADOS="+JSON.stringify(await p.evaluate(()=>({shinigami:SH_DADOS.shinigami,CLASSES_ZAN:SH_DADOS.CLASSES_ZAN})))+";");
 fs.writeFileSync('scripts/catalogos.json',JSON.stringify(data));
 }finally{await b.close()}
})()
