// アクセス解析（Google アナリティクス 4）
//
// 下の GA_ID に「測定 ID」（G- で始まる文字）を入れて保存すると、全ページで動き出す。
// 空のままなら何もしない（今の状態）。手順は docs/ANALYTICS.md。
// 動いているあいだは、ページ下に「アクセス解析を使っています」の一文が自動で出る。

var GA_ID = '';

(function () {
  if (!GA_ID) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);

  function note() {
    var copy = document.querySelector('.footer-copy');
    if (!copy || document.querySelector('.footer-analytics')) return;
    var en = document.documentElement.lang === 'en';
    var p = document.createElement('p');
    p.className = 'footer-analytics';
    p.textContent = en
      ? 'This site uses Google Analytics to see how many people visit. It does not collect your name or contact details.'
      : 'このサイトは、見た人の数を知るためにアクセス解析（Google アナリティクス）を使っています。お名前や連絡先は集めていません。';
    copy.parentNode.insertBefore(p, copy.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', note);
  else note();
})();
