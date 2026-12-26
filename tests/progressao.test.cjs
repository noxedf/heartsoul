const assert=require('node:assert/strict');
global.window={};
require('../js/progressao.js');
const p=window.HSProgress;
let total=0;
for(let n=1;n<=99;n++){
  const cost=200+75*n;
  total+=cost;
  assert.equal(p.need(n),cost);
  assert.equal(p.advance({level:n,xp:cost-1}).level,n);
  assert.equal(p.advance({level:n,xp:cost}).level,n+1);
  assert.equal(p.advance({level:1,xp:total}).level,n+1);
}
assert.equal(total,391050);
const end=p.advance({level:1,xp:total+198});
assert.deepEqual([end.level,end.xp,end.inspirationPoints],[100,198,35]);
assert.equal(p.advance(end).inspirationPoints,35);
for(let n=1;n<=20;n++){
 const before={level:n,xp:100,inspirationPoints:2,resources:{hpDieMilestones:{4:8,8:10,20:20},hpDieRolls:n-1,hpDieBonus:3*(n-1)}};
 const after=p.read(before);
 assert.equal(after.level,n===1?1:n*5);
 assert.equal(after.xp,100);
 assert.equal(after.inspirationPoints,2);
 assert.equal(after.resources.hpDieMilestones[20],8);
 assert.equal(after.resources.hpDieMilestones[100],20);
 assert.equal(after.resources.hpDieBonus,before.resources.hpDieBonus);
 assert.deepEqual(p.read(after),after);
 assert.equal(before.resources.hpDieMilestones[20],20);
}
assert.deepEqual([1,9,10,19,20,30,40,50,60,70,80,90,99,100].map(p.cap),[10,15,20,25,30,40,50,60,70,80,90,100,100,100]);
for(const [diff,pct] of [[-20,0],[-15,10],[-10,25],[-6,50],[-3,75],[2,100],[3,125],[6,150],[10,175],[15,200]]){
 assert.equal(p.enemy(50-diff,50,'Comum'),Math.floor(275*pct/100));
}
assert.equal(p.enemy(14,20,'Elite'),375);
assert.equal(p.enemy(100,100,'Calamidade'),10500);
const pages=JSON.stringify(require('../shared/library-heartsoul.json'));
assert.doesNotMatch(pages,/800 × Nível|níveis 4, 8, 12|excedente é descartado|dividido por 2|níveis de 1 a 20\b/i);
console.log('99 avanços, 20 níveis de origem, limites e recompensas validados');
