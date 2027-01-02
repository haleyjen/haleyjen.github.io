'use strict';
const fs=require('node:fs');
const {randomUUID}=require('node:crypto');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const url='https://haleyjen.github.io/suiji/';
const published=fs.readFileSync(__dirname+'/index.html');
const staging=!published.includes('suiji.github.account')&&!published.includes("const AUTH='https://");
const payload=staging?require('./account/prepare.cjs')('https://login.example.workers.dev/auth'):published;
const auth=new URL(payload.toString('utf8').match(/const AUTH='([^']+)'/)[1]);
assert(!payload.includes('github_pat_')&&!payload.includes('id="token"'));
require('node:child_process').execFileSync(process.execPath,['--test',__dirname+'/worker/test.mjs'],{stdio:'inherit'});
const pause=n=>new Promise(resolve=>setTimeout(resolve,n));
async function verify(){
 let live=false;
 for(let attempt=0;attempt<32;attempt++){
  try{
   const res=await fetch(url+'?release='+process.env.GITHUB_SHA,{redirect:'error',signal:AbortSignal.timeout(10000)});
   if(res.ok&&Buffer.from(await res.arrayBuffer()).equals(published)){live=true;break}
  }catch{}
  await pause(5000)
 }
 assert(live,'public URL did not serve the expected build');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const width of [1280,390]){
   // The browser sees a simulated GitHub account and an isolated encrypted fixture.
   // Never issue any real API requests, even if a check fails.
   const {pbkdf2Sync,randomBytes,createCipheriv,createDecipheriv}=require('node:crypto');
   const pass=randomUUID(),token='ghu_'+randomUUID().replaceAll('-','');
   const owner={login:new URL(url).hostname.split('.')[0],type:'User',id:5};
   const repo={id:25,name:'fixture',full_name:owner.login+'/fixture',owner,private:true,visibility:'private',permissions:{push:true}};
   const path='data/suiji/notes.sjdata',base='/repos/'+repo.full_name,target=base+'/contents/'+path;
   const salt=randomBytes(16).toString('base64'),key=pbkdf2Sync(pass,Buffer.from(salt,'base64'),600000,32,'sha256');
   const aad=Buffer.from('suiji/2/memos/'+salt);
   const note=text=>({id:randomUUID(),text,created:Date.now(),updated:Date.now(),deleted:0});
   function seal(obj){
    const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);c.setAAD(aad);
    const data=Buffer.concat([c.update(JSON.stringify(obj)),c.final(),c.getAuthTag()]).toString('base64');
    return Buffer.from(JSON.stringify({format:'suiji-v3',vault:{v:2,salt,iv:iv.toString('base64'),data}}))
   }
   function decrypt(buf){
    const {format,vault:v}=JSON.parse(buf.toString('utf8'));
    assert.equal(format,'suiji-v3');assert.equal(v.salt,salt);
    const data=Buffer.from(v.data,'base64'),d=createDecipheriv('aes-256-gcm',key,Buffer.from(v.iv,'base64'));
    d.setAAD(aad);d.setAuthTag(data.subarray(-16));
    return JSON.parse(Buffer.concat([d.update(data.subarray(0,-16)),d.final()]).toString('utf8'))
   }
   const initial=note('已有记录 '+randomUUID()),other=note('另一台设备 '+randomUUID()),msg='新备忘 '+randomUUID();
   let challenge='',flowState='',rotations=0;
   let bytes=seal({notes:[initial],gone:[]}),sha=randomBytes(20).toString('hex'),puts=0,mode='',privateReads=0;
   const ctx=await browser.newContext({viewport:{width,height:830},acceptDownloads:false,serviceWorkers:'block'});
   const p=await ctx.newPage(),errors=[],unexpected=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(11000);
   await ctx.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url()),endpoint=u.pathname;
    if(req.resourceType()==='document'&&u.origin===new URL(url).origin&&u.pathname==='/suiji/')return staging?r.fulfill({body:payload,contentType:'text/html; charset=utf-8'}):r.continue();
    if(!['https:','http:'].includes(u.protocol))return r.continue();
    const send=(json={},status=200)=>r.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type,Accept','Access-Control-Allow-Methods':'GET,PUT,OPTIONS'}});
    if(u.origin===auth.origin&&endpoint===auth.pathname+'/start'){
     challenge=u.searchParams.get('challenge');flowState=u.searchParams.get('state');
     const query=new URLSearchParams({state:mode==='mismatch'?'wrong':flowState,suiji_code:randomUUID()});
     return r.fulfill({contentType:'text/html',body:'<!doctype html><script>location.replace('+JSON.stringify(url+'?release='+process.env.GITHUB_SHA+'#'+query)+')</script>'})
    }
    if(u.origin===auth.origin&&['/exchange','/refresh'].includes(endpoint.slice(auth.pathname.length))){
     if(req.method()==='OPTIONS')return send();
     const {createHash}=require('node:crypto');
     const grant=req.postDataJSON();
     if(endpoint.endsWith('/exchange')){
      if(req.method()!=='POST'||!grant.verifier||createHash('sha256').update(grant.verifier).digest('base64url')!==challenge||Object.keys(grant).length!==2){
       unexpected.push('missing proof');return send({error:'proof'},401)
      }
     }else{
      if(!grant.refresh||Object.keys(grant).length!==1)unexpected.push('refresh');
      rotations++
     }
     return send({access:token,ownerId:owner.id,id:repo.id,login:owner.login,name:repo.name,refresh:'ghr_'+randomUUID(),expiresIn:mode==='rotate'&&endpoint.endsWith('/exchange')?30:28800})
    }
    if(u.origin!=='https://api.github.com'){unexpected.push(endpoint);return r.abort()}
    if(req.method()==='OPTIONS')return send();
    if(req.headers().authorization!=='Bearer '+token){unexpected.push('auth');return send({},401)}
    if(mode==='expired')return send({},401);
    if(endpoint==='/user')return send(mode==='wrongOwner'?{...owner,login:'other-user'}:owner);
    if(endpoint==='/user/repos')return send([repo]);
    if(endpoint===base)return send(mode==='public'?{...repo,private:false,visibility:'public'}:repo);
    if(endpoint===target&&req.method()==='GET'&&u.search==='?ref=main'){
     privateReads++;
     if(mode==='missing')return send({},404);
     return send({sha,size:bytes.length,path,type:'file',encoding:'base64',content:bytes.toString('base64')})
    }
    if(endpoint===target&&req.method()==='PUT'){
     puts++;
     const payload=req.postDataJSON();
     if(payload.branch!=='main'||payload.sha!==sha||JSON.stringify(payload).includes(msg)){
      unexpected.push('unsafe write');return send({},409)
     }
     if(mode==='offline')return r.abort();
     if(mode==='conflict'){
      mode='';const doc=decrypt(bytes);doc.notes.push(other);bytes=seal(doc);sha=randomBytes(20).toString('hex');return send({},409)
     }
     bytes=Buffer.from(payload.content,'base64');sha=randomBytes(20).toString('hex');
     if(mode==='lost'){mode='';return r.abort()}
     return send({content:{path,sha}})
    }
    unexpected.push(endpoint);return r.abort()
   });
   const r=await p.goto(url+'?release='+process.env.GITHUB_SHA);
   assert(r.ok()&&(await r.body()).equals(payload));
   await p.locator('#join').waitFor({state:'visible'});
   const checkWidth=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await checkWidth();
   const login=async()=>{
    const back=p.waitForRequest(req=>req.resourceType()==='document'&&req.url().startsWith(auth.origin+'/auth/start?'));
    await p.click('#join');await back;
    await p.waitForFunction(()=>document.querySelector('#gateError')&&(!document.querySelector('#gateError').hidden||!document.querySelector('#passUI').hidden))
   };
   assert.equal(await p.locator('#join').textContent(),'使用 GitHub 登录');
   mode='mismatch';await login();assert((await p.locator('#gateError').innerText()).includes('确认'));
   mode='wrongOwner';await login();await p.locator('#gateError').waitFor({state:'visible'});
   assert(!privateReads&&!puts);
   mode='missing';await login();await p.waitForFunction(()=>document.querySelector('#gateError').textContent.includes('未找到'));
   assert(!puts);
   mode='rotate';await login();assert.equal(rotations,1);mode='';await p.fill('#secret',pass);await p.click('#unlock');
   const draft=p.locator('#draft');
   await draft.waitFor({state:'visible'});await checkWidth();
   assert(!await p.locator('#historyPanel').isVisible());
   await draft.fill(msg);
   const failWrite=async reason=>{
    mode=reason;await p.click('#send');
    await p.waitForFunction(()=>!document.querySelector('#send').disabled&&document.querySelector('#locationStatus').textContent==='未确认保存');
    assert.equal(await draft.inputValue(),msg);assert.deepEqual(decrypt(bytes).notes,[initial])
   };
   const count=privateReads;await failWrite('public');assert.equal(privateReads,count);assert.equal(puts,0);
   await failWrite('expired');assert.equal(puts,0);
   await failWrite('offline');assert.equal(puts,1);
   mode='conflict';
   const submit=async()=>{await p.click('#send');await p.waitForFunction(()=>!document.querySelector('#draft').value)};
   await submit();assert.equal(puts,3);
   const saved=decrypt(bytes);
   assert.deepEqual(saved.notes.map(n=>n.text).sort(),[initial.text,msg,other.text].sort());
   assert(!bytes.includes(msg)&&!bytes.includes(token)&&!bytes.includes(pass));
   assert(!await p.locator('#historyPanel').isVisible());
   const second=note('新设备写入 '+randomUUID());
   saved.notes.push(second);bytes=seal(saved);sha=randomBytes(20).toString('hex');
   await p.reload();await draft.waitFor({state:'visible'});await p.click('#historyBtn');
   assert.deepEqual((await p.locator('.memo').allTextContents()).sort(),saved.notes.map(n=>n.text).sort());
   await p.fill('#search','无结果');await p.locator('#noResults').waitFor({state:'visible'});
   await p.fill('#search',msg);await p.locator('.entry button').first().click();await p.getByText('编辑',{exact:true}).click();
   const edited='已修改 '+randomUUID();
   await p.fill('#editing',edited);await p.getByText('保存',{exact:true}).click();await p.locator('#dialog').waitFor({state:'hidden'});
   assert(decrypt(bytes).notes.some(n=>n.text===edited));
   await p.click('#historyBtn');await draft.fill(msg);mode='lost';await p.click('#send');
   await p.waitForFunction(()=>!document.querySelector('#send').disabled);
   assert.equal(await draft.inputValue(),msg);const before=puts;await submit();assert.equal(puts,before);
   assert.equal(decrypt(bytes).notes.filter(n=>n.text===msg).length,1);
   const state=await p.evaluate(async()=>{
    const databases=await indexedDB.databases(),db=await new Promise(resolve=>{const op=indexedDB.open('SuijiPrivateAccess');op.onsuccess=()=>resolve(op.result)});
    const grant=await new Promise(resolve=>{const q=db.transaction('session').objectStore('session').get('device');q.onsuccess=()=>resolve(q.result)});
    const stores=[...db.objectStoreNames];db.close();
    return [localStorage.length,sessionStorage.length,databases.map(b=>b.name),stores,Object.keys(grant).sort(),grant.key.extractable]
   });
   assert.deepEqual(state,[0,0,['SuijiPrivateAccess'],['session'],['data','iv','key','wrapping'],false]);
   const prior=note('旧版记录 '+randomUUID()),oldBox=JSON.parse(seal({notes:[initial,prior],gone:[]}).toString('utf8')).vault;
   await p.evaluate(async box=>{
    const db=await new Promise(resolve=>{
     const op=indexedDB.open('SuijiPublicMemo',2);
     op.onupgradeneeded=()=>op.result.createObjectStore('safe');
     op.onsuccess=()=>resolve(op.result)
    });
    await new Promise(resolve=>{
     const tx=db.transaction('safe','readwrite'),store=tx.objectStore('safe');
     store.put(box.salt,'primary');store.put({box},box.salt);
     tx.oncomplete=()=>resolve()
    });db.close()
   },oldBox);
   await p.reload();await p.click('#oldVersion');
   await p.getByPlaceholder('输入旧版本的随记密码').fill(pass);
   await p.getByText('核对记录',{exact:true}).click();
   await p.getByText('确认导入',{exact:true}).waitFor();
   assert(!decrypt(bytes).notes.some(n=>n.id===prior.id));
   await p.getByText('确认导入',{exact:true}).click();
   await p.locator('#dialog').waitFor({state:'hidden'});
   for(const item of [initial,prior])assert.equal(decrypt(bytes).notes.filter(n=>n.id===item.id).length,1);
   await p.click('#settings');await p.getByText('退出并忘记此设备',{exact:true}).click();
   await p.locator('#join').waitFor({state:'visible'});
   await login();await p.fill('#secret',pass);await p.uncheck('#remember');await p.click('#unlock');
   await draft.waitFor({state:'visible'});await p.reload();await p.locator('#join').waitFor({state:'visible'});
   await login();await p.fill('#secret',pass);await p.check('#remember');await p.click('#unlock');
   await draft.waitFor({state:'visible'});
   mode='expired';await p.reload();await p.locator('#join').waitFor({state:'visible'});
   assert(!await draft.isVisible());assert.equal(await p.locator('.memo').count(),0);
   assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
   await ctx.close();console.log('PASS',staging?'staged':'published',width,'account login, owner binding, renewals, private-only, encryption, failure recovery, cross-device, conflicts, search, edit, legacy import, opt-out and no memo persistence (simulated GitHub API)')
  }
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
