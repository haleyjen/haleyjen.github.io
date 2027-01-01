'use strict';
const fs=require('node:fs'), path=require('node:path');
const {createHash,randomUUID}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
function fail(msg,code='EINVAL'){throw Object.assign(new Error(msg),{code})}
function atomic(file,b){
 const temp=path.join(path.dirname(file),'.'+randomUUID()+'.tmp');
 try{fs.writeFileSync(temp,b,{flag:'wx',mode:0o600,flush:true});fs.renameSync(temp,file)}
 finally{fs.rmSync(temp,{force:true})}
}
function checked(part){
 if(typeof part!=='string'||!part||part.length>210||/^[. ]|[. ]$|[\x00-\x1f<>:"/\\|?*]/.test(part)||/^(con|prn|nul|aux|com\d|lpt\d)(\.|$)/i.test(part))fail('无效的文件名');
 return part.normalize('NFC')
}
const kindFile=s=>/\.(zhitu|pdf)$/i.test(s);
function validateMap(b){
 const o=JSON.parse(b.toString('utf8'));
 if(o?.format!=='zhitu'||![1,2,3].includes(o.version)||!(o.map?.root||Array.isArray(o.map?.pages)&&o.map.pages.length))fail('导图格式有误，已跳过');
 return o
}
class Vault{
 constructor(base,onchange=()=>{}){
  this.dir=path.join(base,'枝图文件'); this.backup=path.join(base,'历史副本');this.onchange=onchange;
  for(const d of [this.dir,this.backup]){fs.mkdirSync(d,{recursive:true,mode:0o700});if(fs.lstatSync(d).isSymbolicLink())fail('资料目录不能是符号链接')}
  this.deletesFile=path.join(base,'removed.json');
  this.removed=new Set(fs.existsSync(this.deletesFile)?JSON.parse(fs.readFileSync(this.deletesFile)):[]);
 }
 mark(key,removed){
  if(this.removed.has(key)===removed)return;
  if(removed)this.removed.add(key);else this.removed.delete(key);
  atomic(this.deletesFile,JSON.stringify([...this.removed]));
 }
 locate(parts){
  if(!Array.isArray(parts)||parts.length>48)fail('无效路径');
  let f=this.dir;
  for(const s of parts){
   f=path.join(f,checked(s)); const st=fs.lstatSync(f,{throwIfNoEntry:false});
   if(st&&(st.isSymbolicLink()||(!st.isDirectory()&&(!st.isFile()||st.nlink!==1))))fail('只允许普通文件')
  }
  return f
 }
 saved(file){
  const st=fs.statSync(file,{throwIfNoEntry:false});
  return st?String(Math.trunc(st.mtimeMs))+'-'+st.size:null
 }
 check(name,b){
  if(b.length>120000000)fail('文件超过 120 MB');
  if(/\.pdf$/i.test(name)){if(b.subarray(0,5).toString()!=='%PDF-')fail('无效的 PDF')}else validateMap(b)
 }
 list(parts){
  const arr=[];
  for(const item of fs.readdirSync(this.locate(parts),{withFileTypes:true})){
   if(!item.isDirectory()&&!(item.isFile()&&kindFile(item.name)))continue;
   try{const name=checked(item.name);this.locate([...parts,name]);arr.push({name,kind:item.isDirectory()?'directory':'file'})}catch{}
  }
  return arr
 }
 request({op,parts,create,stamp,bytes}){
  const f=this.locate(parts),name=parts.at(-1);
  if(op==='list')return this.list(parts);
  if(!name)fail('根目录受保护');
  const key=parts.join('/');
  if(op==='directory'){if(create&&!fs.existsSync(f))fs.mkdirSync(f);if(!fs.statSync(f).isDirectory())fail('同名文件存在');return true}
  if(op==='remove'&&fs.statSync(f).isDirectory()){fs.rmdirSync(f);return true}
  if(!kindFile(name))fail('不支持这种文件');
  if(op==='file'&&create&&!fs.existsSync(f))fs.writeFileSync(f,'',{flag:'wx',mode:0o600});
  const st=fs.statSync(f);
  if(!st.isFile()||st.size>120000000)fail('无效文件或文件太大');
  if(op==='file')return true;
  if(op==='read')return {bytes:fs.readFileSync(f),time:Math.trunc(st.mtimeMs)};
  if(op==='write'){
   if(this.saved(f)!==stamp)fail('原文件发生变化，请重新打开');
   const b=Buffer.from(bytes);this.check(name,b);atomic(f,b);
   if(/\.zhitu$/i.test(name)){this.mark(key,false);this.onchange()}return true
  }
  if(op==='remove'){
   if(/\.zhitu$/i.test(name)){this.mark(key,true);this.onchange()}
   fs.renameSync(f,path.join(this.backup,Date.now()+'-'+randomUUID()+path.extname(name)));return true
  }
  fail('未知操作')
 }
 scan(parts=[],out=new Map()){
  for(const item of this.list(parts)){
   const a=[...parts,item.name];
   if(item.kind==='directory'){if(a.length<48)this.scan(a,out);continue}
   if(!/\.zhitu$/i.test(item.name))continue;
   const f=this.locate(a),st=fs.statSync(f);
   if(st.size===0)continue;
   if(st.size>120000000)fail('文件过大，无法同步');
   const key=a.join('/');
   out.set(hash(key),{key,hash:hash(fs.readFileSync(f))})
  }
  return out
 }
 read(key){const f=this.locate(key.split('/'));return fs.existsSync(f)?fs.readFileSync(f):null}
 replace(key,buf){
  const a=key.split('/'),f=this.locate(a);
  if(!/\.zhitu$/i.test(f))fail('无效的云端路径');
  if(buf)this.check(f,buf);
  if(buf)fs.mkdirSync(path.dirname(f),{recursive:true});
  this.locate(a);
  const id=Date.now()+'-'+randomUUID();
  if(fs.existsSync(f)){
   fs.copyFileSync(f,path.join(this.backup,id+'.zhitu'));
   const pdf=this.locate([...a.slice(0,-1),a.at(-1).replace(/\.zhitu$/i,'.pdf')]);
   if(fs.existsSync(pdf)&&fs.readFileSync(pdf).subarray(0,36).toString().startsWith('%PDF-1.5\n%枝图\n'))fs.renameSync(pdf,path.join(this.backup,id+'.pdf'))
  }
  if(buf)atomic(f,buf);else fs.rmSync(f,{force:true});
  this.mark(key,false)
 }
}
module.exports={hash,atomic,checked,fail,validateMap,Vault};
