/* Static portfolio interaction: accessible navigation, category filters and image modal. */
(() => {
  const toggle = document.querySelector('.mobile-toggle');
  const links = document.querySelector('.links');
  function menu(open, restore = false) {
    if (!toggle || !links) return;
    links.classList.toggle('show', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.textContent = open ? '✕' : '☰';
    if (restore) toggle.focus();
  }
  toggle?.addEventListener('click', () => menu(toggle.getAttribute('aria-expanded') !== 'true'));
  links?.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('click', e => {
    if (links?.classList.contains('show') && !e.target.closest('.nav')) menu(false);
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) menu(false); });

  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.project-catalog [data-group]')];
  const status = document.querySelector('#filter-status');
  filters.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    filters.forEach(b => {
      b.classList.toggle('active', b === button);
      b.setAttribute('aria-pressed', String(b === button));
    });
    const visible = cards.filter(card => {
      card.hidden = selected !== 'All' && !card.dataset.group.split(/\s+/).includes(selected);
      return !card.hidden;
    }).length;
    if (status) status.textContent = selected === 'All' ? `Showing all ${visible} projects` : `Showing ${visible} project${visible === 1 ? '' : 's'}`;
  }));

  const modal = document.querySelector('.modal');
  let previous;
  if (modal) {
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Full-size project image');
    modal.setAttribute('aria-hidden', 'true');
  }
  function closeImage() {
    if (!modal?.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    previous?.focus();
  }
  if (modal) document.querySelectorAll('img[data-zoom]').forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role','button');
    img.setAttribute('aria-label', `Open full-size image: ${img.alt || 'Project image'}`);
    function open() {
      previous = img;
      const full = modal.querySelector('img');
      if (!full) return;
      full.src = img.currentSrc || img.src;
      full.alt = img.alt;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      modal.querySelector('button')?.focus();
    }
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  modal?.querySelector('button')?.addEventListener('click', closeImage);
  modal?.addEventListener('click', e => { if (e.target === modal) closeImage(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (modal?.classList.contains('open')) closeImage();
      else if (links?.classList.contains('show')) menu(false, true);
    }
    if (e.key === 'Tab' && modal?.classList.contains('open')) {
      e.preventDefault(); modal.querySelector('button')?.focus();
    }
  });
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    const onError = () => {
      if (!img.parentElement) return;
      const fallback = document.createElement('span');
      fallback.className='noimg';
      fallback.textContent=img.alt || 'Project image unavailable';
      img.replaceWith(fallback);
    };
    img.addEventListener('error', onError, {once:true});
    if (img.complete && !img.naturalWidth) onError();
  });
})();
