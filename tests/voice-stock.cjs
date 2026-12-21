const {chromium}=require('playwright');const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('https://stock.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('<script src="firebase-config.js"></script>','')}));
await page.addInitScript(()=>localStorage.setItem('kurashi-v1',JSON.stringify({items:[['chicken',{name:'鶏もも肉',area:'food',sub:'肉・魚',unit:'パック',qty:2}]],list:[['milk',{name:'牛乳',qty:1,done:false}]]})));
await page.goto('https://stock.test/#list');await page.click('#voiceOpen');await page.locator('#voiceSource').evaluate(el=>el.open=true);await page.fill('#voiceText','とりもも1パック、牛乳1本、鶏もも肉1パック');await page.locator('#voiceSource').evaluate(el=>el.open=true);await page.click('#voiceParse');
assert.match(await page.locator('[data-vwarning]').nth(0).innerText(),/2パック/);assert.match(await page.locator('[data-vwarning]').nth(1).innerText(),/登録済み/);assert.match(await page.locator('[data-vwarning]').nth(2).innerText(),/最初の候補/);
await page.click('#voiceAdd');assert.equal(await page.locator('#list .li').count(),1);assert.match(await page.locator('#voiceResult').innerText(),/在庫がある/);
await page.check('[data-vconfirm]');await page.locator('[data-vqty]').first().fill('2');assert.equal(await page.locator('[data-vconfirm]').isChecked(),false);
await page.check('[data-vconfirm]');await page.locator('[data-vname]').first().fill('にんじん');assert.equal(await page.locator('[data-vconfirm]').isChecked(),false); // third row now requires its own confirmation
await page.locator('[data-vname]').first().fill('鶏もも肉');await page.check('[data-vconfirm]');await page.click('#voiceAdd');assert.match(await page.locator('#voiceResult').innerText(),/1件をリストに追加/);assert.equal(await page.locator('#list .li').count(),2);
const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('kurashi-v1')));assert.equal(data.items[0][1].qty,2);assert.equal(data.list.find(([,x])=>x.name==='鶏もも肉')[1].qty,2);
// Zero stock needs no confirmation, and excluding a stocked item permits remaining candidates.
await page.locator('#voiceSource').evaluate(el=>el.open=true);await page.fill('#voiceText','玉ねぎ1個、鶏もも肉1パック');await page.locator('#voiceSource').evaluate(el=>el.open=true);await page.click('#voiceParse');assert.equal(await page.locator('[data-vconfirm]').count(),0);await page.locator('[data-vremove]').nth(1).click();await page.click('#voiceAdd');assert.match(await page.locator('#voiceResult').innerText(),/1件をリストに追加/);
assert.deepEqual(errors,[]);console.log('PASS: stock confirmation, alias matching, duplicate notices, edits reset consent, explicit purchase, stock preserved');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
