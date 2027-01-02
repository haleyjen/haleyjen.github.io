// GitHub App handshake for the personal Suiji page. No data proxy.
// D1 holds a single private app configuration. No user tokens or memo files are persisted here.
const CLIENT='https://haleyjen.github.io',HOME=CLIENT+'/suiji/',OWNER=365438169;
const PRODUCTION='https://suiji-login.haley22048.workers.dev';
const HUB='https://github.com',API='https://api.github.com';
const safe={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','X-Robots-Tag':'noindex',
 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action https://github.com; base-uri 'none'; frame-ancestors 'none'"};
const cors={...safe,'Access-Control-Allow-Origin':CLIENT,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
const cookie=(data='')=>'__Host-suiji_flow='+data+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+(data?1800:0);
const jump=(location,data='')=>new Response(null,{status:303,headers:{...safe,'Set-Cookie':cookie(data),Location:location}});
const denied=(why,state='')=>jump(HOME+'#'+new URLSearchParams({suiji_error:why,state}));
const encode=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const random=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const codeOK=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{10,512}$/.test(x);
const accessOK=x=>typeof x==='string'&&/^ghu_[A-Za-z0-9_.-]{16,1024}$/.test(x);
const refreshOK=x=>typeof x==='string'&&/^ghr_[A-Za-z0-9_.-]{16,2048}$/.test(x);
const own=u=>u?.id===OWNER&&u.type==='User'&&u.login?.toLowerCase()==='haleyjen';
const minimal=p=>p?.contents==='write'&&Object.entries(p).every(([k,v])=>k==='contents'||k==='metadata'&&v==='read'||v==='none');
function page(title,body,data=''){
 const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>随记 · '+title+'</title><style>*{box-sizing:border-box}body{margin:0;display:grid;min-height:100dvh;place-items:center;padding:20px;background:linear-gradient(#d7efff,#f6f8fc 55%);font:16px/1.75 system-ui,sans-serif;color:#1d3046}main{width:min(456px,100%);background:white;border-radius:22px;box-shadow:0 7px 30px #24548617;padding:30px}header{color:#2768ca;font-weight:650}h1{font-size:23px;margin:14px 0}p{color:#526881;overflow-wrap:anywhere}button,a{display:block;width:100%;text-align:center;background:#2879f5;border:0;font:inherit;border-radius:12px;color:white;padding:10px;cursor:pointer;text-decoration:none}footer a{font-size:14px;background:none;color:#526881;margin-top:12px}</style></head><body><main><header>随记</header><h1>'+title+'</h1>'+body+'<footer><a href="'+HOME+'">返回随记</a></footer></main></body></html>';
 return new Response(html,{headers:{...safe,'Content-Type':'text/html; charset=utf-8','Set-Cookie':cookie(data)}})
}
function readFlow(req){
 const raw=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-suiji_flow=([\w.-]+)(?:;|$)/)?.[1]||'';
 const [step,state,challenge,nonce]=raw.split('.');
 return valid(state)&&valid(challenge)&&valid(nonce)?{step,state,challenge,nonce}:null
}
function flowCookie(step,f,nonce){return [step,f.state,f.challenge,nonce].join('.')}
function registerForm(f,origin){
 const nonce=random();
 const manifest={name:'Suiji-'+nonce.slice(0,10).replace(/[^a-z0-9]/gi,'x'),url:HOME,public:false,
  description:'个人随记登录。请限制到存放加密随记的一个私有仓库。',
  default_events:[],default_permissions:{contents:'write'},request_oauth_on_install:false,
  hook_attributes:{active:false,url:origin+'/auth/unused'},redirect_url:origin+'/auth/register',
  callback_urls:[origin+'/auth/callback'],setup_url:origin+'/auth/installed',setup_on_update:true};
 return page('首次启用 GitHub 登录','<p>用自己的 GitHub 账号确认 <b>Create GitHub App</b>。安装时选 <b>Only select repositories</b>，只勾选存放随记的一个私库。</p><p>应用获得所选仓库的文件读写权限。备忘由浏览器加密后直接写入 GitHub。</p><form action="'+HUB+'/settings/apps/new?state='+nonce+'" method="post"><input type="hidden" name="manifest" value="'+encode(JSON.stringify(manifest))+'"><button>前往 GitHub 确认</button></form>',flowCookie('register',f,nonce))
}
function install(app,f){
 const nonce=random();
 return jump(HUB+'/apps/'+app.slug+'/installations/new?state='+nonce,flowCookie('install',f,nonce))
}
function authorize(app,f,origin){
 const nonce=random();
 const qs=new URLSearchParams({client_id:app.client_id,redirect_uri:origin+'/auth/callback',state:nonce,
    code_challenge:f.challenge,code_challenge_method:'S256',allow_signup:'false'});
 return jump(HUB+'/login/oauth/authorize?'+qs,flowCookie('oauth',f,nonce))
}
function stop(reason){throw Object.assign(new Error('GitHub authorization failed'),{reason})}
async function gh(path,{body=null,token=null,oauth=false}={}){
 const headers={'User-Agent':'Suiji-GitHub-Login',Accept:'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(body)headers['Content-Type']=oauth?'application/x-www-form-urlencoded':'application/json';
 const result=await fetch((oauth?HUB:API)+path,{headers,redirect:'error',method:body?'POST':'GET',
  body:body?(oauth?new URLSearchParams(body).toString():JSON.stringify(body)):undefined,signal:AbortSignal.timeout(12000)});
 if(!result.ok)stop(result.status===429?'quota':result.status===401?'token':result.status===403||result.status===404?'access':'network');
 return result.json()
}
async function configuration(db){
 if(!db)stop('setup');
 await db.prepare('CREATE TABLE IF NOT EXISTS suiji_app (id INTEGER PRIMARY KEY CHECK(id=1), app TEXT NOT NULL)').run();
 const row=await db.prepare('SELECT app FROM suiji_app WHERE id=1').first();
 return row?JSON.parse(row.app):null
}
async function finishRegistration(db,code,origin){
 const a=await gh('/app-manifests/'+encodeURIComponent(code)+'/conversions',{body:{}});
 if(!own(a.owner))stop('owner');
 if(a.external_url?.replace(/\/$/,'')!==HOME.slice(0,-1)||a.public===true||!minimal(a.permissions)||!Number.isSafeInteger(a.id)||
  !/^[a-zA-Z0-9-]{1,100}$/.test(a.slug||'')||!codeOK(a.client_id)||!codeOK(a.client_secret))stop('setup');
 // Discard the generated PEM and webhook material. This service only uses user authorization.
 const app={client_id:a.client_id,client_secret:a.client_secret,slug:a.slug,id:a.id,origin};
 const result=await db.prepare('INSERT OR IGNORE INTO suiji_app (id,app) VALUES (1,?)').bind(JSON.stringify(app)).run();
 if(result.meta.changes!==1)stop('setup');
 return app
}
async function grant(app,params,renew,origin){
 const body={client_id:app.client_id,client_secret:app.client_secret};
 if(renew){
  if(!refreshOK(params?.refresh)||Object.keys(params).length!==1)stop('token');
  Object.assign(body,{grant_type:'refresh_token',refresh_token:params.refresh})
 }else{
  if(!valid(params?.verifier)||!codeOK(params?.code)||Object.keys(params).length!==2)stop('proof');
  Object.assign(body,{code:params.code,code_verifier:params.verifier,redirect_uri:origin+'/auth/callback'})
 }
 const result=await gh('/login/oauth/access_token',{body,oauth:true});
 if(result.error||!accessOK(result.access_token))stop(renew?'token':result.error==='incorrect_client_credentials'?'client':'proof');
 const token=result.access_token,rotating=result.expires_in!=null||result.refresh_token!=null;
 if(rotating&&(!refreshOK(result.refresh_token)||!Number.isSafeInteger(Number(result.expires_in))||Number(result.expires_in)<=0))stop('token');
 const user=await gh('/user',{token});
 if(!own(user))stop('owner');
 const list=await gh('/user/installations?per_page=100',{token});
 const items=list.installations?.filter(i=>i.app_id===app.id&&!i.suspended_at&&own(i.account))||[];
 if(!items.length)stop('install');
 const inst=items[0];
 if(items.length!==1||!Number.isSafeInteger(inst.id)||inst.repository_selection!=='selected'||!minimal(inst.permissions))stop('selection');
 const selected=await gh('/user/installations/'+inst.id+'/repositories?per_page=2',{token});
 if(selected.total_count!==1||selected.repositories?.length!==1)stop('selection');
 const repo=selected.repositories[0];
 if(!repo.private||!own(repo.owner)||!Number.isSafeInteger(repo.id)||!/^[a-zA-Z0-9_.-]{1,100}$/.test(repo.name)||['.','..'].includes(repo.name))stop('notPrivate');
 const checked=await gh('/repos/'+user.login+'/'+repo.name,{token});
 if(checked.id!==repo.id||!own(checked.owner)||checked.visibility!=='private'||!checked.private||checked.archived||checked.fork||checked.disabled||checked.permissions?.push===false)stop('notPrivate');
 return json({access:token,refresh:rotating?result.refresh_token:null,expiresIn:rotating?Number(result.expires_in):null,
    id:repo.id,name:repo.name,ownerId:user.id,login:user.login})
}
async function handle(req,env){
 const {origin,pathname,searchParams:p}=new URL(req.url),method=req.method;
 if(origin!==PRODUCTION)return new Response('Not found',{status:404,headers:safe});
 const route=pathname.replace(/^\/auth\//,'');
 const post=['exchange','refresh'].includes(route);
 let f=readFlow(req);
 if(pathname==='/'&&method==='GET')return page('随记登录服务','<p>此服务仅用于 GitHub 授权。请从随记网页开始登录。</p>');
 if(!/^\/auth\/[a-z]+$/.test(pathname))return new Response('Not found',{status:404,headers:safe});
 try{
  if(post){
   if(req.headers.get('Origin')!==CLIENT)return new Response(null,{status:403,headers:safe});
   if(method==='OPTIONS')return new Response(null,{status:204,headers:cors});
   if(method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json')||Number(req.headers.get('Content-Length'))>4096)return json({error:'invalid'},400);
   const raw=await req.text();if(raw.length>4096)return json({error:'invalid'},413);
   let data;try{data=JSON.parse(raw)}catch{return json({error:'invalid'},400)}
   const app=await configuration(env.CONFIG);
   if(!app||app.origin!==origin)stop('setup');
   return await grant(app,data,route==='refresh',origin)
  }
  if(method!=='GET'||!['start','register','installed','callback','status'].includes(route))return new Response('Not found',{status:404,headers:safe});
  if(route==='start'){
   f={step:'start',nonce:'',state:p.get('state'),challenge:p.get('challenge')};
   if(!valid(f.state)||!valid(f.challenge))return jump(HOME)
  }else if(route!=='status'){
   const step={callback:'oauth',installed:'install',register:'register'}[route];
   if(!f||f.step!==step||(!(route==='installed'&&!p.has('state'))&&p.get('state')!==f.nonce))return denied('proof',f?.state);
   if(route==='callback'){
    if(!codeOK(p.get('code')))return denied('cancel',f.state);
    return jump(HOME+'#'+new URLSearchParams({suiji_code:p.get('code'),state:f.state}))
   }
  }
  const app=await configuration(env.CONFIG);
  if(app&&app.origin!==origin)stop('setup');
  if(route==='status')return json({app:'suiji-login',version:1,configured:!!app});
  if(route==='start')return !app?registerForm(f,origin):p.get('install')==='1'?install(app,f):authorize(app,f,origin);
  if(route==='register'){
   if(!codeOK(p.get('code')))return denied('cancel',f.state);
   return install(app||await finishRegistration(env.CONFIG,p.get('code'),origin),f)
  }
  if(route==='installed'&&app)return authorize(app,f,origin);
  return denied('setup',f?.state)
 }catch(err){
  const why=err?.reason||'network';
  if(post||route==='status')return json({error:why},why==='network'?502:403);
  return denied(why,f?.state)
 }
}
export default {fetch:handle};
