'use strict';
const fs=require('node:fs'),path=require('node:path');
const {hash,atomic,checked,fail,validateMap}=require('./vault.cjs');
const {pack,unpack,pdfName}=require('./pairs.cjs');
const {branch,parseTarget}=require('./accounts.cjs');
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
  return Buffer.from(b.content,'base64')
 };
 const upload=async b=>(await get('/git/blobs','POST',{content:b.toString('base64'),encoding:'base64'})).sha;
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
   const meta=JSON.parse((await blob(sha)).toString());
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
   const next=await upload(Buffer.from(JSON.stringify(meta)));add(indexPath,next);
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
function decode(obj,id){
 if(obj?.schema!==1||typeof obj.key!=='string'||hash(obj.key)!==id||!obj.key.toLowerCase().endsWith('.zhitu'))fail('私库条目有误，已暂停写入');
 if(obj.key.split('/').map(checked).join('/')!==obj.key)fail('目录名称不匹配');
 const bytes=obj.data===null?null:obj.data;
 if(digest(bytes)!==obj.hash)fail('远端内容未通过校验');
 if(bytes)unpack(bytes);return bytes
}
async function reconcile(vault,index,save,remote,stop=()=>false){
 const tree=await remote.list(),local=vault.scan();
 const state={waiting:0,sent:0,received:0,conflicts:0,retry:false};
 for(const id of new Set([...tree.keys(),...local.keys(),...Object.keys(index)])){
  if(stop())fail('同步已断开');
  const l=local.get(id),base=index[id],sha=tree.get(id);
  if(l?.waiting){state.waiting++;continue}
  if(base&&!sha)fail('私库历史变动，已保留本机全部资料');
  if(base&&base.sha===sha&&l?.hash===base.hash)continue;
  if(base&&base.sha===sha&&!l&&base.hash===null){vault.mark(base.key,false);continue}
  let key=l?.key||base?.key,cloud;
  const known=base&&sha===base.sha;
  if(sha&&!known){const row=await remote.read(sha);cloud=decode(row,id);key=row.key}
  if(!key||hash(key)!==id)fail('本地索引有误');
  if(stop())fail('同步已断开');
  const bytes=vault.snapshot(key),h=digest(bytes),removed=vault.removed.has(key)&&!bytes;
  if(bytes===undefined){state.waiting++;continue}
  if((l?.hash||null)!==h||bytes?.length===0){state.retry=true;continue}
  const cloudHash=known?base.hash:digest(cloud);
  const remember=(sha,hash)=>{index[id]={key,sha,hash};save(index);if(hash===null)vault.mark(key,false)};
  if(sha&&cloudHash===h){remember(sha,h);continue}
  if(sha&&(!known||(!bytes&&!removed))){
   if(known){const row=await remote.read(sha);cloud=decode(row,id);if(stop())fail('同步已断开');if(digest(vault.snapshot(key))!==h){state.retry=true;continue}}
   if(bytes&&h!==base?.hash){
    const a=key.split('/'),name=a.pop().slice(0,-6).slice(0,64);
    const alt=[...a,name+' (冲突副本 '+Date.now()+'-'+id.slice(0,5)+').zhitu'].join('/');
    if(vault.read(alt))fail('已有冲突文件，已暂停');
    vault.replace(alt,bytes);state.conflicts++;state.retry=true
   }
   vault.replace(key,cloud);
   remember(sha,cloudHash);state.received++;continue
  }
  if(bytes)unpack(bytes);else if(!removed)continue;
  const next=await remote.write(id,{schema:1,key,hash:h,data:bytes},sha);
  remember(next,h);state.sent++
 }
 return state
}
function loadIndex(base,id){
 const file=path.join(base,'sync-'+id+'.json');
 return {index:fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):Object.create(null),save:x=>atomic(file,JSON.stringify(x))}
}
module.exports={remote,reconcile,loadIndex};
