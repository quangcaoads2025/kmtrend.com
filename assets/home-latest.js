/* Keep the homepage's three article previews synchronized with the blog library.
   Static HTML remains available while loading, offline, or without JavaScript. */
(() => {
  'use strict';
  const grid = document.querySelector('#articles .home-news-grid');
  if (!grid) return;
  const limit = 3;
  const articlePath = (value) => {
    try {
      const url = new URL(value, location.origin);
      return url.origin === location.origin && /^\/bai-viet\/[^/]+\/$/.test(url.pathname)
        ? url.pathname : null;
    } catch { return null; }
  };
  const imagePath = (value) => {
    try {
      const url = new URL(value, location.origin);
      return url.origin === location.origin && url.pathname.startsWith('/assets/')
        ? url.pathname + url.search : null;
    } catch { return null; }
  };

  // Do not allow a slow or failed request to remove the existing article links.
  async function read(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(url, { cache: 'no-cache', signal: controller.signal });
      if (!response.ok) throw new Error('Article source unavailable');
      return await response.text();
    } finally { clearTimeout(timer); }
  }

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function render(item) {
    const card = el('article', 'home-news-card');
    const picture = el('a', 'home-news-card-image');
    picture.href = item.path;
    picture.setAttribute('aria-label', item.title.replace(/\u00a0/g, ' '));
    const img = el('img');
    img.alt = item.alt;
    img.src = item.image;
    img.width = 640;
    img.height = 360;
    img.loading = 'lazy';
    img.decoding = 'async';
    picture.append(img);

    const body = el('div', 'home-news-card-body');
    const meta = el('div', 'home-news-meta');
    meta.append(el('span', 'blog-category', item.category));
    const heading = el('h3');
    const title = el('a', '', item.title);
    title.href = item.path;
    heading.append(title);
    const link = el('a', 'home-news-link', 'Đọc bài viết →');
    link.href = item.path;
    body.append(meta, heading, el('p', '', item.description), link);
    card.append(picture, body);
    return card;
  }

  async function update() {
    try {
      const listing = await read('/bai-viet/');
      // A template is inert: no remote page scripts run and no other thumbnails load.
      const template = document.createElement('template');
      template.innerHTML = listing;
      const articles = [];
      const seen = new Set();
      for (const card of template.content.querySelectorAll('[data-blog-card]')) {
        const anchor = card.querySelector('h2 a');
        const img = card.querySelector('.blog-card-image img');
        const path = articlePath(anchor?.getAttribute('href'));
        const image = imagePath(img?.getAttribute('src'));
        const title = anchor?.textContent?.trim();
        const category = card.querySelector('.blog-category')?.textContent?.trim();
        const description = card.querySelector('.blog-card-body p')?.textContent?.trim();
        if (!path || !image || !title || !description || !category || seen.has(path)) continue;
        seen.add(path);
        articles.push({ path, image, title, category, description, alt: img.getAttribute('alt') || title });
        if (articles.length === limit) break;
      }
      if (articles.length !== limit) return;
      // If the published fallback already matches, avoid replacing its DOM or losing focus.
      const old = [...grid.querySelectorAll('.home-news-card')];
      const identical = old.length === limit && articles.every((article, i) => {
        const card = old[i];
        return articlePath(card.querySelector('h3 a')?.getAttribute('href')) === article.path
          && card.querySelector('h3 a')?.textContent === article.title
          && imagePath(card.querySelector('img')?.getAttribute('src')) === article.image
          && card.querySelector('img')?.alt === article.alt
          && card.querySelector('.blog-category')?.textContent === article.category
          && card.querySelector('p')?.textContent === article.description
          && !card.querySelector('time');
      });
      if (!identical && !grid.contains(document.activeElement)) {
        grid.replaceChildren(...articles.map(render));
      }
    } catch {
      // The server-rendered cards remain usable if the connection is interrupted.
    }
  }
  update();
})();
