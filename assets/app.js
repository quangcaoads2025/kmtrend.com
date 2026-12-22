
const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

if (menuButton && mainNav) {
  const setMenu = open => {
    mainNav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  };
  menuButton.addEventListener('click', () => setMenu(!mainNav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (mainNav.classList.contains('open') && !menuButton.contains(event.target) &&
        (!mainNav.contains(event.target) || event.target.closest('a'))) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mainNav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  window.matchMedia('(max-width: 1199px)').addEventListener?.('change', () => setMenu(false));
}

// Map service URLs to the existing form contract. Only named services enter analytics.
const kmServices = {"facebook":["Facebook Ads",0],"google":["Google Ads",0],"tiktok":["TikTok Ads",0],"zalo":["Zalo Ads",0],"insta":["Quảng cáo Instagram",0],"youtube":["Quảng cáo YouTube",0],"web":["Thiết kế website",1],"landing":["Thiết kế Landing Page",1],"care":["Bảo trì website",1],"speed":["Tối ưu tốc độ website",1],"hosting":["Tư vấn hosting và VPS",1],"mail":["Email theo tên miền doanh nghiệp",1],"page":["Chăm sóc Fanpage",2],"oa":["Zalo OA",2],"fbhelp":["Hỗ trợ khôi phục Facebook",2],"pagehelp":["Hỗ trợ lấy lại quyền quản trị Fanpage",2],"verify":["Tư vấn xác minh và tick xanh",2],"channel":["Xây dựng kênh TikTok",2],"social":["Quản trị mạng xã hội",2],"ai":["AI và tự động hóa doanh nghiệp",3],"ga4":["Cài đặt GA4 và GTM",4],"seo":["SEO website",5],"maps":["Tạo Google Maps doanh nghiệp",5],"local":["SEO Google Maps",5],"shopee":["Vận hành gian hàng Shopee",5],"shop":["Vận hành TikTok Shop",5]};
const kmPaths = new Set([
  "/chinh-sach/",
  "/",
  "/gioi-thieu/",
  "/dich-vu/",
  "/mang-xa-hoi/",
  "/quy-trinh/",
  "/du-an/",
  "/lien-he/",
  "/bai-viet/",
  "/chinh-sach-bao-mat/",
  ...[
    "facebook-bi-vo-hieu-hoa/",
    "tu-khoa-phu-dinh-cach-loc-truy-van-lang-phi-ngan-sach/",
    "toi-uu-trang-dich-google-ads-de-cai-thien-ty-le-chuyen-doi/",
    "thiet-lap-theo-doi-chuyen-doi-google-ads-dung-ngay-tu-dau/",
    "retargeting-facebook-ads-thiet-ke-thong-diep-theo-muc-do-quan-tam/",
    "quy-trinh-kiem-tra-pixel-va-su-kien-chuyen-doi-truoc-khi-chay-quang-cao/",
    "khi-nao-nen-dung-tep-rong-va-khi-nao-can-tep-khach-hang-tuy-chinh/",
    "huong-dan-doc-cpm-ctr-cpc-va-cpa-de-tim-dung-diem-nghen/",
    "huong-dan-viet-mau-quang-cao-tim-kiem-ro-loi-ich-va-dung-nhu-cau/",
    "google-performance-max-chuan-bi-du-lieu-va-tai-san-truoc-khi-chay/",
    "cau-truc-nhom-quang-cao-tim-kiem-giup-tang-do-lien-quan/",
    "cau-truc-chien-dich-meta-ads-gon-nhe-giup-han-che-phan-manh-du-lieu/",
    "cach-doc-search-terms-de-tim-co-hoi-tang-don-hang/",
    "cach-xay-bo-noi-dung-quang-cao-facebook-theo-5-goc-tiep-can/",
    "cach-phan-bo-ngan-sach-thu-nghiem-quang-cao-facebook-cho-doanh-nghiep-nho/",
    "cach-nghien-cuu-tu-khoa-google-ads-theo-y-dinh-mua-hang/",
    "cach-giam-tan-suat-quang-cao-cao-ma-khong-lam-mat-hieu-qua/",
    "cach-dung-gia-tri-chuyen-doi-de-toi-uu-theo-doanh-thu-thay-vi-so-luong/",
    "cach-chon-dung-muc-tieu-chien-dich-facebook-ads-theo-hanh-trinh-khach-hang/",
    "checklist-toi-uu-trang-dich-truoc-khi-tang-ngan-sach-meta-ads/",
    "checklist-kiem-tra-chien-dich-google-ads-moi-tuan/",
    "xay-kich-ban-nhan-tin-cham-soc-khach-hang-tu-zalo-oa/",
    "tiktok-first-la-gi-va-cach-lam-noi-dung-tu-nhien-hon/",
    "tiktok-creative-center-cach-tim-cam-hung-ma-khong-sao-chep-thuong-hieu/",
    "thiet-ke-video-doc-9-16-ro-thong-diep-tren-man-hinh-nho/",
    "thiet-ke-hinh-anh-zalo-ads-de-doc-tren-thiet-bi-di-dong/",
    "quang-cao-bai-viet-zalo-oa-cach-xay-noi-dung-keo-luot-doc-chat-luong/",
    "quy-trinh-thu-nghiem-hook-trong-3-giay-dau-video/",
    "khi-nao-nen-lam-moi-mau-quang-cao-tiktok/",
    "huong-dan-viet-noi-dung-zalo-ads-ro-rang-va-de-duoc-duyet/",
    "cong-thuc-video-tiktok-ads-3-phan-thu-hut-chung-minh-keu-goi/",
    "cach-doc-chi-so-giu-chan-de-cai-thien-video-quang-cao/",
    "cach-dat-kpi-va-theo-doi-ctr-cho-chien-dich-zalo-ads/",
    "cach-do-hieu-qua-zalo-ads-ngoai-so-luot-nhap/",
    "cach-xay-kho-y-tuong-video-ngan-cho-doanh-nghiep-dia-phuong/",
    "cach-phoi-hop-zalo-oa-va-quang-cao-de-cham-soc-khach-hang/",
    "cach-phan-vung-dia-ly-khi-quang-cao-cho-doanh-nghiep-dia-phuong/",
    "cach-ket-hop-noi-dung-nguoi-that-va-quang-cao-chuyen-doi/",
    "cach-chon-hinh-thuc-zalo-ads-phu-hop-muc-tieu-kinh-doanh/",
    "checklist-quay-video-tiktok-bang-dien-thoai-cho-doanh-nghiep-nho/",
    "checklist-chinh-sach-noi-dung-truoc-khi-gui-duyet-zalo-ads/",
    "toi-uu-anh-webp-va-kich-thuoc-hien-thi-de-cai-thien-toc-do/",
    "storytelling-thuong-hieu-ke-chuyen-co-muc-tieu-kinh-doanh/",
    "schema-article-la-gi-va-cach-trien-khai-json-ld-cho-bai-viet/",
    "seo-la-gi-lo-trinh-toi-uu-website-tu-nen-tang-den-noi-dung/",
    "quy-trinh-bien-tap-noi-dung-giup-han-che-loi-va-trung-y/",
    "lich-noi-dung-30-ngay-cho-doanh-nghiep-nho/",
    "khung-aida-ung-dung-dung-trong-bai-ban-hang-va-trang-dich-vu/",
    "internal-link-cach-lien-ket-bai-viet-de-tang-suc-manh-chu-de/",
    "cau-truc-heading-h1-h2-h3-giup-bai-viet-de-doc-va-de-hieu/",
    "cach-xay-cum-chu-de-noi-dung-cho-website-dich-vu/",
    "cach-xay-chan-dung-nguoi-doc-truoc-khi-viet-noi-dung/",
    "cach-viet-tieu-de-co-loi-ich-ma-khong-giat-gan/",
    "cach-viet-title-va-meta-description-hap-dan-nhung-khong-nhoi-tu-khoa/",
    "cach-viet-cta-tu-nhien-va-dung-giai-doan-khach-hang/",
    "cach-dung-cau-hoi-thuong-gap-de-tao-noi-dung-huu-ich/",
    "cach-cap-nhat-bai-cu-de-duy-tri-thu-hang-tim-kiem/",
    "cach-bien-mot-chu-de-thanh-10-dinh-dang-noi-dung-khac-nhau/",
    "core-web-vitals-cac-chi-so-quan-trong-can-theo-doi/",
    "checklist-danh-gia-chat-luong-bai-viet-truoc-khi-dang/",
    "checklist-seo-on-page-truoc-khi-xuat-ban-bai-viet/",
    "xay-chuong-trinh-khuyen-mai-ma-khong-lam-giam-gia-tri-thuong-hieu/",
    "utm-la-gi-cach-dat-ten-utm-nhat-quan-cho-moi-chien-dich/",
    "quan-ly-ton-kho-va-noi-dung-de-han-che-huy-don/",
    "phan-tich-pheu-xem-san-pham-them-gio-va-thanh-toan/",
    "phan-biet-luot-nhap-phien-truy-cap-khach-hang-tiem-nang-va-don-hang/",
    "ga4-nhung-bao-cao-co-ban-doanh-nghiep-nen-theo-doi/",
    "du-lieu-ben-thu-nhat-cach-thu-thap-minh-bach-va-huu-ich/",
    "cach-dat-muc-tieu-do-luong-truoc-khi-chay-chien-dich/",
    "cach-do-loi-nhuan-that-sau-phi-san-va-chi-phi-quang-cao/",
    "cach-xay-dashboard-marketing-tap-trung-vao-chi-so-kinh-doanh/",
    "cach-viet-mo-ta-san-pham-ro-thong-tin-va-de-ra-quyet-dinh/",
    "cach-toi-uu-tieu-de-san-pham-tren-san-thuong-mai-dien-tu/",
    "cach-tinh-cac-roas-va-loi-nhuan-dong-gop/",
    "cach-phoi-hop-quang-cao-san-voi-noi-dung-mang-xa-hoi/",
    "cach-kiem-tra-du-lieu-chuyen-doi-bi-thieu-hoac-trung/",
    "cach-cham-soc-danh-gia-khach-hang-sau-mua/",
    "checklist-doi-soat-so-lieu-quang-cao-moi-thang/",
    "checklist-van-hanh-gian-hang-trong-ngay-chien-dich-lon/",
    "bo-anh-san-pham-can-co-de-tang-do-tin-cay-khi-mua-online/",
    "attribution-la-gi-va-vi-sao-cac-nen-tang-bao-cao-khac-nhau/",
    "xay-de-xuat-gia-tri-khac-biet-cho-doanh-nghiep-dich-vu/",
    "tu-dong-hoa-tiep-nhan-khach-hang-tiem-nang-tu-website/",
    "tu-dong-hoa-bao-cao-quang-cao-bat-dau-tu-dau/",
    "rui-ro-khi-dung-ai-tao-noi-dung-hang-loat-va-cach-kiem-soat/",
    "quy-trinh-kiem-duyet-noi-dung-ai-truoc-khi-xuat-ban/",
    "pheu-marketing-da-kenh-vai-tro-cua-tung-diem-cham/",
    "phan-khuc-khach-hang-cach-chon-nhom-uu-tien-de-trien-khai/",
    "lap-ke-hoach-thu-nghiem-marketing-theo-gia-thuyet/",
    "khi-nao-doanh-nghiep-nen-thue-ngoai-hoat-dong-marketing/",
    "cach-dat-muc-tieu-marketing-gan-voi-muc-tieu-doanh-thu/",
    "cach-danh-gia-mot-chien-dich-ngoai-cac-chi-so-be-noi/",
    "cach-xay-thu-vien-prompt-marketing-cho-doi-ngu/",
    "cach-phoi-hop-doi-ban-hang-va-marketing-de-tang-ty-le-chot/",
    "cach-lap-ke-hoach-ngan-sach-marketing-theo-quy/",
    "cach-ket-hop-chatbot-va-nhan-vien-tu-van-hop-ly/",
    "cach-dung-ai-ho-tro-nghien-cuu-noi-dung-ma-van-giu-chat-rieng/",
    "cach-chuan-hoa-du-lieu-de-ai-ho-tro-tot-hon/",
    "checklist-bao-mat-khi-ket-noi-cong-cu-tu-dong-hoa/",
    "bo-checklist-trien-khai-chien-dich-marketing-tich-hop/",
    "ai-ho-tro-phan-loai-phan-hoi-khach-hang-nhu-the-nao/",
    "tai-khoan-facebook-bi-khoa/",
    "dich-vu-tao-vi-tri-google-maps-va-zalo/",
  ].map(slug => '/bai-viet/' + slug),
  ...[
    "quang-cao-zalo/",
    "quang-cao-facebook/",
    "quang-cao-google/",
    "zalo-oa/",
    "quang-cao-tiktok/",
    "thiet-ke-website/",
    "seo-website/",
    "cham-soc-fanpage/",
  ].map(slug => '/dich-vu/' + slug),
  ...[
    "thue-chay-quang-cao-facebook/",
    "phi-quan-ly-facebook-ads/",
    "quang-cao-facebook-khong-ra-don/",
    "chi-phi-tin-nhan-facebook/",
    "mau-tra-loi-khach-hoi-gia-facebook/",
    "facebook-ads-cho-cua-hang/",
    "quang-cao-facebook-don-ao/",
    "quang-cao-facebook-dat-lich/",
    "tang-ngan-sach-facebook-ads/",
    "facebook-ads-san-pham-dat-truoc/",
    "thue-chay-google-ads/",
    "chi-phi-chay-google-ads/",
    "gia-nhap-google-ads/",
    "google-ads-nhieu-cuoc-goi-sai/",
    "google-ads-tu-khoa-thuong-hieu/",
    "lich-chay-google-ads-theo-gio/",
    "google-ads-b2b-khach-doanh-nghiep/",
    "google-ads-dich-vu-nhieu-khu-vuc/",
    "google-ads-khong-thay-quang-cao/",
    "doi-soat-hoa-don-google-ads/",
    "facebook-bi-doi-email/",
    "mat-sim-khong-nhan-ma-facebook/",
    "facebook-khong-tim-thay-tai-khoan/",
    "mat-quyen-quan-tri-fanpage/",
    "tin-nhan-doa-khoa-fanpage/",
    "anh-quang-cao-zalo-bi-cat-chu/",
    "bao-gia-zalo-oa-cho-cua-hang/",
    "tiktok-ads-video-co-view-khong-co-don/",
    "website-dich-vu-it-khach-lien-he/",
    "lich-cham-soc-fanpage-theo-ca/",
  ].map(slug => '/bai-viet/' + slug),
  ...[
    "tao-google-maps/",
    "seo-google-maps/",
    "ho-tro-khoi-phuc-facebook/",
    "lay-lai-quyen-quan-tri-fanpage/",
    "tu-van-xac-minh-thuong-hieu/",
    "van-hanh-shopee/",
    "van-hanh-tiktok-shop/",
    "quang-cao-instagram/",
    "quang-cao-youtube/",
    "xay-dung-kenh-tiktok/",
    "quan-tri-mang-xa-hoi/",
    "thiet-ke-landing-page/",
    "cai-dat-ga4-gtm/",
    "tu-dong-hoa-doanh-nghiep/",
    "hosting-vps/",
    "bao-tri-website/",
    "toi-uu-toc-do-website/",
    "email-doanh-nghiep/",
  ].map(slug => '/dich-vu/' + slug),
  "/cong-cu/",
  "/ban-bien-tap/",
  "/huong-dan-nhan-bao-gia/",
  "/cau-hoi-thuong-gap/",
  "/tai-lieu/",
]);
const kmSlugs = {"zalo":"quang-cao-zalo","facebook":"quang-cao-facebook","google":"quang-cao-google","oa":"zalo-oa","tiktok":"quang-cao-tiktok","web":"thiet-ke-website","seo":"seo-website","page":"cham-soc-fanpage","maps":"tao-google-maps","local":"seo-google-maps","fbhelp":"ho-tro-khoi-phuc-facebook","pagehelp":"lay-lai-quyen-quan-tri-fanpage","verify":"tu-van-xac-minh-thuong-hieu","shopee":"van-hanh-shopee","shop":"van-hanh-tiktok-shop","insta":"quang-cao-instagram","youtube":"quang-cao-youtube","channel":"xay-dung-kenh-tiktok","social":"quan-tri-mang-xa-hoi","landing":"thiet-ke-landing-page","ga4":"cai-dat-ga4-gtm","ai":"tu-dong-hoa-doanh-nghiep","hosting":"hosting-vps","care":"bao-tri-website","speed":"toi-uu-toc-do-website","mail":"email-doanh-nghiep"};
const kmPath = location.pathname.replace(/index\.html$/, '');
const kmParams = new URLSearchParams(location.search);
const kmParam = kmParams.get('dich-vu');
const kmSelected = kmPath==='/lien-he/' && Object.hasOwn(kmServices,kmParam) ? kmParam : '';
const kmCurrent = Object.keys(kmSlugs).find(k=>kmPath==='/dich-vu/'+kmSlugs[k]+'/') || kmSelected;
const kmChannels=['google_ads','facebook_ads','google','facebook','zalo','tiktok','zalo_ads','tiktok_ads','other','direct'];
// Keep only a known website path and a channel label. Never store raw queries or ad IDs.
function kmOrigin() {
  const src=(kmParams.get('utm_source')||'').toLowerCase();
  const paid=/^(cpc|ppc|paid|paid_social|paid_search|cpm)$/.test((kmParams.get('utm_medium')||'').toLowerCase());
  let host='';
  try {host=new URL(document.referrer).hostname;} catch {}
  if(kmParams.has('gclid')||kmParams.has('wbraid')||kmParams.has('gbraid'))return 'google_ads';
  if(['facebook','fb','meta','instagram'].includes(src))return paid?'facebook_ads':'facebook';
  if(src==='google')return paid?'google_ads':'google';
  if(src==='zalo'||src==='tiktok')return paid ? src+'_ads' : src;
  if(src)return 'other';
  if(/(^|\.)google\.(com|com\.vn|vn)$/.test(host))return 'google';
  if(/(^|\.)(facebook|instagram)\.com$/.test(host)||kmParams.has('fbclid'))return 'facebook';
  if(/(^|\.)zalo\.(me|vn)$/.test(host))return 'zalo';
  if(/(^|\.)tiktok\.com$/.test(host))return 'tiktok';
  return host && host!==location.hostname?'other':'direct';
}
const kmFirst=(()=>{
  let first={entry:kmPaths.has(kmPath)?kmPath:'/',channel:kmOrigin()};
  try {
    const old=JSON.parse(sessionStorage.getItem('km.first.v2'));
    if(old && Date.now()-old.ts<1800000 && old.ts<=Date.now() && kmPaths.has(old.entry) && kmChannels.includes(old.channel))
      first={entry:old.entry,channel:old.channel};
    sessionStorage.setItem('km.first.v2',JSON.stringify({...first,ts:Date.now()}));
  }catch{}
  return first;
})();
function kmTrack(event,service=kmCurrent,toolId) {
  try {
    window.dataLayer=window.dataLayer||[];
    const params={km_service:service || 'general',km_entry:kmFirst.entry,km_channel:kmFirst.channel};
    if(event==='km_tool_use' && toolId)params.km_tool=toolId;
    // The four existing events are sent by GTM. Use distinct names for interactions outside the existing GTM triggers.
    function command(){window.dataLayer.push(arguments);}
    if(['contact_click','click_messenger','km_form_begin','km_tool_use'].includes(event)){
      command('event',event,{...params,send_to:'G-G75KQR6QBR'});
    }else{
      command('set',params);
      window.dataLayer.push({event,...params,km_path:kmPath});
    }
  }catch{}
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a)return;
  if(a.protocol==='tel:')kmTrack('click_phone');
  else if(a.hostname==='m.me')kmTrack('click_messenger');
  else if(a.hostname==='zalo.me')kmTrack('click_zalo');
  else if(a.origin===location.origin && a.pathname==='/lien-he/'){
    const key=new URL(a.href).searchParams.get('dich-vu');
    if(a.hasAttribute('data-quote') && Object.hasOwn(kmServices,key))kmTrack('request_quote',key);
    else kmTrack('contact_click');
  }
});
function kmLeadKey(value){
  const selected=leadForm.elements.namedItem('service')?.selectedOptions[0]?.dataset.km;
  if(selected && Object.hasOwn(kmServices,selected))return selected;
  const labels={'Facebook Ads':'facebook','Google Ads':'google','TikTok Ads':'tiktok','Zalo Ads':'zalo','Website & Landing Page':'web','Website & phần mềm':'web','Quảng cáo đa nền tảng':'ads','Nội dung & Mạng xã hội':'social','AI & Automation':'automation','Đo lường & Dữ liệu':'analytics','Sàn TMĐT':'shop','Dịch vụ mạng xã hội':'social'};
  return Object.hasOwn(labels,value)?labels[value]:'general';
}
const leadForm = document.getElementById('leadForm');
if (leadForm && leadForm.elements.namedItem('phone')) {
  const status = document.getElementById('formStatus');
  const button = leadForm.querySelector('button[type=submit]');
  // Separate from GA4 enhanced measurement form_start. Never send field values.
  leadForm.addEventListener('input', () => {
    const service = leadForm.elements.namedItem('service');
    kmTrack('km_form_begin', service ? kmLeadKey(service.value) : 'general');
  }, {once:true});
  const fullName = leadForm.elements.namedItem('name');
  const phone = leadForm.elements.namedItem('phone');
  const consent = leadForm.elements.namedItem('consent');
  const consentMessage = 'Vui lòng đồng ý với Chính sách bảo mật trước khi gửi yêu cầu.';
  consent?.addEventListener('change', () => {
    consent.setCustomValidity('');
    if (consent.checked && status.textContent === consentMessage) {
      status.classList.remove('is-error');
      status.textContent = '';
    }
  });
  const show = (kind, message) => {
    status.classList.remove('is-error','is-success','is-sending');
    status.classList.add(kind);
    status.textContent = message;
  };
  if (location.pathname==='/lien-he/') {
    const select=leadForm.elements.namedItem('service');
    const note=leadForm.elements.namedItem('message');
    const group=document.createElement('optgroup');
    group.label='Chọn dịch vụ cụ thể';
    for(const [id,[label,index]] of Object.entries(kmServices)){
      const opt=new Option(label,select.options[index+1].value);
      opt.dataset.km=id;
      group.append(opt);
    }
    select.append(group);
    let preset='';
    function pick(){
      const key=select.selectedOptions[0]?.dataset.km;
      const next=key?'Tôi cần tư vấn và báo giá dịch vụ '+kmServices[key][0]+'. ':'';
      const rest=preset&&note.value.startsWith(preset)?note.value.slice(preset.length):note.value;
      if(next.length+rest.length<=1500)note.value=next+rest;
      preset=next;
    }
    if(kmSelected){
      select.selectedIndex=[...select.options].findIndex(o=>o.dataset.km===kmSelected);
      if(!note.value)pick();
    }
    select.addEventListener('change',pick);
    leadForm.addEventListener('reset',()=>{preset=''});
  }
  let busy = false;
  fullName.addEventListener('input', () => fullName.setCustomValidity(''));
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  leadForm.addEventListener('invalid', event => {
    if (event.target === consent) consent.setCustomValidity(consentMessage);
    if (event.target === phone) {
      phone.setCustomValidity('Nhập số di động 10 chữ số bắt đầu bằng 03, 05, 07, 08 hoặc 09.');
    }
    show('is-error', event.target.validationMessage);
  }, true);
  leadForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !leadForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(leadForm));
    data.source = location.pathname.replace(/index\.html$/, '');
    data.name = data.name.trim();
    data.message = data.message.trim();
    const kmService = kmLeadKey(data.service);
    const attribution = '[KM|' + kmService + '|' + kmFirst.channel + '|' + kmFirst.entry + ']';
    // Keep the legacy suffix for short requests until the receiver is upgraded.
    if (data.message.length + attribution.length + 1 <= 1500)
      data.message = (data.message + '\n' + attribution).trim();
    else
      data.attribution = attribution;
    if (!/^[\p{L}\p{M} .'’\-]{2,80}$/u.test(data.name) || !/\p{L}.*\p{L}/u.test(data.name)) {
      fullName.setCustomValidity('Vui lòng nhập họ tên có ít nhất hai chữ cái.');
      fullName.reportValidity();
      return;
    }
    busy = true;
    button.disabled = true;
    show('is-sending','Đang gửi yêu cầu…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(leadForm.action, {
        method: 'POST', credentials: 'omit', redirect: 'follow',
        headers: {'Content-Type':'text/plain;charset=UTF-8'},
        body: JSON.stringify(data), signal: controller.signal
      });
      if (!response.ok) throw Error();
      const result = await response.json();
      if (result.ok === true && result.verified === true) {
        kmTrack('generate_lead', kmService);
        leadForm.reset();
        show('is-success','KMTrend đã nhận yêu cầu tư vấn của bạn.');
      } else if (result.duplicate) {
        show('is-error','Số điện thoại này vừa gửi yêu cầu. Vui lòng chờ 5 phút.');
      } else if (result.invalid) {
        show('is-error','Vui lòng kiểm tra họ tên, số điện thoại và dịch vụ đã chọn.');
      } else throw Error();
    } catch {
      show('is-error','Chưa xác nhận được yêu cầu. Vui lòng thử lại hoặc gọi 0848 52 53 52.');
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      busy = false;
    }
  });
}

const revealTargets = document.querySelectorAll('.service-card,.process-card,.project-card,.detail-grid article');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (typeof entry.target.animate === 'function') {
        entry.target.animate(
          [{opacity:0, transform:'translateY(18px)'}, {opacity:1, transform:'translateY(0)'}],
          {duration:520, easing:'ease-out'}
        );
      }
      revealObserver.unobserve(entry.target);
    });
  }, {threshold:.12});
  revealTargets.forEach(el => revealObserver.observe(el));
}


// Social solution tabs — keyboard and ARIA complete.
const socialTabs = Array.from(document.querySelectorAll('.social-tab'));
const socialPanels = Array.from(document.querySelectorAll('.social-panel'));
const activateSocialTab = (tab, moveFocus = false) => {
  socialTabs.forEach((item) => {
    const active = item === tab;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
  });
  socialPanels.forEach((panel) => {
    const active = panel.id === tab.dataset.panel;
    panel.classList.toggle('active', active);
    panel.hidden = !active;
  });
  if (moveFocus) tab.focus();
};
socialTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateSocialTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % socialTabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + socialTabs.length) % socialTabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = socialTabs.length - 1;
    activateSocialTab(socialTabs[nextIndex], true);
  });
});


// Desktop uses a distance threshold. On mobile reveal the arrow only on the way back.
const backTopButton = document.querySelector('.floating-back-top');
const register = document.querySelector('.floating-register-cta');
let floatingFrame = 0, mobileBar = null, showMobileTop = false;
let lastScrollY = window.scrollY;
const syncFloatingTools = () => {
  const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));
  if (mobileBar) {
    // Ignore tiny finger movements and elastic overscroll.
    if (y <= 80 || y >= lastScrollY + 8) showMobileTop = false;
    else if (y <= lastScrollY - 8) showMobileTop = true;
    if (y <= 80 || Math.abs(y - lastScrollY) >= 8) lastScrollY = y;
    mobileBar.classList.toggle('has-back-top', showMobileTop);
  }
  backTopButton?.classList.toggle('is-visible', mobileBar ? showMobileTop : y > 260);
  register?.classList.toggle('is-visible', !!mobileBar || y >= 80);
};
window.addEventListener('scroll', () => {
  if (floatingFrame || (!backTopButton && !register)) return;
  floatingFrame = requestAnimationFrame(() => {
    floatingFrame = 0;
    syncFloatingTools();
  });
}, { passive: true });
window.addEventListener('pageshow', syncFloatingTools);
syncFloatingTools();

backTopButton?.addEventListener('click', () => {
  window.scrollTo({top:0, behavior:'auto'});
});

const siteSearch = document.querySelector('.km-find');
if (siteSearch) {
  const input = siteSearch.querySelector('input');
  const statusLine = siteSearch.querySelector('.km-find-status');
  const results = siteSearch.querySelector('.km-hits');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  let pages;
  const renderHits = () => {
    if (!pages) return;
    const query = normalize(input.value);
    const words = query.split(' ');
    const matches = query ? pages.filter(p=>words.every(word=>p.body.includes(word))).sort((a,b)=>score(b)-score(a)) : pages.slice(0,8);
    function score(p) {
      return 30*Number(p.title.includes(query))+10*Number(p.body.includes(query))+words.reduce((v,w)=>v+Number(p.title.includes(w)),0);
    }
    statusLine.textContent = !query ? 'Trang thường dùng' : matches.length ? matches.length+' kết quả' : 'Không tìm thấy nội dung phù hợp. Thử từ khóa ngắn hơn.';
    const list = document.createDocumentFragment();
    for (const p of matches) {
      const a = document.createElement('a');
      a.href=p.url;
      a.textContent=p.name;
      const note=document.createElement('small');
      note.textContent=p.description;
      a.append(note);
      list.append(a);
    }
    results.replaceChildren(list);
    siteSearch.scrollTop=0;
  };
  document.querySelector('.km-open').addEventListener('click',async()=>{
    siteSearch.showModal();
    input.focus();
    input.select();
    if (!pages) {
      statusLine.textContent='Đang tải danh sách trang…';
      try {
        const response=await fetch('/assets/km-search-1216.json?v=e7439a3143');
        if(!response.ok) throw Error();
        pages=(await response.json()).map(([url,name,description,content])=>({url,name,description,title:normalize(name),body:normalize(name+' '+description+' '+content)}));
      } catch {
        statusLine.textContent='Chưa tải được dữ liệu tìm kiếm. Vui lòng mở lại sau.';
        return;
      }
    }
    renderHits();
  });
  input.addEventListener('input',renderHits);
  input.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !e.isComposing) {
      e.preventDefault();
      siteSearch.close();
      return;
    }
    if (e.key==='Enter' && !e.isComposing) results.querySelector('a')?.click();
    if (e.key==='ArrowDown') {e.preventDefault(); results.querySelector('a')?.focus();}
  });
  siteSearch.querySelector('button').addEventListener('click',()=>siteSearch.close());
  siteSearch.addEventListener('click',e=>{
    if (e.target.closest('a')) siteSearch.close();
    if (e.target===siteSearch) {
      const r=siteSearch.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)siteSearch.close();
    }
  });
}

// Compact mobile contact launcher. Keep the original links and tracking.
(() => {
  const bar=document.querySelector('.floating-contact');
  const extras=document.querySelector('.floating-conversion-tools');
  if(!bar||!extras)return;
  const mobile=matchMedia('(max-width:1199px), (max-height:480px)');
  const menu=document.createElement('div');
  menu.id='km-contact-options';
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='km-bubble';
  trigger.setAttribute('aria-controls',menu.id);
  trigger.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 25 4 28l1.5-7a12 12 0 1 1 5 5Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><g fill="currentColor"><circle cx="11" cy="15.5" r="1.55"/><circle cx="16" cy="15.5" r="1.55"/><circle cx="21" cy="15.5" r="1.55"/></g></svg><span aria-hidden="true">×</span>';
  const links=Array.from(bar.querySelectorAll('.contact-fab'));
  menu.setAttribute('role','group');
  menu.setAttribute('aria-label','Kênh liên hệ');
  const toggle=open=>{
    trigger.setAttribute('aria-expanded',String(open));
    trigger.setAttribute('aria-label',open?'Đóng liên hệ':'Mở liên hệ nhanh');
    menu.hidden=!open;
  };
  const update=()=>{
    toggle(false);
    if(mobile.matches){
      menu.append(...links,extras);
      bar.append(trigger,menu);
      if (backTopButton) bar.append(backTopButton);
      bar.classList.add('km-collapsible');
    }else{
      bar.classList.remove('km-collapsible');
      if (backTopButton) extras.append(backTopButton);
      bar.append(...links);
      trigger.remove();menu.remove();bar.after(extras);
    }
    bar.classList.remove('has-back-top');
    mobileBar = mobile.matches ? bar : null;
    lastScrollY = window.scrollY;
    showMobileTop = false;
    syncFloatingTools();
  };
  trigger.onclick=()=>toggle(menu.hidden);
  document.addEventListener('click',e=>{if(!menu.hidden && (!bar.contains(e.target)||e.target.closest('a,.floating-back-top')))toggle(false)});
  document.addEventListener('focusin',e=>{if(!bar.contains(e.target))toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);trigger.focus({preventScroll:true})}});
  mobile.addEventListener('change',update);
  window.addEventListener('pageshow',()=>toggle(false));
  update();
})();

// Enhance the two existing links only when both catalogue pages are available.
if (menuButton && mainNav) {
  const mobile = matchMedia('(max-width: 1199px)');
  const header = mainNav.closest('header');
  const entries = [];
  let current, timer;
  function show(entry) {
    clearTimeout(timer);
    current = entry;
    for (const item of entries) {
      item.button.setAttribute('aria-expanded', String(item === entry));
      if (item === entry && !item.panel.firstChild) {
        item.panel.append(item.contents);
        configure(item.panel);
      }
      item.panel.hidden = item !== entry;
      if (mobile.matches && item !== entry)
        item.panel.querySelectorAll('details[open]').forEach(group=>group.open=false);
    }
    header.classList.toggle('km-browsing', !!entry);
    if (entry) {
      if (!mobile.matches) mainNav.scrollTop = 0;
      entry.panel.scrollTop = 0;
    }
  }
  function close(returnFocus = false) {
    const previous = current;
    show(null);
    mainNav.classList.remove('open');
    menuButton.setAttribute('aria-expanded','false');
    menuButton.setAttribute('aria-label','Mở menu');
    if (returnFocus) (mobile.matches ? menuButton : previous?.button)?.focus({preventScroll:true});
  }
  function layout() {
    close();
    entries.forEach(item=>configure(item.panel));
  }
  function configure(panel) {
      panel.querySelectorAll('details').forEach((group,i) => {
        group.open = !mobile.matches;
        group.querySelector('summary').tabIndex = mobile.matches ? 0 : -1;
      });
  }
  function addPanel(path,id,content,allLabel) {
    const link = mainNav.querySelector('a[href="'+path+'"]');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = link.className + ' km-switch';
    button.textContent = link.textContent;
    button.setAttribute('aria-controls',id);
    const panel = document.createElement('div');
    panel.id = id;
    panel.className = 'km-catalog';
    panel.setAttribute('role','region');
    panel.setAttribute('aria-label',link.textContent);
    panel.innerHTML = '<div class="km-columns">'+content+'</div><div class="km-all"><a href="'+path+'">'+allLabel+' →</a><button type="button">Đóng ×</button></div>';
    const contents = document.createDocumentFragment();
    const entry = {button,panel,contents};
    entries.push(entry);
    link.replaceWith(button,panel);
    panel.querySelector('button').onclick = () => close(true);
    panel.querySelectorAll('details').forEach(group=>{
      group.addEventListener('toggle',()=>{
        if (!mobile.matches || !group.open) return;
        for (const sibling of group.parentElement.children) if (sibling !== group) sibling.open=false;
      });
    });
    contents.append(...panel.childNodes);
    button.addEventListener('pointerenter', e=>{
      if (!mobile.matches && e.pointerType === 'mouse') show(entry);
    });
    button.onclick = e=>{
      if (mobile.matches) {
        show(current === entry ? null : entry);
        if (current) {
          const offset = button.getBoundingClientRect().top - mainNav.getBoundingClientRect().top;
          if (offset + button.offsetHeight + panel.offsetHeight > mainNav.clientHeight)
            mainNav.scrollTop += offset - 8;
        }
        return;
      }
      if (current === entry && !mobile.matches && (!e.detail || !matchMedia('(hover:hover)').matches)) close();
      else show(entry);
    };
  }
  if (header && mainNav.querySelector('a[href="/dich-vu/"]') && mainNav.querySelector('a[href="/mang-xa-hoi/"]')) {
    addPanel('/dich-vu/','km-services-list',`<details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/google-ads.svg">Quảng cáo</summary><a href="/dich-vu/quang-cao-facebook/">Quảng cáo Facebook</a><a href="/dich-vu/quang-cao-google/">Quảng cáo Google</a><a href="/dich-vu/quang-cao-tiktok/">Quảng cáo TikTok</a><a href="/dich-vu/quang-cao-zalo/">Quảng cáo Zalo</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/meta.svg">Quản trị kênh</summary><a href="/dich-vu/cham-soc-fanpage/">Chăm sóc Fanpage</a><a href="/dich-vu/zalo-oa/">Thiết lập Zalo OA</a><a href="/dich-vu/tu-van-xac-minh-thuong-hieu/">Xác minh tài khoản</a><a href="/dich-vu/#chon-dich-vu">Vận hành sàn thương mại điện tử</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/cloud-server.svg">Website và công nghệ</summary><a href="/dich-vu/thiet-ke-website/">Thiết kế website</a><a href="/dich-vu/seo-website/">SEO website</a><a href="/dich-vu/tao-google-maps/">Google Maps doanh nghiệp</a><a href="/dich-vu/tu-dong-hoa-doanh-nghiep/">AI và tự động hóa</a></details>`,'Xem tất cả dịch vụ');
    addPanel('/mang-xa-hoi/','km-social-list',`<details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/facebook.svg">Facebook</summary><a href="/dich-vu/quang-cao-facebook/">Chạy quảng cáo Facebook</a><a href="/mang-xa-hoi/?kenh=facebook&amp;nhom=heart#social">Tăng tương tác</a><a href="/mang-xa-hoi/?kenh=facebook&amp;nhom=page#social">Chăm sóc Fanpage và nhóm</a><a href="/mang-xa-hoi/?kenh=facebook&amp;nhom=tick#social">Tư vấn tick xanh Fanpage</a><a href="/mang-xa-hoi/?kenh=facebook&amp;nhom=lock#social">Hỗ trợ tài khoản và Fanpage</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/tiktok.svg">TikTok</summary><a href="/dich-vu/quang-cao-tiktok/">Chạy quảng cáo TikTok</a><a href="/mang-xa-hoi/?kenh=tiktok&amp;nhom=heart#social">Tương tác và lượt xem</a><a href="/mang-xa-hoi/?kenh=tiktok&amp;nhom=page#social">Phát triển kênh TikTok</a><a href="/mang-xa-hoi/?kenh=tiktok&amp;nhom=play#social">Livestream và TikTok Shop</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/instagram.svg">Instagram</summary><a href="/mang-xa-hoi/?kenh=instagram&amp;nhom=heart#social">Tăng tương tác</a><a href="/mang-xa-hoi/?kenh=instagram&amp;nhom=play#social">Video, Story và livestream</a><a href="/mang-xa-hoi/?kenh=instagram&amp;nhom=page#social">Quản trị nội dung</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/youtube.svg">YouTube</summary><a href="/mang-xa-hoi/?kenh=youtube&amp;nhom=play#social">Phát triển kênh và SEO video</a><a href="/mang-xa-hoi/?kenh=youtube&amp;nhom=heart#social">Tương tác và người đăng ký</a><a href="/mang-xa-hoi/?kenh=youtube&amp;nhom=grid#social">Lượt xem và livestream</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/nentangkhac-64.webp">Nền tảng khác</summary><a href="/dich-vu/quang-cao-zalo/">Chạy quảng cáo Zalo</a><a href="/dich-vu/zalo-oa/">Thiết lập Zalo OA</a><a href="/mang-xa-hoi/?kenh=others&amp;nhom=tick#social">Google Maps và hồ sơ doanh nghiệp</a><a href="/mang-xa-hoi/?kenh=others&amp;nhom=heart#social">Threads, Telegram và X</a><a href="/mang-xa-hoi/?kenh=others&amp;nhom=grid#social">Shopee và Lazada</a></details><details open><summary><img loading="lazy" width="27" height="27" alt="" src="/assets/brands/slack-ui-64.webp">Phần mềm</summary><a href="/dich-vu/thiet-ke-website/">Thiết kế website</a><a href="/mang-xa-hoi/?kenh=software&amp;nhom=play#social">Thiết kế và sáng tạo</a><a href="/mang-xa-hoi/?kenh=software&amp;nhom=grid#social">Văn phòng và lưu trữ</a><a href="/mang-xa-hoi/?kenh=software&amp;nhom=tick#social">Tài khoản Premium</a><a href="/mang-xa-hoi/?kenh=software&amp;nhom=ads#social">AI và tự động hóa</a></details>`,'Xem tất cả nền tảng');
    mainNav.classList.add('km-enhanced');
    layout();
    mobile.addEventListener('change',layout);
    const icons = {
      'Trang chủ':'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
      'Giới thiệu':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
      'Dịch vụ':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
      'Mạng xã hội':'M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0M8 10.5l7-4M8 13.5l7 4',
      'Quy trình':'M3 6l2 2 4-5M12 6h9M3 13l2 2 4-5M12 13h9M3 20h5M12 20h9',
      'Dự án':'M3 7h18v14H3zM8 7V3h8v4M3 12q9 4 18 0M12 13v3',
      'Bài viết':'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4'
    };
    mainNav.querySelectorAll(':scope > .nav-link').forEach(row=>{
      const path=icons[row.textContent.trim()];
      if(path) row.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>');
    });
    menuButton.addEventListener('click',()=>{
      show(null);
      mainNav.scrollTop=0;
    });
    document.addEventListener('click',e=>{
      if (current && !menuButton.contains(e.target) && (!mainNav.contains(e.target) || e.target.closest('a'))) close();
    });
    document.addEventListener('keydown',e=>{
      if (e.key==='Escape' && current) close(true);
    });
    document.addEventListener('focusin',e=>{
      if ((current || mainNav.classList.contains('open')) && !mainNav.contains(e.target) && !menuButton.contains(e.target)) close();
    });
    header.addEventListener('pointerleave',e=>{
      if (!mobile.matches && e.pointerType==='mouse' && !current?.panel.contains(document.activeElement))
        timer=setTimeout(()=>show(null),220);
    });
    header.addEventListener('pointerenter',()=>clearTimeout(timer));
    mainNav.querySelectorAll(':scope > a').forEach(a=>a.addEventListener('pointerenter',()=>{
      if(!mobile.matches)show(null);
    }));
  }
}

document.addEventListener('input',event=>{
  const tool=event.target.closest('[data-practice],[data-kmcalc],#km-tools46,#km-utm,#km-title-check');
  if(!tool || !event.isTrusted)return;
  let id='practice';
  if(tool.id==='km-tools46'){
    if(event.target.tagName==='SELECT')return;
    id=tool.querySelector('select').value;
    if(!['tiktok','zalo','roas','roi','balance','cpl','web','seo','plan'].includes(id))return;
  }else if(tool.id==='km-utm')id='utm';
  else if(tool.id==='km-title-check')id='title';
  else if(tool.dataset.kmcalc)id=tool.dataset.kmcalc==='facebook'?'facebook':'google';
  const seen=(tool.dataset.measured||'').split(' ').filter(Boolean);
  if(seen.includes(id))return;
  tool.dataset.measured=[...seen,id].join(' ');
  kmTrack('km_tool_use',kmCurrent || 'general',id);
});
(() => {
  const editor = document.querySelector('footer a[href="/ban-bien-tap/"]');
  if (!editor || document.querySelector('footer a[href="/chinh-sach/"]')) return;
  const link = document.createElement('a');
  link.href = '/chinh-sach/';
  link.textContent = 'Điều khoản và chính sách';
  editor.after(link);
})();
