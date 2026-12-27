const assert=require('node:assert/strict');
global.window={};
require('../shared/defesa51.js');
const r=(tipo,dif,opt={})=>window.HSDefesa51.resolve({tipo,ataque:15,defesa:15+dif,dano:60,membro:'braco_dir',alvo:'cabeca',...opt});
for(const t of ['arma','escudo','corpo']){
 assert.deepEqual([0,1,2,3,4,5,6,7].map(i=>r(t,-i).valor),[t==='corpo'?12:0,30,36,42,48,54,60,60]);
 assert.equal(r(t,-1,{anula:true}).regiao,'cabeca');
 assert.equal(r(t,13).contra,'teste');
 assert.equal(r(t,12).contra,'')
}
assert.equal(r('corpo',0,{anula:true}).valor,0);
assert.equal(r('corpo',1,{dano:64}).valor,12);
assert.equal(r('corpo',1).regiao,'braco_dir');
assert.equal(r('aparar',-2).valor,90);
assert.equal(r('aparar',-1).valor,30);
assert.equal(r('aparar',0).desempatar,true);
assert.equal(r('aparar',0,{empate:false}).valor,90);
assert.equal(r('aparar',15).contra,'automático');
assert.equal(r('aparar',1,{natural:20,alcance:false}).contra,'fora de alcance');
assert.equal(r('aparar',1,{alcance:false}).valor,0);
assert.equal(r('esquiva',15).contra,'teste');
assert.equal(r('esquiva',14).contra,'');
console.log('Defesas, faixas de bloqueio, anulação, raspão, alcance e revide OK');
const vm=require('node:vm'),src=require('node:fs').readFileSync(__dirname+'/../js/mesa-tokens.js','utf8');
const ctx={window:{},mySheets:[{id:'hero',attributes:{destreza:5,velocidade:28},extraTraits:[{desc:'+2 Velocidade'}]}],liveInitiative:{
 a:{value:19,dex51:22,name:'A'},b:{value:19,dex51:30,name:'B'},c:{value:21,name:'C'}
}};
vm.createContext(ctx);
vm.runInContext(require('node:fs').readFileSync(__dirname+'/../js/progressao.js','utf8'),ctx);ctx.HSProgress=ctx.window.HSProgress;
vm.runInContext(src.slice(src.indexOf('const ATTR_NAME_TO_KEY_QUICK'),src.indexOf('function textDoublesCarryQuick'))+src.slice(src.indexOf('function iniciativa51'),src.indexOf('function initiativeRef')),ctx);
assert.equal(ctx.iniciativa51({sheetId:'hero'}).mod,6);
assert.equal(ctx.sortedInitiativeList().map(x=>x.name).join(''),'CAB');
ctx.liveInitiative.b.tie51=2;
assert.equal(ctx.sortedInitiativeList().map(x=>x.name).join(''),'CBA');
console.log('Iniciativa, modificador de Velocidade, traço e desempates OK');
