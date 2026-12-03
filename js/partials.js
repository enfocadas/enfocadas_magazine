/* ============================================================
   ENFOCADAS — header, footer y buscador (inyectados en cada página)
   ============================================================ */

const NAV_ITEMS = [
  { es: 'Home', en: 'Home', file: 'index', page: 'home' },
  { es: 'Perfiles', en: 'Profiles', file: 'perfiles', page: 'perfiles' },
  { es: 'Análisis de imágenes', en: 'Image analysis', file: 'analisis-imagenes', page: 'analisis' },
  { es: 'Reportaje', en: 'Feature story', file: 'reportaje', page: 'reportaje' },
  { es: 'Encuesta', en: 'Survey', file: 'encuesta', page: 'encuesta' },
  { es: 'Conócenos', en: 'About us', file: 'conocenos', page: 'conocenos' },
];

const UI = {
  es: {
    back: 'Volver', search: 'Buscar', menu: 'Menú', close: 'Cerrar',
    footer1: 'Magazine y colectivo de fotógrafas de conciertos',
    footer2: '© 2026 Valentina Hernández Otero y Laura Sofía Torres Castellanos.<br>Tesis de grado en Comunicación Social y Periodismo, Universidad de La Sabana.<br>Las fotografías pertenecen a sus respectivas autoras.',
    searchTitle: 'Buscar en Enfocadas',
    searchPlaceholder: 'Busca un perfil, artículo o término...',
    searchHint: '${L.searchHint}',
    noResults: 'Sin resultados para',
    langSoon: 'La versión en español de esta página aún no está disponible',
  },
  en: {
    back: 'Back', search: 'Search', menu: 'Menu', close: 'Close',
    footer1: 'Magazine and collective of concert photographers',
    footer2: '© 2026 Valentina Hernández Otero and Laura Sofía Torres Castellanos.<br>Undergraduate thesis in Social Communication and Journalism, Universidad de La Sabana.<br>Photographs belong to their respective authors.',
    searchTitle: 'Search Enfocadas',
    searchPlaceholder: 'Look for a profile, article or term...',
    searchHint: 'Type to search profiles, features and more…',
    noResults: 'No results for',
    langSoon: 'The English version of this page is not available yet',
  },
};
const L = UI[LANG];

// Archivo de la página actual sin extensión ni sufijo -en (p. ej. "perfiles").
function currentBase() {
  const f = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  return f.replace(/-en$/, '');
}
// Enlace a una página en el idioma actual (si no existe en inglés, cae al español).
function pageHref(base, lang) {
  return (lang === 'en' && EN_PAGES.includes(base)) ? `${base}-en.html` : `${base}.html`;
}

function renderHeader() {
  const mount = document.getElementById('site-header');
  if (!mount) return;
  const current = document.body.dataset.page || '';

  const navLinks = NAV_ITEMS.map(item => {
    const active = item.page === current ? ' active' : '';
    return `<a href="${pageHref(item.file, LANG)}" class="${active.trim()}">${item[LANG]}</a>`;
  }).join('');

  mount.innerHTML = `
    <div class="bar">
      <div class="nav-left">
        <button class="back-btn" id="backBtn" aria-label="${L.back}">←</button>
        <a href="${pageHref('index', LANG)}" class="logo"><img src="ENFOCADAS-IMAGENES/BRAND-ENFOCADAS/logo-fondo-negro.png" alt="Enfocadas — inicio" width="82" height="56"></a>
      </div>
      <nav class="main-nav" id="mainNav">${navLinks}</nav>
      <div class="nav-right">
        <div class="lang-toggle" role="group" aria-label="Idioma / Language">
          <a href="#" data-lang="es" class="${LANG === 'es' ? 'active' : ''}" lang="es" hreflang="es">ES</a>
          <a href="#" data-lang="en" class="${LANG === 'en' ? 'active' : ''}" lang="en" hreflang="en">EN</a>
        </div>
        <button class="icon-btn" id="searchBtn" aria-label="${L.search}">⌕</button>
        <button class="nav-toggle" id="navToggle" aria-label="${L.menu}">☰</button>
      </div>
    </div>
  `;

  document.getElementById('backBtn').addEventListener('click', () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = pageHref('index', LANG);
    }
  });

  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('mainNav').classList.toggle('open');
  });

  document.getElementById('searchBtn').addEventListener('click', openSearch);

  // Selector de idioma: lleva a la página equivalente y recuerda la elección.
  const base = currentBase();
  mount.querySelectorAll('.lang-toggle a').forEach(a => {
    const target = a.dataset.lang;
    const available = target === 'es' || EN_PAGES.includes(base);
    a.href = target === 'es' ? `${base}.html` : (available ? `${base}-en.html` : '#');
    if (!available) { a.classList.add('soon'); a.title = UI.en.langSoon; }
    a.addEventListener('click', (e) => {
      if (!available) { e.preventDefault(); showToast(UI.en.langSoon); return; }
      try { localStorage.setItem('enfocadas_lang', target); } catch (err) {}
    });
  });
}

function renderFooter() {
  const mount = document.getElementById('site-footer');
  if (!mount) return;
  mount.innerHTML = `
    <img src="ENFOCADAS-IMAGENES/BRAND-ENFOCADAS/logo-fondo-negro.png" alt="Enfocadas" width="190" height="130" style="margin:0 auto 16px;">
    <p>${L.footer1}</p>
    <p style="margin-top:10px; opacity:0.6;">${L.footer2}</p>
  `;
}

function renderSearchOverlay() {
  const mount = document.getElementById('search-overlay-root');
  if (!mount) return;
  mount.innerHTML = `
    <div class="search-overlay" id="searchOverlay">
      <div class="search-box">
        <div class="search-meta">
          <span class="eyebrow subtitle-font">${L.searchTitle}</span>
          <button class="search-close" id="searchClose" aria-label="${L.close}">✕</button>
        </div>
        <input type="text" id="searchInput" placeholder="${L.searchPlaceholder}" autocomplete="off">
        <div class="search-results" id="searchResults"></div>
      </div>
    </div>
  `;

  document.getElementById('searchClose').addEventListener('click', closeSearch);
  document.getElementById('searchOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'searchOverlay') closeSearch();
  });
  document.getElementById('searchInput').addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
    if ((e.key === '/' || (e.metaKey && e.key.toLowerCase() === 'k')) && !isSearchOpen()) {
      const tag = document.activeElement.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        openSearch();
      }
    }
  });
}

function isSearchOpen() {
  const el = document.getElementById('searchOverlay');
  return el && el.classList.contains('open');
}

function openSearch() {
  const overlay = document.getElementById('searchOverlay');
  overlay.classList.add('open');
  const input = document.getElementById('searchInput');
  input.value = '';
  renderSearchResults('');
  setTimeout(() => input.focus(), 50);
}

function closeSearch() {
  document.getElementById('searchOverlay').classList.remove('open');
}

function renderSearchResults(query) {
  const box = document.getElementById('searchResults');
  const q = query.trim().toLowerCase();
  if (!q) {
    box.innerHTML = `<div class="search-empty">${L.searchHint}</div>`;
    return;
  }
  const results = (window.SEARCH_INDEX || []).filter(item =>
    item.title.toLowerCase().includes(q) ||
    item.section.toLowerCase().includes(q) ||
    (item.keywords || '').toLowerCase().includes(q)
  );
  if (!results.length) {
    box.innerHTML = `<div class="search-empty">${L.noResults} "${escapeHtml(query)}"</div>`;
    return;
  }
  box.innerHTML = results.map(r => `
    <a class="search-result" href="${r.url}">
      <div class="sr-section">${r.section}</div>
      <div class="sr-title">${r.title}</div>
    </a>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
  // Si alguien eligió inglés antes y entra al home en español, lo llevamos al home en inglés.
  try {
    if (LANG === 'es' && currentBase() === 'index' && localStorage.getItem('enfocadas_lang') === 'en' && !location.hash && !document.referrer.includes(location.host)) {
      location.replace('index-en.html');
      return;
    }
  } catch (err) {}
  renderHeader();
  renderFooter();
  renderSearchOverlay();
});
