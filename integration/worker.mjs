const services = ["Facebook Ads","Google Ads","TikTok Ads","Zalo Ads","Sàn TMĐT","Website & phần mềm","Dịch vụ mạng xã hội","Quảng cáo đa nền tảng","Website & Landing Page","Nội dung & Mạng xã hội","AI & Automation","Đo lường & Dữ liệu","Khác"];
export default {
  async fetch(req,env) {
    const url=new URL(req.url);
    const origin=req.headers.get('Origin');
    if(!['https://kmtrend.com','https://www.kmtrend.com'].includes(origin))return new Response(null,{status:403});
    const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'Vary':'Origin',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
    const reply=(status,extra={})=>Response.json({ok:status===200,...extra},{status,headers});
    if(url.pathname!='/api/leads') return reply(404);
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
    const {APPS_SCRIPT_URL, SHEETS_SECRET, TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY}=env;
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(APPS_SCRIPT_URL) ||
       !SHEETS_SECRET || SHEETS_SECRET.length<32 || !TURNSTILE_SITE_KEY || !TURNSTILE_SECRET_KEY) return reply(503);
    if(req.method==='GET') return reply(200,{sitekey:TURNSTILE_SITE_KEY});
    if(req.method!=='POST') return reply(405);
    if(!req.headers.get('Content-Type')?.startsWith('application/json')) return reply(403);
    if(Number(req.headers.get('Content-Length'))>10000) return reply(413);
    const reader=req.body?.getReader();
    if (!reader) return reply(400);
    let data;
    try {
      const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:false});
      let body='', size=0;
      for (;;) {
        const {done,value}=await reader.read();
        if (done) break;
        size+=value.byteLength;
        if (size>10000) { await reader.cancel(); return reply(413); }
        body+=decoder.decode(value,{stream:true});
      }
      data=JSON.parse(body+decoder.decode());
    } catch { return reply(400); }
    if(!data || data.website || typeof data.token!=='string' || !data.token || data.token.length>2048) return reply(400);
    const {name,phone,service,message,source}=data;
    if (!['/','/mang-xa-hoi/','/quy-trinh/','/lien-he/'].includes(source)) return reply(400);
    if(typeof name!=='string'|| !/^[\p{L}\p{M} .'’\-]{2,80}$/u.test(name.trim()) ||
       !/\p{L}.*\p{L}/u.test(name) || typeof phone!=='string'|| !/^0[35789]\d{8}$/.test(phone) ||
       !(source==='/lien-he/' ? services.slice(7) : services.slice(0,7)).includes(service)|| typeof message!=='string'||message.length>1500) return reply(400);
    try {
      const verification=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
        method:'POST',body:new URLSearchParams({secret:TURNSTILE_SECRET_KEY,response:data.token}),
        signal:AbortSignal.timeout(6000)
      });
      const test=await verification.json();
      if(!verification.ok||!test.success||test.hostname!==new URL(origin).hostname||test.action!=='lead')return reply(403);
      const response=await fetch(APPS_SCRIPT_URL,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({secret:SHEETS_SECRET,name:name.trim(),phone,service,source,message:message.trim()}),
        signal:AbortSignal.timeout(16000)});
      const result=await response.json();
      return reply(response.ok && result.ok===true && result.verified===true?200:result.duplicate?429:502);
    }catch{return reply(502)}
  }
};
