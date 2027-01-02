import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import matter from 'gray-matter';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
const md = new MarkdownIt({ html: false, linkify: true }).use(texmath, {
  engine: katex,
  delimiters: 'dollars',
  katexOptions: { throwOnError: false },
});
const out = 'dist';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync('favicon.png', out + '/favicon.png');
fs.cpSync('style.css', out + '/style.css');
fs.cpSync('site.js', out + '/site.js');
// The blog may be recreated under its existing name. Bind the author UI to
// the repository that actually built these pages, while keeping the owner check.
const canonicalBlog = 'haleyjen/haleyjen.github.io';
const buildRepo = process.env.GITHUB_REPOSITORY?.toLowerCase();
const rawRepoId = buildRepo === canonicalBlog ? process.env.GITHUB_REPOSITORY_ID : null;
const blogId = rawRepoId ? Number(rawRepoId) : 1485437846;
if (!Number.isSafeInteger(blogId) || blogId < 1) throw Error('仓库编号无效。');
const authorScript = fs.readFileSync('private.js', 'utf8');
const idDeclaration = 'const BLOG_ID = 1485437846;';
if (!authorScript.includes(idDeclaration)) throw Error('请同时更新 private.js 和 build.mjs');
fs.writeFileSync(out + '/private.js', authorScript.replace(idDeclaration, 'const BLOG_ID = ' + blogId + ';'));
fs.copyFileSync('node_modules/js-yaml/dist/js-yaml.min.js', out + '/yaml.js');
fs.copyFileSync('node_modules/js-yaml/LICENSE', out + '/yaml-license.txt');
fs.copyFileSync('node_modules/markdown-it/dist/markdown-it.min.js', out + '/markdown.js');
fs.copyFileSync('node_modules/markdown-it-texmath/texmath.js', out + '/texmath.js');
fs.appendFileSync(out + '/texmath.js', '\nwindow.texmath = texmath;\n');
for (const [npm, license] of [
  ['markdown-it', 'LICENSE'],
  ['markdown-it-texmath', 'license.txt'],
]) {
  fs.copyFileSync('node_modules/' + npm + '/' + license, out + '/' + npm + '-license.txt');
}
fs.cpSync('node_modules/katex/dist', out + '/katex', { recursive: true });
if (fs.existsSync('images')) fs.cpSync('images', out + '/images', { recursive: true });
fs.writeFileSync(out + '/.nojekyll', '');
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
// Extract visible text from parsed Markdown inline tokens, not raw markup.
const inlineText = (tokens) =>
  (tokens || [])
    .map((t) => {
      if (t.type === 'softbreak' || t.type === 'hardbreak') return ' ';
      if (t.type === 'image') return inlineText(t.children) || t.content;
      if (t.type === 'text' || t.type === 'code_inline' || t.type.startsWith('math_inline')) return t.content;
      return t.children ? inlineText(t.children) : '';
    })
    .join('');
const cleanHeading = (s) =>
  inlineText(md.parseInline(String(s ?? ''), {})[0]?.children)
    .replace(/^\s*(?:\*{2,3}|_{2,3})\s*/, '')
    .replace(/\s*(?:\*{2,3}|_{2,3})\s*$/, '')
    .trim();
// Preview and search use rendered inline text; Markdown markers never leak from valid markup.
const plainFromTokens = (tokens) =>
  tokens
    .map((t) =>
      t.type === 'inline'
        ? inlineText(t.children)
        : t.type === 'fence' || t.type === 'code_block'
          ? t.content
          : '',
    )
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
// Preserve original publication times even when importing the entire archive
// in a single commit. New articles still follow the project's Git history.
const archivedPublication = new Map(
  Object.entries({
    '教培已死.md': 1797996455,
    '努力的意义与欲望的本质.md': 1796834438,
    '少关注所谓自媒体播主.md': 1796834438,
    '幸福的本质是接受.md': 1796834438,
    'Latex基础语法.md': 1796605620,
    '初中数学教材目录.md': 1796568032,
    'vscode技巧.md': 1796550827,
    'github使用.md': 1796548474,
    '11个重要观点.md': 1796545045,
    '不要过度追求严谨.md': 1796545045,
    '高效休息的方法.md': 1796545045,
    '孤独.md': 1796545045,
    '减少娱乐，获得真正的自由.md': 1796545045,
    '努力的意义.md': 1796545045,
    '少即是多.md': 1796545045,
    '关于幸福与自由的个人实践经验.md': 1796545045,
    '选择越少越幸福.md': 1796545045,
    'AI取代人类是应该的吗？.md': 1796537074,
  }),
);
const gitArgs = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
let fullHistory = false;
try {
  fullHistory = execFileSync('git', ['rev-parse', '--is-shallow-repository'], gitArgs).trim() === 'false';
} catch {}
if (!fullHistory)
  console.warn('No complete Git history: using archived publication times and explicit dates.');
const chinaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const dayOf = (timestamp) => {
  const parts = Object.fromEntries(
    chinaDate.formatToParts(new Date(timestamp * 1000)).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const added = (file) => {
  if (!fullHistory) return null;
  try {
    const commits = execFileSync(
      'git',
      ['log', '--follow', '--diff-filter=A', '--format=%ct', '--', 'posts/' + file],
      gitArgs,
    )
      .trim()
      .split(/\r?\n/)
      .filter((x) => /^\d+$/.test(x));
    return commits.length ? Number(commits.at(-1)) : null;
  } catch {
    return null;
  }
};
const publication = (file, data) => {
  const timestamp = archivedPublication.get(file) ?? added(file);
  if (timestamp !== null) return { date: dayOf(timestamp), publishedAt: timestamp };
  const raw = data.date ?? file.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const parsed = raw == null ? NaN : Date.parse(raw);
  return Number.isFinite(parsed)
    ? { date: new Date(parsed).toISOString().slice(0, 10), publishedAt: Math.floor(parsed / 1000) }
    : { date: '', publishedAt: -Infinity };
};
// For essays, take the opening prose and stop on a complete sentence
// when possible. Retain the original fallback for tables and reference lists.
function excerpt(tokens, plain) {
  const lead = tokens
    .filter((t, i) => t.type === 'inline' && tokens[i - 1]?.type === 'paragraph_open' && t.level <= 3)
    .map((t) => inlineText(t.children).trim())
    .filter(Boolean);
  if (!lead.length || lead[0].length < 26) return plain;
  const intro = lead.slice(0, 3).join(' ').replace(/\s+/g, ' ');
  const endings = [...intro.matchAll(/[。？！][”’」』）]?/gu)].map((m) => m.index + m[0].length);
  const cut = endings.filter((end) => end >= 65 && end <= 127).at(-1);
  return cut ? intro.slice(0, cut) : intro;
}
const posts = (fs.existsSync('posts') ? fs.readdirSync('posts') : [])
  .filter((x) => x.endsWith('.md'))
  .map((file) => {
    const source = fs
      .readFileSync('posts/' + file, 'utf8')
      .replace(/^\uFEFF/, '')
      .replace(/^(?:[ \t]*\r?\n)+(?=---[ \t]*\r?\n)/, '');
    if (/^---[^\r\n]*[^\s-]/.test(source)) throw new Error('文章头部仅支持标准 YAML 分隔行');
    const { data, content } = matter(source, {
      engines: {
        javascript: () => {
          throw new Error('仅支持 YAML');
        },
      },
    });
    // Do not render or index drafts. Raw Markdown in a public repository
    // remains public, so private writing belongs in the separate GitHub repository.
    if (
      ['hidden', 'private', 'draft'].some((k) => Object.hasOwn(data, k) && data[k] !== false) ||
      (Object.hasOwn(data, 'visibility') && data.visibility !== 'public')
    )
      return null;
    let title = data.title || content.match(/^# (.+)$/m)?.[1] || file.slice(0, -3);
    title = cleanHeading(title);
    let { date, publishedAt } = publication(file, data);
    let tokens = md.parse(content.replace(/^# .+\r?\n/, ''), {});
    let toc = [];
    for (let i = 0; i < tokens.length; i++) {
      let t = tokens[i];
      if (t.type === 'heading_open') {
        let label = cleanHeading(tokens[i + 1].content);
        let id = 'section-' + (toc.length + 1);
        t.attrSet('id', id);
        toc.push({ id, label, level: Number(t.tag[1]) });
      }
    }
    let plain = plainFromTokens(tokens);
    let summary = String(data.description ?? '').trim()
      ? plainFromTokens(md.parse(String(data.description), {}))
      : excerpt(tokens, plain);
    return {
      title,
      date,
      publishedAt,
      toc,
      plain,
      summary: Array.from(summary).slice(0, 220).join(''),
      html: md.renderer.render(tokens, md.options, {}),
      url: encodeURIComponent(file.slice(0, -3)) + '.html',
      filename: file.slice(0, -3) + '.html',
    };
  })
  .filter(Boolean)
  .sort((a, b) => b.publishedAt - a.publishedAt || a.title.localeCompare(b.title, 'zh'));
fs.writeFileSync(
  out + '/theme.js',
  `try{const t=localStorage.getItem('blog-theme');if(['light','dark','warm'].includes(t))document.documentElement.dataset.theme=t}catch{}`,
);
const icons = {
  guide: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  toc: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m3-11h6m-6 4h6"/>',
  theme: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  author: '<circle cx="12" cy="7.8" r="4.1"/><path d="M4.5 20.5a7.5 6.1 0 0 1 15 0"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
};
const icon = (name) =>
  `<svg class="i-${name}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const authorButton =
  '<a class="author" id="account" hidden href="index.html#login" aria-label="作者登录">' +
  icon('author') +
  '</a>';
const readerTools = (hasToc) =>
  `<button id="toggle" title="文章目录" aria-label="文章目录" aria-controls="toc" aria-expanded="false"${hasToc ? '' : ' hidden'}>${icon('toc')}</button>`;
const shell = (
  title,
  body,
  reading = false,
  hasToc = false,
  home = false,
) => `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><link rel="icon" type="image/png" href="favicon.png">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.github.com; img-src 'self' https: data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<script src="theme.js?v=71"></script>
<link rel="stylesheet" href="style.css?v=71"><link rel="stylesheet" href="katex/katex.min.css">
<script defer src="site.js?v=71"></script>${home ? '<script defer src="private.js?v=71"></script>' : ''}</head><body class="${reading ? 'reading-page' : ''}">
<header><div class="top">
<a class="brand" href="index.html">Haley’s <em>Thinking<svg viewBox="0 0 102 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 8.3C23 3 58 -1 94 2.6Q102 3.4 99 4.6C61 2.7 31 5.3 2 9Q-1 9 1 8.3Z"/></svg></em></a>
<nav class="tools" aria-label="阅读工具">
<a href="guide.html" title="阅读说明" aria-label="阅读说明">${icon('guide')}</a>
<button id="theme" aria-label="切换阅读颜色" title="切换阅读颜色">${icon('theme')}</button>
<button id="search" aria-label="搜索文章" title="搜索文章（⌘ / Ctrl + K）">${icon('search')}</button>
${reading || home ? readerTools(hasToc) : ''}${authorButton}</nav>
</div></header>
${body}
<dialog id="dialog" aria-label="搜索文章"><div class="searchbar">${icon('search')}<input id="query" type="search" placeholder="搜索标题或正文…" autocomplete="off" spellcheck="false" aria-controls="results" aria-label="搜索文章"><button type="button" id="clearQuery" hidden>清空</button><button id="close" aria-label="关闭搜索">${icon('x')}</button></div>
<div class="search-hint"><span id="searchCount" role="status"></span><span class="keys">↑ ↓ 选择　回车打开　Esc 关闭</span></div><div id="results" role="group" aria-label="搜索结果"></div></dialog></body></html>`;
const meta = (p) =>
  p.date
    ? `<div class="meta"><time datetime="${esc(p.date)}">${esc(p.date.replace(/^(\d+)-(\d+)-(\d+)$/, '$1年$2月$3日'))}</time></div>`
    : '';
fs.writeFileSync(
  out + '/index.html',
  shell(
    "Haley's Thinking",
    `<main class="feed">${posts.map((p) => `<a class="post" data-sort="${Number.isFinite(p.publishedAt) ? p.publishedAt : 0}" href="${esc(p.url)}"><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p>${meta(p)}</a>`).join('') || '<p>暂无文章</p>'}</main>`,
    false,
    false,
    true,
  ),
);
for (const p of posts)
  fs.writeFileSync(
    path.join(out, p.filename),
    shell(
      p.title + " | Haley's Thinking",
      `<main class="reading"><aside id="toc" hidden><div class="toc-title">目录</div>${p.toc.map((t) => `<a style="--indent:${Math.max(0, t.level - 2) * 12}px" href="#${t.id}" title="${esc(t.label)}">${esc(t.label)}</a>`).join('')}</aside><article><h1>${esc(p.title)}</h1><div class="prose">${p.html}</div>${meta(p)}</article></main>`,
      true,
      p.toc.length > 0,
    ),
  );
fs.writeFileSync(
  out + '/search.json',
  JSON.stringify(posts.map(({ title, plain, url, summary }) => ({ title, plain, url, summary }))),
);

fs.writeFileSync(
  out + '/guide.html',
  shell(
    '阅读说明 | Haley’s Thinking',
    `<main class="reading"><article><div class="prose">${md.render('# 阅读说明\n\n欢迎来到 Haley’s Thinking。\n\n## 浏览文章\n\n首页按文章首次提交时间从新到旧排列，修改旧文章不会改变原发布日期或排序。点击标题即可阅读全文。从首页点进文章后，点击网站名称回到原来的列表位置。\n\n## 搜索\n\n点击顶部放大镜，输入关键词搜索全站文章标题和正文。Mac 可按 Command + K，Windows 可按 Ctrl + K 打开搜索，用方向键选择、回车打开，按 Esc 关闭。搜索优先显示标题匹配的文章。只在正文中匹配时，会尽量定位到相关段落。\n\n## 文章目录\n\n阅读时点击顶部目录按钮，可展开或隐藏章节目录。点击章节即可跳转，窄屏设备上目录会自动关闭。电脑上会记住目录的开合状态。\n\n## 选取文字\n\n选中文字后，可直接复制，也可以点「引用」一并复制文章标题。\n\n## 阅读颜色\n\n点击顶部颜色按钮，在自然白、柔和灰白和夜间模式之间切换。浏览器会记住你的选择。')}</div></article></main>`,
  ),
);

// Only the self-contained editor belongs on the public site.
fs.mkdirSync(out + '/suiji', { recursive: true });
fs.copyFileSync('suiji/index.html', out + '/suiji/index.html');

// 映译下载页和 Chrome 安装包。
fs.mkdirSync(out + '/yingyi', { recursive: true });
for (const file of ['index.html', 'YingYi.zip']) {
  fs.copyFileSync('yingyi/' + file, out + '/yingyi/' + file);
}

// Standalone, session-only file renamer. Publish only the public HTML.
fs.mkdirSync(out + '/yiming', { recursive: true });
fs.copyFileSync('yiming/index.html', out + '/yiming/index.html');
