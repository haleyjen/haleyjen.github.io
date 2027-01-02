'use strict';
(()=>{
const enc=new TextEncoder(),dec=new TextDecoder();
function fail(message,code='INVALID'){throw Object.assign(Error(message),{code})}
function to64(bytes){
 let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(s)
}
const from64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function hash(x){
 const b=await crypto.subtle.digest('SHA-256',typeof x==='string'?enc.encode(x):x);
 return Array.from(new Uint8Array(b),i=>i.toString(16).padStart(2,'0')).join('')
}
function checked(s){
 if(typeof s!=='string'||!s.length||s.length>210||/^[. ]|[. ]$|[\x00-\x1f<>:"/\\|?*]/.test(s)||/^(con|prn|nul|aux|com\d|lpt\d)(\.|$)/i.test(s))fail('无效的文件名');
 return s.normalize('NFC')
}
function clean(parts){if(!Array.isArray(parts)||parts.length>48)fail('无效目录');return parts.map(checked).join('/')}
const isMap=k=>/\.zhitu$/i.test(k),isPDF=k=>/\.pdf$/i.test(k),pdfName=k=>k.replace(/\.zhitu$/i,'.pdf'),mapName=k=>k.replace(/\.pdf$/i,'.zhitu');
const pathOf=k=>k.split('/').slice(0,-1).join('/');
const stamp=entry=>entry?entry.time+'-'+entry.bytes.length:null;
const live=e=>e&&!e.deleted?e:null;
function checkFile(key,b){
 if(!(b instanceof Uint8Array)||b.length>120000000)fail('文件过大或数据有误');
 if(isMap(key)){
  const o=JSON.parse(dec.decode(b));if(o?.format!=='zhitu'||![1,2,3].includes(o.version)||!(o.map?.root||Array.isArray(o.map?.pages)&&o.map.pages.length))fail('导图格式有误');
 }else if(!isPDF(key)||!dec.decode(b.subarray(0,42)).startsWith('%PDF-1.5\n%枝图\n'))fail('未找到配套的枝图 PDF')
}
const makeRow=(key,kind,prior,bytes=new Uint8Array())=>({k:'f:'+key,key,kind,parent:pathOf(key),time:Math.max(Date.now(),(prior?.time||0)+1),bytes});
let dbPromise;
function openLibrary(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const r=indexedDB.open('zhitu.web.library.v1',1);
  r.onupgradeneeded=()=>{
   const db=r.result;
   const s=db.createObjectStore('library',{keyPath:'k'});
   s.createIndex('byFolder','parent');s.createIndex('byKind','kind')
  };
  r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();dbPromise=null};resolve(db)};
  r.onerror=r.onblocked=()=>{dbPromise=null;reject(Error('浏览器未能打开资料库，请检查网站存储权限。'))}
 });
 return dbPromise
}
const result=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function transaction(fn,write=false){
 const db=await openLibrary(),t=db.transaction('library',write?'readwrite':'readonly'),s=t.objectStore('library');
 const done=new Promise((resolve,reject)=>{t.oncomplete=()=>resolve();t.onabort=t.onerror=()=>reject(t.error||Error('浏览器存储失败'))});done.catch(()=>{});
 try{const value=await fn({get:key=>result(s.get(key)),put:row=>result(s.put(row)),del:key=>result(s.delete(key)),query:(index,key)=>result(s.index(index).getAll(key)),keys:(index,key)=>result(s.index(index).getAllKeys(key))});await done;return value}
 catch(e){try{t.abort()}catch{}if(e.name==='QuotaExceededError')fail('浏览器空间不足，请先导出备份。');throw e}
}
async function meta(key){return transaction(async s=>(await s.get(key))?.value)}
const putMeta=(k,value)=>transaction(s=>s.put({k,value}),true);
async function disk({op,parts,create,bytes,stamp:expected}){
 const key=clean(parts),k='f:'+key;
 const answer=await transaction(async s=>{
  if(op==='list')return (await s.query('byFolder',key)).filter(live).map(row=>({name:row.key.split('/').at(-1),kind:row.kind}));
  if(!key)fail('请指定文件');
  const previous=await s.get(k),item=live(previous);
  if(op==='file'||op==='directory'){
   if(op==='file'&&!isMap(key)&&!isPDF(key))fail('不支持此格式');
   if(item&&item.kind!==op)fail('已存在同名文件');
   if(!item){
    if(!create)fail('文件不存在','ENOENT');
    const parent=pathOf(key);
    if(parent&&(await s.get('f:'+parent))?.kind!=='directory')fail('目录不存在','ENOENT');
    const row=makeRow(key,op,previous);if(isMap(key))row.waiting=true;await s.put(row)
   }
   return true
  }
  if(!item)fail('文件不存在','ENOENT');
  if(op==='remove'){
   if(item.kind==='directory'&&(await s.query('byFolder',key)).some(live))fail('文件夹不为空');
   if(item.kind==='file'&&isMap(key))await s.put({...makeRow(key,'file',item),deleted:true});else await s.del(k);
   return true
  }
  if(item.kind!=='file')fail('需要一个文件');
  if(op==='read')return {bytes:item.bytes,time:item.time};
  if(op!=='write')fail('无效操作');
  if(stamp(item)!==expected)fail('另一个窗口更新了导图，请重新打开。');
  checkFile(key,bytes);
  const row=makeRow(key,'file',item,bytes);
  if(isMap(key))row.waiting=true;
  else{
   const m=live(await s.get('f:'+mapName(key)));
   if(m){m.waiting=false;await s.put(m)}
  }
  await s.put(row);return true
 },!!create||op==='write'||op==='remove');
 if((op==='write'&&isPDF(key))||(op==='remove'&&isMap(key)))scheduleSync();
 return answer
}
function pack(map,pdf){
 if(!map?.length||!pdf?.length)fail('配套文件不完整');
 if(map.length>95000000||pdf.length>95000000)fail('文件已保存在此浏览器，超过 95 MB 无法同步。');
 checkFile('map.zhitu',map);checkFile('map.pdf',pdf);
 const b=new Uint8Array(4+map.length+pdf.length);new DataView(b.buffer).setUint32(0,map.length);b.set(map,4);b.set(pdf,4+map.length);return b
}
function unpack(b){
 const end=new DataView(b.buffer,b.byteOffset,b.length).getUint32(0)+4;
 if(end>=b.length)fail('远端文件不完整');
 const map=b.subarray(4,end),pdf=b.subarray(end);checkFile('map.zhitu',map);checkFile('map.pdf',pdf);return {map,pdf}
}
async function pairAt(s,k){
 const m=await s.get('f:'+k),p=await s.get('f:'+pdfName(k));
 return {m,p,rev:[m?.time,m?.bytes?.length,m?.deleted,m?.waiting,p?.time,p?.bytes?.length].join('/')}
}
async function savePair(s,k,buf){
 if(!isMap(k)||clean(k.split('/'))!==k)fail('私库文件名有误');
 const paths=k.split('/').slice(0,-1);let dir='';
 for(const name of paths){
  dir=dir?dir+'/'+name:name;
  const prev=await s.get('f:'+dir);
  if(prev&&prev.kind!=='directory')fail('路径同名冲突');
  if(!prev&&buf)await s.put(makeRow(dir,'directory'))
 }
 const p=pdfName(k),prev=await pairAt(s,k);
 if(prev.m?.kind==='directory'||prev.p?.kind==='directory')fail('目录同名冲突');
 if(!buf){await s.del('f:'+k);await s.del('f:'+p);return}
 const files=unpack(buf);
 await s.put(makeRow(k,'file',prev.m,files.map.slice()));
 await s.put(makeRow(p,'file',prev.p,files.pdf.slice()))
}
const branch='zhitu-sync-v1';
function parseTarget(text){
 if(typeof text!=='string'||text!==text.trim())fail('请填写 GitHub 私库名称');
 const parts=text.split('/');
 if(parts.length>2||!parts.every(part=>/^[a-z0-9._-]{1,100}$/i.test(part)&&!['.','..'].includes(part)))fail('请填仓库名或 用户名/仓库名，不要填写网址');
 return parts.map(p=>p.toLowerCase())
}
function credentials(token){
 if(typeof token!=='string'||!/^github_pat_[a-zA-Z0-9_]{30,250}$/.test(token))fail('请使用 GitHub 细粒度令牌');
 return token
}
async function api(token,route,method='GET',payload){
 if(typeof token!=='string'||!/^ghu_[a-zA-Z0-9_-]{20,500}$/.test(token))credentials(token);
 const url=new URL(route,'https://api.github.com');
 if(url.origin!=='https://api.github.com'||url.username||url.password||url.hash||url.pathname+url.search!==route||!(route==='/user'||/^\/repos\/[\w-]+\/[\w.-]+(?:\/(?:branches|git\/[a-z0-9/_-]+))?(?:\?[a-z0-9_=&]+)?$/i.test(route)))fail('无效的私库请求');
 const opts={method,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'Content-Type':'application/json'},signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(45000):undefined};
 if(payload)opts.body=JSON.stringify(payload);
 let r;
 try{r=await fetch(url,opts)}catch{fail('暂时无法连接 GitHub，联网后会重试','OFFLINE')}
 if(!r.ok)fail(({401:'授权已过期，请重新连接',403:'请检查私库的 Contents 读写权限或 API 额度',404:'找不到该私库，请检查名称和授权',409:'分支状态有变化，请确认仓库有初始提交后重试',422:'私库刚刚变更或禁止写入，请稍后重试',429:'GitHub 暂时限流，稍后自动重试'})[r.status]||'GitHub 请求未完成（'+r.status+'）',r.status);
 return r.json()
}
async function confirmRepo(call,slug,ownerId,repoId){
 const repo=await call('/repos/'+slug);
 if(repo.private!==true||repo.visibility!=='private'||repo.full_name?.toLowerCase()!==slug||
    repo.owner?.id!==ownerId||repo.owner?.type!=='User'||repo.owner?.login?.toLowerCase()!==slug.split('/')[0]||
    !Number.isSafeInteger(repo.id)||repo.id<=0||repo.archived||repo.disabled||repo.permissions?.push===false||
    (repoId!==undefined&&repo.id!==repoId))fail('已停止同步。请使用本人拥有且可写的 GitHub 个人私库。');
 return repo.id
}
async function verify(call,target,pin){
 const parts=parseTarget(target);
 const u=await call('/user');
 if(!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(u?.login||'')||!Number.isSafeInteger(u.id)||u.id<1||u.type!=='User')fail('请使用 GitHub 个人账号');
 const login=u.login.toLowerCase();
 if((parts.length===2&&parts[0]!==login)||(pin&&u.id!==pin.ownerId))fail('账号不匹配。请用自己的 GitHub 账号和自己的私库。');
 const slug=login+'/'+parts.at(-1);
 if(pin&&(!Number.isSafeInteger(pin.id)||pin.slug!==slug))fail('原有私库标识发生变化，已停止同步');
 const id=await confirmRepo(call,slug,u.id,pin?.id);
 return {slug,ownerId:u.id,id}
}
function scoped(call,identity){
 const prefix='/repos/'+identity.slug;
 return async(route,method='GET',payload)=>{
  if(!route.startsWith(prefix+'/git/'))fail('请求超出了绑定私库');
  if(method!=='GET'){
   const path=route.slice(prefix.length);
   const create=method==='POST'&&['/git/blobs','/git/trees','/git/commits','/git/refs'].includes(path);
   const advance=method==='PATCH'&&path==='/git/refs/heads/'+branch&&payload?.force===false;
   if((!create&&!advance)||(path==='/git/refs'&&payload?.ref!=='refs/heads/'+branch))fail('只允许写入枝图的独立同步分支');
   await confirmRepo(call,identity.slug,identity.ownerId,identity.id)
  }
  return call(route,method,payload)
 }
}
const msg='[skip netlify] 枝图 · 私人导图同步';
const digest=b=>b?hash(b):null;
function remote(call,slug){
 if(parseTarget(slug).length!==2)fail('尚未绑定个人私库');
 const root='/repos/'+slug;
 const get=(p,...args)=>call(root+p,...args);
 let head,baseTree,existing;
 const blob=async sha=>{
  const b=await get('/git/blobs/'+sha);
  if(b.encoding!=='base64'||b.sha!==sha||b.size>95000000)fail('私库文件过大或不完整');
  return from64(b.content)
 };
 const upload=async b=>(await get('/git/blobs','POST',{content:to64(b),encoding:'base64'})).sha;
 const names=key=>['maps/'+key,'maps/'+pdfName(key)];
 return {
  async list(){
   let ref;
   try{ref=await get('/git/ref/heads/'+branch)}
   catch(e){
    if(e.code!==404)throw e;
    const tree=await get('/git/trees','POST',{tree:[{path:'README.md',type:'blob',mode:'100644',content:'# 枝图私人库\n每次保存同时保留可编辑的枝图和同名 PDF。请勿合并到网站分支或修改索引。\n'}]});
    const c=await get('/git/commits','POST',{tree:tree.sha,parents:[],message:msg});
    ref=await get('/git/refs','POST',{ref:'refs/heads/'+branch,sha:c.sha})
   }
   head=ref.object.sha;
   baseTree=(await get('/git/commits/'+head)).tree.sha;
   const t=await get('/git/trees/'+baseTree+'?recursive=1');
   if(t.truncated||!Array.isArray(t.tree))fail('无法完整读取私库目录，本轮未写入');
   existing=new Map(t.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));
   return new Map(t.tree.filter(x=>x.type==='blob'&&/^index\/[a-f0-9]{64}\.json$/.test(x.path)).map(x=>[x.path.slice(6,-5),x.sha]))
  },
  async read(sha){
   const meta=JSON.parse(dec.decode(await blob(sha)));
   if(typeof meta.key!=='string'||meta.key.split('/').map(checked).join('/')!==meta.key)fail('无效的私库目录');
   if(meta.hash===null)return {...meta,data:null};
   const [m,p]=names(meta.key).map(k=>existing.get(k));
   if(!m||!p||m!==meta.map||p!==meta.pdf)fail('导图与 PDF 不匹配，已保留本机文件');
   const pair=pack(await blob(m),await blob(p));
   return {...meta,data:pair}
  },
  async write(id,object,sha){
   const indexPath='index/'+id+'.json';
   if(existing.get(indexPath)!==sha)fail('版本发生变化，请重新同步');
   const [m,p]=names(object.key);
   if(!sha&&(existing.has(m)||existing.has(p)))fail('私库中有同名文件，请先核对');
   const tree=[],add=(path,sha)=>tree.push({path,mode:'100644',type:'blob',sha});
   const meta={schema:1,key:object.key,hash:object.hash};
   if(object.data){
    const {map,pdf}=unpack(object.data);
    meta.map=await upload(map);meta.pdf=await upload(pdf);
    if(!meta.map||!meta.pdf)fail('配套文件上传未完成');
    add(m,meta.map);add(p,meta.pdf)
   }else{
    if(existing.has(m))add(m,null);if(existing.has(p))add(p,null)
   }
   const next=await upload(enc.encode(JSON.stringify(meta)));add(indexPath,next);
   const t=await get('/git/trees','POST',{base_tree:baseTree,tree});
   const commit=await get('/git/commits','POST',{message:msg,tree:t.sha,parents:[head]});
   const saved=await get('/git/refs/heads/'+branch,'PATCH',{sha:commit.sha,force:false});
   if(saved.object.sha!==commit.sha)fail('未能确认云端写入');
   head=commit.sha;baseTree=t.sha;
   for(const x of tree){if(x.sha)existing.set(x.path,x.sha);else existing.delete(x.path)}
   return next
  }
 }
}

const endpoint='https://zhitu-github-connect.fulldate64.chatgpt.site/zhitu-auth/',flowKey='zhitu.web.github.login.v1',vaultKey='github.session.v1';
const b64u=bytes=>to64(bytes).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
const challengeFor=async v=>b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(v))));
const messages={
 setup:'站点作者需要先启用 GitHub 登录。',cancel:'已取消登录，本机文件保留。',owner:'请用本人 GitHub 个人账号登录。',install:'请先安装枝图授权，只勾选一个自己的资料私库。',selection:'请在 GitHub 里只为枝图选择一个自己的资料私库。',private:'请确认所选仓库是本人所有、可写且保持私有的仓库。',expired:'登录已过期，请重新登录 GitHub。',tokenRejected:'GitHub 授权已撤销，请重新登录。',proof:'登录校验未通过，请重新登录。',state:'登录请求已失效，请在当前窗口重新登录。',restart:'请重新发起登录。',slow:'请求过于频繁，请稍后重试。',network:'暂时无法连接登录服务，请稍后重试。',metadata:'无法核对仓库，请检查授权。',email:'请先在 GitHub 验证邮箱。'
};
function authFail(code){fail(Object.hasOwn(messages,code)?messages[code]:'登录未完成，请重试。',code)}
async function beginLogin(mode){
 if(top!==self||!globalThis.crypto?.subtle)fail('请直接打开枝图的安全网址。');
 const verifier=b64u(crypto.getRandomValues(new Uint8Array(32))),challenge=await challengeFor(verifier);
 sessionStorage.setItem(flowKey,JSON.stringify({verifier,created:Date.now()}));
 const next=new URL(endpoint+'start');next.searchParams.set('challenge',challenge);
 if(mode==='setup'||mode==='install')next.searchParams.set(mode,'1');
 location.assign(next.href)
}
async function postLogin(part,params){
 let r,x;
 try{
  r=await fetch(endpoint+part,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',body:JSON.stringify(params),signal:AbortSignal.timeout?.(35000)});
  x=await r.json()
 }catch{authFail('network')}
 if(!r.ok||x.error)authFail(x.error||'network');
 if(typeof x.access!=='string'||!/^ghu_[a-zA-Z0-9_-]{20,500}$/.test(x.access)||!Number.isSafeInteger(x.id)||!Number.isSafeInteger(x.ownerId)||parseTarget(x.slug).length!==2)authFail('state');
 if(x.expiresIn!=null&&(!Number.isFinite(x.expiresIn)||x.expiresIn<=0||typeof x.refresh!=='string'))authFail('state');
 return {...x,until:x.expiresIn?Date.now()+x.expiresIn*1000:0}
}
const sameIdentity=(a,b)=>a&&b&&a.slug===b.slug&&a.id===b.id&&a.ownerId===b.ownerId;
async function protectSession(x){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(x)));
 return {iv,data,key,ref:crypto.randomUUID()}
}
async function readSession(record){
 try{return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv},record.key,record.data)))}
 catch{authFail('expired')}
}
async function renewSession(info){
 if(info.temporary){
  if(info.until&&info.until<=Date.now()+60000)authFail('expired');
  return
 }
 const record=await meta(vaultKey);
 if(!record)authFail('expired');
 let x=await readSession(record);
 if(!sameIdentity(x,info))authFail('owner');
 if(x.until&&x.until<Date.now()+180000){
  if(!x.refresh)authFail('expired');
  x=await postLogin('refresh',{refresh:x.refresh});
  if(!sameIdentity(x,info))authFail('owner');
  const value=await protectSession(x);
  await transaction(async s=>{
   if((await s.get(vaultKey))?.value?.ref!==record.ref)authFail('expired');
   await s.put({k:vaultKey,value})
  },true)
 }
 info.token=x.access
}
const callbackHash=location.hash;
const isLoginHash=/^#(?:zhitu_code=|zhitu_error=|github(?:-setup)?$)/.test(callbackHash);
if(isLoginHash)history.replaceState(null,'',location.pathname+location.search);
async function restoreAccount(){
 if(active||linking||restoringAccount)return;
 restoringAccount=true;
 const before=serial;
 try{
  const [pin,record]=await Promise.all([meta('pin'),meta(vaultKey)]);
  if(!pin||!record||active||linking||before!==serial)return;
  const session=await readSession(record);
  if(active||linking||before!==serial)return;
  if(!sameIdentity(session,pin))authFail('owner');
  active={...pin,token:session.access,oauth:true};state.destination=pin.slug;state.locked=false;state.github=true;state.temporary=false;
  report('GitHub 已登录 · 正在核对');scheduleSync(100);return {...state}
 }finally{restoringAccount=false}
}
let restoredOnce=false,restoringAccount=false;
async function resumeLogin(){
 if(restoredOnce)return;
 restoredOnce=true;
 if(isLoginHash&&callbackHash!=='#github-setup'&&callbackHash!=='#github'){
  listener({type:'progress',label:'正在核对 GitHub 账号…'});
  const query=new URLSearchParams(callbackHash.slice(1)),code=query.get('zhitu_code');
  const rec=sessionStorage.getItem(flowKey);sessionStorage.removeItem(flowKey);
  if(!rec)authFail('state');
  const {verifier,created}=JSON.parse(rec);
  if(!verifier||!created||Date.now()-created>1800000)authFail('state');
  if(query.get('zhitu_error'))authFail(query.get('zhitu_error'));
  if(!code||query.get('challenge')!==await challengeFor(verifier))authFail('proof');
  const data=await postLogin('exchange',{code,verifier});
  return link({target:data.slug,token:data.access},data)
 }
 const restored=await restoreAccount();
 if(!restored&&!active&&(callbackHash==='#github-setup'||callbackHash==='#github'))return beginLogin(callbackHash==='#github-setup'?'setup':'login');
 return restored
}

let active=null,working=null,later=null,serial=0,needsRetry=false,listener=()=>{};
const state={version:'1.2.1',github:false,connected:false,temporary:false,status:'本机保存 · 连接私库',problem:false,destination:'',locked:false};
function report(message,problem=false){
 Object.assign(state,{status:message,connected:!!active,problem});listener({type:'state',value:{...state}})
}
function scheduleSync(after=5200){
 if(!active)return;
 if(working)needsRetry=true;
 clearTimeout(later);
 report('已存本机 · 待同步');
 later=setTimeout(()=>{later=null;sync().catch(()=>{})},after)
}
async function sync(){
 if(!active)return;
 if(working){needsRetry=true;return working}
 clearTimeout(later);later=null;
 const info=active,epoch=serial;
 const ensure=()=>{if(epoch!==serial||active!==info)fail('同步已暂停')};
 const call=(...args)=>{ensure();return api(info.token,...args)};
 async function go(){
  ensure();report('正在同步…');
  const bound=await meta('pin');
  if(bound?.id!==info.id||bound.ownerId!==info.ownerId)fail('资料库已变化，请重新连接');
  if(info.oauth){await renewSession(info);ensure()}
  const me=await verify(call,info.slug,bound);ensure();
  const transport=remote(scoped(call,me),me.slug);
  const tree=await transport.list();ensure();
  const rows=await transaction(s=>s.keys('byKind','file')),names=new Map();
  for(const name of rows){const k=name.slice(2);if(isMap(k))names.set(await hash(k),k)}
  const index=await meta('index:'+me.id)||{};
  let received=0,conflicts=0,waiting=false;
  for(const id of new Set([...tree.keys(),...names.keys(),...Object.keys(index)])){
   ensure();
   if(!/^[a-f0-9]{64}$/.test(id))fail('同步索引有误');
   const base=index[id],sha=tree.get(id),known=base&&sha===base.sha;
   if(base&&!sha)fail('远端索引缺失，已保留本机数据');
   let key=names.get(id)||base?.key,cloud;
   if(sha&&!known){
    const row=await transport.read(sha);ensure();
    if(row?.schema!==1||typeof row.key!=='string'||!isMap(row.key)||clean(row.key.split('/'))!==row.key||await hash(row.key)!==id)fail('私库路径校验失败');
    if(await digest(row.data)!==row.hash)fail('远端配套文件校验失败');
    key=row.key;cloud=row.data
   }
   if(!key||await hash(key)!==id)fail('本机索引异常');
   const current=await transaction(s=>pairAt(s,key));
   const m=live(current.m),p=live(current.p);
   if(m&&(m.waiting||!m.bytes?.length||!p?.bytes?.length)){waiting=true;continue}
   if(known&&base.rev===current.rev)continue;
   const local=m?pack(m.bytes,p.bytes):null;
   const lh=await digest(local),rh=known?base.hash:await digest(cloud);
   const save=async(s,sha,hash,rev)=>{
    index[id]={key,sha,hash,rev};await s.put({k:'index:'+me.id,value:index})
   };
   const setIndex=async(sha,h)=>{
    ensure();
    await transaction(async s=>{
     ensure();const now=await pairAt(s,key);
     if(current.rev!==now.rev)needsRetry=true;
     await save(s,sha,h,current.rev)
    },true)
   };
   if(sha&&lh===rh){await setIndex(sha,lh);continue}
   if(sha&&(!known||(!m&&!current.m?.deleted))){
    if(known){
     const row=await transport.read(sha);
     if(row.key!==key||await digest(row.data)!==base.hash)fail('远端配套文件已变化');
     cloud=row.data
    }
    ensure();
    await transaction(async s=>{
     const now=await pairAt(s,key);ensure();
     if(current.rev!==now.rev){needsRetry=true;return}
     if(local&&lh!==base?.hash){
      const parts=key.split('/'),name=parts.pop().slice(0,-6).slice(0,70);
      const other=[...parts,name+' (冲突副本 '+Date.now()+'-'+id.slice(0,5)+').zhitu'].join('/');
      if(await s.get('f:'+other))fail('同名冲突，请稍后重试');
      await savePair(s,other,local);conflicts++;needsRetry=true
     }
     await savePair(s,key,cloud);
     await save(s,sha,rh,(await pairAt(s,key)).rev);
     received++
    },true);
    continue
   }
   if(!local&&(!current.m?.deleted||!base))continue;
   ensure();
   if((await transaction(s=>pairAt(s,key))).rev!==current.rev){needsRetry=true;continue}
   const next=await transport.write(id,{schema:1,key,hash:lh,data:local},sha);
   await setIndex(next,lh)
  }
  ensure();
  if(received||conflicts)listener({type:'push',note:conflicts?'已保留冲突副本，请从目录查看最新导图。':'已收到 '+received+' 份更新，请从左侧目录打开。'});
  if(waiting)report('等待 PDF 保存完成');
  else report('私库已同步 · '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}))
 }
 const attempt=async()=>{
  try{if(navigator.locks?.request)await navigator.locks.request('zhitu-sync-v1',go);else await go()}
  catch(e){if(epoch===serial){report(e.message||'已存本机，稍后重试',true);throw e}}
  finally{working=null;if(needsRetry&&active){needsRetry=false;scheduleSync(2000)}}
 };
 working=attempt();return working
}
async function keyFor(password,salt){
 const raw=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(token,password){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await keyFor(password,salt);
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(token));
 return {salt,iv,data}
}
async function unseal(secret,password){
 try{
  const key=await keyFor(password,secret.salt);
  return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:secret.iv},key,secret.data))
 }catch{fail('解锁密码不正确，请重试或重新授权。')}
}
let linking=false;
async function link({target,token,password,unlock},oauth=null){
 if(linking||working)fail('正在核对资料库，请稍等');
 linking=true;
 const start=serial;
 try{
  const pin=await meta('pin');
  if(unlock){
   const locked=await meta('locked');
   if(!locked||!pin)fail('请重新授权');
   target=pin.slug;token=await unseal(locked,password)
  }
  if(!oauth)credentials(token);
  if(!unlock&&password&&password.length<8)fail('如需记住授权，请设置至少 8 位解锁密码。');
  const call=(...args)=>api(token,...args);
  const info=await verify(call,target,pin);
  if(oauth&&!sameIdentity(info,oauth))authFail('owner');
  const branches=await call('/repos/'+info.slug+'/branches?per_page=1');
  if(!Array.isArray(branches)||!branches.length)fail('请先在私库里添加 README，完成首次提交。');
  if(oauth){
   const agreed=await listener({type:'confirmGithub',slug:info.slug});
   if(agreed!==true){listener({type:'cancelled'});return null}
   if(start!==serial)authFail('restart');
   listener({type:'progress',label:'正在保存登录…'});
  }else if(!unlock&&!confirm('连接到 '+info.slug+' 的 zhitu-sync-v1 分支？\n\n此浏览器中枝图保存的导图、图片、PDF 和删除操作都会同步。仓库内的文件未额外加密，有读取权限的人可以查看。'))return null;
  const secret=!unlock&&password?await seal(token,password):null;
  let session=null;
  if(oauth){
   try{session=await protectSession(oauth)}
   catch(e){if(!['NotSupportedError','OperationError','TypeError','DataCloneError'].includes(e.name))throw e}
  }
  const commitSession=()=>transaction(async s=>{
   const old=(await s.get('pin'))?.value;
   if(start!==serial||(old&&(old.id!==info.id||old.ownerId!==info.ownerId)))fail('浏览器已绑定其他资料库，未上传任何文件。');
   if(unlock&&!(await s.get('locked')))fail('授权已经移除，请重新连接。');
   await s.put({k:'pin',value:info});
   if(session)await s.put({k:vaultKey,value:session});else await s.del(vaultKey);
   if(!unlock){if(secret)await s.put({k:'locked',value:secret});else await s.del('locked')}
  },true);
  try{await commitSession()}catch(e){
   if(!session||!['DataCloneError','NotSupportedError'].includes(e.name))throw e;
   session=null;await commitSession()
  }
  if(start!==serial)authFail('restart');
  state.temporary=!!oauth&&!session;
  serial++;active={...info,token,oauth:!!oauth,temporary:state.temporary,until:oauth?.until};state.github=!!oauth;state.destination=info.slug;state.locked=false;
  if(session)channel?.postMessage('connected');
  if(oauth)listener({type:'signedIn',temporary:state.temporary});
  report('已连接 · 等待同步');scheduleSync(50);return {...state}
 }finally{linking=false}
}
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('zhitu-web-control-v1'):null;
function off(){
 active=null;state.github=false;state.temporary=false;serial++;needsRetry=false;clearTimeout(later);later=null;state.locked=false;
 report('本机保存 · 连接私库')
}
function reloadAccount(){
 if(restoredOnce&&!active&&!linking&&!restoringAccount)restoreAccount().catch(()=>report('登录已失效，请重新连接',true))
}
if(channel)channel.onmessage=event=>{
 if(event.data==='disconnect')off();
 if(event.data==='connected')reloadAccount()
};
async function disconnect(){
 off();sessionStorage.removeItem(flowKey);await transaction(async s=>{await s.del('locked');await s.del(vaultKey)},true);channel?.postMessage('disconnect');return {...state}
}
async function launch(){
 const pin=await meta('pin');
 state.destination=pin?.slug||'';
 if(pin&&!active&&await meta('locked')){state.locked=true;report('解锁私库同步')}
 return {...state}
}
function openLink(url){window.open(url,'_blank','noopener,noreferrer')}
async function dispatch(op,x){
 switch(op){
 case 'state':return launch();
 case 'github':return beginLogin(x);
 case 'resume':return resumeLogin();
 case 'permissions':return openLink('https://github.com/settings/installations');
 case 'disk':return disk(x);
 case 'link':return link(x);
 case 'disconnect':return disconnect();
 case 'sync':await sync();return {...state};
 case 'newRepo':return openLink('https://github.com/new?name=zhitu-data&visibility=private');
 case 'tokenPage':return openLink('https://github.com/settings/personal-access-tokens/new?name=Zhitu-Web&contents=write&expires_in=90');
 case 'author':return openLink('https://space.bilibili.com/3546900949108817');
 case 'show':case 'pdf':{
  const item=await disk({op:'read',parts:x}),pdf=op==='pdf';
  const url=URL.createObjectURL(new Blob([item.bytes],{type:pdf?'application/pdf':'application/json'}));
  const a=document.createElement('a');a.href=url;if(pdf){a.target='_blank';a.rel='noopener noreferrer'}else a.download=x.at(-1);
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);return
 }
 default:fail('暂不支持该操作')
 }
}
window.zhituWeb=Object.freeze({listen(fn){listener=fn},async call(op,payload){try{return {ok:true,value:await dispatch(op,payload)}}catch(e){return {ok:false,code:e.code,error:e.message||'未完成操作'}}}});
window.addEventListener('online',()=>scheduleSync(350));
window.addEventListener('pageshow',ev=>{if(ev.persisted){if(active?.oauth)scheduleSync(100);else reloadAccount()}});
window.addEventListener('focus',()=>{if(!active)reloadAccount();else if(!working&&!later)scheduleSync(1100)});
setInterval(()=>{if(active&&!working&&!later&&!document.hidden)sync().catch(()=>{})},180000)
})();
