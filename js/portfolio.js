(() => {
  const filters = document.querySelector('.project-filters');
  const count = document.querySelector('.portfolio-count');
  const cards = Array.from(document.querySelectorAll('#grid > [data-cat]'));
  const buttons = Array.from(filters.querySelectorAll('button[data-filter]'));
  const sectors = new Set(buttons.map(button => button.dataset.filter));

  function render(sector) {
    let visible = 0;
    for (const card of cards) {
      card.hidden = sector !== 'all' && !card.dataset.cat.split(/\s+/).includes(sector);
      if (!card.hidden) visible++;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === sector));
    }
    count.textContent = visible === 1 ? '1 proyecto' : `${visible} proyectos`;
  }

  function restore() {
    const sector = new URLSearchParams(location.search).get('rubro');
    render(sectors.has(sector) ? sector : 'all');
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const sector = button.dataset.filter;
      const url = new URL(location.href);
      if (sector === 'all') url.searchParams.delete('rubro');
      else url.searchParams.set('rubro', sector);
      // A previous card link must not scroll visitors to a filtered-out project on reload.
      if (cards.some(card => url.hash === `#${card.id}`)) url.hash = '';
      history.replaceState(null, '', url);
      render(sector);
    });
  }

  filters.hidden = false;
  count.hidden = false;
  restore();
  window.addEventListener('popstate', restore);
})();
