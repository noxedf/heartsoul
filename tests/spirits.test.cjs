// Exercita a leitura de documentos antigos sem abrir o livro ou consultar o Firebase.
const fs=require('fs'),{JSDOM}=require('jsdom'),a=require('node:assert/strict');
const path=require('node:path'),root=path.resolve(__dirname,'..');
const w=new JSDOM('<div id="content"></div><div id="fichasApp"></div>',{runScripts:'outside-only',url:'https://localhost/ficha-view.html?tipo=sh&id=two'}).window;
const js=p=>fs.readFileSync(path.join(root,p),'utf8');
w.scrollTo=()=>{};
w.matchMedia=()=>({matches:false});
for(const path of ['shared/spirit-data.js',...['kido','kido-efeitos','hollow','icones','icones-quincy','icones-tecnicas','catalogos','raciais','enquadrar','formas','fichas'].map(n=>'shinigamis-hollows/'+n+'.js')])w.eval(js(path));
w.HSCover=()=>{};w.wireSheetQuickNav=()=>{};
w.eval(js('js/view.js').slice(js('js/view.js').indexOf('function resourceBarHtml'),js('js/view.js').indexOf('function renderLineListView')));
w.eval(js('js/espiritual.js').replace('return {start,importar,load};','return {start,importar,load,view};'));
const F=w.SHFicha,D=w.document;
for(const raca of ['Shinigami','Hollow','Arrancar','Quincy','Fullbringer']){
 const raw={nome:'Aya',raca,nivel:5,prof:{kido:700},attrs:{esp:{b:20,x:0}},res:{hp:{m:40,a:35},rei:{a:120,m:null}},cat:Object.fromEntries(Object.keys(w.SHCat.CATS).map(k=>[k,[{i:1,n:'original'}]]))};
 const f=F.normalize(raw);w.HSSpirit.view({F,f,id:'two',user:{uid:'owner'},owner:true,back:'minhas-fichas.html',record:{ownerName:'Player'}});
 a.equal(D.querySelectorAll('.attr-plate').length,9);a.equal(D.querySelectorAll('.gauge').length,3);
 a.ok(D.querySelector('#sec-kido').textContent.includes('original'));
 a.equal(f.attrs.for.x,0);
 a.ok(!D.querySelector('#content').textContent.includes('undefined'));
 console.log(raca,D.querySelector('#sec-raca').textContent.slice(0,60));
}
for(const v of [...Object.values(w.spiritGuides),...w.SHAsp.nomes.map(n=>w.SHAsp.cartao(n))]){
 for(const [,src] of v.matchAll(/src="([^"]+)"/g))a.ok(fs.existsSync(path.join(root,src)),src);
}
a.equal(D.querySelectorAll('input,textarea').length,0);
console.log('OK',Object.keys(w.spiritGuides).length,'referências e imagens dos guias');
w.close();
