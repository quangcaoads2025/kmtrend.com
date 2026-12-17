/* Compare the exact previous production tree to the proposed revision.
 * External services are blocked; no real lead requests are sent. */
const {chromium,webkit}=require('playwright-core'), fs=require('fs'),assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8764',NEXT='http://127.0.0.1:8765';
const widths=[320,360,375,390,414,430,440,500,768,900,901,1024,1280,1440,1600,1858,1920];
const allPaths=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/kmtrend.com([^<]*)<\/loc>/g)].map(m=>m[1]||'/');
assert.equal(allPaths.length,111);
const smoke=process.env.ENGINE==='webkit-smoke';
const paths=smoke?allPaths.filter(p=>p==='/'||p.split('/').filter(Boolean).length===1||p.includes('dich-vu-tao-vi-tri-google-maps-va-zalo')||p.includes('tai-khoan-facebook-bi-khoa')||p.includes('tu-khoa-phu-dinh-cach')):allPaths;
const aliases={'/bai-viet.html':'/bai-viet/','/dich-vu.html':'/dich-vu/','/du-an.html':'/du-an/','/gioi-thieu.html':'/gioi-thieu/','/lien-he.html':'/lien-he/','/privacy.html':'/chinh-sach-bao-mat/'};
async function load(page,origin,path){
 const response=await page.goto(origin+path,{waitUntil:'load',timeout:25000});
 assert(response?.ok(),'HTTP '+path);
 await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}'});
 await page.evaluate(async()=>{for(const e of document.querySelectorAll('body,body *')){e.style.setProperty('animation','none','important');e.style.setProperty('transition','none','important')}await document.fonts.ready});
}
async function snapshot(page){
 return page.evaluate(()=>{
  const props=['display','visibility','position','font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-align','text-wrap','white-space','word-break','overflow-wrap','color','background-color','background-image','border-top-color','border-top-width','border-radius','box-shadow','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-bottom','gap','align-items','justify-content','overflow-x','opacity','object-fit','grid-template-columns'];
  const normalize=s=>s.replace(/http:\/\/127\.0\.0\.1:876[45]/g,'').replace(/\?v=[\w-]+/g,'');
  const round=x=>Math.round(x*10)/10;
  const rows=[];
  for(const e of document.querySelectorAll('body *')){
   if(e.matches('script,style,noscript,template,iframe,canvas,svg *,link'))continue;
   const r=e.getBoundingClientRect(); if(!r.width||!r.height)continue;
   const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none')continue;
   // Exclude continuously moving decorative rails, retaining their enclosing box.
   if(e.closest('.brand-track,.marquee-track,.brand-rail-track'))continue;
   rows.push([e.tagName,typeof e.className==='string'?e.className:'',round(r.x),round(r.y),round(r.width),round(r.height),...props.map(p=>normalize(s.getPropertyValue(p)))]);
  }
  return {rows,overflow:document.documentElement.scrollWidth>innerWidth+1,h1:document.querySelectorAll('h1').length,nav:[...document.querySelectorAll('.floating-contact a,.floating-register-cta,.km-register,.footer-contact-button,.km-call')].map(a=>a.getAttribute('href'))}
 })
}
(async()=>{
 const engine=process.env.ENGINE?.startsWith('webkit')?'webkit':'chromium';
 const browser=await (engine==='webkit'?webkit.launch():chromium.launch({channel:'chrome',args:['--no-sandbox']}));
 const failures=[];let tested=0,existingOverflow=0;
 const tasks=[...paths];const artifacts=process.env.RUNNER_TEMP+'/layout-'+(process.env.ENGINE||engine);fs.mkdirSync(artifacts,{recursive:true});
 try{
  await Promise.all(Array.from({length:4},async()=>{
   const before=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),after=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
   for(const page of [before,after]){
    await page.route('**/*',r=>r.request().url().startsWith(BASE+'/')||r.request().url().startsWith(NEXT+'/')?r.continue():r.abort());
   }
   let errors=[];after.on('pageerror',e=>errors.push(e.message));
   while(tasks.length){
    const path=tasks.shift();errors=[];
    try{
     await Promise.all([load(before,BASE,path),load(after,NEXT,path)]);
     for(const width of widths){
      const height=width<768?844:900;
      await Promise.all([before.setViewportSize({width,height}),after.setViewportSize({width,height})]);
      await Promise.all([before.waitForTimeout(50),after.waitForTimeout(50)]);
      const [a,b]=await Promise.all([snapshot(before),snapshot(after)]);tested++;
      if(b.h1!==1||b.overflow||JSON.stringify(a.nav)!==JSON.stringify(b.nav)){
       if(b.overflow&&a.overflow)existingOverflow++;
       else failures.push({path,width,type:'navigation, overflow or H1',before:{overflow:a.overflow,h1:a.h1,nav:a.nav},after:{overflow:b.overflow,h1:b.h1,nav:b.nav}});
      }
      if(JSON.stringify(a.rows)!==JSON.stringify(b.rows)){
       const i=a.rows.findIndex((r,j)=>JSON.stringify(r)!==JSON.stringify(b.rows[j]));
       failures.push({path,width,type:'rendered layout mismatch',counts:[a.rows.length,b.rows.length],first:i,before:a.rows[i],after:b.rows[i]});
      }
      if([390,1440].includes(width)&&['/','/dich-vu/','/bai-viet/','/gioi-thieu/','/bai-viet/dich-vu-tao-vi-tri-google-maps-va-zalo/'].includes(path)){
       const prefix=artifacts+'/'+(path.replace(/\//g,'-')||'home')+width;
       await Promise.all([before.screenshot({path:prefix+'-before.png'}),after.screenshot({path:prefix+'-after.png'})]);
      }
     }
     if(errors.length)failures.push({path,type:'JS',errors});
    }catch(e){failures.push({path,error:e.message});}
   }
   await before.close();await after.close();
  }));
  const p=await browser.newPage({viewport:{width:390,height:844}});
  await p.route('**/*',r=>r.request().url().startsWith(NEXT+'/')?r.continue():r.abort());
  for(const [alias,target] of Object.entries(aliases)){
   await p.goto(NEXT+alias+'?kmverify=1#kmtest');await p.waitForURL(NEXT+target+'?kmverify=1#kmtest'); 
  }
  await p.close();
 }finally{await browser.close()}
 const result={engine,smoke,urls:paths.length,widths,tested,existingOverflow,failures:failures.length,examples:failures.slice(0,12),aliases:Object.keys(aliases).length};
 fs.writeFileSync(artifacts+'/report.json',JSON.stringify({...result,details:failures},null,2));
 console.log(JSON.stringify(result));
 assert.equal(tested,paths.length*widths.length);assert.equal(failures.length,0);
})().catch(e=>{console.error(e);process.exitCode=1});
