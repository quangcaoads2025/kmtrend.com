(() => {
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TVF3WXRN';
    document.head.appendChild(script);
  };
  ['pointerdown','keydown','touchstart','scroll'].forEach((event) =>
    window.addEventListener(event, load, {once:true, passive:true})
  );
  // Start after parsing, without waiting for images or the first interaction.
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', load, {once:true});
  else load();
})();
