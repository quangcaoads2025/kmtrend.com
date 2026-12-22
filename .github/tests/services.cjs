/* All service CTA and preset checks use local files only; no lead is sent. */
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const services={
 'quang-cao-facebook':['facebook','Facebook Ads'],'quang-cao-google':['google','Google Ads'],
 'quang-cao-tiktok':['tiktok','TikTok Ads'],'quang-cao-zalo':['zalo','Zalo Ads'],
 'quang-cao-instagram':['insta','Quảng cáo Instagram'],'quang-cao-youtube':['youtube','Quảng cáo YouTube'],
 'tao-google-maps':['maps','Tạo Google Maps doanh nghiệp'],'seo-google-maps':['local','SEO Google Maps'],
 'tu-van-xac-minh-thuong-hieu':['verify','Tư vấn xác minh và tick xanh'],
 'ho-tro-khoi-phuc-facebook':['fbhelp','Hỗ trợ khôi phục Facebook'],
 'lay-lai-quyen-quan-tri-fanpage':['pagehelp','Hỗ trợ lấy lại quyền quản trị Fanpage'],
 'cham-soc-fanpage':['page','Chăm sóc Fanpage'],'zalo-oa':['oa','Zalo OA'],
 'xay-dung-kenh-tiktok':['channel','Xây dựng kênh TikTok'],'quan-tri-mang-xa-hoi':['social','Quản trị mạng xã hội'],
 'van-hanh-shopee':['shopee','Vận hành gian hàng Shopee'],'van-hanh-tiktok-shop':['shop','Vận hành TikTok Shop'],
 'thiet-ke-website':['web','Thiết kế website'],'seo-website':['seo','SEO website'],
 'thiet-ke-landing-page':['landing','Thiết kế Landing Page'],'cai-dat-ga4-gtm':['ga4','Cài đặt GA4 và GTM'],
 'tu-dong-hoa-doanh-nghiep':['ai','AI và tự động hóa doanh nghiệp'],'hosting-vps':['hosting','Tư vấn hosting và VPS'],
 'bao-tri-website':['care','Bảo trì website'],'toi-uu-toc-do-website':['speed','Tối ưu tốc độ website'],
 'email-doanh-nghiep':['mail','Email theo tên miền doanh nghiệp']
};
(async()=>{
 const options=process.env.KM_CHROME_PATH?{executablePath:process.env.KM_CHROME_PATH}:{channel:'chrome'};
 const b=await chromium.launch({...options,args:['--no-sandbox']});
 try{
 const page=await b.newPage({viewport:{width:390,height:844}});
 let posts=0,errs=[];
 page.on('pageerror',e=>errs.push(e.message));
 await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(r.request().method()!=='GET'){posts++;return r.abort();}
   if(u.origin!=='https://kmtrend.com')return r.abort();
   let file=path.resolve('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
   if(!file.startsWith(process.cwd()+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
   return r.fulfill({path:file});
 });
 // Header regression: seven direct menu entries, two untouched catalogue panels.
 const names=['Trang chủ','Giới thiệu','Dịch vụ','Mạng xã hội','Quy trình','Dự án','Bài viết'];
 const expectedLinks=['/','/gioi-thieu/','/quy-trinh/','/du-an/','/bai-viet/'];
 const widths=[320,360,375,390,430,768,1024,1199,1200,1210,1280,1366,1440,1920];
 for(const url of ['https://kmtrend.com/','https://kmtrend.com/dich-vu/quang-cao-facebook/']){
   await page.goto(url);
   const nav=page.locator('.premium-main-nav.km-enhanced');
   await nav.waitFor({state:'attached'});
   for(const width of widths){
     await page.setViewportSize({width,height:850});
     const mobile=width<1200;
     if(mobile)await page.locator('.menu-toggle').click();
     const actual=await nav.evaluate(n=>{
       const items=[...n.querySelectorAll(':scope > .nav-link')];
       const box=n.getBoundingClientRect(), brand=document.querySelector('.premium-brand').getBoundingClientRect(), tools=document.querySelector('.km-tools').getBoundingClientRect();
       return {names:items.map(e=>e.textContent.trim()), links:items.filter(e=>e.matches('a')).map(e=>e.getAttribute('href')),
         casing:items.map(e=>getComputedStyle(e).textTransform),
         overflow:items.some(e=>{const r=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+1||r.left<box.left-1||r.right>box.right+1}),
         overlap:innerWidth>=1200&&(items[0].getBoundingClientRect().left<brand.right||items.at(-1).getBoundingClientRect().right>tools.left),
         nowrap:items.every(e=>getComputedStyle(e).whiteSpace==='nowrap')};
     });
     assert.deepEqual(actual.names,names,url+' '+width);
     assert.deepEqual(actual.links,expectedLinks,url+' '+width);
     assert(actual.casing.every(x=>x==='uppercase'),url+' '+width+' casing');
     assert(!actual.overflow&&!actual.overlap&&actual.nowrap,url+' '+width+' '+JSON.stringify(actual));
     if([320,390,1200,1440].includes(width)){
       for(const id of ['km-services-list','km-social-list']){
         const trigger=nav.locator(':scope > button[aria-controls="'+id+'"]');
         if(mobile)await trigger.click();else await trigger.hover();
         const panel=page.locator('#'+id);await panel.waitFor();
         assert.equal(await trigger.getAttribute('aria-expanded'),'true');
         assert(await panel.locator('summary,a').evaluateAll(es=>es.length>0&&es.every(e=>getComputedStyle(e).textTransform==='none')),url+' '+width+' submenu casing');
         if(mobile){await panel.locator('summary').first().click();assert(await panel.locator('details').first().evaluate(e=>e.open));await trigger.click();}
         else {await page.mouse.move(1,400);await panel.waitFor({state:'hidden'});}
       }
     }
     if(mobile){await page.keyboard.press('Escape');await nav.waitFor({state:'hidden'});}
     console.log('PASS header',url,width);
   }
 }
 await page.setViewportSize({width:390,height:844});
 assert.equal(Object.keys(services).length,26);
 for(const [slug,[key,label]] of Object.entries(services)){
   const url='https://kmtrend.com/dich-vu/'+slug+'/';
   assert.equal((await page.goto(url)).status(),200);
   assert.equal(await page.locator('main h1').count(),1);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url);
   assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'),/^https:\/\/kmtrend\.com\/assets\/share\//);
   const schemas=await page.locator('script[type="application/ld+json"]').allTextContents();
   assert(schemas.flatMap(t=>{const j=JSON.parse(t);return j['@graph']||[j]}).some(s=>s['@type']==='Service'&&s.url===url));
   const quotes=page.locator('main a[data-quote]');
   assert((await quotes.count())>0);
   const href='/lien-he/?dich-vu='+key+'#leadForm';
   assert((await quotes.evaluateAll(es=>es.map(e=>e.getAttribute('href')))).every(h=>h===href));
   assert.equal((await page.goto(new URL(await quotes.first().getAttribute('href'),url).href)).status(),200);
   const select=page.locator('#leadForm select[name="service"]');
   await select.waitFor(); const selected=select.locator('option:checked');
   assert.equal(await selected.getAttribute('data-km'),key);
   assert.equal((await selected.textContent()).trim(),label);
   assert.equal(await page.locator('#leadForm [name="message"]').inputValue(),'Tôi cần tư vấn và báo giá dịch vụ '+label+'. ');
   assert.equal(await page.locator('#leadForm [name="phone"]').inputValue(),'');
   console.log('PASS',slug,key,label);
 }
 assert.equal(posts,0);assert.deepEqual(errs,[]);
 console.log('PASS 26/26; zero outbound POST; no real lead submitted.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
