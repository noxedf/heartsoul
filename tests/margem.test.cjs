const a=require('node:assert/strict');global.window={};require('../js/margem');const m=window.HSMargem;
const body=()=>({cabeca:{cur:12,max:12},tronco:{cur:18,max:18},braco_dir:{cur:12,max:12}});
const hit=(hp,n)=>m.change(hp,'cabeca',-n);
for(let i=1;i<=100;i++){
 let h=body();hit(h,21);m.resolve(h,'cabeca',{type:'roll',n:i,turns:3});
 a.equal(h.cabeca.margin,i<=10?'dead':i<=50?'slow':i<=90?'out':'miracle');
 a.throws(()=>m.resolve(h,'cabeca',{type:'roll',n:91}));
 if(i>=91)a.equal(h.cabeca.cur,1)
}
for(let n=1;n<=9;n++){
 const h=body();hit(h,12+n);a.equal(m.status(h,'cabeca'),'pending');
 m.resolve(h,'cabeca',{type:'roll',n:51});
 a.throws(()=>m.change(h,'cabeca',10));
 const dc=[0,10,10,13,13,16,16,19,19,22][n];a.equal(m.dc(-n),dc);
 m.resolve(h,'cabeca',{type:'med',n:dc-6,bonus:5});a.equal(h.cabeca.cur,-n);
 m.resolve(h,'cabeca',{type:'med',n:dc-5,bonus:5});a.equal(h.cabeca.cur,0);m.change(h,'cabeca',4);a.equal(h.cabeca.cur,4);
}
let h=body();hit(h,22);a.ok(m.dead(h));a.throws(()=>m.resolve(h,'cabeca',{type:'magic'}));a.throws(()=>m.change(h,'cabeca',30));
h=body();m.change(h,'braco_dir',-70);a.ok(!m.dead(h));a.equal(h.braco_dir.cur,0);
m.change(h,'cabeca',-2,false,true);a.equal(h.cabeca.cur,0);
m.resolve(h,'cabeca',{type:'roll',n:70});m.change(h,'tronco',-1);a.ok(m.dead(h));
h=body();m.change(h,'cabeca',-19,false,true);a.equal(h.cabeca.cur,-7);
m.resolve(h,'cabeca',{type:'roll',n:20,turns:3});m.resolve(h,'cabeca',{type:'tick',n:3});a.ok(m.dead(h));
h=body();m.change(h,'tronco',-23);m.resolve(h,'tronco',{type:'roll',n:12,turns:2});
m.resolve(h,'tronco',{type:'magic'});a.equal(h.tronco.cur,0);a.equal(h.tronco.margin,'stable');a.throws(()=>m.resolve(h,'tronco',{type:'tick',n:6}));
h=body();m.change(h,'tronco',-100,true);a.equal(m.status(h,'tronco',true),'');m.change(h,'cabeca',-12,true);a.ok(m.dead(h,true));
console.log('Margem, CD, estabilização, dano e exceção racial OK');
