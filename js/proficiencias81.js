window.Prof81=(()=>{
 const $=id=>document.getElementById(id);
 const esc=v=>escapeHtml(String(v??''));
 const extras=s=>s.journey59?.knowledge81||[];
 function jobs(s){
  return (s.journey59?.records||[]).filter(r=>r.tab===2).map(r=>{
   const bonus=Panel59.rates[Panel59.ranks.indexOf(String(r.grade))];
   return '<div class="e49card" style="overflow-wrap:anywhere"><strong>'+esc(r.name)+'</strong><p>Grau '+esc(r.grade)+(bonus==null?'':' · +'+bonus+' em qualidade')+' · Oficina '+esc(r.site)+'</p></div>'
  }).join('')||'<p class="hint">Nenhum ofício registrado na Jornada.</p>'
 }
 function view(s){
  const p=HS49.profile(s.resources?.energyXP,s);
  return (s.dcActive?'':'<div class="sheet-section-title">Energia · '+esc(s.energyType)+'</div><p>'+p.name+' · '+p.xp+' XP · CC '+p.cc+' · CCS '+p.ccs+' · Desconto '+p.off+'%</p>')+
   '<div class="sheet-section-title">Ofícios</div>'+jobs(s)+
   '<div class="sheet-section-title">Conhecimentos e outras proficiências</div>'+
   (extras(s).map(r=>'<div class="e49card" style="overflow-wrap:anywhere"><strong>'+esc(r.name)+'</strong> · '+esc(r.grade)+'<p>'+esc(r.notes)+'</p></div>').join('')||'<p class="hint">Nenhum registro adicional.</p>')
 }
 function refresh(notify=true){
  $('jobs81').innerHTML=jobs(state);
  const box=$('other81');box.replaceChildren();
  extras(state).forEach((r,i)=>{
   const row=document.createElement('div');row.className='e49card';
   row.innerHTML='<div class="e49grid"><label>Nome<input maxlength="100" placeholder="Ex. Metalurgia"></label><label>Grau ou progresso<input maxlength="80" placeholder="Ex. Aprendiz"></label></div><label>Aplicações e treino<textarea rows="2" maxlength="2000"></textarea></label><button type="button" class="btn secondary small">Remover registro</button>';
   row.querySelectorAll('input,textarea').forEach((el,n)=>{
    const key=['name','grade','notes'][n];el.value=r[key]||'';
    el.oninput=()=>{r[key]=el.value}
   });
   row.querySelector('button').onclick=async ()=>{
    if(Object.values(r).some(Boolean)&&!await HSMenu84.ask('Remover este registro?'))return;
    extras(state).splice(i,1);refresh()
   };
   box.append(row)
  });
  if(notify)box.dispatchEvent(new Event('change',{bubbles:true}))
 }
 function setup(){
  $('add81').onclick=()=>{
   const j=state.journey59??={};(j.knowledge81??=[]).push({name:'',grade:'',notes:''});
   refresh();$('other81').lastChild.querySelector('input').focus()
  };
  refresh(false)
 }
 return {setup,view,refresh}
})();
