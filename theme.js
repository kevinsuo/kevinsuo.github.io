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
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
      toggle.querySelector('.theme-label').textContent = dark ? 'Dark' : 'Light';
    }
  }

  applyTheme(preference || (system.matches ? 'dark' : 'light'));
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(root.dataset.theme);
    const header = document.querySelector('.site-header');
    if (header) {
      // Keep anchors and the profile clear of the header, including wrapped mobile navigation.
      const updateHeaderHeight = () => {
        root.style.setProperty('--site-header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
      };
      updateHeaderHeight();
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
