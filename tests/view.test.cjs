// Testes da tela real em DOM local, com Firebase simulado. Dependência de teste: jsdom.
// npm install --no-save --package-lock=false jsdom && node tests/view.test.cjs
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
let passed=0;
const check=(condition,label)=>{assert.ok(condition,label);passed++};
const fixture={ownerId:'player',masterId:'master',characterName:'Ayla',raceId:'raca-humano',raceName:'Humano',level:3,
 attributes:{forca:4,foco:3,vontade:4,intelecto:2,destreza:3,constituicao:4},raceFixedTrait:'Determinação: +2 Vontade.',
 extraTraits:[{name:'Vigor',cat:'physical_benign',desc:'+2 Constituição.'}],skills:[{name:'Investigação',points:3}],
 abilities:[{name:'Luz',desc:'Uma luz protetora.',costAmount:2,costType:'Energia'}],
 resources:{hp:{cabeca:{cur:0,max:20},tronco:{cur:20,max:24},bracos:{cur:7,max:16},pernas:{cur:10,max:18}},
 estaminaCur:8,estaminaMax:12,vigorCur:6,vigorMax:10,economy:{bronze:'5',prata:'2',ouro:'1'}},
 inventoryItems:[{name:'Poção',consumable:true,effectType:'cura',qty:2,weight:1}],notes:['Uma pista.'],masterNotes:'Segredo inicial'};
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
async function setup(sheet=fixture,options={}){
 const dom=new JSDOM(fs.readFileSync(path.join(root,'ficha-view.html'),'utf8'),{url:'https://heartsoul.test/ficha-view.html?id=test',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window, errors=[],writes=[];
 w.addEventListener('error',e=>errors.push(e.error));
 w.fetch=async()=>({ok:true,json:async()=>[]});w.HSMenu84={ask:async()=>true,notice:()=>{}};
 const stored=JSON.parse(JSON.stringify(sheet));
 const uid=options.uid||'master';
 const db={collection(name){return {doc(id){return {
  async get(){
   if(name==='hsUsers'){
    if(options.ownerFails&&id==='player')throw new Error('Perfil indisponível');
    return {exists:true,data:()=>({role:id==='master'?'master':'player',name:id==='master'?'Mestre':'Jogador'})};
   }
   return {exists:true,data:()=>stored};
  },
  async update(data){if(w.failWrite)throw new Error('Falha simulada');writes.push(JSON.parse(JSON.stringify(data)));Object.assign(stored,JSON.parse(JSON.stringify(data)))},
  async delete(){throw new Error('Falha simulada ao excluir')}
 }}}}};
 let ready;
 w.firebase={initializeApp(){},auth:()=>({onAuthStateChanged(cb){ready=()=>cb({uid})},signOut:async()=>{}}),firestore:()=>db};
 w.firebase.firestore.FieldValue={serverTimestamp:()=>({seconds:100})};w.console.warn=()=>{};
 for(const name of ['ui-icons','firebase-config','firebase-init','complementos','deadly-cards','icons','data/races','data/traits','data/backgrounds','data','sheet-media','progressao','margem','energia49','tabelas50','dano50','testes53','evolucao54','equip55','view'])vm.runInContext(fs.readFileSync(path.join(root,'js',name+'.js'),'utf8'),dom.getInternalVMContext(),{filename:name+'.js'});
 await ready();await tick();
 return {w,dom,doc:w.document,writes,errors,stored};
}
async function run(){
 const all=[];
 const load=async(...args)=>{const env=await setup(...args);all.push(env);return env};
 try{
  const {w,doc,writes,stored,errors}=await load();
  check(!doc.querySelector('.error-msg'),'Ficha completa abre: '+doc.querySelector('.error-msg')?.textContent);
  check(doc.querySelector('.coin-total').textContent.includes('125'),'Moedas numéricas em texto somam corretamente');
  check(doc.querySelector('.bp-cabeca b').textContent==='0','HP zero é preservado');
  check(doc.querySelector('.bp-braco_esq b').textContent==='7'&&doc.querySelector('.bp-braco_dir b').textContent==='7','HP legado dos braços aparece nos dois lados');
  check(doc.querySelectorAll('.sheet-quicknav a > .uic').length===doc.querySelectorAll('.sheet-quicknav a').length,'Todos os atalhos têm ícones');
  check(doc.querySelectorAll('.topbar-menu a > .uic').length===doc.querySelectorAll('.topbar-menu a').length,'Menu principal contém ícones');
  const input=(selector,value)=>{const el=doc.querySelector(selector);el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}))};
  doc.querySelector('[data-tab=mestre]').click();
  input('#masterNotesInput','Anotação atualizada');doc.querySelector('#saveMasterNotesBtn').click();await tick();
  check(writes[0].masterNotes==='Anotação atualizada','Anotação salva no banco simulado');
  input('[data-mt-name]','Vigor aprimorado');doc.querySelector('#masterSaveTraitsBtn').click();await tick();
  check(doc.querySelector('#masterNotesInput').value==='Anotação atualizada','Salvar traços mantém a anotação atual');
  check(doc.querySelector('#tabJogador').style.display==='none','Salvar traços mantém a aba Mestre');
  check(stored.extraTraits[0].name==='Vigor aprimorado','Traço atualizado no banco simulado');
  input('#masterNotesInput','Rascunho ainda não salvo');doc.querySelector('#masterSaveTraitsBtn').click();await tick();
  check(doc.querySelector('#masterNotesInput').value==='Rascunho ainda não salvo','Redesenhar ficha preserva rascunho de anotação');
  check(stored.masterNotes==='Anotação atualizada','Salvar traços não salva anotação sem pedido');
  w.failWrite=true;doc.querySelector('#saveMasterNotesBtn').click();await tick();
  check(doc.querySelector('#masterNotesMsg').textContent.includes('Erro ao salvar')&&!doc.querySelector('#saveMasterNotesBtn').disabled,'Falha de salvamento permite tentar novamente');
  w.failWrite=false;doc.querySelector('#saveMasterNotesBtn').click();await tick();
  check(doc.querySelector('#masterNotesMsg').textContent==='Salvo.','Nova tentativa salva anotação');
  doc.querySelector('#deleteBtn').click();await tick();
  check(doc.querySelector('#sheetActionMsg').textContent.includes('Não foi possível excluir')&&!doc.querySelector('#deleteBtn').disabled,'Falha de exclusão mostra erro e reabilita botão');
  check(errors.length===0,'Nenhum erro de execução nos fluxos da ficha');
  const minimal=await load({ownerId:'player',masterId:'master',characterName:'Antiga'});
  check(!minimal.doc.querySelector('.error-msg')&&minimal.doc.querySelectorAll('.attr-plate').length===8,'Ficha sem atributos abre com oito atributos');
  check(!/NaN|undefined/.test(minimal.doc.querySelector('#content').textContent),'Ficha mínima não exibe NaN ou undefined');
  const legacy=await load({...fixture,attributes:{forca:'4'},extraTraits:[{name:'Antigo',desc:'Texto'},null],notes:'Anotação antiga',inventoryItems:undefined,inventory:'Espada antiga'});
  check(!legacy.doc.querySelector('.error-msg'),'Traço sem categoria e entrada nula não quebram a ficha');
  check(legacy.doc.querySelector('.attr-forca .sa-val').textContent==='4','Atributo numérico em texto é normalizado');
  check(legacy.doc.querySelector('.sheet-line-list').textContent.includes('Anotação antiga'),'Anotação legada em texto aparece');
  check(legacy.doc.querySelector('.inv-card-name').textContent==='Espada antiga','Inventário legado aparece');
  const partial=await load({...fixture,resources:{hp:{bracos:{cur:6,max:16},braco_esq:{cur:2,max:16}}}});
  check(partial.doc.querySelector('.bp-braco_esq b').textContent==='2'&&partial.doc.querySelector('.bp-braco_dir b').textContent==='6','Migração parcial preserva o lado individual e recupera o ausente');
  const bg=await load({...fixture,backgroundId:'ante-arquivista',backgroundDesc:'Descrição personalizada'});
  check(bg.doc.querySelector('#sec-antecedente').textContent.includes('+2 Intelecto'),'Bônus do antecedente aparece com descrição personalizada');
  check(!bg.doc.querySelector('#sec-antecedente').textContent.includes('Conhecimentos'),'Conhecimentos do antecedente ficam ocultos na ficha');
  const oldBg=await load({...fixture,backgroundId:'ante-medico',backgroundName:'Médico',backgroundDesc:'Nos plantões, você aprendeu a ouvir o que mudou desde a última consulta.'});
  check(oldBg.doc.querySelector('#sec-antecedente').textContent.includes('Médico de Próteses Arcanas')&&oldBg.doc.querySelector('#sec-antecedente').textContent.includes('rejeição de um implante'),'Atualiza o texto padrão anterior');
  const customBg=await load({...fixture,backgroundId:'ante-medico',backgroundName:'Médico',backgroundDesc:'História da minha campanha'});
  check(customBg.doc.querySelector('#sec-antecedente').textContent.includes('História da minha campanha'),'Preserva a descrição personalizada');
  const owner=await load(fixture,{uid:'player'});
  check(!owner.doc.querySelector('#tabMestre'),'Jogador não recebe controles do Mestre');
  const unrelatedMaster=await load({...fixture,ownerId:'master',masterId:'other'});
  check(!unrelatedMaster.doc.querySelector('#tabMestre')&&unrelatedMaster.doc.querySelector('#deleteBtn'),'Mestre proprietário sem vínculo da campanha só tem controles de proprietário');
  const denied=await load({...fixture,masterId:'other'});
  check(denied.doc.querySelector('.error-msg').textContent.includes('permissão'),'Mestre sem vínculo não vê ficha de outro jogador');
  const profileFailure=await load(fixture,{ownerFails:true});
  check(!profileFailure.doc.querySelector('.error-msg'),'Falha no perfil secundário não impede abrir ficha');
  // Geometria simulada: evita confundir offsetTop local com posição na janela.
  const nav=doc.querySelector('#sheetQuickNav');nav.getClientRects=()=>[{}];nav.getBoundingClientRect=()=>({height:50});
  doc.querySelector('.topbar').getBoundingClientRect=()=>({height:80});
  doc.querySelectorAll('.sheet-main>.panel').forEach((sec,i)=>{sec.getBoundingClientRect=()=>({top:sec.id==='sec-habilidades'?100:['sec-proficiencias','sec-pericias'].includes(sec.id)?-200:700+i*100})});
  doc.querySelector('[data-tab=jogador]').click();w.dispatchEvent(new w.Event('scroll'));
  check(doc.querySelector('.sheet-quicknav a[aria-current=location]').dataset.target==='sec-habilidades','Atalho ativo segue a posição visual da seção');
  check(doc.documentElement.style.getPropertyValue('--sheet-anchor-offset')==='150px','Offset considera altura real do menu e cabeçalho');
  console.log(JSON.stringify({passed,scope:'DOM local com jsdom; Firebase simulado, sem gravações online ou validação visual.'}));
 }finally{all.forEach(env=>env.dom.window.close())}
}
run().catch(err=>{console.error(err);process.exitCode=1});
