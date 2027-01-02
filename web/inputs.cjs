const assert=require('node:assert/strict')

// Use Chromium's pen and mouse sources (real capture, raw batches and
// compatibility events). Replay driver boundary events separately.
module.exports=async function checkInputs(page){
 const c=await page.context().newCDPSession(page)
 const send=(type,x,y,buttons=0,pointerType='pen')=>c.send('Input.dispatchMouseEvent',{
  type,x,y,buttons,pointerType,force:buttons?.55:0,
  button:type==='mouseMoved'?'none':'left',clickCount:type==='mouseMoved'?0:1
 })
 const tip=()=>page.locator('#ring').evaluate(n=>{
  const m=new DOMMatrix(n.style.transform.split(' translate(')[0])
  return n.hidden?null:[Math.round(m.m41),Math.round(m.m42)]
 })
 const paper=page.locator('.paper').first()
 const bounds=await paper.boundingBox()
 const x=Math.round(bounds.x+bounds.width*.39),y=Math.round(Math.max(0,bounds.y)+194)
 const count=()=>paper.evaluate(n=>n.pg.ink.length)
 const before=await count()
 await send('mousePressed',x,y,1)
 await send('mouseMoved',x+5,y+6,1)
 await send('mouseMoved',x+12,y+2,1)
 const parked=[x+12,y+2]
 assert.deepEqual(await tip(),parked,'tracking pen')
 await send('mouseReleased',x+31,y-14)
 assert.deepEqual(await tip(),parked,'capture release must not move the nib')
 await page.mouse.move(x+227,y+96)
 assert.deepEqual(await tip(),parked,'mouse position echoed after pen lift')
 await send('mouseMoved',x+304,y+107)
 assert.deepEqual(await tip(),parked,'out-of-range pen sample')
 await send('mouseMoved',x+21,y+13)
 assert.deepEqual(await tip(),[x+21,y+13],'valid pen hover resumes')
 await page.mouse.move(x+148,y+78)
 await page.mouse.move(x+164,y+79)
 assert.deepEqual(await tip(),[x+164,y+79],'deliberate mouse travel')
 await send('mouseMoved',x+26,y+13)
 assert.deepEqual(await tip(),[x+164,y+79],'idle pen versus moving mouse')
 await page.mouse.down()
 await page.mouse.move(x+166,y+86)
 await page.mouse.move(x+173,y+84)
 await page.mouse.up()
 await send('mouseMoved',x+35,y+23)
 await send('mouseMoved',x+46,y+28)
 assert.deepEqual(await tip(),[x+173,y+84],'resting tablet after mouse up')
 assert.equal(await count(),before+2)
 console.log('PASS pen lift, stale pointerover, mouse echo, deliberate handoff and idle tablet')

 // Some drivers reuse an id across sources. A foreign move, up, cancel
 // or capture loss must neither move the tip nor split a stroke.
 const report=await paper.evaluate((el,{x,y})=>{
  const ring=document.querySelector('#ring'),trace=[]
  function dispatch(type,pointerType,dx,dy,buttons=0,button=-1){
   el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,isPrimary:true,
    pointerId:71,pointerType,clientX:x+dx,clientY:y+dy,buttons,button,pressure:buttons?.5:0}))
  }
  for(const kind of ['pen','mouse']){
   const other=kind==='pen'?'mouse':'pen',n=el.pg.ink.length
   const dy=kind==='pen'?220:268
   dispatch('pointerdown',kind,0,dy,1,0)
   dispatch('pointermove',kind,4,dy+5,1)
   const first=ring.style.transform
   for(const t of ['pointerrawupdate','pointermove','pointerup','pointercancel','lostpointercapture']){
    dispatch(t,other,216,dy+71,t==='pointermove'||t==='pointerrawupdate'?1:0)
    if(ring.style.transform!==first)throw Error('foreign '+t+' during '+kind)
   }
   dispatch('pointermove',kind,11,dy+1,1)
   dispatch('pointerup',kind,11,dy+1,0,0)
   const p=el.pg.ink.at(-1).p,last=p.at(-1)
   trace.push({kind,added:el.pg.ink.length-n,moved:ring.style.transform!==first,
    continuous:last[0]>p[0][0]+1&&p.every(q=>Math.abs(q[0]-p[0][0])<20)})
  }
  // Pen lift can precede button release, and a tap may have no move.
  dispatch('pointerdown','pen',41,213,1,0)
  el.dispatchEvent(new PointerEvent('pointerrawupdate',{bubbles:true,pointerId:71,
   pointerType:'pen',clientX:x+211,clientY:y+315,buttons:1,pressure:0}))
  dispatch('pointerup','pen',212,316,0,0)
  if(el.pg.ink.at(-1).p.length!==1)throw Error('a pen tap grew a tail on release')
  return trace
 },{x,y})
 for(const t of report)assert.ok(t.added===1&&t.continuous&&t.moved,JSON.stringify(t))
 const dirty=await count()
 await page.mouse.move(x+4,y+225)
 await page.mouse.down({button:'right'})
 await page.mouse.move(x+9,y+221)
 await page.mouse.up({button:'right'})
 assert.equal(await count(),dirty-1,'right-button eraser')
 console.log('PASS interleaved pen/mouse strokes, reused ids, capture loss and right-click erase')
}
