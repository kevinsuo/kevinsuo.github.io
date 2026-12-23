// Apply before rendering to avoid a flash of the wrong theme.
(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = null;
  try {
    const saved = localStorage.getItem('darkMode');
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch { /* Themes also work when browser storage is unavailable. */ }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const toggle = document.getElementById('themeToggle');
    if (toggle) {
      const dark = theme === 'dark';
      toggle.setAttribute('aria-label', dark ? 'Dark mode. Switch to light mode' : 'Light mode. Switch to dark mode');
      toggle.querySelector('.theme-label').textContent = dark ? 'Dark' : 'Light';
    }
  }

  function setupMenu(nav) {
    // Keep all links available if scripts are disabled.
    const menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'menu-toggle';
    menu.textContent = nav.querySelector('[aria-current]')?.textContent || 'Menu';
    menu.setAttribute('aria-label', `${menu.textContent}, navigation menu`);
    menu.setAttribute('aria-controls', nav.id);
    menu.setAttribute('aria-expanded', 'false');
    nav.before(menu);

    const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
    const close = () => menu.setAttribute('aria-expanded', 'false');
    menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!isOpen())));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) {
        close();
        menu.focus({ preventScroll: true });
      }
    });
    function closeOutside(event) {
      if (isOpen() && !menu.contains(event.target) && !nav.contains(event.target)) close();
    }
    document.addEventListener('click', closeOutside);
    document.addEventListener('focusin', closeOutside);
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) close();
    });
    window.matchMedia('(max-width: 57rem)').addEventListener('change', close);
  }

  function trackSections(outline, header) {
    const links = Array.from(outline.querySelectorAll('a[href^="#"]'));
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    let selected;
    let pending = false;
    function update() {
      pending = false;
      const top = header.offsetHeight + 26;
      const end = window.scrollY + window.innerHeight >= root.scrollHeight - 1;
      let index = 0;
      while (index + 1 < sections.length && (end || sections[index + 1].getBoundingClientRect().top <= top)) index++;
      if (selected === links[index]) return;
      selected?.removeAttribute('aria-current');
      selected = links[index];
      selected.setAttribute('aria-current', 'location');
    }
    function schedule() {
      if (!pending) requestAnimationFrame(update);
      pending = true;
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    update();
  }

  applyTheme(preference || (system.matches ? 'dark' : 'light'));
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(root.dataset.theme);
    const header = document.querySelector('.site-header');
    if (header) {
      setupMenu(header.querySelector('.site-nav'));
      // Keep anchor targets below the sticky bar when text size changes.
      const updateHeaderHeight = () => {
        root.style.setProperty('--site-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
      };
      updateHeaderHeight();
      const outline = document.querySelector('.project-nav, .resources-page .resource-nav');
      if (outline) trackSections(outline, header);
      if ('ResizeObserver' in window) {
        new ResizeObserver(updateHeaderHeight).observe(header);
      } else {
        window.addEventListener('resize', updateHeaderHeight);
      }
    }
    document.getElementById('themeToggle')?.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(preference);
      try { localStorage.setItem('darkMode', preference); } catch { /* Session-only preference. */ }
    });
  });
  system.addEventListener('change', (event) => {
    if (!preference) applyTheme(event.matches ? 'dark' : 'light');
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== 'darkMode' && event.key !== null) return;
    preference = event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : null;
    applyTheme(preference || (system.matches ? 'dark' : 'light'));
  });
})();
