(()=>{
 const box=document.querySelector('[data-kmcalc]');
 if(!box)return;
 const fields=[...box.querySelectorAll('input')], result=box.querySelector('output'), note=box.querySelector('.kmnote'),fb=box.dataset.kmcalc==='facebook';
 const fmt=x=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(x);
 function recalc(){
   const invalid=fields.find(f=>!f.validity.valid||!Number.isFinite(kmVnd.number(f)));
   if(invalid){result.textContent='Kiểm tra lại số liệu';note.textContent=invalid.labels[0].textContent.trim()+' cần từ '+fmt(+(invalid.dataset.min ?? invalid.min))+' đến '+fmt(+(invalid.dataset.max ?? invalid.max))+(invalid.step==='1'||invalid.hasAttribute('data-vnd')?' (số nguyên).':' (tối đa hai chữ số thập phân).');return;}
   const [a,b,c,d]=fields.map(kmVnd.number);
   if(fb){
     if(b>=a){result.textContent='0 đ cho mỗi cuộc trò chuyện';note.textContent='Phần muốn giữ lại đã bằng hoặc cao hơn lãi trước quảng cáo. Hãy kiểm tra lại chi phí hoặc mục tiêu lãi.';return}
     const cap=a-b;
     result.textContent=fmt(Math.floor(cap*Math.round(c*100)/10000))+' đ tối đa mỗi cuộc trò chuyện';
     note.textContent=fmt(cap)+' đ có thể chi cho mỗi đơn × '+fmt(c)+'% tỷ lệ giao thành công. Làm tròn xuống đến đồng.';
   }else{
     const leads=Math.ceil(a*10000/Math.round(b*100)),clicks=Math.ceil(leads*10000/Math.round(c*100));
     if(!Number.isSafeInteger(clicks*d)){result.textContent='Dự toán vượt giới hạn tính';note.textContent='Hãy kiểm tra tỷ lệ phần trăm hoặc chia nhỏ mục tiêu theo kỳ.';return}
     result.textContent=fmt(clicks*d)+' đ tiền quảng cáo dự kiến';
     note.textContent=fmt(a)+' đơn cần khoảng '+fmt(leads)+' yêu cầu và '+fmt(clicks)+' lượt nhấp × '+fmt(d)+' đ. Làm tròn lên ở từng bước.';
   }
 }
 box.addEventListener('input',recalc);
 box.querySelector('[data-reset]').onclick=()=>{kmVnd.reset(fields);recalc()};
 box.querySelector('[data-copy]').onclick=async()=>{
   const u=box.querySelector('.kmlink').href;
   try{await navigator.clipboard.writeText(u);box.querySelector('.kmstatus').textContent='Đã sao chép liên kết, không kèm số liệu.'}
   catch{box.querySelector('.kmstatus').textContent=u}
 };
 recalc();
})();
