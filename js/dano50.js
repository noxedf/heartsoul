window.Dano50=(()=>{
 const T=window.Tabelas50,esc=HS49.escape;
 const modes={single:'Único',ind:'Independentes',seq:'Sequenciais',story:'Narrativos'};
 const opts=(arr)=>arr.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('');
 function parse(raw){
   const text=String(raw).toLowerCase().replace(/\s+/g,'');
   if(!/^(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/.test(text)||text.length>100)throw Error('Use números e dados, por exemplo 2d12 + 1d6 + 3.');
   return text.match(/[+-]?[^+-]+/g).map(v=>{
     const [count,sides]=v.replace(/^[+-]/,'').split('d');
     const n=Number(count||1),s=Number(sides||0);
     if(n>1000000||s>1000000||(sides&&(n<1||n>1000||s<2)))throw Error('Confira a quantidade de dados e o número de faces.');
     return [v.startsWith('-')?-1:1,n,s];
   })
 }
 function roll(raw,rand=Math.random){
   return parse(raw).reduce((sum,[sign,n,s])=>{
     if(!s)return sum+sign*n;
     for(let i=0;i<n;i++)sum+=sign*(1+Math.floor(rand()*s));
     return sum;
   },0)
 }
 function hit({base,mod,bonus,mode},i,crit,rand){
   const basic=roll(base,rand), extra=mode==='seq'&&i>0?0:Number(mod)+roll(bonus||'0',rand);
   return {basic,extra,total:Math.max(0,basic+extra)*(crit?2:1)};
 }
 const describe=x=>x?'<p class="e49desc">'+esc((x.weapon?'Arma + ':'Dano direto · ')+x.dice+' · '+(modes[x.mode]||modes.single))+'</p>':'';
 function setup(type){
   const el=document.getElementById('damage'+type);
   if(!el)return;
   el.innerHTML=`<summary>Dano e ataques múltiplos</summary><label>Referência<select data-d="preset"><option value="">Personalizar ou deixar sem dano</option>${opts(T.skills.map(([k,a,b],i)=>[i,k+' · '+a+' direto / +'+b+' com arma']))}</select></label>
   <label>Fonte<select data-d="source"><option value="direct">Dano direto</option><option value="weapon">Adicional ao dano da arma</option></select></label>
   <label>Dados de dano<input data-d="dice" maxlength="100" placeholder="Ex. 2d8"></label>
   <label>Golpes<select data-d="mode">${opts(Object.entries(modes))}</select></label>
   <small>Deixe os dados vazios para efeitos sem dano. O atributo e os bônus são definidos no combate.</small>`;
   const inputs=Object.fromEntries(Array.from(el.querySelectorAll('[data-d]'),n=>[n.dataset.d,n]));
   const field=k=>inputs[k];
   function suggest(){const p=T.skills[field('preset').value];if(p)field('dice').value=p[field('source').value==='weapon'?2:1]}
   field('source').onchange=field('preset').onchange=suggest;
   field('dice').oninput=()=>field('preset').value='';
   forms[type]={
     read(){
       const dice=field('dice').value.trim();if(!dice)return null;
       try{parse(dice)}catch(e){el.open=true;field('dice').focus();HSMenu84.notice(e.message);return}
       return {dice,weapon:field('source').value==='weapon',mode:field('mode').value}
     },
     load(v){
       field('preset').value='';
       field('dice').value=v?.dice||'';
       field('source').value=(v?v.weapon:type==='Technique')?'weapon':'direct';
       field('mode').value=v?.mode||'single'
     }
   };
   forms[type].load()
 }
 const forms={};
 function init(){setup('Ability');setup('Technique')}
 return {init,forms,parse,roll,hit,describe,opts,modes}
})();
