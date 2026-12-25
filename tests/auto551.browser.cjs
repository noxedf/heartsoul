// Integration tests for the unified portal. Firebase is mocked: no real accounts or writes.
const {chromium}=require('playwright');
const bin=require('@sparticuz/chromium').default;
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local');let rel=decodeURIComponent(u.pathname).replace(/^\/portal\//,'');if(rel.endsWith('/'))rel+='index.html';const p=path.resolve(root,rel);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end('Not found');return;}const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};res.setHeader('Content-Type',mime[path.extname(p)]||'text/plain');res.end(fs.readFileSync(p));});
const authModule=`export const getAuth=()=>({currentUser:null});export const onAuthStateChanged=(a,fn)=>{setTimeout(()=>fn(null),0);return()=>{}};export const GoogleAuthProvider=class{};export const signInWithEmailAndPassword=async()=>{throw {code:'auth/invalid-credential'}};export const createUserWithEmailAndPassword=signInWithEmailAndPassword;export const sendPasswordResetEmail=async()=>{};export const signInWithPopup=signInWithEmailAndPassword;export const signOut=async()=>{};`;
const firestoreModule=['initializeFirestore','memoryLocalCache','doc','getDoc','setDoc','updateDoc','deleteDoc','collection','query','where','onSnapshot','runTransaction'].map(k=>`export const ${k}=()=>({});`).join('\n');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/portal/';
 const b=await chromium.launch({executablePath:await bin.executablePath(),args:bin.args});
 const ctx=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{
 const u={uid:'user',displayName:'Luna'},au={currentUser:u,onAuthStateChanged(fn){setTimeout(()=>fn(u),5)}};
 const data=window.testRecords=JSON.parse(sessionStorage.getItem('records')||'null')||{
 hsUsers:{user:{name:'Luna',role:'master'}},users:{user:{name:'Luna',role:'player'}},
 hsSheets:{one:{characterName:'Ayla',inventoryItems:[{name:'Lâmina',qty:1,weaponDice50:'2d12'}],raceName:'Elfa',ownerId:'user',level:1,xp:10,attributes:{forca:1,destreza:1,vontade:1},abilities:[{name:'Luz',flow49:{energy:40,stamina:0,mode:'comp',unit:1,pay:'estamina',rate:2,cc:2,ccs:1,sustain:true,upkeep:0,breath:0},desc:'Feixe de energia'}],resources:{hp:{tronco:{cur:14,max:15},braco_esq:{cur:30,max:30}},energyXP:3000,estaminaCur:218,estaminaMax:218,vigorCur:25,vigorMax:100}}},
 shFichas:{two:{ownerUid:'user',ownerName:'Luna',json:JSON.stringify({nome:'Yang Li',raca:'Shinigami',nivel:5,prof:{kido:700},attrs:{esp:{b:20,x:0}},res:{hp:{m:40,a:35},rei:{a:120,m:null}},cat:{hado:[{i:4,n:''}]}})}},
 hsTables:{table:{name:'A cidade perdida',createdBy:'user'}}};
 function persist(){sessionStorage.setItem('records',JSON.stringify(data))}
 const coll=name=>{
 const rows=data[name]||{};
 function doc(id='new'){return {id,async get(){return {id,exists:!!rows[id],data:()=>structuredClone(rows[id])}},async set(x){rows[id]=x;persist()},async update(x){Object.assign(rows[id],x);persist()},async delete(){delete rows[id];persist()}}}
 const docs=Object.keys(rows).map(id=>({id,data:()=>structuredClone(rows[id])}));
 const q={doc,onSnapshot(fn){fn({forEach:cb=>docs.forEach(cb)});return ()=>{}},where(){return q},orderBy(){return q},limit(){return q},add:async x=>{await doc().set(x);return doc()},get:async()=>({docs,empty:!docs.length,forEach:fn=>docs.forEach(fn)})};
 return q;
 };
 const fs=()=>({collection:coll,collectionGroup:coll,runTransaction:fn=>fn({get:r=>r.get(),update:(r,x)=>r.update(x),delete:r=>r.delete()})});
 fs.FieldValue={serverTimestamp:()=>({seconds:100})};const auth=()=>au;window.firebase={initializeApp(){},auth,firestore:fs};
 });
 await ctx.route(/^https:/,r=>{
 const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();
 let body='';
 if(u.pathname.endsWith('/firebase-app.js'))body='export const initializeApp=()=>({});';
 if(u.pathname.endsWith('/firebase-auth.js'))body=authModule.replace('fn(null)','fn({uid:"user",email:"demo@localhost"})');
 if(u.pathname.endsWith('/firebase-firestore.js'))body=firestoreModule.replace('getDoc=()=>({})','getDoc=async()=>({data:()=>({name:"Luna",role:"player"})})').replace('onSnapshot=()=>({})','onSnapshot=(q,fn)=>{setTimeout(()=>fn({docChanges:()=>Object.entries(window.testRecords.shFichas).map(([id,x])=>({type:"added",doc:{id,data:()=>x,metadata:{}}}))}),10);return ()=>{}}').replace('runTransaction=()=>({})','runTransaction=async(db,fn)=>fn({get:async()=>({exists:()=>true,data:()=>window.testRecords.shFichas.two}),update:(ref,x)=>Object.assign(window.testRecords.shFichas.two,x)})');
 return r.fulfill({body,contentType:'application/javascript'});
 });
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});p.on('dialog',d=>d.type()==='prompt'?d.accept('55'):d.accept());p.setDefaultTimeout(6500);
 await p.setViewportSize({width:320,height:890});const go=async file=>{await p.goto(base+file);await p.waitForTimeout(160)};
 try{
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push('Recurso indisponível '+r.url())});

 await go('ficha-editor.html');await p.waitForSelector('#stage47');
 const built=await p.evaluate(async()=>{
   const id=k=>document.getElementById(k);
   const change=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
   state.inventoryItems=[{name:'Escudo',qty:1,armor:true,armorEquipped:true},{name:'Braçadeira',qty:1,armor:true,armorEquipped:true,armorParts:{braco_esq:30}},{name:'Espada',qty:1,weaponDice50:'1d8',quality50:'Rara'}];
   initInventoryUI();
   const q=(i,k)=>document.querySelector('[data-gear55="'+i+'"] [data-g="'+k+'"]');
   change(q(0,'shield'),'Broquel');change(q(0,'max'),70);change(q(2,'max'),10);
   change(q(1,'ce'),2);document.querySelector('[data-gear55="1"] [data-pick]').value='Proteção';
   document.querySelector('[data-gear55="1"] [data-add]').click();
   const pick=(i,name)=>{const node=document.querySelector('[data-gear55="'+i+'"]');node.querySelector('[data-pick]').value=name;node.querySelector('[data-add]').click()};
   change(q(2,'ce'),6);change(document.querySelector('[data-inv-weight="2"]'),7);
   pick(2,'Leveza');pick(2,'Endurecimento');pick(2,'Afiamento');pick(2,'Precisão');pick(2,'Perfuração');pick(2,'Reservatório');pick(2,'Autorreparação');
   change(q(2,'ce'),8);change(q(2,'restore'),3);change(q(2,'price'),2);
   change(q(1,'str'),100);pick(1,'Fortificação');
   recalcArmorResources();recalcArmorResources();
   id('add55').click();change(id('book55').querySelector('input'),'Aço');
   id('step-9').style.display='block';document.querySelectorAll('#step-9 details').forEach(x=>x.open=true);
   const rows=state.inventoryItems;
   await db.collection('hsSheets').doc('one').update({inventoryItems:rows,resources:{...testRecords.hsSheets.one.resources,armor:state.resources.armor,catalog55:state.resources.catalog55}});
   return [rows[0].gear55.cur,rows[1].gear55.hp.braco_esq,rows[2].quality50,rows[2].gear55.cur,HS55.ce(rows[1].gear55),state.resources.catalog55[0].name];
 });
 check(built.join()==='70,45,Super,30,2,Aço','editor '+built);
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'editor mobile');
 check(await p.evaluate(()=>inventoryTotalWeight()===5&&document.querySelector('[data-impact551="1"]').textContent.includes('Faltam')&&document.querySelector('.map551').textContent.includes('45 / 45')),'peso e mapa');
 await go('combate.html?tipo=hs&id=one');
 await p.fill('#transfer2','6');await p.click('[data-bank="2"][data-step="1"]');
 check((await p.innerText('#kit55')).includes('6 / 20'),'depósito');
 await p.evaluate(()=>{document.querySelector('#wear55').value='2';document.querySelector('#points55').value='3';document.querySelector('#hurt55').click()});
 await p.click('[data-mend="2"]');check((await p.innerText('#kit55')).includes('30 / 30'),'reparo');
 await p.selectOption('#inv50','0');
 check((await p.innerText('#magic551')).includes('Dano +2'),'encantamento ofensivo');
 await p.fill('#base50','1');await p.fill('#mod50','0');await p.click('#out50 button');
 check((await p.innerText('#fight14')).includes('= 3'),'dano encantado');
 await p.selectOption('#tipo51','escudo');await p.selectOption('#guard55','braco_esq');
 await p.fill('#ataque51','90');await p.fill('#dano51','135');await p.fill('#dado51','12');
 const msg=await p.innerText('#prev51');
 check(msg.includes('−20 HP')&&msg.includes('−70 HP Armor')&&msg.includes('−45 HP Armor'),'camadas '+msg);
 check((await p.innerText('#kit55')).includes('70 / 70'),'preview');
 await p.click('#aplicar51');check((await p.innerText('#fight14')).includes('Braço esquerdo · 10 / 30'),'excedente');
 await p.click('#apply14');await p.getByText('Recursos aplicados à ficha.',{exact:true}).first().waitFor();
 check(await p.evaluate(()=>testRecords.hsSheets.one.inventoryItems[0].gear55.cur===0&&testRecords.hsSheets.one.resources.armor.braco_esq.cur===0),'persist');
 await go('ficha-editor.html?id=one');await p.waitForSelector('[data-gear55="1"]',{state:'attached'});
 check(await p.evaluate(()=>state.inventoryItems[1].gear55.hp.braco_esq===0&&state.inventoryItems[0].gear55.cur===0&&state.resources.catalog55[0].name==='Aço'),'reload');
 check(await p.evaluate(()=>state.inventoryItems[2].gear55.stored===6&&state.inventoryItems[2].gear55.cur===30&&HS55.parts(state.inventoryItems)[1].max===45&&inventoryTotalWeight()===5),'sem duplicação');
 const mesa=fs.readFileSync(path.join(root,'js','mesa-dice.js'),'utf8').split('const TABLE_QUICK_DICE')[0];
 const result=await p.evaluate(async src=>{
   const sheet={characterName:'Ada',resources:{hp:{tronco:{cur:50,max:50}}},inventoryItems:[
    {name:'Escudo',armor:true,armorEquipped:true,gear55:{shield:'Torre',max:20}},
    ...[10,25].map((n,i)=>({name:'Camada'+i,armor:true,armorEquipped:true,armorParts:{tronco:n}}))]};
   const token={sheetId:'one'},alerts=[];
   const ref=x=>({get:async()=>({exists:true,data:()=>structuredClone(x)}),x});
   const db={collection:k=>({doc:()=>k==='hsSheets'?ref(sheet):{collection:()=>({doc:()=>ref(token)})}}),runTransaction:fn=>fn({get:r=>r.get(),update:(r,o)=>{for(const [key,value]of Object.entries(o)){if(key.startsWith('resources.'))r.x.resources[key.split('.')[1]]=value;else r.x[key]=value}}})};
   const {open,apply,stamp}=new Function('db','liveTokens','curTable','alert','console',src+';return {open:openKit551,apply:applyRollToBodyPart,stamp:kitStamp551}')(db,{user:token},{id:'table'},s=>alerts.push(s),{error(){}});
   await open('user');
   const form=document.querySelector('.desk551 form');
   if(!form)throw Error(alerts.join());
   form.elements.shield.value='0';form.elements.points.value='40';form.oninput();
   const preview=form.querySelector('output').textContent;
   await form.onsubmit({preventDefault(){}});
   const before=stamp(sheet),first=HS55.parts(sheet.inventoryItems).map(x=>x.cur);
   await apply('user',[],'repair',5,{piece:1,expected:before});
   const stale=await apply('user',[],'wear',5,{piece:1,expected:before});
   return [preview,first,stale,token.armor.tronco.cur,sheet.resources.armor.tronco.cur,sheet.resources.hp.tronco.cur,alerts]
 },mesa);
 check(result[0].includes('Camada1 −10')&&result[1].join()==='0,0,15'&&!result[2]&&result[3]===20&&result[4]===20&&result[5]===50&&result[6].some(x=>x.includes('mudou')),JSON.stringify(result));
 for(const key of ['equipamentos55']){
   await go('livro-de-regras.html#/'+key);await p.waitForSelector('.e49book table');
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' mobile');
 }
 check(errors.length===0,'no page errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
