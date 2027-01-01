const assert=require('node:assert/strict'),fs=require('node:fs');
module.exports=(w,vault,app,links)=>{
 const wc=w.webContents;let failed=false,stage='starting';
 const step=name=>{stage=name;console.log('STEP',name)};
 wc.on('will-prevent-unload',()=>fail('Close was correctly blocked while still saving at '+stage));
 const fail=e=>{if(failed)return;failed=true;console.error('SMOKE FAILED',stage,e);app.exit(2)};
 setTimeout(()=>fail('timeout'),55000);
 wc.on('preload-error',(_,p,e)=>fail(e));wc.on('did-fail-load',(_,a,b)=>fail(b));
 wc.on('console-message',d=>{if(d?.message&&d.level==='error')console.error(d.message.slice(0,330))});
 wc.once('did-finish-load',async()=>{
  try{
   const js=code=>wc.executeJavaScript(code,true);
   const wait=ms=>new Promise(r=>setTimeout(r,ms));
   async function until(fn){for(let i=0;i<90;i++){if(await fn())return;await wait(100)}throw Error('condition timed out')}
   const settle=async()=>{
    await until(()=>js(`document.querySelector('#save').getAttribute('aria-busy')==='false'`));
    await wait(320)
   };
   const reopen=async()=>{
    await settle();
    const ready=new Promise(resolve=>wc.once('did-finish-load',resolve));
    wc.reload();
    await Promise.race([ready,wait(8500).then(()=>{throw Error('reload failed')})])
   };
   step('launch and local bridge');
   await until(()=>js('document.title.includes("初中函数") && !!window.zhituMac'));
   assert.equal(await js('typeof require'),'undefined');
   const test=await js("window.zhituMac.call('disk',{op:'list',parts:[]})");assert(test.ok,JSON.stringify(test));
   step('author and donation entry');
   assert.equal(links.length,0);
   assert.equal(await js("!!document.querySelector('#tipAuthor')"),false);
   await js("document.getElementById('manage10').click()");
   assert.equal(await js('document.querySelectorAll("[data-cmd=aboutAuthor]").length'),1);
   assert(await js('document.querySelector("[data-cmd=aboutAuthor]").textContent.includes("关于作者")'));
   await js('document.querySelector("[data-cmd=aboutAuthor]").click()');
   assert(await js('document.querySelector("dialog[open]").textContent.includes("Haley Jen")'));
   assert.equal(links.length,0);
   assert.equal(await js("document.querySelector('dialog[open]').textContent.includes('打赏')"),false);
   assert.equal(await js("!!document.getElementById('tipAuthor')"),false);
   await js("document.getElementById('moreAuthor').click()");
   assert(await js("document.getElementById('tipAuthor').getBoundingClientRect().height>0"));
   assert.equal(links.length,0);
   await js("document.getElementById('moreAuthor').click()");
   assert.equal(await js("!!document.getElementById('tipAuthor')"),false);
   await js("document.getElementById('moreAuthor').click();document.getElementById('tipAuthor').click()");

   await until(()=>links.length>0);
   assert.deepEqual(links,['https://space.bilibili.com/3546900949108817']);
   await js("document.querySelector('dialog[open]').close();document.getElementById('manage10').click()");
   await js('document.querySelector("[data-cmd=version]").click()');
   assert(await js("document.querySelector('dialog[open]').textContent.includes('Mac')"));
   await js("document.querySelector('dialog[open]').close()");
   console.log('PASS: hidden until About > More, collapse and reopen, single explicit click to the specified Bilibili profile, desktop version action.');
   await js("document.getElementById('macSync').click()");
   assert(await js('!!document.getElementById("macSecret")'));
   assert.equal(await js('document.getElementById("macTarget").value'),'');
   await js("document.querySelector('dialog[open]').close();document.getElementById('upgrade').click()");
   assert(await js("document.querySelector('dialog[open]').textContent.includes('Mac')"));
   await js("document.querySelector('dialog[open]').close();document.getElementById('save').click()");
   await until(()=>vault.scan().size===1&&fs.readdirSync(vault.dir).some(t=>t.endsWith('.pdf')));
   const row=[...vault.scan().values()][0];
   const map=JSON.parse(vault.read(row.key));
   assert.equal(map.map.root.text,'初中函数');
   assert.equal(map.map.frames[0].title,'比较图像与性质');
   const pdf=vault.read(row.key.replace(/\.zhitu$/,'.pdf'));
   assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
   const report=await js("window.zhituMac.call('state')");assert(report.ok&&!report.value.connected);
   step('reload sample after all writes');await reopen();
   await until(()=>js("document.title.includes('初中函数')"));
   await js("document.getElementById('save').click()");
   await wait(1200);
   assert.equal(vault.scan().size,1);
   step('new map');await settle();await js("document.getElementById('add10').click()");
   await until(()=>js("document.getElementById('editor').hidden===false && document.activeElement.id==='editor'"));
   await js("(()=>{let e=document.getElementById('editor');e.value='七年级数学';e.dispatchEvent(new Event('input',{bubbles:true}));e.blur()})()");
   step('second map and matching PDF');await until(()=>vault.scan().size===2&&[...vault.scan().values()].every(t=>!t.waiting));
   const saved=[...vault.scan().values()].find(i=>JSON.parse(vault.read(i.key)).map.root.text==='七年级数学');assert(saved);
   assert(vault.read(saved.key.replace(/\.zhitu$/,'.pdf')).subarray(0,5).toString()==='%PDF-');
   step('reopen second document after autosave');await reopen();
   await until(()=>js("document.title.includes('七年级数学')"));
   console.log('PASS: create a second document, edit the root, auto-save both files and reopen without import.');
   console.log('PASS: launched native window, first map, local private directory, summary, PDF, reload, cloud and update settings.');
   app.exit(0)
  }catch(e){fail(e)}
 })
}
