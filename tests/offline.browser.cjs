// Check service-worker installation and offline fallback without external services.
const {chromium}=require('playwright'),bin=require('@sparticuz/chromium').default;
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{let rel=new URL(req.url,'http://local').pathname.replace(/^\/portal\//,'');if(!rel||rel.endsWith('/'))rel+='index.html';const p=path.resolve(root,rel);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'})[path.extname(p)]||'text/plain');res.end(fs.readFileSync(p));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/portal/`;const browser=await chromium.launch({executablePath:await bin.executablePath(),args:bin.args});try{
 const context=await browser.newContext(),page=await context.newPage();await page.route('https://**/*',r=>r.abort());await page.goto(base+'index.html');
 await page.waitForFunction(()=>navigator.serviceWorker.controller,{timeout:15000});
 const names=await page.evaluate(()=>caches.keys());assert.ok(names.some(n=>n.endsWith('::'+base)));await page.reload();
 await context.setOffline(true);await page.reload();assert.equal(await page.locator('#welcome14').innerText(),'Minha aventura');
 await page.goto(base+'biblioteca.html');assert.equal(await page.locator('.book-card').count(),3);await page.locator('[data-book="murim"] .book-find').click();await page.waitForFunction(()=>document.querySelectorAll('#libraryResults li').length===24);assert.equal(await page.locator('#libraryResults li').count(),24);
 await page.goto(base+'biblioteca.html?system=heartsoul');await page.waitForFunction(()=>document.querySelectorAll('#libraryResults li').length===24);
 await page.goto(base+'not-previously-visited.html');assert.ok((await page.locator('body').innerText()).toLowerCase().includes('conexão'));
 console.log('PASS: scoped service worker, offline home, offline library and fallback');await context.close();
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
