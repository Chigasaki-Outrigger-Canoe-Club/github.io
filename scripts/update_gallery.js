// 大会・イベントのページの「ギャラリー」
//
// images/sites/OSHIMA/gallery/    → html/sites/oshima.html（英語版も）
// images/sites/HUKILAU/gallery/   → html/sites/hukilau.html
// images/sites/HOAIKANE/gallery/  → html/sites/hoaikane.html
// images/sites/MEMBERSHIP/gallery/regular・comp・kids/ → html/sites/membership.html
//   （会費の表の「ギャラリー」を押すと、全画面で縦に流れる写真として出る）
// JPG・PNG を入れたときは、自動で WebP（横 1600px まで）に変えて、元のファイルは消す
//
// フォルダに写真（.jpg .jpeg .png .webp）を入れると、ファイル名の順に並ぶ。
// 並べ方を決めたいときは、ファイル名の頭に 01_ 02_ … と番号を付ける。
// 年ごとに分けたいときは gallery/2024/ のように年のフォルダを作る。
//   → 年ごとに「年・表紙（いちばん先の写真）・ギャラリー」が罫線で区切られて並び、押すと全画面で全部の写真が見られる。
// <!-- GALLERY:START --> と <!-- GALLERY:END --> のあいだを、毎回作り直す。

const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const PAGES = ["oshima", "hukilau", "hoaikane"];
const IMAGE = /\.(jpe?g|png|webp)$/i;

function esc(v) {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const galleryDir = page => path.join(ROOT, "images", "sites", page.toUpperCase(), "gallery");

// JPG・PNG を WebP にする（横 1600px まで。撮った場所などの情報は消える）。元のファイルは消す
async function toWebp(page) {
  const top = galleryDir(page);
  if (!fs.existsSync(top)) return;
  const sharp = require("sharp");
  for (const dir of [top, ...yearDirs(page).map(y => path.join(top, y))])
  for (const f of fs.readdirSync(dir).filter(f => /\.(jpe?g|png)$/i.test(f))) {
    const src = path.join(dir, f);
    const dst = path.join(dir, f.replace(/\.[^.]+$/, ".webp"));
    await sharp(src, { failOn: "none" }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(dst);
    fs.unlinkSync(src);
    console.log(`WebP にしました：${path.relative(ROOT, dst)}`);
  }
}

// 年ごとのフォルダ（gallery/2024/ など）。あれば「年ごとの表紙＋ギャラリーボタン」にする（2026-12-25）
function yearDirs(page) {
  const dir = galleryDir(page);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => /^\d{4}$/.test(f) && fs.statSync(path.join(dir, f)).isDirectory()).sort().reverse();   // 新しい年が先
}
const EVENT_NAME = { oshima: ["大島クロッシング", "Oshima Crossing"], hukilau: ["Hukilau Challenge", "Hukilau Challenge"], hoaikane: ["Ho'aikane", "Ho'aikane"] };

function yearGalleryHtml(page, lang) {
  const prefix = lang === "en" ? "../../../" : "../../";
  const name = EVENT_NAME[page][lang === "en" ? 1 : 0];
  const cards = [], reels = [];
  for (const year of yearDirs(page)) {
    const files = fs.readdirSync(path.join(galleryDir(page), year)).filter(f => IMAGE.test(f)).sort();
    if (files.length === 0) continue;
    const url = f => esc(prefix + encodeURI(`images/sites/${page.toUpperCase()}/gallery/${year}/${f}`));
    const id = `${page}-${year}`;
    // 表紙は、ファイル名の順でいちばん先の写真（01.webp など）
    // 年 → 表紙 → 「ギャラリー」の順。年ごとに罫線で区切る
    cards.push(`          <li class="year-card"><p class="year-card-year">${year}</p><img src="${url(files[0])}" alt="${esc(`${name} ${year}`)}" loading="lazy">` +
      `<button type="button" class="reel-open" data-reel-open="${id}" data-reel-title="${esc(`${name} ${year}`)}">${lang === "en" ? "Gallery" : "ギャラリー"}</button></li>`);
    reels.push(`        <div class="reel-photos" data-reel="${id}" hidden>${files.map(f => `<img data-src="${url(f)}" alt="">`).join("")}</div>`);
  }
  return `        <ul class="year-gallery">\n${cards.join("\n")}\n        </ul>\n${reels.join("\n")}`;
}

function galleryHtml(page, lang) {
  if (yearDirs(page).length) return yearGalleryHtml(page, lang);
  const dir = galleryDir(page);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => IMAGE.test(f)).sort() : [];
  if (files.length === 0) {
    return `        <p class="gallery-empty">${lang === "en" ? "Photos coming soon." : "写真は準備中です。"}</p>`;
  }
  const prefix = lang === "en" ? "../../../" : "../../";      // html/sites/（英語は html/sites/en/）から見た場所
  const items = files.map(f => {
    const src = prefix + encodeURI(`images/sites/${page.toUpperCase()}/gallery/${f}`);
    return `          <li><a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="" loading="lazy"></a></li>`;
  });
  return `        <ul class="gallery-grid">\n${items.join("\n")}\n        </ul>`;
}

// 会員案内：クラスごとの写真（画面には出さず、「ギャラリー」で開く）
const REELS = ["regular", "comp", "kids"];
const reelDir = name => path.join(ROOT, "images", "sites", "MEMBERSHIP", "gallery", name);

async function reelToWebp() {
  const sharp = require("sharp");
  for (const name of REELS) {
    const dir = reelDir(name);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(f => /\.(jpe?g|png)$/i.test(f))) {
      const src = path.join(dir, f);
      const dst = path.join(dir, f.replace(/\.[^.]+$/, ".webp"));
      await sharp(src, { failOn: "none" }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(dst);
      fs.unlinkSync(src);
      console.log(`WebP にしました：${path.relative(ROOT, dst)}`);
    }
  }
}

function reelHtml(lang) {
  const prefix = lang === "en" ? "../../../" : "../../";
  return REELS.map(name => {
    const dir = reelDir(name);
    // 写真と動画（MP4）をファイル名の順に並べる。動画は音なし・自動再生で流す
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => IMAGE.test(f) || /\.mp4$/i.test(f)).sort() : [];
    const imgs = files.map(f => {
      const src = esc(prefix + encodeURI(`images/sites/MEMBERSHIP/gallery/${name}/${f}`));
      return /\.mp4$/i.test(f) ? `<video data-src="${src}"></video>` : `<img data-src="${src}" alt="">`;
    }).join("");
    return `        <div class="reel-photos" data-reel="${name}" hidden>${imgs}</div>`;
  }).join("\n");
}

async function main() {
  try { await reelToWebp(); } catch (e) { console.log(`WebP にできませんでした（membership）：${e.message}`); }
  for (const lang of ["ja", "en"]) {
    const file = path.join(ROOT, "html", "sites", lang === "en" ? "en" : "", "membership.html");
    if (!fs.existsSync(file)) continue;
    const before = fs.readFileSync(file, "utf-8");
    const after = before.replace(
      /([ \t]*<!-- GALLERY:START membership[^>]*-->\n)[\s\S]*?([ \t]*<!-- GALLERY:END -->)/,
      (m, a, b) => `${a}${reelHtml(lang)}\n${b}`);
    if (after !== before) { fs.writeFileSync(file, after, "utf-8"); console.log(`ギャラリーを更新：${path.relative(ROOT, file)}`); }
  }
  for (const page of PAGES) {
    try { await toWebp(page); } catch (e) { console.log(`WebP にできませんでした（${page}）：${e.message}`); }
    for (const lang of ["ja", "en"]) {
      const file = path.join(ROOT, "html", "sites", lang === "en" ? "en" : "", `${page}.html`);
      if (!fs.existsSync(file)) continue;
      const before = fs.readFileSync(file, "utf-8");
      const after = before.replace(
        /([ \t]*<!-- GALLERY:START[^>]*-->\n)[\s\S]*?([ \t]*<!-- GALLERY:END -->)/,
        (m, a, b) => `${a}${galleryHtml(page, lang)}\n${b}`);
      if (after !== before) {
        fs.writeFileSync(file, after, "utf-8");
        console.log(`ギャラリーを更新：${path.relative(ROOT, file)}`);
      }
    }
  }
}

main();
