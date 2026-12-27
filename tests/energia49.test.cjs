const assert=require('node:assert/strict');
global.window={};
require('../js/energia49.js');const h=window.HS49;
assert.deepEqual(Array.from({length:20},(_,i)=>h.die((i+1)*5)),[10,10,10,12,12,12,12,14,14,14,14,16,16,16,16,18,18,18,18,20]);
for(const [xp,name,cc,ccs,off] of h.levels){
 assert.equal(h.profile(xp).cc,cc);assert.equal(h.profile(xp).ccs,ccs);
 assert.equal(h.cost(100,h.profile(xp)),100-off);
 if(xp>0)assert.notEqual(h.profile(xp-1).name,name);
}
assert.deepEqual([1,2,3,4].map(i=>h.impulse(i,218,218).price),[11,22,44,66]);
assert.equal(h.impulse(4,109,218).can,false);assert.equal(h.impulse(3,25,100).can,false);
assert.deepEqual([0,10,25,50,75,100].map(n=>h.fatigue(n,100).physical),[8,6,4,2,0,0]);
assert.deepEqual([0,10,25,50,75,100].map(n=>h.fatigue(n,100).mental),[4,3,2,0,0,0]);
assert.deepEqual([0,10,25,26].map(n=>h.strain(n,100)[1]),[0,2,1,0]);
assert.deepEqual([24,25,50,75,100].map(n=>h.check(n,100)),[0,10,15,20,25]);
assert.deepEqual(h.payments({pay:'sanity',unit:5,rate:1,second:'estamina',rate2:3},7),[['sanity',2],['estamina',6]]);
assert.equal(h.cost(1,h.profile(8000)),1);
console.log('Energia, concentração, custos e estágios OK');
global.HS49=h;
require('../js/margem.js');
global.HSMargem=window.HSMargem;
require('../js/evolucao54.js');global.HS54=window.HS54;
require('../js/equip55.js');global.HS55=window.HS55;
require('../shared/combate49.js');
global.HSMenu84={ask:async()=>true,notice:msg=>{throw Error(msg)}};
(async()=>{
global.alert=msg=>{throw Error(msg)};
for(const ccs of [0,1]){
 const model={round:1,log:[],bars:[{k:'estamina',a:100,m:100},{k:'vigor',a:100,m:100},{k:'sanity',a:10,m:10}]};
 const flow49={mode:'amp',cc:2,ccs,energy:40,stamina:0,unit:2,pay:'limit',rate:1,extra:10,effect:'Aumenta o alcance',sustain:true,upkeep:5,breath:2};
 const c=window.Combate49({resources:{energyXP:3000}},model,[{name:'Teste',flow49}],()=>({}),()=>{},()=>{});
 await c.press('amp:0');
 assert.equal(model.bars[1].a,68);
 assert.equal(model.bars[1].m,95);
 assert.equal(c.s.used,2);
 assert.equal(c.s.active[0].ccs,ccs);
 c.next();
 assert.equal(model.bars[1].a,64);
 assert.equal(c.s.used,0);
 assert.equal(model.bars[0].a,98);
}
console.log('Amplificação e manutenção com e sem CCS OK');

})().catch(err=>{console.error(err);process.exitCode=1});
