'use strict';
(() => {
  const feed = document.querySelector('.feed'),
    account = $('account');
  if (!feed) return;
  const posts = [...feed.querySelectorAll('a.post')],
    publicNodes = [...feed.childNodes];
  const BLOG_ID = 1485437846;
  const OWNER = 365438169,
    handle = 'haleyjen';
  const maxFile = 1024 * 1024;
  const utf8 = new TextEncoder();
  const isPost = (path) =>
    /^(?:posts\/)?[^.\/\\\x00-\x1f][^\/\\\x00-\x1f]*\.md$/i.test(path) &&
    !/^(?:README|LICENSE|CONTRIBUTING|CHANGELOG|SECURITY|CODE_OF_CONDUCT)\.md$/i.test(path);
  const message = (msg, code = 0) => Object.assign(new Error(msg), { code });
  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const icon = () => $('lockmark').content.cloneNode(true);
  const dateText = (day) => day.replace(/^(\d+)-(\d+)-(\d+)$/, '$1年$2月$3日');
  function dayOf(t) {
    const dt = new Date(t + 8 * 3600 * 1000);
    return Number.isFinite(dt.valueOf()) ? dt.toISOString().slice(0, 10) : '';
  }
  function bytes64(bytes) {
    let all = '';
    for (let i = 0; i < bytes.length; i += 16384) all += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return btoa(all);
  }
  function bytesOf(str) {
    return Uint8Array.from(atob(str), (v) => v.charCodeAt(0));
  }
  const keyName = 'ht-vault-v1';
  function saved() {
    try {
      return localStorage.getItem(keyName);
    } catch {
      return null;
    }
  }
  function forget() {
    localStorage.removeItem(keyName);
  }
  // The password and the derived key are never persisted. Each save has a new salt and IV.
  async function derive(password, salt) {
    const key = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
      key,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  }
  async function protect(details, password) {
    const iv = crypto.getRandomValues(new Uint8Array(12)),
      salt = crypto.getRandomValues(new Uint8Array(16));
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      await derive(password, salt),
      utf8.encode(JSON.stringify(details)),
    );
    return JSON.stringify([bytes64(salt), bytes64(iv), bytes64(new Uint8Array(encrypted))]);
  }
  async function unlock(password) {
    try {
      const [salt, iv, data] = JSON.parse(saved()).map(bytesOf);
      const clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await derive(password, salt), data);
      return JSON.parse(new TextDecoder().decode(clear));
    } catch {
      throw message('本机解锁密码不正确，或保存的凭证已损坏。可以重新配置。');
    }
  }
  // Never derive the API host from content, user input, or a URL returned by GitHub.
  // A successful unlock checks the account and pins the private repository's numeric ID.
  function createClient({ repo, token }) {
    if (location.origin !== 'https://haleyjen.github.io' || self !== top)
      throw message('请在 haleyjen.github.io 的正式首页操作。');
    if (
      repo &&
      (!/^[\w.-]{1,100}$/.test(repo) || ['.', '..', 'haleyjen.github.io'].includes(repo.toLowerCase()))
    )
      throw message('请填写独立私有仓库的名称，不能使用公开博客仓库。');
    if (!/^github_pat_[A-Za-z0-9_-]{20,}$/.test(token))
      throw message('请输入 GitHub 精细授权令牌，不能使用账号密码或经典令牌。');
    const base = '/repos/' + handle + '/' + encodeURIComponent(repo);
    let pinnedId, branch;
    const controller = new AbortController();
    async function api(path, method = 'GET', body, raw = false) {
      const request = new AbortController();
      const cancel = () => request.abort();
      if (controller.signal.aborted) throw message('已退出。');
      const timer = setTimeout(cancel, 25000);
      controller.signal.addEventListener('abort', cancel, { once: true });
      try {
        const res = await fetch('https://api.github.com' + path, {
          method,
          mode: 'cors',
          credentials: 'omit',
          redirect: 'error',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
          signal: request.signal,
          headers: {
            Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
            Authorization: 'Bearer ' + token,
            ...(body ? { 'Content-Type': 'application/json' } : {}),
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
        });
        if (!res.ok) {
          const status = res.status;
          if (status === 401) throw message('凭证无效、已过期或已撤销，请重新配置。', 401);
          if (status === 429 || res.headers.get('x-ratelimit-remaining') === '0')
            throw message('GitHub 暂时限制了访问频率，请稍后再同步。', 429);
          if (status === 403)
            throw message(
              method === 'GET'
                ? '无法读取私库，请检查令牌的 Contents 权限。'
                : '没有写入权限。请只给此私库的 Contents 开启 Read and write，并确认默认分支允许直接提交。',
              403,
            );
          if (status === 404) throw message('找不到仓库或文件。请检查私库名与授权范围，或重新同步。', 404);
          if (status === 409 || status === 422)
            throw message('文件已变动、文件名重复或分支禁止直接提交。请同步后再试，未强制覆盖。', status);
          throw message('GitHub 暂时无法处理请求，请稍后再试。', status);
        }
        return raw ? await res.text() : await res.json();
      } catch (e) {
        if (typeof e.code === 'number' && e instanceof Error && e.name === 'Error') throw e;
        throw message(
          method === 'GET'
            ? '连接 GitHub 失败，请检查网络后重试。'
            : '无法确认 GitHub 是否已提交。请先同步再重试。',
        );
      } finally {
        clearTimeout(timer);
        controller.signal.removeEventListener('abort', cancel);
      }
    }
    async function verify() {
      let info;
      try {
        info = await api(base);
      } catch (e) {
        if (e.code === 404) throw message(e.message, 401);
        throw e;
      }
      if (
        !info.private ||
        info.owner?.id !== OWNER ||
        info.full_name?.toLowerCase() !== (handle + '/' + repo).toLowerCase() ||
        !Number.isSafeInteger(info.id) ||
        (pinnedId && info.id !== pinnedId)
      )
        throw message('只允许访问作者本人的独立私有仓库。请检查仓库可见性。', 401);
      if (branch && branch !== info.default_branch) throw message('默认分支发生变化，请重新登录。', 401);
      pinnedId = info.id;
      branch = info.default_branch;
      return info;
    }
    async function list() {
      if (!repo) return [];
      const info = await verify();
      let data;
      try {
        data = await api(base + '/git/trees/' + encodeURIComponent(branch) + '?recursive=1');
      } catch (e) {
        if ((e.code === 409 || e.code === 404) && !info.size) return [];
        throw e;
      }
      if (data.truncated || !Array.isArray(data.tree)) throw message('私库目录不完整，未使用这次结果。');
      return data.tree.filter((f) => f.type === 'blob' && /^100(644|755)$/.test(f.mode) && isPost(f.path));
    }
    // Only update an existing public post. Never create or delete a public path via this method.
    const blog = '/repos/haleyjen/haleyjen.github.io';
    async function blogFile(name) {
      if (!posts.some((a) => publicFile(a) === name) || !isPost(name) || name.includes('/'))
        throw message('未找到对应的公开文章。');
      const info = await api(blog);
      if (
        info.id !== BLOG_ID ||
        info.private !== false ||
        info.owner?.id !== OWNER ||
        info.default_branch !== 'main'
      )
        throw message('公开仓库信息已变动，操作已停止。');
      return blog + '/contents/posts/' + encodeURIComponent(name);
    }
    async function publicSource(name) {
      const file = await api((await blogFile(name)) + '?ref=main');
      if (
        file.type !== 'file' ||
        file.path !== 'posts/' + name ||
        !file.content ||
        file.encoding !== 'base64' ||
        file.size > maxFile ||
        !/^[0-9a-f]{40,64}$/.test(file.sha)
      )
        throw message('无法读取这篇文章的原始 Markdown 文件。');
      return { sha: file.sha, raw: new TextDecoder('utf-8', { fatal: true }).decode(bytesOf(file.content)) };
    }
    async function savePublic(name, sha, raw) {
      if (!/^[0-9a-f]{40,64}$/.test(sha) || !raw.trim() || utf8.encode(raw).length > maxFile)
        throw message('请确认原稿版本和正文。');
      try {
        const target = await blogFile(name);
        const result = await api(target, 'PUT', {
          message: '更新公开文章',
          branch: 'main',
          sha,
          content: bytes64(utf8.encode(raw)),
        });
        return result.content?.sha;
      } catch (e) {
        if ([403, 404].includes(e.code))
          throw message(
            '无法更新公开原稿。请检查令牌是否对 haleyjen.github.io 开启 Contents 读写，以及 main 分支能否直接提交。',
          );
        throw e;
      }
    }
    // Both ends are restricted to the logged-in owner's Markdown repositories.
    async function moveEndpoint(side) {
      if (!repo || !isPost(side.path)) throw message('请先连接个人文章私库。');
      if (side.public) {
        if (!/^posts\/[^/]+\.md$/.test(side.path)) throw message('公开文件必须放在 posts 下。');
        const info = await api(blog);
        if (
          info.id !== BLOG_ID ||
          info.private !== false ||
          info.owner?.id !== OWNER ||
          info.default_branch !== 'main'
        )
          throw message('博客仓库信息已变化，操作已停止。');
      } else await verify();
      return {
        url:
          (side.public ? blog : base) + '/contents/' + side.path.split('/').map(encodeURIComponent).join('/'),
        ref: side.public ? 'main' : branch,
      };
    }
    async function inspect(side) {
      const { url, ref } = await moveEndpoint(side);
      let file;
      try {
        file = await api(url + '?ref=' + encodeURIComponent(ref));
      } catch (err) {
        if (err.code === 404) return null;
        throw err;
      }
      if (
        file.type !== 'file' ||
        file.submodule_git_url ||
        file.target ||
        file.path !== side.path ||
        file.encoding !== 'base64' ||
        file.size > maxFile ||
        typeof file.content !== 'string' ||
        !/^[a-f0-9]{40,64}$/.test(file.sha)
      )
        throw message('只支持不超过 1 MiB 的 Markdown 文件。');
      const data = bytesOf(file.content);
      if (data.length !== file.size) throw message('原稿读取不完整，未执行移除。');
      return { sha: file.sha, raw: new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data) };
    }
    async function putTarget(side, raw, sha) {
      if (!raw.trim() || utf8.encode(raw).length > maxFile) throw message('正文为空或超过 1 MiB。');
      const { url, ref } = await moveEndpoint(side);
      const result = await api(url, 'PUT', {
        branch: ref,
        message: side.public ? '发布文章' : '存入私密文章',
        content: bytes64(utf8.encode(raw)),
        ...(sha ? { sha } : {}),
      });
      if (!/^[0-9a-f]{40,64}$/.test(result.content?.sha)) throw message('未收到完整的提交回执。');
      return result.content.sha;
    }
    async function removeSource(side, sha) {
      if (!/^[a-f0-9]{40,64}$/.test(sha)) throw message('缺少原始版本，已停止。');
      const { url, ref } = await moveEndpoint(side);
      const result = await api(url, 'DELETE', {
        branch: ref,
        message: side.public ? '撤下公开文章' : '移除已发布的私库原稿',
        sha,
      });
      if (!result.commit?.sha) throw message('未收到移除回执，请先核对仓库。');
    }
    return {
      inspect,
      putTarget,
      removeSource,
      publicSource,
      savePublic,
      url: 'https://github.com/' + handle + '/' + encodeURIComponent(repo),
      name: repo,
      async check() {
        if ((await api('/user')).id !== OWNER) throw message('此入口只允许博客作者本人使用。', 401);
      },
      list,
      async raw(file) {
        if (!/^[a-f0-9]{40,64}$/.test(file.sha)) throw message('版本信息有误，请重新同步。');
        return api(base + '/git/blobs/' + file.sha, 'GET', null, true);
      },
      async stamp(file) {
        const rows = await api(
          base +
            '/commits?per_page=1&sha=' +
            encodeURIComponent(branch) +
            '&path=' +
            encodeURIComponent(file.path),
        );
        return Date.parse(rows?.[0]?.commit?.committer?.date) || 0;
      },
      async write(path, sha, source) {
        if (!repo || !isPost(path) || (sha && !/^[0-9a-f]{40,64}$/.test(sha)))
          throw message('仅允许管理私库中的 Markdown 文章。');
        const remove = source === null;
        if (remove && !sha) throw message('缺少原始版本，请同步后重试。');
        await verify();
        const target = base + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
        return api(target, remove ? 'DELETE' : 'PUT', {
          message: remove ? '移除文章' : sha ? '更新文章' : '新增文章',
          branch,
          ...(sha ? { sha } : {}),
          ...(remove ? {} : { content: bytes64(utf8.encode(source)) }),
        });
      },
      stop() {
        controller.abort();
        token = '';
      },
    };
  }
  async function getPublished(name) {
    const res = await fetch(
      'https://api.github.com/repos/haleyjen/haleyjen.github.io/contents/posts/' + encodeURIComponent(name),
      {
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        headers: { Accept: 'application/vnd.github.raw+json' },
      },
    );
    if (!res.ok) throw Error();
    return res.text();
  }
  const publicConfirm = (name) => '将修改提交到公开博客的「' + name + '」？发布后所有访客都能看到。';
  const publicSuccess = '已提交，公开页面将在 GitHub 构建完成后更新。';
  let md = null,
    loading;
  async function parser() {
    if (md) return md;
    if (!loading)
      loading = Promise.all(
        ['markdown.js', 'katex/katex.min.js', 'texmath.js'].map(
          (src) =>
            new Promise((resolve, reject) => {
              const tag = document.createElement('script');
              tag.src = src;
              tag.onload = resolve;
              tag.onerror = () => reject(message('阅读组件未加载成功，请刷新后再试。'));
              document.head.append(tag);
            }),
        ),
      );
    try {
      await loading;
    } catch (e) {
      loading = null;
      throw e;
    }
    md = window
      .markdownit({ html: false, linkify: true })
      .use(window.texmath, {
        engine: window.katex,
        delimiters: 'dollars',
        katexOptions: { throwOnError: false, trust: false, maxSize: 20 },
      });
    md.renderer.rules.image = (tokens, i) => md.utils.escapeHtml(tokens[i].content || '〔图片〕');
    md.renderer.rules.link_open = (tokens, i, options, env, self) => {
      tokens[i].attrSet('rel', 'noreferrer noopener');
      tokens[i].attrSet('target', '_blank');
      return self.renderToken(tokens, i, options);
    };
    return md;
  }
  function parts(raw, path) {
    const clean = raw
      .replace(/^\uFEFF/, '')
      .replace(/\r\n?/g, '\n')
      .trimStart();
    const meta = clean.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
    const body = clean.slice(meta?.[0].length || 0).trim();
    const h1 = body.match(/^#\s+([^\n]+)(?:\n|$)/);
    const title = (
      meta?.[1]
        .match(/^title:[ \t]*([^\n]+)$/m)?.[1]
        .trim()
        .replace(/^['"]|['"]$/g, '') ||
      h1?.[1] ||
      path.split('/').pop().slice(0, -3)
    ).replace(/^\*\*(.+)\*\*$/, '$1');
    const date =
      meta?.[1].match(/^date:[ \t]*['"]?(\d{4}-\d\d-\d\d)/m)?.[1] ||
      path
        .split('/')
        .pop()
        .match(/^\d{4}-\d\d-\d\d/)?.[0];
    const source = body.slice(h1?.[0].length || 0);
    const plain = source
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      raw,
      title,
      source,
      plain,
      summary: plain.slice(0, 122) + (plain.length > 122 ? '…' : ''),
      time: date ? Date.parse(date + 'T00:00:00+08:00') : 0,
    };
  }
  // No untrusted input in this static template. File names and titles use textContent.
  document.body.insertAdjacentHTML(
    'beforeend',
    `
 <template id="lockmark"><span class="vault-lock"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/></svg>已隐藏</span></template>
 <dialog class="vault-dialog" id="sign" aria-labelledby="stitle">
  <div class="vrow"><h2 id="stitle">连接 GitHub 私库</h2><button id="sclose" aria-label="关闭登录">×</button></div>
  <form id="signin" autocomplete="off">
   <div id="first">
    <label>私有仓库名（只改公开文章可留空）<input id="repo" type="text" value="haley-private" spellcheck="false" autocapitalize="none"></label>
    <label>GitHub 精细授权令牌<input id="pat" type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false"></label>
    <p>请只勾选要管理的仓库。修改公开文章需给 haleyjen.github.io 开启 Contents 读写权限。<a href="https://github.com/settings/personal-access-tokens/new?name=Haley-Private&amp;target_name=haleyjen&amp;contents=write&amp;expires_in=90" rel="noreferrer" target="_blank">创建令牌 ↗</a></p>
    <label class="remember"><input id="remember" type="checkbox" checked>记住这台设备，加密保存凭证</label>
   </div>
   <label id="pwlabel"><span id="pwhint">设置本机解锁密码</span><input id="password" type="password" placeholder="至少 10 位，请勿使用 GitHub 密码" autocomplete="off"></label>
   <p id="loginError" role="alert"></p>
   <div class="vrow"><button id="forget" type="button" hidden>忘记本机凭证</button><button class="vprimary" id="enter">登录</button></div>
  </form>
 </dialog>
 <dialog class="vault-dialog" id="manage" aria-label="作者菜单">
   <button id="editHere" class="mitem" hidden>编辑当前文章</button>
   <button id="moveHere" class="mitem" hidden><span>更改可见性</span></button>
   <button id="add" class="mitem">新建文章</button>
   <button id="upload" class="mitem">上传文章</button>
   <input type="file" id="pick" accept=".md,text/markdown" hidden>
   <button id="importPost" class="mitem">复制公开文章到私库</button>
   <button id="sync" class="mitem">同步文章</button>
   <a id="repoLink" class="mitem" target="_blank" rel="noopener noreferrer"><span>打开私库</span></a>
   <button id="logout" class="mitem">退出登录</button>
 </dialog>
 <dialog id="visibility" class="vault-dialog" aria-labelledby="moveTitle" aria-describedby="moveExplain">
   <div class="vrow"><h2 id="moveTitle"></h2><button id="moveClose" aria-label="关闭可见性设置">×</button></div>
   <strong id="moveArticle"></strong>
   <p id="moveRoute"></p>
   <p id="moveExplain"></p>
   <details id="moveReview" hidden><summary>查看将要移动的原稿</summary><pre id="moveText"></pre></details>
   <div id="clash" hidden>
     <p>目标仓库已有同名文章，内容不同。请核对原稿，确认后才会覆盖。</p>
     <details><summary>查看将被覆盖的内容</summary><pre id="oldText"></pre></details>
     <label class="remember"><input type="checkbox" id="replaceTarget">我确认覆盖目标仓库的同名文章</label>
   </div>
   <p id="moveStatus" role="status"></p>
   <div class="vrow move-footer"><button id="moveCancel" autofocus>取消</button><button id="moveGo" class="vprimary" disabled>确认</button></div>
 </dialog>
 <dialog class="vault-dialog" id="copyPublic" aria-labelledby="copyTitle">
   <h2 id="copyTitle">复制到私库</h2>
   <p>复制后原文仍然公开。要撤下原文，请打开文章并选择「转为私密」。</p>
   <select aria-label="选择公开文章" id="publicTitles"></select>
   <p id="copyStatus" role="alert"></p>
   <div class="vrow"><button id="copyClose">取消</button><button id="copyGo" class="vprimary">读取原稿</button></div>
 </dialog>
 <dialog class="vault-dialog" id="compose" aria-labelledby="composeTitle">
   <div class="vrow"><h2 id="composeTitle">新建文章</h2><div class="vrow edit-head"><span id="editState" role="status"></span><button type="button" id="backup" class="save-md" aria-label="下载当前草稿" title="下载当前草稿（明文 Markdown）"></button><button id="cancel" aria-label="关闭编辑器">×</button></div></div>
   <label class="file-field">文件名<input id="filename" autocomplete="off" placeholder="文件名，可自动取自 # 标题" spellcheck="false"></label>
   <label id="sourceLabel">Markdown 正文<textarea id="source" placeholder="写下正文，或粘贴 Markdown…" spellcheck="false" autocomplete="off"></textarea></label>
   <div id="previewBody" hidden></div>
   <p id="writeStatus" role="alert"></p>
   <div class="vrow"><span id="dest"></span><button id="previewToggle" hidden>预览</button><button class="vprimary" id="send">保存到私库</button></div>
 </dialog>
 <dialog id="confirmDelete" class="vault-dialog" aria-labelledby="dtitle">
  <h2 id="dtitle">从私库删除这篇文章？</h2><p id="removePath"></p>
  <p id="deleteHint">确认后将提交到私库默认分支。旧版本仍可能保留在 Git 历史中。</p>
  <p id="deleteStatus" role="alert"></p>
  <div class="vrow"><button id="keep" autofocus>取消</button><button class="vprimary" id="destroy">确认删除</button></div>
 </dialog>`,
  );
  const downloadIcon =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-4.5-4.5L12 15l4.5-4.5M4 15.5v3A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-3"/></svg>';
  $('backup').innerHTML = downloadIcon;
  function downloadText(name, text) {
    const a = node('a');
    a.download = name;
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  $('backup').onclick = () => {
    let name = $('filename').value.trim().split('/').pop() || '未命名';
    downloadText(name.replace(/\.md$/i, '') + '-草稿.md', $('source').value);
  };
  const bar = node('div', 'vault-bar');
  bar.innerHTML = `<div id="ownerTools" hidden>
  <div class="vrow"><div class="views"><button id="allPosts" aria-pressed="true">全部</button><button id="onlyHidden" aria-pressed="false">私密 <span id="count"></span></button></div><div class="shortcuts"><button id="quickNew">新建</button><button id="quickUpload">上传</button><a id="quickRepo" target="_blank" rel="noopener noreferrer">私库</a></div></div>
 </div><p id="notice" role="status"></p>`;
  bar.hidden = true;
  feed.before(bar);
  const outlines = {
    editHere: 'M4 20l4.5-1 11-11a2.5 2.5 0 0 0-3.5-3.5l-11 11L4 20Zm10-13 3.5 3.5',
    add: 'M14 3H5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9l-6-6Zm0 0v6h6m-8 2v6m-3-3h6',
    upload: 'M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
    importPost: 'M9 8h10q1 0 1 1v11q0 1-1 1H9q-1 0-1-1V9q0-1 1-1Zm6-3V4q0-1-1-1H5q-1 0-1 1v11q0 1 1 1h.5',
    repoLink: 'M3 7v12q0 1 1 1h16q1 0 1-1V8q0-1-1-1h-8L9 4H4q-1 0-1 1v2Zm0 3h18',
    sync: 'M20 6v5h-5M4 18v-5h5m11-2A8 8 0 0 0 5 8m-1 5a8 8 0 0 0 15 3',
    logout: 'M9 4H5q-1 0-1 1v14q0 1 1 1h4m-1-8h13m-5-5 5 5-5 5',
    moveHere: 'M6 10h12q1 0 1 1v9q0 1-1 1H6q-1 0-1-1v-9q0-1 1-1Zm2 0V7a4 4 0 0 1 8 0v3m-4 4v3',
    arrow: 'M6 18 18 6M7 6h11v11',
  };
  function lineIcon(key) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="' + outlines[key] + '"/>';
    return svg;
  }
  for (const el of $('manage').querySelectorAll('.mitem')) el.prepend(lineIcon(el.id));
  $('repoLink').append(lineIcon('arrow'));
  for (const [id, key] of [
    ['quickNew', 'editHere'],
    ['quickUpload', 'upload'],
    ['quickRepo', 'repoLink'],
  ])
    $(id).prepend(lineIcon(key));
  const reader = node('main', 'reading');
  reader.hidden = true;
  feed.after(reader);
  let priorScroll = 0,
    previewing = false,
    client = null,
    busy = false,
    only = false,
    desk = false,
    current = null,
    editing = null,
    dirty = false,
    cache = new Map(),
    scrollPos = 0,
    last = 0,
    epoch = 0,
    writing = false;
  const tell = (msg) => {
    $('notice').textContent = msg;
    bar.hidden = !client && !msg;
  };
  const closeAll = () => {
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
  };
  const resetSearch = () => {
    $('query').value = '';
    $('clearQuery').hidden = true;
    $('searchCount').textContent = '';
    $('query').removeAttribute('aria-activedescendant');
    $('results').replaceChildren();
  };
  const cleanForm = () => {
    $('pat').value = $('password').value = '';
    $('loginError').textContent = '';
  };
  let baseline = '',
    initialName = '',
    cursor,
    readingMark;
  const clearEdit = () => {
    dirty = false;
    editing = null;
    copying = null;
    baseline = initialName = '';
    cursor = readingMark = null;
    $('editState').textContent = '';
    $('backup').disabled = true;
    $('source').scrollTop = 0;
    $('previewBody').replaceChildren();
    $('previewBody').hidden = true;
    $('sourceLabel').hidden = false;
    $('previewToggle').hidden = true;
    previewing = false;
    $('source').value = $('filename').value = $('dest').textContent = $('writeStatus').textContent = '';
  };
  const channel =
    typeof BroadcastChannel === 'function' ? new BroadcastChannel('haley-private-tabs-v1') : null;
  function accountName(active) {
    account.hidden = !active;
    account.setAttribute('aria-label', active ? '作者菜单' : '作者登录');
    account.classList.toggle('connected', active);
  }
  function home(back = false) {
    requestNo++;
    floating.reset();
    if (editor.classList.contains('inline-edit')) {
      editor.close();
      closeInline();
      clearEdit();
    }
    document.title = homepageTitle;
    if (!current) return;
    clearReading();
    document.body.classList.remove('reading-page');
    reader.replaceChildren();
    reader.hidden = true;
    feed.hidden = false;
    current = null;
    $('ownerTools').hidden = !client?.name;
    if (back) history.replaceState(null, '', homePath);
    scrollTo(0, scrollPos);
  }
  function disconnect(msg = '', broadcast = false) {
    resetMove();
    epoch++;
    requestNo++;
    revised.clear();
    client?.stop();
    client = null;
    busy = false;
    writing = false;
    if (broadcast) channel?.postMessage('lock');
    closeAll();
    cleanForm();
    clearEdit();
    resetSearch();
    home(true);
    desk = false;
    only = false;
    cache.clear();
    ownerSearch = openPrivate = openPublic = null;
    if (detached.size) ownerSearch = (items) => items.filter((item) => documentFor(item.url));
    accountName(false);
    $('ownerTools').hidden = true;
    $('count').textContent = '';
    $('enter').disabled = false;
    $('repo').value = 'haley-private';
    $('removePath').textContent = $('deleteStatus').textContent = '';
    $('repoLink').removeAttribute('href');
    $('quickRepo').removeAttribute('href');
    $('repoLink').querySelector('span').textContent = '打开私库';
    for (const a of posts) a.removeEventListener('click', intercept);
    feed.replaceChildren(...publicNodes.filter((n) => !n.matches?.('a.post') || posts.includes(n)));
    tell(msg);
  }
  if (channel)
    channel.onmessage = (e) => {
      if (e.data === 'lock' && client) disconnect('已在其他标签页退出。');
    };
  function openLogin() {
    cleanForm();
    if (location.origin !== 'https://haleyjen.github.io' || self !== top) {
      tell('请从 haleyjen.github.io 的正式首页登录。');
      return;
    }
    const known = !!saved();
    $('first').hidden = known;
    $('forget').hidden = !known;
    $('pwlabel').hidden = !known && !$('remember').checked;
    $('stitle').textContent = known ? '解锁我的私库' : '连接 GitHub 私库';
    $('pwhint').textContent = known ? '本机解锁密码' : '设置本机解锁密码';
    $('password').placeholder = known ? '输入这台设备的解锁密码' : '至少 10 位，请勿使用 GitHub 密码';
    $('enter').textContent = known ? '解锁' : '登录';
    $('sign').showModal();
    $(known ? 'password' : 'pat').focus();
  }
  $('editHere').onclick = () => {
    $('manage').close();
    $('edit')?.click();
  };
  $('sclose').onclick = () => $('sign').close();
  $('sign').addEventListener('close', () => {
    cleanForm();
    if (!desk && busy) disconnect();
  });
  $('forget').onclick = () => {
    if (!confirm('清除这台设备上保存的凭证？私库文章不受影响。')) return;
    forget();
    channel?.postMessage('lock');
    openLogin();
  };
  $('remember').onchange = () => {
    $('pwlabel').hidden = !$('remember').checked;
    $('password').value = '';
  };
  account.onclick = (e) => {
    e.preventDefault();
    if (client && desk) {
      $('editHere').hidden = !current;
      $('moveHere').hidden = !current || !client.name;
      if (current) $('moveHere').querySelector('span').textContent = moveLabel(current);
      $('manage').showModal();
    } else if (!busy) {
      openLogin();
    }
  };
  $('manage').addEventListener('click', (e) => {
    if (e.target !== $('manage')) return;
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      $('manage').close();
  });
  $('logout').onclick = () => disconnect('已退出，隐藏文章已从本页移除。', true);
  $('signin').onsubmit = (e) => {
    e.preventDefault();
    start();
  };
  async function start() {
    if (busy) return;
    busy = true;
    const round = ++epoch;
    $('enter').disabled = true;
    $('loginError').textContent = '正在核对仓库权限…';
    let c;
    try {
      const password = $('password').value;
      const known = !!saved(),
        keep = !known && $('remember').checked;
      if (keep && password.length < 10) throw message('请设置至少 10 位的独立解锁密码。');
      const details = known
        ? await unlock(password)
        : { repo: $('repo').value.trim(), token: $('pat').value.trim() };
      if (round !== epoch) return;
      c = createClient(details);

      await c.check();
      const files = await c.list();
      if (round !== epoch) {
        c.stop();
        return;
      }
      let note = '';
      if (keep) {
        try {
          const boxed = await protect(details, password);
          if (round !== epoch) {
            c.stop();
            return;
          }
          localStorage.setItem(keyName, boxed);
        } catch {
          note = '浏览器未能保存加密凭证。本次仅在当前页面有效。';
        }
      }
      client = c;
      desk = true;
      busy = false;
      if ($('sign').open) $('sign').close();
      cleanForm();
      accountName(true);
      for (const a of posts) a.addEventListener('click', intercept);
      openPublic = openArticle;
      for (const id of [
        'repoLink',
        'quickRepo',
        'quickNew',
        'quickUpload',
        'onlyHidden',
        'upload',
        'add',
        'importPost',
        'sync',
      ])
        $(id).hidden = !c.name;
      $('manage').classList.toggle('no-repo', !c.name);
      for (const id of ['repoLink', 'quickRepo']) {
        $(id).href = c.url;
      }
      $('repoLink').querySelector('span').textContent = c.name || '打开私库';
      $('ownerTools').hidden = !c.name;
      $('ownerTools').querySelector('.shortcuts').hidden = false;
      openPrivate = read;
      ownerSearch = (pub) => [...cache.values(), ...(only ? [] : publicResults(pub))];
      draw();
      if (requested) {
        const href = requested;
        requested = '';
        const reading = takeJump('blog-login', 600000);
        if (await openArticle(href)) {
          if (reading?.to === location.pathname && Number.isFinite(reading.y)) scrollTo(0, reading.y);
        }
      }
      if (c === client) await sync(files, note);
    } catch (e) {
      if (round !== epoch) return;
      c?.stop();
      $('loginError').textContent = e.message;
    } finally {
      if (round === epoch) {
        busy = false;
        $('enter').disabled = false;
      }
    }
  }
  function draw() {
    $('allPosts').setAttribute('aria-pressed', String(!only));
    $('onlyHidden').setAttribute('aria-pressed', String(only));
    $('count').textContent = cache.size;
    const rows = only ? [] : posts.map((a) => ({ time: Number(a.dataset.sort) * 1000, el: a }));
    for (const p of cache.values()) {
      const a = node('button', 'post private-post'),
        meta = node('div', 'meta');
      a.onclick = () => read(p);
      a.type = 'button';
      meta.append(icon());
      if (published.has(p.title)) meta.firstElementChild.append('（同名文章仍公开）');
      if (p.time) meta.append(node('time', '', dateText(dayOf(p.time))));
      a.append(node('h2', '', p.title), node('p', '', p.summary), meta);
      rows.push({ time: p.time, el: a });
    }
    feed.replaceChildren(...rows.sort((a, b) => b.time - a.time).map((row) => row.el));
    if (!rows.length) feed.append(node('p', 'empty-vault', '还没有隐藏文章，可以新建或上传 Markdown。'));
    if (dialog.open) renderResults();
  }
  $('onlyHidden').onclick = () => {
    if (!only) {
      only = true;
      draw();
    }
  };
  $('allPosts').onclick = () => {
    if (only) {
      only = false;
      draw();
    }
  };
  function notifyProblem(e) {
    if (e.code === 401) {
      keepDraftOnExpiry(e.message);
      return;
    }
    tell(e.message || '暂时无法同步，请稍后再试。');
  }
  function keepDraftOnExpiry(msg) {
    const draft = dirty && editor.open ? $('source').value : '';
    const filename = $('filename').value;
    disconnect(msg);
    if (!draft) return;
    $('source').value = draft;
    $('filename').value = filename;
    dirty = true;
    $('backup').disabled = false;
    $('composeTitle').textContent = '请先保留草稿';
    $('dest').textContent = '登录已失效，请下载草稿或复制正文。';
    $('send').hidden = true;
    editor.showModal();
    $('source').select();
  }
  // Only unchanged blobs can be reused. Replace the in-memory list after a complete sync.
  async function sync(files, note = '') {
    if (busy || !client || writing || move) return;
    busy = true;
    last = Date.now();
    const c = client;
    try {
      if (files) tell('正在读取私库…');
      const entries = files || (await c.list());
      if (c !== client) return;
      const next = new Map(),
        todo = entries.filter((f) => f.size <= maxFile);
      const skipped = entries.length - todo.length;
      const changed = todo.length !== cache.size || todo.some((f) => cache.get(f.path)?.sha !== f.sha);
      const report = () =>
        tell([note, skipped ? '有 ' + skipped + ' 篇超过 1 MiB，未载入。' : ''].filter(Boolean).join(' '));
      if (!changed) {
        report();
        return;
      }
      if (!current) tell('正在同步隐藏文章…');
      let index = 0;
      async function load() {
        while (index < todo.length && client === c) {
          const file = todo[index++],
            prev = cache.get(file.path);
          if (prev?.sha === file.sha) {
            next.set(file.path, prev);
            continue;
          }
          const article = parts(await c.raw(file), file.path);
          if (!article.time) article.time = await c.stamp(file);
          next.set(file.path, { ...article, sha: file.sha, path: file.path });
        }
      }
      await Promise.all([load(), load(), load()]);
      if (c !== client) return;
      cache = next;
      if (current && !current.public && !editor.open && next.get(current.path)?.sha !== current.sha) {
        const latest = next.get(current.path);
        if (latest) {
          const mark = takeMark();
          if (await read(latest, false)) {
            restoreMark(mark);
            floating.message('已同步这篇文章的新版本');
          }
          if (c !== client) return;
        } else {
          home(true);
          note = '这篇文章已从私库移除或无法载入。';
        }
      }
      draw();
      report();
    } catch (e) {
      if (c === client) notifyProblem(e);
    } finally {
      if (c === client) {
        busy = false;
        last = Date.now();
      }
    }
  }
  $('sync').onclick = () => {
    $('manage').close();
    sync(null, '已同步。');
  };
  function resume() {
    if (
      client &&
      desk &&
      !document.hidden &&
      !document.querySelector('dialog[open]') &&
      Date.now() - last > 2000
    )
      sync();
  }
  addEventListener('focus', resume);
  document.addEventListener('visibilitychange', resume);
  setInterval(resume, 120000);
  async function read(p, push = true) {
    if (!client) return;
    const c = client,
      req = ++requestNo;
    try {
      await parser();
      if (editor.open || req !== requestNo || c !== client || (!p.public && cache.get(p.path)?.sha !== p.sha))
        return;
      const tokens = md.parse(p.source, {}),
        aside = node('aside'),
        article = node('article'),
        prose = node('div', 'prose');
      aside.id = 'toc';
      aside.hidden = true;
      aside.append(node('div', 'toc-title', '目录'));
      let i = 0;
      for (const [idx, t] of tokens.entries())
        if (t.type === 'heading_open') {
          const id = 'private-section-' + ++i;
          t.attrSet('id', id);
          const link = node('a', '', tokens[idx + 1].content.replace(/\*\*/g, ''));
          link.href = '#' + id;
          link.style.setProperty('--indent', Math.max(0, Number(t.tag.slice(1)) - 2) * 12 + 'px');
          link.onclick = (e) => {
            e.preventDefault();
            $(id)?.scrollIntoView({ block: 'start' });
          };
          aside.append(link);
        }
      prose.innerHTML = md.renderer.render(tokens, md.options, {});
      article.append(node('h1', '', p.title), prose);
      if (p.time) article.append(node('div', 'meta', dateText(dayOf(p.time))));
      showArticle(p, aside, article, push);
      return true;
    } catch (e) {
      if (c === client) tell('无法打开文章，请刷新后再试。');
    }
  }
  document.querySelector('.brand').addEventListener('click', (e) => {
    if (!client || !primaryClick(e)) return;
    e.preventDefault();
    if (current) home(true);
    else scrollTo(0, 0);
  });
  addEventListener('popstate', () => {
    if (move && !writing) cancelMove();
    if (current) {
      if (writing || (editing && dirty && !confirm('放弃未保存的修改？'))) {
        history.pushState(
          { authorReader: true },
          '',
          current.public ? current.a.href : homePath + '#reading',
        );
        return;
      }
      home(true);
    } else if (history.state?.authorReader && client && documentFor(location.href))
      openArticle(location.href, false);
    else if (location.hash === '#reading') history.replaceState(null, '', homePath);
  });
  const editor = $('compose'),
    delBox = $('confirmDelete');
  let copying = null;
  const publicFile = (a) => decodeURIComponent(new URL(a.href).pathname.slice(1, -5)) + '.md';
  // The authenticated reader stays in this tab. No credentials in history, links, or session storage.
  const homePath = location.pathname,
    homepageTitle = document.title;
  let requested = location.hash.startsWith('#login/') ? location.hash.slice(7) : '';
  const revised = new Map();
  let requestNo = 0;
  function documentFor(href) {
    try {
      const dest = new URL(href, location.href);
      return posts.find((a) => a.href === dest.href);
    } catch {
      return null;
    }
  }
  function intercept(e) {
    if (!client || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openArticle(e.currentTarget.href);
  }
  async function openArticle(href, push = true) {
    const a = documentFor(href);
    if (!a || !client || editor.open) return;
    const req = ++requestNo,
      c = client;
    const name = publicFile(a);
    const local = revised.get(name);
    if (local) return read(local, push);
    try {
      const res = await fetch(a.href, { credentials: 'omit', redirect: 'error', cache: 'no-store' });
      if (!res.ok) throw Error();
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const block = doc.querySelector('main.reading article'),
        aside = doc.querySelector('#toc');
      if (!block || !aside) throw Error();
      if (editor.open || req !== requestNo || c !== client) return;
      for (const link of aside.querySelectorAll('a')) {
        const id = link.getAttribute('href').slice(1);
        link.onclick = (e) => {
          e.preventDefault();
          $(id)?.scrollIntoView({ block: 'start' });
        };
      }
      const p = {
        public: true,
        path: 'posts/' + name,
        name,
        title: block.querySelector('h1').textContent,
        time: Number(a.dataset.sort) * 1000,
        a,
      };
      showArticle(p, aside, block, push);
      return true;
    } catch {
      if (c === client && req === requestNo) floating.message('未能打开文章，请重试。');
    }
  }
  function showArticle(p, aside, article, push) {
    floating.reset();
    const tools = node('div', 'vrow readtools');
    const back = node('button', '', '← 返回首页'),
      edit = node('button', '', '编辑'),
      del = node('button', 'danger', '删除');
    const download = node('button', 'save-md');
    download.setAttribute('aria-label', '下载 Markdown');
    download.dataset.tip = '下载 Markdown';
    download.innerHTML = downloadIcon;
    back.id = 'return';
    back.onclick = () => home(true);
    edit.id = 'edit';
    async function sourceFor(action) {
      const c = client;
      if (!c || editor.open || edit.disabled) return;
      edit.disabled = download.disabled = true;
      try {
        const file = p.public ? revised.get(p.name) || (await c.publicSource(p.name)) : p;
        if (c === client && current === p && !editor.open) action({ ...p, ...file });
      } catch (e) {
        if (c === client && current === p) {
          notifyProblem(e);
          floating.message(e.message);
        }
      } finally {
        edit.disabled = download.disabled = false;
      }
    }
    edit.onclick = () => sourceFor(compose);
    download.onclick = () =>
      sourceFor((file) => {
        downloadText(file.path.split('/').pop(), file.raw);
      });
    const visibility = node('button', 'visibility-switch', moveLabel(p));
    visibility.id = 'changeVisibility';
    visibility.onclick = reviewMove;
    if (client?.name) tools.append(back, visibility, download, edit);
    else tools.append(back, node('span', 'public-kind', '公开文章'), download, edit);
    if (!p.public) {
      del.id = 'delete';
      del.onclick = () => {
        $('removePath').textContent = p.path;
        $('deleteStatus').textContent = '';
        $('confirmDelete').showModal();
      };
      tools.append(del);
    }
    article.prepend(tools);
    if (!current) scrollPos = scrollY;
    else clearReading();
    current = p;
    feed.hidden = true;
    reader.hidden = false;
    $('ownerTools').hidden = true;
    document.body.classList.add('reading-page');
    reader.replaceChildren(aside, article);
    mountReading();
    const dest = p.public ? p.a.href : homePath + '#reading';
    if (push) {
      const method = history.state?.authorReader ? 'replaceState' : 'pushState';
      history[method]({ authorReader: true }, '', dest);
    }
    document.title = p.public ? p.title + ' | Haley’s Thinking' : homepageTitle;
    tell('');
    scrollTo(0, 0);
    const heading = article.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  function closeInline() {
    if (!editor.classList.contains('inline-edit')) return;
    document.body.append(editor);
    editor.classList.remove('inline-edit');
    document.body.classList.remove('editing-post');
    document.querySelector('header').inert = false;
    scrollTo(0, priorScroll);
  }
  // Keep the reader's position and editor selection in memory for this edit only.
  function takeMark() {
    if (!scrollY) return null;
    const blocks = [...reader.querySelectorAll('article > .prose > *')];
    const i = blocks.findIndex((el) => el.getBoundingClientRect().bottom > 120);
    if (i < 0) return { y: scrollY };
    const el = blocks[i];
    return { i, text: el.textContent.trim().slice(0, 36), top: el.getBoundingClientRect().top, y: scrollY };
  }
  function restoreMark(mark) {
    if (!mark) return;
    const blocks = [...reader.querySelectorAll('article > .prose > *')];
    const el =
      (mark.text && blocks.find((n) => n.textContent.trim().startsWith(mark.text))) || blocks[mark.i];
    scrollTo(0, el ? scrollY + el.getBoundingClientRect().top - mark.top : mark.y);
  }
  function viewPreview() {
    if (!md || writing) return;
    const source = $('source'),
      pane = $('previewBody');
    const sourceScroll = source.scrollHeight - source.clientHeight;
    if (!previewing) {
      cursor = {
        start: source.selectionStart,
        end: source.selectionEnd,
        dir: source.selectionDirection,
        scroll: source.scrollTop,
        y: scrollY,
        outer: editor.scrollTop,
      };
      const p = parts(source.value, editing?.path || $('filename').value.replace(/\.md$/i, '') + '.md');
      pane.replaceChildren(node('h1', '', p.title || '未命名'));
      const body = node('div', 'prose');
      body.innerHTML = md.render(p.source);
      pane.append(body);
    }
    previewing = !previewing;
    $('previewToggle').textContent = previewing ? '继续编辑' : '预览';
    $('sourceLabel').hidden = previewing;
    pane.hidden = !previewing;
    if (previewing) {
      const rel = cursor.scroll / Math.max(1, sourceScroll);
      pane.scrollTop = rel * Math.max(0, pane.scrollHeight - pane.clientHeight);
    } else {
      source.focus({ preventScroll: true });
      source.setSelectionRange(cursor.start, cursor.end, cursor.dir);
      source.scrollTop = cursor.scroll;
      editor.scrollTop = cursor.outer;
      scrollTo(0, cursor.y);
    }
  }
  async function savePublished(old, raw, c) {
    const status = $('writeStatus');
    if (raw === old.raw) {
      status.textContent = '正文还没有改动。';
      return;
    }
    if (/^---\s*\n/.test(raw.trimStart())) {
      const front = raw.trimStart().match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
      if (!front || /^(hidden|draft|private|visibility)\s*:/im.test(front[1])) {
        status.textContent = '请检查文章开头的格式。公开文章编辑器不能修改可见性。';
        return;
      }
    }
    if (!confirm(publicConfirm(old.name))) return;
    writing = true;
    status.textContent = '正在保存…';
    for (const id of ['send', 'source', 'previewToggle', 'cancel']) $(id).disabled = true;
    try {
      const sha = await c.savePublic(old.name, old.sha, raw);
      if (c !== client) return;
      const mark = readingMark;
      const post = { ...old, ...parts(raw, old.path), time: old.time, sha };
      if (sha) revised.set(post.name, post);
      else revised.delete(old.name);
      post.a.querySelector('h2').textContent = post.title;
      post.a.querySelector('p').textContent = post.summary;
      refreshTitles();
      if (cache.size) draw();
      dirty = false;
      editor.close();
      closeInline();
      clearEdit();
      if (await read(post, false)) restoreMark(mark);
      if (c === client) floating.message(publicSuccess);
    } catch (e) {
      if (c === client && e.code === 401) keepDraftOnExpiry(e.message);
      else if (c === client) status.textContent = e.message + ' 原稿仍留在编辑框里。';
    } finally {
      if (c === client) writing = false;
      for (const id of ['send', 'source', 'previewToggle', 'cancel']) $(id).disabled = false;
    }
  }

  const published = new Set(posts.map((a) => a.querySelector('h2').textContent));
  // Each move has an explicit review step. No source is removed until we have
  // independently fetched the destination, checked its revision and compared text.
  const moveBox = $('visibility');
  let move = null;
  const detached = new Map();
  const moveLabel = (p) => (p.public ? '转为私密' : '转为公开');
  const baseName = (path) => path.split('/').pop().replace(/\.md$/i, '.md');
  const postUrl = (name) => encodeURIComponent(name.slice(0, -3)) + '.html';
  const moveDone = '已在 GitHub 更新，访客页会在发布成功后同步。';
  function resetMove() {
    move = null;
    for (const id of ['moveArticle', 'moveStatus', 'moveText', 'oldText', 'moveRoute', 'moveExplain'])
      $(id).textContent = '';
    $('replaceTarget').checked = false;
    $('clash').hidden = $('moveReview').hidden = true;
    $('moveGo').disabled = true;
  }
  function lockMove(v) {
    for (const id of ['moveGo', 'moveCancel', 'moveClose', 'replaceTarget']) $(id).disabled = v;
  }
  function cancelMove() {
    if (writing) return;
    moveBox.close();
    resetMove();
  }
  $('moveClose').onclick = $('moveCancel').onclick = cancelMove;
  moveBox.oncancel = (e) => {
    e.preventDefault();
    cancelMove();
  };
  $('replaceTarget').onchange = () => {
    $('moveGo').disabled = !$('replaceTarget').checked;
  };
  $('moveHere').onclick = () => {
    $('manage').close();
    reviewMove();
  };
  function refreshTitles() {
    published.clear();
    $('publicTitles').replaceChildren();
    posts.forEach((a, index) => {
      const title = a.querySelector('h2').textContent;
      published.add(title);
      const option = node('option', '', title);
      option.value = String(index);
      $('publicTitles').append(option);
    });
    $('importPost').disabled = !posts.length;
  }
  function publicResults(index) {
    const original = new Map(index.map((item) => [new URL(item.url, location.href).href, item]));
    return posts
      .map((a) => {
        const post = revised.get(publicFile(a));
        if (!post) return original.get(a.href);
        return { url: a.getAttribute('href'), title: post.title, plain: post.plain, summary: post.summary };
      })
      .filter(Boolean);
  }
  let yamlReady;
  async function validatePublish(raw) {
    const text = raw.replace(/^\uFEFF/, '').trimStart();
    if (!text.startsWith('---')) return;
    const header = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
    if (!header) throw message('请先在编辑器中检查文章开头的 YAML 格式。');
    if (!window.jsyaml) {
      if (!yamlReady)
        yamlReady = new Promise((resolve, reject) => {
          const tag = document.createElement('script');
          tag.src = 'yaml.js';
          tag.onload = resolve;
          tag.onerror = () => {
            yamlReady = null;
            reject(message('未能加载格式检查工具，请重新打开。'));
          };
          document.head.append(tag);
        });
      await yamlReady;
    }
    let meta;
    try {
      meta = window.jsyaml.safeLoad(header[1]) || {};
    } catch {
      throw message('文章开头的 YAML 有误，请先编辑再公开。');
    }
    if (typeof meta !== 'object' || Array.isArray(meta)) throw message('请检查文章开头的属性格式。');
    if (
      ['hidden', 'private', 'draft'].some((k) => Object.hasOwn(meta, k) && meta[k] !== false) ||
      (Object.hasOwn(meta, 'visibility') && meta.visibility !== 'public')
    )
      throw message('原稿中还有隐藏或草稿标记。请先编辑并移除相应标记，再转为公开。');
  }
  async function reviewMove() {
    if (!current || !client?.name || writing || editor.open || move) return;
    if (busy) {
      floating.message('文章还在同步，请稍后再试');
      return;
    }
    resetMove();
    lockMove(false);
    const p = current,
      c = client;
    const name = baseName(p.path);
    const from = { public: !!p.public, path: p.path };
    const to = { public: !p.public, path: 'posts/' + name };
    if (p.public) {
      const earlier = detached.get(name);
      const other = cache.get(name);
      if (earlier?.privatePath) to.path = earlier.privatePath;
      else if (other && !cache.has(to.path)) to.path = other.path;
    }
    const plan = { p, c, from, to, name };
    move = plan;
    $('moveTitle').textContent = moveLabel(p);
    $('moveArticle').textContent = p.title;
    $('moveRoute').textContent =
      (from.public ? 'haleyjen.github.io' : c.name) +
      '/' +
      from.path +
      ' → ' +
      (to.public ? 'haleyjen.github.io' : c.name) +
      '/' +
      to.path;
    $('moveExplain').textContent = to.public
      ? '原稿全文、文件名和文首属性都会公开。核对无误后将移除私库原稿。图片和附件不会一起移动。'
      : '保存并核对私库副本后，会从公开仓库撤下原文。旧提交、缓存和单独上传的图片仍可能被访问。';
    $('moveGo').textContent = to.public ? '确认公开' : '确认转为私密';
    $('moveGo').disabled = true;
    $('moveStatus').textContent = '正在核对两个仓库…';
    moveBox.showModal();
    try {
      if (!isPost(from.path) || !isPost(name) || !isPost(to.path) || /^(index|guide|404)\.md$/i.test(name))
        throw message('此文件名是站点保留名称，请更换文件名后再试。');
      const src = await c.inspect(from);
      if (move !== plan || client !== c) return;
      if (!src || !src.raw.trim()) throw message('找不到有效的原稿，请重新同步。');
      if (p.sha && src.sha !== p.sha) throw message('原稿已在别处修改，请重新同步后再试。');
      if (to.public) await validatePublish(src.raw);
      if (move !== plan || client !== c) return;
      const dest = await c.inspect(to);
      if (move !== plan || client !== c || p !== current) return;
      Object.assign(plan, { src, dest });
      $('moveReview').hidden = false;
      $('moveText').textContent = src.raw;
      plan.clash = !!dest && dest.raw !== src.raw;
      if (plan.clash) {
        $('oldText').textContent = dest.raw;
        $('clash').hidden = false;
      }
      $('moveStatus').textContent = dest && !plan.clash ? '已找到内容相同的副本，确认后只移除原文件。' : '';
      $('moveGo').disabled = plan.clash;
    } catch (err) {
      if (move === plan && client === c) $('moveStatus').textContent = err.message;
    }
  }
  function updateFeedAfterMove(plan, copy) {
    const { name, p, to, from, src } = plan;
    const item = parts(src.raw, to.path);
    item.time = item.time || p.time || Date.now();
    Object.assign(item, { sha: copy.sha, path: to.path });
    if (to.public) {
      cache.delete(from.path);
      let a = posts.find((a) => publicFile(a) === name);
      if (!a) {
        feed.querySelector(':scope > p')?.remove();
        a = detached.get(name)?.a || node('a', 'post');
        if (!a.hasAttribute('href')) a.setAttribute('href', postUrl(name));
        posts.push(a);
        a.addEventListener('click', intercept);
      }
      const meta = node('div', 'meta'),
        date = node('time', '', dateText(dayOf(item.time)));
      date.dateTime = dayOf(item.time);
      meta.append(date);
      a.dataset.sort = String(Math.floor(item.time / 1000));
      a.replaceChildren(node('h2', '', item.title), node('p', '', item.summary), meta);
      Object.assign(item, { a, public: true, name });
      revised.set(name, item);
      detached.set(name, { a, privatePath: from.path });
      only = false;
    } else {
      const i = posts.indexOf(p.a);
      if (i >= 0) posts.splice(i, 1);
      detached.set(name, { a: p.a, privatePath: to.path });
      revised.delete(name);
      cache.set(to.path, item);
    }
    refreshTitles();
    resetSearch();
    draw();
    return item;
  }
  $('moveGo').onclick = async () => {
    const plan = move;
    if (
      !plan ||
      writing ||
      busy ||
      !plan.src ||
      plan.c !== client ||
      plan.p !== current ||
      $('moveGo').disabled
    )
      return;
    if (plan.clash && !$('replaceTarget').checked) return;
    const { c, src, dest, from, to } = plan;
    const valid = () => move === plan && client === c && current === plan.p;
    const status = $('moveStatus');
    writing = true;
    lockMove(true);
    let step = 0,
      copy;
    try {
      status.textContent = '正在检查原稿版本…';
      const live = await c.inspect(from);
      if (!valid()) return;
      if (!live || live.sha !== src.sha || live.raw !== src.raw)
        throw message('原稿发生变化，未执行移动。请重新同步。');
      const target = await c.inspect(to);
      if (!valid()) return;
      if (target?.sha !== dest?.sha || target?.raw !== dest?.raw)
        throw message('目标文件已变化。请关闭后重新核对。');
      let version = target?.sha;
      step = 1;
      if (!target || target.raw !== src.raw) {
        status.textContent = to.public ? '正在写入公开仓库…' : '正在写入私库…';
        version = await c.putTarget(to, src.raw, version);
      }
      if (!valid()) return;
      status.textContent = '正在回读并核对目标文件…';
      copy = await c.inspect(to);
      if (!valid()) return;
      if (!copy || copy.sha !== version || copy.raw !== src.raw) throw message('目标正文或版本不符。');
      step = 2;
      status.textContent = '已核对全文，正在移除原文件…';
      await c.removeSource(from, src.sha);
      if (!valid()) return;
      step = 3;
      if (await c.inspect(from)) throw message('原路径仍有文件，请重新同步。');
      if (!valid()) return;
    } catch (err) {
      if (!valid()) return;
      let detail = err.message;
      if ([403, 404].includes(err.code)) detail = '请核对两个仓库的 Contents 读写权限和分支规则。';
      if (step === 1) detail = '原文件已保留，目标可能已写入。' + detail;
      if (step >= 2)
        detail =
          (to.public ? '公开副本已核对，私库原件可能仍在。' : '私库副本已核对，原文可能仍然公开。') + detail;
      status.textContent = detail + ' 关闭后可重新核对。';
      $('moveGo').disabled = true;
      plan.src = null;
      return;
    } finally {
      if (c === client) writing = false;
      if (move === plan) {
        lockMove(false);
        $('moveGo').disabled = true;
        $('replaceTarget').disabled = true;
      }
    }
    if (!valid()) return;
    const mark = takeMark();
    moveBox.close();
    resetMove();
    const item = updateFeedAfterMove(plan, copy);
    const msg = (item.public ? '已转为公开。' : '已转为私密。') + moveDone;
    if (await read(item, true)) {
      restoreMark(mark);
      floating.message(msg);
    } else if (c === client) {
      home(true);
      tell(msg);
    }
  };
  refreshTitles();
  $('importPost').onclick = () => {
    $('manage').close();
    $('copyStatus').textContent = '';
    $('copyPublic').showModal();
  };
  $('copyClose').onclick = () => $('copyPublic').close();
  $('copyGo').onclick = async () => {
    const c = client;
    if (!c || $('copyGo').disabled) return;
    $('copyGo').disabled = true;
    try {
      const a = posts[Number($('publicTitles').value)];
      const name = publicFile(a);
      if (!isPost(name) || name.includes('/')) throw Error();
      const raw = await getPublished(name);
      if (c !== client || !$('copyPublic').open) return;
      if (!raw.trim() || utf8.encode(raw).length > maxFile) throw Error();
      $('copyPublic').close();
      compose(null, { name, raw });
      copying = name;
      $('writeStatus').textContent = '转存只创建私密副本。原文仍然公开。';
    } catch {
      $('copyStatus').textContent = '未能读取公开原稿，请检查网络，或从本地上传原始 Markdown。';
    } finally {
      $('copyGo').disabled = false;
    }
  };
  $('previewToggle').onclick = viewPreview;
  async function compose(post = null, file = null) {
    if (!client || editor.open || writing || move) return;
    $('manage').close();
    clearEdit();
    editing = post;
    $('send').hidden = false;
    $('composeTitle').textContent = post ? '编辑私密文章' : file ? '上传文章' : '新建文章';
    $('filename').readOnly = !!post;
    $('filename').value = post ? post.path.split('/').pop() : file?.name || '';
    $('source').value = post ? post.raw : file?.raw || '';
    baseline = $('source').value;
    initialName = $('filename').value;
    $('source').setSelectionRange(0, 0);
    $('source').scrollTop = 0;
    $('backup').disabled = !baseline;
    $('previewToggle').textContent = '预览';
    $('previewToggle').hidden = !md;
    if (!md)
      parser()
        .then(() => {
          if (editor.open && editing === post && !$('send').hidden) $('previewToggle').hidden = false;
        })
        .catch(() => {});
    $('dest').textContent = post ? '保存到原文件' : '仅自己可见';
    $('send').textContent = post ? '保存修改' : '保存到私库';
    if (post) {
      priorScroll = scrollY;
      readingMark = takeMark();
      $('composeTitle').textContent = post.public ? '编辑公开文章' : '编辑私密文章';
      if (post.public) {
        $('send').textContent = '保存并发布';
        $('dest').textContent = '公开文章 · 所有人可见';
      }
      editor.classList.add('inline-edit');
      document.body.classList.add('editing-post');
      reader.querySelector('article').append(editor);
      document.querySelector('header').inert = true;
      floating.reset();
      editor.show();
      scrollTo(0, 0);
    } else editor.showModal();
    $(post ? 'source' : 'filename').focus({ preventScroll: true });
    if (readingMark?.text) {
      const el = $('source'),
        offset = el.value.indexOf(readingMark.text);
      if (offset > 0) {
        el.setSelectionRange(offset, offset);
        el.scrollTop = Math.max(0, (el.scrollHeight * offset) / el.value.length - el.clientHeight * 0.2);
      }
    }
  }
  $('add').onclick = $('quickNew').onclick = () => compose();
  $('upload').onclick = $('quickUpload').onclick = () => {
    $('manage').close();
    $('pick').click();
  };
  $('pick').onchange = async () => {
    const f = $('pick').files[0],
      c = client;
    $('pick').value = '';
    if (!f || !c) return;
    if (!/\.md$/i.test(f.name) || f.size > maxFile) {
      tell('请选择不超过 1 MiB 的 Markdown 文件（.md）。');
      return;
    }
    try {
      const raw = new TextDecoder('utf-8', { fatal: true }).decode(await f.arrayBuffer());
      if (client === c) compose(null, { name: f.name, raw });
    } catch {
      tell('无法读取文件，请确认使用 UTF-8 编码。');
    }
  };
  $('source').oninput = $('filename').oninput = () => {
    dirty = $('source').value !== baseline || $('filename').value !== initialName;
    $('editState').textContent = dirty ? '未保存' : '';
    $('backup').disabled = !$('source').value;
    if (!writing && !copying) $('writeStatus').textContent = '';
  };
  function cancel(e) {
    e?.preventDefault();
    if (writing || (dirty && !confirm('放弃未保存的修改？'))) return;
    editor.close();
    closeInline();
    clearEdit();
  }
  addEventListener('keydown', (e) => {
    if (!editor.open || e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape' && editor.classList.contains('inline-edit')) cancel(e);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (!$('send').hidden && !writing) commit(false);
    }
  });
  $('cancel').onclick = cancel;
  editor.oncancel = cancel;
  $('keep').onclick = () => {
    if (!writing) delBox.close();
  };
  delBox.oncancel = (e) => {
    if (writing) e.preventDefault();
  };
  async function commit(remove) {
    const c = client;
    if (!c || writing) return;
    const status = $(remove ? 'deleteStatus' : 'writeStatus');
    status.textContent = '';
    if (busy) {
      status.textContent = '正在同步，请稍后再试。';
      return;
    }
    const original = copying,
      mark = readingMark,
      returnTo = scrollPos;
    const old = remove ? current : editing;
    if (remove && !old) return;
    let name = $('filename').value.trim();
    if (!old && !name) {
      name = parts($('source').value, '.md')
        .title.replace(/[\\/:*?"<>|]/g, '-')
        .trim();
      if (!name) {
        status.textContent = '请填写文件名，或在正文开头写「# 标题」。';
        $('filename').focus();
        return;
      }
      $('filename').value = name;
    }
    if (!/\.md$/i.test(name)) name += '.md';
    const path = old ? old.path : 'posts/' + name,
      raw = remove ? null : $('source').value;
    if (!isPost(path) || (!old && (name.includes('/') || utf8.encode(name).length > 230))) {
      status.textContent = '请使用简短文件名，不能包含路径或以点开头。';
      return;
    }
    if (!remove && (!raw.trim() || utf8.encode(raw).length > maxFile)) {
      status.textContent = '请填写正文，单篇不超过 1 MiB。';
      return;
    }
    if (old && !remove && raw === baseline) {
      status.textContent = '正文还没有改动。';
      return;
    }
    if (old?.public) {
      if (!remove && old.a && posts.includes(old.a) && old.name === publicFile(old.a))
        await savePublished(old, raw, c);
      return;
    }
    if (!old && [...cache.keys()].some((k) => k.toLowerCase() === path.toLowerCase())) {
      status.textContent = '私库已有同名文件，请更名或打开原文编辑。';
      return;
    }
    if (old && cache.get(path)?.sha !== old.sha) {
      status.textContent = '原文件已经变化，请保留你的修改后重新打开。';
      return;
    }
    writing = true;
    status.textContent = '正在提交到 GitHub…';
    for (const id of ['destroy', 'send', 'source', 'filename']) $(id).disabled = true;
    let success = false;
    try {
      const saved = await c.write(path, old?.sha, raw);
      if (c !== client) return;
      dirty = false;
      editor.close();
      closeInline();
      delBox.close();
      clearEdit();
      // An edit can reopen from the acknowledged blob without returning to the list.
      if (old && !remove && /^[0-9a-f]{40,64}$/.test(saved?.content?.sha)) {
        const updated = parts(raw, path);
        updated.time = updated.time || Date.parse(saved.commit?.committer?.date) || old.time;
        const fresh = { ...updated, path, sha: saved.content.sha };
        cache.set(path, fresh);
        draw();
        if (await read(fresh, false)) {
          restoreMark(mark);
          floating.message('已保存到私库');
        }
        return;
      }
      success = true;
      home(true);
      $('removePath').textContent = '';
      if (remove) {
        cache.delete(path);
        draw();
      } else if (!old) scrollTo(0, 0);
    } catch (e) {
      if (c !== client) return;
      if (e.code === 401) {
        keepDraftOnExpiry(e.message);
      } else status.textContent = e.message;
    } finally {
      if (c === client) writing = false;
      for (const id of ['destroy', 'send', 'source', 'filename']) $(id).disabled = false;
    }
    if (success && c === client) {
      const note = remove ? '已从私库移除。' : '已保存到私库。';
      await sync(null, original ? '副本已保存，原文仍公开。' : note);
      if (old && !remove && c === client && cache.has(path)) {
        if (cache.get(path).sha === old.sha) {
          tell('提交已成功，列表还未更新。请稍后点「同步文章」。');
          return;
        }
        if (await read(cache.get(path), false)) {
          scrollPos = returnTo;
          restoreMark(mark);
        }
        if (c === client) {
          history.replaceState({ authorReader: true }, '', homePath + '#reading');
          floating.message(note);
        }
      }
      if (original && c === client) {
        const a = node('a', '', '查看 GitHub 原文 ↗');
        a.href =
          'https://github.com/haleyjen/haleyjen.github.io/blob/main/posts/' + encodeURIComponent(original);
        a.rel = 'noreferrer';
        a.target = '_blank';
        $('notice').append(' ', a);
      }
    }
  }
  $('send').onclick = () => commit(false);
  $('destroy').onclick = () => commit(true);
  addEventListener('beforeunload', (e) => {
    if (dirty || writing) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  addEventListener('pagehide', () => disconnect());
  addEventListener('pageshow', (e) => {
    if (e.persisted) disconnect();
  });
  if (location.hash === '#reading') history.replaceState(null, '', location.pathname);
  addEventListener('hashchange', () => {
    if (location.hash === '#login' && !editor.open && !writing) {
      history.replaceState(null, '', homePath);
      account.click();
    }
  });
  if (location.hash === '#login' || requested) {
    history.replaceState(null, '', location.pathname);
    account.click();
  }
})();
