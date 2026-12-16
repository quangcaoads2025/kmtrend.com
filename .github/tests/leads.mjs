import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import worker from '../../integration/worker.mjs';

// In-memory doubles only. No Google, Cloudflare or customer traffic.
const env={APPS_SCRIPT_URL:'https://script.google.com/macros/s/test/exec',SHEETS_SECRET:'x'.repeat(32),TURNSTILE_SITE_KEY:'test',TURNSTILE_SECRET_KEY:'test'};
const headers=['Dấu thời gian','Họ Tên Khách','Số điện thoại','Dịch vụ quan tâm','Nội Dung','Ghi chú'];
const rows=[headers];
let locked=false,invalid=false,verified=true;
const sheet={
  getLastRow:()=>rows.length,getMaxRows:()=>100,
  getRange:(r,c,n,w)=>({
    getDisplayValues:()=>[headers],
    getValues:()=>rows.slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+w)),
    getFormulas:()=>[[invalid?'=1':'']],
    setNumberFormat:fmt=>assert.equal(fmt,'@'),
    setValues:([row])=>rows.push(row.map(v=>typeof v==='string'?v.replace(/^'/,''):v))
  })
};
const context=vm.createContext({Date,PropertiesService:{getScriptProperties:()=>({getProperty:k=>env[k]})},
 LockService:{getScriptLock:()=>({waitLock:()=>locked=true,hasLock:()=>locked,releaseLock:()=>locked=false})},
 SpreadsheetApp:{openById:()=>({getSheetByName:t=>t==='KMTrend.com'?sheet:null}),flush(){}},
 ContentService:{MimeType:{JSON:1},createTextOutput:s=>({setMimeType:()=>s})}});
vm.runInContext(fs.readFileSync('integration/Code.gs','utf8'),context);
const lead={name:'Kiểm Thử',phone:'0900000000',service:'Facebook Ads',message:'=1+1',source:'/',token:'test'};
const post=(data,origin='https://kmtrend.com')=>worker.fetch(new Request('https://example.test/api/leads',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...lead,...data})}),env).then(r=>r.status);
globalThis.fetch=async (url,opts)=>{
 if(url===env.APPS_SCRIPT_URL)return new Response(context.doPost({postData:{contents:opts.body}}));
 assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');
 return Response.json({success:verified,hostname:'kmtrend.com',action:'lead'});
};
for (const data of [{name:'   '},{phone:'0000000000'},{message:'a'.repeat(1501)},{source:'/fake/'},{website:'spam'},{token:''},{service:'Khác'}])assert.equal(await post(data),400);
assert.equal(await post({},'https://example.test'),403);
assert.equal(await post({message:'a'.repeat(11000)}),413);
verified=false;assert.equal(await post({}),403);verified=true;
assert.equal(rows.length,1);
for(const [i,source] of ['/','/quy-trinh/','/mang-xa-hoi/','/lien-he/'].entries()){
 const data={source,phone:'090000000'+i,service:i===3?'Khác':lead.service};
 assert.equal(await post(data),200);
 assert.deepEqual(Array.from(rows.at(-1).slice(1)),[lead.name,data.phone,data.service,lead.message,'https://kmtrend.com'+source]);
 assert.equal(await post(data),429);
 assert.equal(locked,false);
}
assert.equal(rows.length,5);
invalid=true;assert.equal(await post({phone:'0900000005'}),502);
headers[0]='wrong';assert.equal(await post({phone:'0900000006'}),502);
globalThis.fetch=async()=>{throw Error('offline')};
assert.equal(await post({}),502);
assert.equal(locked,false);
console.log('PASS: in-memory Worker and Apps Script');
