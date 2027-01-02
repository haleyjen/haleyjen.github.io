const {chromium}=require('playwright-core')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const url='https://haleyjen.github.io/notability/'
const local=!!process.env.LOCAL_TEST
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||execFileSync('which',['google-chrome'],{encoding:'utf8'}).trim()})
 try{
  const ctx=await browser.newContext({viewport:{width:1330,height:860}})
  const errors=[],external=[]
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)external.push(r.url().split('?')[0].slice(0,95))})
  if(local)await ctx.route(url,r=>r.fulfill({path:'dist/index.html',contentType:'text/html;charset=UTF-8'}))
  const page=await ctx.newPage()
  page.setDefaultTimeout(14000)
  const res=await page.goto(url,{timeout:45000})
  assert.equal(res.status(),200)
  assert.equal(page.url(),url)
  assert.ok((await res.body()).equals(fs.readFileSync('dist/index.html')))
  const title=page.locator('#filename')
  await page.locator('.paper canvas').first().waitFor({state:'visible'})
  assert.match(await title.innerText(),/勾股/)
  assert.equal(await page.locator('#pagen').inputValue(),'1')
  assert.equal(await page.locator('input[type=password],#privateShelf').count(),0)
  assert.equal(await page.evaluate(()=>typeof showDirectoryPicker),'function')
  console.log('PASS public page loads without sign-in and browser supports folder access')
  if(!await page.locator('.connect12').first().isVisible())await page.locator('#recentsBtn').click()
  await page.getByRole('button',{name:'选择本地文件夹',exact:true}).first().waitFor()
  // Replace only the OS picker with a real, sandboxed browser directory.
  // File writes, IndexedDB, the PDF renderer and page restoration run unmodified.
  await page.evaluate(async()=>{
   const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('数学讲义',{create:true})
   window.showDirectoryPicker=async opt=>{
    if(opt.mode!=='readwrite')throw Error('expected writable access')
    return folder
   }
  })
  await page.getByRole('button',{name:'选择本地文件夹',exact:true}).first().click()
  await page.locator('#rootName12').filter({hasText:'数学讲义'}).waitFor()
  await page.locator('#newPDF12').click()
  await page.locator('#dialog input.markInput10').fill('三角形例题')
  await page.locator('#dialog .primary').click()
  await title.filter({hasText:'三角形例题.pdf'}).waitFor()
  await page.waitForTimeout(550)
  const disk=async page=>page.evaluate(async()=>{
    const root=await (await navigator.storage.getDirectory()).getDirectoryHandle('数学讲义')
    const pdf=await (await root.getFileHandle('三角形例题.pdf')).getFile()
    const text=await pdf.text()
    return {length:pdf.size,ink:text.includes('/ZhiInkV1'),valid:text.startsWith('%PDF-')}
  })
  const prev=await disk(page)
  assert.ok(prev.valid)
  const ink=page.locator('.paper svg.layer').first()
  const before=await ink.innerHTML()
  await page.mouse.move(565,410)
  await page.mouse.down()
  await page.mouse.move(747,427,{steps:25})
  await page.mouse.up()
  await page.waitForTimeout(360)
  assert.notEqual(await ink.innerHTML(),before)
  for(let i=0;i<35&&(await disk(page)).length===prev.length;i++)await page.waitForTimeout(250)
  const post=await disk(page)
  assert.ok(post.valid&&post.ink&&post.length!==prev.length)
  console.log('PASS local directory, new PDF and automatic annotation write')
  await page.locator('#save').click()
  await page.waitForTimeout(950)
  await page.close()
  const again=await ctx.newPage()
  again.setDefaultTimeout(16000)
  await again.goto(url)
  await again.locator('#filename').filter({hasText:'三角形例题.pdf'}).waitFor()
  await again.locator('.paper svg.layer > *').first().waitFor({state:'attached'})
  assert.deepEqual(await disk(again),post)
  assert.equal(await again.locator('#rootName12').innerText(),'数学讲义')
  await require('./inputs.cjs')(again)
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  console.log('PASS reopened the local PDF with editable marks, no data or auth requests')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})

