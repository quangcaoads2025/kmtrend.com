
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
const kmServices = {"zalo":["Quảng cáo Zalo",0],"facebook":["Quảng cáo Facebook",0],"google":["Quảng cáo Google",0],"oa":["Thiết lập Zalo OA",2],"tiktok":["Quảng cáo TikTok",0],"web":["Thiết kế website",1],"seo":["SEO website",5],"page":["Chăm sóc Fanpage",2],"maps":["Google Maps",5]};
const kmParam = new URLSearchParams(location.search).get('dich-vu');
const kmSelected = Object.hasOwn(kmServices, kmParam) ? kmParam : '';
function kmTrack(event, service = kmSelected) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({event, km_service:service, km_path:location.pathname});
}
document.addEventListener('click', e => {
  const a=e.target.closest('a[href]');
  if (!a) return;
  if (a.protocol==='tel:') kmTrack('click_phone');
  else if (a.hostname==='zalo.me') kmTrack('click_zalo');
  else if (a.origin===location.origin && a.pathname==='/lien-he/') {
    const key=new URL(a.href).searchParams.get('dich-vu');
    kmTrack('request_quote', Object.hasOwn(kmServices,key)?key:'');
  }
});
const leadForm = document.getElementById('leadForm');
if (leadForm && leadForm.elements.namedItem('phone')) {
  const status = document.getElementById('formStatus');
  const button = leadForm.querySelector('button[type=submit]');
  const fullName = leadForm.elements.namedItem('name');
  const phone = leadForm.elements.namedItem('phone');
  const show = (kind, message) => {
    status.classList.remove('is-error','is-success','is-sending');
    status.classList.add(kind);
    status.textContent = message;
  };
  if (kmSelected && location.pathname==='/lien-he/') {
    const [label, index]=kmServices[kmSelected];
    const select=leadForm.elements.namedItem('service');
    const note=leadForm.elements.namedItem('message');
    if (select && note && !note.value) {
      select.selectedIndex=index+1;
      note.value='Tôi cần tư vấn và báo giá dịch vụ '+label+'. ';
    }
  }
  let busy = false;
  fullName.addEventListener('input', () => fullName.setCustomValidity(''));
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  leadForm.addEventListener('invalid', event => {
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
        kmTrack('generate_lead', kmSelected || data.service);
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


// Nút liên hệ, Đăng ký ngay và nút lên đầu trang — chỉ hiện sau màn hình đầu tiên để không che nội dung.
const backTopButton = document.querySelector('.floating-back-top');
const register = document.querySelector('.floating-register-cta');
const syncFloatingTools = () => {
  backTopButton?.classList.toggle('is-visible', window.scrollY > 260);
  register?.classList.toggle('is-visible', window.scrollY >= 80);
};
window.addEventListener('scroll', syncFloatingTools, { passive: true });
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
        const response=await fetch('/assets/km-search-1216.json?v=e233f7b53d');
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
