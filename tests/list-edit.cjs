const {chromium}=require('playwright');const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('https://edit.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('<script src="firebase-config.js"></script>','')}));
await page.addInitScript(()=>{if(localStorage.getItem('kurashi-v1'))return;localStorage.setItem('kurashi-v1',JSON.stringify({items:[['milk',{name:'牛乳',area:'food',sub:'主食・卵・乳製品',qty:2,unit:'本'}]],list:[['a',{name:'牛乳',itemId:'milk',qty:1,done:false,at:1}],['b',{name:'卵',qty:1,done:false,at:2}],['c',{name:'トイレットペーパー',qty:2,done:false,at:3}]],stores:[['store',{name:'スーパー',at:1}]]}))});
await page.goto('https://edit.test/#list');await page.check('[data-done="a"]');assert.deepEqual(await page.locator('#list .nm').allTextContents(),['牛乳','卵','トイレットペーパー']);
await page.click('#listEdit');await page.check('[data-select="a"]');await page.check('[data-select="b"]');
let data=await page.evaluate(()=>JSON.parse(localStorage.getItem('kurashi-v1')));assert.equal(data.items[0][1].qty,3);assert.equal(data.list[1][1].done,false);
await page.fill('#bulkStore','スーパー');await page.click('#bulkApply');data=await page.evaluate(()=>JSON.parse(localStorage.getItem('kurashi-v1')));assert.equal(data.list[0][1].store,'スーパー');assert.equal(data.list[1][1].store,'スーパー');assert.equal(data.list[2][1].store,undefined);
await page.check('#bulkAll');assert.equal(await page.locator('[data-select]:checked').count(),3);await page.uncheck('#bulkAll');assert.equal(await page.locator('[data-select]:checked').count(),0);
await page.click('#listNormal');assert.equal(await page.locator('[data-done="a"]').isChecked(),true);await page.uncheck('[data-done="a"]');data=await page.evaluate(()=>JSON.parse(localStorage.getItem('kurashi-v1')));assert.equal(data.items[0][1].qty,2);
await page.reload();await page.click('#m-store');assert.match(await page.locator('#list').innerText(),/スーパー/);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
await page.screenshot({path:'/workspace/shopping-compact.png',fullPage:true});await page.click('#listEdit');await page.check('[data-select="b"]');await page.screenshot({path:'/workspace/shopping-edit.png',fullPage:true});
assert.deepEqual(errors,[]);console.log('PASS: stable order, purchase/undo, selection isolation, bulk stores, select all, persistence, mobile width');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
