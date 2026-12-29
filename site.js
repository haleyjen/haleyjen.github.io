'use strict';
const $ = (id) => document.getElementById(id);
function remember(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private browsing */
  }
}

const themes = ['light', 'warm', 'dark'];
let theme = document.documentElement.dataset.theme || 'light';
function applyTheme() {
  document.documentElement.dataset.theme = theme;
  const shapes = {
    dark: '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
    light:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    warm: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  };
  const b = $('theme');
  b.querySelector('svg').innerHTML = shapes[theme];
  const tip = '当前为' + { light: '自然白', warm: '柔和灰白', dark: '夜间模式' }[theme] + '，点击切换';
  b.setAttribute('aria-label', tip);
}
applyTheme();
$('theme').onclick = () => {
  theme = themes[(themes.indexOf(theme) + 1) % themes.length];
  applyTheme();
  remember('blog-theme', theme);
};

const dialog = $('dialog'),
  query = $('query'),
  results = $('results');
let searchIndex,
  loadingIndex,
  activeResult = -1;
let ownerSearch = null;
let openPrivate = null,
  openPublic = null;
const normalizeText = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
const primaryClick = (e) =>
  !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.button;

// Only public navigation coordinates are stored. Search text and private paths stay in memory.
function saveJump(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ...data, at: Date.now() }));
  } catch {}
}
function takeJump(key, age = 30000) {
  try {
    const entry = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (entry && Date.now() - entry.at < age) return entry;
  } catch {}
}
const pathOf = (url) => new URL(url, location.href).pathname;
const brandLink = document.querySelector('.brand');
const list = document.querySelector('main.feed');
function noteList(url) {
  if (!list || list.hidden || openPublic) return;
  const first = [...list.querySelectorAll('a.post')].find((n) => n.getBoundingClientRect().bottom > 100);
  if (first)
    saveJump('blog-out', { to: pathOf(url), anchor: first.pathname, top: first.getBoundingClientRect().top });
}
if (list) {
  list.addEventListener('click', (e) => {
    const a = e.target.closest('a.post');
    if (a && primaryClick(e)) noteList(a.href);
  });
  const home = takeJump('blog-home');
  if (home && !location.hash) {
    const item = [...list.querySelectorAll('a.post')].find((a) => a.pathname === home.anchor);
    if (item && Number.isFinite(home.top)) {
      scrollTo(0, scrollY + item.getBoundingClientRect().top - home.top);
      item.focus({ preventScroll: true });
    }
  }
} else {
  const out = takeJump('blog-out');
  if (out?.to === location.pathname)
    brandLink.addEventListener('click', (e) => {
      if (primaryClick(e)) saveJump('blog-home', { anchor: out.anchor, top: out.top });
    });
}
async function publicIndex() {
  if (searchIndex) return searchIndex;
  if (!loadingIndex)
    loadingIndex = fetch('search.json')
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((items) => (searchIndex = items))
      .finally(() => {
        loadingIndex = null;
      });
  return loadingIndex;
}
function findPassage(term) {
  if (!term) return;
  const passage = [
    ...document.querySelectorAll('article > .prose :is(p,h1,h2,h3,h4,h5,h6,pre,td,th,li)'),
  ].find((el) => normalizeText(el.textContent).includes(term));
  if (!passage) return;
  passage.scrollIntoView({
    block: passage.getBoundingClientRect().height > innerHeight * 0.7 ? 'start' : 'center',
  });
  passage.classList.add('found-block');
  setTimeout(() => passage.classList.remove('found-block'), 2200);
}
function markFirst(parent, text, term) {
  const pos = term ? text.toLowerCase().indexOf(term) : -1;
  if (pos < 0) {
    parent.append(text);
    return;
  }
  const span = document.createElement('mark');
  span.textContent = text.slice(pos, pos + term.length);
  parent.append(text.slice(0, pos), span, text.slice(pos + term.length));
}
function renderResults() {
  $('clearQuery').hidden = !query.value;
  if (!searchIndex) return;
  const term = normalizeText(query.value);
  const all = ownerSearch ? ownerSearch(searchIndex) : searchIndex;
  const hits = [];
  for (const p of all) {
    const title = p.title.toLowerCase();
    const rank = !term ? 0 : title === term ? 0 : title.startsWith(term) ? 1 : title.includes(term) ? 2 : 3;
    const pos = term ? p.plain.toLowerCase().indexOf(term) : -1;
    if (rank === 3 && pos < 0) continue;
    hits.push({ p, rank, pos });
  }
  if (term) hits.sort((x, y) => x.rank - y.rank);
  results.replaceChildren();
  results.scrollTop = 0;
  activeResult = -1;
  query.removeAttribute('aria-activedescendant');
  $('searchCount').textContent = term ? hits.length + ' 篇' : '';
  for (const { p, rank, pos } of hits) {
    const link = document.createElement('a'),
      summary = document.createElement('small');
    link.id = 'result-' + results.childElementCount;
    link.href = p.path ? '#reading' : p.url;
    if (p.path) link.append('〔隐藏〕');
    markFirst(link, p.title, term);
    let text = p.summary;
    if (pos >= 0) {
      const start = Math.max(0, pos - (innerWidth < 480 ? 10 : 18)),
        end = pos + term.length + 60;
      text = (start ? '…' : '') + p.plain.slice(start, end) + (end < p.plain.length ? '…' : '');
    }
    markFirst(summary, text, term);
    link.append(summary);
    link.onclick = async (e) => {
      if (!primaryClick(e)) return;
      const jump = rank === 3 ? term : '';
      if (!p.path && !openPublic) {
        noteList(p.url);
        if (jump) saveJump('blog-hit', { to: pathOf(p.url), pos, size: term.length });
        dialog.close();
        return;
      }
      e.preventDefault();
      dialog.close();
      const ready = p.path ? await openPrivate?.(p) : await openPublic?.(p.url);
      if (ready) findPassage(jump);
    };
    results.append(link);
  }
  if (!hits.length) results.textContent = '没有找到相关文章，试试更短的关键词。';
}
async function search() {
  if (!desktop.matches) showContents(false);
  if (!dialog.open) dialog.showModal();
  query.placeholder =
    $('onlyHidden')?.getAttribute('aria-pressed') === 'true' && ownerSearch
      ? '搜索隐藏文章…'
      : '搜索标题或正文…';
  query.focus();
  query.select();
  try {
    if (!searchIndex) results.textContent = '正在加载文章…';
    await publicIndex();
    if (dialog.open) renderResults();
  } catch {
    results.textContent = '暂时无法加载文章，请关闭后重新搜索。';
  }
}
$('search').onclick = search;
$('close').onclick = () => dialog.close();
$('clearQuery').onclick = () => {
  query.value = '';
  query.focus();
  renderResults();
};
query.oninput = renderResults;
query.onkeydown = (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    dialog.close();
    return;
  }
  if (!['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) return;
  const links = results.querySelectorAll('a');
  if (!links.length) return;
  e.preventDefault();
  if (e.key === 'Enter') {
    links[Math.max(activeResult, 0)].click();
    return;
  }
  if (activeResult >= 0) links[activeResult].classList.remove('chosen');
  const n = links.length;
  activeResult =
    activeResult < 0
      ? e.key === 'ArrowUp'
        ? n - 1
        : 0
      : (activeResult + n + (e.key === 'ArrowUp' ? -1 : 1)) % n;
  const pick = links[activeResult];
  pick.classList.add('chosen');
  query.setAttribute('aria-activedescendant', pick.id);
  pick.scrollIntoView({ block: 'nearest' });
};
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const b = dialog.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
});
let toc = null;
const desktop = matchMedia('(min-width:1050px)');
function showContents(open) {
  if (!toc) return;
  toc.hidden = !open;
  $('toggle').setAttribute('aria-expanded', String(open));
}
addEventListener('keydown', (e) => {
  if (
    e.isComposing ||
    e.keyCode === 229 ||
    $('compose')?.open ||
    document.querySelector('dialog[open]:not(#dialog)')
  )
    return;
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (dialog.open) dialog.close();
    else search();
  } else if (e.key === 'Escape' && !dialog.open) {
    if (toc && !toc.hidden && !desktop.matches) {
      showContents(false);
      $('toggle').focus();
    }
  }
});
let clearReading = () => {};
function mountReading() {
  clearReading();
  toc = $('toc');
  if (!toc) return;
  const controller = new AbortController();
  const signal = controller.signal;
  const links = [...toc.querySelectorAll('a')];
  const sections = links.map((link) => $(link.hash.slice(1)));
  const article = document.querySelector('article');
  let active = -1,
    frame = 0;
  function updateReading() {
    frame = 0;
    if (!links.length || toc.hidden) return;
    let i = 0;
    while (i + 1 < sections.length && sections[i + 1].getBoundingClientRect().top <= 125) i++;
    if (
      document.documentElement.scrollHeight > innerHeight &&
      scrollY + innerHeight >= document.documentElement.scrollHeight - 1
    )
      i = links.length - 1;
    if (i === active) return;
    if (active >= 0) {
      links[active].classList.remove('active');
      links[active].removeAttribute('aria-current');
    }
    active = i;
    links[i].classList.add('active');
    links[i].setAttribute('aria-current', 'location');
    const top = links[i].offsetTop,
      bottom = top + links[i].offsetHeight;
    if (top < toc.scrollTop || bottom > toc.scrollTop + toc.clientHeight) toc.scrollTop = top - 24;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(updateReading);
  }
  function reset() {
    let prefer = true;
    try {
      prefer = localStorage.getItem('blog-toc') !== 'off';
    } catch {}
    showContents(desktop.matches && prefer && links.length > 0);
    schedule();
  }
  $('toggle').hidden = !links.length;
  $('toggle').onclick = () => {
    const block =
      desktop.matches &&
      scrollY > 0 &&
      [...article.querySelectorAll('.prose > *')].find((n) => n.getBoundingClientRect().bottom > 105);
    const before = block && block.getBoundingClientRect().top;
    showContents(toc.hidden);
    if (desktop.matches) remember('blog-toc', toc.hidden ? 'off' : 'on');
    if (block) scrollTo(0, scrollY + block.getBoundingClientRect().top - before);
    schedule();
  };
  toc.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (!desktop.matches) showContents(false);
    if (!primaryClick(e)) return;
    const section = $(a.hash.slice(1));
    if (section) {
      e.preventDefault();
      history.replaceState(history.state, '', a.hash);
      section.scrollIntoView({ block: 'start' });
    }
  });
  addEventListener(
    'click',
    (e) => {
      if (!desktop.matches && !e.target.closest('#toc,#toggle')) showContents(false);
    },
    { signal },
  );
  addEventListener('scroll', schedule, { passive: true, signal });
  addEventListener('resize', schedule, { passive: true, signal });
  const observer = window.ResizeObserver ? new ResizeObserver(schedule) : null;
  observer?.observe(article);
  desktop.addEventListener('change', reset, { signal });
  addEventListener('pageshow', reset, { signal });
  clearReading = () => {
    controller.abort();
    observer?.disconnect();
    if (frame) cancelAnimationFrame(frame);
    toc = null;
    $('toggle').hidden = true;
    $('toggle').onclick = null;
    clearReading = () => {};
  };
  reset();
}

mountReading();
const targetHit = takeJump('blog-hit');
if (!list && targetHit?.to === location.pathname && !location.hash) {
  const startScroll = scrollY;
  publicIndex()
    .then((index) => {
      if (scrollY !== startScroll || location.hash) return;
      const post = index.find((p) => pathOf(p.url) === location.pathname);
      if (post) findPassage(post.plain.toLowerCase().slice(targetHit.pos, targetHit.pos + targetHit.size));
    })
    .catch(() => {});
}

// Keep all reading actions local. The selection never enters storage or the URL.
const floating = (() => {
  const tip = document.createElement('div'),
    notice = document.createElement('div');
  const actions = document.createElement('div');
  tip.className = 'hint-pill';
  tip.setAttribute('aria-hidden', 'true');
  notice.className = 'hint-pill reading-notice';
  notice.setAttribute('role', 'status');
  actions.className = 'selection-actions';
  actions.setAttribute('role', 'toolbar');
  actions.setAttribute('aria-label', '所选文字');
  actions.innerHTML =
    '<span id="selectedCount"></span><button type="button" id="copyText"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4q0-1-2-1H5a2 2 0 0 0-2 2v8q0 2 2 2h.5"/></svg>复制</button><button type="button" id="copyQuote">引用</button>';
  document.body.append(tip, notice, actions);
  tip.hidden = notice.hidden = actions.hidden = true;
  let hintTimer,
    toastTimer,
    activeTarget,
    selectTimer,
    dragging = false;
  const clamp = (x, w) => Math.max(8, Math.min(innerWidth - w - 8, x - w / 2));
  const topEdge = () =>
    Math.max(8, (document.querySelector('header')?.getBoundingClientRect().bottom || 0) + 6);
  function message(text) {
    clearTimeout(toastTimer);
    notice.textContent = text;
    notice.hidden = false;
    toastTimer = setTimeout(() => {
      notice.hidden = true;
      notice.textContent = '';
    }, 1900);
  }
  function unhint() {
    clearTimeout(hintTimer);
    activeTarget = null;
    tip.hidden = true;
  }
  function hint(event) {
    const t = event.target.closest('.tools [aria-label], [data-tip]');
    if (
      !t ||
      document.querySelector('dialog[open]') ||
      t === activeTarget ||
      (event.type === 'focusin' && !t.matches(':focus-visible'))
    )
      return;
    unhint();
    activeTarget = t;
    hintTimer = setTimeout(() => {
      if (t !== activeTarget || !t.isConnected || !t.getClientRects().length) return;
      const r = t.getBoundingClientRect();
      tip.textContent = t.dataset.tip || t.getAttribute('aria-label');
      tip.hidden = false;
      tip.style.left = clamp(r.x + r.width / 2, tip.offsetWidth) + 'px';
      tip.style.top =
        (r.top - tip.offsetHeight - 9 > topEdge() ? r.top - tip.offsetHeight - 9 : r.bottom + 8) + 'px';
    }, 300);
  }
  for (const t of document.querySelectorAll('.tools [title]')) t.removeAttribute('title');
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'touch') hint(e);
  });
  document.addEventListener('focusin', hint);
  for (const ev of ['pointerout', 'focusout'])
    document.addEventListener(ev, (e) => {
      if (activeTarget && !activeTarget.contains(e.relatedTarget instanceof Node ? e.relatedTarget : null))
        unhint();
    });
  function getText() {
    const s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount || document.querySelector('dialog[open]')) return;
    const range = s.getRangeAt(0);
    const el = range.commonAncestorContainer;
    const parent = el.nodeType === 1 ? el : el.parentElement;
    const root = parent?.closest('article .prose,article > h1,.feed .post p');
    const value = s.toString().trim();
    if (!root || !value || !root.isConnected || root.closest('[hidden]')) return;
    return { range, value, root };
  }
  function hide() {
    actions.hidden = true;
    $('selectedCount').textContent = '';
  }
  function update() {
    if (dragging) return;
    const selection = getText();
    if (!selection) {
      hide();
      return;
    }
    const top = topEdge();
    const rects = Array.from(selection.range.getClientRects()).filter(
      (r) => r.width > 0 && r.height > 0 && r.bottom > top && r.top < innerHeight,
    );
    if (!rects.length) {
      hide();
      return;
    }
    $('selectedCount').textContent = Array.from(selection.value.replace(/\s/g, '')).length + ' 字';
    actions.hidden = false;
    const first = rects[0],
      last = rects.at(-1),
      h = actions.offsetHeight,
      w = actions.offsetWidth;
    const above = first.top - h - 10 >= top;
    const anchor = above ? first : last;
    actions.style.left = clamp(anchor.x + anchor.width / 2, w) + 'px';
    actions.style.top = (above ? first.top - h - 10 : Math.min(innerHeight - h - 8, last.bottom + 10)) + 'px';
  }
  function schedule() {
    clearTimeout(selectTimer);
    selectTimer = setTimeout(update, 65);
  }
  actions.addEventListener('mousedown', (e) => e.preventDefault());
  async function copy(quote) {
    const s = getText();
    if (!s) {
      hide();
      return;
    }
    const title =
      s.root.closest('article')?.querySelector('h1')?.textContent ||
      s.root.closest('.post')?.querySelector('h2')?.textContent ||
      '';
    const value = quote
      ? s.value
          .split(/\r?\n/)
          .map((line) => '> ' + line)
          .join('\n') +
        '\n\n——《' +
        title +
        '》'
      : s.value;
    try {
      await navigator.clipboard.writeText(value);
      message(quote ? '已复制引用和出处' : '已复制所选文字');
      hide();
    } catch {
      message('浏览器未允许复制，请使用系统复制功能');
    }
  }
  $('copyText').onclick = () => copy(false);
  $('copyQuote').onclick = () => copy(true);
  document.addEventListener('selectionchange', schedule);
  document.addEventListener(
    'pointerdown',
    (e) => {
      unhint();
      if (actions.contains(e.target)) return;
      dragging = e.pointerType === 'mouse';
      hide();
    },
    true,
  );
  document.addEventListener('pointerup', (e) => {
    dragging = false;
    if (!actions.contains(e.target)) schedule();
  });
  document.addEventListener('pointercancel', () => {
    dragging = false;
    schedule();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      clearTimeout(selectTimer);
      hide();
      unhint();
    }
  });
  for (const ev of ['scroll', 'resize'])
    addEventListener(
      ev,
      () => {
        unhint();
        if (!actions.hidden) update();
      },
      { passive: true },
    );
  function reset() {
    clearTimeout(selectTimer);
    clearTimeout(toastTimer);
    hide();
    unhint();
    notice.hidden = true;
    notice.textContent = '';
    dragging = false;
  }
  addEventListener('pagehide', reset);
  return { reset, message };
})();
if (document.body.classList.contains('reading-page')) {
  const link = $('account');
  if (link) {
    link.href = 'index.html#login/' + location.pathname.split('/').pop();
    link.addEventListener('click', (e) => {
      if (primaryClick(e)) saveJump('blog-login', { to: location.pathname, y: scrollY });
    });
  }
}

// The site name remains a normal home link. Only an intentional modifier
// click opens the owner entry, which is also available through /#login.
brandLink.addEventListener('click', (e) => {
  if (!e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  const account = $('account');
  if (!account) return;
  e.preventDefault();
  account.click();
});
