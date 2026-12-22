(()=>{
 const box=document.querySelector('#km-tools46');
 if(!box)return;
 const fmt=n=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(n);
 const v=n=>fmt(Math.round(n))+' đ';
 const models={
 tiktok:['Đơn mục tiêu|Chi phí mỗi đơn (đ)','20|65000',([n,c])=>v(n*c)+' ngân sách quảng cáo. Chưa gồm sản xuất video.'],
 zalo:['Yêu cầu cần nhận|Chi phí mỗi yêu cầu (đ)','30|40000',([n,c])=>v(n*c)+' ngân sách quảng cáo. Tách yêu cầu trùng khi đối soát.'],
 roas:['Doanh thu từ quảng cáo (đ)|Chi quảng cáo (đ)','12000000|3000000',([r,c])=>'ROAS '+fmt(r/c)+' lần. Đây là tỷ số doanh thu trên chi quảng cáo, chưa trừ giá vốn.'],
 roi:['Doanh thu tăng thêm (đ)|Tổng chi phí tăng thêm (đ)','12000000|9500000',([r,c])=>'ROI '+fmt((r-c)/c*100)+'%. Lợi nhuận tăng thêm '+v(r-c)+'. Tính cả giá vốn và chi phí vận hành.'],
 balance:['Giá bán (đ)|Tổng chi phí khác mỗi đơn (đ)','350000|240000',([r,c])=>r>c?'Chi tối đa '+v(r-c)+' quảng cáo mỗi đơn để hòa vốn.':'Không còn dư để chi quảng cáo.'],
 cpl:['Chi quảng cáo (đ)|Khách tiềm năng hợp lệ','3000000|60',([c,n])=>v(c/n)+' cho một khách tiềm năng. Loại yêu cầu trùng trước khi tính.'],
 web:['Số mẫu trang|Chi thiết kế và lập trình mỗi mẫu (đ)|Hạ tầng năm đầu (đ)','5|1500000|1000000',([n,p,f])=>'Dự toán năm đầu '+v(n*p+f)+'. Chưa cộng chức năng riêng ngoài đơn giá nhập.'],
 seo:['Số tháng|Phí mỗi tháng (đ)|Chi khởi tạo (đ)','6|5000000|1500000',([m,p,f])=>'Tổng chi '+v(m*p+f)+'. Chỉ cộng chi khởi tạo nếu chưa nằm trong phí tháng.'],
 plan:['Ngân sách mỗi tháng (đ)|Số tháng|Tỷ lệ dành cho quảng cáo (%)','20000000|3|65',([b,n,r])=>'Toàn kỳ '+v(b*n)+'. Quảng cáo '+v(b*n*r/100)+'. Phần khác '+v(b*n-Math.round(b*n*r/100))+'.']
 };
 const picker=box.querySelector('select'),fields=box.querySelector('.km-inputs'),out=box.querySelector('output');
 const format=f=>{if(!f.dataset.money)return;const x=f.value.trim().replace(/\s*(đ|₫|vnd)$/i,'');if(!/^\d+(?:\.\d+)*$/.test(x)||x.replaceAll('.','').length>11)return;const tail=f.value.slice(f.selectionStart).replace(/\D/g,'').length;f.value=fmt(Number(x.replaceAll('.','')));let i=f.value.length;for(let n=tail;n&&i;)if(f.value[--i]!=='.')n--;f.setSelectionRange(i,i)};
 function calc(){
  const args=[...fields.querySelectorAll('input')].map(f=>f.dataset.money?(/^\d{1,3}(\.\d{3})*$/.test(f.value)?Number(f.value.replaceAll('.','')):NaN):f.valueAsNumber);
  out.textContent=args.some((x,i)=>!Number.isSafeInteger(x)||x<0||x>(fields.querySelectorAll('input')[i].dataset.money?1e10:100000)||(!x&&(['cpl','roas','roi'].includes(picker.value)&&i===1||i===0&&['web','seo','zalo','tiktok'].includes(picker.value)||picker.value==='plan'&&i===1))||picker.value==='plan'&&i===2&&x>100)?'Kiểm tra số nguyên, mẫu số phải lớn hơn 0 và tỷ lệ không vượt 100%.':models[picker.value][2](args)
 }
 const related={
  tiktok:['quang-cao-tiktok','Quảng cáo TikTok'],zalo:['quang-cao-zalo','Quảng cáo Zalo'],
  web:['thiet-ke-website','Thiết kế website'],seo:['seo-website','SEO website'],
  roas:['cai-dat-ga4-gtm','Đo doanh thu quảng cáo'],roi:['cai-dat-ga4-gtm','Đo chuyển đổi'],
  cpl:['cai-dat-ga4-gtm','Đo khách tiềm năng'],balance:['quang-cao-google','Quảng cáo Google'],
  plan:['','Chọn dịch vụ marketing']
 };
 const link=box.querySelector('[data-tool-service]');
 function render(){
  const [slug,label]=related[picker.value];
  if(link){link.href='/dich-vu/'+(slug?slug+'/':'');link.textContent=label}
  const [labels,defaults]=models[picker.value];fields.replaceChildren();
  labels.split('|').forEach((s,i)=>{const l=document.createElement('label'),f=document.createElement('input');l.textContent=s;f.inputMode='numeric';if(s.endsWith('(đ)'))f.dataset.money='1';else f.type='number';f.value=defaults.split('|')[i];format(f);l.append(f);fields.append(l)});calc()
 }
 fields.oninput=e=>{if(!e.isComposing){format(e.target);calc()}};
 fields.onbeforeinput=e=>{let f=e.target,i=f.selectionStart;if(f.dataset.money&&i===f.selectionEnd&&e.inputType==='deleteContentBackward'&&f.value[i-1]==='.')f.setSelectionRange(Math.max(0,i-2),i)};
 picker.onchange=render;box.querySelector('button').onclick=render;render();
 const title=document.querySelector('#km-title-check');title.oninput=()=>title.nextElementSibling.textContent=Array.from(title.value.trim().normalize('NFC')).length+' ký tự. Đưa ý chính lên đầu. Độ dài hiển thị thay đổi theo thiết bị.';
 const utm=document.querySelector('#km-utm');utm.oninput=()=>{
 const [base,source,medium,campaign]=[...utm.querySelectorAll('input')].map(x=>x.value.trim());let result;
 try{let u=new URL(base);if(u.protocol!=='https:'||u.username||u.password||![source,medium,campaign].every(x=>/^[a-z0-9_-]+$/i.test(x)))throw Error();for(let [key,x] of Object.entries({source,medium,campaign}))u.searchParams.set('utm_'+key,x);result=u.href}catch{result='Nhập URL https và ba nhãn không dấu, dùng chữ, số, dấu gạch ngang hoặc gạch dưới.'}utm.querySelector('output').textContent=result
 };utm.oninput();
 const resetTitle=document.querySelector('#km-reset-title');
 if(resetTitle)resetTitle.onclick=()=>{title.value='';title.oninput();title.focus()};
 const resetUtm=document.querySelector('#km-reset-utm');
 if(resetUtm)resetUtm.onclick=()=>{utm.querySelectorAll('input').forEach(f=>f.value=f.defaultValue);utm.oninput()};
})();
