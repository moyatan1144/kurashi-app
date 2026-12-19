const {chromium}=require('playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage();
 await page.route('https://auto.test/**',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('<script src="firebase-config.js"></script>','')}));
 await page.addInitScript(()=>{
 const item=(name,sub,area='goods')=>({name,sub,area,cat:'台所',days:10,variants:[{id:'v1',name:'通常',amount:1}],stock:[],cur:null,log:[]});
 localStorage.setItem('kurashi-v1',JSON.stringify({items:[['soy',item('醤油','調味料')],['soap',item('洗剤','キッチン用品')],['chicken',item('鶏もも肉','肉・魚','food')]],list:[['existing',{name:'牛乳',qty:1,done:false}]]}));
 });
 await page.goto('https://auto.test/#list');
 await page.waitForFunction(()=>document.querySelectorAll('#list .li').length===3);
 const names=await page.locator('#list .nm').allTextContents();assert.deepEqual(names.sort(),['牛乳','醤油','洗剤'].sort());
 // Re-render/requeue without reload's seed script: updating shopping interval triggers autoFill again.
 await page.click('#t-manage');await page.selectOption('#sInt','3');
 await page.waitForTimeout(750);assert.equal(await page.locator('#list .li').count(),3);
 console.log('PASS: seasonings and household goods auto-added; food excluded; existing list preserved; no duplicates');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
