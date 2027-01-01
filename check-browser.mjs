import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { createServer } from 'node:http'
import { execFileSync } from 'node:child_process'
const site=readFileSync('dist/index.html')
const headers=Object.fromEntries(readFileSync('dist/_headers','utf8').trimEnd().split('\n').slice(1).map(line=>{const i=line.indexOf(':');return [line.slice(0,i).trim(),line.slice(i+1).trim()]}))
const server=createServer((req,res)=>{
  if(req.url!=='/'||req.method!=='GET') return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8',...headers}).end(site)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const live=process.env.CHECK_PUBLIC==='1'
const origin=live?'https://haleyjen-jingye.netlify.app':'http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({acceptDownloads:true})
page.setDefaultTimeout(18000)
const outbound=[],errors=[]
let initial=true
await page.route(/^https?:/,route=>{
  const req=route.request()
  if(initial && req.url()===origin+'/' && req.method()==='GET'){initial=false;return route.continue()}
  outbound.push(req.method()+' '+req.resourceType())
  return route.abort()
})
page.on('pageerror',e=>errors.push(String(e).slice(0,120)))
await page.addInitScript(()=>{
  // Exercise the normal browser download path. Native OS save dialogs require an interactive desktop.
  Object.defineProperty(window,'showSaveFilePicker',{value:undefined})
  window.violations=[]
  document.addEventListener('securitypolicyviolation',e=>window.violations.push([e.effectiveDirective,e.blockedURI]))
})
async function download(sel,n) {
  const [file]=await Promise.all([page.waitForEvent('download'),page.click(sel)])
  const pdf=await file.path()
  assert.equal(readFileSync(pdf).subarray(0,5).toString(),'%PDF-')
  const count=execFileSync('pdfinfo',[pdf],{encoding:'utf8'}).match(/Pages:\s+(\d+)/)[1]
  assert.equal(Number(count),n)
  console.log('PDF export passed, pages:',n)
  return pdf
}

// A small 3-page PDF. Each page has black marks in two opposite corners and in the centre.
function selectionSample() {
  const drawing='0 g 8 8 24 24 re f 208 288 24 24 re f 100 140 40 40 re f\n'
  const pageObj='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 320] /Resources << >> /Contents 6 0 R >>'
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 3 /Kids [3 0 R 4 0 R 5 0 R] >>',pageObj,pageObj,pageObj,'<< /Length '+drawing.length+' >>\nstream\n'+drawing+'endstream']
  let s='%PDF-1.4\n', xref='xref\n0 7\n0000000000 65535 f \n'
  objects.forEach((obj,i)=>{
    xref+=String(s.length).padStart(10,'0')+' 00000 n \n'
    s+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'
  })
  return {name:'frame.pdf',mimeType:'application/pdf',buffer:Buffer.from(s+xref+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+s.length+'\n%%EOF\n')}
}
async function checkFrame() {
  const sample=selectionSample()
  const settings=async (kind='margin',scope='all')=>{
    assert.equal(await page.inputValue('#selectMode'),kind)
    assert.equal(await page.inputValue('#regionOn'),scope)
  }
  async function open(){
    await page.setInputFiles('#infile',sample)
    await page.click('[data-tool="box"]')
    await settings()
  }
  await open()
  const layer=page.locator('#desk .layer:visible').first()
  await layer.waitFor()
  const {x,y,width,height}=await layer.boundingBox()
  await page.mouse.move(x+width*.24,y+height*.24)
  await page.mouse.down()
  await page.mouse.move(x+width*.76,y+height*.76,{steps:8})
  await page.mouse.up()
  await page.waitForSelector('#clipSettings')
  await settings()
  await page.click('#save')
  assert.match(await page.textContent('#outList'),/外围留白 · 3 页/)
  const pdf=await download('#doExport',3)
  for(let n=1;n<=3;n++){
    const img=execFileSync('pdftoppm',['-r','72','-gray','-f',String(n),'-l',String(n),'-singlefile',pdf])
    const header=Buffer.from('P5\n240 320\n255\n')
    assert.ok(img.subarray(0,header.length).equals(header),'Page size changed on page '+n)
    const at=(x,y)=>img[header.length+y*240+x]
    assert.ok(at(20,300)>245 && at(220,20)>245 && at(120,160)<10,'White border or centre incorrect on page '+n)
  }
  console.log('Selection passed: mouse drag, three exported pages, original dimensions, white margins, dark centre')
  await page.selectOption('#selectMode','crop')
  await page.selectOption('#regionOn','one')
  await page.click('#tabs .docTab.active button.icon')
  await page.click('#yes')
  await open()
  await page.click('#recoverLabel')
  await settings('crop','one')
  await page.keyboard.press('Escape')
  await settings()
  await page.click('#preset')
  await settings()
  await page.selectOption('#regionOn','odd')
  await page.click('#resetBox')
  await settings()
  await page.click('#preset')
  await page.selectOption('#selectMode','shot')
  await page.click('#undoAll')
  await settings()
  await page.click('#tabs .docTab.active button.icon')
  await page.waitForSelector('#home')
  console.log('Selection passed: reopen, explicit resume, Escape, preset, clear and reset')
}

try {
  const entry=await page.goto(origin)
  assert.equal(entry.status(),200)
  console.log('Chrome opened',live?'public release anonymously':'local build',entry.status())
  await page.click('#help')
  await page.click('#testEngine')
  await page.waitForFunction(()=>/^(通过|未通过)/.test(document.querySelector('#statusTest').textContent),null,{timeout:45000})
  const status=await page.textContent('#statusTest')
  console.log(status)
  assert.match(status,/^通过/)
  await page.keyboard.press('Escape')
  const pack=JSON.parse(site.toString().split('<script id="assets" type="application/json">')[1].split('</script>')[0])
  const samples=[pack.demo,pack.scanDemo]
  const files=samples.map((b,i)=>({name:'sample-'+i+'.pdf',mimeType:'application/pdf',buffer:Buffer.from(b,'base64')}))
  await checkFrame()
  await page.click('#mTabJoin')
  await page.setInputFiles('#mInput',files)
  await page.waitForFunction(()=>document.querySelectorAll('#mList .m-check:enabled').length===2)
  await page.check('#mSelectAll')
  assert.equal(await page.isChecked('#mDelete'),false)
  await page.fill('#mName','joined')
  await download('#mRun',5)
  await page.click('#mTabExtract')
  await page.setInputFiles('#xInput',files[0])
  await page.waitForFunction(()=>document.getElementById('xCount').textContent.includes('3 页'))
  await page.fill('#xRange','1,3')
  await page.click('#xApply')
  await download('#xExport',2)
  assert.deepEqual(errors,[])
  assert.deepEqual(outbound,[])
  const violations=await page.evaluate(()=>window.violations)
  if(live){
    const badge=await page.evaluate(()=>document.querySelector('script[data-nf-variant="public"]')?.src)
    const blockedBadge=violations.filter(([directive,url])=>badge && directive==='script-src-elem' && (url===badge||url===new URL(badge).origin))
    console.log('Chrome blocked public badge script',blockedBadge.length,'other CSP violations',violations.length-blockedBadge.length)
    assert.equal(violations.length,blockedBadge.length)
  }else assert.deepEqual(violations,[])
  console.log('Browser checks passed with zero HTTP requests after the initial document.')
} finally {
  console.log('Last UI status',await page.evaluate(()=>['mStat','mTitle','mResult','mRunText','xCount'].map(i=>document.getElementById(i)?.textContent?.slice(0,50))))
  console.log('HTTP attempts after load:',outbound.length,'page errors:',errors.length,errors)
  await browser.close()
  server.close()
}
