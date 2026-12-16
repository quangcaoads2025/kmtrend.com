const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
 try{
 for(const width of [360,390,768,1366]){
 const page=await b.newPage({viewport:{width,height:900}});page.setDefaultTimeout(6000);
 let errors=[],sent=[],code=200;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async r=>{
 let u=new URL(r.request().url());
 if(u.host==='kmtrend.com' && (u.pathname.endsWith('/')||['/assets/app.js','/assets/site.css'].includes(u.pathname)))return r.fulfill({path:'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')});
 if (u.host==='kmtrend.com' && /^\/assets\/[\w./-]+$/.test(u.pathname) && fs.existsSync('.'+u.pathname)) return r.fulfill({path:'.'+u.pathname});
 if(u.host==='challenges.cloudflare.com')return r.fulfill({contentType:'application/javascript',body:"window.turnstile={ready:f=>f(),render:(el,o)=>{window.resume=()=>o.callback('local');resume();return 1},reset:()=>resume()}"});
 if(u.pathname==='/api/leads'){
 if(r.request().method()==='POST')sent.push(r.request().postDataJSON());
 return r.fulfill({status:code,json:{ok:code===200,sitekey:'mock'},headers:{'Access-Control-Allow-Origin':'*'}})}
 return r.abort();
 });
 for(let source of ['/','/lien-he/','/mang-xa-hoi/','/quy-trinh/']){
 code=200;await page.goto('https://kmtrend.com'+source);
 const f=page.locator('#leadForm'),btn=f.locator('button[type=submit]'),status=f.locator('#formStatus');
 const fill=(n,v)=>f.locator('[name='+n+']').fill(v);
 await fill('name','   ');await fill('phone','0900000000');await f.locator('select').selectOption({index:1});
 if(source==='/lien-he/')await f.locator('[type=checkbox]').check();
 let start=sent.length;await btn.click();assert.equal(sent.length,start);
 await fill('name','Kiểm Thử');await fill('phone','0000000000');await btn.click();assert.equal(sent.length,start);
 await fill('phone','0900000000');
 for(code of [502,429,200]){
 await btn.click();await status.filter({hasText:code===502?'Chưa xác nhận':code===429?'5 phút':'đã nhận'}).waitFor();
 assert.equal(sent.at(-1).source,source);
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
