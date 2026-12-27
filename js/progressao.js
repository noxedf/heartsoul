window.HSProgress = (() => {
  const int = n => Math.max(0, Math.trunc(Number(n)) || 0);
  const level = n => Math.min(100, Math.max(1, int(n)));
  const need = n => 200 + 75 * level(n);
  const marks = [20,40,60,80,100];
  const stage = n => ['Despertar','Ascensão','Domínio','Maestria','Transcendência','Apogeu'][Math.floor(level(n)/20)];
  const cap = n => Math.min(100, Math.max(10, Math.floor(level(n)/5)*5+10));
  const skillCap = n => 3 + Math.floor(level(n)/25);
  const skillPool = n => 6 + Math.floor(level(n)/5);
  const skillKey = value => String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
  const skillFree = sk => Number(!!sk.fromBackground)+Number(!!sk.fromTrait)+Number(!!sk.fromGnome78)+int(sk.trained59);
  const skillSpent = list => (list||[]).reduce((sum,sk)=>sum+Math.max(0,int(sk.points)-skillFree(sk)),0);
  const initiative = (speed,sheet) => Math.floor(Math.max(0,Math.min(150,Number(speed)||0))/5)+(window.Catalog59?.initiative(sheet)||0);
  const sourceAttr = {'Aura':'Constituição','Mana':'Intelecto','Fé':'Vontade'};
  const inspiration = n => Math.floor(level(n)/5)+3*Math.floor(level(n)/20);
  const spent = s => [...(s.abilities||[]),...(s.techniques||[])].reduce((sum,a)=>sum+int(a?.pointCost),0);
  function advance(s) {
    const start = level(s.level);
    s.level = start;
    s.xp = int(s.xp);
    while (s.level < 100 && s.xp >= need(s.level)) {
      s.xp -= need(s.level++);
    }
    const paid = int(s.inspirationPaid);
    const earned = inspiration(s.level);
    s.inspirationPoints = int(s.inspirationPoints) + Math.max(0,earned-paid);
    s.inspirationPaid = Math.max(earned,paid);
    return s;
  }
  // Conversão em memória. Apenas o salvamento explícito grava a nova versão.
  function read(raw) {
    const s = window.Catalog59?.migrate(raw) || {...raw};
    if (s.progressionVersion !== 2) {
      const old = level(s.level);
      s.level = old === 1 || old > 20 ? old : old*5;
      s.inspirationPaid = inspiration(s.level);
      const dice = s.resources?.hpDieMilestones || {};
      if (s.resources) s.resources = {...s.resources,hpDieMilestones:Object.fromEntries(marks.map(n=>[n,dice[n/5]||null]))};
      if (typeof s.raceFixedTrait==='string') s.raceFixedTrait=s.raceFixedTrait.replace('Em nível 10: 2d6','Em nível 50: 2d6').replace('Os valores base do HP de cada parte do corpo são reduzidos pela metade (arredondado para baixo). Some o modificador de Constituição normalmente.', 'Use as bases reduzidas abaixo. Some a Constituição integral e o bônus dos dados de vida em cada região.');
      s.progressionVersion = 2;
    }
    return advance(s);
  }
  const legacy={'Insignificante':0.25,'Fraco':0.5,'Mini-Chefe':3,'Lendário':12,'Calamidade':20};
  const threats = {'Lacaio':0.5,'Comum':1,'Veterano':1.5,'Elite':2,'Minichefe':3,'Chefe':5,'Chefe de Arco':8,'Chefe Mundial':12,'Entidade':null};
  const arcs = {'Miniarco':25,'Secundário':50,'Pessoal':75,'Principal':100,'Grande arco':150,'Arco de saga':200,'Encerramento de saga':300};
  const missions = {F:[50,100],E:[100,200],D:[200,400],C:[400,800],B:[800,1500],A:[1500,2500],S:[2500,4000],SS:[4000,6000],SSS:[6000,10000],EX:[10000,15000]};
  const deeds = {'Interpretação': [25,75],'Solução criativa':[50,150],'Local importante':[50,200],'Conhecimento perdido':[100,300],'Diplomacia':[100,400],'Desenvolvimento pessoal':[150,500],'Segredo mundial':[300,800],'Feito heroico':[500,1000],'Feito histórico':[1000,3000]};
  function enemy(player,target,kind) {
    const d=level(target)-level(player);
    const pct=d<=-20?0:d<=-15?10:d<=-10?25:d<=-6?50:d<=-3?75:d<=2?100:d<=5?125:d<=9?150:d<=14?175:200;
    return Math.floor((25+5*level(target))*(threats[kind]??legacy[kind]??0)*pct/100);
  }
  return {initiative,skillCap,skillPool,skillKey,skillFree,skillSpent,sourceAttr,level,need,marks,stage,cap,inspiration,spent,advance,read,threats,arcs,missions,deeds,enemy};
})();
