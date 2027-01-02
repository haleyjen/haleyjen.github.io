'use strict';
const { chromium } = require('./.browser/node_modules/playwright-core');
const http = require('node:http'), fs = require('node:fs');
const assert = require('node:assert/strict');
const site = http.createServer((req,res)=>{
 const name=req.url==='/zhitu/'?'index.html':req.url.slice('/zhitu/'.length);
 if(!req.url.startsWith('/zhitu/')||!(/^(index\.html|(storage|editor)\.[a-f0-9]{12}\.js)$/).test(name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type', name.endsWith('js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
 res.end(fs.readFileSync(__dirname+'/app/'+name));
});
const branch='zhitu-sync-v1';
const owner={type:'User',login:'example',id:9};
const repo={id:125,full_name:'example/testdata',private:false,visibility:'public',owner,permissions:{push:true}};
let head='a'.repeat(40),tree='b'.repeat(40),count=0,writes=0,requests=0;
const entries=new Map(),blobs=new Map(),unexpected=[],errors=[];
const id=()=>(++count).toString(16).padStart(40,'0');
async function mock(route){
 const r=route.request(),u=new URL(r.url()),path=u.pathname,verb=r.method();
 const reply=(json,status=200)=>route.fulfill({json,status,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, POST, PATCH, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type, Accept'}});
 if(verb==='OPTIONS')return reply({});
 requests++;
 const data=r.postDataJSON();
 if(verb!=='GET')writes++;
 if(verb==='GET'&&path==='/user')return reply(owner);
 const prefix='/repos/example/testdata';
 if(verb==='GET'&&path===prefix)return reply(repo);
 if(path.startsWith(prefix+'/')&&repo.private){
  const key=path.slice(prefix.length);
  if(verb==='GET'){
   if(key==='/branches')return reply([{name:'main'}]);
   if(key==='/git/ref/heads/'+branch)return reply({object:{sha:head}});
   if(key==='/git/commits/'+head)return reply({tree:{sha:tree}});
   if(key==='/git/trees/'+tree)return reply({tree:Array.from(entries.values())});
   if(key.startsWith('/git/blobs/')&&blobs.has(key.slice(11)))return reply(blobs.get(key.slice(11)));
  }
  if(verb==='POST'){
   if(key==='/git/blobs'){
    const sha=id();blobs.set(sha,{...data,sha,size:Buffer.from(data.content,'base64').length});return reply({sha});
   }
   if(key==='/git/trees'&&data.base_tree===tree){
    for(const e of data.tree)e.sha?entries.set(e.path,e):entries.delete(e.path);
    tree=id();return reply({sha:tree});
   }
   if(key==='/git/commits'&&data.tree===tree&&data.parents[0]===head)return reply({sha:id()});
  }
  if(verb==='PATCH'&&key==='/git/refs/heads/'+branch&&data.force===false){
   head=data.sha;return reply({object:{sha:head}});
  }
 }
 unexpected.push([verb,path]);return reply({},404);
}
async function disk(page){
 return page.evaluate(async()=>{
  const maps=[];
  const io=async (op,parts)=>{const r=await window.zhituWeb.call('disk',{op,parts});if(!r.ok)throw Error(r.error);return r.value};
  async function scan(parts){
   for(const item of await io('list',parts)){
    if(item.kind==='directory'){await scan([...parts,item.name]);continue}
    if(!item.name.endsWith('.zhitu'))continue;
    const m=await io('read',[...parts,item.name]);
    let pdf=false;
    try{const p=await io('read',[...parts,item.name.slice(0,-6)+'.pdf']);pdf=new TextDecoder().decode(p.bytes.slice(0,5))==='%PDF-'}catch{}
    if(m.bytes.length){const x=JSON.parse(new TextDecoder().decode(m.bytes)).map;maps.push({title:x.root.text,summary:x.frames?.[0]?.title,pdf})}
   }
  }
  await scan([]);return maps.sort((a,b)=>a.title.localeCompare(b.title));
 });
}
async function until(fn,label){
 for(let i=0;i<110;i++){if(await fn())return;await new Promise(r=>setTimeout(r,160))}
 throw Error(label+' timed out');
}
async function run(){
 await new Promise(resolve=>site.listen(0,'127.0.0.1',resolve));
 let exchangeCount=0,refreshCount=0; const loginOrigin='https://zhitu-github-connect.fulldate64.chatgpt.site';
 const url=process.env.LIVE_URL||'http://127.0.0.1:'+site.address().port+'/zhitu/';
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-gpu']});
 try{
  async function open(width=1440){
   const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
   await ctx.route('**/*',route=>{
    const u=route.request().url();
    if(u.startsWith(url)&&route.request().method()==='GET')return route.continue();
    if(u.startsWith('https://api.github.com/'))return mock(route);
    if(u.startsWith(loginOrigin+'/zhitu-auth/')&&!process.env.LIVE_URL){
     const req=route.request(),uri=new URL(u);
     const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'};
     if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
     if(uri.pathname.endsWith('/start')){
       const proof=uri.searchParams.get('challenge');
       assert.equal(proof.length,43);
       return route.fulfill({status:303,headers:{Location:url+'#zhitu_code='+('d'.repeat(25))+'&challenge='+proof}})
     }
     if(uri.pathname.endsWith('/refresh')){
      assert.equal(req.method(),'POST');assert(req.postDataJSON().refresh.startsWith('ghr_'));refreshCount++;
      return route.fulfill({status:200,headers,json:{access:'ghu_'+'y'.repeat(45),expiresIn:28800,refresh:'ghr_'+'y'.repeat(45),ownerId:owner.id,slug:repo.full_name,id:repo.id}})
     }
     if(uri.pathname.endsWith('/exchange')){
      assert.equal(req.postDataJSON().verifier.length,43);exchangeCount++;
      // Force renewal on the first sign-in. The per-tab fallback deliberately keeps only the access token.
      const expiresIn=exchangeCount===1?60:28800;
      return route.fulfill({status:200,headers,json:{access:'ghu_'+'x'.repeat(45),expiresIn,refresh:'ghr_'+'x'.repeat(45),ownerId:owner.id,slug:repo.full_name,id:repo.id}})
     }
    }
    unexpected.push(u.slice(0,80));return route.abort()
   });
   const p=await ctx.newPage();p.setDefaultTimeout(12500);
   p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.stack?.slice(0,390))});
   p.on('console',m=>{if(m.type()==='error')console.warn('browser',m.text().slice(0,180))});
   p.on('dialog',d=>d.type()==='confirm'&&d.message().includes('连接到 example/testdata 的 zhitu-sync-v1 分支？')?d.accept():d.dismiss());
   const nav=await p.goto(url);
   assert.equal(nav.status(),200);assert.equal(p.url(),url);
   await p.waitForFunction(()=>document.title.includes('初中函数')&&window.zhituWeb);
   return p
  }
  const page=await open();
  const state=async (p=page)=>(await p.evaluate(()=>window.zhituWeb.call('state'))).value;
  const side=async p=>{if(!await p.locator('#side10').isVisible())await p.click('#directory');await p.locator('#macSync').waitFor()};
  const call=async(p,op,x)=>p.evaluate(([op,x])=>window.zhituWeb.call(op,x),[op,x]);
  const ready=async p=>{await p.waitForFunction(()=>document.querySelector('#save').getAttribute('aria-busy')==='false');await p.waitForTimeout(450)};
  assert.equal((await state()).connected,false);assert.deepEqual(await disk(page),[]);
  await side(page);await page.click('#manage10');await page.click('[data-cmd=aboutAuthor]');
  assert.equal(await page.locator('#tipAuthor').count(),0);
  await page.click('#moreAuthor');assert(await page.locator('#tipAuthor').isVisible());
  await page.keyboard.press('Escape');
  await page.click('#macSync');assert(await page.locator('#startGithub').isVisible());assert.equal(await page.locator('#macSecret').count(),0);await page.click('#manualGithub');assert.equal(await page.inputValue('#macTarget'),'');
  await page.keyboard.press('Escape');
  await page.click('#upgrade');assert.match(await page.innerText('dialog[open]'),/网页版/);
  await page.keyboard.press('Escape');
  console.log('PASS: no login, opens the editor directly, author support hidden behind About and More');
  await page.click('#save');
  await until(async()=> (await disk(page))[0]?.pdf,'first PDF');
  assert.deepEqual(await disk(page),[{title:'初中函数',summary:'比较图像与性质',pdf:true}]);
  await ready(page);await page.reload();await page.waitForFunction(()=>document.title.includes('初中函数'));
  await side(page);await page.click('#add10');
  await page.locator('#editor').fill('七年级数学');await page.locator('#editor').press('Enter');
  await until(async()=>{const x=await disk(page);return x.length===2&&x.every(t=>t.pdf)&&x.some(t=>t.title==='七年级数学')},'second pair');
  await ready(page);await page.reload();await page.waitForFunction(()=>document.title.includes('七年级数学'));
  assert.equal(requests,0);assert.deepEqual(unexpected,[]);
  console.log('PASS: save, new map, edit, automatic paired PDF, reload and restore, no external API calls');
  if(process.env.LIVE_URL){
   const mobile=await open(390);await side(mobile);
   assert.equal(await mobile.locator('#macSync').isVisible(),true);
   assert.deepEqual(await disk(mobile),[]);assert.deepEqual(errors,[]);
   console.log('PASS: live mobile-width navigation, new session empty');return
  }

  const token='github_'+'pat_'+'x'.repeat(50),password='test-unlock-only';
  const link={target:'testdata',token,password};
  assert.equal((await call(page,'link',{...link,target:'other/testdata'})).ok,false);
  assert.equal((await call(page,'link',link)).ok,false);assert.equal(writes,0);
  repo.private=true;repo.visibility='private';
  await side(page);await page.click('#macSync');await page.click('#manualGithub');
  await page.fill('#macTarget',link.target);await page.fill('#macSecret',token);
  await page.fill('#webPassword',password);await page.click('dialog[open] .primary');
  const synced=async p=>until(async()=>{
   const status=await state(p);
   if(status.problem)throw Error(status.status+' '+JSON.stringify(unexpected));
   if(await p.locator('dialog[open] h3').count()&&await p.locator('dialog[open] h3').innerText()==='GitHub 登录')throw Error(await p.locator('dialog[open] p').first().innerText());
   return status.status.startsWith('私库已同步')
  },'sync');
  await synced(page);
  assert.equal([...entries.keys()].filter(k=>k.endsWith('.zhitu')).length,2);
  assert.equal([...entries.keys()].filter(k=>k.endsWith('.pdf')).length,2);
  assert.equal([...entries.keys()].filter(k=>k.startsWith('index/')).length,2);
  assert(!await page.evaluate(t=>(JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+document.documentElement.innerHTML).includes(t),token));
  await page.reload();await page.waitForFunction(()=>document.title.includes('七年级数学'));
  assert((await state()).locked);assert(!(await state()).connected);
  assert(!(await call(page,'link',{unlock:true,password:'incorrect'})).ok);
  assert((await call(page,'link',{unlock:true,password})).ok);await synced(page);
  assert((await call(page,'disconnect')).ok);
  assert(!(await state()).locked);assert(!(await state()).connected);
  const second=await open(390);await side(second);
  assert.deepEqual(await disk(second),[]);const countBefore=writes;
  assert((await call(second,'link',{target:link.target,token})).ok);await synced(second);
  assert.deepEqual(await disk(second),await disk(page));assert.equal(writes,countBefore);
  const third=await open();await side(third);
  const sibling=await third.context().newPage();
  await sibling.goto(url);await side(sibling);
  await sibling.click('#macSync');await sibling.locator('#startGithub').waitFor();
  await third.bringToFront();await third.click('#macSync');await third.click('#startGithub');
  await until(()=>exchangeCount===1,'oauth exchange');
  await third.locator('#ghConfirm').waitFor();
  assert.equal(await third.innerText('#ghAccount b'),repo.full_name);
  assert.equal((await state(third)).connected,false);
  await third.click('#ghConfirm');
  const visibleLogin=async p=>{
   await p.waitForFunction(()=>document.querySelector('#macSyncText').textContent.startsWith('已登录'));
   await p.waitForFunction(()=>document.querySelector('#macSyncText').textContent.includes('已同步'));
   assert(!(await p.locator('#macSync').isDisabled()));
   assert.equal(await p.locator('dialog[open]').count(),0)
  };
  await visibleLogin(third);await synced(third);await visibleLogin(sibling);
  console.log('PASS: in-app confirmation updates the visible sidebar on both tabs and closes the sign-in panel');
  assert.equal(new URL(third.url()).hash,'');assert.deepEqual(await disk(third),await disk(page));
  assert.equal(writes,countBefore);await third.reload();await third.waitForFunction(()=>!!window.zhituWeb);
  await synced(third);await visibleLogin(third);assert.equal(exchangeCount,1);assert.equal(writes,countBefore);
  const bookmarked=await third.context().newPage();
  await bookmarked.goto(url+'#github-setup');await visibleLogin(bookmarked);
  assert.equal(exchangeCount,1);
  assert.equal(refreshCount,1);assert.equal((await state(third)).github,true);await call(third,'disconnect');await third.reload();
  await third.waitForFunction(()=>!!window.zhituWeb);await third.waitForTimeout(380);assert(!(await state(third)).connected);
  await sibling.waitForFunction(()=>document.getElementById('macSyncText').textContent==='GitHub 登录');
  const fourth=await open(390);
  await side(fourth);await fourth.click('#macSync');await fourth.click('#startGithub');
  await fourth.click('#ghCancel');
  assert.equal(await fourth.innerText('#macSyncText'),'GitHub 登录');
  assert(!(await state(fourth)).connected);
  assert.deepEqual(await disk(fourth),[]);
  await fourth.context().addInitScript(()=>{
   const put=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(row,...rest){
    if(row?.k==='github.session.v1')throw new DOMException('Unsupported key','DataCloneError');
    return put.call(this,row,...rest)
   }
  });
  await side(fourth);await fourth.click('#macSync');await fourth.click('#startGithub');
  await fourth.click('#ghConfirm');
  await synced(fourth);
  assert((await state(fourth)).temporary);
  assert.match(await fourth.innerText('#macSyncText'),/本次已登录/);
  await fourth.reload();await fourth.waitForFunction(()=>!!window.zhituWeb);await fourth.waitForTimeout(380);
  assert(!(await state(fourth)).connected);
  assert.equal(writes,countBefore);
  console.log('PASS: cancel, mobile confirmation, per-tab sign-in if browser refuses persistent CryptoKeys, no duplicate uploads');
  console.log('PASS: simulated GitHub sign-in returns to editor, private maps restored, automatic refresh, reload session, sign out');
  repo.private=false;repo.visibility='public';
  assert(!(await call(second,'sync')).ok);assert.equal(writes,countBefore);
  assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
  console.log('PASS: mocked private repo upload and recovery in a second browser, encrypted unlock and removal, reject public and other-owner repositories, mobile navigation');
 }finally{await browser.close()}
}
run().catch(e=>{console.error('FAILED',e);process.exitCode=1}).finally(()=>site.close());
