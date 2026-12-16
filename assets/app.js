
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

const leadForm = document.getElementById('leadForm');
if (leadForm && leadForm.querySelector('#bot-check')) {
  const endpoint = leadForm.action;
  const source = location.pathname.replace(/index\.html$/, '');
  const fullName = leadForm.elements.namedItem('name');
  const validateName = () => {
    const name = fullName.value.trim();
    const valid = /^[\p{L}\p{M} .'’\-]{2,80}$/u.test(name) && /\p{L}.*\p{L}/u.test(name);
    fullName.setCustomValidity(valid ? '' : 'Vui lòng nhập họ tên có ít nhất hai chữ cái.');
  };
  fullName.addEventListener('input', validateName);
  const status = document.getElementById('formStatus');
  const button = leadForm.querySelector('button[type=submit]');
  const check = document.getElementById('bot-check');
  const unavailable = 'Chưa thể xác minh. Vui lòng tải lại hoặc gọi 0848 52 53 52.';
  let widget, token = '', busy = false;
  const update = (value, note) => {
    token = value;
    button.disabled = busy || !token;
    status.textContent = note;
    status.classList.remove('is-success', 'is-error', 'is-sending');
    if (note) status.classList.add(note.startsWith('Đang') ? 'is-sending' :
      note.startsWith('KMTrend đã') ? 'is-success' : 'is-error');
  };
  leadForm.addEventListener('submit', async event => {
    event.preventDefault();
    validateName();
    if (!token || busy || !leadForm.reportValidity()) return;
    busy = true;
    update(token, 'Đang gửi yêu cầu…');
    const data = Object.fromEntries(new FormData(leadForm));
    let note;
    try {
      const res = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data,source,token}), signal:AbortSignal.timeout(25000)
      });
      const result = await res.json();
      if (res.ok && result.ok === true) {
        leadForm.reset();
        note = 'KMTrend đã nhận yêu cầu tư vấn của bạn.';
      } else if (res.status === 429) note = 'Số điện thoại này vừa gửi yêu cầu. Vui lòng chờ 5 phút.';
      else if (res.status === 400) note = 'Kiểm tra lại họ tên và số điện thoại, rồi thử lại.';
      else throw Error();
    } catch {
      note = 'Chưa xác nhận được yêu cầu. Vui lòng gọi 0848 52 53 52.';
    } finally {
      busy = false;
      update('', note);
      if (widget !== undefined) window.turnstile.reset(widget);
    }
  });
  update('', 'Đang xác minh…');
  fetch(endpoint,{signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(({sitekey})=>{
    if (!sitekey) throw Error();
    const script = document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onerror=()=>update('',unavailable);
    script.onload=()=>{
      if (!window.turnstile) return update('', unavailable);
      window.turnstile.ready(()=>{
      try {
      widget=window.turnstile.render(check,{
        sitekey,action:'lead',size:'flexible',theme:'light',language:'vi',
        callback:value=>update(value,status.textContent==='Đang xác minh…' || status.textContent===unavailable ? '' : status.textContent),
        'expired-callback':()=>update('','Đang xác minh…'),
        'error-callback':()=>update('',unavailable)
      });
      } catch { update('', unavailable); }
      });
    };
    document.head.append(script);
  }).catch(()=>update('',unavailable));
}

const revealTargets = document.querySelectorAll('.service-card,.process-card,.project-card,.article-card,.detail-grid article');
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

const rail = document.querySelector('.brand-rail');
if (rail) {
  const control = rail.querySelector('.rail-toggle');
  const viewport = rail.querySelector('.brand-rail-viewport');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const setRunning = running => {
    rail.toggleAttribute('data-paused', !running);
    rail.toggleAttribute('data-play', running && preference.matches);
    control.title = running ? 'Tạm dừng dải nền tảng' : 'Phát dải nền tảng';
    control.setAttribute('aria-label', control.title);
    if (running) viewport.scrollLeft = 0;
  };
  if (control && viewport) {
    control.hidden = false;
    setRunning(!preference.matches);
    control.addEventListener('click', () => setRunning(rail.hasAttribute('data-paused')));
    preference.addEventListener?.('change', () => setRunning(!preference.matches));
    viewport.addEventListener('focusout', () => {
      if (!rail.hasAttribute('data-paused')) viewport.scrollLeft = 0;
    });
  }
}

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
        const response=await fetch('/assets/km-search-1216.json');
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
