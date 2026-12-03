/* ============================================================
   ENFOCADAS — índice de búsqueda, likes/share/repost, comentarios
   ============================================================ */

/* ---------- Idioma ---------- */
// El idioma sale del atributo lang de <html> (es / en). Cada página en inglés es
// un archivo aparte con el sufijo -en (perfiles.html ↔ perfiles-en.html).
const LANG = document.documentElement.lang === 'en' ? 'en' : 'es';

// Páginas que ya tienen versión en inglés (nombre sin .html y sin -en).
// Cuando termines de traducir una página, agrega su nombre aquí.
const EN_PAGES = ['index', 'perfiles', 'reportaje'];

const I18N = {
  es: {
    like: 'Te gusta este artículo ♡',
    reposted: 'Reposteado en tu perfil',
    unreposted: 'Repost eliminado',
    linkCopied: 'Enlace copiado',
    igCopied: 'Enlace copiado: pégalo en tu historia o mensaje de Instagram',
    selectOneParagraph: 'Selecciona texto dentro de un mismo párrafo',
    commentPlaceholder: 'Escribe tu comentario…',
    cancel: 'Cancelar',
    save: 'Guardar',
    commentSaved: 'Comentario guardado',
    comments: 'Comentarios',
    commentsEmpty: 'Selecciona un fragmento del texto y pulsa "Comentar" para dejar el primero.',
    remove: 'eliminar',
    comment: '✎ Comentar',
    dateLocale: 'es-ES',
  },
  en: {
    like: 'You liked this article ♡',
    reposted: 'Reposted to your profile',
    unreposted: 'Repost removed',
    linkCopied: 'Link copied',
    igCopied: 'Link copied: paste it into your Instagram story or message',
    selectOneParagraph: 'Select text within a single paragraph',
    commentPlaceholder: 'Write your comment…',
    cancel: 'Cancel',
    save: 'Save',
    commentSaved: 'Comment saved',
    comments: 'Comments',
    commentsEmpty: 'Select a passage of text and click "Comment" to leave the first one.',
    remove: 'delete',
    comment: '✎ Comment',
    dateLocale: 'en-US',
  },
};
const T = I18N[LANG];

/* ---------- Índice de búsqueda global ---------- */
const SEARCH_INDEX_ES = [
  { title: 'Girls Just Get It — Faith Nguyen', section: 'Perfiles · Escrito', url: 'perfil-faith-nguyen.html', keywords: 'fotógrafa conciertos música foso festival mujeres arquitectura Boston' },
  { title: 'Perfiles', section: 'Sección', url: 'perfiles.html', keywords: 'escritos video fotógrafas' },
  { title: 'Análisis de imágenes', section: 'Sección', url: 'analisis-imagenes.html', keywords: 'composición fotografía análisis visual' },
  { title: 'Reportaje', section: 'Sección', url: 'reportaje.html', keywords: 'reportaje mujeres fotografía industria' },
  { title: 'Resultados de encuesta', section: 'Sección', url: 'encuesta.html', keywords: 'encuesta datos estadísticas resultados' },
  { title: 'Conócenos', section: 'Sección', url: 'conocenos.html', keywords: 'equipo sobre nosotras misión' },
];
const SEARCH_INDEX_EN = [
  { title: 'Girls Just Get It — Faith Nguyen', section: 'Profiles · Written', url: 'perfil-faith-nguyen.html', keywords: 'photographer concerts music pit festival women architecture Boston' },
  { title: 'Profiles', section: 'Section', url: 'perfiles-en.html', keywords: 'written video photographers' },
  { title: 'Image analysis', section: 'Section', url: 'analisis-imagenes.html', keywords: 'composition photography visual analysis' },
  { title: 'Feature story', section: 'Section', url: 'reportaje.html', keywords: 'feature women photography industry' },
  { title: 'Survey results', section: 'Section', url: 'encuesta.html', keywords: 'survey data statistics results' },
  { title: 'About us', section: 'Section', url: 'conocenos.html', keywords: 'team about us mission' },
];
// Si una página ya tiene versión en inglés, la búsqueda en inglés apunta a ella.
const SEARCH_INDEX_RAW = LANG === 'en' ? SEARCH_INDEX_EN : SEARCH_INDEX_ES;
window.SEARCH_INDEX = SEARCH_INDEX_RAW.map(item => {
  if (LANG !== 'en') return item;
  const base = item.url.replace(/(-en)?\.html$/, '');
  return Object.assign({}, item, { url: EN_PAGES.includes(base) ? base + '-en.html' : base + '.html' });
});

/* ---------- Toast ---------- */
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------- Likes / Share / Repost ---------- */
function initSocialBar(slug) {
  const bar = document.querySelector('.social-bar');
  if (!bar) return;

  const likeKeyCount = `enfocadas_likes_${slug}`;
  const likeKeyState = `enfocadas_liked_${slug}`;
  const repostKeyCount = `enfocadas_reposts_${slug}`;
  const repostKeyState = `enfocadas_reposted_${slug}`;

  const likeBtn = bar.querySelector('[data-action="like"]');
  const likeCountEl = likeBtn.querySelector('.count');
  const repostBtn = bar.querySelector('[data-action="repost"]');
  const repostCountEl = repostBtn.querySelector('.count');
  const shareBtn = bar.querySelector('[data-action="share-toggle"]');
  const shareDropdown = bar.querySelector('.share-dropdown');

  let likeCount = parseInt(localStorage.getItem(likeKeyCount) || '0', 10);
  let liked = localStorage.getItem(likeKeyState) === '1';
  let repostCount = parseInt(localStorage.getItem(repostKeyCount) || '0', 10);
  let reposted = localStorage.getItem(repostKeyState) === '1';

  if (!localStorage.getItem(likeKeyCount)) {
    likeCount = 128 + Math.floor(Math.random() * 40);
  }
  if (!localStorage.getItem(repostKeyCount)) {
    repostCount = 32 + Math.floor(Math.random() * 15);
  }

  function paint() {
    likeCountEl.textContent = likeCount;
    likeBtn.classList.toggle('liked', liked);
    repostCountEl.textContent = repostCount;
    repostBtn.classList.toggle('reposted', reposted);
  }
  paint();

  likeBtn.addEventListener('click', () => {
    liked = !liked;
    likeCount += liked ? 1 : -1;
    localStorage.setItem(likeKeyCount, likeCount);
    localStorage.setItem(likeKeyState, liked ? '1' : '0');
    paint();
    if (liked) showToast(T.like);
  });

  repostBtn.addEventListener('click', () => {
    reposted = !reposted;
    repostCount += reposted ? 1 : -1;
    localStorage.setItem(repostKeyCount, repostCount);
    localStorage.setItem(repostKeyState, reposted ? '1' : '0');
    paint();
    showToast(reposted ? T.reposted : T.unreposted);
  });

  shareBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    shareDropdown.classList.toggle('open');
  });
  document.addEventListener('click', () => shareDropdown.classList.remove('open'));

  const url = window.location.href;
  const title = document.title;

  const copyLink = (msg) => {
    navigator.clipboard?.writeText(url).then(() => showToast(msg));
  };
  const igBtn = shareDropdown.querySelector('[data-share="instagram"]');
  if (igBtn) {
    igBtn.addEventListener('click', () => {
      copyLink(T.igCopied);
      window.open('https://www.instagram.com/', '_blank', 'noopener');
      shareDropdown.classList.remove('open');
    });
  }
  const copyBtn = shareDropdown.querySelector('[data-share="copy"]');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      copyLink(T.linkCopied);
      shareDropdown.classList.remove('open');
    });
  }
  const wa = shareDropdown.querySelector('[data-share="whatsapp"]');
  if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(title + ' — ' + url)}`;
  const xl = shareDropdown.querySelector('[data-share="x"]');
  if (xl) xl.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
}

/* ---------- Comentarios estilo Google Docs (solo Reportaje) ---------- */
function initHighlightComments(slug) {
  const article = document.querySelector('.article-body[data-commentable]');
  const rail = document.getElementById('commentsRail');
  if (!article || !rail) return;

  const storageKey = `enfocadas_comments_${slug}`;
  const getComments = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
  const saveComments = (list) => localStorage.setItem(storageKey, JSON.stringify(list));

  let toolbar = null;
  let popover = null;

  function removeFloaters() {
    if (toolbar) { toolbar.remove(); toolbar = null; }
    if (popover) { popover.remove(); popover = null; }
  }

  document.addEventListener('mouseup', (e) => {
    if (popover) return;
    if (toolbar && toolbar.contains(e.target)) return;
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        if (!(toolbar && toolbar.contains(e.target))) removeFloaters();
        return;
      }
      const range = sel.getRangeAt(0);
      if (!article.contains(range.commonAncestorContainer)) return;
      if (!range.commonAncestorContainer.parentElement ||
          !article.contains(range.commonAncestorContainer)) return;

      removeFloaters();
      const rect = range.getBoundingClientRect();
      toolbar = document.createElement('div');
      toolbar.className = 'selection-toolbar';
      toolbar.style.top = `${window.scrollY + rect.top - 44}px`;
      toolbar.style.left = `${window.scrollX + rect.left}px`;
      toolbar.innerHTML = `<button type="button">${T.comment}</button>`;
      document.body.appendChild(toolbar);

      toolbar.querySelector('button').addEventListener('click', () => {
        openCommentPopover(range, rect);
      });
    }, 5);
  });

  function openCommentPopover(range, rect) {
    const quoteText = range.toString();
    let mark;
    try {
      mark = document.createElement('mark');
      mark.className = 'user-highlight';
      range.surroundContents(mark);
    } catch (err) {
      showToast(T.selectOneParagraph);
      removeFloaters();
      return;
    }
    removeFloaters();
    window.getSelection().removeAllRanges();

    popover = document.createElement('div');
    popover.className = 'comment-popover';
    popover.style.top = `${window.scrollY + rect.bottom + 10}px`;
    popover.style.left = `${window.scrollX + rect.left}px`;
    popover.innerHTML = `
      <textarea placeholder="${T.commentPlaceholder}"></textarea>
      <div class="cp-actions">
        <button type="button" class="cp-cancel">${T.cancel}</button>
        <button type="button" class="cp-save">${T.save}</button>
      </div>
    `;
    document.body.appendChild(popover);
    popover.querySelector('textarea').focus();

    popover.querySelector('.cp-cancel').addEventListener('click', () => {
      unwrapMark(mark);
      popover.remove();
      popover = null;
    });

    popover.querySelector('.cp-save').addEventListener('click', () => {
      const text = popover.querySelector('textarea').value.trim();
      if (!text) { unwrapMark(mark); popover.remove(); popover = null; return; }
      const id = 'c' + Date.now() + Math.floor(Math.random() * 1000);
      mark.dataset.commentId = id;
      const comments = getComments();
      comments.push({ id, quote: quoteText, text, date: new Date().toLocaleDateString(T.dateLocale) });
      saveComments(comments);
      renderRail();
      popover.remove();
      popover = null;
      showToast(T.commentSaved);
    });
  }

  function unwrapMark(mark) {
    const parent = mark.parentNode;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
  }

  function renderRail() {
    const comments = getComments();
    if (!comments.length) {
      rail.innerHTML = `<h4>${T.comments}</h4><div class="comments-empty">${T.commentsEmpty}</div>`;
      return;
    }
    rail.innerHTML = `<h4>${T.comments} (${comments.length})</h4>` + comments.map(c => `
      <div class="comment-card" data-id="${c.id}">
        <div class="cc-quote">"${escapeHtml(c.quote)}"</div>
        <div>${escapeHtml(c.text)}</div>
        <button type="button" class="cc-delete" data-delete="${c.id}">${T.remove} · ${c.date}</button>
      </div>
    `).join('');

    rail.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delete;
        const mark = article.querySelector(`mark[data-comment-id="${id}"]`);
        if (mark) unwrapMark(mark);
        saveComments(getComments().filter(c => c.id !== id));
        renderRail();
      });
    });

    rail.querySelectorAll('.comment-card').forEach(card => {
      card.addEventListener('mouseenter', () => {
        const mark = article.querySelector(`mark[data-comment-id="${card.dataset.id}"]`);
        if (mark) mark.classList.add('active');
      });
      card.addEventListener('mouseleave', () => {
        const mark = article.querySelector(`mark[data-comment-id="${card.dataset.id}"]`);
        if (mark) mark.classList.remove('active');
      });
    });
  }

  // Re-hydrate existing marks isn't possible across reloads (DOM ranges aren't persisted),
  // so stored comments are shown in the rail even if their inline highlight can't be restored.
  renderRail();
}
