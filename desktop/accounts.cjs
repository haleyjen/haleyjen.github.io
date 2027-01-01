'use strict';
const fs=require('node:fs');
const {fail}=require('./vault.cjs');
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
 credentials(token);
 const url=new URL(route,'https://api.github.com');
 if(url.origin!=='https://api.github.com'||url.username||url.password||url.hash||url.pathname+url.search!==route||!(route==='/user'||/^\/repos\/[\w-]+\/[\w.-]+(?:\/(?:branches|git\/[a-z0-9/_-]+))?(?:\?[a-z0-9_=&]+)?$/i.test(route)))fail('无效的私库请求');
 const opts={method,redirect:'error',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'User-Agent':'ZhituDesktop','Content-Type':'application/json'},signal:AbortSignal.timeout(45000)};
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
function guardExisting(base,identity){
 const ids=fs.readdirSync(base).map(f=>/^sync-(\d+)\.json$/.exec(f)?.[1]).filter(Boolean);
 if(ids.some(id=>id!==String(identity.id)))fail('这份本机资料曾连接另一私库。为避免混合资料，请重新连接原来的私库。')
}
async function verifyConnection(call,name,base){
 const info=await verify(call,name);guardExisting(base,info);
 const branches=await call('/repos/'+info.slug+'/branches?per_page=1');
 if(!Array.isArray(branches)||!branches.length)fail('仓库还没有提交，请先在 GitHub 添加 README 文件，再回来连接。');
 return info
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
module.exports={api,branch,verify,verifyConnection,guardExisting,scoped,credentials,parseTarget};
