const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({...(process.env.KM_CHROME_PATH?{executablePath:process.env.KM_CHROME_PATH}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
 for(const width of [360,390,768,1366]){
 const page=await b.newPage({viewport:{width,height:900}});page.setDefaultTimeout(6000);
 let errors=[],sent=[],code=200;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async r=>{
 let u=new URL(r.request().url());
 if(u.host==='kmtrend.com' && (u.pathname.endsWith('/')||['/assets/app.js','/assets/site.css'].includes(u.pathname)))return r.fulfill({path:'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')});
 if (u.host==='kmtrend.com' && /^\/assets\/[\w./-]+$/.test(u.pathname) && fs.existsSync('.'+u.pathname)) return r.fulfill({path:'.'+u.pathname});
 if(u.host==='script.google.com' && u.pathname.endsWith('/exec')){
 assert.equal(r.request().method(),'POST');
 sent.push(JSON.parse(r.request().postData()));
 return r.fulfill({status:200,json:{ok:code===200,verified:code===200,duplicate:code===429},headers:{'Access-Control-Allow-Origin':'*'}})}
 return r.abort();
 });
 for(let source of ['/','/lien-he/','/mang-xa-hoi/','/quy-trinh/']){
 code=200;await page.goto('https://kmtrend.com'+source);
 const f=page.locator('#leadForm'),btn=f.locator('button[type=submit]'),status=f.locator('#formStatus');
 const fill=(n,v)=>f.locator('[name='+n+']').fill(v);
 await fill('name','   ');await fill('phone','0900000000');await f.locator('select').selectOption({index:1});
 const consent=f.locator('[name=consent]');
 assert.equal(await consent.isChecked(),false);
 assert.equal(await f.locator('.contact-form-consent a').getAttribute('href'),'/chinh-sach-bao-mat/');
 await consent.check();
 let start=sent.length;await btn.click();assert.equal(sent.length,start);
 await fill('name','Kiểm Thử');await fill('phone','0000000000');await btn.click();assert.equal(sent.length,start);
 await fill('phone','0900000000');
 await consent.uncheck();await btn.click();assert.equal(sent.length,start);
 assert.match(await status.textContent(),/đồng ý/);
 await consent.check();
 assert.equal(await status.textContent(),'');
 await fill('message','x'.repeat(1500));
 for(code of [502,429,200]){
 await btn.click();await status.filter({hasText:code===502?'Chưa xác nhận':code===429?'5 phút':'đã nhận'}).waitFor();
 assert.equal(sent.at(-1).source,source);
 assert.equal(sent.at(-1).consent,'yes');
 assert.equal(sent.at(-1).message,'x'.repeat(1500));
 assert.match(sent.at(-1).attribution,/^\[KM\|/);
 }
 assert.equal(sent.length,start+3);assert.equal(await f.locator('[name=phone]').inputValue(),'');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth?Array.from(document.querySelectorAll('body *')).filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right]):null);
 if(overflow)console.log(width,source,JSON.stringify(overflow));
 assert.equal(overflow,null);
 assert.deepEqual(errors,[]);console.log(width,source,'PASS');
 }
 await page.close()}
 }finally{await b.close()}
})()
