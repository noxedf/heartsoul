window.Prof81=(()=>{
 const $=id=>document.getElementById(id);
 const esc=v=>escapeHtml(String(v??''));
 function jobs(s){
  return (s.journey59?.records||[]).filter(r=>r.tab===2).map(r=>{
   const bonus=Panel59.rates[Panel59.ranks.indexOf(String(r.grade))];
   return '<div class="e49card" style="overflow-wrap:anywhere"><strong>'+esc(r.name)+'</strong><p>Grau '+esc(r.grade)+(bonus==null?'':' · +'+bonus+' em qualidade')+'</p></div>'
  }).join('')||'<p class="hint">Nenhum ofício registrado na Jornada.</p>'
 }
 function view(s){
  const p=HS49.profile(s.resources?.energyXP,s);
  return (s.dcActive?'':'<div class="sheet-section-title">Energia · '+esc(s.energyType)+'</div><p>'+p.name+' · '+p.xp+' XP · CC '+p.cc+' · CCS '+p.ccs+' · Desconto '+p.off+'%</p>')+
   '<div class="sheet-section-title">Ofícios</div>'+jobs(s)
 }
 function refresh(notify=true){
  $('jobs81').innerHTML=jobs(state);
  if(notify)$('jobs81').dispatchEvent(new Event('change',{bubbles:true}))
 }
 function setup(){refresh(false)}
 return {setup,view,refresh}
})();
