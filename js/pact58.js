// Leva 58. Regras compartilhadas pela ficha, pelo combate e pela mesa.
window.HS58=(()=>{
 const kinds=['Invocação','Familiar','Companheiro','Maldição','Bênção','Contrato','Pacto','Juramento'];
 const modes=['Semiautomático','Automático','Manual'];
 const grades=['I · Menor','II · Moderada','III · Maior','IV · Superior','V · Ancestral','VI · Transcendente','VII · Absoluta'];
 const domain={
  Aura:['Circulação interna','Revestimento corporal e de armas','Projeções simples','Projéteis estáveis e formas simples','Armas e estruturas condensadas','Construções complexas a distância','Manipulação precisa em larga escala','Domínio excepcional de emissão e forma'],
  Mana:['Percepção rudimentar','Magias simples','Propriedades específicas','Manipulação elemental consistente','Combinações avançadas','Estruturas complexas','Magias de grande escala','Magias transcendentes'],
  Fé:['Convicção inicial','Milagres simples','Bênçãos direcionadas','Efeitos sustentados','Manifestações avançadas','Milagres complexos','Manifestações extraordinárias','Milagres transcendentes']
 };
 const label=s=>({Aura:'Técnica de Aura',Mana:'Magia',Fé:'Milagre'})[s.energyType]||'Manifestação';
 const capability=s=>domain[s.energyType]?.[HS49.levels.findLastIndex(v=>v[0]<=num(s.resources?.energyXP))]||'Defina a energia inicial na ficha.';
 const empty=()=>({list:[],profile:{},history:[],turn:1,rev:0});
 const num=v=>Math.max(0,Math.floor(+v||0));
 const fresh=kind=>({kind,id:'v'+crypto.randomUUID().replaceAll('-',''),name:'',mode:modes[0],state:'Inativo',attributes:{},penalty:{},skills:[],duration:0,ccs:0});
 const creature=x=>kinds.slice(0,3).includes(x.kind);
 const curse=x=>kinds.slice(3,5).includes(x.kind);
 const isOn=x=>x.state==='Ativo'||x.state==='Violado';
 function log(b,x,msg){b.history=[{turn:b.turn,name:x.name||'Registro',msg},...b.history].slice(0,100)}
 const list=s=>s?.codex58?.list||[];
 const slots=s=>list(s).filter(isOn).reduce((n,x)=>n+num(x.ccs),0);
 const flow=x=>x.state==='Violado'?{...x,attributes:x.penalty,skills:[],effect58:true}:{...x,effect58:true};
 const effects=s=>list(s).filter(isOn).map(flow);
 function conflicts(b,x){
   const terms=t=>String(t||'').toLowerCase().split(/[,\n]/).map(y=>y.trim()).filter(Boolean);
   const match=(u,v)=>terms(u.block).includes(v.name.trim().toLowerCase());
   return b.list.filter(y=>y.id!==x.id&&isOn(y)&&(match(x,y)||match(y,x)||x.exclusive&&x.exclusive.trim().toLowerCase()===y.exclusive?.trim().toLowerCase()))
 }
 function pay(s,x,key){
   const cost=HS49.cost(num(x[key]),HS49.profile(s.resources.energyXP,s));
   if(cost>num(s.resources.vigorCur))return false;
   if(cost)s.resources.vigorCur-=cost;
   return true
 }
 function activate(s,x,force=false){
   const b=s.codex58;
   if(isOn(x))throw Error('Registro já ativo.');
   if(!force&&conflicts(b,x).length)throw Error('Conflito de condições. Consulte o mestre.');
   const occupied=slots(s)+(s.forms57?Forms57.slots(s.forms57):0);
   if(occupied+num(x.ccs)>HS49.profile(s.resources.energyXP,s).ccs)throw Error('CCS insuficiente.');
   if(!pay(s,x,'cost'))throw Error('Energia insuficiente.');
   x.left=['Suprimido','Selado','Adormecido'].includes(x.state)&&x.left!=null?x.left:num(x.duration);
   x.state='Ativo';x.pending=0;delete x.request;log(b,x,'Ativação · '+num(x.ccs)+' CCS')
 }
 function stop(s,x,state,why){
   x.state=state;x.pending=0;delete x.request;log(s.codex58,x,why||state)
 }
 function step(s,x){
   if(!isOn(x))return;
   if(x.pending)x.pending--;
   if(x.left&&!--x.left)return stop(s,x,'Encerrado','Fim da duração');
   if(!pay(s,x,'upkeep'))return stop(s,x,'Encerrado','Sem energia para manutenção');
   log(s.codex58,x,'Manutenção · '+HS49.cost(num(x.upkeep),HS49.profile(s.resources.energyXP,s))+' de energia')
 }
 function tick(s,code){
   const b=s.codex58;if(!b||b.stamp===code||!b.list.some(isOn))return false;
   b.stamp=code;b.turn++;
   for(const x of b.list.filter(isOn)){
    if(x.mode==='Automático')step(s,x);
    if(x.mode==='Semiautomático')x.pending=num(x.pending)+1
   }
   return true
 }
 function transfer(s,x,amount,send){
   const r=x.body?.resources.find(t=>t.name===s.energyType),v=num(amount);
   if(!v||!x.linkEnergy||!r||!isOn(x)||!['Aura','Mana','Fé'].includes(s.energyType)||x.energy!==s.energyType)throw Error('O elo exige reserva compatível com a energia original e vínculo ativo.');
   const a=s.resources,delta=send?v:-v;
   if(a.vigorCur-delta<0||a.vigorCur-delta>a.vigorMax||r.cur+delta<0||r.cur+delta>r.max)throw Error('Confira os saldos e as capacidades.');
   a.vigorCur-=delta;r.cur+=delta;log(s.codex58,x,(send?'Enviado ao vínculo · ':'Recebido do vínculo · ')+v+' de '+x.energy)
 }
 function validate(x){
  if(!x.name?.trim())throw Error('Dê um nome ao registro.');
  if(creature(x)&&!x.body)throw Error('Configure a ficha da criatura.');
  if(x.body)Book56.validate(x.body);
  if(x.skills.some(t=>!t.name?.trim()))throw Error('Preencha a habilidade compartilhada.');
  if(x.kind==='Invocação'&&!x.autonomy)throw Error('Defina a autonomia.');
 }
 return {kinds,grades,modes,label,capability,empty,num,fresh,creature,curse,isOn,log,list,slots,effects,conflicts,activate,stop,step,tick,transfer,validate}
})();
