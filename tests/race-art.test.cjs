// Tests the race-art mapping and markup without a browser or network.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const context={window:{}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'js/race-art.js'),'utf8'),context);
const {HS_RACE_ART:art,HSRaceArt:render}=context.window;
const ruleRaces=JSON.parse(fs.readFileSync(path.join(root,'regras.json'),'utf8')).find(c=>c.id==='racas').subsections;
const dataContext={window:{}};vm.createContext(dataContext);vm.runInContext(fs.readFileSync(path.join(root,'js/data/races.js'),'utf8'),dataContext);
assert.equal(Object.keys(art).length,24);
assert.deepEqual(Object.keys(art).sort(),ruleRaces.map(r=>r.id).sort());
assert.deepEqual(Object.keys(art).sort(),dataContext.window.HEARTSOUL_RACES.map(r=>r.id).sort());
const gallery=render.gallery(ruleRaces);
assert.equal((gallery.match(/class="race-atlas-card"/g)||[]).length,24);
for(const race of ruleRaces){
 const item=art[race.id],figure=render.figure(race.id),thumb=render.thumbnail(race.id);
 assert.equal(item.name,race.title);
 assert(gallery.includes('#/racas/'+race.id));
 assert(figure.includes(item.src));assert(figure.includes('data-sheet-image'));
 assert(figure.includes('loading="lazy"'));assert(figure.includes('Guia de aparência'));
 assert(thumb.includes(item.thumb));
 for(const file of [item.src,item.thumb]){
  const bytes=fs.readFileSync(path.join(root,file));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert(bytes.length>1000);assert(bytes.length<500000);
 }
}
assert.equal(render.figure('unknown'),'');assert.equal(render.thumbnail('unknown'),'');
assert(render.feature().includes('24 raças'));
const book=fs.readFileSync(path.join(root,'js/livro-de-regras.js'),'utf8');
assert(book.includes('HSRaceArt.figure(s.id)'));assert(book.includes('HSRaceArt.gallery(chapter.subsections)'));
assert(!book.includes('<b>20</b><span>Raças'));
const editor=fs.readFileSync(path.join(root,'js/editor-build.js'),'utf8');assert(editor.includes('HSRaceArt.thumbnail(r.id)'));
console.log('OK: 24 races, 48 WebP files, gallery links, chapter figures, lazy loading and editor thumbnails.');
