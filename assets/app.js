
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
if (leadForm) {
  const status = document.getElementById('formStatus');
  const submitButton = leadForm.querySelector('button[type="submit"]');
  const googleTarget = document.getElementById('googleFormTarget');
  const usesGoogleForm = leadForm.dataset.googleForm === 'true';
  const phoneInput = leadForm.querySelector('input[name="entry.379654823"]');
  let isSending = false;
  let submitTimeout;

  const validatePhone = () => {
    if (!phoneInput) return true;

    // Chỉ giữ chữ số và giới hạn tối đa 10 số.
    phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    const isValid = /^0\d{9}$/.test(phoneInput.value);
    phoneInput.setCustomValidity(
      isValid ? '' : 'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.'
    );
    return isValid;
  };

  phoneInput?.addEventListener('input', validatePhone);
  phoneInput?.addEventListener('blur', validatePhone);

  const finishGoogleSubmit = responded => {
    if (!isSending) return;
    isSending = false;
    window.clearTimeout(submitTimeout);
    if (status) {
      status.classList.remove('is-sending', 'is-success');
      status.classList.toggle('is-error', !responded);
      status.textContent = responded
        ? 'Đã gửi yêu cầu tới Google Forms. Nếu cần xác nhận, vui lòng liên hệ KMTrend.'
        : 'Chưa xác nhận được kết quả. Vui lòng kiểm tra kết nối hoặc liên hệ KMTrend trước khi gửi lại.';
    }
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.classList.remove('is-loading');
    }
  };

  googleTarget?.addEventListener('load', () => finishGoogleSubmit(true));
  googleTarget?.addEventListener('error', () => finishGoogleSubmit(false));
  leadForm.addEventListener('submit', event => {
    if (isSending) {
      event.preventDefault();
      return;
    }
    if (!validatePhone()) {
      event.preventDefault();
      phoneInput?.reportValidity();
      phoneInput?.focus();
      return;
    }

    if (!usesGoogleForm || !googleTarget) {
      event.preventDefault();
      if (status) status.textContent = 'Biểu mẫu chưa sẵn sàng. Vui lòng liên hệ KMTrend.';
      return;
    }

    if (!leadForm.checkValidity()) {
      event.preventDefault();
      leadForm.reportValidity();
      return;
    }

    isSending = true;
    if (status) {
      status.textContent = 'Đang gửi thông tin...';
      status.classList.remove('is-error', 'is-success');
      status.classList.add('is-sending');
    }
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add('is-loading');
    }

    // Dự phòng cho trường hợp trình duyệt không phát sự kiện load của iframe.
    submitTimeout = window.setTimeout(() => finishGoogleSubmit(false), 15000);
  });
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
const floatingContact = document.querySelector('.floating-contact');
const floatingRegisterButtons = Array.from(document.querySelectorAll('.floating-register-cta'));

const setFloatingToolsVisible = (visible) => {
  backTopButton?.classList.toggle('is-visible', visible);
  floatingContact?.classList.toggle('is-visible', visible);
  floatingRegisterButtons.forEach((button) => button.classList.toggle('is-visible', visible));
};

// Hiện các nút khi người dùng đã cuộn khỏi phần đầu trang.
// Dùng scrollY trực tiếp để nút không phụ thuộc vào IntersectionObserver
// hoặc sentinel có thể bị ảnh hưởng bởi trình duyệt và bố cục từng trang.
const syncFloatingTools = () => setFloatingToolsVisible(window.scrollY > 260);
window.addEventListener('scroll', syncFloatingTools, { passive: true });
window.addEventListener('pageshow', syncFloatingTools);
syncFloatingTools();

backTopButton?.addEventListener('click', () => {
  window.scrollTo({top:0, behavior:'auto'});
});

document.querySelectorAll('.floating-register-cta').forEach(button => {
  button.addEventListener('click', event => {
    const href = button.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({behavior:'auto', block:'center'});
    window.setTimeout(() => {
      target.querySelector?.('input, select, textarea')?.focus({preventScroll:true});
    }, 650);
  });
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
