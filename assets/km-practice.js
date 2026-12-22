(() => {
  const box=document.querySelector('[data-practice]');
  if (!box) return;
  const number=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:0});
  const money=x=>number.format(x)+' đ';
  const models={
    fee:([budget,rate,min,qty,unit,fixed])=>{
      const total=Math.max(budget*rate/100,min)+qty*unit;
      return 'Gói theo tỷ lệ '+money(total)+'. '+(total===fixed?'Hai gói bằng nhau.':(total>fixed?'Gói cố định':'Gói theo tỷ lệ')+' thấp hơn '+money(Math.abs(total-fixed))+'.');
    },
    message:([room,people,orders,loss])=>orders>people?'Mỗi khách chỉ tính một đơn đầu tiên. Hãy kiểm tra lại số khách.':room*orders<=loss?'Chưa còn ngân sách để mua tin nhắn.':'Tối đa '+money((room*orders-loss)/people)+' để có một khách mới nhắn tin.',
    visits:([spend,visits,sales])=>sales>visits?'Số khách mua vượt số khách ghé.':'Mỗi lượt ghé tốn '+money(spend/visits)+'. '+(sales?'Mỗi khách mua tốn '+money(spend/sales)+'.':'Chưa có khách mua.'),
    extra:([spend,sales,margin])=>'Sau khi trừ phần chi thêm, khoản đóng góp thay đổi '+money(sales*margin-spend)+'. Cần thêm ít nhất '+number.format(Math.ceil(spend/margin))+' đơn so với kỳ gốc để bù khoản chi.',
    plan:([sales,close,rate,cpc,fee])=>{
      const clicks=Math.ceil(sales*10000/(close*rate)),cost=clicks*cpc;
      return 'Cần khoảng '+number.format(clicks)+' lượt nhấp. Tiền quảng cáo '+money(cost)+'. Tổng dự toán gồm phí '+money(cost+fee)+'.';
    },
    click:([cap,clicks,sales])=>sales>clicks?'Kiểm tra lại số lượt nhấp và số khách mua.':'Ngưỡng chi trung bình '+money(cap*sales/clicks)+' cho một lượt nhấp.'
  };
  const fields=Array.from(box.querySelectorAll('input')), result=box.querySelector('output');
  function update(){
    result.textContent=fields.some(f=>!f.validity.valid)?'Điền đủ số hợp lệ. Tỷ lệ tối đa 100%. Không dùng dấu phân tách hàng nghìn.':models[box.dataset.practice](fields.map(f=>f.valueAsNumber));
  }
  box.addEventListener('input',update);
  box.querySelector('button').addEventListener('click',()=>{fields.forEach(f=>f.value=f.defaultValue);update()});
  update();box.hidden=false;
})();
