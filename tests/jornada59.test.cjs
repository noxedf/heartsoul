const assert=require('node:assert/strict');
global.window=global;global.Book56={};
for(const file of ['catalog59','progressao','panel59','data/races','data/traits','data/backgrounds'])require('../js/'+file+'.js');
const book=require('../regras.json');
const all=Object.values(HEARTSOUL_TRAITS).flatMap(x=>x.items);
assert.equal(all.length,371);
const cat=book.find(c=>c.id==='tracos-catalogo').subsections.flatMap(x=>x.paragraphs);
for(const x of all)assert.ok(cat.some(p=>p.startsWith(x.name+' (')&&p.endsWith(x.desc)),x.name);
const raceBook=book.find(c=>c.id==='racas').subsections;
for(const x of HEARTSOUL_RACES){
 const sec=raceBook.find(s=>s.id===x.id);
 for(const line of x.optionalTraits.filter(l=>/Velocidade|Carisma/.test(l)))assert.ok(sec.paragraphs.includes(line),line.slice(0,40))
}
const custom={name:'Custom',desc:'+2 Foco à noite.'};
const raw={level:25,progressionVersion:2,attributes:{destreza:13},raceOptionalTraits:[],extraTraits:[{name:'Corredor Ágil',desc:'Sua juventude correndo.'},custom]};
const migrated=HSProgress.read(raw);
assert.equal(migrated.attributes.destreza,13);assert.equal(migrated.attributes.velocidade,1);assert.equal(migrated.attributes.carisma,1);
assert.deepEqual(migrated.extraTraits[1],custom);assert.equal(raw.attributes.velocidade,undefined);assert.deepEqual(HSProgress.read(migrated),migrated);
for(let i=1;i<=100;i++)assert.equal(HSProgress.cap(i),Math.min(100,10+5*Math.floor(i/5)));
const s={level:24,skills:[{name:'Forjamento',points:3}],journey59:{lessons:[]},resources:{}};
const train=()=>Panel59.train(s,{name:'forjamento',teacher:6,pp:534});
assert.throws(train);s.level=25;train();assert.equal(s.skills[0].points,4);assert.throws(train);
Panel59.cash(s,1203);assert.throws(()=>Panel59.cash(s,-1204));assert.equal(Panel59.worth(s.resources.economy),1203);
assert.equal(Panel59.craft({die:20,site:'Transcendente',adjust:1,target:'Padrão',ceiling:'Refinada'},7).result,'Refinada');
console.log('Jornada, catálogos e progressão OK');
