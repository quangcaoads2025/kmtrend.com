import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';


// In-memory doubles only. No Google, Cloudflare or customer traffic.
const env={};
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
vm.runInContext(fs.readFileSync('.github/integration/Code.gs','utf8'),context);
const lead={consent:'yes',name:'Kiểm Thử',phone:'0900000000',service:'Facebook Ads',message:'=1+1',source:'/'};
const send=data=>JSON.parse(context.doPost({postData:{contents:JSON.stringify({...lead,...data})}}));
for (const data of [{name:'   '},{phone:'0000000000'},{message:'a'.repeat(1501)},{source:'/fake/'},{website:'spam'},{service:'Khác'},{source:'/lien-he/',service:'Khác',consent:''},{consent:undefined},{attribution:'untrusted'}])assert.equal(send(data).ok,false);
assert.equal(rows.length,1);
for(const [i,source] of ['/','/quy-trinh/','/mang-xa-hoi/','/lien-he/'].entries()){
 const data={source,phone:'090000000'+i,service:i===3?'Khác':lead.service,consent:'yes'};
 assert.equal(send(data).verified,true);
 assert.deepEqual(Array.from(rows.at(-1).slice(1)),[lead.name,data.phone,data.service,lead.message,'https://kmtrend.com'+source]);
 assert.equal(send(data).duplicate,true);
 assert.equal(locked,false);
}
assert.equal(rows.length,5);
const attribution='[KM|facebook|zalo_ads|/dich-vu/]';
const message='á'.repeat(1500);
assert.equal(send({phone:'0900000007',message,attribution}).verified,true);
assert.equal(rows.at(-1)[4],message+'\n'+attribution);
assert.equal(rows.at(-1)[5],'https://kmtrend.com/');
invalid=true;assert.equal(send({phone:'0900000005'}).ok,false);
headers[0]='wrong';assert.equal(send({phone:'0900000006'}).ok,false);
assert.equal(locked,false);
console.log('PASS: four direct sources, validation, duplicate, readback');
