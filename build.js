// build.js —— 将《小说.txt》解析为章节页面与「旅途」章节目录
// 用法：在项目根目录运行  node build.js
// 说明：按「旅途 第N章:标题 / 旅途 序章:标题」切分章节；
//       正文段落以空行分隔，段首全角空格缩进会被移除（由 CSS 的 text-indent 处理）。
const fs = require('fs');
const path = require('path');

const SRC = '小说.txt';
const STORIES_DIR = 'stories';

const txt = fs.readFileSync(SRC, 'utf8').replace(/^\uFEFF/, '');
const lines = txt.split(/\r?\n/);
const chapterRe = /^旅途\s+(序章|第(\d+)章)[:：](.+)$/;

const chapters = [];
let cur = null;
let curLines = [];

function flush() {
    if (cur) {
        cur.paragraphs = parseParagraphs(curLines);
        chapters.push(cur);
    }
    cur = null;
    curLines = [];
}

for (const line of lines) {
    const m = line.match(chapterRe);
    if (m) {
        flush();
        cur = {
            type: m[1],                            // "序章" 或 "第N章"
            num: m[2] ? parseInt(m[2], 10) : null, // 章节数字（序章为 null）
            title: normalize(m[3])
        };
    } else {
        curLines.push(line);
    }
}
flush();

// 移除卷末标记行（如「（旅途卷，完）」）
const lastCh = chapters[chapters.length - 1];
if (lastCh && lastCh.paragraphs.length) {
    const last = lastCh.paragraphs[lastCh.paragraphs.length - 1];
    if (/^\(.+卷.+完\)$/.test(last)) lastCh.paragraphs.pop();
}

function normalize(s) {
    // 统一姓名分隔符（原文用了 • 与 · 混用，网站统一为 ·）
    return s.trim().replace(/•/g, '·');
}

function parseParagraphs(ls) {
    // 以空行分块；块内多行（无空行的换行）直接拼接
    const blocks = ls.join('\n').split(/\n\s*\n/);
    const out = [];
    for (const b of blocks) {
        const content = b
            .split(/\r?\n/)
            .map(l => l.replace(/^\u3000+/g, '').trim())
            .filter(l => l !== '')
            .join('')
            .replace(/•/g, '·');
        if (content !== '') out.push(content);
    }
    return out;
}

// 中文数字（1~99）
const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function cn(n) {
    if (n < 10) return DIGITS[n];
    if (n < 20) return '十' + (n % 10 === 0 ? '' : DIGITS[n % 10]);
    return DIGITS[Math.floor(n / 10)] + '十' + (n % 10 === 0 ? '' : DIGITS[n % 10]);
}

function getFile(ch) {
    if (ch.type === '序章') {
        return /2/.test(ch.title) ? 'chapter-00b.html' : 'chapter-00.html';
    }
    return 'chapter-' + String(ch.num).padStart(2, '0') + '.html';
}

function getLabel(ch) {
    if (ch.type === '序章') return '序章';
    return '第' + cn(ch.num) + '章';
}

function getEnLabel(ch) {
    return ch.type === '序章' ? 'PROLOGUE' : 'CHAPTER ' + String(ch.num).padStart(2, '0');
}

function getIndexNo(ch) {
    if (ch.type === '序章') return /2/.test(ch.title) ? '00B' : '00';
    return String(ch.num).padStart(2, '0');
}

function getChars(ch) {
    return ch.paragraphs.join('').replace(/\s/g, '').length;
}

function getMinutes(ch) {
    return Math.max(1, Math.round(getChars(ch) / 400));
}

function excerpt(ch, max) {
    const p = (ch.paragraphs[0] || '').trim();
    if (!p) return '';
    const n = max || 46;
    return p.length > n ? p.slice(0, n) + '…' : p;
}

function escapeHtml(s) {
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function num(n) {
    return Number(n).toLocaleString('en-US');
}

/* ---------- shared fragments ---------- */

function header() {
    return `    <header class="site-header" data-header>
        <div class="wrap header__inner">
            <a class="brand" href="../index.html">
                <span class="brand__mark" aria-hidden="true">昼</span>
                <span class="brand__text">昼雨暗夜<em>DAYRAIN ARCHIVE</em></span>
            </a>
            <nav class="nav" id="site-nav" data-nav aria-label="主导航">
                <a class="nav__link" href="../world/index.html">设定</a>
                <a class="nav__link" href="../characters/index.html">角色</a>
                <a class="nav__link is-active" href="../novel.html" aria-current="page">小说</a>
                <a class="nav__link" href="../maowu.html">毛五</a>
                <a class="nav__link" href="../works.html">稿件及周边</a>
                <a class="nav__link" href="../guestbook.html">留言板</a>
                <a class="nav__link" href="../links.html">友链</a>
                <a class="nav__link" href="../about.html">关于</a>
                <a class="nav__cta" href="../index.html#explore" data-search>搜索</a>
            </nav>
            <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="打开菜单">
                <span></span>
            </button>
        </div>
    </header>`;
}

function footer() {
    return `    <footer class="site-footer">
        <div class="wrap">
            <div class="footer__grid">
                <div class="footer__brand">
                    <a class="brand" href="../index.html">
                        <span class="brand__mark" aria-hidden="true">昼</span>
                        <span class="brand__text">昼雨暗夜<em>DAYRAIN ARCHIVE</em></span>
                    </a>
                    <p class="footer__quote">一个关于命运与循环的故事。人类与兽人共存的世界里，雨从未停过。</p>
                    <p class="footer__social" aria-label="社交链接">
                        <a href="https://wpa.qq.com/msgrd?v=3&amp;uin=3592378399&amp;site=qq&amp;menu=yes" target="_blank" rel="noopener">QQ 3592378399</a>
                        <span>微信 zjq18763527961</span>
                        <a href="https://space.bilibili.com/39091683162" target="_blank" rel="noopener">Bilibili</a>
                        <a href="https://www.douyin.com/search/97015833820" target="_blank" rel="noopener">抖音</a>
                    </p>
                </div>

                <div class="footer__col">
                    <p class="footer__label">设定 / Setting</p>
                    <a href="../world/index.html">设定总览</a>
                    <a href="../world/lore.html">世界设定</a>
                    <a href="../world/lore.html#planes">位面档案</a>
                    <a href="../characters/index.html">角色</a>
                </div>

                <div class="footer__col">
                    <p class="footer__label">小说 / Novel</p>
                    <a href="../novel.html">小说总览</a>
                    <a href="index.html">故事</a>
                    <a href="chapter-00.html">序章</a>
                    <a href="index.html">章节目录</a>
                </div>

                <div class="footer__col">
                    <p class="footer__label">分区 / Sections</p>
                    <a href="../works.html">稿件及周边</a>
                    <a href="../maowu.html">毛五</a>
                    <a href="../guestbook.html">留言板</a>
                    <a href="../links.html">友情链接</a>
                </div>

                <div class="footer__col">
                    <p class="footer__label">连接 / Elsewhere</p>
                    <a href="https://github.com/huimo-wuling" target="_blank" rel="noopener">GitHub ↗</a>
                    <a href="../about.html">关于与授权</a>
                </div>
            </div>

            <div class="footer__bottom">
                <span>© 2026 昼雨暗夜 · Worldbuilding Project</span>
                <a class="to-top" href="#top">回到顶部</a>
            </div>
        </div>
    </footer>`;
}

/* ---------- chapter page ---------- */

function navCard(ch, dir) {
    if (!ch) {
        return `        <span class="chapter-nav__item chapter-nav__item--${dir} chapter-nav__item--empty">
            <span class="chapter-nav__label">${dir === 'prev' ? '← 上一章' : '下一章 →'}</span>
            <span class="chapter-nav__title">${dir === 'prev' ? '已经是开篇' : '已经是终章'}</span>
        </span>`;
    }

    const arrow = dir === 'prev' ? '←' : '→';
    const label = dir === 'prev' ? '上一章' : '下一章';
    const attr = dir === 'prev' ? 'data-chapter-prev' : 'data-chapter-next';

    return `        <a class="chapter-nav__item chapter-nav__item--${dir}" href="${getFile(ch)}" ${attr}>
            <span class="chapter-nav__label">${arrow} ${label} · ${getLabel(ch)}</span>
            <span class="chapter-nav__title">${escapeHtml(ch.title)}</span>
        </a>`;
}

function chapterHtml(ch, prev, next, totalChars) {
    const label = getLabel(ch);
    const en = getEnLabel(ch);
    const chars = getChars(ch);
    const minutes = getMinutes(ch);
    const paras = ch.paragraphs.map(p => `                <p>${escapeHtml(p)}</p>`).join('\n');

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${label}：${escapeHtml(ch.title)} | 昼雨暗夜</title>
    <meta name="description" content="${escapeHtml(excerpt(ch, 70))}">
    <link rel="canonical" href="https://huimo-wuling.space/stories/${getFile(ch)}">
    <meta name="theme-color" content="#080b0f">
    <link rel="icon" href="../favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="../css/style.css">
    <script>document.documentElement.classList.add('js');</script>
</head>
<body id="top" data-page="chapter">
    <a class="skip-link" href="#main">跳至正文</a>
    <div class="reading-progress" data-progress aria-hidden="true"></div>

${header()}

    <main id="main">
        <header class="chapter-head">
            <div class="chapter-head__inner">
                <nav class="breadcrumb" aria-label="面包屑">
                    <a href="../index.html">昼雨暗夜</a>
                    <span aria-hidden="true">/</span>
                    <a href="../novel.html">小说</a>
                    <span aria-hidden="true">/</span>
                    <a href="index.html">故事</a>
                    <span aria-hidden="true">/</span>
                    <em>${label}</em>
                </nav>
                <p class="chapter-head__label">${label} · ${en}</p>
                <h1 class="chapter-head__title">${escapeHtml(ch.title)}</h1>
                <div class="chapter-head__meta">
                    <span>${num(chars)} 字</span>
                    <span>约 ${minutes} 分钟</span>
                    <span>旅途卷</span>
                </div>
            </div>
        </header>

        <article class="chapter-content">
${paras}
        </article>

        <nav class="chapter-nav" aria-label="章节翻页">
${navCard(prev, 'prev')}
${navCard(next, 'next')}
        </nav>

        <div class="chapter-back">
            <a class="btn" href="index.html">← 返回章节目录</a>
        </div>
    </main>

${footer()}

    <script src="../js/rain.js"></script>
    <script src="../js/chapters.js"></script>
    <script src="../js/site.js"></script>
</body>
</html>
`;
}

/* ---------- stories index ---------- */

function chapterCard(ch) {
    return `                <a class="chapter-card" href="${getFile(ch)}">
                    <span class="chapter-card__no">${getIndexNo(ch)}</span>
                    <span class="chapter-card__body">
                        <span class="chapter-card__title">${escapeHtml(ch.title)}</span>
                        <span class="chapter-card__excerpt">${escapeHtml(excerpt(ch, 40))}</span>
                    </span>
                    <span class="chapter-card__arrow" aria-hidden="true">→</span>
                </a>`;
}

const prologues = chapters.filter(ch => ch.type === '序章');
const mainChapters = chapters.filter(ch => ch.type !== '序章');
const totalChars = chapters.reduce((sum, ch) => sum + getChars(ch), 0);

const prologueCards = prologues.map(chapterCard).join('\n');
const mainCards = mainChapters.map(chapterCard).join('\n');

const indexHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>旅途 | 昼雨暗夜</title>
    <meta name="description" content="《旅途》章节目录：序章与第一至第二十九章，全篇已完结。">
    <link rel="canonical" href="https://huimo-wuling.space/stories/">
    <meta name="theme-color" content="#080b0f">
    <link rel="icon" href="../favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="../css/style.css">
    <script>document.documentElement.classList.add('js');</script>
</head>
<body id="top" data-page="stories">
    <a class="skip-link" href="#main">跳至正文</a>

${header()}

    <main id="main">
        <section class="page-hero">
            <div class="page-hero__inner">
                <nav class="breadcrumb" aria-label="面包屑">
                    <a href="../index.html">昼雨暗夜</a>
                    <span aria-hidden="true">/</span>
                    <a href="../novel.html">小说</a>
                    <span aria-hidden="true">/</span>
                    <em>故事</em>
                </nav>
                <p class="page-hero__kicker">Main Story · Novel 01</p>
                <h1 class="page-hero__title">旅途</h1>
                <div class="page-hero__sub">
                    <span class="page-hero__en">THE JOURNEY</span>
                    <span class="rail" aria-hidden="true"></span>
                </div>
                <p class="page-hero__lede">灰漠的追寻真相之路。从序章的废墟出发，穿过二十九章的风雪与裂隙，抵达那封璀璨的来信。</p>
                <div class="page-hero__meta">
                    <span>${chapters.length} 章</span>
                    <span>已完结</span>
                    <span>约 ${num(Math.round(totalChars / 10000))} 万字</span>
                </div>
            </div>
        </section>

        <nav class="subnav" aria-label="小说导航">
            <div class="wrap subnav__inner">
                <a href="../novel.html">小说</a>
                <a class="is-active" href="index.html" aria-current="page">故事</a>
            </div>
        </nav>

        <section class="section section--tight">
            <div class="wrap">
                <div class="station reveal">
                    <div class="station__title-row">
                        <span class="station__no">00</span>
                        <h2 class="station__cn">阅读指南</h2>
                    </div>
                    <div class="station__meta">
                        <span class="station__bar" aria-hidden="true"></span>
                        <span class="station__en">READING GUIDE</span>
                        <span class="station__line" aria-hidden="true"></span>
                        <span class="station__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                    </div>
                </div>

                <div class="guide">
                    <div class="guide__item reveal" data-delay="1">
                        <p class="guide__no">01</p>
                        <h3 class="guide__title">从序章开始</h3>
                        <p class="guide__text">序章分为两节，交代战争、兽人与灰漠的来处。建议按顺序进入。</p>
                    </div>
                    <div class="guide__item reveal" data-delay="2">
                        <p class="guide__no">02</p>
                        <h3 class="guide__title">按章阅读</h3>
                        <p class="guide__text">每章末尾都有上一章 / 下一章；在键盘上按 ← → 也可以翻章。</p>
                    </div>
                    <div class="guide__item reveal" data-delay="3">
                        <p class="guide__no">03</p>
                        <h3 class="guide__title">读完再看设定</h3>
                        <p class="guide__text">世界观与角色档案包含后期剧透，建议读完正文后再翻阅。</p>
                    </div>
                </div>
            </div>
        </section>

        <section class="section">
            <div class="wrap">
                <div class="station reveal">
                    <div class="station__title-row">
                        <span class="station__no">01</span>
                        <h2 class="station__cn">章节目录</h2>
                    </div>
                    <div class="station__meta">
                        <span class="station__bar" aria-hidden="true"></span>
                        <span class="station__en">CONTENTS</span>
                        <span class="station__line" aria-hidden="true"></span>
                        <span class="station__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                    </div>
                    <p class="station__note">旅途卷 · 全 ${chapters.length} 章 · 已完结</p>
                </div>

                <div class="chapter-group reveal">
                    <div class="chapter-group__head">
                        <span class="chapter-group__cn">序章</span>
                        <span class="chapter-group__en">PROLOGUE</span>
                        <span class="chapter-group__count">${String(prologues.length).padStart(2, '0')}</span>
                    </div>
                    <div class="chapter-grid">
${prologueCards}
                    </div>
                </div>

                <div class="chapter-group reveal">
                    <div class="chapter-group__head">
                        <span class="chapter-group__cn">正篇</span>
                        <span class="chapter-group__en">MAIN STORY</span>
                        <span class="chapter-group__count">${String(mainChapters.length).padStart(2, '0')}</span>
                    </div>
                    <div class="chapter-grid">
${mainCards}
                    </div>
                </div>
            </div>
        </section>
    </main>

${footer()}

    <script src="../js/rain.js"></script>
    <script src="../js/chapters.js"></script>
    <script src="../js/site.js"></script>
</body>
</html>
`;

/* ---------- write ---------- */

const files = chapters.map(getFile);
const searchEntries = chapters.map(ch => [getLabel(ch) + ' · ' + ch.title, 'stories/' + getFile(ch)]);
fs.writeFileSync('js/chapters.js', '// 由 build.js 生成\nwindow.dayrainChapters = ' + JSON.stringify(searchEntries, null, 2) + ';\n');
for (let i = 0; i < chapters.length; i++) {
    const prev = i > 0 ? chapters[i - 1] : null;
    const next = i < chapters.length - 1 ? chapters[i + 1] : null;
    fs.writeFileSync(path.join(STORIES_DIR, files[i]), chapterHtml(chapters[i], prev, next, totalChars), 'utf8');
}

fs.writeFileSync(path.join(STORIES_DIR, 'index.html'), indexHtml, 'utf8');

console.log('章节总数：', chapters.length);
console.log('总字数：', totalChars);
console.log('生成文件：', files.join(', '));
console.log('已生成：', path.join(STORIES_DIR, 'index.html'));
