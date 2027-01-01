'use strict';
const {Vault,fail,hash,atomic,validateMap}=require('./vault.cjs');
const fs=require('node:fs'),path=require('node:path');
const pdfName=k=>k.replace(/\.zhitu$/i,'.pdf');
function pack(map,pdf){
 validateMap(map);
 if(!pdf?.subarray(0,42).toString().startsWith('%PDF-1.5\n%枝图\n'))fail('未找到对应的枝图 PDF，已暂停本图同步');
 if(map.length>95000000||pdf.length>95000000)fail('单个文件超过 95 MB，请拆分后同步');
 const n=Buffer.alloc(4);n.writeUInt32BE(map.length);return Buffer.concat([n,map,pdf])
}
function unpack(b){
 if(!b||b.length<6)fail('云端文件损坏');
 const end=b.readUInt32BE(0)+4;
 if(end>=b.length)fail('云端缺少配套 PDF');
 const map=b.subarray(4,end),pdf=b.subarray(end);
 if(!pack(map,pdf).equals(b))fail('同步文件损坏');return {map,pdf}
}
class PairVault extends Vault{
 constructor(base,changed){
  super(base,changed);
  this.pendingFile=path.join(base,'waiting-for-pdf.json');
  this.pending=new Set(fs.existsSync(this.pendingFile)?JSON.parse(fs.readFileSync(this.pendingFile)):[]);
  this.todo=path.join(base,'pair-recovery');
  fs.mkdirSync(this.todo,{recursive:true,mode:0o700});
  for(const filename of fs.readdirSync(this.todo).filter(x=>/^[a-f0-9]{64}\.json$/.test(x))){
   const {key,hash:sum}=JSON.parse(fs.readFileSync(path.join(this.todo,filename)));
   if(hash(key)+'.json'!==filename)fail('本机恢复记录有误');
   const b=sum?fs.readFileSync(path.join(this.todo,hash(key)+'.pair')):null;
   if(sum&&sum!==hash(b))fail('本机恢复记录不完整');
   this.finishPair(key,b)
  }
 }
 wait(key,on){
  if(this.pending.has(key)===on)return;
  if(on)this.pending.add(key);else this.pending.delete(key);
  atomic(this.pendingFile,JSON.stringify([...this.pending]))
 }
 request(r){
  if(r.op!=='write'&&r.op!=='remove')return super.request(r);
  const k=r.parts.join('/'),map=/\.zhitu$/i.test(k);
  if(map&&r.op==='write'){
   const before=this.pending.has(k);this.wait(k,true);
   try{return super.request(r)}catch(e){this.wait(k,before);throw e}
  }
  const result=super.request(r);
  if(map)this.wait(k,false);
  if(/\.pdf$/i.test(k)&&r.op==='write'){this.wait(k.slice(0,-4)+'.zhitu',false);this.onchange()}
  return result
 }
 snapshot(k){
  const map=this.read(k);if(!map)return null;
  if(this.pending.has(k)||!map.length)return undefined;
  const pdf=this.read(pdfName(k));if(!pdf?.length)return undefined;
  return pack(map,pdf)
 }
 scan(parts=[],out){
  if(out)return super.scan(parts,out);
  const set=super.scan(parts,new Map());
  for(const entry of set.values()){
   const b=this.snapshot(entry.key);entry.waiting=!b;entry.hash=b?hash(b):null
  }
  return set
 }
 replace(key,b){
  if(!/\.zhitu$/i.test(key))fail('无效的同步名称');
  this.locate(key.split('/'));this.locate(pdfName(key).split('/'));
  const file=path.join(this.todo,hash(key));
  if(b){unpack(b);atomic(file+'.pair',b)}
  atomic(file+'.json',JSON.stringify({key,hash:b?hash(b):null}));
  this.finishPair(key,b)
 }
 finishPair(key,b){
  const file=path.join(this.todo,hash(key));
  if(b){
   const {map,pdf}=unpack(b);super.replace(key,map);
   atomic(this.locate(pdfName(key).split('/')),pdf)
  }else super.replace(key,null);
  this.wait(key,false);fs.rmSync(file+'.json',{force:true});fs.rmSync(file+'.pair',{force:true})
 }
}
module.exports={PairVault,pack,unpack,pdfName};
