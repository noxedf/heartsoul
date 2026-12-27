const assert=require('node:assert/strict');
global.window=global;
require('../js/data/traits.js');
require('../js/catalog59.js');
const general=Object.entries(HEARTSOUL_TRAITS);
const book=require('../regras.json').find(c=>c.id==='tracos-catalogo');
const index=require('../shared/library-heartsoul.json').find(c=>c.title==='Catálogo de Traços');
let counts=[];
for(const [cat,group] of general){
 if(!cat.endsWith('_malign'))continue;
 counts.push(group.items.length);
 for(const t of group.items){
  assert.match(t.desc,/^Ônus · .+ Bônus · .+$/,t.name);
  assert(index.text.includes(t.desc),t.name);
  assert(book.subsections.some(g=>g.paragraphs.includes(t.name+' (Custo: '+t.cost+'): '+t.desc)),t.name);
  assert.equal(Catalog59.text(t.desc),t.desc);
 }
}
assert.deepEqual(counts,[32,32,57]);
const desc='Algo sombrio deixou sua marca em você, concedendo poder a um preço. +2 em todos os atributos, exceto Vontade. Sempre que causar dano a um inimigo, recupera 3 PV. Sofre -2 em testes de Vontade contra influências demoníacas e efeitos de medo.';
const raw={attributes:{vontade:10,forca:10,velocidade:8,carisma:8},extraTraits:[{name:'Marca do Abismo',desc}],scores57:{velocidade:10},pack55:{forca:12,constituicao:3},controlMods49:{velocidade:2}};
const s=Catalog59.migrate(raw);
assert.deepEqual(s.attributes,raw.attributes);
assert.equal(raw.extraTraits[0].desc,desc);
assert.equal(s.scores57.forca,12);
assert.equal(s.scores57.vontade,10);
assert.equal(s.scores57.velocidade,10);
assert.equal(s.controlMods49.velocidade,2);
assert.equal(s.pack55.constituicao,3);
assert.deepEqual(Catalog59.migrate(s),s);
assert.equal(Catalog59.text(desc+' Personalizado.'),desc+' Personalizado.');
const marca=HEARTSOUL_TRAITS.special_malign.items[0];
assert.equal(marca.cost,4);
assert.equal(s.extraTraits[0].desc,marca.desc);
const prev="Ônus · −2 Vontade. Sofra −2 em testes para resistir a medo e possessão. Cada uso da cura custa 1 de Sanidade. Bônus · +2 Força. Uma vez por combate, após ferir um inimigo, você pode pagar o custo para recuperar 3 HP em uma região ferida e estável. Exige Sanidade disponível.";
assert.deepEqual(Catalog59.migrate({...raw,extraTraits:[{name:marca.name,desc:prev}]}),s);
assert.equal(Catalog59.text(prev+' Personalizado.'),prev+' Personalizado.');
console.log('121 pares, catálogo, pesquisa, atributos e compatibilidade OK');
