import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'

function build(html) {
  function requireThat(ok, message) { if (!ok) throw new Error(message) }
  const version = html.match(/<meta name="jingye-version" content="(\d+\.\d+\.\d+)">/)?.[1]
  requireThat(version && html.includes('<meta name="jingye-app" content="JingyePDF">') && html.trimEnd().endsWith('<!-- JingyePDF:complete -->'), 'Incomplete Jingye release')
  const payload = html.match(/<script id="assets" type="application\/json">([\s\S]+?)<\/script>/)?.[1]
  const assets = JSON.parse(payload)
  for (const k of ['engine','display','worker','pdfCore','binaries','demo']) requireThat(assets[k], 'Missing '+k)
  const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1]
  const required = ["default-src 'none'", "connect-src blob: data:", "worker-src blob:", "form-action 'none'", "object-src 'none'", "base-uri 'none'", "img-src data: blob:", "script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:"]
  requireThat(policy && required.every(d=>policy.split(';').map(x=>x.trim()).includes(d)), 'Review local-only policy')
  function replaceBlock(s,start,stop,replacement) {
    const i = s.indexOf(start), j=s.indexOf(stop,i+1)
    requireThat(i>=0 && j>i, 'Review release markup')
    return s.slice(0,i) + replacement + s.slice(j)
  }
  html = replaceBlock(html,'离线版 · 仅在本机处理','<button id="help"', '仅在本机处理</span><span class="privacy" title="重新打开此网址即可使用已发布的新版">v'+version+'</span>')
  html = replaceBlock(html,'<input id="newVersion"', '<dialog id="saveAgain"', '')
  html = replaceBlock(html,'const VERSION=[', "$('resave').onclick", '')
  html = html.replace('https://haleyjen-jingye.netlify.app/#merge','/#merge')
    .replace('请使用最新版 Chrome 或 Edge 在本机打开下载好的文件。','请用最新版 Chrome 或 Edge 重新打开此网址。')
  requireThat(!/chatgpt\.site|id="updateDialog"|id="newVersion"|id="updates"|(?:src|href)=["'](?:\/\/|https?:)/i.test(html), 'Review external links and local updater')
  requireThat(html.includes('id="mStandalone" href="/#merge"') && html.includes('id="appTabs"') && html.includes('id="help"') && html.includes('id="saveAgain"'), 'Missing controls')
  requireThat(html.includes(payload), 'Embedded assets changed')
  const scripts=[...html.matchAll(/<script(?: type="text\/plain" id="(?:merge|extract)-worker")?>([\s\S]*?)<\/script>/g)]
  requireThat(scripts.length===5, 'Unexpected scripts')
  for (const [,js] of scripts) new Function(js)
  return {html,version,policy}
}

const source=readFileSync('app.html','utf8')
const {html,version,policy}=build(source)
assert.throws(()=>build(source.slice(0,-50)))
assert.throws(()=>build(source.replace("connect-src blob: data:", "connect-src *")))
assert.throws(()=>build(source.replace('<button id="help"', '<button id="changed"')))
const headers=[
  '/*',
  '  Cache-Control: private, no-store, max-age=0, must-revalidate',
  '  Netlify-CDN-Cache-Control: no-store',
  '  X-Content-Type-Options: nosniff',
  '  X-Frame-Options: DENY',
  '  Referrer-Policy: no-referrer',
  '  X-Robots-Tag: noindex, nofollow, noarchive',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
  "  Content-Security-Policy: "+policy+"; frame-ancestors 'none'",
  ''
].join('\n')
mkdirSync('dist',{recursive:true})
assert.ok(readdirSync('dist').every(f=>['_headers','index.html'].includes(f)))
writeFileSync('dist/index.html',html)
writeFileSync('dist/_headers',headers)
console.log('Jingye '+version+', '+Buffer.byteLength(html)+' bytes. Local assets and CSP checked.')
