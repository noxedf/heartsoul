const assert=require('node:assert/strict');
const data=['heartsoul','shinigamis','murim'].flatMap(system=>{
 const entries=require('../shared/library-'+system+'.json');
 assert.ok(entries.length>0&&entries.every(item=>item.system===system));
 return entries;
}),source=require('../scripts/catalogos.json');
const fold=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const byId=new Map(data.map(x=>[x.id,x]));
assert.equal(byId.size,data.length);
for(const row of source){
 const x=byId.get(row.id);
 assert.ok(x&&x.url==='biblioteca.html?item='+row.id&&x.category&&x.text);
 assert.equal(fold(x.title),fold(row.title));
}
for(const key of ['hado','bakudo','kaido'])for(let n=1;n<=99;n++){
 const x=byId.get(key+'-'+n);
 assert.ok(x&&x.info.includes('Reiatsu')&&x.title.length>0,x?.id);
}
console.log('Catálogo validado',data.length,'entradas,',source.length,'registros espirituais, 297 Kidō.');
