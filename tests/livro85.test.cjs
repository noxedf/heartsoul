const {JSDOM}=require('jsdom'),fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
(async()=>{
 const dom=new JSDOM(read('livro-de-regras.html'),{url:'https://test.local/livro-de-regras.html#/antecedentes',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document;
 w.HSCloud={ready:Promise.resolve(),getItem:()=>null,setItem(){}};
 w.fetch=async()=>({ok:true,json:async()=>JSON.parse(read('regras.json'))});
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.matchMedia=()=>({matches:false,addEventListener(){}});
 for(const f of ['ui-icons','icons','tables59','livro-de-regras'])await w.eval(read('js/'+f+'.js'));
 assert.equal(d.querySelectorAll('.ante-card').length,100);
 const q=d.querySelector('#find85');q.value='martelo de ferreiro';q.oninput();
 assert.equal(d.querySelector('#hits85').textContent,'1 de 100');
 assert.equal(d.querySelector('#sub-ante-ferreiro-de-aldeia').style.display,'');
 w.close()
})().catch(e=>{console.error(e);process.exit(1)})
