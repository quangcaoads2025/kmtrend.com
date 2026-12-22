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
