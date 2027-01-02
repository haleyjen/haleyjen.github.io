// This literal must be set by the site owner when publishing, never via a URL or local storage.
const AUTH='__AUTH__',proofKey='suiji.login.v2';
const query=new URLSearchParams(location.hash.slice(1));
const returning=query.has('suiji_code')||query.has('suiji_error');
const retryLogin=location.hash==='#signin';
if(returning||retryLogin)history.replaceState(null,'',location.pathname);
const proofString=a=>b64(a).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const validProof=s=>typeof s==='string'&&/^[\w-]{43}$/.test(s);
function gate(title,info,step){
 $('gateTitle').textContent=title;$('gateInfo').textContent=info;
 $('connectUI').hidden=step!=='login';$('passUI').hidden=step!=='pass';
 $('goBack').hidden=step!=='pass';$('retrySession').hidden=$('forgetSession').hidden=true;
 $('bird').hidden=false;gateError('')
}
function start(message='',reason=''){
 candidate=null;secret.value='';reveal(false);
 gate('登录随记','使用你的 GitHub 账号打开私库里的加密备忘。','login');
 join.disabled=false;
 const install=['install','selection','notPrivate','missing'].includes(reason);
 join.textContent=install?'在 GitHub 核对私库授权':'使用 GitHub 登录';
 join.onclick=()=>signIn(install);
 if(device){
  $('forgetSession').hidden=false;$('forgetSession').onclick=logout;
  if(['offline','network'].includes(reason)){
   $('retrySession').hidden=false;$('retrySession').onclick=()=>location.reload()
  }
 }
 gateError(message)
}
function working(on){
 for(const el of [openBtn,secret,join,$('goBack'),$('remember')])el.disabled=on
}
$('goBack').onclick=()=>start();
async function signIn(install=false){
 join.disabled=true;gateError('');
 try{
  if(window.self!==window.top)fail('frame');
  const verifier=proofString(randomBytes(32)),state=proofString(randomBytes(32));
  const challenge=proofString(new Uint8Array(await crypto.subtle.digest('SHA-256',utf.encode(verifier))));
  const proof=JSON.stringify({verifier,state,time:Date.now()});
  sessionStorage.setItem(proofKey,proof);
  if(sessionStorage.getItem(proofKey)!==proof)fail('proof');
  const qs=new URLSearchParams({state,challenge});
  if(install)qs.set('install','1');
  join.textContent='正在前往 GitHub…';location.assign(AUTH+'/start?'+qs)
 }catch(e){start(explain(e.message==='frame'?e:Error('proof')))}
}
addEventListener('pageshow',e=>{if(e.persisted&&!ready&&join.disabled&&!candidate)start('登录尚未完成，请重试。')});
async function requestGrant(path,body){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),35000);
 let res,x;
 try{
  res=await fetch(AUTH+'/'+path,{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',signal:ac.signal,referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',body:JSON.stringify(body)});
  x=await res.json()
 }catch{fail('network')}finally{clearTimeout(timer)}
 if(!res.ok||x?.error)fail(x?.error||'network');
 if(!validToken(x?.access)||!Number.isSafeInteger(x.ownerId)||!Number.isSafeInteger(x.id)||x.ownerId<1||x.id<1||
    !/^[\w-]{1,39}$/.test(x.login)||!siteOwner(x.login)||!/^[\w.-]{1,100}$/.test(x.name)||['.','..'].includes(x.name))fail('owner');
 if(x.expiresIn!=null&&(!Number.isSafeInteger(x.expiresIn)||x.expiresIn<=0||!validRefresh(x.refresh)))fail('token');
 return {token:x.access,rotate:x.refresh||null,until:x.expiresIn?Date.now()+1000*x.expiresIn:0,
  repo:{login:x.login,userId:x.ownerId,id:x.id,name:x.name,full:x.login+'/'+x.name}}
}
function sameTarget(a,b){return a&&b&&a.repo?.id===b.repo?.id&&a.repo.userId===b.repo.userId&&a.repo.full===b.repo.full}
async function callback(){
 let proof;
 try{proof=JSON.parse(sessionStorage.getItem(proofKey));sessionStorage.removeItem(proofKey)}catch{fail('proof')}
 if(!validProof(proof?.state)||!validProof(proof?.verifier)||!Number.isSafeInteger(proof.time)||Date.now()-proof.time>1800000||
   Date.now()<proof.time||query.get('state')!==proof.state)fail('proof');
 if(query.has('suiji_error'))fail(query.get('suiji_error'));
 const code=query.get('suiji_code');
 if(typeof code!=='string'||!/^[\w.-]{10,512}$/.test(code))fail('proof');
 const g=await requestGrant('exchange',{code,verifier:proof.verifier});
 const u=await github(g.token,'/user');
 if(u.id!==g.repo.userId||u.type!=='User'||!siteOwner(u.login)||u.login!==g.repo.login)fail('owner');
 return g
}
async function ensureSession(g){
 if(!g.until||g.until>Date.now()+120000)return;
 const update=async()=>{
  let saved;
  if(device&&g.key){
   saved=await recall();
   if(!sameTarget(saved,g)||saved.salt!==g.salt)fail('refresh');
   if(saved.token!==g.token)Object.assign(g,{token:saved.token,rotate:saved.rotate,until:saved.until});
   if(!g.until||g.until>Date.now()+120000)return
  }
  if(!validRefresh(g.rotate))fail('token');
  const grant=await requestGrant('refresh',{refresh:g.rotate});
  if(!sameTarget(grant,g))fail('notPrivate');
  Object.assign(g,grant);
  if(saved){
   const latest=await recall();
   if(!sameTarget(latest,saved)||latest.token!==saved.token)fail('refresh');
   await remember(g)
  }
 };
 if(navigator.locks)await navigator.locks.request('suiji.rotate.v2',update);else await update()
}
async function connect(){
 let saved;
 try{saved=await recall()}catch{}
 device=!!saved;
 if(!returning&&retryLogin){await signIn();return}
 if(!returning&&(!saved||!validToken(saved.token))){start();return}
 gate(returning?'正在确认 GitHub 账号':'正在打开随记','正在读取 GitHub 私库…','opening');
 try{
  const g=returning?await callback():saved;
  const v=await fetchVault(g);
  if(sameTarget(saved,g)&&saved.salt===v.box.salt){
   try{
    const data=await unlockData(v,saved.key,saved.salt);
    await launch({...g,key:saved.key,salt:saved.salt},v,data,returning?'save':'same');return
   }catch(e){if(e.message!=='secret')throw e}
  }
  candidate={grant:g,vault:v};
  gate('解锁随记','已登录 '+g.repo.login+'。输入原来的随记密码，解锁私库里的记录。','pass');
  if(matchMedia('(pointer:fine)').matches)secret.focus()
 }catch(e){start(explain(e),e.message)}
}
function renew(){
 if(!ready||busy)return;
 if(draft.value.trim()){
  openDialog('保留未发送的文字');
  content.append(el('p','','在新标签页登录并勾选记住此设备，再回到本页重新发送。'));
  const link=el('a','textBtn','在新标签页登录 GitHub');
  link.href=location.pathname+'#signin';link.target='_blank';link.rel='noopener noreferrer';
  content.append(link);return
 }
 closeDialog();signIn()
}
async function resume(){
 if(!ready||busy)return;
 try{
  const saved=await recall(),seq=session;
  if(!sameTarget(saved,active)||saved.salt!==active.salt||!validToken(saved.token))return;
  const v=await fetchVault(saved),data=await unlockData(v,active.key,active.salt);
  if(seq!==session||busy||!ready)return;
  device=true;active=saved;setCurrent(v,data);render();
  if($('dialogTitle').textContent==='保留未发送的文字'&&dlg.open)closeDialog();
  warn(writeIssue?'已重新登录，请再次发送。':'');toast('已重新登录')
 }catch{warn('登录没有完成，请重试。')}
}
