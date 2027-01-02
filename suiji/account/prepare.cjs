const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const base=__dirname+'/../';
function prepare(endpoint){
 assert(/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/auth$/.test(endpoint));
 const html=fs.readFileSync(base+'index.html','utf8');
 const delimiter='<script id="runtime">';
 const i=html.indexOf(delimiter);
 assert(i>0);
 let top=html.slice(0,i);
 let s=html.slice(i+delimiter.length,html.indexOf('</script>',i));
 assert(s.includes('id')&&s.includes("tokenInput=$('token')"));
 const auth=fs.readFileSync(__dirname+'/signin.js','utf8').replace('__AUTH__',endpoint);
 const sub=(s,a,b,x)=>{const start=s.indexOf(a),end=s.indexOf(b,start);assert(start>=0&&end>start,a);return s.slice(0,start)+x+s.slice(end)};
 s=s.replace("tokenInput=$('token'),choose=$('repoChoice'),",'').replaceAll('pendingGrant=null,','').replaceAll('pendingGrant=null;','');
 s=sub(s,"  token:'","  access:'",[
 "  token:'GitHub 登录已失效，请重新登录。',",
 "  setup:'GitHub 应用没有配置完成，请用原账号重新登录。',",
 "  install:'尚未授权随记，请选择存放随记的私库。',",
 "  selection:'请为随记选择一个私库，不要勾选全部仓库。',",
 "  proof:'未能确认本次登录。请在原浏览器中重试，并允许会话存储和 Cookie。',",
 "  cancel:'已取消 GitHub 授权，你可以重新登录。',",
 "  frame:'请在浏览器中直接打开随记网页，再点击登录。',",
 "  network:'暂时无法连接登录服务，请检查网络后重试。',",
 "  client:'GitHub 应用需要重新配置。',",""].join('\n'));
 s=sub(s,'const validToken=','const validSha=',"const validToken=t=>typeof t==='string'&&/^ghu_[A-Za-z0-9_.-]{16,1024}$/.test(t);\nconst validRefresh=t=>typeof t==='string'&&/^ghr_[A-Za-z0-9_.-]{16,2048}$/.test(t);\n");
 s=sub(s,'async function discover','async function verify','');
 s=s.replace(' const t=g.repo;', ' await ensureSession(g);\n const t=g.repo;').replace('token:g.token,repo:g.repo,salt:g.salt','token:g.token,repo:g.repo,salt:g.salt,rotate:g.rotate,until:g.until');
 s=s.replace(' if(!validToken(g.token)||!entry.key',' if(!entry.key').replace('return {...g,key:entry.key}',"return {...g,token:validToken(g.token)?g.token:null,key:entry.key}");
 s=sub(s,'function gate(title','openBtn.onclick=',auth);
 s=s.replace('const {repo,token,vault}=candidate','const {grant,vault}=candidate').replace('launch({repo,token,key,salt}','launch({...grant,key,salt}').replace("secret.value=tokenInput.value='';reveal(false);choose.replaceChildren();","secret.value='';reveal(false);");
 s=sub(s,' let g;\n try{g=await recall()','function statusText()',' await connect()\n}\n');
 s=s.replace("await remember(g)}catch", "await remember(g);channel?.postMessage('signedIn')}catch").replace("   if(e.data==='updated'&&ready)", "   if(e.data==='signedIn'&&ready)resume();\n   if(e.data==='updated'&&ready)");
 s=s.replaceAll("['token','access']","['token','access','refresh','selection','install']").replaceAll('更新令牌','重新登录');
 s=s.replace('更新 GitHub 令牌','重新登录 GitHub').replace('secret.value=tokenInput.value','secret.value');
 s=sub(s,"function renew(){\n if(!ready||busy)return;\n openDialog('更新","async function logout()", '');
 top=sub(top,'#repoChoice{','#gate .low{','#join{margin:5px 0 0;height:48px;background:#1e2b3c}#join:hover:enabled{background:#273d57}\n');
 top=top.replace('#tokenArea a:hover,','');
 top=sub(top,'      <div id="tokenArea">','    <div id="passUI"','      <button id="join" class="primary">使用 GitHub 登录</button>\n    </div>\n');
 top=top.replace('重新选择私库','返回登录').replace('在此设备记住授权和密钥，下次直接打开','记住这台设备，下次直接打开');
 const digest=crypto.createHash('sha256').update(s).digest('base64');
 top=top.replace(/script-src 'sha256-[^']+'/, "script-src 'sha256-"+digest+"'").replace('connect-src https://api.github.com;', 'connect-src https://api.github.com '+endpoint+'/;');
 const out=top+delimiter+s+'</script>\n</body>\n</html>\n';
 assert(!/令牌|github_pat_|tokenInput|pendingGrant|localStorage|__AUTH__/.test(out));
 new (require('node:vm').Script)(s);
 return Buffer.from(out)
}
module.exports=prepare;
if(require.main===module){
 const url=process.argv[2];
 assert(!url.includes('example.')&&url.endsWith('.workers.dev/auth'));
 fs.writeFileSync(base+'index.html',prepare(url))
}
