window.HS49=(()=>{
 const levels=[
 [0,'0 · Inexperiente',1,0,0],[100,'I · Iniciante',2,1,0],[300,'II · Aprendiz',3,2,5],[700,'III · Praticante',4,3,10],
 [1500,'IV · Especialista',5,4,15],[3000,'V · Mestre',6,5,20],[5000,'VI · Grão-Mestre',8,6,25],[8000,'VII · Transcendente',10,8,30]];
 const nat=v=>Math.max(0,Math.trunc(Number(v)||0));
 const die=n=>10+2*Math.min(5,Math.floor(nat(n)/20));
 const profile=(x,sheet)=>{const xp=nat(x),i=levels.findLastIndex(l=>l[0]<=xp),[,name,cc,ccs,off]=levels[i];const bonus=Array.isArray(sheet?.extraTraits)&&sheet.extraTraits.some(t=>t?.name==='Concentração Fragmentada'&&t.cat==='mental_benign')?1:0;return {xp,name,cc,ccs:ccs+bonus,off,next:levels[i+1]?.[0]}};
 function cost(n,p){return n>0?Math.max(1,Math.ceil(n*(100-p.off)/100)):0}
 function fatigue(a,m){
 const pct=m>0?a*100/m:100;
 const i=pct<=0?5:pct<=10?4:pct<=25?3:pct<=50?2:pct<=75?1:0;
 return {name:['Descansado','Ofegante','Cansado','Exausto','Esgotado','Colapso'][i],physical:[0,0,2,4,6,8][i],mental:[0,0,0,2,3,4][i],move:['Normal','Normal','Normal','−2 m','Metade','1 m · dano físico pela metade'][i]};
 }
 function strain(a,m){const r=m>0?a/m:1;return r<=0?['Esgotamento energético',0]:r<=.1?['Instabilidade',2]:r<=.25?['Desgaste',1]:['Estável',0]}
 function impulse(i,a,m){const price=Math.max([0,3,6,12,20][i],Math.ceil(m*[0,5,10,20,30][i]/100));return {price,can:a>=price&&(i!==3||a*4>m)&&(i!==4||a*2>m)}}
 function check(damage,max){return !max||damage*4<max?0:damage>=max?25:damage*4>=3*max?20:damage*2>=max?15:10}
 const resource={estamina:'Estamina',cabeca:'HP da cabeça',tronco:'HP do tronco',braco_esq:'HP do braço esquerdo',braco_dir:'HP do braço direito',perna_esq:'HP da perna esquerda',perna_dir:'HP da perna direita',sanity:'Sanidade',limit:'Reserva máxima'};
 const method={Aura:'Circulação de Aura',Mana:'Meditação Arcana','Fé':'Oração'};
 const acts={none:'Sem sobrecarga',comp:'Compensação',amp:'Amplificação',both:'Compensação ou amplificação'};
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 function summary(x,sheet){
 const p=profile(x,sheet);
 return `<div class="e49card"><strong>${p.name}</strong><div class="e49nums"><span>CC <b>${p.cc}</b></span><span>CCS <b>${p.ccs}</b></span><span>Desconto <b>${p.off}%</b></span></div><progress max="${p.next||8000}" value="${Math.min(8000,p.xp)}"></progress><small>${p.xp} XP energético · ${p.next?'faltam '+(p.next-p.xp)+' para o próximo grau':'grau máximo'}</small></div>`;
 }
 function describe(c){
 if(!c)return '';
 let msg=`CC ${nat(c.cc)} · CCS ${nat(c.ccs)} · Energia ${nat(c.energy)} · Estamina ${nat(c.stamina)}`;
 if(c.sustain)msg+=` · Sustentada por turno com ${nat(c.upkeep)} de energia e ${nat(c.breath)} de Estamina`;
 if(c.mode!=='none')msg+=' · '+acts[c.mode]+' · '+payments(c,1).map(([k,v])=>v+' de '+resource[k]).join(' + ')+' por '+nat(c.unit)+' de energia (fração conta como bloco)';
 if(c.mode==='amp'||c.mode==='both')msg+=' · Amplificar por '+nat(c.extra)+' de energia equivalente · '+c.effect;
 return '<p class="e49desc">'+escape(msg)+'</p>';
 }
 function payments(c,n){if(n<=0)return [];return [[c.pay,c.rate],[c.second,c.rate2]].filter(([k])=>Object.hasOwn(resource,k)).map(([k,v])=>[k,nat(v)*Math.ceil(n/Math.max(1,nat(c.unit)))])}
 return {levels,die,profile,cost,fatigue,strain,impulse,check,resource,method,acts,summary,describe,payments,nat,escape};
})();
