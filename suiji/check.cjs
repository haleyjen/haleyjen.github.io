'use strict';
const fs=require('node:fs');
const {randomUUID}=require('node:crypto');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const url='https://haleyjen.github.io/suiji/';
const payload=fs.readFileSync(__dirname+'/index.html');
const pause=n=>new Promise(resolve=>setTimeout(resolve,n));
async function verify(){
 let live=false;
 for(let attempt=0;attempt<32;attempt++){
  try{
   const res=await fetch(url+'?release='+process.env.GITHUB_SHA,{redirect:'error',signal:AbortSignal.timeout(10000)});
   if(res.ok&&Buffer.from(await res.arrayBuffer()).equals(payload)){live=true;break}
  }catch{}
  await pause(5000)
 }
 assert(live,'public URL did not serve the expected build');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const width of [1280,390]){
   const ctx=await browser.newContext({viewport:{width,height:830},acceptDownloads:true});
   const p=await ctx.newPage(),errors=[],unexpected=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(r.resourceType()!=='document'&&/^https?:/.test(r.url()))unexpected.push(r.resourceType())});
   p.setDefaultTimeout(13000);
   const r=await p.goto(url+'?release='+process.env.GITHUB_SHA);
   assert(r.ok()&&(await r.body()).equals(payload));
   await p.locator('#secret').waitFor({state:'visible'});
   await p.fill('#secret',randomUUID());await p.click('#unlock');
   const draft=p.locator('#draft');
   await draft.waitFor({state:'visible'});
   assert(!await p.locator('#historyPanel').isVisible());
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const msg='测试备忘 '+randomUUID();
   await draft.fill(msg);await p.click('#send');
   await p.waitForFunction(()=>document.querySelector('#draft').value.length===0);
   assert(!await p.locator('#historyPanel').isVisible());
   await p.reload();await draft.waitFor({state:'visible'});
   await p.click('#historyBtn');
   await p.locator('.memo').waitFor({state:'visible'});
   assert.equal(await p.locator('.memo').textContent(),msg);
   await p.fill('#search','无结果');await p.locator('#noResults').waitFor({state:'visible'});
   await p.click('#historyBtn');await p.click('#settings');
   const download=p.waitForEvent('download');
   await p.getByText('下载加密单文件',{exact:true}).click();
   const exported=fs.readFileSync(await (await download).path(),'utf8');
   assert(!exported.includes(msg)&&exported.includes('id="suiji-box" type="application/json">{"v":2'));
   assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
   await ctx.close();console.log('PASS',width,'public access, encrypted save, reload, history, search and backup')
  }
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
