(() => {
  const searchInput = document.querySelector('[data-blog-search]');
  const topic = document.querySelector('#blog-topic');
  const cards = Array.from(document.querySelectorAll('[data-blog-card]'));
  const resultCount = document.querySelector('[data-blog-count]');
  const emptyState = document.querySelector('[data-blog-empty]');
  const pagination = document.querySelector('[data-blog-pagination]');

  if (cards.length === 0) return;

  const PAGE_SIZE = 9;
  // Only accept existing topic options. Leave unrelated anchors and query strings intact.
  const topicPrefix = '#chu-de-';
  function selectLinkedTopic() {
    if (!topic || !location.hash.startsWith(topicPrefix)) return false;
    const slug = location.hash.slice(topicPrefix.length);
    if (!Array.from(topic.options).some(option => option.value === slug)) return false;
    topic.value = slug;
    return true;
  }
  selectLinkedTopic();
  let activeCategory = topic?.value || 'all';
  let currentPage = 1;

  function normalizeText(value) {
    return String(value || '').trim().toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  const searchIndex = new Map(cards.map(card => [
    card, normalizeText([card.dataset.search, card.querySelector('h2')?.textContent, card.querySelector('p')?.textContent].join(' '))
  ]));

  function setCardVisible(card, visible) {
    card.hidden = !visible;
    card.classList.toggle('is-hidden', !visible);
    if (visible) {
      card.removeAttribute('aria-hidden');
    } else {
      card.setAttribute('aria-hidden', 'true');
    }
  }

  function getMatchingCards() {
    const query = normalizeText(searchInput?.value);
    return cards.filter((card) => {
      const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
      const matchesQuery = !query || searchIndex.get(card).includes(query);
      return matchesCategory && matchesQuery;
    });
  }

  function createPageButton(label, page, options = {}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `blog-page-button${options.active ? ' is-active' : ''}`;
    button.textContent = label;
    button.disabled = Boolean(options.disabled);
    button.setAttribute('aria-label', options.ariaLabel || `Trang ${page}`);
    if (options.active) button.setAttribute('aria-current', 'page');
    button.addEventListener('click', () => {
      if (button.disabled || currentPage === page) return;
      currentPage = page;
      render();
      document.querySelector('.blog-library')?.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
    return button;
  }

  function renderPagination(pageCount) {
    if (!pagination) return;
    pagination.replaceChildren();
    if (pageCount <= 1) return;

    pagination.append(createPageButton('‹', Math.max(1, currentPage - 1), {
      disabled: currentPage === 1,
      ariaLabel: 'Trang trước'
    }));

    const windowSize = 5;
    let firstPage = Math.max(1, currentPage - Math.floor(windowSize / 2));
    let lastPage = Math.min(pageCount, firstPage + windowSize - 1);
    firstPage = Math.max(1, lastPage - windowSize + 1);

    for (let page = firstPage; page <= lastPage; page += 1) {
      pagination.append(createPageButton(String(page), page, { active: page === currentPage }));
    }

    pagination.append(createPageButton('›', Math.min(pageCount, currentPage + 1), {
      disabled: currentPage === pageCount,
      ariaLabel: 'Trang sau'
    }));
  }

  function render() {
    const matchingCards = getMatchingCards();
    const pageCount = Math.max(1, Math.ceil(matchingCards.length / PAGE_SIZE));
    currentPage = Math.min(Math.max(currentPage, 1), pageCount);

    cards.forEach((card) => setCardVisible(card, false));

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    matchingCards.slice(startIndex, startIndex + PAGE_SIZE).forEach((card) => {
      setCardVisible(card, true);
    });

    if (resultCount) resultCount.textContent = activeCategory === 'all' && !searchInput.value.trim() ? 'Thư viện bài viết' : matchingCards.length + ' bài viết phù hợp';
    if (emptyState) emptyState.hidden = matchingCards.length !== 0;
    renderPagination(pageCount);
  }

  window.addEventListener('hashchange', () => {
    if (!selectLinkedTopic()) return;
    activeCategory = topic.value;
    currentPage = 1;
    render();
  });

  topic?.addEventListener('change', () => {
    activeCategory = topic.value;
    if (location.hash.startsWith(topicPrefix)) {
      const hash = activeCategory === 'all' ? '' : topicPrefix + activeCategory;
      history.replaceState(history.state, '', location.pathname + location.search + hash);
    }
    currentPage = 1;
    render();
  });

  searchInput?.addEventListener('input', () => {
    currentPage = 1;
    render();
  });

  render();
})();
