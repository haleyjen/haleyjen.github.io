// GitHub authorization for the public Zhitu editor. No map data is accepted here.
const encoder = new TextEncoder();
const b64 = buffer => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const bytes = encoded => Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
const random = () => b64(crypto.getRandomValues(new Uint8Array(32))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
function configuration(env){
 const keyName="zhitu/github/application-v1", additionalData=encoder.encode(keyName);
 async function cipher(){
  return crypto.subtle.importKey("raw",bytes(env.ZHITU_SEAL),"AES-GCM",false,["encrypt","decrypt"])
 }
 return {
  async get(name){
   if(name!=="application")throw Error('unexpected configuration key');
   const obj=await env.BUCKET.get(keyName);
   if(!obj)return null;
   const {iv,data}=await obj.json();
   const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(iv),additionalData},await cipher(),bytes(data));
   return JSON.parse(new TextDecoder().decode(plain))
  },
  async setJSON(name,record,options){
   if(name!=="application"||!options.onlyIfNew)throw Error('registration is create-only');
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const data=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData},await cipher(),encoder.encode(JSON.stringify(record)));
   const saved=await env.BUCKET.put(keyName,JSON.stringify({iv:b64(iv),data:b64(data)}),{onlyIf:{etagDoesNotMatch:"*"}});
   return {modified:!!saved}
  }
 }
}
 const SERVICE="https://zhitu-github-connect.fulldate64.chatgpt.site";
 const CLIENT="https://haleyjen.github.io",HOME=CLIENT+"/zhitu/",ENDPOINT=SERVICE+"/zhitu-auth/",CALLBACK=ENDPOINT+"callback";
 const USER=365438169,API="https://api.github.com",GITHUB="https://github.com";
 const safe={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https://github.com; frame-ancestors 'none'; base-uri 'none'","X-Robots-Tag":"noindex"};
 const cors={...safe,"Access-Control-Allow-Origin":CLIENT,"Access-Control-Allow-Methods":"POST, OPTIONS, GET","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600","Vary":"Origin"};
 const valid=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{43}$/.test(v);
 const credential=v=>typeof v==="string"&&/^[a-zA-Z0-9_.-]{12,1024}$/.test(v);
 const html=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
 const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8"}});
 const cookie=(s="")=>"__Host-zhitu_auth="+s+"; Path=/; Max-Age="+(s?1800:0)+"; Secure; HttpOnly; SameSite=Lax";
 const jump=(url,s="")=>new Response(null,{status:303,headers:{...safe,Location:url,"Set-Cookie":cookie(s)}});
 const fail=code=>jump(HOME+"#zhitu_error="+code);
 function page(title,content,flow=null,status=200){
   const body=`<!doctype html><html lang="zh-CN"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>枝图 · ${html(title)}</title><style>*{box-sizing:border-box}body{display:grid;place-items:center;margin:0;padding:22px;background:#f3f6fc;min-height:100dvh;color:#202b44;font:16px/1.65 -apple-system,system-ui,sans-serif}article{width:min(450px,100%);background:white;padding:32px;border-radius:20px;box-shadow:0 12px 36px #253e6811}header{color:#365fc2;font-weight:650;letter-spacing:2px}h1{margin:16px 0;font-size:23px}p{color:#586680}button,a{cursor:pointer;font:inherit;font-weight:550;display:block;text-align:center;text-decoration:none;border:0;border-radius:12px;background:#6149d9;color:white;width:100%;padding:11px 15px}form{margin:16px 0 0}footer a{margin-top:12px;color:#526581;background:white;font-size:14px}</style><article><header>枝图</header><h1>${html(title)}</h1>${content}<footer><a href="${HOME}">返回枝图</a></footer></article></html>`;
   return new Response(body,{status,headers:{...safe,"Content-Type":"text/html; charset=utf-8",...(flow===null?{}:{"Set-Cookie":cookie(flow)})}})
 }
 function flowOf(req){
   const raw=(req.headers.get("cookie")||"").match(/(?:^|;\s*)__Host-zhitu_auth=([\w.-]+)(?:;|$)/)?.[1]||"";
   const [step,state,challenge]=raw.split(".");
   return valid(state)&&valid(challenge)?{step,state,challenge}:null
 }
 function minimal(p){
   return p?.contents==="write"&&Object.entries(p).every(([k,level])=>k==="contents"||k==="metadata"||level==="none")
 }
 function correctApp(a){
   return a?.owner?.id===USER&&a.owner.type==="User"&&a.external_url?.replace(/\/$/,"")===HOME.slice(0,-1)&&minimal(a.permissions)&&Number.isSafeInteger(a.id)&&/^[\w-]+$/.test(a.slug||"")&&!!a.client_id&&!!a.client_secret
 }
 const opaque=v=>typeof v==="string"&&v.length>=20&&v.length<=8192&&/^[\x21-\x7e]+$/.test(v);
 const authProblem=(error,status=401)=>{
   console.info("zhitu-auth-result:"+error);
   return json({error},status)
 };
 async function github(path,{token,body,oauth=false}={}){
   const headers={Accept:"application/json","User-Agent":"Zhitu-account-login"};
   if(token)headers.Authorization="Bearer "+token;
   if(body)headers["Content-Type"]=oauth?"application/x-www-form-urlencoded":"application/json";
   const data=body?(oauth?new URLSearchParams(body).toString():JSON.stringify(body)):undefined;
   const res=await fetch((oauth?GITHUB:API)+path,{method:body?"POST":"GET",headers,body:data,redirect:"error",signal:AbortSignal.timeout(12000)});
   if(!res.ok){
     const phase=oauth?"grant":path==="/user"?"identity":path.startsWith("/user/installations?")?"installations":path.startsWith("/user/installations/")?"selection":path.startsWith("/repos/")?"dataRepo":"registration";
     console.info("zhitu-auth-http:"+phase+":"+res.status);
     throw Object.assign(Error("GitHub request failed"),{code:res.status,phase})
   }
   return res.json()
 }

function setup(challenge){
 const state=random();
 const manifest={name:"Zhitu-Sync-"+state.slice(0,8).replace(/[^a-z0-9]/gi,"x"),url:HOME,public:true,default_permissions:{contents:"write"},default_events:[],hook_attributes:{active:false,url:ENDPOINT+"disabled"},callback_urls:[CALLBACK],redirect_url:ENDPOINT+"register",setup_url:ENDPOINT+"installed",request_oauth_on_install:false,description:"登录枝图并将导图和 PDF 同步到你选择的一个个人私有仓库。请仅选择专用的资料仓库。"};
 return page("为枝图启用 GitHub 登录",`<p>首次启用仅需站点作者操作一次。请用 <b>haleyjen</b> 登录并确认 <b>Create GitHub App</b>，无需复制密钥。</p><p>安装时选 <b>Only select repositories</b>，仅勾选你存放导图的私库。该授权允许读写所选仓库内的文件。</p><form action="${GITHUB}/settings/apps/new?state=${state}" method="post"><input type="hidden" name="manifest" value="${html(JSON.stringify(manifest))}"><button>前往 GitHub 确认</button></form>`,`register.${state}.${challenge}`)
}
 function install(app,challenge){
   const state=random();
   return jump(GITHUB+"/apps/"+app.slug+"/installations/new?state="+state,`install.${state}.${challenge}`)
 }
 function authorize(app,challenge){
   const state=random();
   const qs=new URLSearchParams({client_id:app.client_id,redirect_uri:CALLBACK,state,allow_signup:"false",scope:"offline_access",code_challenge_method:"S256",code_challenge:challenge});
   return jump(GITHUB+"/login/oauth/authorize?"+qs,`oauth.${state}.${challenge}`)
 }
 async function exchange(app,params,mode){
   
   const fresh=mode==="exchange";
   if(fresh&&(!valid(params.verifier)||!credential(params.code))||!fresh&&!opaque(params.refresh))return json({error:"invalid"},400);
   // Verify the GitHub App installation, including the full repository selection,
   // before delivering a session to the initiating browser.
   const body={client_id:app.client_id,client_secret:app.client_secret,...(fresh?{code:params.code,code_verifier:params.verifier,redirect_uri:CALLBACK}:{grant_type:"refresh_token",refresh_token:params.refresh})};
   const result=await github("/login/oauth/access_token",{body,oauth:true});
   if(result.error){
     const known={incorrect_client_credentials:"client",bad_verification_code:"badCode",redirect_uri_mismatch:"redirect",bad_refresh_token:"expired",invalid_grant:"badGrant",incorrect_code_verifier:"proof",code_verifier_mismatch:"proof",unverified_user_email:"email",invalid_scope:"scopeRequest",slow_down:"slow",rate_limit_exceeded:"slow"};
     return authProblem(Object.hasOwn(known,result.error)?known[result.error]:"provider")
   }
   if(!opaque(result.access_token))return authProblem("missingAccess",502);
   const rotating=result.expires_in!=null||result.refresh_token!=null;
   if(rotating&&(!opaque(result.refresh_token)||!Number.isFinite(Number(result.expires_in))||Number(result.expires_in)<=0))return authProblem("incomplete",502);
   const token=result.access_token;

   const user=await github("/user",{token});
   if(!Number.isSafeInteger(user.id)||user.type!=="User"||!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(user.login))return authProblem("owner",403);
   const installs=await github("/user/installations?per_page=100",{token});
   const mine=installs.installations?.filter(i=>i.app_id===app.id&&!i.suspended_at)||[];
   const found=mine.find(i=>i.account?.id===user.id&&i.account?.type==="User");
   if(!found)return authProblem("install",403);
   if(installs.total_count>100||mine.length>1||!Number.isSafeInteger(found.id)||found.repository_selection!=="selected"||!minimal(found.permissions))return authProblem("selection",403);
   const selected=await github("/user/installations/"+found.id+"/repositories?per_page=2",{token});
   if(selected.total_count!==1||selected.repositories?.length!==1)return authProblem("selection",403);
   const only=selected.repositories[0];
   if(!only.private||only.owner?.id!==user.id||!Number.isSafeInteger(only.id)||!/^[a-z0-9._-]{1,100}$/i.test(only.name)||[".",".."].includes(only.name))return authProblem("private",403);
   const slug=(user.login+"/"+only.name).toLowerCase();
   const repo=await github("/repos/"+slug,{token});
   if(repo?.id!==only.id||repo.owner?.id!==user.id||repo.full_name?.toLowerCase()!==slug||repo.private!==true||repo.visibility!=="private"||repo.disabled||repo.archived||repo.permissions?.push===false)return authProblem("private",403);
   return json({access:token,refresh:rotating?result.refresh_token:null,expiresIn:rotating?Number(result.expires_in):null,slug,ownerId:user.id,id:repo.id})
 }
 async function handle(req,env){
   const blob=()=>configuration(env);
   const url=new URL(req.url),p=url.searchParams,route=url.pathname.replace(/\/$/,"").split("/").pop();
   if(url.origin!==SERVICE)return new Response("Not found",{status:404,headers:safe});
   if(url.pathname==="/"&&req.method==="GET")return page("登录枝图",'<p>授权完成后，你会自动回到枝图。你的思维导图和 PDF 由浏览器直接同步到选中的 GitHub 私库。</p><a href="'+HOME+'#github">使用 GitHub 登录</a>');
   if(!/^\/zhitu-auth\/[a-z]+$/.test(url.pathname))return new Response("Not found",{status:404,headers:safe});
   const external=["exchange","refresh"].includes(route);
   try{
     if(route==="status"&&req.method==="GET")return json({name:"zhitu-login",version:1,configured:!!(await blob().get("application",{type:"json"}))});
     if(external){
       if(req.headers.get("origin")!==CLIENT)return new Response(null,{status:403,headers:safe});
       if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
       if(req.method!=="POST"||!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"invalid"},400);
       if(Number(req.headers.get("content-length"))>10240)return json({error:"invalid"},413)
     }else if(req.method!=="GET"||!["start","register","installed","callback"].includes(route))return new Response("Not found",{status:404,headers:safe});
     const state=p.get("state"),code=p.get("code"),flow=flowOf(req);
     if(route==="callback"){
       if(!flow||flow.step!=="oauth"||flow.state!==state)return fail("state");
       if(!credential(code))return fail("cancel");
       return jump(HOME+"#zhitu_code="+encodeURIComponent(code)+"&challenge="+flow.challenge)
     }
     if(route==="start"&&!valid(p.get("challenge")))return jump(HOME);
     const store=blob(),app=await store.get("application",{type:"json"});
     if(external){
       if(!app)return json({error:"setup"},409);
       const raw=await req.text();
       if(raw.length>10240)return json({error:"invalid"},413);
       let data;try{data=JSON.parse(raw)}catch{return json({error:"invalid"},400)}
       if(!data)return json({error:"invalid"},400);
       return await exchange(app,data,route)
     }
     if(route==="start"){
       const challenge=p.get("challenge");
       if(!app)return p.get("setup")==="1"?setup(challenge):fail("setup");
       if(p.get("install")==="1")return install(app,challenge);
       return authorize(app,challenge)
     }
     if(route==="register"){
       if(!flow||flow.step!=="register"||flow.state!==state||!credential(code))return fail("state");
       if(app)return authorize(app,flow.challenge);
       const created=await github("/app-manifests/"+encodeURIComponent(code)+"/conversions",{body:{}});
       if(!correctApp(created))return fail("owner");
       const record={id:created.id,client_id:created.client_id,client_secret:created.client_secret,slug:created.slug};
       const result=await store.setJSON("application",record,{onlyIfNew:true});
       if(!result.modified)return fail("restart");
       return install(record,flow.challenge)
     }
     if(route==="installed"){
       if(!flow||flow.step!=="install"||state&&state!==flow.state||!app)return fail("restart");
       return authorize(app,flow.challenge)
     }
     return fail("restart")
   }catch(e){
     if(external){
       if(e.code===401)return authProblem(e.phase==="grant"?"client":"tokenRejected");
       if(e.code===429)return authProblem("slow",429);
       if(e.code===403||e.code===404)return authProblem(e.phase==="dataRepo"?"private":"metadata",403);
       return authProblem("network",502)
     }
     return fail("network")
   }
 }

export default {fetch: handle};
