const {chromium}=require('playwright-core'), assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try {
 for(const [i,path] of ['/lien-he/','/','/mang-xa-hoi/','/quy-trinh/'].entries()){
 const page=await b.newPage({viewport:{width:390,height:844}});
 await page.route('**/*',r=>{
 const u=new URL(r.request().url());
 if(u.hostname==='127.0.0.1'||['script.google.com','script.googleusercontent.com'].includes(u.hostname))return r.continue();
 return r.abort();
 });
 page.on('response',r=>{if(r.url().startsWith('https://script.'))console.log(path,r.status())});
 page.on('requestfailed',r=>{if(r.url().startsWith('https://script.'))console.log(path,r.failure()?.errorText)});
 await page.goto('http://127.0.0.1:8765'+path);
 const f=page.locator('#leadForm');
 await f.locator('[name=name]').fill('KMTrend Kiểm Thử');
 await f.locator('[name=phone]').fill('090000002'+i);
 await f.locator('select').selectOption({index:1});
 await f.locator('textarea').fill('KMTrend Direct QA '+path);
 if(i===0) await f.locator('input[type=checkbox]').check();
 await f.locator('button[type=submit]').click();
 await f.locator('#formStatus.is-success,#formStatus.is-error').waitFor({timeout:36000});
 const result=await f.locator('#formStatus').innerText();
 console.log(path,result);assert.match(result,/đã nhận/);
 await page.close();
 }
 } finally{await b.close()}
})()
