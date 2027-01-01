const fs=require('node:fs'), path=require('node:path'), os=require('node:os'),assert=require('node:assert/strict');
const {pack,unpack,PairVault}=require('./pairs.cjs');
const {hash,Vault}=require('./vault.cjs');
const {verify,verifyConnection,scoped}=require('./accounts.cjs');
const {reconcile,remote}=require('./sync.cjs');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'zhitu-test-'));
const map=t=>Buffer.from(JSON.stringify({format:'zhitu',version:1,map:{root:{text:t,kids:[]}}}));
const pdf=t=>Buffer.from('%PDF-1.5\n%枝图\n'+t+'\n%%EOF');
const make=t=>pack(map(t),pdf(t));
const data=new Map(),bySha=new Map();
const transport={
 list:async()=>new Map(data),read:async k=>bySha.get(k),
 async write(k,value,base){assert.equal(base,data.get(k));const sha=hash(JSON.stringify(value));data.set(k,sha);bySha.set(sha,value);return sha}
};
function computer(id){
 const v=new PairVault(path.join(root,id)),idx={};
 return {v,idx,sync:(api=transport)=>reconcile(v,idx,()=>{},api)}
}
async function test(){
 const a=computer('a'),b=computer('b'),f='初一/代数.zhitu';
 for(const name of ['../a.zhitu','foo/../a.zhitu','/root.zhitu','a.txt','a\\b.zhitu','file. /a.zhitu'])assert.throws(()=>a.v.replace(name,make('bad')));
 const outside=path.join(root,'other');fs.mkdirSync(outside);fs.symlinkSync(outside,path.join(a.v.dir,'外部'));
 assert.throws(()=>a.v.replace('外部/abc.zhitu',make('bad')));
 assert.throws(()=>a.v.request({op:'remove',parts:[]}));
 assert.throws(()=>a.v.replace(f,Buffer.from('corrupt')));
 a.v.replace(f,make('初一'));
 assert.equal((await a.sync()).sent,1);assert.equal((await b.sync()).received,1);
 assert.deepEqual(b.v.snapshot(f),make('初一'));assert.deepEqual(b.v.read('初一/代数.pdf'),pdf('初一'));assert.equal((await a.sync()).sent,0);
 a.v.replace(f,make('A'));b.v.replace(f,make('B'));
 await a.sync();const c=await b.sync();
 assert.equal(c.conflicts,1);assert.deepEqual(b.v.snapshot(f),make('A'));
 assert([...b.v.scan().values()].some(v=>v.hash===hash(make('B'))&&v.key.includes('冲突副本')));
 await b.sync();await a.sync();assert.equal(a.v.scan().size,2);
 a.v.request({op:'remove',parts:f.split('/')});await a.sync();await b.sync();assert.equal(b.v.snapshot(f),null);assert.equal(b.v.read('初一/代数.pdf'),null);
 b.v.replace(f,make('恢复'));await b.sync();await a.sync();assert.deepEqual(a.v.snapshot(f),make('恢复'));
 a.v.replace(f,make('离线'));await assert.rejects(a.sync({...transport,list:async()=>{throw Error('offline')}}));assert.deepEqual(a.v.snapshot(f),make('离线'));
 await a.sync();await b.sync();assert.deepEqual(b.v.snapshot(f),make('离线'));
 b.v.replace(f,make('并发写入'));await b.sync();
 await a.sync({...transport,read:async sha=>{a.v.replace(f,make('未同步修改'));return bySha.get(sha)}});
 assert.deepEqual(a.v.snapshot(f),make('未同步修改'));assert.equal((await a.sync()).conflicts,1);
 const req={op:'write',parts:f.split('/'),bytes:make('changed'),stamp:'stale'};assert.throws(()=>a.v.request(req));
 const who={login:'demo-user',id:123,type:'User'};
 const repo={private:true,visibility:'private',full_name:'demo-user/notes',owner:who,id:456,permissions:{push:true}};
 const expected={id:456,slug:'demo-user/notes',ownerId:123};
 const responses=(record=repo,person=who)=>async u=>u==='/user'?person:record;
 assert.deepEqual(await verify(responses(),'notes'),expected);
 assert.deepEqual(await verify(responses(),'Demo-User/Notes',expected),expected);
 const second={login:'second-user',type:'User',id:128};
 assert.deepEqual(await verify(responses({...repo,owner:second,id:888,full_name:'second-user/notes'},second),'notes'),{ownerId:128,id:888,slug:'second-user/notes'});
 for(const name of ['../other','/repo','other/notes','https://example.org','a/b/c','a/..','bad?name','bad#value','..'])await assert.rejects(verify(responses(),name));
 for(const bad of [{private:false},{visibility:'public'},{visibility:'internal'},{owner:{...who,id:78}},{owner:{...who,type:'Organization'}},{permissions:{push:false}},{id:801},{archived:true},{full_name:'somebody/notes'}]){
  await assert.rejects(verify(responses({...repo,...bad}),'notes',expected));
 }
 await assert.rejects(verify(responses(repo,{...who,id:700}),'notes',expected));
 const log=[];
 let visible=false;
 const bound=scoped(async (route,method)=>{if(route==='/repos/demo-user/notes')return visible?{...repo,private:false}:repo;log.push([route,method]);return {}},expected);
 await assert.rejects(bound('/repos/demo-user/another/git/blobs','POST',{}));
 await assert.rejects(bound('/repos/demo-user/notes/git/refs/heads/main','PATCH',{force:false}));
 await assert.rejects(bound('/repos/demo-user/notes/git/refs','POST',{ref:'refs/heads/main'}));
 await assert.rejects(bound('/repos/demo-user/notes/git/refs/heads/zhitu-sync-v1','PATCH',{force:true}));
 assert.equal(log.length,0);
 await bound('/repos/demo-user/notes/git/blobs','POST',{});
 visible=true;
 await assert.rejects(bound('/repos/demo-user/notes/git/blobs','POST',{}));
 assert.equal(log.length,1);
 const dir=path.join(root,'binding');fs.mkdirSync(dir);
 const withRefs=branches=>async route=>route.includes('/branches?')?branches:responses()(route);
 await assert.rejects(verifyConnection(withRefs([]),'notes',dir));
 assert.deepEqual(await verifyConnection(withRefs([{name:'main'}]),'notes',dir),expected);
 fs.writeFileSync(path.join(dir,'sync-111.json'),'{}');
 await assert.rejects(verifyConnection(withRefs([{name:'main'}]),'notes',dir));
 await assert.rejects(remote(async u=>u.includes('/ref/')?{object:{sha:'abc'}}:{tree:[],truncated:true},expected.slug).list());
 console.log('PASS: two owners, private repository identity, previous library pin, visibility changes, branch scope and empty-repo rejection.');
 await gitPairTest();console.log('PASS: filesystem, access, offline, conflict, simultaneous writes, delete, restore, history, validation.');
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(root,{recursive:true,force:true}))

async function gitPairTest(){
 const a=computer('git-a'),b=computer('git-b');
 const blobs=new Map(),trees=new Map([['first',[]]]),commits=new Map([['initial','first']]);
 let head='initial',interrupt=true,refWrites=0;
 async function stub(url,method='GET',body){
  const route=url.split('/git/')[1],id=route.split('/').pop().split('?')[0];
  if(route.startsWith('ref/heads'))return {object:{sha:head}};
  if(route.startsWith('commits/'))return {tree:{sha:commits.get(id)}};
  if(route.startsWith('trees/'))return {tree:trees.get(id)};
  if(route==='blobs'){
   const buf=Buffer.from(body.content,'base64');
   if(interrupt&&buf.toString().startsWith('%PDF-'))throw Error('simulated network disconnect');
   const sha=hash(buf);blobs.set(sha,{...body,sha,size:buf.length});return {sha}
  }
  if(route.startsWith('blobs/'))return blobs.get(id);
  if(route==='trees'){
   assert.equal(body.base_tree,commits.get(head));const tree=new Map(trees.get(body.base_tree).map(v=>[v.path,v]));
   for(const row of body.tree)if(row.sha)tree.set(row.path,row);else tree.delete(row.path);
   const sha=hash(JSON.stringify([...tree.values()]));trees.set(sha,[...tree.values()]);return {sha}
  }
  if(route==='commits'){
   assert.deepEqual(body.parents,[head]);const sha='commit-'+commits.size;commits.set(sha,body.tree);return {sha}
  }
  if(route.startsWith('refs/heads/')){
   assert.equal(body.force,false);assert.equal(method,'PATCH');refWrites++;head=body.sha;return {object:{sha:head}}
  }
  throw Error(route)
 }
 const k='三角形.zhitu',p='三角形.pdf';
 function write(key,bytes){
  a.v.request({op:'file',parts:[key],create:true});
  const stamp=a.v.saved(a.v.locate([key]));
  a.v.request({op:'write',parts:[key],bytes,stamp})
 }
 write(k,map('勾股'));assert.equal((await a.sync(remote(stub,'demo-user/notes'))).waiting,1);assert.equal(refWrites,0);
 write(p,pdf('勾股'));await assert.rejects(a.sync(remote(stub,'demo-user/notes')),/disconnect/);assert.equal(refWrites,0);
 interrupt=false;await a.sync(remote(stub,'demo-user/notes'));assert.equal(refWrites,1);
 assert.deepEqual(trees.get(commits.get(head)).map(t=>t.path).filter(t=>t.startsWith('maps/')).sort(),['maps/'+p,'maps/'+k]);
 await b.sync(remote(stub,'demo-user/notes'));assert.deepEqual(b.v.read(k),map('勾股'));assert.deepEqual(b.v.read(p),pdf('勾股'));
 write(k,map('修订'));await a.sync(remote(stub,'demo-user/notes'));assert.equal(refWrites,1);
 write(p,pdf('修订'));await a.sync(remote(stub,'demo-user/notes'));await b.sync(remote(stub,'demo-user/notes'));assert.equal(refWrites,2);
 assert.deepEqual(b.v.read(p),pdf('修订'));assert.deepEqual(b.v.read(k),map('修订'));
 a.v.request({op:'remove',parts:[k]});await a.sync(remote(stub,'demo-user/notes'));await b.sync(remote(stub,'demo-user/notes'));
 assert.equal(b.v.read(p),null);assert.equal(b.v.read(k),null);
 console.log('PASS: synchronized native map + readable PDF in one commit; verified incomplete upload, lost network, update, remote restore and delete.');
}
