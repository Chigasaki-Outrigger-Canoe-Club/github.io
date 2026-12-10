// アクセス解析の設定ファイル（js/analytics.js）を読み込む。測定 ID が空なら何もしない（docs/ANALYTICS.md）
(function () {
  var me = document.currentScript;
  if (!me || !me.src) return;
  var a = document.createElement('script');
  a.src = new URL('analytics.js', me.src).href;
  a.async = true;
  document.head.appendChild(a);
})();

// =========================================================
// sub.js  サブページ共通の動き
// トップページの script.js から、スライドショー以外の部分を
// 取り出したもの（script.js は変更していない）。
// =========================================================

// ページ内リンクのスムーススクロール
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.offsetTop - 60, behavior: "smooth" });
  });
});

// ハンバーガーメニュー
const menuBtn = document.getElementById('menuBtn');
const globalNav = document.getElementById('globalNav');

if (menuBtn && globalNav) {
  menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('active');
    globalNav.classList.toggle('nav-open');
  });
}

// ヘッダー透明 → 黒背景切り替え
const header = document.querySelector('.site-header');

function updateHeader() {
  if (!header) return;
  if (window.scrollY > 40) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', updateHeader);
window.addEventListener('load', updateHeader);

// =========================================================
// 年間スケジュール（大会・イベント）
// data/schedule.js のデータ（window.COCC_SCHEDULE）を、年ごとに切り替えて表示する。
// 行を押すと、補足と主催／開催地が開く。
// =========================================================
(function () {
  const app = document.getElementById('scheduleApp');
  const data = window.COCC_SCHEDULE;
  if (!app || !Array.isArray(data) || data.length === 0) return;

  const isEn = (document.documentElement.lang || 'ja').toLowerCase().startsWith('en');
  const years = data.slice().sort((a, b) => b.year - a.year);   // 新しい年が先頭

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // 英語版では en の値を使い、なければ日本語の値を使う
  function pick(item, key) {
    if (isEn && item.en && item.en[key] != null) return item.en[key];
    if (isEn && key !== 'date' && key !== 'name') return (item.en ? '' : item[key]) || '';
    return item[key] || '';
  }

  // 最初に表示する年：URL の ?year=2025 → 今年 → いちばん新しい年
  function initialYear() {
    const q = new URLSearchParams(location.search).get('year');
    const has = y => years.some(d => String(d.year) === String(y));
    if (q && has(q)) return Number(q);
    const now = new Date().getFullYear();
    if (has(now)) return now;
    return years[0].year;
  }

  function render(year) {
    const cur = years.find(d => d.year === year) || years[0];

    const tabs = years.map(d =>
      '<button type="button" class="year-tab" data-year="' + d.year + '"' +
      (d.year === cur.year ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + d.year + '</button>'
    ).join('');

    const rows = cur.items.map(item => {
      const name = esc(pick(item, 'name'));
      const detail = esc(pick(item, 'detail'));
      const note = esc(pick(item, 'note'));
      const place = esc(pick(item, 'place'));
      const link = item.link ? esc(item.link) : '';
      const more = (note || detail || place || link);
      return '<li class="sched-row' + (more ? ' has-more' : '') + '"' + (more ? ' tabindex="0" role="button" aria-expanded="false"' : '') + '>' +
        '<span class="sched-date">' + esc(pick(item, 'date')) + '</span>' +
        '<span class="sched-main">' +
          '<span class="sched-name' + (item.bold ? ' is-bold' : '') + '">' + name + '</span>' +
          // 補足・日付の補足・主催／開催地・リンクは、行を押したときだけ出す（PC もスマホも）
          '<span class="sched-more">' +
            (detail ? '<span class="sched-detail">' + detail + '</span>' : '') +
            (note ? '<span class="sched-note">' + note + '</span>' : '') +
            (place ? '<span class="sched-place">' + place + '</span>' : '') +
            (link ? '<a class="sched-link" href="' + link + '">' + (isEn ? 'Event page' : '大会ページを見る') + '</a>' : '') +
          '</span>' +
        '</span>' +
      '</li>';
    }).join('');

    const prov = '';
    const foot = (isEn ? cur.footnote_en : cur.footnote) || '';

    app.innerHTML =
      '<div class="year-nav" role="group" aria-label="' + (isEn ? 'Year' : '年の切り替え') + '">' + tabs + '</div>' +
      prov +
      '<p class="sched-hint">' + (isEn ? 'Tap a row for details.' : '行を押すと、くわしい内容が開きます。') + '</p>' +
      '<ul class="sched-list">' + rows + '</ul>' +
      (foot ? '<p class="sched-foot">※ ' + esc(foot) + '</p>' : '');
  }

  function toggle(row) {
    const open = row.classList.toggle('is-open');
    row.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  app.addEventListener('click', e => {
    const tab = e.target.closest('.year-tab');
    if (tab) {
      const y = Number(tab.dataset.year);
      render(y);
      // 開いている年を URL に残す（共有や「戻る」で同じ年が開く）
      const url = new URL(location.href);
      url.searchParams.set('year', y);
      history.replaceState(null, '', url);
      return;
    }
    if (e.target.closest('a')) return;            // リンクはそのまま移動
    const row = e.target.closest('.sched-row.has-more');
    if (row) toggle(row);
  });
  app.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('.sched-row.has-more');
    if (row && e.target === row) { e.preventDefault(); toggle(row); }
  });

  render(initialYear());
})();


// ===============================
// メニューの中の小さな項目（「＋」を押すと開く）
// ===============================
document.querySelectorAll('.global-nav .sub-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const li = btn.closest('li');
    const open = li.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

// メニューの中のリンクを押したら、メニューを閉じる（同じページ内の移動でも開いたままにしない）
document.querySelectorAll('.global-nav a').forEach(a => {
  a.addEventListener('click', () => {
    const nav = document.getElementById('globalNav');
    const btn = document.getElementById('menuBtn');
    if (nav) nav.classList.remove('nav-open');
    if (btn) btn.classList.remove('active');
  });
});

// =========================================================
// 左の目次（横幅 1280px 以上のときだけ CSS で表示）
// .page-toc のリンクを写して、画面の左に置く。
// - HERO 画像の下から始まり、スクロールするとヘッダーの下で止まる
// - フッターに重ならないよう、フッターが来たら一緒に上がる
// - 今見ている見出しの項目に色をつける
// =========================================================
(function () {
  // 記事ページ（posts/・overseas/）は、記事に目次があるときだけ出す（ページ一覧は出さない）
  const isPost = document.body.classList.contains('post-page');
  const pageToc = document.querySelector('.page-toc');
  if (isPost && !pageToc) return;

  const links = pageToc ? Array.from(pageToc.querySelectorAll('a[href^="#"]')) : [];
  const items = links
    .map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim(), target: document.querySelector(a.getAttribute('href')) }))
    .filter(i => i.target);

  // 下に並べるほかのページ：
  // そのページだけの関連リンク（.page-toc の中のほかのページへのリンク）＋ メニューのページ（今のページは除く）
  // 「…/kids」「…/kids.html」「…/」「…/index.html」を同じページとして扱う
  const norm = p => p.replace(/index\.html$/, '').replace(/\.html$/, '');
  const here = norm(location.pathname);
  const seen = new Set([here]);
  const pages = [];
  function addPage(a) {
    const url = new URL(a.getAttribute('href'), location.href);
    const key = norm(url.pathname) + url.hash;
    if (url.origin !== location.origin || seen.has(key) || (!url.hash && norm(url.pathname) === here)) return;
    seen.add(key);
    pages.push({ href: a.getAttribute('href'), text: a.textContent.trim() });
  }
  // ほかのページの一覧は、左の目次には出さない（フッターの「MENU」にまとめた）

  if (items.length === 0 && pages.length === 0) return;

  const aside = document.createElement('aside');
  aside.className = 'side-toc';
  aside.setAttribute('aria-label', (pageToc && pageToc.getAttribute('aria-label')) || 'Contents');
  if (items.length) {
    aside.innerHTML = '<p class="side-toc-label">' + (document.documentElement.lang === 'en' ? 'On this page' : 'このページ') + '</p><div class="side-toc-track"><span class="side-toc-bar" aria-hidden="true"></span><ol></ol></div>';
  } else {
    aside.classList.add('side-toc--pages-only');
  }
  const list = aside.querySelector('ol');
  const bar = aside.querySelector('.side-toc-bar');

  items.forEach(i => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = i.href;
    a.textContent = i.text;
    a.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: i.target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
      history.replaceState(null, '', i.href);
    });
    li.appendChild(a);
    list.appendChild(li);
    i.link = a;
  });

  if (pages.length) {
    const more = document.createElement('ul');
    more.className = 'side-toc-more';
    pages.forEach(o => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = o.href;
      a.textContent = o.text;
      li.appendChild(a);
      more.appendChild(li);
    });
    aside.appendChild(more);
  }

  document.body.appendChild(aside);
  document.body.classList.add('has-side-toc');

  const wide = window.matchMedia('(min-width: 1280px)');
  const startEl = document.querySelector('.next-race') || document.querySelector('.page-hero') || document.querySelector('.post-head');
  const headerEl = document.querySelector('.site-header');
  const footerEl = document.querySelector('.site-footer');
  let current = null;
  let ticking = false;

  function place() {
    const headerH = headerEl ? headerEl.offsetHeight : 0;
    const start = startEl ? startEl.getBoundingClientRect().bottom + 56 : headerH + 40;
    let top = Math.max(headerH + 40, start);
    if (footerEl) {
      const limit = footerEl.getBoundingClientRect().top - aside.offsetHeight - 40;
      top = Math.min(top, limit);
    }
    aside.style.transform = 'translateY(' + Math.round(top) + 'px)';
  }

  function highlight() {
    if (items.length === 0) return;
    const line = window.innerHeight * 0.35;
    let active = items[0];
    items.forEach(i => { if (i.target.getBoundingClientRect().top <= line) active = i; });
    // いちばん下までスクロールしたら、最後の項目
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      active = items[items.length - 1];
    }
    if (active === current) return;
    current = active;
    items.forEach(i => i.link.classList.toggle('is-active', i === active));
    bar.style.transform = 'translateY(' + active.link.parentNode.offsetTop + 'px)';
    bar.style.height = active.link.parentNode.offsetHeight + 'px';
    bar.style.opacity = '1';
  }

  function update() {
    ticking = false;
    if (!wide.matches) return;
    place();
    highlight();
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', () => { current = null; requestUpdate(); });
  if (wide.addEventListener) wide.addEventListener('change', () => { current = null; requestUpdate(); });
  window.addEventListener('load', () => { current = null; update(); aside.classList.add('is-ready'); });
  update();
  requestAnimationFrame(() => aside.classList.add('is-ready'));
})();

// =========================================================
// news.html：カテゴリで絞り込む（?cat=race のように URL でも指定できる。?cat=race,event なら両方）
// =========================================================
(function () {
  const list = document.getElementById('newsCards');
  const buttons = document.querySelectorAll('.news-filter-btn');
  if (!list || buttons.length === 0) return;
  const none = document.getElementById('newsNone');
  const valid = Array.from(buttons).map(b => b.dataset.filter);

  function apply(filter) {
    let parts = String(filter).split(',').filter(f => valid.includes(f) && f !== 'all');
    if (parts.length === 0) { filter = 'all'; parts = []; }
    buttons.forEach(b => {
      const on = filter === 'all' ? b.dataset.filter === 'all' : parts.includes(b.dataset.filter);
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    let shown = 0;
    list.querySelectorAll('.post-card').forEach(card => {
      const hit = filter === 'all' || parts.includes(card.dataset.cat) || parts.includes(card.dataset.event);
      card.hidden = !hit;
      if (hit) shown++;
    });
    const hasCards = list.querySelector('.post-card') !== null;
    if (none) none.hidden = !hasCards || shown > 0;
  }

  buttons.forEach(b => b.addEventListener('click', () => {
    apply(b.dataset.filter);
    const url = new URL(location.href);
    if (b.dataset.filter === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', b.dataset.filter);
    history.replaceState(null, '', url);
  }));

  apply(new URLSearchParams(location.search).get('cat') || 'all');
})();

// =========================================================
// ページのあいだを移る道しるべ
// 1) 戻るリンク：<body data-back="行き先" data-back-label="名前"> があるページ
//    - 写真（HERO）があるページ：HERO の下に「← 名前」
//    - 記事のページ：記事のタイトルの上に「← 名前」
// 2) 前後のページ（フッターの上）：
//    - メニューにあるページ：メニューの順に「← 前のページ」「次のページ →」（両端はトップページ）
//    - 大会・イベントの個別ページ：「← 大会・イベント」だけ
// =========================================================
(function () {
  const body = document.body;
  const en = document.documentElement.lang === 'en';
  const backHref = body.getAttribute('data-back');
  const backLabel = body.getAttribute('data-back-label') || (en ? 'Back' : '戻る');
  const isPost = body.classList.contains('post-page');

  const link = (href, text, cls) => {
    const a = document.createElement('a');
    a.href = href;
    a.className = cls;
    a.textContent = text;
    return a;
  };

  // 1) 戻るリンク
  if (backHref) {
    const wrap = document.createElement('div');
    wrap.className = 'hero-back';
    wrap.appendChild(link(backHref, backLabel, 'hero-back-link'));
    const after = document.querySelector('.next-race') || document.querySelector('.page-hero');
    const postInner = document.querySelector('.post-inner');
    if (after) after.insertAdjacentElement('afterend', wrap);
    else if (postInner) { wrap.classList.add('hero-back--post'); postInner.insertBefore(wrap, postInner.firstChild); }
  }

  // 2) 前後のページ
  const footer = document.querySelector('.site-footer');
  if (!footer || isPost || body.getAttribute('data-pager') === 'off') return;
  const logo = document.querySelector('.site-header .logo-area a');
  const norm = p => p.replace(/index\.html$/, '').replace(/\.html$/, '');
  const top = { href: logo ? logo.getAttribute('href') : 'index.html', text: en ? 'Top page' : 'トップページ' };
  const items = Array.from(document.querySelectorAll('#globalNav > ul > li > a'))
    .map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim(), path: norm(new URL(a.getAttribute('href'), location.href).pathname) }));
  const here = norm(location.pathname);
  const i = items.findIndex(it => it.path === here);

  let prev = null, next = null;
  if (i >= 0) {
    prev = i > 0 ? items[i - 1] : top;
    next = i < items.length - 1 ? items[i + 1] : top;
  } else if (backHref && !document.querySelector('.archive-notice')) {
    prev = { href: backHref, text: backLabel };       // 大会・イベントの個別ページ
  } else {
    return;
  }

  const nav = document.createElement('nav');
  nav.className = 'page-pager';
  nav.setAttribute('aria-label', en ? 'Other pages' : 'ほかのページへ');
  const cell = (it, dir) => {
    if (!it) { const s = document.createElement('span'); s.className = 'page-pager-empty'; return s; }
    const a = document.createElement('a');
    a.href = it.href;
    a.className = `page-pager-link page-pager-link--${dir}`;
    a.innerHTML = `<span class="page-pager-dir">${dir === 'prev' ? 'PREV' : 'NEXT'}</span><span class="page-pager-name"></span>`;
    a.querySelector('.page-pager-name').textContent = it.text;
    return a;
  };
  nav.appendChild(cell(prev, 'prev'));
  nav.appendChild(cell(next, 'next'));
  footer.parentNode.insertBefore(nav, footer);
})();

// =========================================================
// 横にスクロールするカードの列（大会・イベントの記事）
// 下のバーで「今どのあたりか」を見せ、← → のボタンでも動かせる
// =========================================================
document.querySelectorAll('.scroll-ctrl').forEach(ctrl => {
  const list = document.getElementById(ctrl.dataset.for);
  if (!list) return;
  const thumb = ctrl.querySelector('.scroll-progress span');
  const prev = ctrl.querySelector('.scroll-btn--prev');
  const next = ctrl.querySelector('.scroll-btn--next');

  function update() {
    const max = list.scrollWidth - list.clientWidth;
    updateSide(max);
    ctrl.classList.toggle('is-active', max > 4);           // 流す余地がなければ隠す
    if (max <= 4) return;
    const ratio = list.clientWidth / list.scrollWidth;
    const pos = list.scrollLeft / max;
    thumb.style.width = (ratio * 100) + '%';
    thumb.style.left = (pos * (1 - ratio) * 100) + '%';
    prev.disabled = list.scrollLeft <= 2;
    next.disabled = list.scrollLeft >= max - 2;
  }

  // PC：カードの写真の左右に重ねるボタン（写真の高さに合わせる）
  const wrap = list.closest('.scroll-wrap');
  const sidePrev = wrap && wrap.querySelector('.scroll-side--prev');
  const sideNext = wrap && wrap.querySelector('.scroll-side--next');
  function updateSide(max) {
    if (!wrap) return;
    const img = list.querySelector('.post-card-thumb');
    if (img) wrap.style.setProperty('--thumb-h', img.getBoundingClientRect().height + 'px');
    const on = max > 4;
    sidePrev.hidden = !on || list.scrollLeft <= 2;
    sideNext.hidden = !on || list.scrollLeft >= max - 2;
  }

  const step = dir => {
    const card = list.querySelector('.post-card');
    const w = card ? card.getBoundingClientRect().width + 18 : list.clientWidth * 0.8;
    list.scrollBy({ left: dir * w, behavior: 'smooth' });
  };
  // バーをクリック・ドラッグして動かす（クリックした場所にバーの真ん中が来る）
  const track = ctrl.querySelector('.scroll-progress');
  let dragging = false, grabOffset = 0;
  const moveTo = clientX => {
    const r = track.getBoundingClientRect();
    const ratio = list.clientWidth / list.scrollWidth;
    const thumbW = r.width * ratio;
    const x = Math.min(Math.max(clientX - r.left - grabOffset, 0), r.width - thumbW);
    const max = list.scrollWidth - list.clientWidth;
    list.scrollLeft = (r.width - thumbW) > 0 ? (x / (r.width - thumbW)) * max : 0;
  };
  track.addEventListener('pointerdown', e => {
    if (!ctrl.classList.contains('is-active')) return;
    const tr = thumb.getBoundingClientRect();
    // つまみをつかんだときは、つかんだ位置を保つ。バーの空いたところなら、つまみの真ん中をそこへ
    grabOffset = (e.clientX >= tr.left && e.clientX <= tr.right) ? e.clientX - tr.left : tr.width / 2;
    dragging = true;
    track.setPointerCapture(e.pointerId);
    list.style.scrollBehavior = 'auto';
    list.style.scrollSnapType = 'none';
    ctrl.classList.add('is-dragging');
    moveTo(e.clientX);
    e.preventDefault();
  });
  track.addEventListener('pointermove', e => { if (dragging) moveTo(e.clientX); });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    ctrl.classList.remove('is-dragging');
    list.style.scrollSnapType = '';
    list.style.scrollBehavior = '';
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  if (sidePrev) sidePrev.addEventListener('click', () => step(-1));
  if (sideNext) sideNext.addEventListener('click', () => step(1));
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
});

// KIDS の「活動日と時間」の表：クラス名の（ ）を、スマホでは次の行に出す
(function () {
  document.querySelectorAll("#kids-activity .info-table tbody th").forEach(function (th) {
    if (th.children.length) return;
    var m = th.textContent.match(/^(.+?)\s*([（(].+[）)])$/);
    if (!m) return;
    th.textContent = m[1];
    var span = document.createElement("span");
    span.className = "th-sub";
    span.textContent = m[2];
    th.appendChild(span);
  });
})();

// 記事の目次：PC（769px 以上）では最初から開いておく。スマホはタップで開く
document.querySelectorAll('.toc-fold').forEach(function (fold) {
  if (window.innerWidth > 768) fold.open = true;
});

// Esc キーでメニューを閉じる
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const nav = document.getElementById('globalNav');
  const btn = document.getElementById('menuBtn');
  if (nav && nav.classList.contains('nav-open')) {
    nav.classList.remove('nav-open');
    if (btn) btn.classList.remove('active');
  }
});

// PC のメニュー：一番上に「トップページ」へのリンクを置く（ロゴと同じ行き先）
(function () {
  const nav = document.getElementById('globalNav');
  const logo = document.querySelector('.site-header .logo-area a');
  if (!nav || !logo || nav.querySelector('.nav-top')) return;
  const en = (document.documentElement.lang || '').startsWith('en');
  const a = document.createElement('a');
  a.className = 'nav-top';
  a.href = logo.getAttribute('href');
  a.textContent = en ? 'Top page' : 'トップページ';
  nav.insertBefore(a, nav.firstChild);
})();

// フッター：ページの一覧（トップページ＋メニューの項目）と、Instagram・Facebook のアイコン
// 一覧はメニューから作るので、メニューを変えればフッターも変わる
(function () {
  const inner = document.querySelector('.site-footer .footer-inner');
  if (!inner || inner.querySelector('.footer-menu')) return;
  const en = (document.documentElement.lang || '').startsWith('en');
  const logo = document.querySelector('.site-header .logo-area a');
  const links = [];
  if (logo) links.push({ href: logo.getAttribute('href'), text: en ? 'Top page' : 'トップページ' });
  document.querySelectorAll('#globalNav > ul > li > a').forEach(a => links.push({ href: a.getAttribute('href'), text: a.textContent.trim() }));
  if (links.length > 1) {
    const box = document.createElement('nav');
    box.className = 'footer-menu';
    box.setAttribute('aria-label', en ? 'Site menu' : 'サイトのページ');
    box.innerHTML = '<p class="footer-label">MENU</p><ul></ul>';
    const ul = box.querySelector('ul');
    links.forEach(o => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = o.href;
      a.textContent = o.text;
      li.appendChild(a);
      ul.appendChild(li);
    });
    const right = inner.querySelector('.footer-right');
    inner.insertBefore(box, right || null);
  }
  const icons = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>'
  };
  inner.querySelectorAll('.footer-sns a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const key = /instagram/.test(href) ? 'instagram' : /facebook/.test(href) ? 'facebook' : '';
    if (key && !a.querySelector('svg')) a.insertAdjacentHTML('beforeend', icons[key]);
  });
})();

// メニューボタンをキーボードでも押せるようにする（Tab で選んで Enter / スペース）
(function () {
  const btn = document.getElementById('menuBtn');
  if (!btn || btn.hasAttribute('tabindex')) return;
  const en = (document.documentElement.lang || '').startsWith('en');
  btn.setAttribute('tabindex', '0');
  btn.setAttribute('role', 'button');
  btn.setAttribute('aria-label', en ? 'Menu' : 'メニュー');
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
  });
})();

// 季節で切り替える表（安全管理の必要装備）：見出しの「夏季／冬季」を切り替えのボタンにして、選んだ列だけ見せる
// 注意書き（.season-notes の 1 行目＝夏、2 行目＝冬）も合わせて切り替える。最初は今の季節（5〜10月は夏）
(function () {
  document.querySelectorAll('table.season-table').forEach(table => {
    const heads = table.querySelectorAll('thead th');
    if (heads.length < 3) return;
    const labels = [heads[1].textContent.trim(), heads[2].textContent.trim()];
    const notes = table.closest('.section-inner') && table.closest('.section-inner').querySelector('.season-notes');
    const sw = document.createElement('div');
    sw.className = 'season-switch';
    sw.setAttribute('role', 'tablist');
    const buttons = labels.map((label, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = label;
      b.addEventListener('click', () => show(i));
      sw.appendChild(b);
      return b;
    });
    (table.closest('.table-wrap') || table).insertAdjacentElement('beforebegin', sw);
    function show(i) {
      table.dataset.season = i === 0 ? 'summer' : 'winter';
      buttons.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      if (notes) [...notes.children].forEach((li, k) => { li.hidden = k !== i; });
    }
    const m = new Date().getMonth() + 1;
    show(m >= 5 && m <= 10 ? 0 : 1);
  });
})();

// ページ下の「©2026 …」の年を、見ている日の年に自動で変える（毎年の手直しをなくす。2026-12-05）
(function () {
  var y = new Date().getFullYear();
  document.querySelectorAll('.footer-copy').forEach(function (el) {
    el.textContent = el.textContent.replace(/©\s?\d{4}/, '©' + y);
  });
})();
