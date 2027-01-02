
const $=id=>document.getElementById(id), all=(s,r=document)=>Array.from(r.querySelectorAll(s)), el=(tag,cl)=>{let e=document.createElement(tag);if(cl)e.className=cl;return e}
const L=JSON.parse($('libs').textContent), ic=(name,sz='')=>'<svg class="ico '+sz+'" viewBox="0 0 24 24" aria-hidden="true">'+L.icons[name]+'</svg>'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), round=x=>Math.round(x*100)/100, ns='http://www.w3.org/2000/svg'
const from64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const a=atob(s),out=new Uint8Array(a.length);for(let i=0;i<a.length;i++)out[i]=a.charCodeAt(i);return out}, blobJS=s=>URL.createObjectURL(new Blob([from64(s)],{type:'text/javascript'}))
let pdfjs,shared
try{pdfjs=await import(blobJS(L['']));pdfjs.GlobalWorkerOptions.workerSrc=blobJS(L['.worker']);try{
 // Adapt the bundled PDF.js module to a classic worker for local file URLs.
 let code=new TextDecoder().decode(from64(L['.worker'])).replaceAll('import.meta.url','self.location.href').replace('export{WorkerMessageHandler};','')
 let url=URL.createObjectURL(new Blob([code],{type:'text/javascript'})),port=new Worker(url)
 let ok=await new Promise(r=>{let t=setTimeout(()=>r(false),2200);port.onmessage=e=>{if(e.data?.action==='ready'){clearTimeout(t);r(true)}};port.onerror=()=>r(false)})
 URL.revokeObjectURL(url);if(ok){port.onmessage=null;shared=new pdfjs.PDFWorker({port})}else port.terminate()
}catch{}}
catch(err){console.error(err);$('stack').textContent='PDF 组件未能启动。请下载完整文件，用新版 Chrome 或 Edge 打开。';throw err}
class OfflineAssets{async fetch({filename}){if(!Object.hasOwn(L.assets,filename))throw Error('内置资源不可用');return from64(L.assets[filename])}}
const {PDFDocument,PDFName:N,PDFArray,PDFHexString,PDFDict,PDFStream,PDFRef}=PDFLib, key=n=>N.of(n)
const view=$('view'), stack=$('stack'), thumbs=$('thumbs'), pop=$('pop'), dialog=$('dialog')
Object.assign(L.icons,{
 Scale27:'<path d="M4 10V4h6m4 16h6v-6M4 4l16 16"/><path opacity=".52" d="M14 4h6v6M4 14v6h6"/>',
 Lock24:'<rect x="4" y="10" width="16" height="11" rx="2.6"/><path d="M7.4 10V7a4.6 4.6 0 0 1 9.2 0v3M12 14.5v2"/>',
 Unlock24:'<rect x="4" y="10" width="16" height="11" rx="2.6"/><path d="M7.4 10V7a4.6 4.6 0 0 1 9.1-1M12 14.5v2"/>',
 Folder12:'<path d="M3 6a2 2 0 0 1 2-2h5l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor" fill-opacity=".09"/>',
 FolderPlus12:'<path d="M3 6a2 2 0 0 1 2-2h5l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 13h6m-3-3v6"/>',
 Fade12:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/>',
 Tools12:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 Paste19:'<path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="8" y="3" width="8" height="4" rx="1.4"/><path d="M8.5 12h7m-7 4h5"/>',
 Lasso16:'<path stroke-dasharray="2 3" d="M4 19C.2 15.5 4 7 10.6 4s11.5-.5 10 6C19 17 9 24 4 19Z"/>',
 Pages12:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 12h14"/>'
})

for(let e of all('[data-i]'))e.outerHTML=ic(e.dataset.i,e.className)
const tools={hand:['Hand','抓手','H'],select:['Lasso16','点选与套索 · 圈住 PDF 原题可另页讲解','V'],pen:['PenLine','书写笔','P'],marker:['Highlighter','荧光笔','M'],erase:['Eraser','橡皮擦','E'],shape:['CirclePlus','插入','L'],text:['Type','文字','T'],mask:['SquareDashed','白色遮盖','B'],laser:['Laser','激光笔 · 抬笔 1 秒清除','G']}
const shapes={line:['Slash','直线'],dash:['Minus','虚线'],arrow:['ArrowUpRight','箭头'],rect:['Square','矩形'],ellipse:['Circle','椭圆 / 圆'],triangle:['Triangle','三角形']}
const colors=['#19212d','#255fce','#d73949','#dd8428','#12866e','#7654c3'], high=['#ffdd37','#89e684','#51d3f7','#fd90b1','#ffab4a','#b6a1ff']
L.icons.Laser='<circle cx="16.5" cy="7.5" r="2" fill="currentColor" stroke="none"/><path d="M16.5 1.5v2m0 8v2m-6-6h2m8 0h2M12.25 3.25l1.4 1.4m5.7 5.7 1.4 1.4m-1.4-7.1 1.4-1.4"/><path class="beam" d="m13.7 10.3-2.2 2.2M9.8 14.2 4 20a1.45 1.45 0 1 1-2-2l5.8-5.8z"/>'
let pref={snap10:true,speed10:1.8,hold:450,cursor:'dot',ink:colors[0],marker:high[0],pen:1.5,shape:1.35,text:15,erase:16,high:12,pressure:false,only:false,partial:false,form:'line',...readPref()}
if(!['direct','natural','steady'].includes(pref.feel11))pref.feel11=pref.steady===false?'direct':'natural'
if(!pref.palette15){
 const stock=['#202a3c','#215ad9','#e34442','#e78a24','#129874','#8852d3']
 const mapped=c=>colors[stock.indexOf(c)]||c
 if(!pref.favs||pref.favs.every((c,i)=>stock[i]===c)){
 pref.ink=mapped(pref.ink)
 if(pref.favs)pref.favs=pref.favs.map(mapped)
 }
 pref.palette15=true;savePref()
}
if(!pref.ui3){
 pref.ui3=true

 if(!pref.pattern)pref.pressure=false
 if(pref.pen===1.65)pref.pen=1.5
 pref.fold=false;savePref()
}
if(!pref.ui4){pref.ui4=true;pref.cursor='dot';savePref()}
if(!pref.ui5){
 pref.ui5=true;pref.cursor='nib';pref.steady=true
 // Only migrate the former stock arrangement. Keep deliberate customizations.
 if(JSON.stringify(pref.order)===JSON.stringify(['pen','erase','shape','marker','select','text','hand','mask','laser']))delete pref.order
 if(pref.off?.length===4&&['text','hand','mask','laser'].every(k=>pref.off.includes(k)))delete pref.off
 savePref()
}
if(!pref.smartShapes20){
 // v17-v19 wrote 0 on every fresh install. Restore the pen-and-hold gesture once.
 pref.smartShapes20=true;pref.holdMode17=true
 if(![280,450,700].includes(pref.hold))pref.hold=450
 savePref()
}
if(!pref.ui6){pref.ui6=true;if(pref.pen===1.5)pref.pen=1.2;savePref()}
const normalWidths18=[.35,.7,1.2]
const widthNames18=['高倍放大','局部放大','正常书写']
if(!Array.isArray(pref.widths18)||pref.widths18.length!==3||!pref.widths18.every((w,i,a)=>Number.isFinite(w)&&w>=.2&&w<=8&&(!i||w>a[i-1]))){
 pref.widths18=normalWidths18.slice();pref.pen=normalWidths18[2]
 if(pref.favs?.length===3&&pref.favs.every((c,i)=>c===colors[i]))pref.favs.push(colors[4])
 savePref()
}
if(!pref.widths18.includes(pref.pen))pref.pen=pref.widths18[2]
const keySections=[
 ['常用工具',[['pen','书写笔','P'],['erase','橡皮 · 按住临时擦除','E'],['select','点选与套索','V'],['laser','激光笔','G'],['shape','直线 · 按住连续画线','L'],['photo9','插入图片'],['fav9','收藏夹'],['hand','抓手','H'],['marker','荧光笔','M'],['text','文字','T'],['mask','白色遮盖','B']]],
 ['编辑与翻页',[['undo','撤销'],['redo','重做'],['copy','复制选区'],['paste','粘贴到本页'],['del','删除选中内容'],['prev','上一页'],['next','下一页'],['save','保存 PDF'],['wipeLaser','清除激光'],['side','页面栏','Y'],['fit','适合宽度 / 整页','W'],['files12','文件夹栏'],['insert14','插入空白页'],['newNote14','新建空白笔记']]],
 ['线宽与颜色',[['thin','调细','['],['thick','调粗',']'],...Array.from({length:5},(_,i)=>['color'+i,'第 '+(i+1)+' 个颜色',String(i+1)])]]
]
const keyRows=keySections.flatMap(s=>s[1]),keyNames=Object.fromEntries(keyRows),factoryKeys=Object.fromEntries(keyRows.map(([id,,k])=>[id,k||'']))
let keymap={...factoryKeys,...pref.keys};delete keymap.focus;delete keymap.hide;pref.only=false;pref.mini10=false
function keyTitle(id){return keymap[id]||'未绑定'}
function updateKeys(){
 for(const [btn,id,label] of [['newPDF12','newNote14','新建空白笔记']])tip($(btn),label+(keymap[id]?'　'+keymap[id]:''))

 for(let id of Object.keys(tools))tools[id][2]=keymap[id]
 for(let [btn,msg,id] of [['sideBtn','页面与目录','side'],['fitBtn','适合宽度 / 整页','fit']])tip($(btn),msg+'　'+keyTitle(id))
}
function shortcutCode(e){
 if(e.ctrlKey||e.metaKey||e.altKey)return ''
 let code=e.code||'',k=/^Key[A-Z]$/.test(code)?code.slice(3):/^Digit[0-9]$/.test(code)?code.slice(5):code==='BracketLeft'?'[':code==='BracketRight'?']':/^F1[3-9]$/.test(code)?code:/^[a-z0-9\[\]]$/i.test(e.key)?e.key.toUpperCase():''
 return k?(e.shiftKey?'⇧'+k:k):''
}
async function shortcuts(){
 let temp={...keymap},armed=null,buttons={},resets={}
 let panel=el('div','shortcutSettings'),note=el('div','keyGuide'),body=el('div','scroll keyList')
 let hint='点右侧按键，再按键盘或 M8 上映射的按键。可用字母、数字、[ ]、F13–F19，可加 Shift。'
 let msg=el('div','keyNotice');msg.setAttribute('role','status')
 let reset=el('button','resetKeys');reset.textContent='恢复默认';reset.onclick=()=>{temp={...factoryKeys};listen(null,'已恢复默认，点「保存设置」生效')}
 note.textContent=hint;panel.append(note,msg,body,reset)
 function listen(id,note='',bad=false){
 armed=id;msg.classList.toggle('conflict',bad)
 msg.textContent=note||(armed?'正在设置「'+keyNames[id]+'」 · 按 Esc 取消':'保留 ⌘、Ctrl、Option 组合键，输入文字时停用工具快捷键。')
 for(let k in buttons){buttons[k].textContent=k===id?'请按键':temp[k]||'未绑定';buttons[k].classList.toggle('listening',k===id);buttons[k].classList.toggle('unset',!temp[k]);resets[k].disabled=!temp[k]}
 }
 for(let [title,rows] of keySections){
 let h=el('h3');h.textContent=title;body.append(h)
 for(let [id,label] of rows){
 let r=el('div','shortcutRow'),name=el('span'),b=el('button','keyCap'),x=el('button','unKey')
 name.textContent=label;b.dataset.key=id;b.setAttribute('aria-label','设置'+label);b.onclick=()=>listen(armed===id?null:id)
 x.setAttribute('aria-label','取消绑定'+label);x.innerHTML=ic('X','tiny');x.onclick=()=>{temp[id]='';listen(null,'已取消「'+label+'」的绑定')}
 r.append(name,b,x);body.append(r);buttons[id]=b;resets[id]=x
 }}
 function capture(e){
 if(!armed||!dialog.open||!panel.isConnected)return
 e.stopImmediatePropagation()
 if(e.ctrlKey||e.metaKey||e.altKey){if(!['Tab','Meta','Control','Shift','Alt'].includes(e.key))e.preventDefault();listen(armed,'系统组合键保留，请换一个键。',true);return}
 if(e.key==='Tab'){listen(null);return}
 e.preventDefault()
 if(e.repeat||e.key==='Shift')return
 if(e.key==='Escape'){listen(null);return}
 let k=shortcutCode(e)
 if(!k){listen(armed,'这个键已保留。试试字母、数字或 Shift 加字母。',true);return}
 let conflict=Object.keys(temp).find(t=>t!==armed&&temp[t]===k)
 if(conflict){listen(armed,k+' 已用于「'+keyNames[conflict]+'」，请换键或先解除原绑定。',true);return}
 temp[armed]=k;listen(null,'已将「'+keyNames[armed]+'」设为 '+k+'，点「保存设置」生效')
 }
 listen(null);window.addEventListener('keydown',capture,true)
 let yes=await modal('快捷键设置',panel,[['取消',false],['保存设置',true]])
 window.removeEventListener('keydown',capture,true)
 if(yes){
 keymap=pref.keys=temp;savePref();updateKeys();syncToolbar()
 say(JSON.stringify(readPref().keys)===JSON.stringify(temp)?'快捷键已保存':'快捷键只在当前窗口生效，浏览器未能保存偏好')
 }
}
// Tapping the line shortcut still selects the tool. When the shortcut is
// held, each stroke enters editing immediately. Releasing L restores the tool.
let ruler23=null
function pressLine23(e){
 if(ruler23)return
 const start={code:e.code||e.key.toLowerCase(),from:tool,form:pref.form,doc:D}
 pref.form='line';setTool('shape')
 if(start.from==='pen'||start.from==='shape')ruler23=start
 else savePref()
}
function restoreLine27(t){
 if(!selection?.fresh21){setTool(t);return}
 tool=t;syncToolbar();view.classList.add('select');showTone21(selection.list[0].c)
}
function releaseLine23(cancel=false){
 const r=ruler23
 ruler23=null
 if(!r||tool!=='shape'||pref.form!=='line')return
 if(!r.used&&!cancel){savePref();return}
 pref.form=r.form
 if(gesture){
  if(gesture.ruler23===r||selection?.fresh21)gesture.restoreTool23=r.from
  else gesture.afterTool=r.from
  return
 }
 restoreLine27(r.from)
}
// Originals are transient. They follow the generated stroke in memory,
// never enter the PDF and cannot replace a subsequently edited shape.
const original23=new WeakMap()
function restoreInk23(s){
 if(selection!==s||busy||gesture)return
 const shape=s.list[0],items=original23.get(shape),pg=s.pg
 if(!items||!pg.ink.includes(shape))return
 deselect()
 if(items.length===1&&patchShape22(s,items[0]))return
 const idx=pg.ink.indexOf(shape)
 replace(pg,pg.ink.slice(0,idx).concat(items,pg.ink.slice(idx+1)))
}

function fireShortcut(e){
 const key=shortcutCode(e),id=key&&Object.keys(keymap).find(id=>keymap[id]===key)
 if(!id)return false
 if(e.repeat&&!['prev','next','thin','thick','erase'].includes(id))return true
 if(!pop.hidden)closeMenu()
 if(id==='erase')pressErase(e)
 else if(id==='laser'&&tool==='laser')setTool('pen')
 else if(id==='shape')pressLine23(e)
 else if(tools[id])setTool(id)
 else if(id.startsWith('color')){let c=colorSet()[Number(id.slice(-1))];if(c)chooseColor(c);else say('请先在工具栏添加这个颜色')}
 else if(id==='thin'||id==='thick'){
 let name=toolWidth()
 if(name==='pen')pref.pen=pref.widths18[clamp(pref.widths18.indexOf(pref.pen)+(id==='thin'?-1:1),0,2)]
 else pref[name]=round(clamp(pref[name]*(id==='thin'?.82:1.22),{pen:.4,high:3,shape:.4,erase:4,text:8}[name],{pen:8,high:36,shape:7,erase:60,text:56}[name]));syncToolbar();savePref();say(pref[name]+' pt',900)
 }else ({
 photo9:choosePhoto9,fav9:openFav9,undo:()=>undo(),redo:()=>undo(true),copy:()=>{if(crop10)runCrop10(crop10,'copy');else if(selection){copyItems(selection.list);say("已复制选区")}else say('请先选中要复制的批注')},paste:()=>pasteLocal19(),del:deleteSelection,prev:()=>jump(current-1),next:()=>jump(current+1),save:()=>saveFile(),wipeLaser:clearLaser,side:()=>$('sideBtn').click(),fit:toggleFit,files12:()=>$('recentsBtn').click(),insert14:()=>insertPage(),newNote14:action(blank)
 })[id]?.()
 return true
}
function readPref(){try{return JSON.parse(localStorage.getItem('zhishang.prefs.1'))||{}}catch{return {}}}
function savePref(){try{localStorage.setItem('zhishang.prefs.1',JSON.stringify(pref))}catch{}}
let D, pages=[],current=0,zoom=1.45,mode='auto',tool='pen',space=false,gesture=null,editing=null,selection=null,copyBuffer=null
let undoQ=[],redoQ=[],busy=false,saving=false,thumbObs,pageObs,tipTimer,toastTimer,scrollFrame,zoomTimer,draftTimer,interrupted=false,rev=0
const say=(msg,ms=2300)=>{let box=$('toast');box.textContent=msg;box.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,ms)}
function tip(b,s){b.dataset.tip=s;b.setAttribute('aria-label',s.split('　')[0])}
function hideTip(){clearTimeout(tipTimer);$('tip').hidden=true}
document.addEventListener('pointerover',e=>{
 let b=e.target.closest('[data-tip]');if(!b||b.contains(e.relatedTarget)||e.pointerType==='touch'||gesture)return
 hideTip();tipTimer=setTimeout(()=>{if(!b.isConnected||!pop.hidden)return
 let a=b.getBoundingClientRect(),t=$('tip');t.textContent=b.dataset.tip;t.hidden=false;t.style.left=clamp(a.left+(a.width-t.offsetWidth)/2,6,innerWidth-t.offsetWidth-6)+'px';t.style.top=(a.bottom+42>innerHeight?a.top-38:a.bottom+8)+'px'},480)
})
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]'))hideTip()})
document.addEventListener('pointerdown',e=>{hideTip();if(!pop.contains(e.target)&&!e.target.closest('[data-pop]'))closeMenu();if(!gesture&&!e.target.closest('#choice,.paper,#box,#dock,#pop,dialog'))deselect()},true)
function closeMenu(){
 if(pop.unscale27){pop.unscale27();delete pop.unscale27}
 if(pop.hidden&&!pop.firstChild&&!pop.anchor)return
 pop.hidden=true;document.body.classList.remove('toolMenu12')
 pop.replaceChildren();delete pop.anchor
}
function action(fn){return (...args)=>{try{let p=fn(...args);if(p?.catch)p.catch(fail)}catch(e){fail(e)}}}
function fail(e){if(e?.name==='AbortError')return;console.error(e);say('操作未完成，请重试。原文件未改动。',4200)}
function menu(anchor,items){
 if(pop.anchor===anchor&&!pop.hidden){closeMenu();return}
 closeMenu();pop.anchor=anchor
 for(let i of items){
 if(i instanceof HTMLElement){pop.append(i);continue}
 if(!i){pop.append(el('hr'));continue}
 if(typeof i==='string'){let a=el('div','caption');a.textContent=i;pop.append(a);continue}
 let [icon,title,fn,k='',active=false,cls='']=i
 let a=el('button',cls);a.innerHTML=ic(icon)+'<span></span><small></small>';a.querySelector('span').textContent=title;a.lastChild.textContent=k
 if(active)a.classList.add('active')
 a.onclick=action(()=>{closeMenu();return fn()});pop.append(a)
 }
 pop.hidden=false;document.body.classList.toggle('toolMenu12',rack.contains(anchor));positionMenu()
}
function positionMenu(){if(pop.hidden)return;let r=pop.anchor.getBoundingClientRect()
 if(rack.contains(pop.anchor)){
 let rect=rack.getBoundingClientRect()
 if(rack.classList.contains('sidebox')){
 pop.style.top=clamp(r.top+(r.height-pop.offsetHeight)/2,8,innerHeight-pop.offsetHeight-8)+'px'
 pop.style.left=clamp(rack.dataset.edge==='left'?rect.right+8:rect.left-8-pop.offsetWidth,8,innerWidth-pop.offsetWidth-8)+'px'
 return
 }
 r={left:r.left,width:r.width,top:rect.top,bottom:rect.bottom}
 }
 pop.style.left=clamp(r.left+(r.width-pop.offsetWidth)/2,9,innerWidth-pop.offsetWidth-9)+'px'
 pop.style.top=clamp(r.bottom+7+pop.offsetHeight>innerHeight?r.top-pop.offsetHeight-7:r.bottom+7,8,innerHeight-pop.offsetHeight-8)+'px'
}
function bind(id,fn,ismenu=false){let e=$(id);if(ismenu)e.dataset.pop='1';e.onclick=action(()=>fn(e))}
function modal(title,content,buttons=[['知道了',true]]){
 if(dialog.open)dialog.close()
 dialog.finishModal?.()
 return new Promise(resolve=>{
 dialog.classList.toggle('removeSheet',title.startsWith('删除第')||title==='删除 PDF');dialog.replaceChildren();let h=el('h2');h.textContent=title;dialog.append(h)
 if(typeof content==='string'){let p=el('p');p.textContent=content;dialog.append(p)}else dialog.append(content)
 let row=el('div','foot');dialog.append(row);let res=null
 buttons.forEach(([name,val],i)=>{let b=el('button',i===buttons.length-1?'primary':'outline');b.textContent=name;b.onclick=()=>{res=val;dialog.close();dialog.finishModal?.()};row.append(b)})
 dialog.finishModal=()=>{dialog.finishModal=null;resolve(res)}
 dialog.onclose=()=>{if(!dialog.open)dialog.finishModal?.()};hideTip();hideCursor();dialog.showModal()
 })
}
function more12(b){
 const a=el('div','menuDoc12'),label=el('strong'),path=el('span')
 label.textContent=D.name;path.textContent=D.deleted12?'已移至回收站 · 可另存为':D.plan?.root?[D.plan.root.name,...D.plan.parts].join(' / '):D.handle?'自动保存至当前文件':D.demo?'试写示例':'当前为本机草稿'
 label.insertAdjacentHTML('beforeend',ic('Pencil'));a.append(label,path)
 a.setAttribute('role','button');a.tabIndex=0;tip(a,'重命名当前讲义')
 a.onclick=action(()=>{closeMenu();return renameActive14()})
 a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}}
 menu(b,[a,['SaveAll','另存为…',()=>saveFile('as'),'⇧⌘S'],null,['Settings2','设置',()=>options12(b)],['CircleHelp','帮助',help,'?']])
}
function options12(b){
 menu(b,[['ArrowLeft','返回',()=>more12(b)],null,'触控板滚动速度',segmented([[1,'原速'],[1.4,'1.4×'],[1.8,'1.8×'],[2.5,'2.5×']],'speed10','滚动速度'),['Keyboard','快捷键',shortcuts],['FolderClock','本机草稿',openRecent]])
}
function presets12(key,show){
 const tray=$('widths12')
 tray.replaceChildren();tray.hidden=!show
 if(!show)return
 let options={pen:pref.widths18,shape:[.4,.75,1.35],erase:[8,16,28],high:[7,12,18],text:[12,16,22]}[key]
 for(const i of sizeSlots19(key)){
 const w=options[i]
 const b=el('button','size12');tip(b,key==='pen'?widthNames18[i]+'　'+w+' pt · 双击修改 · 长按排序':w+' pt · 双击修改 · 长按排序');b.dataset.rank=i;b.dataset.width=w
 {
 b.ondblclick=()=>widths(tray,i)
 b.oncontextmenu=e=>{e.preventDefault();b.click();widths(tray,i)}
 }
 b.setAttribute('aria-pressed',String((selection?.fresh21?selection.list[0].w:pref[key])===w))
 if(key==='text'){b.textContent='T';b.style.fontSize=w+'px'}
 else if(key==='erase'){b.innerHTML='<i class="eraserDot12" style="width:'+(6+i*5)+'px;height:'+(6+i*5)+'px"></i>'}
 else if(key==='pen'||key==='shape')b.innerHTML='<i class="weight16" style="--dot:'+(3+i*2)+'px"></i>'
 else b.innerHTML='<svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true"><path d="M3 9H19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="'+(key==='high'?w*.5:Math.max(1,w*1.74))+'"/></svg>'
 b.onclick=()=>{
 if(selection?.fresh21&&(key==='pen'||key==='shape')){
  const o=selection.list[0]
  if(o.w!==w)commit10(selection,[{...o,w}])
  return
 }
 pref[key]=w;savePref();for(let a of tray.children)a.setAttribute('aria-pressed',String(a===b));tip($('widthBtn'),'工具设置 · '+w+' pt')}
 tray.append(b)
 }
}
function help(){
 let a=el('div','scroll help12')
 a.innerHTML='<p>个人本地 PDF 批注工具，非官方版本。选择电脑上的讲义文件夹，批注自动写回 PDF，阅读进度存入同一文件夹。</p><p><b>另页讲解</b>　用套索圈住 PDF 原题，点「另页讲解」或按 Shift + Enter。原题截图会固定在新页上方，不含手写批注。点下方「回原题」往返。讲解页随当前 PDF 一起保存。</p><p><b>辅助线</b>　画好三角形或线段后点「辅助线」。小图里选顶点再点作图方式，蓝线会按当前图形生成。之后各条线可以独立移动，整次作图能一次撤销。</p><p>左侧选择文件夹，点开 PDF 即可书写。已授权的 PDF 会在原位置自动保存。要保留原文件，先用「⋯ → 另存为」。导入按钮会把外部文件复制到当前文件夹。</p><p>套索圈住手写内容或文字，拖右下角蓝色斜箭头，或点「缩放」选比例。圈住 PDF 印刷内容时，「缩放副本」会生成可移动的图片，原文保留。按住鼠标右键或笔侧键划过笔迹即可擦除。</p><p>右击纸张空白处或缩略图可添加空白页、选择模板。复制页面后，在同一份讲义的目标页右击「粘贴页面」，副本会排在它后面。右击选「恢复原样」去掉本页模板，保留批注。左侧文件夹栏可以新建笔记。点左上角文件名或右击文件、子文件夹可以改名。</p><p>点文件夹展开或折叠。新文件夹、空白 PDF 和导入都会放在当前目录。按 Shift 连选，按 ⌘ 或 Ctrl 逐项选择。右击可批量导出、重命名或删除。文件和子文件夹可从左下角回收站还原。</p><p>左上角切换文件栏。点「最近打开」可继续上次的讲义，再点一次返回文件夹。</p><p><b>换电脑接着讲</b>　两台电脑都在左侧选择百度网盘双向同步的同一个讲义文件夹，允许读写。翻页或缩放后，页码、页内位置和缩放会自动记在该目录的「Notability阅读进度」中。按 ⌘S 可立即写入。等网盘同步完成再打开讲义。若提前打开了，在左侧再点一次文件名即可。单独下载的 PDF 仍在本机记进度。</p><p>小红点表示保存异常。右上角页面按钮内可切换到目录。单击当前笔可展开或收起第二行，双击修改属性。长按后拖动可调整工具、颜色、笔宽和右上角按钮的顺序。智能图形开启时，较长的直线、轮廓清晰的大三角形和四边形松笔就能调。用直线工具可随笔转动，轻按直线快捷键（默认 L）可切换直线工具。写字时按住该键，能从已有顶点连续画辅助线，松键回到原工具。书写中途按下也能立即拉直。其他图形在终点稍停即可规整。抬笔前按 Esc 可保留原笔迹，识别后点浮动栏「手绘」也可恢复。用书写笔轻点图形边线可再次编辑。选中时点工具栏色点或线宽，只改变当前图形。手绘识别或用插入工具画好图形后，松笔即可拖动顶点、端点和图形内部。点空白处退出编辑，也可以在空白处直接起笔。三角形可一笔画完或分几笔连画，最后一边停笔即可。双击书写笔可调停笔时间或关闭。按住 Shift 可临时识别小图形。单击颜色或笔宽即可选用，双击可修改。右击工具可隐藏或固定，更多工具里仍可选用。直线工具可吸附到已有批注图形的端点、中点和垂足。绿色提示只在作图时出现，按住 Option 临时关闭吸附。</p><p>选中后点空白处或按空格即可取消，未选中时按住空格拖动页面。右击页面缩略图可清空该页批注。激光在最后一次抬笔后 1 秒清除。</p><p>选择工具可点选或自由圈选。没有圈到批注时可复制该处原页图像。复制后再圈出目标位置，点「粘贴」，也可以在纸上右击「粘贴到这里」。贴好的内容仍可拖动。画三角形时，按 Option 画等腰，按 Shift 画等边。拖动任一顶点只改变该点，按住 Shift 等比缩放，松开恢复自由调整。拖动线段任一端可绕另一端转动，Shift 按 45° 取向。选中图片可拖边缩放、转动和收藏，点「插入 → 收藏夹」可重复用。图片、截图和坐标系都能点「固定」，固定后可直接在上面书写。用套索轻点图上无笔迹处，或右击图片选「取消固定」。清空本页批注会保留固定内容。</p>'
 for(let [k,v] of [['选择 PDF','⌘O'],['保存','⌘S'],['另存为','⇧⌘S'],['撤销 / 重做','⌘Z / ⇧⌘Z'],['复制 / 粘贴','⌘C / ⌘V'],['微调选区','方向键']]){
 let row=el('div','keyrow'),kb=el('kbd');kb.textContent=v;row.append(k,kb);a.append(row)
 }
 modal('Notability · 使用帮助',a,[['快捷键设置',true],['关闭',false]]).then(v=>{if(v)shortcuts()})
}
bind('refresh12',()=>{renderTree12()})

function toolWidth(){return ({marker:'high',text:'text',erase:'erase',shape:'shape'})[tool]||'pen'}
// Writing palette and per-tool presets
const rack=$('box'),toolOrder=['pen','erase','select','laser','shape','marker','text','hand','mask'],defaultOff=['marker','text','hand','mask']
const edges=['top','left','right','bottom']
let order=Array.from(new Set([...(pref.order||[]),...toolOrder])).filter(x=>toolOrder.includes(x)),off=(pref.off||defaultOff).filter(x=>x!=='pen'&&order.includes(x)),moving=null

const patterns=['solid','pressure','dash','dot']
const patternNames=['等粗实线','压感实线','虚线','点线']
const shortTool={pen:'书写',erase:'橡皮',shape:'插入',marker:'荧光',select:'选择',hand:'抓手',mask:'遮盖',text:'文字',laser:'激光'}
L.icons.InkNib='<g transform="translate(3.3 20.6) rotate(42)" stroke-width="1.3"><path d="M0 0-2.7-6v-14q0-2.2 2.7-2.2T2.7-20v14Z" fill="white"/><path d="M-2-17.9v-2q0-1.6 2-1.6t2 1.6v2ZM-2-12H2v5.4h-4Z" fill="var(--ink)" stroke="none"/><path d="M-2.7-6h5.4M0-.4v-2.7"/></g><path d="M9 21h11" style="stroke:var(--ink);stroke-width:1.8"/>'
function paletteIcon(id){return ic(id==='pen'?'InkNib':tools[id][0])}

function wave(mode,weight=2.8){
 let dash=mode==='dash'?'stroke-dasharray="6 5"':mode==='dot'?'stroke-dasharray=".2 5"':''
 let p=mode==='pressure'?'<path fill="currentColor" d="M2 19 Q12 -2 27 11 Q42 22 50 8 Q43 28 26 15 Q12 4 2 19Z"/>':'<path d="M4 17 C20 -9,31 34,48 10" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="'+weight+'" '+dash+'/>'
 return '<svg class="wave" viewBox="0 0 52 26" aria-hidden="true">'+p+'</svg>'
}
function drawStyle(){return ['dash','dot'].includes(pref.pattern)?pref.pattern:pref.pressure?'pressure':'solid'}
function dashPattern(o){return o.t==='dash'||o.pattern==='dash'?[4*o.w,3*o.w]:o.pattern==='dot'?[.015*o.w,2.65*o.w]:null}
function stylePicker(){
 let row=el('div','penstyles')
 patterns.forEach((style,i)=>{
 let b=el('button',style===drawStyle()?'active':'');tip(b,patternNames[i]);b.title=patternNames[i];b.innerHTML=wave(style)
 b.onclick=()=>{pref.pattern=style;pref.pressure=style==='pressure';savePref();syncToolbar();closeMenu()};row.append(b)
 })
 return row
}
function arrangeTools(){
 for(let id of order){let b=$('t-'+id);b.hidden=off.includes(id)&&tool!==id;$('tools').append(b)}
}
function colorSet(){
 let marker=tool==='marker',base=marker?high:colors,v=pref[marker?'marker':'ink']
 let key=marker?'highFavs':'favs',list=pref[key]||(marker?base.slice(0,3):[colors[0],colors[1],colors[2],colors[4]])
 if(!list.includes(v))list=list.slice(0,4).concat(v)
 return list
}
function chooseColor(c){
 if((tool==='select'||selection?.fresh21)&&selection?.list.some(tintable10))return tint10(c)
 if(!/^#[0-9a-f]{6}$/i.test(c))return
 if(!['marker','pen','text','shape'].includes(tool))setTool('pen')
 let marker=tool==='marker',list=colorSet()
 if(!list.includes(c))list=list.slice(0,4).concat(c)
 pref[marker?'highFavs':'favs']=list;pref[marker?'marker':'ink']=c
 syncToolbar();savePref()
}
function forgetColor(c){
 let m=tool==='marker',list=colorSet().filter(x=>x!==c)
 if(!list.length){say('请至少保留一种颜色');return}
 pref[m?'highFavs':'favs']=list
 if(pref[m?'marker':'ink']===c)pref[m?'marker':'ink']=list[0]
 hideTip();syncToolbar();savePref();say('已从工具栏移除。点「+」可重新添加',1600)
}
function resetColors(){
 let m=tool==='marker',a=m?high.slice(0,3):[colors[0],colors[1],colors[2],colors[4]]
 pref[m?'highFavs':'favs']=a
 if(!a.includes(pref[m?'marker':'ink']))pref[m?'marker':'ink']=a[m?0:1]
 syncToolbar();savePref()
}

function extraColors(b,slot=-1){
 let m=tool==='marker',v=m?pref.marker:pref.ink,grid=el('div','swatches')
 const apply=c=>{
 if(m!==(tool==='marker')||!/^#[0-9a-f]{6}$/i.test(c))return
 if(slot<0)return chooseColor(c)
 let list=colorSet().slice()
 if(slot>=list.length)return
 // Picking an existing favorite exchanges the two, preserving both one-tap slots.
 const other=list.indexOf(c)
 if(other>=0)list[other]=list[slot]
 list[slot]=c;pref[m?'highFavs':'favs']=list;pref[m?'marker':'ink']=c
 savePref();syncToolbar()
 }
 let colorsList=[colors[0],'#57626e','#8794a3','#b2bdc5','#e4e6ec','#ffffff','#ad181a',colors[2],'#fc6565','#ed5696','#ac3d78',colors[3],'#efb01b','#ffdd37','#ffec8b','#89e684','#50bf64',colors[4],'#086660','#06b7b2','#51d3f7','#29a0f3',colors[1],'#2533a3','#5f33ae',colors[5],'#b6a1ff','#fd90b1','#ffab4a','#8a6243']
 for(let c of colorsList){
 let dot=el('button',v===c?'active':'');dot.style.setProperty('--color',c);dot.title=c;dot.setAttribute('aria-label','选择颜色 '+c);dot.onclick=()=>{closeMenu();apply(c)};grid.append(dot)
 }
 menu(b,[slot<0?'添加常用色':'修改第 '+(slot+1)+' 个颜色',grid,null,['CirclePlus','自定义颜色',()=>{
 const input=$('colorInput');input.value=v;input.onchange=()=>apply(input.value);input.click()
 }],['RotateCcw','恢复默认颜色',resetColors]])
}
function setTool(t){
 if(gesture)return
 finishText();closeMenu();if(t!=='select'||tool!=='select')deselect()

 tool=t;syncToolbar()
 let b=$('t-'+tool),track=$('tools'),t1=b.getBoundingClientRect(),t2=track.getBoundingClientRect()
 if(t1.left<t2.left||t1.right>t2.right||t1.top<t2.top||t1.bottom>t2.bottom)b.scrollIntoView({block:'nearest',inline:'nearest'})
}
function addContextButton(name,markup,active,fn,title=name){
 let btn=el('button',active?'active':'');btn.innerHTML=markup+'<span>'+name+'</span>';btn.onclick=fn;tip(btn,title);btn.setAttribute('aria-pressed',String(!!active));$('context').append(btn)
}
function syncTray(){
 let k=toolWidth(),editable=['marker','pen','shape','text'].includes(tool),eraser=tool==='erase',laser=tool==='laser',rope=tool==='select'
 const noStyle=!laser&&!editable&&!eraser
 $('styles').hidden=!!pref.fold||noStyle

 let ctx=$('context'),wbtn=$('widthBtn'),group=$('thickness')
 ctx.replaceChildren();ctx.hidden=!(eraser||laser||rope)
 $('colorGroup').hidden=!editable
 wbtn.hidden=laser||rope||tool==='pen';rack.dataset.mode18=tool;group.replaceChildren();group.hidden=tool!=='shape'
 wbtn.innerHTML=ic('SlidersHorizontal')
 tip(wbtn,(tool==='pen'?'书写设置':tool==='text'?'字号':eraser?'橡皮大小':'线宽')+' · '+pref[k]+' pt')
 presets12(k,editable||eraser)
 floatPosition10()
 if(!group.hidden){
 let shape=tool==='shape',title=shape?shapes[pref.form][1].split(' /')[0]:['实线','压感','虚线','点线'][patterns.indexOf(drawStyle())]
 let b=el('button','styleSwitch');b.innerHTML=(shape?ic(shapes[pref.form][0]):wave(drawStyle(),2.3))+'<span>'+title+'</span>'+ic('ChevronDown','tiny')
 tip(b,shape?'切换图形':'切换笔画样式');b.dataset.pop='1'
 b.onclick=()=>{if(shape){$('t-shape').click();return}
 menu(b,patterns.map((style,i)=>['PenLine',patternNames[i],()=>{pref.pattern=style;pref.pressure=style==='pressure';savePref();syncToolbar()},'',drawStyle()===style]))}
 group.append(b)
 }
 if(eraser){
 addContextButton('整笔',ic('Eraser'),!pref.partial,()=>{pref.partial=false;savePref();syncToolbar()},'整笔擦除')
 addContextButton('局部',ic('CircleDashed'),pref.partial,()=>{pref.partial=true;savePref();syncToolbar()},'局部擦除')
 }
 if(laser){
 let note=el('span','transient');note.textContent='抬笔 1 秒后清除';ctx.append(note)
 addContextButton('清除轨迹',ic('X'),false,()=>{if(!gesture)clearLaser()},'立即清除全部激光轨迹')
 ctx.lastChild.classList.add('laserClear')
 addContextButton('切换红笔',ic('PenLine'),false,()=>{setTool('pen');chooseColor(colors[2])},'切换到可保存的红笔')
 }
}

function syncToolbar(){
 let tones={pen:pref.ink,marker:pref.marker,erase:'#f19aa7',text:pref.ink,shape:pref.ink,laser:'#eb3646'}
 for(let [id,[icon,title,k]] of Object.entries(tools)){
 let b=$('t-'+id);b.classList.toggle('active',tool===id);b.setAttribute('aria-pressed',String(tool===id))
 b.style.setProperty('--ink',tones[id]||'#2b68ac')
 b.hidden=off.includes(id)&&tool!==id
 tip(b,(id==='shape'?'插入图片、收藏夹、坐标系和图形 · 直线':id==='pen'?title+' · 单击展开或收起 · 双击设置 · 长按排序':title)+'　'+keyTitle(id))
 }
 view.className=tool+(space?' move':'')+(selection?.fresh21?' select':'')
 if(tool!=='pen'){tip18=null;hideCursor()}
 if(!keepTip18())hoverAgain()
 rack.classList.toggle('many',order.filter(x=>!off.includes(x)||tool===x).length>6)
 let list=colorSet(),c=tool==='marker'?pref.marker:pref.ink
 if(selection?.fresh21)c=selection.list[0].c
 let area=$('colors')
 while(area.children.length>list.length)area.lastChild.remove()
 list.forEach((v,i)=>{
 let b=area.children[i]||el('button')
 b.className='dot'+(v===c?' chosen':'');b.style.removeProperty('--contrast');b.style.setProperty('--color',v)
 b.dataset.tone=v;b.dataset.slot=i
 let [r,g,h]=v.slice(1).match(/../g).map(a=>parseInt(a,16));if(r*.29+g*.59+h*.12>170)b.style.setProperty('--contrast','#444b55')
 let ci=(tool==='marker'?high:colors).indexOf(v),name=ci<0?'自定义色':(tool==='marker'?['黄','绿','蓝','粉','橙','紫']:['黑','蓝','红','橙','绿','紫'])[ci]+'色'
 tip(b,name+'　'+(keymap['color'+i]||'')+' · 双击修改 · 长按排序 · 右键移除');b.setAttribute('aria-pressed',String(v===c))
 b.oncontextmenu=e=>{e.preventDefault();forgetColor(v)}
 b.onclick=()=>{closeMenu();chooseColor(v)}
 b.ondblclick=()=>extraColors(b,i)
 if(!b.parentNode)area.append(b)
 })
 $('colorInput').value=c;syncTray()
 railState10()
}
function setEdge(edge,store=true){
 if(edge!=='float'&&!edges.includes(edge))edge='top'
 if(edge!=='float')rack.removeAttribute('style')
 if(store){pref.edge=edge;savePref()}
 if(innerHeight<470&&['left','right'].includes(edge))edge='top'
 rack.dataset.edge=edge;rack.classList.toggle('sidebox',edge==='left'||edge==='right')
 document.body.dataset.edge=edge;floatPosition10()
 if(pages.length&&!gesture)changeZoom(mode)
}
// Preserve the canonical thin-to-thick values and keyboard shortcuts. Store only
// the on-screen permutation for each tool's three preset sizes.
const actionIds19=['undo','redo','save','sideBtn','more']
function sorted19(saved,defaults){
 return Array.isArray(saved)&&saved.length===defaults.length&&defaults.every(id=>saved.includes(id))?saved.slice():defaults.slice()
}
function sizeSlots19(key){
 return sorted19(pref.sizes19?.[key],[0,1,2])
}
function arrangeActions19(){
 const area=$('actions'),divider=area.querySelector('.v')
 sorted19(pref.actions19,actionIds19).forEach((id,i)=>{
  if(i===3&&divider)area.append(divider)
  area.append($(id))
 })
}
function saveSort19(d){
 let list=d.buttons.slice()
 list.splice(d.to,0,list.splice(d.from,1)[0])
 if(d.row.id==='tools'){
  const visible=list.map(b=>b.id.slice(2))
  order=pref.order=order.map(id=>d.keys.has(id)?visible.shift():id)
  arrangeTools()
 }else if(d.row.id==='actions'){
  const visible=list.map(b=>b.id)
  pref.actions19=sorted19(pref.actions19,actionIds19).map(id=>d.keys.has(id)?visible.shift():id)
  arrangeActions19()
 }else if(d.row.id==='colors'){
  pref[tool==='marker'?'highFavs':'favs']=list.map(b=>b.dataset.tone)
 }else if(d.row.id==='widths12'){
  pref.sizes19={...pref.sizes19,[toolWidth()]:list.map(b=>Number(b.dataset.rank))}
 }
 savePref();syncToolbar()
}
function wireSort19(){
 let hold=null,block=null
 const selector='#tools>.tool,#colors>.dot,#widths12>.size12,#actions>button'
 function end(save){
  const d=hold;if(!d)return
  hold=null;clearTimeout(d.timer)
  if(!d.active)return
  block=d.row
  document.body.classList.remove('sorting19')
  for(const b of d.buttons){b.classList.remove('lift19','slot19');b.style.removeProperty('translate')}
  if(d.b.hasPointerCapture(d.id))d.b.releasePointerCapture(d.id)
  if(save&&d.to!==d.from&&d.tool===tool&&d.buttons.every(b=>b.parentElement===d.row))saveSort19(d)
 }
 function start(d){
  if(d!==hold||gesture||moving||busy||dialog.open||!d.b.isConnected)return end(false)
  const buttons=all(':scope>button',d.row).filter(b=>b.offsetWidth&&b.offsetHeight)
  const from=buttons.indexOf(d.b)
  if(from<0||buttons.length<2)return end(false)
  const rects=buttons.map(b=>b.getBoundingClientRect())
  const vert=Math.abs(rects[1].y-rects[0].y)>Math.abs(rects[1].x-rects[0].x)
  const centers=rects.map(r=>vert?r.y+r.height/2:r.x+r.width/2)
  Object.assign(d,{active:true,buttons,from,to:from,centers,vert,keys:new Set(buttons.map(b=>d.row.id==='tools'?b.id.slice(2):b.id))})
  try{d.b.setPointerCapture(d.id)}catch{}
  hideTip();closeMenu();document.body.classList.add('sorting19')
  for(const b of buttons)b.classList.add(b===d.b?'lift19':'slot19')
 }
 function slide(d,e){
  const {centers,from,vert,buttons}=d
  const dist=clamp(vert?e.clientY-d.y:e.clientX-d.x,centers[0]-centers[from]-6,centers.at(-1)-centers[from]+6)
  const x=centers[from]+dist
  const to=centers.reduce((best,c,i)=>Math.abs(c-x)<Math.abs(centers[best]-x)?i:best,0)
  let translate=(b,gap)=>b.style.translate=vert?'0 '+gap+'px':gap+'px 0'
  translate(d.b,dist)
  if(d.to===to)return
  d.to=to
  buttons.forEach((b,i)=>{
   if(i===from)return
   let dest=i>from&&i<=to?i-1:i<from&&i>=to?i+1:i
   translate(b,centers[dest]-centers[i])
  })
 }
 window.addEventListener('pointerdown',e=>{
  if(hold)end(false)
  block=null
  const b=e.target.closest?.(selector)
  if(!b||!e.isPrimary||e.button!==0||e.ctrlKey||gesture||busy||moving||dialog.open)return
  let d=hold={b,row:b.parentElement,tool,id:e.pointerId,x:e.clientX,y:e.clientY}
  d.timer=setTimeout(()=>start(d),370)
 },true)
 window.addEventListener('pointermove',e=>{
  const d=hold;if(!d||d.id!==e.pointerId)return
  if(!d.active){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9)end(false)
   return
  }
  e.preventDefault();e.stopPropagation();slide(d,e)
 },{capture:true,passive:false})
 window.addEventListener('pointerup',e=>{
  const d=hold;if(!d||d.id!==e.pointerId)return
  if(d.active){e.preventDefault();e.stopPropagation();if(e.pointerType!=='pen'&&!zero18(e))slide(d,e)}
  end(true)
 },true)
 for(const name of ['pointercancel','lostpointercapture'])window.addEventListener(name,e=>{
  if(hold?.id===e.pointerId)end(false)
 },true)
 window.addEventListener('blur',()=>end(false))
 window.addEventListener('keydown',e=>{
  if(hold&&e.key==='Escape'){end(false);e.stopImmediatePropagation();e.preventDefault()}
 },true)
 for(const k of ['click','dblclick','contextmenu'])window.addEventListener(k,e=>{
  if((hold?.active||block&&block.contains(e.target)&&(e.detail>0||k==='contextmenu'))||(k==='contextmenu'&&e.pointerType==='touch'&&hold)){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },true)
}
function paletteMenu(b){
 let group=el('div','edgepicker')
 edges.forEach((key,i)=>{let a=el('button',rack.dataset.edge===key?'active':'');a.textContent=['顶部','左侧','右侧','底部'][i]
 a.onclick=()=>{closeMenu();setEdge(key)};group.append(a)})
 menu(b,[...off.map(id=>[tools[id][0],tools[id][1],()=>id==='shape'?insertMenu9(b):setTool(id),keyTitle(id)]),...(off.length?[null]:[]),['Star','收藏夹',openFav9],null,group])
}
function wireToolbar(){
 arrangeTools()
 arrangeActions19();wireSort19()
 bind('toolOptions',paletteMenu,true)
 let grip=$('grip'),zone=$('landing')
 grip.onpointerdown=e=>{
 if(gesture||moving||e.button!==0)return
 closeMenu();hideTip();e.preventDefault()
 let r=rack.getBoundingClientRect();moving={x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId}
 grip.setPointerCapture(e.pointerId)
 }
 grip.onpointermove=e=>{
 let m=moving;if(!m||m.id!==e.pointerId)return
 if(!m.edge&&Math.hypot(e.clientX-m.x,e.clientY-m.y)<5)return
 let width=innerWidth,height=innerHeight,x=e.clientX,y=e.clientY
 let opts=[y/height,x/width,1-x/width,1-y/height];if(height<470)opts[1]=opts[2]=2
 let edge=m.edge=(y<=19?'top':y>=height-22?'bottom':height>=470&&x<=25?'left':height>=470&&x>=width-25?'right':'float'),v=['left','right'].includes(edge)
 rack.classList.add('dragging')
 Object.assign(rack.style,{left:clamp(x-m.dx,5,width-rack.offsetWidth-5)+'px',top:clamp(y-m.dy,7,height-rack.offsetHeight-7)+'px',right:'auto',bottom:'auto',transform:'none'})
 let z=v?Math.min(448,height-140):Math.min(450,width-20),side=Number.parseFloat(getComputedStyle(document.body).getPropertyValue('--rail'))||0
 zone.hidden=edge==='float'
 Object.assign(zone.style,{width:(v?70:z)+'px',height:(v?z:70)+'px',left:(edge==='left'?48:edge==='right'?width-side-48:width/2)+'px',top:(edge==='top'?(width<956?92:48):edge==='bottom'?height-48:height/2)+'px'})
 }
 function done(e){
 if(!moving||moving.id!==e.pointerId)return
 let edge=moving.edge
 if(edge==='float'&&e.type==='pointerup'){
 let r=rack.getBoundingClientRect()
 pref.float10={x:clamp(r.left/Math.max(1,innerWidth-r.width),0,1),y:clamp(r.top/Math.max(1,innerHeight-r.height),0,1)}
 }
 moving=null;rack.classList.remove('dragging');rack.removeAttribute('style');zone.hidden=true
 floatPosition10()
 if(e.type!=='pointerup')return
 if(edge)setEdge(edge);else paletteMenu(grip)
 positionChoice()
 }
 grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=done
 grip.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();paletteMenu(grip)}}
}

function widths(b,slot=pref.widths18.indexOf(pref.pen)){
 let k=toolWidth(),cfg={pen:[slot===0 ? .2:round(pref.widths18[slot-1]+.05),slot===2?8:round(pref.widths18[slot+1]-.05),.05,[]],high:[3,36,1,[6,10,12,18,26]],erase:[4,60,1,[6,10,16,25,40]],text:[8,56,1,[10,13,16,20,28]],shape:[.4,7,.05,[.7,1,1.35,2,3.5]]}[k]
 let a=el('div','range'),r=el('input'),val=el('span');r.type='range';[r.min,r.max,r.step]=cfg;r.value=pref[k];r.setAttribute('aria-label','粗细')
 a.append(r,val);val.textContent=pref[k]+' pt'
 r.oninput=()=>{if(k==='pen')pref.widths18[slot]=+r.value;pref[k]=+r.value;val.textContent=r.value+' pt';savePref();syncToolbar()}
 let pres=el('div','widths');for(let w of cfg[3]){let c=el('button');c.innerHTML='<span style="height:'+clamp(w*1.55,1,13)+'px"></span>';tip(c,w+' pt');c.onclick=()=>{r.value=w;r.oninput();closeMenu()};pres.append(c)}
 let its=[k==='text'?'字号':k==='erase'?'橡皮直径':'笔画粗细',a,pres]
 if(k==='pen'){
 its=[widthNames18[slot]+' · 第 '+(sizeSlots19('pen').indexOf(slot)+1)+' 档',a]
 its.push(null,'笔画样式 · '+patternNames[patterns.indexOf(drawStyle())],stylePicker())
 }
 if(k==='pen'||k==='high')addWritingOptions(its)
 if(k==='pen')its.push(null,['RotateCcw','恢复三档默认笔宽',()=>{pref.widths18=normalWidths18.slice();pref.pen=pref.widths18[2];if(pref.sizes19)delete pref.sizes19.pen;savePref();syncToolbar()}])
 if(k==='erase')its.push(null,['Eraser','整笔擦除',()=>{pref.partial=false;savePref();syncToolbar()},'',!pref.partial],['Dot','局部擦除',()=>{pref.partial=true;savePref();syncToolbar()},'',pref.partial])
 menu(b,its)
}
function togglePref(k){pref[k]=!pref[k];savePref();syncToolbar()}
for(let [id,[icon,title,k]] of Object.entries(tools)){
 let b=el('button','tool');b.id='t-'+id;b.innerHTML=paletteIcon(id)+'<span>'+shortTool[id]+'</span>';tip(b,(id==='pen'?title+' · 单击展开或收起 · 双击设置 · 长按排序':title)+'　'+k);b.dataset.pop='1'
 b.oncontextmenu=e=>{
 e.preventDefault();hideTip();closeMenu()
 if(gesture)return
 let items=[]
 if(id===tool&&['pen','erase','marker','text'].includes(id))items.push(['Settings2','工具设置',()=>widths(b)])
 if(id!=='pen'&&!off.includes(id))items.push(['EyeOff','隐藏「'+shortTool[id]+'」',()=>{
 off=pref.off=[...off,id]
 if(tool===id)setTool('pen')
 syncToolbar();savePref();say('已隐藏「'+shortTool[id]+'」，仍可在「更多」中使用',1800)
 }])
 if(off.includes(id))items.push(['CirclePlus','固定到工具栏',()=>{
  off=pref.off=off.filter(x=>x!==id);arrangeTools();syncToolbar();savePref()
 }])
 if(items.length)menu(b,items)
 }
 const styled=['erase','marker','pen','text'].includes(id)
 let wasFolded=false
 b.onclick=e=>{
  if(gesture||busy)return
  const same=tool===id
  if(e.detail===2)return
  wasFolded=!!pref.fold
  if(id==='shape'){insertMenu9(b);return}
  if(same&&id==='select'){closeMenu();deselect();setTool('pen');return}
  if(same&&selection?.fresh21){closeMenu();deselect();return}
  if(same&&styled){toggleStyles12();return}
  if(styled&&pref.fold){pref.fold=false;savePref()}
  setTool(same?'pen':id)
 }
 b.ondblclick=e=>{
  if(gesture||busy||!styled&&id!=='shape')return
  e.preventDefault();hideTip();closeMenu()
  if(tool!==id)setTool(id)
  if(styled&&wasFolded!==!!pref.fold){pref.fold=wasFolded;savePref();syncTray()}
  widths(b)
 }
 $('tools').append(b)
}
wireToolbar();bind('widthBtn',widths,true);bind('custom',extraColors,true)
function sampleInk(){
 // Editable annotations from the classroom trial, stored separately from the printed pages.
 return JSON.parse(pako.inflate(from64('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'),{to:'string'}))
}
// Coordinates throughout the editor are PDF.js viewport points at scale 1.
function box(a,b){return {x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0]),h:Math.abs(a[1]-b[1])}}
const grow=(b,r)=>({x:b.x-r,y:b.y-r,w:b.w+r*2,h:b.h+r*2}),inside=([x,y],b)=>x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h
const overlap=(a,b)=>a.x<=b.x+b.w&&a.y<=b.y+b.h&&a.x+a.w>=b.x&&a.y+a.h>=b.y
function union(bs){let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity;for(let b of bs){x=Math.min(x,b.x);y=Math.min(y,b.y);u=Math.max(u,b.x+b.w);v=Math.max(v,b.y+b.h)}return{x,y,w:u-x,h:v-y}}
const font='-apple-system, BlinkMacSystemFont, "PingFang SC","Microsoft YaHei",sans-serif',measure=el('canvas').getContext('2d')
// Reusable math diagrams. Both the PDF exporter and SVG viewer consume these same paths.
const diagrams9={plane:'坐标系',grid:'带网格',positive:'第一象限',line:'数轴'}
// Pinning changes only the annotation model. Keep the image pixels, geometry
// and stacking order intact, including in the thumbnail and saved PDF.
function pinned24(o){return media9(o)&&o.pinned24===true}
function pictureAt24(pg,pt){
 for(let i=pg.ink.length-1;i>=0;i--){
  const o=pg.ink[i]
  if(media9(o)&&inside(pt,bounds(o)))return o
 }
}
function setPin24(pg,o,pin){
 if(!D||busy||gesture||!pages.includes(pg)||!media9(o)||pin===pinned24(o))return
 const before=pg.ink,index=before.indexOf(o)
 if(index<0)return
 closeMenu();deselect()
 const next={...o},after=before.slice()
 if(pin)next.pinned24=true
 else delete next.pinned24
 after[index]=next;pg.ink=after
 record({pg,before,after})
 if(pin){
  setTool('pen')
  say('已固定，用套索轻点或右击可取消固定',2100)
 }else{
  setTool('select')
  select(pg,[next])
  selection.placed=true
 }
}
function pinAction24(pg,o){
 const on=pinned24(o)
 return [on?'Unlock24':'Lock24',on?'取消固定':o.t==='axis'?'固定图示':'固定图片',()=>setPin24(pg,o,!on)]
}
function showUnlock24(g,o){
 const anchor=el('span'),r=g.pg.el.getBoundingClientRect()
 const x=r.left+g.start[0]*r.width/g.pg.w,y=r.top+g.start[1]*r.height/g.pg.h
 anchor.getBoundingClientRect=()=>({left:x,top:y-8,bottom:y+8,width:0,height:16})
 menu(anchor,[pinAction24(g.pg,o)])
}
function media9(o){return o?.t==='image'||o?.t==='axis'}
function math9(kind){
 let w=kind==='line'?300:252,h=kind==='line'?48:212
 return {t:'axis',kind,c:'#28384e',w:1,p:[[0,0],[w,h]]}
}
function art9(o){
 let one=o.kind==='positive',single=o.kind==='line',W=single?300:252,H=single?48:212,X=one?26:W/2,Y=one?186:single?21:106
 let main=[],ticks=[],grid=[],arrows=[],names=[]
 function line(a,x,y,u,v){a.push(['M',x,y],['L',u,v])}
 line(main,9,Y,W-13,Y)
 arrows.push(['M',W-6,Y],['L',W-16,Y-3.2],['L',W-14.5,Y],['L',W-16,Y+3.2],['Z'])
 if(!single){
 line(main,X,H-9,X,13)
 arrows.push(['M',X,6],['L',X-3.2,16],['L',X,14.5],['L',X+3.2,16],['Z'])
 }
 const unit=single?24:20
 for(let x=X%unit;x<W-17;x+=unit)if(x!==X&&x>10){
 line(ticks,x,Y,x,Y-3.7)
 if(o.kind==='grid')line(grid,x,26,x,186)
 }
 if(!single)for(let y=Y%unit;y<H-12;y+=unit)if(y!==Y&&y>16){
 line(ticks,X,y,X+3.7,y)
 if(o.kind==='grid')line(grid,26,y,226,y)
 }
 function letter(x,y,ops){for(const [op,...p] of ops)names.push([op,...p.map((v,i)=>v+(i%2?y:x))])}
 letter(single?X-3.2:X-12,Y+5,[['M',7,3],['C',7,-1,2,-1,1,3],['C',-2,11,6,12,7,3],['Z']])
 if(single)letter(X+unit-2,Y+5,[['M',0,2],['L',2.5,0],['L',2.5,8],['M',0,8],['L',5,8]])
 else{
 letter(W-14,Y+6,[['M',0,1],['C',4,-3,3,10,7,6],['M',0,6],['L',7,0]])
 letter(X+6,8,[['M',0,1],['C',3,-3,0,12,6,3],['M',7,0],['C',6,6,4,13,0,10]])
 }
 let b=bounds(o)
 return {W,H,b,paths:[[grid,.48,'#b6cbe6'],[main,1.12,o.c],[ticks,.92,o.c],[arrows,0,o.c],[names,1.06,o.c]].filter(a=>a[0].length)}
}
function mediaNode9(o){
 let {x,y,w:width,h:height}=bounds(o)
 if(o.t==='image')return svg('image',{x,y,width,height,href:o.data,preserveAspectRatio:'none',class:'pic9'})
 let {W,H,paths}=art9(o),root=svg('svg',{x,y,width,height,viewBox:'0 0 '+W+' '+H,preserveAspectRatio:'none',class:'axis9'})
 for(let [d,w,c] of paths)root.append(svg('path',{d:d.map(p=>p.join(' ')).join(' '),fill:w?'none':c,stroke:w?c:'none','stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'}))
 return root
}
function pdfAxis9(o){
 const {W,H,paths,b}=art9(o),out=[[b.w/W,0,0,b.h/H,b.x,b.y].map(num).join(' ')+' cm']
 for(let [d,w,c] of paths){
 let rgb=c.slice(1).match(/../g).map(x=>num(parseInt(x,16)/255)).join(' ')
 out.push(rgb+(w?' RG '+num(w)+' w':' rg'),pdfCommands(d,!w))
 }
 return out.join('\n')
}
async function pdfPhoto9(pdf,o){
 let buffer=from64(o.data.split(',')[1])
 let img=o.data.startsWith('data:image/png;')?await pdf.embedPng(buffer):await pdf.embedJpg(buffer)
 await img.embed()
 return {img,b:bounds(o)}
}
function validMedia9(o){
 let b=box(o.p[0],o.p[1])
 if(o.p.length!==2||b.w<=0||b.h<=0||b.w>100000||b.h>100000)return false
 if(o.t==='axis')return typeof o.kind==='string'&&Object.hasOwn(diagrams9,o.kind)
 if(o.label!=null&&typeof o.label!=='string')return false
 return typeof o.data==='string'&&o.data.length<=17000000&&/^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)[a-zA-Z0-9+/]+=*$/.test(o.data)
}
function insertMenu9(b){
 if(gesture||busy||!D)return
 finishText()
 const root=el('div','insert9')
 function grid(cls,n){const a=el('div',cls);a.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';root.append(a);return a}
 function add(container,icon,name,fn){
 let e=el('button')
 if(typeof icon==='string')e.innerHTML=ic(icon)
 else e.append(icon)
 const s=el('span');s.textContent=name;e.append(s)
 e.onclick=action(()=>{closeMenu();return fn()});container.append(e);return e
 }
 function heading(text){let a=el('div','sub9');a.textContent=text;root.append(a)}
 let top=grid('quick9',2)
 add(top,'ImagePlus','图片',choosePhoto9).id='addPhoto9'
 add(top,'Star','收藏夹',openFav9).id='openFav9'
 heading('数学模板')
 let math=grid('math9',4)
 for(let [kind,name] of Object.entries(diagrams9)){
 const o=math9(kind),v=svg('svg',{viewBox:'0 0 '+o.p[1].join(' '),'aria-hidden':'true'})
 v.append(inkNode(o))
 add(math,v,name,()=>place9([o])).dataset.axis=kind
 }
 heading('图形')
 const shape=grid('shapes9',3)
 for(const [k,[sym,label]] of Object.entries(shapes)){
 const entry=add(shape,sym,label,()=>{pref.form=k;setTool('shape');savePref()})
 if(k==='triangle')tip(entry,'三角形 · 拖动时按 Option 画等腰，按 Shift 画等边')
 if(tool==='shape'&&pref.form===k)entry.classList.add('active')
 }
 let snap=add(grid('magnetRow10',1),'Move','端点吸附 · '+(pref.snap10===false?'关':'开'),()=>{togglePref('snap10');say(pref.snap10?'已开启吸附，按住 Option 可临时关闭':'已关闭端点吸附')})
 snap.classList.toggle('active',pref.snap10!==false);snap.title='连接直线、图形顶点或边线 · 按住 Option 临时关闭'
 menu(b,[root])
}
// Search a downsampled copy of the visible paper. A dropped image always uses the drop point.
function space9(pg,b,scale,left,top,right,bottom){
 const ww=right-left,hh=bottom-top,S=136,T=S+1
 let small=el('canvas');small.width=small.height=S
 let ctx=small.getContext('2d',{willReadFrequently:true}),pdf=pg.el.querySelector('canvas')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,S,S)
 if(pdf&&pdf.width&&pdf.height){
 const ax=pdf.width/pg.w,ay=pdf.height/pg.h
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(pdf,left*ax,top*ay,ww*ax,hh*ay,0,0,S,S)
 }
 ctx.fillStyle='#273141'
 for(let o of pg.ink){
 let a=bounds(o);ctx.fillRect((a.x-left)*S/ww-1,(a.y-top)*S/hh-1,a.w*S/ww+2,a.h*S/hh+2)
 }
 const pixels=ctx.getImageData(0,0,S,S).data,cost=new Float64Array(T*T)
 for(let y=1,i=0;y<=S;y++){
 let sum=0
 for(let x=1;x<=S;x++,i+=4){
 let value=255-Math.min(pixels[i],pixels[i+1],pixels[i+2])
 sum+=value>8?Math.min(1,.15+value/85):0
 cost[y*T+x]=sum+cost[(y-1)*T+x]
 }}
 let best=Infinity,result
 for(let ratio of [1,.9,.8,.7]){
 let w=Math.ceil(scale*b.w*ratio*S/ww)+4,h=Math.ceil(scale*b.h*ratio*S/hh)+4
 for(let y=1;y+h<S;y+=2)for(let x=1;x+w<S;x+=2){
 let count=cost[(y+h)*T+x+w]-cost[y*T+x+w]-cost[(y+h)*T+x]+cost[y*T+x]
 let mx=(x+w/2)/S,my=(y+h/2)/S
 let score=count/(w*h)+.022*(1-ratio)+.009*((mx-.5)**2+(my-.5)**2)
 if(score<best){best=score;result=[left+ww*mx,top+hh*my,scale*ratio]}
 }}
 return result
}

function place9(list,pg=pages[current],pos=null){
 if(!pg||!pages.includes(pg)||busy||gesture||!list.length)return
 if(!pos&&pg.el.getBoundingClientRect().bottom<Math.min(192,innerHeight*.38)&&pages[pg.idx+1]?.el.getBoundingClientRect().top<innerHeight*.5)pg=pages[pg.idx+1]
 finishText();closeMenu();setTool('select')
 if(!pg.layer)render(pg)
 const b=union(list.map(bounds)),r=pg.el.getBoundingClientRect(),v=view.getBoundingClientRect()
 let left=clamp((v.left-r.left)/zoom,0,pg.w),right=clamp((v.right-r.left)/zoom,0,pg.w)
 const toolsRect=rack.getBoundingClientRect()
 if(rack.dataset.edge==='left')left=clamp((Math.max(v.left,toolsRect.right+9)-r.left)/zoom,0,pg.w)
 if(rack.dataset.edge==='right')right=clamp((Math.min(v.right,toolsRect.left-9)-r.left)/zoom,0,pg.w)
 let top=clamp((Math.max(v.top,rack.dataset.edge==='top'?toolsRect.bottom+14:69)-r.top)/zoom,0,pg.h)
 let bottom=clamp((Math.min(v.bottom,innerHeight-52,rack.dataset.edge==='bottom'?toolsRect.top-9:innerHeight)-r.top)/zoom,0,pg.h)
 if(bottom-top<32/zoom||right-left<32/zoom){top=0;left=0;bottom=pg.h;right=pg.w}
 let scale=Math.min(1,(pg.w-4)/b.w,(pg.h-4)/b.h,.84*(right-left)/b.w,.80*(bottom-top)/b.h)
 let cx=pos?.[0]??(left+right)/2,cy=pos?.[1]??(top+bottom)/2
 if(!pos){let best=space9(pg,b,scale,left,top,right,bottom);if(best)[cx,cy,scale]=best}
 let x=clamp(cx-scale*b.w/2,2,pg.w-2-scale*b.w),y=clamp(cy-scale*b.h/2,2,pg.h-2-scale*b.h)
 let next=list.map(o=>({...o,w:Math.max(.05,round(o.w*scale)),p:o.p.map(([u,v,...z])=>[round(x+(u-b.x)*scale),round(y+(v-b.y)*scale),...z])}))
 replace(pg,pg.ink.concat(next));select(pg,next)
 selection.placed=true
 updateHint9()
}
function choosePhoto9(){
 if(gesture||busy||!D)return
 let input=$('photo9');input.value='';input.click()
}
$('photo9').onchange=e=>{let f=e.target.files[0];if(f)insertPhoto9(f)}
function isPhoto9(f){return f?.type.startsWith('image/')||/\.(?:jpe?g|png|webp|gif|bmp|avif)$/i.test(f?.name||'')}
let decoding9=false
async function insertPhoto9(file,pg=pages[current],point=null){
 if(gesture||busy||!pg||decoding9)return
 if(!isPhoto9(file)||file.type==='image/svg+xml'||file.size>45000000){say('请选择 45 MB 以内的 PNG、JPG 或 WebP 图片');return}
 const doc=D
 decoding9=true
 let bm=null,canvas=el('canvas')
 try{
 bm=await createImageBitmap(file,{imageOrientation:'from-image'})
 if(!bm.width||!bm.height)throw Error()
 const k=Math.min(1,2800/Math.max(bm.width,bm.height),Math.sqrt(4800000/(bm.width*bm.height)))
 canvas.width=Math.max(1,Math.round(bm.width*k));canvas.height=Math.max(1,Math.round(bm.height*k))
 const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(bm,0,0,canvas.width,canvas.height)
 let data=canvas.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/png',.94)
 if(data.length>6500000){
 const sc=Math.min(1,Math.sqrt(5000000/data.length))
 canvas.width=Math.max(1,Math.floor(canvas.width*sc));canvas.height=Math.max(1,Math.floor(canvas.height*sc))
 ctx.drawImage(bm,0,0,canvas.width,canvas.height);data=canvas.toDataURL('image/png')
 }
 let scale=Math.min(pg.w*.49/canvas.width,pg.h*.43/canvas.height,Math.max(.60,110/Math.max(canvas.width,canvas.height)))
 const o={t:'image',c:'#20324b',w:1,p:[[0,0],[Math.max(1,canvas.width*scale),Math.max(1,canvas.height*scale)]],data,label:(file.name||'图片').replace(/\.[a-z0-9]+$/i,'').slice(0,45)}
 if(!validMedia9(o))throw Error()
 if(doc===D&&pages.includes(pg)&&!gesture&&!busy&&!dialog.open)place9([o],pg,point)
 else say('页面已切换，请重新插入图片')
 }catch{say('无法读取这张图片，试试 PNG 或 JPG 文件',2800)}
 finally{bm?.close();canvas.width=canvas.height=0;decoding9=false}
}
let pasteSignal9=0,copyStamp9=0
// The editor's selected ink stays local. Replace any older image clipboard entry
// when a new selection is copied so Cmd+V respects the most recent copy.
for(const kind of ['copy','cut'])document.addEventListener(kind,e=>{
 if(!e.clipboardData||!copyBuffer||performance.now()-copyStamp9>550||editing||dialog.open||e.target.closest?.('input,textarea,[contenteditable]'))return
 e.clipboardData.setData('application/x-zhishang-selection','1')
 e.preventDefault();copyStamp9=-1000
})

function requestPaste9(){
 const code=++pasteSignal9,pg=pages[current],copy=copyEpoch19
 // Some tablet drivers send a shortcut without generating the browser's paste event.
 setTimeout(()=>{if(code===pasteSignal9&&pg===pages[current]&&copy===copyEpoch19&&!editing&&!dialog.open&&!busy&&!gesture)pasteLocal19(pg)},180)
}
document.addEventListener('paste',e=>{
 pasteSignal9++
 if(!D||busy||editing||dialog.open||e.target.closest?.('input,textarea,[contenteditable]'))return
 let f=Array.from(e.clipboardData?.files||[]).find(isPhoto9)
 if(f){
  e.preventDefault()
  const target=crop10&&crop10!==copySource19?crop10:null,b=target?.extent
  if(b)insertPhoto9(f,target.pg,[b.x+b.w/2,b.y+b.h/2])
  else insertPhoto9(f)
 }
 else if(copyBuffer||pageClip19){e.preventDefault();pasteLocal19()}
})
// Keep reusable selections separately from the currently open PDF and its draft.
const favPrefix9='paper.stamp.1/'
async function favRead9(){
 let d=await db;if(!d)throw Error()
 return new Promise((resolve,reject)=>{
 let r=d.transaction('records').objectStore('records').getAll(IDBKeyRange.bound(favPrefix9,favPrefix9+'\uffff'))
 r.onsuccess=()=>resolve(r.result.sort((a,b)=>b.time-a.time));r.onerror=reject
 })
}
async function saveFav9(list,btn){
 if(!list.length||btn.disabled)return
 const o=list[0],name=list.length>1?'组合标记':o.t==='axis'?diagrams9[o.kind]:o.t==='image'?o.label||'图片':o.t==='text'?o.s.slice(0,22):shapes[o.t]?.[1]||'手写标记'
 const item={key:favPrefix9+crypto.randomUUID(),time:Date.now(),name,items:list.map(o=>translate(o,0,0))}
 btn.disabled=true
 try{
 safeModel(item.items)
 await writeDB(s=>s('records').put(item,item.key))
 btn.lastChild.textContent='已收藏';btn.classList.add('starred9')
 say('已存入「插入 → 收藏夹」，可跨讲义使用',1800)
 }catch{btn.disabled=false;say('收藏失败，请检查浏览器存储空间',3000)}
}
async function openFav9(){
 if(gesture||busy||!D)return
 finishText();closeMenu()
 let items
 try{items=await favRead9()}catch{say('无法读取收藏夹，请允许浏览器本地存储');return}
 let panel=el('div','fav9'),grid=el('div','favGrid9 scroll')
 let info=el('p');info.textContent='轻点即可插入当前页。收藏保存在本机浏览器。'
 let empty=el('div','favEmpty9');empty.innerHTML=ic('Star')+'<b>收藏常用素材</b><span>选中图片、图形或圈出手写标记，再点「收藏」。</span>'
 let close=el('button','closeFav9');close.innerHTML=ic('X');close.setAttribute('aria-label','关闭收藏夹');close.onclick=()=>dialog.close()
 panel.append(close,info,empty,grid)
 function renderFav(){
 grid.replaceChildren();empty.hidden=!!items.length;grid.hidden=!items.length
 for(let item of items){
 let tile=el('div','tile9'),ins=el('button','use9'),row=el('div','favRow9')
 let b=grow(union(item.items.map(bounds)),4),pic=svg('svg',{viewBox:[b.x,b.y,b.w,b.h].join(' '),preserveAspectRatio:'xMidYMid meet'})
 for(let o of item.items)pic.append(inkNode(o))
 ins.append(pic);ins.title='插入「'+item.name+'」';ins.setAttribute('aria-label',ins.title)
 ins.onclick=()=>{dialog.close();place9(item.items)}
 let name=el('button','favName9');name.textContent=item.name;name.title=ins.title
 let pencil=el('button');pencil.innerHTML=ic('Pencil');pencil.title='重命名';pencil.setAttribute('aria-label','重命名')
 let del=el('button','deleteFav9');del.title='移出收藏夹';del.setAttribute('aria-label',del.title);del.innerHTML=ic('Trash2')
 const edit=()=>{
 let input=el('input');input.type='text';input.value=item.name;input.maxLength=45;input.setAttribute('aria-label','素材名称');row.replaceChildren(input);input.focus();input.select()
 let done=false
 const commit=async(cancel=false)=>{
 if(done)return;done=true
 const value=input.value.trim()
 if(value&&!cancel&&value!==item.name){
 try{await writeDB(s=>s('records').put({...item,name:value},item.key));item.name=value}
 catch{info.textContent='未能保存名称，请检查浏览器存储权限。'}
 }
 renderFav()
 }
 input.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();commit(e.key==='Escape')}}
 input.onblur=()=>commit()
 }
 pencil.onclick=edit;name.onclick=ins.onclick
 del.onclick=()=>{
 const yes=el('button','danger'),no=el('button')
 yes.textContent='移除';no.textContent='取消'
 no.onclick=()=>renderFav()
 yes.onclick=async()=>{
 try{await writeDB(s=>s('records').delete(item.key));items=items.filter(i=>i!==item);renderFav()}
 catch{info.textContent='删除失败，请重试。'}
 }
 row.replaceChildren(no,yes)
 }
 row.append(name,pencil,del);tile.append(ins,row);grid.append(tile)
 }
 }
 renderFav();modal('收藏夹',panel,[])
}
function selectionHint9(){
 if(lineOf10(selection))return '拖端点转动 · Shift 锁定角度'
 if(selection?.list.length===1&&vertices15(selection.list[0]))return '拖顶点微调 · Shift 等比缩放'
 if(hasFrame9(selection))return '拖角缩放 · 拖边调宽高'
 return copyBuffer?'点选或圈选':'圈住原题可另页讲解'
}
function updateHint9(){
 const hint=$('context').querySelector('.selectionHelp')
 if(hint)hint.textContent=selectionHint9()
}
function corners9({x,y,w,h}){return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}
function hasFrame9(s){return s&&s.list.length===1&&(media9(s.list[0])||['rect','ellipse','triangle','poly','mask'].includes(s.list[0].t))}
// Work with actual corners. Existing rect objects use two opposite points on disk.
// A free corner produces a closed polygon, which the PDF writer already understands.
function vertices15(o){
 if(!o)return null
 if(o.t==='rect')return corners9(box(o.p[0],o.p[1]))
 if((o.t==='triangle'||o.t==='poly')&&o.p.length>=4&&o.p.length<=65)return o.p.slice(0,-1)
 return null
}
function scalePoints15(pg,v,index,target){
 let a=v[index],anchor
 if(v.length%2===0)anchor=v[(index+v.length/2)%v.length]
 else anchor=mid(v[(index+(v.length-1)/2)%v.length],v[(index+(v.length+1)/2)%v.length])
 const [x,y]=anchor,dx=a[0]-x,dy=a[1]-y,denom=dx*dx+dy*dy
 if(denom<.001)return v
 let k=((target[0]-x)*dx+(target[1]-y)*dy)/denom,max=Infinity
 for(const [u,w] of v){
 if(u>x)max=Math.min(max,(pg.w-x)/(u-x));else if(u<x)max=Math.min(max,-x/(u-x))
 if(w>y)max=Math.min(max,(pg.h-y)/(w-y));else if(w<y)max=Math.min(max,-y/(w-y))
 }
 k=clamp(k,Math.min(1,10/(zoom*Math.sqrt(denom))),Math.max(1,max))
 return v.map(([u,w])=>[round(x+(u-x)*k),round(y+(w-y)*k)])
}
function dragVertex15(g,p,e){
 const {obj:o,pg,s}=g,idx=g.handle-20,v=g.vertices15
 if(!v||idx<0||idx>=v.length)return
 const start=v[idx],moved=[start[0]+p[0]-g.start[0],start[1]+p[1]-g.start[1]]
 const lock=!!e.shiftKey
 let next,points
 if(lock){
 $('magnet10').hidden=true
 points=scalePoints15(pg,v,idx,moved)
 if(o.t==='rect')next={...o,p:[points[0],points[2]]}
 }else{
 points=v.map(a=>a.slice())
 points[idx]=magnet10(g,moved,e,null)
 }
 if(points.some((a,i)=>dist(a,points[(i+1)%points.length])*zoom<1.5))return
 next??={...o,t:o.t==='rect'?'poly':o.t,p:points.concat([points[0].slice()])}
 g.next=next
 const d=geometry(next).d.map(row=>row.join(' ')).join(' ')
 s.nodes[0].setAttribute('d',d)
 s.path.querySelector('.aura')?.setAttribute('d',d)
 s.path.querySelector('.boundary')?.remove()
 const dots=s.path.querySelectorAll('.knob9')
 for(const [i,[x,y]] of points.entries()){dots[i].setAttribute('cx',x);dots[i].setAttribute('cy',y)}
}

function frame9(g,s){
 if(vertices15(s.list[0])){
 for(const [i,[cx,cy]] of handles10(s).entries()){
 g.append(svg('circle',{cx,cy,r:5.35/zoom,'data-vertex':i,class:'knob9 vertex15',fill:'white',stroke:'#2563c3','stroke-width':1.85,'vector-effect':'non-scaling-stroke'}))
 }
 return
 }
 const {x,y,w:width,h:height}=s.b
 if(!s.loop)g.append(svg('rect',{class:'frame9',x,y,width,height,rx:2/zoom,fill:'none',stroke:'#2369da','stroke-width':1.3,'vector-effect':'non-scaling-stroke'}))
 for(let [cx,cy] of handles10(s))g.append(svg('circle',{cx,cy,r:5.1/zoom,class:'knob9',fill:'white',stroke:'#2466db','stroke-width':1.9,'vector-effect':'non-scaling-stroke'}))
}
// The lasso keeps its freeform outline. Ordinary strokes and groups have
// one diagonal handle. Geometry retains the original per-vertex tools.
const scalable27=s=>!!s&&!s.crop&&!hasFrame9(s)&&!lineOf10(s)
function gripPoint27(s){
 const b=s.extent
 return [Math.min(s.pg.w-10/zoom,b.x+b.w+10/zoom),Math.min(s.pg.h-10/zoom,b.y+b.h+10/zoom)]
}
function scaleGrip27(parent,s){
 const [x,y]=gripPoint27(s),t=svg('g',{transform:'translate('+x+' '+y+')'})
 const icon=svg('g',{class:'sizeGrip27',transform:'scale('+1/zoom+')'})
 icon.append(svg('circle',{cx:0,cy:0,r:9,fill:'#296bda',stroke:'white','stroke-width':1.5}))
 for(const points of ['-3.6,0 -3.6,-3.6 0,-3.6','-3.5,-3.5 3.5,3.5','3.6,0 3.6,3.6 0,3.6']){
  icon.append(svg('polyline',{points,fill:'none',stroke:'white','stroke-width':1.45,'stroke-linecap':'round','stroke-linejoin':'round'}))
 }
 t.append(icon);parent.append(t)
}
function scaleLimits27(s){
 const b=s.b||s.extent
 let max=Math.min(5,s.pg.w/Math.max(.001,b.w),s.pg.h/Math.max(.001,b.h))
 let min=Math.min(1,6/(Math.max(.01,b.w,b.h)*zoom))
 for(const o of s.list||[]){
  if(!media9(o))max=Math.min(max,300/o.w)
  if(o.t==='text')min=Math.max(min,3/o.w)
  if(media9(o)){const m=bounds(o);min=Math.max(min,.1/Math.max(.001,Math.min(m.w,m.h)))}
 }
 return [clamp(min,.10,1),Math.max(1,max)]
}
function scaleChange27(s,k,at=null){
 const b=s.b||s.extent,[lo,hi]=scaleLimits27(s)
 k=clamp(k,lo,hi)
 const [x,y]=at||[b.x+b.w/2,b.y+b.h/2]
 function shift(pos,len,center,total){
  const target=clamp(center+(pos-center)*k,Math.min(0,pos),Math.max(0,total-k*len))
  return target-pos*k
 }
 return {k,dx:shift(b.x,b.w,x,s.pg.w),dy:shift(b.y,b.h,y,s.pg.h)}
}
function previewSize27(s,{k,dx,dy}){
 const tf='matrix('+[k,0,0,k,dx,dy].join(' ')+')'
 for(const n of [...(s.nodes||[]),s.path])n?.setAttribute('transform',tf)
 s.path?.querySelector('.sizeGrip27')?.setAttribute('transform','scale('+1/(zoom*k)+')')
 for(const n of s.path?.querySelectorAll('.knob9,.end10')||[])n.setAttribute('r',5.3/zoom/k)
}
function clearSize27(s){
 for(const n of [...(s.nodes||[]),s.path])n?.removeAttribute('transform')
 s.path?.querySelector('.sizeGrip27')?.setAttribute('transform','scale('+1/zoom+')')
 for(const n of s.path?.querySelectorAll('.knob9,.end10')||[])n.setAttribute('r',5.3/zoom)
}
function scaled27(list,{k,dx,dy}){
 return list.map(o=>({...o,w:media9(o)?o.w:clamp(round(k*o.w),.05,300),
  p:o.p.map(([x,y,...z])=>[round(x*k+dx),round(y*k+dy),...z])}))
}
function commitSize27(s,t){
 if(s!==selection||busy||gesture||Math.abs(t.k-1)<.001)return
 const loop=s.loop?.map(([x,y])=>[round(x*t.k+t.dx),round(y*t.k+t.dy)])||null
 commit10(s,scaled27(s.list,t),loop)
}
async function copySize27(s,t){
 if(s!==crop10||s.pending||D!==s.doc)return
 s.pending=true
 try{
  const {o}=await(s.job??=renderCrop10(s))
  if(s!==crop10||busy||gesture||D!==s.doc)return
  const pg=s.pg,copy=scaled27([o],t)[0],b=bounds(copy)
  if(!validMedia9(copy))throw Error('crop')
  const item=translate(copy,...placeCopy27(pg,b,s.extent))
  setTool('select');replace(pg,pg.ink.concat(item));select(pg,[item])
  say('已选中图片副本，可拖动或拉角调整。',1700)
 }catch{s.job=null;say('无法截取，请缩小选区后重试')}
 finally{s.pending=false}
}
// Keep the selection visible during preview, even with a narrow sidebar.
function scalePanel27(s,button){
 const a=button.getBoundingClientRect(),r=s.pg.el.getBoundingClientRect(),b=s.extent
 const W=pop.offsetWidth,H=pop.offsetHeight,x=a.left+(a.width-W)/2
 const left=r.left+b.x*zoom,right=left+b.w*zoom,top=r.top+b.y*zoom,bottom=top+b.h*zoom
 const c=$('choice').getBoundingClientRect()
 const v=view.getBoundingClientRect()
 const options=[[x,c.top-H-9],[x,c.bottom+9],[left-W-20,top],[right+20,top],[x,top-H-18],[x,bottom+20]]
 const area=(x,y,r)=>Math.max(0,Math.min(x+W,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+H,r.bottom)-Math.max(y,r.top))
 const avoid=[rack,$('actions'),$('recentsBtn')].map(n=>n.getBoundingClientRect())
 let best,low=Infinity
 for(const [u,w] of options){
  const X=clamp(u,10,innerWidth-W-10),Y=clamp(w,10,innerHeight-H-10)
  const cost=area(X,Y,c)*30+area(X,Y,{top,bottom,left,right})*8+avoid.reduce((n,e)=>n+area(X,Y,e),0)*3+
   Math.hypot(X-x,Y+H/2-a.top)+Math.max(0,v.left-X)*2
  if(cost<low){low=cost;best=[X,Y]}
 }
 pop.style.left=best[0]+'px';pop.style.top=best[1]+'px'
}
function placeCopy27(pg,b,src){
 const pad=13/zoom,r=pg.el.getBoundingClientRect(),v=view.getBoundingClientRect()
 const maxX=Math.max(0,pg.w-b.w),maxY=Math.max(0,pg.h-b.h)
 const obstacle=pg.ink.map(bounds)
 const area=(x,y,box)=>Math.max(0,Math.min(x+b.w,box.x+box.w)-Math.max(x,box.x))*Math.max(0,Math.min(y+b.h,box.y+box.h)-Math.max(y,box.y))
 const visible={x:(v.left-r.left)/zoom,y:(v.top-r.top)/zoom,w:v.width/zoom,h:v.height/zoom}
 const bx=src.x+src.w+pad,by=src.y+src.h+pad
 let best,low=Infinity
 for(const [u,w] of [[b.x,by],[bx,src.y],[b.x,src.y-b.h-pad],[src.x-b.w-pad,src.y],[bx,by],[b.x,b.y+pad]]){
  const x=clamp(u,0,maxX),y=clamp(w,0,maxY)
  const cost=Math.max(0,b.w*b.h-area(x,y,visible))*8+area(x,y,src)*4+obstacle.reduce((n,t)=>n+area(x,y,t),0)
  if(cost<low){low=cost;best=[x-b.x,y-b.y]}
  if(cost<.001)break
 }
 return best
}

function scaleMenu27(s,anchor){
 if(gesture||busy||s!==(selection||crop10))return
 if(pop.anchor===anchor&&!pop.hidden){closeMenu();return}
 const [lo,hi]=scaleLimits27(s),body=el('div','scale27'),row=el('div','scaleHead27')
 const label=el('span'),number=el('output'),input=el('input'),steps=el('div','scaleSteps27')
 label.textContent=s.crop?'缩放图片副本':'缩放选区';number.textContent='100%'
 row.append(label,number);input.type='range';input.min=Math.ceil(lo*100)
 input.max=Math.floor(Math.min(3,hi)*100);input.step=1;input.value=100
 input.setAttribute('aria-label',label.textContent)
 body.append(row,input,steps)
 const finish=value=>{
  if(pop.anchor!==anchor)return
  const t=scaleChange27(s,value/100)
  closeMenu()
  if(s.crop)copySize27(s,t)
  else commitSize27(s,t)
 }
 for(const value of [50,75,125,150,200]){
  const b=el('button');b.textContent=value+'%';b.disabled=value<input.min*1||value>input.max*1
  b.onclick=()=>finish(value);steps.append(b)
 }
 input.oninput=()=>{number.textContent=input.value+'%';previewSize27(s,scaleChange27(s,input.value/100))}
 input.onchange=()=>finish(+input.value)
 input.onpointercancel=()=>closeMenu()
 menu(anchor,[body]);scalePanel27(s,anchor)
 pop.unscale27=()=>clearSize27(s)
}

function knob9(pg,p,stylus){
 let s=selection;if(!s||s.pg!==pg)return -1
 if(scalable27(s))return dist(p,gripPoint27(s))*zoom<(stylus?18:13)?99:-1
 let best=-1,min=(stylus?17:13)/zoom
 // Even on a short segment the middle must move the whole object.
 const line=lineOf10(s)
 if(line)min=Math.min(min,dist(...line.p)*.295)
 handles10(s).forEach((q,i)=>{let d=dist(p,q);if(d<min){min=d;best=lineOf10(s)?8+i:vertices15(s.list[0])?20+i:i}})
 return best
}
function resizeStart9(g,k){
 g.type='size9';g.s=selection;g.origin=corners9(g.s.b)[(k+2)%4];g.corner=corners9(g.s.b)[k];g.scale=1
 $('choice').hidden=true;gesture=g;capturePointer(g)
}
function resize9(g,p){
 const {pg,s,origin:[x,y],corner:[u,v]}=g,dx=u-x,dy=v-y
 let k=1+((p[0]-g.start[0])*dx+(p[1]-g.start[1])*dy)/Math.max(.0001,dx*dx+dy*dy)
 if(g.whole27){
  const t=g.trans27=scaleChange27(s,k,g.origin)
  previewSize27(s,t)
  const label=$('snapHint');label.textContent=Math.round(t.k*100)+'%';label.hidden=false
  return
 }
 let limit=Math.min((dx>0?pg.w-x:x)/Math.abs(dx),(dy>0?pg.h-y:y)/Math.abs(dy),...s.list.map(o=>300/o.w))
 k=clamp(k,Math.min(1,42/zoom/Math.max(s.b.w,s.b.h),limit),limit)
 if(!Number.isFinite(k)||k<=0)return
 g.scale=k
 const tf='translate('+x+' '+y+') scale('+k+') translate('+(-x)+' '+(-y)+')'
 for(const n of [...s.nodes,s.path])n?.setAttribute('transform',tf)
 for(const n of s.path.querySelectorAll('.knob9'))n.setAttribute('r',5.1/zoom/k)
}
function resizeEnd9(g,cancel){
 let {s,pg,scale:k,origin:[x,y]}=g
 if(g.whole27){
  clearSize27(s)
  if(!cancel&&g.trans27)commitSize27(s,g.trans27)
  positionChoice();return
 }
 deselect()
 let list=s.list
 if(!cancel&&Math.abs(k-1)>.001){
 const changed=new Map(list.map(o=>[o,{...o,w:media9(o)?o.w:clamp(round(o.w*k),.05,300),p:o.p.map(([u,v,...z])=>[round(x+(u-x)*k),round(y+(v-y)*k),...z])}]))
 replace(pg,pg.ink.map(o=>changed.get(o)||o));list=[...changed.values()]
 }
 let loop=s.loop
 if(loop&&!cancel&&Math.abs(k-1)>.001)loop=loop.map(([u,v])=>[x+(u-x)*k,y+(v-y)*k])
 select(pg,list,loop,s.fresh21);selection.placed=s.placed
}

function bounds(o){
 let [x,y]=o.p[0]
 if(o.t==='text'){measure.font=o.w+'px '+font;let lines=o.s.split('\n');return {x,y,w:Math.max(...lines.map(s=>measure.measureText(s).width),3)+2,h:o.w*1.4*lines.length}}
 if(media9(o)||o.t==='mask')return box(o.p[0],o.p[1])
 let l=x,t=y,r=x,b=y;for(let [u,v] of o.p){l=Math.min(l,u);t=Math.min(t,v);r=Math.max(r,u);b=Math.max(b,v)}
 return grow({x:l,y:t,w:r-l,h:b-t},o.t==='arrow'?6+o.w:o.w*.55)
}
const mid=(a,b)=>[round((a[0]+b[0])/2),round((a[1]+b[1])/2)]
function smooth(ps){
 let out=[['M',...ps[0].slice(0,2)]]
 if(ps.length<2)return out.concat([['L',ps[0][0]+.01,ps[0][1]]])
 for(let i=1;i<ps.length-1;i++)out.push(['Q',...ps[i].slice(0,2),...mid(ps[i],ps[i+1])])
 out.push(['L',...ps.at(-1).slice(0,2)]);return out
}
function geometry(o){
 let {t,p,w}=o,[x,y]=p[0],[a,b]=p.at(-1),d,fill=false
 if(t==='mask'||t==='rect'){d=[['M',x,y],['L',x,b],['L',a,b],['L',a,y],['Z']];fill=t==='mask'}
 else if(t==='polyline'){d=p.map(([a,b],i)=>[i?'L':'M',a,b])}
 else if(t==='triangle'||t==='poly'){d=p.slice(0,-1).map(([a,b],i)=>[i?'L':'M',a,b]);d.push(['Z'])}
 else if(t==='ellipse'){
 let u=(a+x)/2,v=(b+y)/2,h=(u-x)*.552285,k=(v-y)*.552285
 d=[['M',x,v],['C',x,v-k,u-h,y,u,y],['C',u+h,y,a,v-k,a,v],['C',a,v+k,u+h,b,u,b],['C',u-h,b,x,v+k,x,v],['Z']]
 }else if(t==='arrow'){
 let theta=Math.atan2(b-y,a-x),len=Math.min(7+w*2,Math.hypot(a-x,b-y)*.4)
 d=[['M',x,y],['L',a,b]]
 for(let s of [-.49,.49])d.push(['M',a,b],['L',a-len*Math.cos(theta+s),b-len*Math.sin(theta+s)])
 }else if(t==='pen'&&p.length>2&&p[0].length===3){
 let left=[],right=[]
 for(let i=0;i<p.length;i++){
 let [u,v,z]=p[i],q=p[Math.max(0,i-1)],r=p[Math.min(i+1,p.length-1)],az=Math.atan2(r[1]-q[1],r[0]-q[0]),wd=w*(.46+1.07*(z??.5))*.5
 let dx=wd*Math.sin(az),dy=-wd*Math.cos(az);left.push([round(u+dx),round(v+dy)]);right.push([round(u-dx),round(v-dy)])
 }
 d=smooth(left)
 function cap(q,l,r){
 let dx=(r[0]-l[0])/2,dy=(r[1]-l[1])/2,x=q[0]+dy,y=q[1]-dx,k=.552285
 d.push(['C',round(l[0]+k*dy),round(l[1]-k*dx),round(x-k*dx),round(y-k*dy),round(x),round(y)],
 ['C',round(x+k*dx),round(y+k*dy),round(r[0]+k*dy),round(r[1]-k*dx),...r])
 }
 cap(p.at(-1),left.at(-1),right.at(-1))
 let rr=smooth(right.slice().reverse());d.push(...rr.slice(1));cap(p[0],right[0],left[0]);d.push(['Z']);fill=true
 }else d=smooth(p)
 return {d,fill}
}
function svg(tag,attrs={}){let e=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function inkNode(o){
 if(media9(o))return mediaNode9(o)
 if(o.t==='text'){
 let e=svg('text',{'font-size':o.w,'font-family':font,fill:o.c,'xml:space':'preserve'});e.style.whiteSpace='pre'
 for(let [i,s] of o.s.split('\n').entries()){let l=svg('tspan',{x:o.p[0][0],y:o.p[0][1]+(1+i*1.4)*o.w});l.textContent=s;e.append(l)}return e}
 let {d,fill}=geometry(o),e=svg('path',{d:d.map(a=>a.join(' ')).join(' '),fill:fill?o.c:'none',stroke:fill?'none':o.c,'stroke-width':o.w,'stroke-linecap':'round','stroke-linejoin':'round'})
 if(o.t==='marker')e.setAttribute('class','hilite')
 if(dashPattern(o))e.setAttribute('stroke-dasharray',dashPattern(o).join(' '))
 return e
}
function inkLayer(pg){let e=svg('svg',{class:'layer',viewBox:'0 0 '+pg.w+' '+pg.h,preserveAspectRatio:'none'});return e}
function paint(pg,mini=false){
 if(mini)miniQueue19.delete(pg)
 let layer=mini?pg.mini:pg.layer;if(!layer||!layer.isConnected)return
 let frag=document.createDocumentFragment()
 for(let o of pg.ink){if(!mini&&editing?.item===o)continue;frag.append(inkNode(o))}
 layer.replaceChildren(frag)
 if(!mini)drawSelection(pg)
}
let markedOnly=false
function filterThumbs(on){
 let n=pages.reduce((a,p)=>a+Number(!!p.ink.length),0)
 if(on&&!n){say('还没有带批注的页面');on=false}
 markedOnly=on;$('filterBtn').classList.toggle('active',on);$('filterBtn').setAttribute('aria-pressed',String(on))
 for(let p of pages)p.tb.hidden=on&&!p.ink.length
 $('count').textContent=on?n+'/'+pages.length:pages.length
 tip($('filterBtn'),on?'显示全部页面':'只看有批注的页面')
}
bind('filterBtn',()=>filterThumbs(!markedOnly))
function refresh(pg){pg.tb.classList.toggle('marked',!!pg.ink.length);if(markedOnly)filterThumbs(true);paint(pg);paint(pg,true)}
// Selection geometry is stored in page coordinates. It never enters the ink layer.
function makeOutline(pg,live=false){
 let root=svg('svg',{viewBox:'0 0 '+pg.w+' '+pg.h,class:'lasso-layer'+(live?' live':''),preserveAspectRatio:'none','aria-hidden':'true'})
 let outline=svg('path',{'vector-effect':'non-scaling-stroke','fill-rule':'evenodd','stroke-linejoin':'round','stroke-linecap':'round'})
 root.append(outline);pg.el.append(root);return outline
}
function loopD(loop){return smooth(loop).map(x=>x.join(' ')).join(' ')}
function drawSelection(pg){
 pg.el.querySelector('.lasso-layer:not(.live)')?.remove()
 let s=selection
 if(s?.pg!==pg||!pg.layer)return
 let mark=new Set(s.list)
 s.nodes=[]
 pg.ink.forEach((o,i)=>{
 if(!mark.has(o))return
 let n=pg.layer.children[i];if(n){n.classList.add('pickedInk');s.nodes.push(n)}
 })
 let path=makeOutline(pg),root=path.parentNode,group=svg('g'),halo=svg('g',{opacity:'.28'})
 s.path=group;root.append(group);group.append(halo,path);path.setAttribute('class','boundary')
 if(hasFrame9(s))frame9(group,s)
 if(scalable27(s))scaleGrip27(group,s)
 if(lineOf10(s))for(const [cx,cy] of handles10(s))group.append(svg('circle',{class:'end10',cx,cy,r:Math.min(5.6/zoom,Math.max(1.8/zoom,dist(...lineOf10(s).p)*.19)),fill:'white',stroke:'#2166d3','stroke-width':2,'vector-effect':'non-scaling-stroke'}))
 for(let n of s.nodes){
 if(n.matches('.axis9,.pic9'))continue
 let clone=n.cloneNode(true)
 clone.setAttribute('class','aura')
 clone.style.strokeWidth=((n.getAttribute('stroke')==='none'?0:Number(n.getAttribute('stroke-width'))||0)+5/zoom)+'px'
 halo.append(clone)
 }
 if(s.loop?.length>2)path.setAttribute('d',loopD(s.loop)+' Z')
 else path.remove()
}
function inLoop(p,loop,pad=0){
 let yes=false,[x,y]=p
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
 let a=loop[j],b=loop[i]
 if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes
 if(pad&&x>=Math.min(a[0],b[0])-pad&&x<=Math.max(a[0],b[0])+pad&&y>=Math.min(a[1],b[1])-pad&&y<=Math.max(a[1],b[1])+pad&&segDist(p,a,b)<=pad)return true
 }
 return yes
}
function selectionTarget(pg,p,stylus){
 // A line or a label inside a bigger figure gets priority over its background.
 let o=nearestInk(pg,p,(stylus?11:8)/zoom,true)
 if(o)return o
 let winner=null,area=Infinity
 for(let j=pg.ink.length-1;j>=0;j--){
 let obj=pg.ink[j]
 if(!['rect','ellipse','poly','triangle'].includes(obj.t))continue
 let b=bounds(obj)
 if(!inside(p,b)||b.w*b.h>=area)continue
 let isInside=obj.t==='rect'||(obj.t==='ellipse'
 ? Math.pow(2*(p[0]-b.x)/b.w-1,2)+Math.pow(2*(p[1]-b.y)/b.h-1,2)<=1
 : inLoop(p,obj.p))
 if(isInside){area=b.w*b.h;winner=obj}
 }
 return winner
}
function canMove(pg,p,stylus){
 let s=selection
 if(!s||pg!==s.pg)return false
 let pad=(stylus?16:11)/zoom
 if(lineOf10(s)&&!s.loop)return hit(lineOf10(s),p,pad)
 if(s.fresh21){
  const o=s.list[0]
  if(!inside(p,grow(s.b,pad)))return false
  if(hit(o,p,(stylus?10:6)/zoom))return true
  if(o.t==='rect')return inside(p,s.b)
  if(o.t==='ellipse')return ((p[0]-s.b.x)*2/s.b.w-1)**2+((p[1]-s.b.y)*2/s.b.h-1)**2<=1
  return inLoop(p,o.p)
 }
 return s.loop?inside(p,grow(s.extent,pad))&&(inLoop(p,s.loop,pad)||s.list.some(o=>hit(o,p,pad))):inside(p,grow(s.b,pad))
}
function beginSelection(g,e){
 let {pg,start:p}=g,obj=g.targetInk,same=selection?.pg===pg
 let prior=same?selection.list:null
 if(e.shiftKey&&obj){
 let list=prior?.includes(obj)?prior.filter(x=>x!==obj):[...(prior||[]),obj]
 select(pg,list);return false
 }
 if(!e.shiftKey){
 if(same&&canMove(pg,p,g.stylus)&&(!obj||prior.includes(obj)||media9(obj)&&!prior.some(media9)||lineOf10(selection)&&hit(lineOf10(selection),p,(g.stylus?7:5)/zoom))){startMove(g);return true}
 if(obj){
 select(pg,[obj]);g.justPicked15=true;startMove(g);return true
 }
 }
 startLasso(g,e);return true
}

function inLasso(o,loop,b){
 if(pinned24(o))return false
 let hit=hitShape(o),rect=hit.b
 if(!overlap(grow(b,3/zoom),rect))return false
 let pad=Math.min(6/zoom,2.8/zoom+o.w*.3)
 if(media9(o)||o.t==='text'||o.t==='mask'){
 let count=0
 for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)
 count+=inLoop([rect.x+rect.w*i/6,rect.y+rect.h*j/4],loop,pad)
 return count>=(media9(o)?10:4)
 }
 // Weight by arc length so dense samples and sparse straight lines behave alike.
 let length=0,covered=0
 for(let [a,c] of hit.pieces){
 let d=dist(a,c),n=clamp(Math.ceil(d*zoom/5),1,900)
 length+=d
 for(let i=0;i<n;i++){
 let t=(i+.5)/n,q=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]
 if(inside(q,grow(b,pad))&&inLoop(q,loop,pad))covered+=d/n
 }
 }
 return length>0?covered>=length*.28:inLoop(o.p[0],loop,pad)
}
function startMove(g){
 g.type='drag';g.s=selection;g.dx=g.dy=0
 if(!g.fromHandle&&!g.justPicked15){
 const hitRadius=(g.stylus?6:4)/zoom
 g.blank15=!selection.list.some(o=>hit(o,g.start,hitRadius))
 }
 $('choice').hidden=true;view.classList.add('lifting')
}
function moveGroup(g,p,e){
 let s=g.s,b=s.b
 let dx=p[0]-g.start[0],dy=p[1]-g.start[1]
 if(!g.moved&&Math.hypot(dx,dy)*zoom<(g.blank15?(g.stylus?9:5):(g.stylus?5:2)))return
 g.moved=true
 if(lineOf10(s)&&!s.loop)[dx,dy]=moveSnap10(g,dx,dy,e)
 g.dx=round(clamp(dx,Math.min(-b.x,0),Math.max(0,g.pg.w-b.x-b.w)))
 g.dy=round(clamp(dy,Math.min(-b.y,0),Math.max(0,g.pg.h-b.y-b.h)))
 let tf='translate('+g.dx+' '+g.dy+')'
 for(let n of [...s.nodes,s.path])n?.setAttribute('transform',tf)
}
function finishMove(g,cancel){
 let {s,pg,dx,dy}=g
 view.classList.remove('lifting')
 for(let n of [...s.nodes,s.path])n?.removeAttribute('transform')
 if(!cancel&&!g.moved&&g.editOnTap){
 pg.lastObj=null;deselect();startText(pg,g.editOnTap.p[0],g.editOnTap);return
 }
 if(g.moved)pg.lastObj=null
 if(!cancel&&g.blank15&&!g.moved){deselect();return}
 if(cancel||!dx&&!dy){positionChoice();return}
 const loop=s.loop?.map(([x,y])=>[round(x+dx),round(y+dy)])
 commit10(s,s.list.map(o=>translate(o,dx,dy)),loop)
}
function startLasso(g,e){
 let {pg,start:p}=g
 g.type='lasso';g.trail=[p];g.shift=e.shiftKey
 g.prior=selection
 if(g.prior)deselect()
 g.outline=makeOutline(pg,true)
 g.outline.setAttribute('d','M'+p.join(' ')+'l.01 0')
}
function traceLasso(g,p){
 if(dist(g.trail.at(-1),p)*zoom<1.4)return
 g.trail.push(p)
 if(g.trail.length>1100)g.trail=g.trail.filter((_,i)=>!(i%2))
}
function finishLasso(g,cancel,interrupted){
 let {pg,trail,prior}=g
 g.outline.parentNode?.remove()
 let restore=()=>{if(prior)select(prior.pg,prior.list,prior.loop)}
 if(cancel){restore();return}
 let b=span(trail),list=[],loop=null,tap=Math.hypot(b.w,b.h)*zoom<(g.stylus?9:6)
 if(tap){
 if(interrupted){deselect();return}
 let obj=selectionTarget(pg,g.start,g.stylus)
 if(obj)list=[obj]
 else if(!g.shift){
  const img=pictureAt24(pg,g.start)
  if(pinned24(img)){showUnlock24(g,img);return}
 }
 }else{
 let poly=simplify(trail,1.45/zoom)
 let area=0
 for(let i=0;i<poly.length;i++){let a=poly[i],c=poly[(i+1)%poly.length];area+=a[0]*c[1]-c[0]*a[1]}
 if(poly.length>=3&&Math.abs(area)*zoom*zoom>65&&Math.min(b.w,b.h)*zoom>4){
 loop=trail.map(xy)
 list=pg.ink.filter(o=>inLasso(o,poly,b))
 }else{
 // A single open sweep can pick a row of narrow strokes.
 let probe=evenPoints(trail,clamp(Math.ceil(Math.hypot(b.w,b.h)*zoom/4),16,450))
 list=pg.ink.filter(o=>!pinned24(o)&&overlap(grow(b,5/zoom),bounds(o))&&probe.some(q=>hit(o,q,5/zoom)))
 }
 }
 if(g.shift&&prior?.pg===pg){list=[...new Set([...prior.list,...list])];loop=null}
 if(list.length){select(pg,list,loop);return}
 if(!tap&&(pg.src!=null||copyBuffer?.length)&&Math.min(b.w,b.h)*zoom>8){offerCrop10(pg,b,loop);return}
 if(!tap)deselect()
}

function redraw(){pages.forEach(pg=>{if(pg.layer)paint(pg)})}
function discardPage(pg,small=false){
 if(!small&&crop10?.pg===pg)deselect()
 let prop=small?'tnJob':'job',wrap=small?pg.tp:pg.el
 pg[prop]?.task?.cancel();pg[prop]=null
 for(let c of all('canvas',wrap)){c.width=c.height=0;c.remove()}
 wrap.replaceChildren();pg[small?'mini':'layer']=null
 if(!pg.job&&!pg.tnJob&&pg.pdfPage){
 // Duplicated sheets may refer to the same source page.
 if(!pages.some(p=>p!==pg&&p.pdfPage===pg.pdfPage&&(p.job||p.tnJob)))pg.pdfPage.cleanup()
 pg.pdfPage=null
 }
}
async function render(pg,small=false){
 let wrap=small?pg.tp:pg.el,k=small?'tnJob':'job',layer=small?'mini':'layer'
 if(!wrap?.isConnected||!D)return
 let size=small?wrap.clientWidth:pg.w*zoom,scale=Math.min(size/pg.w*(small?1.8:Math.max(1.5,Math.min(devicePixelRatio,2.3))),Math.sqrt(12500000/(pg.w*pg.h)),8192/Math.max(pg.w,pg.h))
 if(!pg[layer]){pg[layer]=inkLayer(pg);wrap.append(pg[layer]);paint(pg,small)}
 if(!small)restoreTrails(pg)
 if(pg.src===null||pg[k]?.scale===scale)return
 pg[k]?.task?.cancel()
 let job=pg[k]={scale},doc=D.doc
 try{
 let page=await doc.getPage(pg.src)
 if(pg[k]!==job||!wrap.isConnected)return
 pg.pdfPage=page;let vp=page.getViewport({scale}),c=el('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height)
 job.task=page.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp,transform:[c.width/vp.width,0,0,c.height/vp.height,0,0],background:pg.paper14||'#ffffff'})
 await job.task.promise
 if(pg[k]!==job||!wrap.isConnected)return
 for(let e of all('canvas,.busy',wrap)){if(e.tagName==='CANVAS')e.width=e.height=0;e.remove()}
 wrap.prepend(c);job.task=null;scanPaper23(pg,c)
 }catch(e){if(pg[k]!==job||e.name==='RenderingCancelledException')return;console.warn(e);pg[k]=null;if(!small){let a=el('div','busy');a.textContent='本页显示失败，点击重试';a.onclick=()=>{a.remove();render(pg)};wrap.append(a)}}
}
function layout(){
 stack.style.setProperty("--unit12",Math.max(6,16*zoom)+"px")
 for(let pg of pages){pg.el.style.width=pg.w*zoom+'px';pg.el.style.height=pg.h*zoom+'px'}
 $('zoom').innerHTML=Math.round(zoom*100)+'%'+ic('ChevronDown','tiny')
 $('minus').disabled=zoom<=.15;$('plus').disabled=zoom>=6
}
function createSheetViews(pg,i){
 pg.idx=i;pg.el=el('div','paper');pg.el.pg=pg;pg.visible=false
 pg.el.setAttribute('aria-label','第 '+(i+1)+' 页');pg.tb=el('button','thumb'+(pg.ink.length?' marked':''));pg.tb.pg=pg
 pg.tb.setAttribute('aria-label','第 '+(i+1)+' 页')
 pg.tb.oncontextmenu=e=>{e.preventDefault();pageMenu(pg.tb,pg.idx)}
 pg.tp=el('span','tp');pg.tp.style.aspectRatio=pg.w+'/'+pg.h
 let n=el('span','num');n.textContent=i+1;pg.tb.append(pg.tp,n);showPaper14(pg);pg.tb.onclick=()=>{jump(pg.idx);if(innerWidth<=760)side(false)}
}
function updateSheetList(at,added=null){
 // Preserve visible canvases, PDF.js render tasks and in-flight thumbnail work.
 deselect();thumbs.querySelector('.current')?.classList.remove('current')
 if(added){
 let i=pages.indexOf(added),before=pages[i+1]
 createSheetViews(added,i)
 stack.insertBefore(added.el,before?.el||null)
 thumbs.insertBefore(added.tb,before?.tb||null)
 pageObs.observe(added.el);thumbObs.observe(added.tb)
 }
 for(let i=0;i<pages.length;i++){
 let p=pages[i];if(p.idx===i)continue
 p.idx=i;p.tb.lastElementChild.textContent=String(i+1)
 p.el.setAttribute('aria-label','第 '+(i+1)+' 页')
 p.tb.setAttribute('aria-label','第 '+(i+1)+' 页')
 }
 $('count').textContent=pages.length;$('total').textContent='/ '+pages.length
 $('deletePage').disabled=pages.length<2
 current=clamp(at,0,pages.length-1)
 let prevZoom=zoom;zoom=resolveZoom(mode)
 if(zoom!==prevZoom){
 layout()
 for(let pg of pages){if(pg.visible)render(pg)}
 }else if(added){added.el.style.width=added.w*zoom+'px';added.el.style.height=added.h*zoom+'px'}
 jump(current);positionChoice();renderTitles10()
}
// Local positions stay independent of drafts and the PDF writer.
// Verified file handles survive editing and file-size changes. A name is only
// a bucket for lookups, never evidence that two documents are the same.
const reader25=new Map(),fileRefs25=new Map(),prefix25='zhishang.position.25/'
let positionTimer25=0
try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch{}
async function fileKey25(h,prefer=null){
 const bucket='readingFiles25/'+h.name
 const resolve=async()=>{
  let pool=await readDB('records',bucket)
  if(!Array.isArray(pool))pool=fileRefs25.get(bucket)||[]
  for(const row of pool)if(row?.key&&await same16(h,row.h))return row.key
  const recent=await readDB('records',historyKey16)
  if(!prefer&&Array.isArray(recent))for(const row of recent){
   if(!row?.h||!row.placeKey25||h.name!==row.name)continue
   if(await same16(h,row.h)){prefer=row.placeKey25;break}
  }
  const key=prefer||'native/'+crypto.randomUUID()
  pool=[{h,key},...pool]
  fileRefs25.set(bucket,pool)
  try{await writeDB(s=>s('records').put(pool,bucket))}catch{}
  return key
 }
 try{return await (navigator.locks?navigator.locks.request('zhishang-file-keys',resolve):resolve())}
 catch{return prefer||'native/'+crypto.randomUUID()}
}
function validPlace25(p){
 return p&&Number.isInteger(p.index)&&p.index>=0&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&
  Number.isFinite(p.time)&&(['auto','fit','width'].includes(p.mode)||Number.isFinite(p.mode)&&p.mode>=.15&&p.mode<=6)
}
function localPlace25(key){
 let state=reader25.get(key)
 try{
  const disk=JSON.parse(localStorage.getItem(prefix25+key))
  if(validPlace25(disk)&&(!state||disk.time>state.time))state=disk
 }catch{}
 return state
}
async function getPlace25(key){
 const disk=await readDB('records',prefix25+key),last=localPlace25(key)
 const state=validPlace25(disk)&&(!last||disk.time>last.time)?disk:last
 if(state)reader25.set(key,state)
 return state
}
const eye25=()=>Math.min(view.clientHeight*.34,280)
function capture25(){
 if(!D?.placeKey25||!pages.length||!view.clientHeight||!view.clientWidth)return
 const y=eye25(),pg=pageFor(view.scrollTop+y),el=pg?.el
 if(!el?.isConnected||!el.offsetWidth||!el.offsetHeight)return
 const x=(view.scrollLeft+view.clientWidth/2-el.offsetLeft)/el.offsetWidth
 const v=(view.scrollTop+y-el.offsetTop)/el.offsetHeight
 return {index:pg.idx,mode,x:+x.toFixed(6),y:+v.toFixed(6),start:view.scrollTop===0,end:view.scrollTop>0&&Math.abs(view.scrollTop+view.clientHeight-view.scrollHeight)<1}
}
// File System Access only. The desktop sync client handles the network.
// Each machine owns a small JSON slot. An idle/offline device can never
// replace another device's slot, including when both open the same handout.
const dir26='Notability阅读进度'
let maxWait26=0
async function waitStorage26(job,ms){
 let timer
 try{return await Promise.race([job,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),ms)})])}
 finally{clearTimeout(timer)}
}
const readerID26=(()=>{
 let id=crypto.randomUUID().replaceAll('-','')
 try{
  const key='zhishang.reader.26',prior=localStorage.getItem(key)
  if(/^[a-f0-9]{32}$/.test(prior))id=prior
  else localStorage.setItem(key,id)
 }catch{}
 return id
})()
const file26='r-'+readerID26+'.json'
const type26='zhishang.position.v1'
const path26=rel=>rel.map(part=>part.normalize('NFC')).join('/')
const addr26=async path=>'p-'+(await digest7(path)).slice(0,32)
const sane26=p=>validPlace25(p)&&Number.isSafeInteger(p.time)&&p.time>0&&p.time<=Date.now()+300000&&
 Math.abs(p.x)<=5&&Math.abs(p.y)<=5&&typeof p.start==='boolean'&&typeof p.end==='boolean'
function rememberPosition26(key,p){
 reader25.set(key,p)
 try{localStorage.setItem(prefix25+key,JSON.stringify(p))}catch{}
 writeDB(s=>s('records').put(p,prefix25+key)).catch(()=>{})
}
async function link26(h,root){
 if(!h||!root)return null
 const rel=await relative(h,root)
 if(!rel?.length)return null
 const path=path26(rel)
 return {root,h,path,book:await addr26(path),sent:0,issue:false,warned:false}
}
async function readSlot26(file,book){
 if(!file.size||file.size>4096)return null
 const a=JSON.parse(await file.text())
 if(a?.format!==type26||a.book!==book||!sane26(a))return null
 const {index,mode,x,y,start,end,time}=a
 return {index,mode,x,y,start,end,time}
}
async function latest26(link,count){
 const base=await child(link.root,dir26),dir=base&&await child(base,link.book)
 if(!dir)return null
 let newest=null,failed=false
 for await(const h of dir.values()){
  if(h.kind!=='file'||!/^r-[a-f0-9]{32}.*\.json$/i.test(h.name))continue
  try{
   const p=await readSlot26(await h.getFile(),link.book)
   if(p&&p.index<count&&p.time>(newest?.time||0))newest=p
  }catch(e){if(e.name!=='NotFoundError'&&e.name!=='SyntaxError')failed=true}
 }
 if(!newest&&failed)throw Error('read')
 return newest
}
async function position26(link,count,local){
 if(!link)return local
 let shared
 try{
  shared=await waitStorage26(latest26(link,count),1800)
  link.sent=shared?.time||0
 }catch{link.issue=true}
 if(shared&&(!sane26(local)||local.index>=count||shared.time>=local.time))return shared
 return local
}
function report26(link){
 if(!link?.issue||D?.book26!==link||link.warned||busy)return
 link.warned=true
 say('阅读进度暂时只存在本机，请检查同步文件夹的权限和下载状态。',4200)
 status()
}
async function writePosition26(link,state){
 const rel=await relative(link.h,link.root)
 if(!rel||path26(rel)!==link.path||!await hasAccess(link.root))throw Error('unavailable')
 const dir=await subdir(link.root,[dir26,link.book],true)
 const h=await dir.getFileHandle(file26,{create:true})
 const f=await h.getFile()
 if(f.size){
  const old=await readSlot26(f,link.book)
  if(!old)throw Error('format')
  if(old.time>=state.time)return old.time
 }
 const {index,mode,x,y,start,end,time}=state
 const data=JSON.stringify({format:type26,book:link.book,index,mode,x,y,start,end,time})
 const w=await h.createWritable()
 try{await w.write(data);await w.close()}catch(e){try{await w.abort()}catch{}throw e}
 return state.time
}
function send26(link){
 if(!link||link.job||!link.pending)return link?.job
 link.job=(async()=>{
  while(link.pending){
   const next=link.pending
   if(next.time>link.sent){
    const write=()=>writePosition26(link,next)
    link.sent=await (navigator.locks?navigator.locks.request('position26/'+link.book,write):write())
   }
   if(link.pending===next)link.pending=null
  }
  if(link.issue){link.issue=link.warned=false;if(D?.book26===link)status()}
 })().catch(()=>{link.issue=true;report26(link)}).finally(()=>{link.job=null;link.slow=false})
 return link.job
}
function queue26(doc,state){
 const link=doc?.book26
 if(!link||doc.deleted12||!sane26(state)||state.index>=pages.length||state.time<=link.sent)return
 if(!link.pending||state.time>link.pending.time)link.pending=state
 return send26(link)
}
function setPosition26(doc,link,spot){
 doc.book26=link;doc.shown26=spot?.time||0
 // Rendering on a different screen can round the coordinates. Opening or
 // closing an untouched copy must not create a newer reading timestamp.
 doc.lastPlace25=JSON.stringify(capture25())
 if(!spot||!sane26(spot)||spot.index>=pages.length)return
 rememberPosition26(doc.placeKey25,spot)
 if(!link?.issue)queue26(doc,spot) // also migrate a pre-v26 local position, with its original date
}
async function flush26(explicit=false){
 const link=D?.book26
 if(explicit===true&&link&&(!D.shown26||link.issue&&!link.pending))D.lastPlace25=null
 savePlace25()
 if(!link||link.slow)return
 const job=send26(link)
 if(job)try{await waitStorage26(job,explicit===true?2000:850)}
 catch{link.slow=link.issue=true}
 report26(link)
}
// A deliberate second click on the current PDF can pick up late files.
// Never move the sheet under the pen in response to background activity.
async function refreshPosition26(doc){
 if(!doc?.handle||doc!==D||gesture||doc.deleted12)return
 finishText()
 await flush26()
 if(doc!==D)return
 const root=folder,rev0=rev,h=doc.handle,key=doc.placeKey25,stamp=JSON.stringify(capture25())
 const link=await link26(h,root),local=await getPlace25(key)
 const spot=await position26(link,pages.length,local)
 if(doc!==D||folder!==root||h!==doc.handle||key!==doc.placeKey25)return
 if(gesture||editing||rev!==rev0||stamp!==JSON.stringify(capture25())){
  doc.book26=link;doc.lastPlace25=null;savePlace25();return
 }
 if(doc.dirty){
  doc.book26=link
  if(!link?.issue&&local?.time===doc.shown26)queue26(doc,local)
  report26(link);status();return
 }
 if(spot&&spot.index<pages.length&&spot.time>(doc.shown26||0)){
  deselect();updatePage(spot.index,true);mode=spot.mode;zoom=resolveZoom(mode);layout()
  resumePlace25(spot);for(const pg of pages)if(pg.visible)render(pg)
 }
 setPosition26(doc,link,spot);report26(link);status()
}
async function retarget26(doc){
 doc.book26=null
 const link=await link26(doc.handle,folder)
 if(doc!==D)return
 doc.book26=link;doc.lastPlace25=null
 await flush26()
}

function savePlace25(){
 clearTimeout(maxWait26);maxWait26=0
 clearTimeout(positionTimer25);positionTimer25=0
 const state=capture25()
 if(!state)return
 const stamp=JSON.stringify(state)
 if(D.lastPlace25===stamp)return
 D.lastPlace25=stamp
 const key=D.placeKey25
 state.time=Date.now()
 D.shown26=state.time
 rememberPosition26(key,state)
 queue26(D,state)
}
function queuePlace25(){
 clearTimeout(positionTimer25)
 positionTimer25=setTimeout(savePlace25,280)
 if(!maxWait26)maxWait26=setTimeout(savePlace25,2000)
}
function resumePlace25(state){
 if(!validPlace25(state)||!pages.length)return
 const pg=pages[clamp(state.index,0,pages.length-1)],el=pg.el
 if(state.index>=pages.length)return
 if(state.start)view.scrollTop=0
 else if(state.end&&state.index===pages.length-1)view.scrollTop=view.scrollHeight
 else view.scrollTop=el.offsetTop+clamp(state.y,-1,2)*el.offsetHeight-eye25()
 view.scrollLeft=el.offsetLeft+clamp(state.x,-1,2)*el.offsetWidth-view.clientWidth/2
 const here=pageFor(view.scrollTop+eye25())
 updatePage(here.idx,true)
 if(here!==pg)render(here)
}
window.addEventListener('pagehide',flush26)
window.addEventListener('beforeunload',flush26)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush26()})

function buildPages(at=0){
 pageObs?.disconnect();thumbObs?.disconnect();deselect()
 pages.forEach(pg=>{if(pg.el){discardPage(pg);discardPage(pg,true)}})
 thumbs.replaceChildren();stack.replaceChildren()
 pageObs=new IntersectionObserver(entries=>{for(let i of entries){
 let p=i.target.pg;if(!i.target.isConnected)continue
 p.visible=i.isIntersecting
 if(p.visible)render(p);else if(gesture?.pg!==p&&editing?.pg!==p){discardPage(p)}
 }},{root:view,rootMargin:'500px 120px'})
 thumbObs=new IntersectionObserver(entries=>{for(let i of entries){let p=i.target.pg;if(!i.target.isConnected)continue
 if(i.isIntersecting)render(p,true);else discardPage(p,true)}},{root:thumbs,rootMargin:'250px 0px'})
 let a=document.createDocumentFragment(),b=document.createDocumentFragment()
 pages.forEach((pg,i)=>{
 createSheetViews(pg,i)
 a.append(pg.el);b.append(pg.tb);pageObs.observe(pg.el);thumbObs.observe(pg.tb)
 })
 stack.append(a);thumbs.append(b)
 $('count').textContent=pages.length;$('total').textContent='/ '+pages.length;$('deletePage').disabled=pages.length<2
 filterThumbs(markedOnly);current=clamp(at,0,pages.length-1);zoom=resolveZoom(mode);layout();jump(current);view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
}
function updatePage(i,force=false){
 if(i===current&&!force)return
 pages[current]?.tb.classList.remove('current');current=i;let pg=pages[i];if(!pg)return
 pg.tb.classList.add('current')
 tip($('duplicatePage'),'复制第 '+(i+1)+' 页及批注')
 tip($('deletePage'),pages.length<2?'至少保留一页':'删除第 '+(i+1)+' 页')
 if(document.activeElement!==$('pagen'))$('pagen').value=i+1
 $('prev').disabled=i===0;$('next').disabled=i===pages.length-1
 nav29(pg);track10();if(tocShown10||pg.tb.hidden)return
 let a=pg.tb.getBoundingClientRect(),b=thumbs.getBoundingClientRect()
 if(a.top<b.top+7)thumbs.scrollTop+=a.top-b.top-10;else if(a.bottom>b.bottom-7)thumbs.scrollTop+=a.bottom-b.bottom+10
}
function jump(i){
 if(!pages.length)return;finishText();i=clamp(i,0,pages.length-1);if((selection||crop10)&&(selection||crop10).pg!==pages[i])deselect();view.scrollTop=pages[i].el.offsetTop-parseFloat(getComputedStyle(stack).paddingTop)+48;updatePage(i,true);render(pages[i]);queuePlace25()
}
function pageFor(y){
 let lo=0,hi=pages.length
 while(hi-lo>1){let i=Math.floor((lo+hi)/2);if(pages[i].el.offsetTop<=y)lo=i;else hi=i}
 return pages[lo]
}
view.onscroll=()=>{queuePlace25();if(gesture)gesture.pageRect=null;if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=null
 let pg=pageFor(view.scrollTop+eye25());if(pg)updatePage(pg.idx);positionChoice();hoverAgain()
 })}
function resolveZoom(m){
 if(typeof m==='number')return clamp(m,.15,6)
 let inset=rack.classList.contains('sidebox')?205:innerWidth<=760?24:72
 let p=pages[current],w=(view.clientWidth-inset)/p.w
 return clamp(m==='auto'?Math.min(w,1.56):m==='fit'?Math.min(w,(view.clientHeight-parseFloat(getComputedStyle(stack).paddingTop)+48-(rack.dataset.edge==='bottom'?135:63))/p.h):w,.15,6)
}
function changeZoom(m,cx,cy){
 if(!pages.length||gesture)return;finishText()
 let rect=view.getBoundingClientRect(),x=cx==null?view.clientWidth/2:cx-rect.left-view.clientLeft,y=cy==null?view.clientHeight*.28:cy-rect.top
 let p=pageFor(view.scrollTop+y),a=(view.scrollLeft+x-p.el.offsetLeft)/zoom,b=(view.scrollTop+y-p.el.offsetTop)/zoom
 mode=m;zoom=resolveZoom(mode);layout()
 view.scrollLeft=p.el.offsetLeft+a*zoom-x;view.scrollTop=p.el.offsetTop+b*zoom-y
 if(mode==='fit')jump(p.idx)
 queuePlace25()
 if(cx==null)view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
 if(selection)drawSelection(selection.pg)
 clearTimeout(zoomTimer);zoomTimer=setTimeout(()=>pages.forEach(pg=>{if(pg.visible)render(pg)}),115);positionChoice()
}
function side(on){document.body.classList.toggle('noside',!on);pref.sidebar=on;savePref();syncToolbar();changeZoom(mode);if(on)updatePage(current,true)}
function toggleFit(){changeZoom(mode==='width'?'fit':'width')}
bind('sideBtn',()=>openRail10(tocShown10))
bind('prev',()=>jump(current-1));bind('next',()=>jump(current+1));bind('plus',()=>changeZoom(zoom*1.18));bind('minus',()=>changeZoom(zoom/1.18));bind('fitBtn',toggleFit)
bind('zoom',b=>menu(b,[['MoveHorizontal','适合宽度',()=>changeZoom('width'),'',mode==='width'],['Expand','整页显示',()=>changeZoom('fit'),'',mode==='fit'],null,...[.5,.75,1,1.25,1.5,2,3].map(z=>['ZoomIn',z*100+'%',()=>changeZoom(z),'',zoom===z])]),true)
$('pagen').onfocus=e=>e.target.select();$('pagen').onkeydown=e=>{if(e.key==='Enter'){let n=parseInt(e.target.value);e.target.blur();if(n)jump(n-1)}else if(e.key==='Escape')e.target.blur()};$('pagen').onblur=e=>e.target.value=current+1
view.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();changeZoom(zoom*Math.exp(-clamp(e.deltaY,-120,120)*.004),e.clientX,e.clientY)}},{passive:false})
window.addEventListener('resize',()=>{closeMenu();setEdge(pref.edge||'top',false)})
// A tagged drawing stream renders in ordinary PDF readers. Its compressed model
// lets this editor detach just the ink on a later open and rebuild it once.
const hexMap=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0')),hex=bytes=>Array.from(bytes,b=>hexMap[b]).join('')
const ascii=s=>new TextEncoder().encode(s), num=v=>String(+v.toFixed(6))
const loadPdf=bytes=>PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:false})
function safeModel(objs){
 if(!Array.isArray(objs)||objs.length>150000)throw Error('无效批注')
 for(let o of objs){
 if(!o||!['image','axis','pen','marker','text','mask','poly','polyline',...Object.keys(shapes)].includes(o.t)||!/^#[A-Fa-f0-9]{6}$/.test(o.c)||!Number.isFinite(o.w)||o.w<=0||o.w>300||!Array.isArray(o.p)||!o.p.length||o.p.length>1000000||o.p.some(p=>!Array.isArray(p)||p.length<2||p.length>3||p.some(n=>!Number.isFinite(n)||Math.abs(n)>1e6))||(o.t==='text'&&(typeof o.s!=='string'||o.s.length>10000))||(o.t==='mask'&&o.p.length!==2)||(media9(o)&&(o.p.length!==2||!validMedia9(o))))throw Error('批注损坏')
 }
 return objs
}
async function detach(bytes){
 let ink=[],raw=bytes,titles=[],paper14=[],rule17=[],tint18=[],lesson29=[]
 // Scan without constructing a UTF-16 copy of an entire scanned book.
 const signature=ascii('/ZhiInkV1')
 let found=false
 for(let pos=bytes.indexOf(signature[0]);pos>=0;pos=bytes.indexOf(signature[0],pos+1)){
  if(bytes[pos+1]!==90)continue
  let j=2
  while(j<signature.length&&bytes[pos+j]===signature[j])j++
  if(j===signature.length){found=true;break}
 }
 if(!found)return {ink,raw}
 let pdf=await loadPdf(bytes),ctx=pdf.context,changed=false
 for(let [idx,p] of pdf.getPages().entries()){
 let arr=p.node.Contents();if(!(arr instanceof PDFArray))continue
 let clean=arr.clone(),hit=false
 for(let i=arr.size()-1;i>=0;i--){
 let ref=arr.get(i),stream=ctx.lookup(ref),meta=stream?.dict?.get(key('ZhiInkV1'))
 if(!(meta instanceof PDFHexString))continue
 let model=JSON.parse(pako.inflate(meta.asBytes(),{to:'string'}))
 ink[idx]=safeModel(model)
 const lesson=stream.dict.get(key('ZhiLesson29'))
 if(lesson instanceof PDFHexString)try{lesson29[idx]=readLesson29(lesson.decodeText())}catch{}
 let tint=stream.dict.get(key('ZhiPaper14'))
 if(tint instanceof PDFHexString&&/^#[a-f0-9]{6}$/i.test(tint.decodeText()))paper14[idx]=tint.decodeText()
 let tone18=stream.dict.get(key('ZhiTint18'))
 if(!paper14[idx]&&tone18 instanceof PDFHexString&&/^#[a-f0-9]{6}$/i.test(tone18.decodeText()))tint18[idx]=tone18.decodeText()
 let type17=stream.dict.get(key('ZhiRule17'))
 if((paper14[idx]||tint18[idx])&&type17 instanceof PDFHexString)rule17[idx]=validPattern17(type17.decodeText())
 let tag=stream.dict.get(key('ZhiTitle10'))
 if(tag instanceof PDFHexString)titles[idx]=tag.decodeText().slice(0,100)
 clean.remove(i);hit=true
 if(ref instanceof PDFRef)ctx.delete(ref)
 }
 if(!hit)continue
 changed=true
 for(let i=clean.size()-1;i>=0;i--){
 let ref=clean.get(i),stm=ctx.lookup(ref)
 if(stm?.dict?.has(key('ZhiWrapV1'))){clean.remove(i);if(ref instanceof PDFRef)ctx.delete(ref)}
 }
 p.node.set(key('Contents'),clean)
 let res=p.node.Resources()?.clone();if(!res)continue
 for(let typ of ['XObject','ExtGState']){
 let sub=res.lookup(key(typ))?.clone();if(!(sub instanceof PDFDict))continue
 for(let nm of sub.keys()){
 if(!/^\/ZhiShangV1_\d+_\d+$/.test(nm.toString()))continue
 let r=sub.get(nm),obj=ctx.lookup(r),sm=obj?.dict?.get?.(key('SMask'))
 if(r instanceof PDFRef)ctx.delete(r);if(sm instanceof PDFRef)ctx.delete(sm);sub.delete(nm)
 }
 res.set(key(typ),sub)
 }
 p.node.set(key('Resources'),res)
 }
 if(changed){
 let toc=pdf.catalog.lookup(key('Outlines'))
 if(toc instanceof PDFDict&&toc.has(key('ZhiOutline10'))){
 let ptr=toc.get(key('First')),seen=new Set()
 while(ptr instanceof PDFRef&&!seen.has(ptr)){seen.add(ptr);let item=ctx.lookup(ptr);if(!(item instanceof PDFDict)||!item.has(key('ZhiEntry10')))break;ctx.delete(ptr);ptr=item.get(key('Next'))}
 let old=pdf.catalog.get(key('Outlines'));if(old instanceof PDFRef)ctx.delete(old)
 pdf.catalog.delete(key('Outlines'))
 }
 raw=await pdf.save({updateFieldAppearances:false})
 }
 return {raw,ink,titles,paper14,rule17,tint18,lesson29}
}
function pdfPath(o){
 let {d,fill}=geometry(o);return pdfCommands(d,fill)
}
function pdfCommands(d,fill){
 let out=[],x,y
 for(let [op,...a] of d){
 if(op==='Q'){
 let [u,v,m,n]=a;a=[(x+2*u)/3,(y+2*v)/3,(m+2*u)/3,(n+2*v)/3,m,n];op='C'
 }
 if(op==='Z'){out.push('h');continue}
 out.push(a.map(num).join(' ')+' '+op.toLowerCase());x=a.at(-2);y=a.at(-1)
 }
 return out.join('\n')+'\n'+(fill?'f':'S')
}
async function textImage(pdf,o){
 let b=bounds(o),c=el('canvas'),d=Math.min(3.5,7500/b.w,7500/b.h,Math.sqrt(12000000/b.w/b.h))
 c.width=Math.ceil(b.w*d);c.height=Math.ceil(b.h*d);let ctx=c.getContext('2d');ctx.scale(c.width/b.w,c.height/b.h);ctx.font=o.w+'px '+font;ctx.fillStyle=o.c
 o.s.split('\n').forEach((s,i)=>ctx.fillText(s,0,(1+i*1.4)*o.w))
 let png=await new Promise(r=>c.toBlob(r,'image/png'));let img=await pdf.embedPng(await png.arrayBuffer());await img.embed();c.width=c.height=0
 return {b,img}
}
async function assemble11(doc,snapshot){
 let pdf=await loadPdf(doc.bytes),rebuilt10=false
 if(doc.reading10)await doc.readIndex10
 let sources=snapshot.filter(pg=>pg.src!==null).map(pg=>pg.src-1)
 // After deletions, copy only surviving source pages before interleaving new sheets.
 if(sources.length!==pdf.getPageCount()||sources.some((src,i)=>src!==i)){
 let fresh=await PDFDocument.create()
 if(sources.length)for(let page of await fresh.copyPages(pdf,sources))fresh.addPage(page)
 pdf=fresh;rebuilt10=true
 }
 let ctx=pdf.context
 for(let [i,pg] of snapshot.entries()){
 let p=pg.src===null?pdf.insertPage(i,[pg.w,pg.h]):pdf.getPage(i)
 if(pg.tint18&&!pg.paper14)pg={...pg,paper14:pg.tint18};if(!pg.ink.length&&!pg.title10&&!pg.paper14&&!pg.lesson29)continue
 let res=p.node.Resources()?.clone()||ctx.obj({}),imgs=res.lookup(key('XObject'))?.clone()||ctx.obj({}),gs=res.lookup(key('ExtGState'))?.clone()||ctx.obj({})
 res.set(key('XObject'),imgs);res.set(key('ExtGState'),gs);p.node.set(key('Resources'),res)
 let tr=pg.inv,commands=['q',tr.map(num).join(' ')+' cm','1 J 1 j'],seq=0,name=()=>('ZhiShangV1_'+i+'_'+seq++),highlight; if(pg.tint18){const tint=name();gs.set(key(tint),ctx.obj({Type:'ExtGState',BM:'Multiply'}));commands.push('q /'+tint+' gs')} if(pg.paper14&&/^#[a-f0-9]{6}$/i.test(pg.paper14)){  const col=pg.paper14.slice(1).match(/../g).map(v=>num(parseInt(v,16)/255)).join(' ');  commands.push('q '+col+' rg 0 0 '+num(pg.w)+' '+num(pg.h)+' re f Q')  } if(pg.paper14&&['grid','ruled'].includes(pg.rule17)){  let pitch=pg.rule17==='grid'?16:24,step=Math.max(pitch,Math.ceil((pg.w+pg.h)/4000));  const col=pg.paper14.slice(1).match(/../g).map((v,i)=>num((parseInt(v,16)*.8+[69,103,106][i]*.2)/255)).join(' ');  commands.push('q '+col+' RG 0.48 w 0 J');  if(pg.rule17==='grid')for(let x=step;x<pg.w;x+=step)commands.push(num(x)+' 0 m '+num(x)+' '+num(pg.h)+' l');  for(let y=step;y<pg.h;y+=step)commands.push('0 '+num(y)+' m '+num(pg.w)+' '+num(y)+' l');  commands.push('S Q') } if(pg.tint18)commands.push('Q');
 for(let o of pg.ink){
 commands.push('q')
 if(o.t==='axis'){commands.push(pdfAxis9(o))}
 else if(o.t==='text'||o.t==='image'){
 let {b,img}=await (o.t==='image'?pdfPhoto9(pdf,o):textImage(pdf,o)),tag=name();imgs.set(key(tag),img.ref);commands.push([b.w,0,0,-b.h,b.x,b.y+b.h].map(num).join(' ')+' cm /'+tag+' Do')
 }else{
 if(o.t==='marker'){
 if(!highlight){highlight=name();gs.set(key(highlight),ctx.obj({Type:'ExtGState',CA:.48,ca:.48,BM:'Multiply'}))}
 commands.push('/'+highlight+' gs')
 }
 let rgb=o.c.slice(1).match(/../g).map(x=>num(parseInt(x,16)/255)).join(' ')
 commands.push(rgb+' RG '+rgb+' rg '+num(o.w)+' w')
 if(dashPattern(o))commands.push('['+dashPattern(o).map(num).join(' ')+'] 0 d')
 commands.push(pdfPath(o))
 }
 commands.push('Q')
 }
 commands.push('Q')
 let meta=PDFHexString.of(hex(pako.deflate(JSON.stringify(pg.ink)))),stream=ctx.flateStream(ascii(commands.join('\n')+'\n'),{ZhiInkV1:meta})
 if(pg.paper14)stream.dict.set(key(pg.tint18?'ZhiTint18':'ZhiPaper14'),PDFHexString.fromText(pg.paper14));if(pg.paper14&&['grid','ruled'].includes(pg.rule17))stream.dict.set(key('ZhiRule17'),PDFHexString.fromText(pg.rule17));if(pg.lesson29)stream.dict.set(key('ZhiLesson29'),PDFHexString.fromText(JSON.stringify(pg.lesson29)));if(pg.title10)stream.dict.set(key('ZhiTitle10'),PDFHexString.fromText(pg.title10))
 let orig=p.node.get(key('Contents')),origData=ctx.lookup(orig)
 let arr=origData instanceof PDFArray?origData.clone():ctx.obj(orig?[orig]:[])
 if(arr.size()){
 arr.insert(0,ctx.register(ctx.stream(ascii('q\n'),{ZhiWrapV1:1})))
 arr.push(ctx.register(ctx.stream(ascii('\nQ\n'),{ZhiWrapV1:1})))
 }
 arr.push(ctx.register(stream));p.node.set(key('Contents'),arr)
 }
 if(!pdf.catalog.has(key('Outlines'))){
 let extra=rebuilt10?(doc.outline10||[]):[]
 makePdfIndex10(pdf,snapshot,extra)
 }
 return pdf.save({updateFieldAppearances:false})
}
// Serialize and deflate in a separate thread. Only the main window has filesystem handles.
let workerState11=null
function closeWriter11(){
 const state=workerState11
 if(!state)return
 workerState11=null;state.worker.terminate();URL.revokeObjectURL(state.url)
}
function startWriter11(doc){
 closeWriter11()
 const source=[$('pdfCode').textContent,'\n;\n',$('zipCode').textContent,'\n;\n',"const {PDFDocument,PDFName:N,PDFArray,PDFHexString,PDFDict,PDFStream,PDFRef}=PDFLib, key=n=>N.of(n)\nconst clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), round=x=>Math.round(x*100)/100, ns='http://www.w3.org/2000/svg'\nconst from64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const a=atob(s),out=new Uint8Array(a.length);for(let i=0;i<a.length;i++)out[i]=a.charCodeAt(i);return out}, blobJS=s=>URL.createObjectURL(new Blob([from64(s)],{type:'text/javascript'}))\nfunction media9(o){return o?.t==='image'||o?.t==='axis'}\nfunction dashPattern(o){return o.t==='dash'||o.pattern==='dash'?[4*o.w,3*o.w]:o.pattern==='dot'?[.015*o.w,2.65*o.w]:null}\nfunction box(a,b){return {x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0]),h:Math.abs(a[1]-b[1])}}\nconst grow=(b,r)=>({x:b.x-r,y:b.y-r,w:b.w+r*2,h:b.h+r*2}),inside=([x,y],b)=>x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h\nconst font='-apple-system, BlinkMacSystemFont, \"PingFang SC\",\"Microsoft YaHei\",sans-serif',measure=new OffscreenCanvas(1,1).getContext('2d')\nfunction art9(o){\n let one=o.kind==='positive',single=o.kind==='line',W=single?300:252,H=single?48:212,X=one?26:W/2,Y=one?186:single?21:106\n let main=[],ticks=[],grid=[],arrows=[],names=[]\n function line(a,x,y,u,v){a.push(['M',x,y],['L',u,v])}\n line(main,9,Y,W-13,Y)\n arrows.push(['M',W-6,Y],['L',W-16,Y-3.2],['L',W-14.5,Y],['L',W-16,Y+3.2],['Z'])\n if(!single){\n line(main,X,H-9,X,13)\n arrows.push(['M',X,6],['L',X-3.2,16],['L',X,14.5],['L',X+3.2,16],['Z'])\n }\n const unit=single?24:20\n for(let x=X%unit;x<W-17;x+=unit)if(x!==X&&x>10){\n line(ticks,x,Y,x,Y-3.7)\n if(o.kind==='grid')line(grid,x,26,x,186)\n }\n if(!single)for(let y=Y%unit;y<H-12;y+=unit)if(y!==Y&&y>16){\n line(ticks,X,y,X+3.7,y)\n if(o.kind==='grid')line(grid,26,y,226,y)\n }\n function letter(x,y,ops){for(const [op,...p] of ops)names.push([op,...p.map((v,i)=>v+(i%2?y:x))])}\n letter(single?X-3.2:X-12,Y+5,[['M',7,3],['C',7,-1,2,-1,1,3],['C',-2,11,6,12,7,3],['Z']])\n if(single)letter(X+unit-2,Y+5,[['M',0,2],['L',2.5,0],['L',2.5,8],['M',0,8],['L',5,8]])\n else{\n letter(W-14,Y+6,[['M',0,1],['C',4,-3,3,10,7,6],['M',0,6],['L',7,0]])\n letter(X+6,8,[['M',0,1],['C',3,-3,0,12,6,3],['M',7,0],['C',6,6,4,13,0,10]])\n }\n let b=bounds(o)\n return {W,H,b,paths:[[grid,.48,'#b6cbe6'],[main,1.12,o.c],[ticks,.92,o.c],[arrows,0,o.c],[names,1.06,o.c]].filter(a=>a[0].length)}\n}\n\nfunction pdfAxis9(o){\n const {W,H,paths,b}=art9(o),out=[[b.w/W,0,0,b.h/H,b.x,b.y].map(num).join(' ')+' cm']\n for(let [d,w,c] of paths){\n let rgb=c.slice(1).match(/../g).map(x=>num(parseInt(x,16)/255)).join(' ')\n out.push(rgb+(w?' RG '+num(w)+' w':' rg'),pdfCommands(d,!w))\n }\n return out.join('\\n')\n}\nasync function pdfPhoto9(pdf,o){\n let buffer=from64(o.data.split(',')[1])\n let img=o.data.startsWith('data:image/png;')?await pdf.embedPng(buffer):await pdf.embedJpg(buffer)\n await img.embed()\n return {img,b:bounds(o)}\n}\n\nfunction bounds(o){\n let [x,y]=o.p[0]\n if(o.t==='text'){measure.font=o.w+'px '+font;let lines=o.s.split('\\n');return {x,y,w:Math.max(...lines.map(s=>measure.measureText(s).width),3)+2,h:o.w*1.4*lines.length}}\n if(media9(o)||o.t==='mask')return box(o.p[0],o.p[1])\n let l=x,t=y,r=x,b=y;for(let [u,v] of o.p){l=Math.min(l,u);t=Math.min(t,v);r=Math.max(r,u);b=Math.max(b,v)}\n return grow({x:l,y:t,w:r-l,h:b-t},o.t==='arrow'?6+o.w:o.w*.55)\n}\nconst mid=(a,b)=>[round((a[0]+b[0])/2),round((a[1]+b[1])/2)]\nfunction smooth(ps){\n let out=[['M',...ps[0].slice(0,2)]]\n if(ps.length<2)return out.concat([['L',ps[0][0]+.01,ps[0][1]]])\n for(let i=1;i<ps.length-1;i++)out.push(['Q',...ps[i].slice(0,2),...mid(ps[i],ps[i+1])])\n out.push(['L',...ps.at(-1).slice(0,2)]);return out\n}\nfunction geometry(o){\n let {t,p,w}=o,[x,y]=p[0],[a,b]=p.at(-1),d,fill=false\n if(t==='mask'||t==='rect'){d=[['M',x,y],['L',x,b],['L',a,b],['L',a,y],['Z']];fill=t==='mask'}\n else if(t==='polyline'){d=p.map(([a,b],i)=>[i?'L':'M',a,b])}\n else if(t==='triangle'||t==='poly'){d=p.slice(0,-1).map(([a,b],i)=>[i?'L':'M',a,b]);d.push(['Z'])}\n else if(t==='ellipse'){\n let u=(a+x)/2,v=(b+y)/2,h=(u-x)*.552285,k=(v-y)*.552285\n d=[['M',x,v],['C',x,v-k,u-h,y,u,y],['C',u+h,y,a,v-k,a,v],['C',a,v+k,u+h,b,u,b],['C',u-h,b,x,v+k,x,v],['Z']]\n }else if(t==='arrow'){\n let theta=Math.atan2(b-y,a-x),len=Math.min(7+w*2,Math.hypot(a-x,b-y)*.4)\n d=[['M',x,y],['L',a,b]]\n for(let s of [-.49,.49])d.push(['M',a,b],['L',a-len*Math.cos(theta+s),b-len*Math.sin(theta+s)])\n }else if(t==='pen'&&p.length>2&&p[0].length===3){\n let left=[],right=[]\n for(let i=0;i<p.length;i++){\n let [u,v,z]=p[i],q=p[Math.max(0,i-1)],r=p[Math.min(i+1,p.length-1)],az=Math.atan2(r[1]-q[1],r[0]-q[0]),wd=w*(.46+1.07*(z??.5))*.5\n let dx=wd*Math.sin(az),dy=-wd*Math.cos(az);left.push([round(u+dx),round(v+dy)]);right.push([round(u-dx),round(v-dy)])\n }\n d=smooth(left)\n function cap(q,l,r){\n let dx=(r[0]-l[0])/2,dy=(r[1]-l[1])/2,x=q[0]+dy,y=q[1]-dx,k=.552285\n d.push(['C',round(l[0]+k*dy),round(l[1]-k*dx),round(x-k*dx),round(y-k*dy),round(x),round(y)],\n ['C',round(x+k*dx),round(y+k*dy),round(r[0]+k*dy),round(r[1]-k*dx),...r])\n }\n cap(p.at(-1),left.at(-1),right.at(-1))\n let rr=smooth(right.slice().reverse());d.push(...rr.slice(1));cap(p[0],right[0],left[0]);d.push(['Z']);fill=true\n }else d=smooth(p)\n return {d,fill}\n}\n\nconst hexMap=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0')),hex=bytes=>Array.from(bytes,b=>hexMap[b]).join('')\nconst ascii=s=>new TextEncoder().encode(s), num=v=>String(+v.toFixed(6))\nconst loadPdf=bytes=>PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:false})\n\nfunction pdfPath(o){\n let {d,fill}=geometry(o);return pdfCommands(d,fill)\n}\nfunction pdfCommands(d,fill){\n let out=[],x,y\n for(let [op,...a] of d){\n if(op==='Q'){\n let [u,v,m,n]=a;a=[(x+2*u)/3,(y+2*v)/3,(m+2*u)/3,(n+2*v)/3,m,n];op='C'\n }\n if(op==='Z'){out.push('h');continue}\n out.push(a.map(num).join(' ')+' '+op.toLowerCase());x=a.at(-2);y=a.at(-1)\n }\n return out.join('\\n')+'\\n'+(fill?'f':'S')\n}\nasync function textImage(pdf,o){\n let b=bounds(o),c=new OffscreenCanvas(1,1),d=Math.min(3.5,7500/b.w,7500/b.h,Math.sqrt(12000000/b.w/b.h))\n c.width=Math.ceil(b.w*d);c.height=Math.ceil(b.h*d);let ctx=c.getContext('2d');ctx.scale(c.width/b.w,c.height/b.h);ctx.font=o.w+'px '+font;ctx.fillStyle=o.c\n o.s.split('\\n').forEach((s,i)=>ctx.fillText(s,0,(1+i*1.4)*o.w))\n let png=await c.convertToBlob({type:'image/png'});let img=await pdf.embedPng(await png.arrayBuffer());await img.embed();c.width=c.height=0\n return {b,img}\n}\nasync function assemble11(doc,snapshot){\n let pdf=await loadPdf(doc.bytes),rebuilt10=false\n if(doc.reading10)await doc.readIndex10\n let sources=snapshot.filter(pg=>pg.src!==null).map(pg=>pg.src-1)\n // After deletions, copy only surviving source pages before interleaving new sheets.\n if(sources.length!==pdf.getPageCount()||sources.some((src,i)=>src!==i)){\n let fresh=await PDFDocument.create()\n if(sources.length)for(let page of await fresh.copyPages(pdf,sources))fresh.addPage(page)\n pdf=fresh;rebuilt10=true\n }\n let ctx=pdf.context\n for(let [i,pg] of snapshot.entries()){\n let p=pg.src===null?pdf.insertPage(i,[pg.w,pg.h]):pdf.getPage(i)\n if(pg.tint18&&!pg.paper14)pg={...pg,paper14:pg.tint18};if(!pg.ink.length&&!pg.title10&&!pg.paper14&&!pg.lesson29)continue\n let res=p.node.Resources()?.clone()||ctx.obj({}),imgs=res.lookup(key('XObject'))?.clone()||ctx.obj({}),gs=res.lookup(key('ExtGState'))?.clone()||ctx.obj({})\n res.set(key('XObject'),imgs);res.set(key('ExtGState'),gs);p.node.set(key('Resources'),res)\n let tr=pg.inv,commands=['q',tr.map(num).join(' ')+' cm','1 J 1 j'],seq=0,name=()=>('ZhiShangV1_'+i+'_'+seq++),highlight; if(pg.tint18){const tint=name();gs.set(key(tint),ctx.obj({Type:'ExtGState',BM:'Multiply'}));commands.push('q /'+tint+' gs')} if(pg.paper14&&/^#[a-f0-9]{6}$/i.test(pg.paper14)){  const col=pg.paper14.slice(1).match(/../g).map(v=>num(parseInt(v,16)/255)).join(' ');  commands.push('q '+col+' rg 0 0 '+num(pg.w)+' '+num(pg.h)+' re f Q')  } if(pg.paper14&&['grid','ruled'].includes(pg.rule17)){  let pitch=pg.rule17==='grid'?16:24,step=Math.max(pitch,Math.ceil((pg.w+pg.h)/4000));  const col=pg.paper14.slice(1).match(/../g).map((v,i)=>num((parseInt(v,16)*.8+[69,103,106][i]*.2)/255)).join(' ');  commands.push('q '+col+' RG 0.48 w 0 J');  if(pg.rule17==='grid')for(let x=step;x<pg.w;x+=step)commands.push(num(x)+' 0 m '+num(x)+' '+num(pg.h)+' l');  for(let y=step;y<pg.h;y+=step)commands.push('0 '+num(y)+' m '+num(pg.w)+' '+num(y)+' l');  commands.push('S Q') } if(pg.tint18)commands.push('Q');\n for(let o of pg.ink){\n commands.push('q')\n if(o.t==='axis'){commands.push(pdfAxis9(o))}\n else if(o.t==='text'||o.t==='image'){\n let {b,img}=await (o.t==='image'?pdfPhoto9(pdf,o):textImage(pdf,o)),tag=name();imgs.set(key(tag),img.ref);commands.push([b.w,0,0,-b.h,b.x,b.y+b.h].map(num).join(' ')+' cm /'+tag+' Do')\n }else{\n if(o.t==='marker'){\n if(!highlight){highlight=name();gs.set(key(highlight),ctx.obj({Type:'ExtGState',CA:.48,ca:.48,BM:'Multiply'}))}\n commands.push('/'+highlight+' gs')\n }\n let rgb=o.c.slice(1).match(/../g).map(x=>num(parseInt(x,16)/255)).join(' ')\n commands.push(rgb+' RG '+rgb+' rg '+num(o.w)+' w')\n if(dashPattern(o))commands.push('['+dashPattern(o).map(num).join(' ')+'] 0 d')\n commands.push(pdfPath(o))\n }\n commands.push('Q')\n }\n commands.push('Q')\n let meta=PDFHexString.of(hex(pako.deflate(JSON.stringify(pg.ink)))),stream=ctx.flateStream(ascii(commands.join('\\n')+'\\n'),{ZhiInkV1:meta})\n if(pg.paper14)stream.dict.set(key(pg.tint18?'ZhiTint18':'ZhiPaper14'),PDFHexString.fromText(pg.paper14));if(pg.paper14&&['grid','ruled'].includes(pg.rule17))stream.dict.set(key('ZhiRule17'),PDFHexString.fromText(pg.rule17));if(pg.lesson29)stream.dict.set(key('ZhiLesson29'),PDFHexString.fromText(JSON.stringify(pg.lesson29)));if(pg.title10)stream.dict.set(key('ZhiTitle10'),PDFHexString.fromText(pg.title10))\n let orig=p.node.get(key('Contents')),origData=ctx.lookup(orig)\n let arr=origData instanceof PDFArray?origData.clone():ctx.obj(orig?[orig]:[])\n if(arr.size()){\n arr.insert(0,ctx.register(ctx.stream(ascii('q\\n'),{ZhiWrapV1:1})))\n arr.push(ctx.register(ctx.stream(ascii('\\nQ\\n'),{ZhiWrapV1:1})))\n }\n arr.push(ctx.register(stream));p.node.set(key('Contents'),arr)\n }\n if(!pdf.catalog.has(key('Outlines'))){\n let extra=rebuilt10?(doc.outline10||[]):[]\n makePdfIndex10(pdf,snapshot,extra)\n }\n return pdf.save({updateFieldAppearances:false})\n}\n\nfunction makePdfIndex10(pdf,snapshot,original){\n let entries=[],seen=new Set(),bySource=new Map()\n for(const o of original){\n if(!bySource.has(o.src))bySource.set(o.src,[])\n bySource.get(o.src).push(o)\n }\n snapshot.forEach((pg,i)=>{\n if(!seen.has(pg.src))for(let o of bySource.get(pg.src)||[])entries.push([i,o.title])\n seen.add(pg.src)\n if(!original.length&&pg.title10)entries.push([i,pg.title10])\n })\n if(!entries.length)return\n const ctx=pdf.context,root=ctx.obj({Type:'Outlines',Count:entries.length}),ref=ctx.register(root)\n // Preserve imported bookmarks inside rebuilt documents, even when they have no editable paper titles.\n if(!original.length)root.set(key('ZhiOutline10'),ctx.obj(1))\n const nodes=entries.map(([i,title])=>ctx.obj({ZhiEntry10:1,Title:PDFHexString.fromText(title),Parent:ref,Dest:ctx.obj([pdf.getPage(i).ref,'Fit'])})),refs=nodes.map(o=>ctx.register(o))\n nodes.forEach((node,i)=>{if(i)node.set(key('Prev'),refs[i-1]);if(refs[i+1])node.set(key('Next'),refs[i+1])})\n root.set(key('First'),refs[0]);root.set(key('Last'),refs.at(-1));pdf.catalog.set(key('Outlines'),ref)\n}\n\n\nlet original11=null,objects11=new Map()\nself.onmessage=async ({data:m})=>{\n try{\n if(m.source){original11=m.source;objects11.clear()}\n if(!original11)throw Error('missing file')\n for(const [id,obj] of m.delta)objects11.set(id,obj)\n const used=new Map()\n for(const pg of m.pages){\n pg.ink=pg.ink.map(id=>{\n const o=objects11.get(id)\n if(!o)throw Error('missing stroke')\n used.set(id,o)\n return o\n })\n }\n objects11=used\n const bytes=await assemble11({bytes:original11,outline10:m.outline},m.pages)\n self.postMessage({bytes},[bytes.buffer])\n }catch(e){self.postMessage({error:String(e?.message||e)})}\n}\n"]
 const url=URL.createObjectURL(new Blob(source,{type:'text/javascript'}))
 let worker
 try{worker=new Worker(url,{name:'Notability · PDF 保存'})}catch(error){URL.revokeObjectURL(url);throw error}
 return workerState11={doc,worker,url,ids:new WeakMap(),seq:0,initial:true,running:false}
}
async function buildPdf(doc,snapshot){
 if(doc.reading10)await doc.readIndex10
 if(doc.singleThread11||!window.Worker||!window.OffscreenCanvas||workerState11?.running)return assemble11(doc,snapshot)
 try{
 const state=workerState11?.doc===doc?workerState11:startWriter11(doc)
 state.running=true
 const {worker}=state,source=state.initial?doc.bytes.slice():null
 const next=new WeakMap(),delta=[]
 const pages=snapshot.map(pg=>({...pg,ink:pg.ink.map(obj=>{
 let id=state.ids.get(obj)||next.get(obj)
 if(!id){id=++state.seq;delta.push([id,obj])}
 next.set(obj,id);return id
 })}))
 const result=await new Promise((resolve,reject)=>{
 let timer=setTimeout(()=>end(null,Error('worker timeout')),120000)
 function end(value,error){
 clearTimeout(timer);worker.onmessage=worker.onmessageerror=worker.onerror=null
 if(error)reject(error);else resolve(value)
 }
 worker.onmessage=e=>{
 let data=e.data
 if(!(data?.bytes instanceof Uint8Array)||data.bytes.length<8){end(null,Error(data?.error||'writer'));return}
 end(data.bytes)
 }
 worker.onerror=e=>{e.preventDefault();end(null,Error(e.message||'worker'))}
 worker.onmessageerror=()=>end(null,Error('worker data'))
 try{worker.postMessage({source,pages,delta,outline:doc.outline10},source?[source.buffer]:[])}
 catch(e){end(null,e)}
 })
 state.initial=false;state.running=false;state.ids=next
 return result
 }catch(e){
 closeWriter11();doc.singleThread11=true
 console.warn('后台保存不可用，已切换到兼容保存。',e)
 return assemble11(doc,snapshot)
 }
}

// Browser storage is a recovery cache, independent of file-system writes.
const db=new Promise(resolve=>{
 try{let q=indexedDB.open('ZhishangPDF1',1)
 q.onupgradeneeded=()=>{let d=q.result;for(let s of ['docs','records','index'])if(!d.objectStoreNames.contains(s))d.createObjectStore(s)}
 q.onerror=q.onblocked=()=>resolve(null);q.onsuccess=()=>resolve(q.result)
 }catch{resolve(null)}
})
async function readDB(store,k){
 let d=await db;if(!d)return null
 return new Promise(resolve=>{try{let s=d.transaction(store).objectStore(store),r=k==null?s.getAll():s.get(k);r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)}catch{resolve(null)}})
}
async function writeDB(fn){
 let d=await db;if(!d)throw Error('本机草稿不可用')
 return new Promise((resolve,reject)=>{let tr=d.transaction(['docs','records','index'],'readwrite')
 tr.oncomplete=()=>resolve(true);tr.onabort=tr.onerror=()=>reject(tr.error);try{fn(k=>tr.objectStore(k))}catch(e){tr.abort();reject(e)}})
}
function snapshot(){
 const active=new Set(pages.map(p=>p.lesson29?.from).filter(Boolean)),origin=new Set(pages.map(p=>p.lesson29?.id).filter(Boolean))
 return pages.map(({src,w,h,inv,ink,title10,paper14,rule17,tint18,lesson29:a})=>({src,w,h,inv,ink,title10,paper14,rule17,tint18,lesson29:a&&(active.has(a.id)||origin.has(a.from))?a:undefined}))
}
let folder=null, autoTimer=0, writingJob=null
const fileTypes=[{description:'PDF 文档',accept:{'application/pdf':['.pdf']}}]
const folderKey='zhishang.dualFolder.v1'
const nativeFolder31=h=>h?.kind==='directory'&&typeof h.getFileHandle==='function'&&typeof h.values==='function'
const nativeFile31=h=>h?.kind==='file'&&typeof h.getFile==='function'
const localEntry31=row=>!!row&&(!row.h||nativeFile31(row.h))&&(!row.root||nativeFolder31(row.root))
// An earlier web build could remember a remote directory. Retain only a real
// local handle here. Never use a same-named PDF as the target of a draft.
async function loadFolder31(){
 const stored=await readDB('records',folderKey)
 const last=nativeFolder31(stored)?stored:await readDB('records','paper.localFolder')
 const root=nativeFolder31(last)?last:null
 try{
  await writeDB(s=>{
   const r=s('records')
   r.delete('paper.private.v1')
   if(stored&&!nativeFolder31(stored)){
    if(root)r.put(root,folderKey);else r.delete(folderKey)
   }
  })
 }catch{}
 return root
}
const joinPath=(path,leaf)=>[...path,leaf].join(' / ')
const codeFail=code=>{throw new Error(code)}
async function child(dir,name){
 try{return await dir.getDirectoryHandle(name)}catch(e){if(e.name==='NotFoundError')return null;throw e}
}
async function fileAt(dir,name){
 try{return await dir.getFileHandle(name)}catch(e){if(e.name==='NotFoundError')return null;throw e}
}
async function subdir(base,parts,create=false){
 let dir=base
 for(let p of parts){
 if(!p||p==='.'||p==='..'||/[\\/]/.test(p))codeFail('path')
 dir=await dir.getDirectoryHandle(p,{create})
 }
 return dir
}
// Permission belongs to the browser. Resolve children through the live,
// authorised root instead of prompting again for every stored file handle.
const requests27=new WeakMap()
async function hasAccess(h,ask=false){
 if(!h)return false
 if(!h.queryPermission)return nativeFolder31(h)||nativeFile31(h)
 const opt={mode:'readwrite'}
 try{
  const state=await h.queryPermission(opt)
  if(state==='granted')return true
  if(!ask||state==='denied'||!h.requestPermission)return false
  let pending=requests27.get(h)
  if(!pending){
   pending=h.requestPermission(opt).then(v=>v==='granted').finally(()=>requests27.delete(h))
   requests27.set(h,pending)
  }
  return await pending
 }catch{return false}
}
function internal27(name){
 const x=String(name).normalize('NFKC').replace(/[\s\u200b\ufeff]/g,'')
 return /^Notability阅读进度(?:$|[（(【\[]|[-_](?:\d|副本|冲突|同步|conflict|copy)|副本|冲突副本)/i.test(x)
}
async function recentFile27(entry,ask){
 if(!entry?.h)return
 const parts=entry.rel
 if(!entry.root||!parts?.length)return openFile12(entry.h,null,ask)
 if(parts.slice(0,-1).some(internal27))return
 const root=await same16(folder,entry.root)?folder:entry.root
 if(!await hasAccess(root,ask)){
  // A separately granted file may still be usable. Do not issue a second prompt.
  if(await hasAccess(entry.h))return openFile12(entry.h,null,false)
  if(ask)say('请在文件栏点「重新连接」，允许访问讲义文件夹。',3200)
  return
 }
 const dir=await subdir(root,parts.slice(0,-1))
 const h=await dir.getFileHandle(parts.at(-1))
 await openFile12(h,root,false)
}
async function relative(h,root=folder){
 if(!root||!h)return null
 try{return await root.resolve(h)}catch{return null}
}
function status(){
 if(!D)return
 let b=$('save'),m=D.issue||D.failed&&D.dirty||D.book26?.issue?'bad':''
 let label=D.issue||((saving||writingJob)?'正在保存':D.plan?(D.dirty?'待保存':'已保存'):D.deleted12?'已移至回收站':D.demo?'试写示例':'另存为 PDF')
 if(m!== (b.dataset.mark||'')){if(m)b.dataset.mark=m;else delete b.dataset.mark}
 if(b.disabled!==!!(busy||saving))b.disabled=busy||saving
 const path=D.plan?.root?[D.plan.root.name,D.path||D.name].join(' / '):D.name
 const actionTip=(D.issue?'处理保存问题':D.failed&&D.dirty?'本机草稿未保存，点击保存':D.handle?'保存':'另存为')+'　⌘S · '+path+(D.book26?.issue?' · 阅读进度仅在本机':D.book26?' · 阅读进度存入讲义文件夹':'')
 if(b.dataset.tip!==actionTip)tip(b,actionTip)
 const title=$('filename'),state=$('state12')
 if(title.textContent!==D.name)title.textContent=D.name
 if(title.title!==path+' · '+label)title.title=path+' · '+label
 if(state.textContent!==label)state.textContent=label
 state.classList.toggle('bad',!!D.issue);if(b.getAttribute('aria-label')!==actionTip)b.setAttribute('aria-label',actionTip)
 const tab=D.demo?'Notability':'Notability · '+D.name
 if(document.title!==tab)document.title=tab
}

function route(panel,icon,title,fn,remark=''){
 let btn=el('button','where'),text=el('span'),note=el('small')
 btn.innerHTML=ic(icon);text.textContent=title;note.textContent=remark;btn.append(text,note)
 btn.onclick=action(()=>{if(fn){dialog.close();return fn()}})
 panel.append(btn);return btn
}
function para(panel,text,cls=''){let a=el('p',cls);a.textContent=text;panel.append(a);return a}
async function digest7(text){
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))))
}
async function persist(){
 clearTimeout(draftTimer)
 if(D)D.lastDraft29=performance.now()
 if(!D||D.demo&&!D.dirty&&!D.cached&&!D.saved)return true
 if(D.id.startsWith('folder/')&&!D.dirty){
 let doc=D,id=doc.id
 forgetTail29(doc)
 doc.cached=false;doc.failed=false;doc.writing=false
 // Never remove a legacy draft or a file from the directory.
 if(doc.pendingSnapshot){
 doc.pendingSnapshot=false
 try{await writeDB(s=>['index','records','docs'].forEach(k=>s(k).delete(id)))}catch{doc.pendingSnapshot=true}
 }
 return true
 }
 let doc=D,v=rev,save={session29:doc.session29,seq29:rev,pages:snapshot(),current,placeKey25:D.placeKey25,untitled:!!D.untitled,dirty:D.dirty,saved:D.saved,path:D.path,downloadName:D.downloadName,handle:D.skipHandle?null:(D.handle||null),plan:D.skipHandle?null:D.plan,source:D.skipHandle?null:D.source,issue:D.issue,conflict:D.conflict,time:D.time,size:D.size},info={name:D.name,id:D.id,time:Date.now(),count:pages.length,dirty:D.dirty},id=D.id
 doc.pendingSnapshot=true;doc.writing=true;doc.drafts29=(doc.drafts29||0)+1;status()
 try{
 const storeSnapshot=()=>writeDB(s=>{if(!doc.cached)s('docs').put(new Blob([doc.bytes],{type:'application/pdf'}),id)
 const start29=performance.now()
 s('records').put(save,id);s('index').put(info,id)
 const cost=performance.now()-start29
 doc.clone29=Math.max(cost,(doc.clone29||0)*.7)
 })
 try{await storeSnapshot()}catch(e){
 if(!(save.handle||save.plan||save.source)||rev!==v)throw e
 doc.skipHandle=true;save.handle=save.source=save.plan=null;await storeSnapshot()
 }
 if(doc===D&&rev===v)forgetTail29(doc)
 if(doc.id===id&&(!id.startsWith('folder/')||doc.dirty))doc.cached=true;doc.failed=false;return true
 }catch(e){if(!doc.failed)say('浏览器无法保存草稿，请按 ⌘S 另存 PDF',4200);doc.failed=true;return false}
 finally{doc.drafts29--;if(doc===D&&rev===v){doc.writing=false;status()}}
}
// A trailing debounce alone can starve the draft during a full page of writing.
// Bound the gap between an acknowledged draft and a burst of new strokes.
// This is a short local insurance copy of append-only vectors. It has no
// access to file handles and is never applied to a different draft or PDF.
const tailKey29=id=>'paper.strokes29/'+id
function forgetTail29(doc){
 if(!doc?.tail29)return
 doc.tail29=null
 try{localStorage.removeItem(tailKey29(doc.session29))}catch{}
}
function appendTail29(a){
 const doc=D,o=a?.append29&&a.after.at(-1)
 if(!o||o.p.length>1600||!doc.session29){forgetTail29(doc);return}
 const prev=doc.tail29||[]
 const item={n:rev,i:a.pg.idx,at:a.before.length,o}
 const list=prev.concat(item).slice(-12)
 try{
  let data=JSON.stringify(list)
  while(data.length>42000&&list.length>1){list.shift();data=JSON.stringify(list)}
  if(data.length>42000)throw Error('long stroke')
  localStorage.setItem(tailKey29(doc.session29),data)
  doc.tail29=list
 }catch{forgetTail29(doc)}
}
function readTail29(model){
 if(!model?.dirty||!Number.isSafeInteger(model.seq29)||typeof model.session29!=='string'||!/^[a-f0-9-]{36}$/.test(model.session29))return
 const k=tailKey29(model.session29)
 try{
  const data=localStorage.getItem(k)
  if(!data||data.length>42000)return
  const rows=JSON.parse(data)
  if(!Array.isArray(rows)||!rows.length||rows.length>12)return
  const extra=rows.filter(r=>r.n>model.seq29)
  if(!extra.length)return
  const plan=new Map()
  for(let j=0;j<extra.length;j++){
   const {n,i,at,o}=extra[j]
   if(n!==model.seq29+1+j||!Number.isSafeInteger(i)||!model.pages[i]||
      !['pen','marker','mask','line','dash','arrow','ellipse','rect','triangle','poly','polyline'].includes(o?.t)||
      !Array.isArray(o.p)||o.p.length>1600||o.p.some(p=>p.some(x=>Math.abs(x)>1000000)))return
   safeModel([o])
   if(!plan.has(i))plan.set(i,model.pages[i].ink.slice())
   const a=plan.get(i)
   if(a.length!==at||a.length>=150000)return
   a.push(o)
  }
  for(const [i,a] of plan)model.pages[i].ink=a
  return k
 }catch{}
}

function saveIdleDraft(){
 if(!D?.dirty)return
 if(gesture||D.drafts29){draftTimer=setTimeout(saveIdleDraft,20);return}
 persist()
}
function scheduleDraft29(){
 const now=performance.now()
 // Post a small draft as soon as the input handler returns. On a heavy book
 // measure its own clone cost, coalesce and never let the deadline slide.
 const cost=D.clone29||0
 const period=D.failed?1400:cost<3?0:clamp(cost*9,36,380)
 const due=Math.max(0,(D.lastDraft29||0)+period-now)
 clearTimeout(draftTimer)
 draftTimer=setTimeout(saveIdleDraft,due)
}
function changed(a){
 D.deferred=false;D.dirty=true;D.writing=true;rev++;appendTail29(a);status();updateActions();scheduleDraft29();scheduleAuto()
}
function download(bytes,name){
 let a=el('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000)
}
function filename(){return D.untitled?D.name:D.name.replace(/\.pdf$/i,'')+'（副本）.pdf'}
const autoDelay=1100
function scheduleAuto(delay=autoDelay){
 clearTimeout(autoTimer)
 if(!D?.plan||!D.dirty||D.issue)return
 autoTimer=setTimeout(()=>{
 if(gesture||editing||busy||saving||writingJob){scheduleAuto(400);return}
 flushAuto()
 },delay)
}
async function flushAuto(manual=false){
 clearTimeout(autoTimer)
 let doc=D
 if(!doc?.plan)return true
 if(writingJob)await writingJob
 if(doc!==D)return false
 if(!doc.dirty)return true
 if(doc.issue&&!manual)return false
 if(gesture)return false
 if(writingJob)return writingJob
 writingJob=autoWrite(doc,rev,snapshot(),manual)
 status()
 try{return await writingJob}
 finally{
 writingJob=null;status()
 if(doc===D&&doc.dirty&&!doc.issue)scheduleAuto()
 }
}
async function checkedWrite(h,bytes,time,size){
 const verify=async()=>{let f=await h.getFile();if(f.size!==size||f.lastModified!==time)codeFail('conflict')}
 await verify()
 let wr=await h.createWritable({mode:'exclusive'})
 try{
 await verify();await wr.write(bytes);await verify();await wr.close()
 }catch(e){try{await wr.abort()}catch{}throw e}
 let f=await h.getFile()
 if(f.size!==bytes.length)codeFail('verify')
 return f
}
async function outputFile(dir,name){
 let stem=name.replace(/\.pdf$/i,'')
 for(let i=1;i<10000;i++){
 let key=i===1?name:stem+'（'+i+'）.pdf'
 if(await fileAt(dir,key))continue
 let h=await dir.getFileHandle(key,{create:true})
 let f=await h.getFile()
 if(!f.size)return {h,time:f.lastModified,size:0}
 }
 codeFail('full')
}
async function autoWrite(doc,v,data,manual){
 const plan=doc.plan
 try{
 if(!doc.handle||!plan?.direct12||!await hasAccess(plan.root||doc.handle,manual))codeFail('denied')
 let bytes=await buildPdf(doc,data)
 let commit=async()=>{
 let {handle:h,time,size}=doc
 if(plan.root){
 let rel=await relative(h,plan.root)
 if(!rel||rel.join('/')!==[...plan.parts,h.name].join('/'))codeFail('conflict')
 }
 let f=await checkedWrite(h,bytes,time,size)
 doc.handle=h;doc.time=f.lastModified;doc.size=f.size;doc.name=h.name
 doc.path=joinPath(plan.parts,h.name);doc.opened=false;doc.restored=false;doc.saved=true
 doc.issue=null;doc.conflict=false
 if(doc===D){
 if(v===rev)doc.dirty=false
 if(!gesture||!doc.dirty)await persist()
 }
 }
 if(navigator.locks)await navigator.locks.request('paper-pdf-write',commit)
 else await commit()
 return !doc.dirty
 }catch(e){
 doc.conflict=['verify','conflict'].includes(e.message)||e.name==='NotFoundError'
 doc.issue=doc.conflict?'文件已在别处更改':e.message==='denied'||e.name==='NotAllowedError'?'需要写入权限':'未能自动保存'
 if(doc===D){
 if(!gesture)await persist()
 say(doc.issue+'。'+(doc.failed?'请立即另存 PDF。':'已保留浏览器草稿。')+' 点右上角的保存按钮处理。',5000)
 }
 return false
 }
}
async function fixSave(){
 if(!D?.issue||saving||writingJob||busy)return
 const doc=D
 const ans=await modal(doc.issue,doc.conflict?'文件已移动或被其他应用修改，自动保存已暂停。另存为可以保留当前笔记。':'需要文件写入权限。你也可以另存一份 PDF。',[['取消',false],...(!doc.conflict?[['重新授权','retry']]:[]),['另存为','as']])
 if(doc!==D||!ans)return
 if(ans==='retry')return flushAuto(true)
 return saveFile('as')
}
async function flushForSwitch(){
 if(saving||gesture)return false
 let doc=D
 await flush26()
 if(doc!==D||saving||gesture)return false
 if(doc?.plan&&doc.dirty){
 if(doc.deferred)return true
 if(!doc.issue)await flushAuto()
 if(doc!==D||gesture||writingJob)return false
 if(doc.dirty){
 if(doc.issue){
 let ok=!doc.failed&&await persist()
 if(ok&&await modal('自动保存已暂停','「'+doc.name+'」还没写入 PDF，当前板书可在「找回草稿」中恢复。',[['返回处理',false],['保留草稿并切换',true]])){doc.deferred=true;return true}
 await fixSave();if(doc.dirty)return false
 }
 else{scheduleAuto(150);say('正在保存新笔迹，请稍后再切换');return false}
 }
 }
 return true
}
async function saveFile(how='normal'){
 if(!D||busy||saving||gesture||fileBusy12)return
 finishText()
 if(how==='normal'&&D.plan){
 const active=D
 await flush26(true)
 if(!D||D!==active||busy||gesture||saving)return
 if(D.issue)return fixSave()
 if(await flushAuto(true)){
  status()
  if(D===active&&D.book26){
   const link=D.book26
   if(link.issue)say('阅读进度未能写入同步文件夹，已保留本机记录。',4000)
   else if(link.sent)say('阅读进度已写入「Notability阅读进度」')
  }
 }
 else if(D.issue)await fixSave()
 return
 }
 const doc=D
 saving=true;status()
 try{
 let h,base,time,size
 if(window.showSaveFilePicker){
 let startIn=doc.handle||folder
 h=await window.showSaveFilePicker({suggestedName:filename(),types:fileTypes,...(startIn?{startIn}:{})})
 }else if(folder&&await hasAccess(folder,true)){
 const name=await name12('另存为',filename().replace(/\.pdf$/i,''));if(!name)return
 let dir=await subdir(folder,currentDir12)
 h=(await outputFile(dir,asPDF12(name))).h
 }
 if(writingJob)await writingJob
 if(doc!==D||gesture)return
 if(h){
 if(!/\.pdf$/i.test(h.name)){say('文件名需要以 .pdf 结尾');return}
 if(doc.handle&&await same16(h,doc.handle)){
 say('请选择不同的文件名，当前文件由自动保存管理。');return
 }
 if(!await hasAccess(h,true)){say('没有写入权限，请另选位置。');return}
 base=await h.getFile();time=base.lastModified;size=base.size
 }
 const v=rev,bytes=await buildPdf(doc,snapshot())
 if(!h){download(bytes,filename());doc.atDownload=v;say('已下载 PDF，浏览器未提供原位保存权限。');return}
 const f=await fileLock10(()=>checkedWrite(h,bytes,time,size))
 let rel=await relative(h)
 const copyKey25=await fileKey25(h)
 await flush26()
 doc.book26=null;doc.placeKey25=copyKey25
 Object.assign(doc,{handle:h,plan:{direct12:true,root:rel?folder:null,parts:rel?.slice(0,-1)||[]},name:h.name,time:f.lastModified,size:f.size,path:rel?.join(' / ')||h.name,source:null,sourcePath:'',deleted12:false,trashTag12:null,opened:false,issue:null,conflict:false,restored:false,untitled:false,demo:false,saved:true,deferred:false,skipHandle:false})
 if(v===rev)doc.dirty=false
 await retarget26(doc)
 await persist();await syncFile12(doc,true)
 say('已另存为「'+h.name+'」，现在编辑这份文件。',2400)
 }catch(e){if(e.name!=='AbortError')say('另存为未完成，当前文件仍然保留。',3000)}
 finally{saving=false;status();scheduleAuto()}
}

async function recent(id){
 let [raw,model,info]=await Promise.all([readDB('docs',id),readDB('records',id),readDB('index',id)])
 if(!raw||!model||!info){say('未找到此文档的本机草稿');return}
 if((model.handle&&!nativeFile31(model.handle))||(model.plan?.root&&!nativeFolder31(model.plan.root))||(model.source&&!nativeFile31(model.source))){
  Object.assign(model,{handle:null,source:null,plan:null,issue:null,conflict:false,saved:false,dirty:true})
 }
 const key29=readTail29(model)
 await load({id,name:info.name,raw:new Uint8Array(await raw.arrayBuffer()),model})
 if(key29&&D?.id===id&&D.restored&&await persist()){try{localStorage.removeItem(key29)}catch{}}
}
async function openRecent(){
 let a=el('div','scroll'),list=(await readDB('index'))||[];list.sort((u,v)=>v.time-u.time)
 function display(){
 a.replaceChildren()
 if(!list.length){let p=el('p');p.textContent='还没有本机记录。打开 PDF 或试写后，草稿会保存在这里。';a.append(p)}
 for(let obj of list){
 let r=el('div','row'),b=el('button','recent'),desc=el('span'),del=el('button','sm')
 b.textContent=obj.name;desc.textContent=obj.count+' 页 · '+new Date(obj.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+(obj.dirty?' · 未写入 PDF':'');b.append(desc)
 b.onclick=()=>{dialog.close();if(D?.id!==obj.id)recent(obj.id)}
 del.innerHTML=ic('Trash2');del.title='删除本机草稿';del.disabled=obj.id===D?.id
 del.onclick=action(async()=>{if(del.dataset.confirm!=='1'){del.dataset.confirm=1;del.textContent='确认删除';del.classList.add('danger');return}
 await writeDB(s=>['index','records','docs'].forEach(k=>s(k).delete(obj.id)));list=list.filter(x=>x!==obj);await updateHistory16(rows=>rows.filter(x=>x.h||x.id!==obj.id));if(historyView16)renderTree12();display()})
 r.append(b,del);a.append(r)
 }}
 display();modal('最近打开与本机草稿',a,[['关闭',true]])
}
async function sourceFile(file,source=null,plan=null){
 if(!file||gesture||busy||saving)return
 finishText()
 if(!await flushForSwitch())return
 if(source){
 const rel=await relative(source)
 plan=rel?{direct12:true,root:folder,parts:rel.slice(0,-1)}:{direct12:true,root:null,parts:[]}
 }else plan=null
 let bytes=new Uint8Array(await file.arrayBuffer()),id,prev,inputKey25
 if(plan){
 id='folder/'+crypto.randomUUID()
 const list=((await readDB('index'))||[]).filter(r=>r.dirty&&r.name===file.name).sort((a,b)=>b.time-a.time)
 for(let r of list){
 let rec=await readDB('records',r.id)
 let same=rec?.handle||rec?.source
 try{if(same&&source&&await source.isSameEntry(same)){prev=r;id=r.id;break}}catch{}
 }
 }else{
 id=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))
 inputKey25='input/'+id+'/'+file.name
 prev=await readDB('index',id)
 }
 if(prev?.dirty&&D?.id!==id){
 let answer=await modal('有未保存的草稿','要继续上一次的板书吗？打开文件会保留原有的浏览器草稿。',[['取消',null],['打开文件','new'],['继续草稿','resume']])
 if(!answer)return;if(answer==='resume')return recent(id)
 id=(plan?'folder/':'')+crypto.randomUUID()
 }
 if(D?.id===id&&(D.dirty||D.saved))id=(plan?'folder/':'')+crypto.randomUUID()
 let managed=!!source&&!!plan?.direct12
 let sourcePath=plan?joinPath(plan.parts,file.name):''
 await load({id,name:file.name,bytes,source,plan,sourcePath,managed,inputKey25,sourceTime:file.lastModified,sourceSize:file.size})
}
function vpInverse(t){let [a,b,c,d,e,f]=t,m=a*d-b*c;return [d/m,-b/m,-c/m,a/m,(c*f-d*e)/m,(b*e-a*f)/m]}
function sheet(w=595.28,h=841.89){return{w,h,src:null,paper14:paperDefault14(),inv:[1,0,0,-1,0,h],ink:[]}}
async function load({id=crypto.randomUUID(),name,bytes,raw,model,inputKey25,demo=false,source=null,plan=null,sourcePath="",managed=false,sourceTime,sourceSize,untitled=false}){
 if(busy||saving||gesture)return
 finishText();closeMenu()
 if(D&&!await flushForSwitch())return
 if(busy||gesture)return
 busy=true;clearTimeout(autoTimer)

 if(D&&!(await persist())&&D.dirty){busy=false;status();await modal('请先保存当前 PDF','浏览器无法保留草稿。请先保存当前 PDF，再切换讲义。');return}
 let task,old=D
 try{
 $('recentsBtn').disabled=true;status();say('正在打开讲义…',60000)
 let clean=raw?{raw,ink:[]}:await detach(bytes)
 task=pdfjs.getDocument({worker:shared,data:clean.raw.slice(),BinaryDataFactory:OfflineAssets,useWorkerFetch:false,cMapPacked:true,isEvalSupported:false,enableXfa:false,disableAutoFetch:true,disableStream:true,stopAtErrors:false})
 
 let doc=await task.promise,arr=[],example=demo?sampleInk():null
 if(model)arr=model.pages
 else{
 for(let i=1;i<=doc.numPages;i+=16){
 let batch=await Promise.all(Array.from({length:Math.min(16,doc.numPages-i+1)},(_,j)=>doc.getPage(i+j)))
 for(let p of batch){
 let v=p.getViewport({scale:1})
 arr.push({lesson29:clean.lesson29?.[p.pageNumber-1],paper14:clean.paper14?.[p.pageNumber-1],tint18:clean.tint18?.[p.pageNumber-1],rule17:clean.rule17?.[p.pageNumber-1],title10:clean.titles?.[p.pageNumber-1]||'',src:p.pageNumber,w:v.width,h:v.height,inv:vpInverse(v.transform),ink:example?example[p.pageNumber-1]||[]:clean.ink[p.pageNumber-1]||[]})
 }}
 }
 if(!arr.length)throw Error('无页面')
 const file25=managed?source:model?.handle
 const placeKey25=file25?await fileKey25(file25,model?.placeKey25):
  model?.placeKey25||inputKey25||(demo?'sample':/^[0-9a-f]{64}$/.test(id)?'input/'+id+'/'+name:'draft/'+id)
 savePlace25()
 let spot25=await getPlace25(placeKey25)
 const book26=await link26(file25,folder)
 spot25=await position26(book26,arr.length,spot25)
 // For individual downloads only, recognise a browser's numbered copy by
 // identical PDF bytes and a matching base name. Never reuse file handles,
 // ink, permissions or a save destination. Files in linked folders stay separate.
 if(bytes&&!demo&&!model&&!untitled&&!plan?.root){
  try{
   const digest=inputKey25?inputKey25.split('/')[1]:hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))
   const stem=name.replace(/\s*(?:\(\d{1,4}\)|（\d{1,4}）)(?=\.pdf$)/i,'')
   const family='downloadLocation25/'+digest+'/'+stem
   const known=await readDB('records',family)
   if(!spot25&&stem!==name&&typeof known==='string'&&known!==placeKey25){
    spot25=await getPlace25(known)
   }
   if(known!==placeKey25)await writeDB(s=>s('records').put(placeKey25,family))
  }catch{}
 }
 if(scrollFrame){cancelAnimationFrame(scrollFrame);scrollFrame=null}
 clearTimeout(zoomTimer);clearTimeout(positionTimer25)
 savePlace25()
 clearLaser();tip18=null;previousHover=null;canvasInput=null;hideCursor()
 D={name,id,session29:crypto.randomUUID(),placeKey25,doc,bytes:clean.raw,demo,dirty:!!model?.dirty,saved:!!model?.saved&&!!model?.handle,cached:!!model,pendingSnapshot:!!model,restored:!!model,untitled:model?.untitled??untitled,downloadName:model?.downloadName,
 handle:managed?source:model?.handle,path:managed?sourcePath:model?.path,time:managed?sourceTime:model?.time,size:managed?sourceSize:model?.size,
 source:managed?null:source,sourcePath:managed?'':sourcePath,sourceTime,sourceSize}
 D.plan=plan||model?.plan||null
 if(model){
 D.source=model.source||null
 D.issue=D.plan?model.issue:null;D.conflict=!!model.conflict
 if(!D.plan?.direct12||!D.handle){
 D.plan=null;D.issue=null;D.conflict=false
 // An older editor may have been saving directly to a handout. Never reuse that target.
 D.source=D.handle;D.handle=null;D.saved=false;D.path=''
 }
 }
 if(managed){D.saved=true;D.opened=true}
 pageClip19=null;copySource19=null;$('pastePage19').hidden=true;lastPage19=false;copyEpoch19++
 rev++;pages=arr;markedOnly=false;undoQ=[];redoQ=[];mode=spot25?.mode??'auto';$('filename').textContent=name;deselect();tool='pen';syncToolbar()
 buildPages(spot25?.index??model?.current??0)
 resumePlace25(spot25)
 setPosition26(D,book26,spot25)
 updateActions();D.readIndex10=readTitles10(D)
 $('toast').hidden=true
 if(old){closeWriter11();old.doc.destroy().catch(()=>{})}
 if(!demo&&!model&&!managed)persist()
 if(model){say(model.dirty?'已恢复本机草稿':'已从最近打开恢复');if(D.plan&&D.dirty&&!D.issue)scheduleAuto()}
 }catch(e){
 if(e.name!=='PasswordException')console.error(e);if(task&&D===old)task.destroy().catch(()=>{})
 say(e.name==='PasswordException'?'暂不支持加密 PDF':'无法打开，请选择完整、未加密的 PDF 文件',4500)
 }finally{busy=false;$('recentsBtn').disabled=false;status();if(D&&D!==old){await syncFile12(D,true);report26(D.book26)}}
}
// Blank sheets remember their own PDF background. A normal source page has no paper14.
const tones14=[['纯白','#ffffff'],['青瓷','#e4efdf'],['燕麦','#f7efd9'],['雾青','#e1efed'],['暖灰','#eeede6']]
const patterns17=[['plain','空白'],['grid','方格'],['ruled','横线']]
const validPattern17=v=>patterns17.some(a=>a[0]===v)?v:'plain'
const toneMap15={'#e4f2e6':'#e4efdf','#e8f3ea':'#e4efdf','#fbf5e7':'#f7efd9','#fbf6ea':'#f7efd9','#eaf2fa':'#e1efed','#ebf2fc':'#e1efed'}
if(Object.hasOwn(toneMap15,pref.paper14))pref.paper14=toneMap15[pref.paper14]
const paperDefault14=()=>tones14.some(t=>t[1]===pref.paper14)?pref.paper14:tones14[1][1]
function showPaper14(pg){
 for(const wrap of [pg.el,pg.tp])if(wrap){
 wrap.style.backgroundColor=pg.paper14||pg.tint18||''
 wrap.classList.toggle('hasTint18',!!pg.tint18)
 wrap.classList.toggle('source17',!pg.paper14)
 wrap.dataset.rule17=(pg.paper14||pg.tint18)?validPattern17(pg.rule17):'plain'
 let pitch=pg.rule17==='ruled'?24:16
 wrap.style.setProperty('--gx17',100*pitch/pg.w+'%');wrap.style.setProperty('--gy17',100*pitch/pg.h+'%')
 }
}
function recolor14(pg,c){
 pg.paper14=c.paper14;pg.tint18=c.tint18;pg.rule17=validPattern17(c.rule17);showPaper14(pg)
 if(!pg.paper14)return
 for(let [job,element,small] of [['job',pg.el,false],['tnJob',pg.tp,true]]){
 if(!pg[job])continue
 pg[job].task?.cancel();pg[job]=null
 element.querySelector('canvas')?.remove()
 render(pg,small)
 }
}
function swatches14(value,callback){
 let bar=el('div','swatches14')
 for(let [name,c] of tones14){
 let b=el('button'),tile=el('i')
 b.type='button';b.dataset.paper=c;tile.style.background=c
 b.append(tile,name);b.setAttribute('aria-pressed',String((toneMap15[value]||value)===c));b.setAttribute('aria-label',name)
 b.onclick=()=>{for(let x of bar.children)x.setAttribute('aria-pressed',String(x===b));callback(c)}
 bar.append(b)
 }
 return bar
}
function picker17(paper14,rule17){
 const out={el:el('div','template17'),paper14:toneMap15[paper14]||paper14,rule17:validPattern17(rule17)}
 const row=el('div','examples17')
 for(const [id,title] of patterns17){
 const b=el('button'),tile=el('i')
 b.type='button';b.dataset.rule17=id;b.append(tile,title)
 b.setAttribute('aria-pressed',String(id===out.rule17))
 b.onclick=()=>{out.rule17=id;for(const btn of row.children)btn.setAttribute('aria-pressed',String(btn===b))}
 row.append(b)
 }
 const choose=c=>{out.paper14=c;out.el.style.setProperty('--tint17',c)}
 choose(out.paper14)
 out.el.append(row,swatches14(out.paper14,choose))
 return out
}
function applySheet18(pg,paper,rule){
 if(!pg||!pages.includes(pg)||busy||gesture)return
 const before={paper14:pg.paper14,tint18:pg.tint18,rule17:validPattern17(pg.rule17)}
 const after={rule17:validPattern17(rule)}
 if(pg.paper14)after.paper14=paper
 else if(paper!=='#ffffff'||after.rule17!=='plain')after.tint18=paper
 if(before.paper14===after.paper14&&before.tint18===after.tint18&&before.rule17===after.rule17)return
 recolor14(pg,after)
 record({pg,paperEdit14:true,before,after})
}
function canRestore18(pg){
 return !!(pg?.tint18||pg?.paper14&&(pg.paper14.toLowerCase()!=='#ffffff'||validPattern17(pg.rule17)!=='plain'))
}
async function templateDialog17(i){
 const pg=pages[i],doc=D
 if(!pg||busy||gesture||dialog.open)return
 const t=picker17(pg.paper14||pg.tint18||'#ffffff',pg.rule17)
 const choice=await modal('选择模板',t.el,[['取消',false],['应用到本页','apply'],['在此页后添加','new']])
 if(!choice||busy||gesture||D!==doc||pg!==pages[i])return
 if(choice==='new')return insertPage(i,t)
 applySheet18(pg,t.paper14,t.rule17)
}
function paperMenu17(pg,e){
 const spot=el('span'),{clientX:x,clientY:y}=e
 spot.getBoundingClientRect=()=>({left:x+110,top:y,bottom:y,width:0,height:0})
 pageMenu(spot,pg.idx,point(e,{pg}))
}

async function blank(){
 if(saving||busy||fileBusy12||gesture||reading12)return
 finishText()
 const root=folder,parts=currentDir12.slice()
 let saveIn=root&&await hasAccess(root,true),paper=paperDefault14(),style=picker17(paper,'plain')
 let box=el('div','nameBox12'),input=el('input','markInput10')
 input.value='空白笔记';input.maxLength=160;input.setAttribute('aria-label','文件名')
 box.append(input,style.el)
 para(box,saveIn?[root.name,...parts].join(' / '):'本机草稿，点保存可选择 PDF 的位置。','where12')
 let job=modal('新建空白笔记',box,[['取消',false],['新建',true]])
 const ok=dialog.querySelector('.primary')
 input.oninput=()=>ok.disabled=!validName14(input.value)
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok.click()}}
 input.focus();input.select()
 if(!await job||root!==folder||busy||fileBusy12||gesture||saving||!await flushForSwitch())return
 const name=asPDF12(input.value.trim())
 paper=pref.paper14=style.paper14;savePref()
 const pdf=await PDFDocument.create();pdf.addPage([595.28,841.89])
 const bytes=await assemble11({bytes:await pdf.save()},[{...sheet(),src:1,paper14:paper,rule17:style.rule17}])
 if(!saveIn){
 await load({name,untitled:true,bytes})
 if(innerWidth<=760)toggleFiles12(false)
 return
 }
 const h=await fileLock10(async()=>{
 const dir=await subdir(root,parts),f=await outputFile(dir,name)
 await checkedWrite(f.h,bytes,f.time,f.size);return f.h
 })
 await openFile12(h)
}

function demo(){return load({name:'勾股定理的应用.pdf',bytes:from64(L.sample),demo:true})}
function localPick(){$('pick').value='';$('pick').click()}
async function pick(origin){
 if(busy||saving||gesture)return
 if(!window.showOpenFilePicker)return localPick()
 try{
 let [h]=await window.showOpenFilePicker({types:fileTypes,multiple:false,startIn:origin?.kind?origin:folder||D?.handle||undefined})
 if(h)await openFile12(h)
 }catch(e){if(e.name!=='AbortError')localPick()}
}
$('pick').onchange=action(e=>sourceFile(e.target.files[0]))
bind('save',()=>D?.issue?fixSave():saveFile())
bind('more',more12,true)
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('drop').textContent=Array.from(e.dataTransfer.items).some(i=>i.type.startsWith('image/'))?'松开以插入图片':'松开以打开 PDF';$('drop').hidden=false}})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('drop').hidden=true})
document.addEventListener('drop',action(async e=>{e.preventDefault();$('drop').hidden=true;if(dialog.open||gesture||busy)return
 let file=e.dataTransfer.files[0],h;if(!file)return
 if(e.target.closest('#library12')&&folder&&/\.pdf$/i.test(file.name))return importFiles12(Array.from(e.dataTransfer.files).filter(f=>/\.pdf$/i.test(f.name)))
 if(isPhoto9(file)){
 let pg=document.elementFromPoint(e.clientX,e.clientY)?.closest('.paper')?.pg
 return insertPhoto9(file,pg||pages[current],pg?point(e,{pg}):null)
 }
 try{h=await e.dataTransfer.items[0]?.getAsFileSystemHandle?.()}catch{}return h?.kind==='file'?openFile12(h):sourceFile(file)}))
// Only changed page arrays are retained in the undo history.
function updateActions(){
 const u=$('undo'),r=$('redo')
 if(u.disabled!==!undoQ.length)u.disabled=!undoQ.length
 if(r.disabled!==!redoQ.length)r.disabled=!redoQ.length
}
function record(a){undoQ.push(a);if(undoQ.length>240)undoQ.shift();redoQ=[];changed(a)}
function replace(pg,ink,before=pg.ink){pg.ink=ink;refresh(pg);record({pg,before,after:ink})}
function releaseSheet(pg){
 if(!pg?.el)return
 pageObs?.unobserve(pg.el);thumbObs?.unobserve(pg.tb)
 discardPage(pg);discardPage(pg,true);pg.visible=false;pg.el.remove();pg.tb.remove()
}
function undo(redo=false){
 if(gesture||busy)return;finishText();deselect();let a=(redo?redoQ:undoQ).pop();if(!a)return
 ;(redo?undoQ:redoQ).push(a)
 if(a.paperEdit14){recolor14(a.pg,redo?a.after:a.before)}else if(a.titleEdit10){a.pg.title10=redo?a.after:a.before;renderTitles10()}else if(a.insert||a.removed){
 let restoring=a.insert?redo:!redo,pg=a.insert||a.removed
 if(restoring)pages.splice(a.index,0,pg)
 else{releaseSheet(pg);pages.splice(a.index,1)}
 if(markedOnly)filterThumbs(false)
 updateSheetList(restoring?a.index:(a.insert?a.index-1:a.index),restoring?pg:null)
 if(a.origin29&&!restoring&&pages.includes(a.origin29))travel29(a.origin29,pg,true)
 }else{
 a.pg.ink=redo?a.after:a.before;refresh(a.pg);if(!a.pg.visible||a.pg.idx!==current)jump(a.pg.idx)
 }
 changed()
}
function insertPage(after=current,template=null){
 if(!D||gesture||busy)return
 finishText();if(markedOnly)filterThumbs(false)
 let pg=pages[after],blank=sheet(pg.w,pg.h),i=after+1
 if(template){blank.paper14=template.paper14;blank.rule17=template.rule17}
 pages.splice(i,0,blank);updateSheetList(i,blank)
 record({insert:blank,index:i});setTool('pen');say('已插入第 '+(i+1)+' 页，可撤销')
}
async function removePage(i=current){
 if(!D||busy||gesture||dialog.open)return
 if(pages.length<=1){say('至少需要保留一页');return}
 finishText()
 let pg=pages[i],original=D
 if(pg.src!==null||pg.ink.length||pg.title10){
 let ok=await modal('删除第 '+(i+1)+' 页？','这一页和上面的批注会一起移除。可以用 ⌘Z 撤销。',[['取消',false],['删除此页',true]])
 if(!ok||D!==original||pg!==pages[i])return
 }
 if(markedOnly)filterThumbs(false)
 deselect();releaseSheet(pg);pages.splice(i,1)
 updateSheetList(Math.min(i,pages.length-1));record({removed:pg,index:i})
 say('已删除第 '+(i+1)+' 页，按 ⌘Z 撤销')
}
function pageMenu(anchor,i,at=null){
 const page=pages[i],items=[]
 const pic=at&&pictureAt24(page,at)
 if(pic)items.push(pinAction24(page,pic),null)
 if(at&&copyBuffer?.length)items.push(['Paste19','粘贴到这里',()=>paste(page,at)],null)
 items.push(['FilePlus2','添加空白页',()=>insertPage(i)],['Copy','复制页面',()=>copyPage19(i)])
 if(pageClip19)items.push(['Paste19','粘贴页面',()=>pastePage19(i)])
 items.push(null,['Pages12','选择模板',()=>templateDialog17(i)])
 if(canRestore18(page))items.push(['RotateCcw','恢复原样',()=>applySheet18(page,'#ffffff','plain')])
 items.push(['Eraser','清空本页批注',()=>clearCurrent(i)])
 if(pages.length>1)items.push(['Trash2','删除第 '+(i+1)+' 页',()=>removePage(i),'',false,'danger'])
 menu(anchor,items)
}

function clearCurrent(i=current){
 if(!D||gesture||busy)return;finishText();deselect();let pg=pages[i];if(!pg.ink.length){say('本页没有可清除的批注');return}
 const kept=pg.ink.filter(pinned24)
 if(kept.length===pg.ink.length){say('本页只有已固定的图片或图示');return}
 replace(pg,kept);say(kept.length?'已清空批注，保留固定内容。按 ⌘Z 可恢复':'本页批注已清空，按 ⌘Z 可恢复')
}
bind('duplicatePage',()=>copyPage19());bind('pastePage19',()=>pastePage19());bind('deletePage',()=>removePage());bind('undo',()=>undo());bind('redo',()=>undo(true))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function segDist([x,y],[a,b],[u,v]){
 let dx=u-a,dy=v-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1)
 return Math.hypot(x-a-t*dx,y-b-t*dy)
}
// Hit-test the displayed ink, including smoothed curves, not just raw samples.
const inkCache=new WeakMap()
function hitShape(o){
 let s=inkCache.get(o);if(s)return s
 let b=bounds(o),pieces=[]
 if(!media9(o)&&o.t!=='mask'&&o.t!=='text'){
 let commands=(o.t==='pen'||o.t==='marker')?smooth(o.p):geometry(o).d
 let a=null,start=null
 const line=p=>{if(a)pieces.push([a,p]);a=p}
 for(let [op,...v] of commands){
 if(op==='M'){a=v;start=v;continue}
 if(op==='L'){line(v);continue}
 if(op==='Z'){line(start);continue}
 let x=a[0],y=a[1],k=op==='Q'?2:4
 let n=clamp(Math.ceil(Math.sqrt(Math.hypot(x+v[k]-2*v[0],y+v[k+1]-2*v[1]))*1.5),2,48)
 for(let j=1;j<=n;j++){
 let t=j/n,u=1-t
 if(op==='Q')line([u*u*x+2*u*t*v[0]+t*t*v[2],u*u*y+2*u*t*v[1]+t*t*v[3]])
 else line([u*u*u*x+3*u*u*t*v[0]+3*u*t*t*v[2]+t*t*t*v[4],u*u*u*y+3*u*u*t*v[1]+3*u*t*t*v[3]+t*t*t*v[5]])
 }
 }
 }
 s={b,pieces};inkCache.set(o,s);return s
}
function inkDistance(o,p,reach){
 let {b,pieces}=hitShape(o)
 if(!inside(p,grow(b,reach+o.w*.32)))return Infinity
 if(media9(o)||o.t==='text'||o.t==='mask')return Math.hypot(Math.max(0,b.x-p[0],p[0]-b.x-b.w),Math.max(0,b.y-p[1],p[1]-b.y-b.h))
 let d=Infinity
 for(let [a,b] of pieces)d=Math.min(d,segDist(p,a,b))
 return Math.max(0,d-o.w*.5)
}
function hit(o,p,r){return inkDistance(o,p,r)<=r}
function nearestInk(pg,p,r,allowMedia=false,geometryOnly=false){
 let min=Infinity,obj=null
 for(let i=pg.ink.length-1;i>=0;i--){
 let o=pg.ink[i];if(media9(o))continue
 if(geometryOnly&&!(isLine10(o.t)||o.t==='ellipse'||o.t==='rect'||o.t==='triangle'||o.t==='poly'))continue
 let d=inkDistance(o,p,r)
 if(d<=r&&d<min){obj=o;min=d;if(!d)break}
 }
 if(!obj&&allowMedia)for(let i=pg.ink.length-1;i>=0;i--){let o=pg.ink[i];if(media9(o)&&!pinned24(o)&&hit(o,p,3/zoom))return o}
 return obj
}
function removeStrokes(pg,gone){
 // Whole-stroke gestures only detach changed nodes while the pointer is down.
 let layer=pg.layer,fast=layer&&layer.childElementCount===pg.ink.length
 if(fast)for(let i=pg.ink.length-1;i>=0;i--)if(gone.has(pg.ink[i]))layer.children[i].remove()
 pg.ink=pg.ink.filter(stroke=>!gone.has(stroke))
 if(!fast)paint(pg)
}
function removeNearest(pg,p,reach){
 let o=nearestInk(pg,p,reach)
 if(!o)return false
 removeStrokes(pg,new Set([o]));return true
}
function eraseRadius(g){
 return g.quick?clamp(pref.erase*zoom*.35,5,9)/zoom:Math.max(pref.erase/2,3/zoom)
}
function eraseAt(g,q){
 let pg=g.pg,r=eraseRadius(g),partial=pref.partial&&!g.quick
 if(!g.last){
 g.last=q
 if(!partial){removeNearest(pg,q,g.quick?11/zoom:Math.max(6/zoom,r));return}
 }
 if(!partial&&!g.sweeping){
 if(dist(g.start,q)*zoom<4.5)return
 g.sweeping=true
 }
 let prev=g.last,n=Math.max(1,Math.ceil(dist(q,prev)/Math.max(.5,r*.72))),dirty=false
 if(!partial){
 // Limit the scan to objects touching the rectangle swept by this gesture.
 let area=grow(box(prev,q),r+.5),gone=new Set()
 for(let o of pg.ink){
 if(media9(o)||!overlap(area,hitShape(o).b))continue
 for(let i=0;i<=n;i++){
 let p=[prev[0]+(q[0]-prev[0])*i/n,prev[1]+(q[1]-prev[1])*i/n]
 if(hit(o,p,r)){gone.add(o);break}
 }}
 if(gone.size)removeStrokes(pg,gone)
 }else{
 for(let i=1;i<=n;i++){
 let p=[prev[0]+(q[0]-prev[0])*i/n,prev[1]+(q[1]-prev[1])*i/n],next=[],touched=false
 for(let o of pg.ink){
 if(!media9(o)&&hit(o,p,r)){touched=true;next.push(...cut(o,p,r))}else next.push(o)}
 if(touched){pg.ink=next;dirty=true}
 }}
 g.last=q;if(dirty)paint(pg)
}
let lastSecondary=null,lastWrite=null,eraseHotkey=null,editTime27=-Infinity
const secondary=e=>e.button===2||e.button===5||!!(e.buttons&34)||(e.ctrlKey&&e.button===0&&e.pointerType!=='touch')
function rememberRight(e){lastSecondary={x:e.clientX,y:e.clientY,at:performance.now()}}
function withinEvent(e,v,ms){return v&&performance.now()-v.at<ms&&Math.hypot(v.x-e.clientX,v.y-e.clientY)<10}
function contextErase(e){
 if(e.target.id==='editor')return
 e.preventDefault()
 if(!D||busy||gesture||e.pointerType==='touch'||withinEvent(e,lastSecondary,1300)||(!e.ctrlKey&&e.button!==2&&e.button!==5))return
 if(performance.now()-editTime27<850||e.pointerType==='pen'&&e.button!==2)return
 if(!e.ctrlKey&&(e.button!==2||e.pointerType==='pen'||lastWrite?.stylus)&&withinEvent(e,lastWrite,750))return
 let pg=e.target.closest('.paper')?.pg
 if(!pg)return
 deselect();closeMenu();finishText();let before=pg.ink
 if(removeNearest(pg,point(e,{pg}),11/zoom))replace(pg,pg.ink,before)
 else if(e.button!==5)paperMenu17(pg,e)
 rememberRight(e)
}
function deleteInk(){
 if(selection){deleteSelection();return}
 if(!D||busy||gesture||tool==='select')return
 if(tool==='laser'){clearLaser();return}
 let pg=pages[current]
 if(pg?.ink.length&&!media9(pg.ink.at(-1)))replace(pg,pg.ink.slice(0,-1))
}

function translate(o,dx,dy){return {...o,p:o.p.map(([x,y,...z])=>[round(x+dx),round(y+dy),...z])}}
function cut(o,q,r){
 if(!pref.partial||o.p.length<2)return []
 if(['triangle','poly','rect','ellipse','dash','arrow'].includes(o.t)){
 let p=o.p
 if(o.t==='ellipse'||o.t==='rect'){
 let [[x,y],[a,b]]=p
 if(o.t==='rect')p=[[x,y],[x,b],[a,b],[a,y],[x,y]]
 else p=Array.from({length:129},(_,i)=>[(x+a+(a-x)*Math.cos(i*Math.PI/64))/2,(y+b+(b-y)*Math.sin(i*Math.PI/64))/2])
 }
 if(o.t!=='dash'&&o.t!=='arrow')o={...o,t:'polyline',p}
 }
 if(!['pen','marker','line','polyline'].includes(o.t))return []
 let out=[],path=[]
 function end(){if(path.length>1)out.push({...o,p:path});path=[]}
 for(let i=1;i<o.p.length;i++){
 let a=o.p[i-1],b=o.p[i],steps=segDist(q,a,b)<r+o.w?Math.ceil(dist(a,b)/Math.max(.65,r*.35)):1
 for(let j=i===1?0:1;j<=Math.max(steps,1);j++){
 let t=j/(steps||1),p=a.map((v,k)=>round(v+((b[k]??v)-v)*t))
 if(dist(p,q)>r+o.w/2)path.push(p);else end()
 }}
 end();return out
}
function showTone21(color){
 const width=selection?.fresh21?selection.list[0].w:pref[toolWidth()]
 for(const b of $('widths12').children)b.setAttribute('aria-pressed',String(+b.dataset.width===width))
 for(const dot of $('colors').children){
  const on=dot.dataset.tone===color
  dot.classList.toggle('chosen',on);dot.setAttribute('aria-pressed',String(on))
 }
}
function deselect(){
 if(pop.unscale27||pop.anchor?.classList?.contains('construct29'))closeMenu()
 dropCrop10()
 delete view.dataset.knob
 let s=selection;selection=null;updateHint9();$('choice').hidden=true;$('choice').current=null;view.classList.remove('canMove','overInk')
 if(!s)return
 if(s.fresh21){
  if(tool!=='select')view.classList.remove('select')
  showTone21(pref.ink)
 }
 s.path?.parentNode?.remove()
 for(let n of s.nodes||[]){n.classList.remove('pickedInk');n.removeAttribute('transform')}
}
function select(pg,list,loop=null,fresh21=false){
 if(list.some(pinned24))list=list.filter(o=>!pinned24(o))
 deselect();if(!list.length)return
 let b=union(list.map(bounds)),extent=loop?union([b,span(loop)]):b
 selection={pg,list,loop,b,extent,nodes:[],fresh21};updateHint9()
 if(fresh21){view.classList.add('select');showTone21(list[0].c)}
 drawSelection(pg);positionChoice()
}
// Build a small contrast map while idle. Selection never reads pixels from
// the live page, and the PDF and the annotation model remain untouched.
const density23=new WeakMap()
function scanPaper23(pg,canvas){
 if(density23.has(pg)||!canvas?.width||pg.src==null)return
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,40))
 idle(()=>{
  if(density23.has(pg)||!canvas.width||!canvas.isConnected||gesture)return
  const scale=184/Math.max(pg.w,pg.h),w=Math.max(1,Math.round(pg.w*scale)),h=Math.max(1,Math.round(pg.h*scale))
  const c=document.createElement('canvas');c.width=w;c.height=h
  try{
   const ctx=c.getContext('2d',{willReadFrequently:true})
   ctx.imageSmoothingQuality='medium';ctx.drawImage(canvas,0,0,w,h)
   const raw=ctx.getImageData(0,0,w,h).data,grid=new Uint32Array((w+1)*(h+1))
   for(let j=1;j<=h;j++){
    let total=0
    for(let i=1;i<=w;i++){
     const idx=((j-1)*w+i-1)*4,b=raw[idx+1]
     const contrast=Math.max(i>1?Math.abs(b-raw[idx-4+1]):0,j>1?Math.abs(b-raw[idx-w*4+1]):0)
     total+=Math.min(64,Math.max(0,contrast-7))
     grid[j*(w+1)+i]=grid[(j-1)*(w+1)+i]+total
    }
   }
   density23.set(pg,(r,x,y,width,height)=>{
    const at=(i,j)=>grid[clamp(Math.round((j-r.top)*h/r.height),0,h)*(w+1)+clamp(Math.round((i-r.left)*w/r.width),0,w)]
    const l=x-5,t=y-4,u=x+width+5,v=y+height+4
    return at(u,v)-at(l,v)-at(u,t)+at(l,t)
   })
  }catch{}finally{c.width=c.height=0}
 },{timeout:850})
}
// Prefer a nearby clear strip. Do not cover controls or the active handles.
function place23(s,c,r,v,x,y,bottom,w,h,left){
 const viewportR=Math.min(v.right,innerWidth)-7,viewportB=Math.min(v.bottom,innerHeight)-7
 const scans=density23.get(s.pg)
 const dock=$('zoom').parentElement
 const obstacles=[rack,$('actions'),$('recentsBtn'),dock].filter(a=>a&&a.offsetWidth).map(a=>a.getBoundingClientRect())
 const pads=handles10(s).map(a=>[r.left+a[0]*zoom,r.top+a[1]*zoom])
 let best=Infinity,where=null
 const offer=(l,t,cost)=>{
  l=clamp(l,v.left+7,Math.max(v.left+7,viewportR-w))
  if(t<6||t+h>viewportB)return
  if(obstacles.some(a=>l<a.right+5&&l+w>a.left-5&&t<a.bottom+6&&t+h>a.top-6))return
  if(pads.some(([u,z])=>l-12<u&&u<l+w+12&&t-12<z&&z<t+h+12))return
  const score=cost+(scans?Math.min(320,scans(r,l,t,w,h)):0)
  if(score<best){best=score;where=[l,t]}
 }
 offer(left,y-h-16,0)
 if(best>0)offer(left,bottom+16,6)
 if(best>8){
  offer(left,y-h-53,19)
  offer(left,bottom+53,23)
  const side=clamp((y+bottom-h)*.5,12,viewportB-h)
  if(x+s.b.w*zoom*.5+20+w<=viewportR)offer(x+s.b.w*zoom*.5+20,side,33)
  if(x-s.b.w*zoom*.5-20-w>=v.left+7)offer(x-s.b.w*zoom*.5-20-w,side,33)
 }
 if(!where){
  const top=rack.dataset.edge==='top'?rack.getBoundingClientRect().bottom+8:65
  for(const t of [top,viewportB-h-10])for(const l of [left,v.left+10,viewportR-w])offer(l,t,180)
 }
 if(!where)return false
 c.style.left=where[0]+'px';c.style.top=where[1]+'px';return true
}
function positionChoice(){
 let c=$('choice'),s=selection||crop10
 if(!s||gesture||(!s.list?.length&&!s.crop)){c.hidden=true;return}
 let {pg,list,extent:b}=s,r=pg.el.getBoundingClientRect(),v=view.getBoundingClientRect()
 let x=r.left+(b.x+b.w/2)*zoom,y=r.top+b.y*zoom,bottom=y+b.h*zoom
 if(bottom<v.top||y>innerHeight||x+b.w*zoom/2<v.left||x-b.w*zoom/2>v.right){c.hidden=true;return}
 if(c.current!==s){
 const picture=!s.crop&&list.length===1&&media9(list[0])
 c.current=s;c.replaceChildren();c.classList.toggle('direct23',!!s.fresh21)
 c.classList.toggle('picture24',picture)
 if(s.crop)cropActions10(c,s);else{
 let counter=el('span','pickCount');counter.textContent='已选 '+list.length+' 项';if(!s.fresh21&&!picture)c.append(counter)
 function add(icon,title,fn,cl=''){let a=el('button','sm '+cl);tip(a,title);a.innerHTML=ic(icon)+'<span>'+title+'</span>';a.onclick=fn;c.append(a);return a}
 if(s.fresh21&&original23.has(list[0])){
  const back=add('PenLine','手绘',()=>restoreInk23(s),'return23')
  tip(back,'还原手绘　恢复识别前的原始笔迹')
 }
 let h=add('Move','移动',()=>{},'gripMove')
 tip(h,'按住拖动选区')
 h.onpointerdown=e=>{
 if(!selection||gesture||busy||e.button!==0)return
 e.preventDefault();e.stopPropagation();hideTip()
 let g={id:e.pointerId,stylus:e.pointerType==='pen',touch11:e.pointerType==='touch',pg,before:pg.ink,fromHandle:true,x:e.clientX,y:e.clientY,start:[0,0]}
 gesture=g;capturePointer(g);startMove(g)
 }
 if(!s.fresh21){
  const scaleButton=add('Scale27','缩放',()=>scaleMenu27(s,scaleButton),'scaleBtn27')
  scaleButton.dataset.pop='1'
 }
 if(s.loop)offerLesson29(s,c)
 if(list.length===1&&list[0].t==='text')add('Pencil','编辑',()=>{deselect();startText(pg,list[0].p[0],list[0])})
 if(list.some(tintable10)){
 let hue=add('PaintBucket','颜色',()=>colorMenu10(hue),'tint10')
 hue.style.setProperty('--picked',list.find(tintable10).c);hue.dataset.pop='1'
 }
 if(picture){
  const b=add('Lock24','固定',()=>setPin24(pg,list[0],true),'pin24')
  tip(b,list[0].t==='axis'?'固定图示':'固定图片')
 }
 if(list.length===1&&list[0].t==='image')add('RotateCcw','旋转',action(()=>turn10(s)),'rotate10')
 if(list.length===1&&(vertices15(list[0])?.length===3||lineOf10(s)&&list[0].t!=='arrow')){
  let geom=add('Triangle','辅助线',()=>constructMenu29(s,geom),'construct29')
  geom.dataset.pop='1'
 }
 let star=add('Star','收藏',()=>saveFav9(list,star),'favBtn9')
 add('Copy','复制',()=>{copyItems(list,s);say('已复制，可圈出新位置后点「粘贴」',1600)})
 if(copyBuffer?.length)add('Paste19','粘贴',()=>pasteAtSelection19(s),'paste19')
 add('Trash2','删除',deleteSelection,'clear')
 add('Check','完成',()=>{if(s.placed)setTool('pen');else deselect()})
 }}
 c.hidden=false
 let w=c.offsetWidth,h=c.offsetHeight,left=clamp(x-w/2,v.left+7,v.right-w-7)
 if(s.fresh21&&place23(s,c,r,v,x,y,bottom,w,h,left))return
 let top=y-h-16,base=bottom+16
 let overlapsTool=z=>[rack,$('actions'),$('recentsBtn')].some(a=>{
 let t=a.getBoundingClientRect();return left<t.right+6&&left+w>t.left-6&&z<t.bottom+7&&z+h>t.top-7})
 if(top<6||overlapsTool(top))top=base+h<innerHeight-8&&!overlapsTool(base)?base:(rack.dataset.edge==='top'?rack.getBoundingClientRect().bottom+10:67)
 c.style.left=left+'px';c.style.top=clamp(top,6,innerHeight-h-6)+'px'
}

function deleteSelection(){if(!selection)return;let {pg,list}=selection;deselect();replace(pg,pg.ink.filter(o=>!list.includes(o)))}
// Source page numbers are scoped to the open document. Never apply them to a different PDF.
let pageClip19=null,lastPage19=false,copyEpoch19=0,copySource19=null
function clonePage19(pg){
 const {src,paper14,rule17,tint18,title10,w,h}=pg
 return {src,paper14,rule17,tint18,title10,w,h,inv:pg.inv.slice(),ink:pg.ink.map(o=>translate(o,0,0))}
}
function copyPage19(i=current){
 if(!D||gesture||busy||!pages[i])return
 finishText()
 copyEpoch19++;pageClip19=clonePage19(pages[i]);lastPage19=true
 $('pastePage19').hidden=false
 say('已复制第 '+(i+1)+' 页，右击目标页选择「粘贴页面」')
}
function pastePage19(after=current){
 if(!D||gesture||busy||!pageClip19||!pages[after])return
 finishText()
 if(markedOnly)filterThumbs(false)
 lastPage19=true;let i=after+1,copy=clonePage19(pageClip19)
 pages.splice(i,0,copy);updateSheetList(i,copy);record({insert:copy,index:i})
 say('已粘贴到第 '+(i+1)+' 页',1300)
}
function pasteLocal19(pg=pages[current]){
 if(lastPage19&&pageClip19)pastePage19(pg.idx)
 else if(copyBuffer)pasteAtSelection19(selection||crop10,pg)
}
function pasteAtSelection19(s,pg=s?.pg){
 const b=s?.extent
 const at=pg===s?.pg&&b&&s!==copySource19?[b.x+b.w/2,b.y+b.h/2]:null
 paste(pg,at)
}
let copyLoop=null
function copyItems(list,source=selection){
 copyEpoch19++;lastPage19=false;copySource19=source

 copyLoop=selection?.list===list&&selection.loop?selection.loop.map(xy):null
 copyBuffer=list.map(o=>translate(o,0,0))
 if(selection||crop10){$('choice').current=null;positionChoice()}
}
function paste(pg,at=null){
 if(!copyBuffer?.length||!pg||!pages.includes(pg)||gesture||busy)return
 setTool('select')
 let b=union(copyBuffer.map(bounds)),r=pg.el.getBoundingClientRect()
 let scale=Math.min(1,(pg.w-4)/Math.max(b.w,1),(pg.h-4)/Math.max(b.h,1))
 let limit=(x,lo,hi)=>clamp(x,lo,Math.max(lo,hi))
 function offset(start,len,max){
 let gap=18/zoom,p=start+gap+len<=max-1?start+gap:start-gap
 return limit(p,1,max-len-1)
 }
 let w=b.w*scale,h=b.h*scale,x=offset(b.x,w,pg.w),y=offset(b.y,h,pg.h)
 if((r.top+(y+h)*zoom<105||r.top+y*zoom>innerHeight-40)&&h*zoom<innerHeight-170)y=limit((innerHeight*.44-r.top)/zoom-h*.5,1,pg.h-h-1)
 if(r.left+(x+w)*zoom<0||r.left+x*zoom>view.clientWidth)x=limit((view.clientWidth*.5-r.left)/zoom-w*.5,1,pg.w-w-1)
 if(at){x=limit(at[0]-w/2,1,pg.w-w-1);y=limit(at[1]-h/2,1,pg.h-h-1)}
 let next=copyBuffer.map(o=>({...o,w:round(o.w*scale),p:o.p.map(([u,v,...pr])=>[round((u-b.x)*scale+x),round((v-b.y)*scale+y),...pr])}))
 const pasteLoop=copyLoop?.map(([u,v])=>[round((u-b.x)*scale+x),round((v-b.y)*scale+y)])||null
 replace(pg,pg.ink.concat(next));select(pg,next,pasteLoop)
 copySource19=selection;lastPage19=false
 say('副本已选中，可直接拖动',1300)
}

function startText(pg,p,item=null){
 finishText();let a=el('textarea'),w=item?.w||pref.text,c=item?.c||pref.ink
 a.id='editor';a.value=item?.s||'';a.placeholder='输入文字';a.spellcheck=false;a.maxLength=4000
 let z=zoom;a.style.cssText='font:'+w*z+'px/1.4 '+font+';color:'+c+';left:'+(p[0]*z-5)+'px;top:'+(p[1]*z-5)+'px;max-width:'+Math.max(40,(pg.w-p[0])*z+5)+'px;max-height:'+Math.max(36,(pg.h-p[1])*z+5)+'px'
 editing={pg,p,item,a,w,c};pg.el.append(a);paint(pg)
 a.oninput=()=>{a.style.width='150px';a.style.width=Math.max(150,a.scrollWidth+22)+'px';a.style.height='10px';a.style.height=(a.scrollHeight+4)+'px'}
 a.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();finishText(true)}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();finishText()}}
 a.onblur=()=>finishText();a.oninput();a.focus({preventScroll:true})
}
function finishText(cancel=false){
 if(!editing)return;let {pg,item,p,a,w,c}=editing;editing=null;a.onblur=null;let s=a.value.trimEnd();a.remove()
 if(cancel||s===(item?.s||'')){paint(pg);return}
 let next=pg.ink.slice(),o={t:'text',p:[p],s,w,c}
 if(item)next.splice(next.indexOf(item),1,...(s?[o]:[]));else if(s)next.push(o)
 replace(pg,next)
}
function point(e,g){
 let p=g.pg,r=g.pageRect||(g.pageRect=p.el.getBoundingClientRect())
 return [round(clamp((e.clientX-r.left)*p.w/r.width,0,p.w)),round(clamp((e.clientY-r.top)*p.h/r.height,0,p.h))]
}
function pressure(p,e,last){if(e.pointerType==='pen'&&pref.pressure){
 let z=e.pressure>0?e.pressure:last?.[2]??.4
 if(last?.length===3){
 let w=pref.feel11==='direct'?.4:pref.feel11==='steady'?.19:.28
 z=last[2]+clamp(z-last[2],-.34,.34)*w
 }
 p.push(round(clamp(z,.08,1)))
 }return p}
// Fit in page coordinates. Sample at uniform distances to ignore changes in
// speed and the cluster of noisy pressure samples just before releasing.
const xy=p=>[round(p[0]),round(p[1])]
function evenPoints(points,n=96){
 let len=[0]
 for(let i=1;i<points.length;i++)len.push(len[i-1]+dist(points[i-1],points[i]))
 let total=len.at(-1),out=[]
 if(total<.001)return []
 for(let i=0,j=1;i<=n;i++){
 let s=i*total/n
 while(j<len.length-1&&len[j]<s)j++
 let t=(s-len[j-1])/(len[j]-len[j-1]||1),a=points[j-1],b=points[j]
 out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
 }
 return out
}
function snappedEnd(a,b,shift=false){
 let x=b[0]-a[0],y=b[1]-a[1],r=Math.hypot(x,y)
 if(shift){let t=Math.round(Math.atan2(y,x)*4/Math.PI)*Math.PI/4;return xy([a[0]+r*Math.cos(t),a[1]+r*Math.sin(t)])}
 if(Math.abs(y)<Math.min(8/zoom,.05*r))return [round(b[0]),a[1]]
 if(Math.abs(x)<Math.min(8/zoom,.05*r))return [a[0],round(b[1])]
 return xy(b)
}
function span(ps){
 let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity
 for(let [i,j] of ps){x=Math.min(x,i);y=Math.min(y,j);u=Math.max(u,i);v=Math.max(v,j)}
 return {x,y,w:u-x,h:v-y,cx:(u+x)/2,cy:(v+y)/2}
}
function simplify(ps,eps){
 if(ps.length<=2)return ps
 let j=-1,dev=eps
 for(let i=1;i<ps.length-1;i++){let d=segDist(ps[i],ps[0],ps.at(-1));if(d>dev){dev=d;j=i}}
 return j<0?[ps[0],ps.at(-1)]:simplify(ps.slice(0,j+1),eps).slice(0,-1).concat(simplify(ps.slice(j),eps))
}
function corners(ps,eps){
 let max=-1,l,r
 for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
 let d=dist(ps[i],ps[j]);if(d>max){l=i;r=j;max=d}
 }
 return simplify(ps.slice(l,r+1),eps).slice(0,-1).concat(simplify(ps.slice(r).concat(ps.slice(0,l+1)),eps).slice(0,-1)).map(xy)
}
function polygonFit(ps,b,factor=1,quick=false){
 let d=Math.hypot(b.w,b.h),min=Math.min(b.w,b.h),p=corners(ps,Math.min(min*.144,d*.048)*factor),n=p.length
 if(n!==3&&n!==4)return
 let sign=0,squareAngles=true,axes=true
 for(let i=0;i<n;i++){
 let a=p[i],v=p[(i+1)%n],c=p[(i+2)%n],x=a[0]-v[0],y=a[1]-v[1],u=c[0]-v[0],w=c[1]-v[1],len=dist(a,v),prod=len*dist(c,v)
 if(len<.12*d||Math.abs(x*w-y*u)<.19*prod)return
 let s=Math.sign(x*w-y*u);if(sign&&s!==sign)return;sign=s
 if(Math.abs(x*u+y*w)>.354*prod)squareAngles=false
 if(Math.min(Math.abs(x),Math.abs(y))>.209*len)axes=false
 }
 let err=ps.map(q=>Math.min(...p.map((a,i)=>segDist(q,a,p[(i+1)%n]))))
 if(Math.sqrt(err.reduce((s,x)=>s+x*x,0)/ps.length)>Math.min(.117*min,.045*d))return
 let name=n===3?'三角形':'四边形'
 if(n===4&&squareAngles){
 let cx=p.reduce((s,q)=>s+q[0],0)/4,cy=p.reduce((s,q)=>s+q[1],0)/4
 let w=(dist(p[0],p[1])+dist(p[2],p[3]))/2,h=(dist(p[1],p[2])+dist(p[3],p[0]))/2
 name='矩形'
 if(Math.abs(w-h)<Math.max(w,h)*(quick ? .015 : .135)){w=h=(w+h)/2;name='正方形'}
 if(axes){
 if(Math.abs(p[0][1]-p[1][1])>Math.abs(p[0][0]-p[1][0]))[w,h]=[h,w]
 return {t:'rect',p:[xy([cx-w/2,cy-h/2]),xy([cx+w/2,cy+h/2])],name}
 }
 let ang=Math.atan2(p[1][1]-p[0][1]+p[2][1]-p[3][1],p[1][0]-p[0][0]+p[2][0]-p[3][0]),u=Math.cos(ang),v=Math.sin(ang)
 p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>xy([cx+(a*u*w-b*v*h)/2,cy+(a*v*w+b*u*h)/2]))
 }else{
 // Align almost horizontal and vertical sides without forcing a right triangle.
 for(let i=0;i<n;i++){
 let a=p[i],c=p[(i+1)%n],r=dist(a,c)
 for(let k=0;k<2;k++)if(Math.abs(a[k]-c[k])<.088*r)a[k]=c[k]=round((a[k]+c[k])/2)
 }
 }
 return {t:n===3?'triangle':'poly',p:[...p,p[0].slice()],name}
}
function recognize(o,shift){
 let raw=o.p,a=xy(raw[0]),z=xy(raw.at(-1)),length=dist(a,z),ps=evenPoints(raw)
 if(!ps.length)return null
 let b=span(ps),max=Math.max(b.w,b.h),min=Math.min(b.w,b.h)
 if(max*zoom<17||max<3.5)return null
 if(length>.70*max){
 let tol=clamp(.097*length,4.8/zoom,36/zoom),errors=[],back=0,prev=0
 for(let p of ps){
 errors.push(segDist(p,a,z))
 let proj=((p[0]-a[0])*(z[0]-a[0])+(p[1]-a[1])*(z[1]-a[1]))/length
 if(proj<prev)back+=prev-proj;prev=proj
 }
 let rms=Math.sqrt(errors.reduce((s,x)=>s+x*x,0)/errors.length)
 errors.sort((a,b)=>a-b)
 const tailSize=clamp(Math.round(12*96/(zoom*length)),5,22)
 const hook=q=>{let dx=z[0]-q[0],dy=z[1]-q[1]
 return Math.abs(dx*(z[1]-a[1])-dy*(z[0]-a[0]))/length>Math.max(2.5/zoom,.43*Math.hypot(dx,dy))}
 if(!shift&&o.t==='pen'&&hook(ps[96-tailSize]))return null
 if(back<.215*length+2/zoom&&errors[92]<tol*1.32&&rms<tol*.81&&errors.at(-1)<tol*1.85)
 return {t:o.t==='marker'?'marker':'line',p:[a,snappedEnd(a,z,shift)],name:'直线'}
 }
 if(o.t!=='pen'||min*zoom<13||min<3)return null
 // A student may stop short of the start, or pass it and trace an edge twice.
 let first=0,last=ps.length-1,best=length
 for(let i=0;i<11;i++)for(let j=ps.length-1;j>ps.length-12;j--){
 let score=dist(ps[i],ps[j])+.016*max*(i+ps.length-1-j)
 if(score<best){first=i;last=j;best=score}
 }
 if(best<length*.76&&dist(ps[first],ps[last])<.11*max)ps=ps.slice(first,last+1)
 if(dist(ps[0],ps.at(-1))>Math.min(.53*max,.84*min)+2.5/zoom)return null
 let area=0,perim=0
 for(let i=0;i<ps.length;i++){
 let q=ps[i],r=ps[(i+1)%ps.length];area+=q[0]*r[1]-q[1]*r[0];perim+=dist(q,r)
 }
 b=span(ps);min=Math.min(b.w,b.h);max=Math.max(b.w,b.h)
 area=Math.abs(area)/(2*b.w*b.h)
 if(area<.225||area>1.04||perim>2.7*(b.w+b.h))return null
 let closed=evenPoints(ps.concat([ps[0]]),100)
 let rad=closed.map(([x,y])=>Math.abs(Math.hypot(2*(x-b.cx)/b.w,2*(y-b.cy)/b.h)-1)).sort((a,b)=>a-b)
 let mean=rad.slice(0,96).reduce((s,x)=>s+x,0)/96
 let roundish=area>.55&&area<.92&&rad[94]<.32&&mean<.145
 function ellipse(){
 let circle=shift||min/max>.805,w=circle?(b.w+b.h)/2:b.w,h=circle?w:b.h
 return {t:'ellipse',p:[xy([b.cx-w/2,b.cy-h/2]),xy([b.cx+w/2,b.cy+h/2])],name:circle?'圆':'椭圆'}
 }
 // Use several simplification scales. Keep a close ellipse from being reduced to a box.
 if(roundish&&mean<.074&&area<.87)return ellipse()
 let tentative=null
 for(let factor of [1,1.32,1.7,2.04,2.32]){
 let poly=polygonFit(closed,b,factor)
 if(poly?.name==='四边形'&&(area<.60||roundish&&mean<.105)){tentative=poly;continue}
 if(poly)return poly
 }
 if(roundish)return ellipse()
 return tentative
}

// A held stroke is sampled by distance. A slow corner or a burst of tablet
// events should not carry any extra weight in the shape fit.
const cross20=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function regularTriangle20(v){
 // The teacher may be illustrating a scalene triangle. Only align a nearly
 // horizontal/vertical edge or a clear right angle / pair of equal sides.
 let p=v.map(xy)
 const shift=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
 const axis=(a,b)=>Math.min(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))/dist(a,b)
 const next=i=>(i+1)%3,prev=i=>(i+2)%3
 for(let i=0;i<3;i++){
  const a=p[i],b=p[next(i)],len=dist(a,b)
  for(let k=0;k<2;k++)if(Math.abs(a[k]-b[k])<.103*len)a[k]=b[k]=(a[k]+b[k])/2
 }
 const indices=[0,1,2],corners=indices.map(i=>{
  let a=p[i],b=p[next(i)],c=p[prev(i)],u=sub(b,a),w=sub(c,a)
  let l=dist(a,b),r=dist(a,c)
  return {i,cos:Math.abs(dot(u,w)/(l*r)),diff:Math.abs(l-r)/Math.max(l,r),height:Math.abs(l*l-r*r)/(2*dist(b,c)**2)}
 })
 const right=corners.find(d=>d.cos<.087)
 let title='三角形'
 if(right){
  let i=right.i,j=next(i),k=prev(i)
  if(axis(p[i],p[k])<axis(p[i],p[j]))[j,k]=[k,j]
  let a=p[i],b=p[j],c=p[k],u=sub(b,a),len=dist(a,b),n=[-u[1]/len,u[0]/len]
  const h=dot(n,sub(c,a))
  if(right.diff<.06){
   const d=(len+Math.abs(h))/2
   p[j]=shift(a,u,d/len);p[k]=shift(a,n,Math.sign(h)*d);title='等腰直角三角形'
  }else{p[k]=shift(a,n,h);title='直角三角形'}
 }else{
  const equal=corners.every(d=>d.diff<.06)
  const best=equal?corners.sort((a,b)=>axis(p[next(a.i)],p[prev(a.i)])-axis(p[next(b.i)],p[prev(b.i)]))[0]:
   corners.filter(d=>d.diff<.068&&d.height<.065).sort((a,b)=>a.height-b.height)[0]
  if(best){
   const i=best.i,a=p[i],b=p[next(i)],c=p[prev(i)],u=sub(c,b),len=dist(b,c),n=[-u[1]/len,u[0]/len]
   const h=dot(sub(a,b),n),mid=shift(b,u,.5)
   p[i]=shift(mid,n,equal?Math.sign(h)*len*Math.sqrt(3)/2:h)
   title=equal?'等边三角形':'等腰三角形'
  }
 }
 return {t:'triangle',p:[...p.map(xy),xy(p[0])],name:title}
}
// Find the three largest turns by the area they enclose. Fit a line to the
// middle of each side and intersect adjacent lines to reconstruct rounded tips.
function triangle20(ps,b){
 const max=Math.max(b.w,b.h),min=Math.min(b.w,b.h)
 if(min<.105*max||dist(ps[0],ps.at(-1))>Math.min(.46*max,.88*min)+3/zoom)return
 const loop=evenPoints([...ps,ps[0]],72).slice(0,-1),n=loop.length
 if(n<10)return
 let twiceArea=0,perimeter=0
 for(let i=0;i<n;i++){
  const q=loop[i],z=loop[(i+1)%n]
  twiceArea+=q[0]*z[1]-q[1]*z[0];perimeter+=dist(q,z)
 }
 if(Math.abs(twiceArea)<.36*b.w*b.h||Math.abs(twiceArea)>1.46*b.w*b.h)return
 let best=0,idx
 for(let i=0;i<n-2;i+=2)for(let j=i+2;j<n-1;j+=2)for(let k=j+2;k<n;k+=2){
  const a=Math.abs(cross20(loop[i],loop[j],loop[k]))
  if(a>best){best=a;idx=[i,j,k]}
 }
 if(!idx||best<.695*Math.abs(twiceArea)||best>1.39*Math.abs(twiceArea))return
 for(let j=0;j<3;j++){
  const a=loop[idx[(j+1)%3]],b=loop[idx[(j+2)%3]],base=idx[j]
  for(const k of [(base+n-1)%n,(base+1)%n]){
   const score=Math.abs(cross20(loop[k],a,b))
   if(score>best){idx[j]=k;best=score}
  }
 }
 idx.sort((a,b)=>a-b)
 let pts=idx.map(i=>loop[i]),sides=[],total=0
 for(let j=0;j<3;j++){
  const from=idx[j],to=idx[j+1]??idx[0]+n,len=to-from
  const d=dist(pts[j],pts[(j+1)%3])
  if(len<4||d<.118*max)return
  total+=d
  // Trim just the area at each turn. A gap within a straight edge is fine.
  const pad=Math.max(1,Math.floor(len*.125)),edge=[]
  for(let i=from+pad;i<=to-pad;i++)edge.push(loop[i%n])
  const cx=edge.reduce((u,q)=>u+q[0],0)/edge.length,cy=edge.reduce((u,q)=>u+q[1],0)/edge.length
  let xx=0,yy=0,xy=0
  for(const [x,y] of edge){xx+=(x-cx)**2;yy+=(y-cy)**2;xy+=(x-cx)*(y-cy)}
  const angle=.5*Math.atan2(2*xy,xx-yy),u=Math.cos(angle),v=Math.sin(angle)
  sides.push({u,v,c:cx*v-cy*u})
 }
 if(perimeter>1.18*total)return
 const v=[]
 for(let j=0;j<3;j++){
  const a=sides[(j+2)%3],c=sides[j],det=a.u*c.v-a.v*c.u
  if(Math.abs(det)<.18)return
  const q=[(a.u*c.c-c.u*a.c)/det,(a.v*c.c-c.v*a.c)/det]
  if(!q.every(Number.isFinite))return
  // Limit extrapolation when two sides are strongly bowed near a vertex.
  const k=Math.min(1,.085*max/Math.max(.001,dist(q,pts[j])))
  v.push(q.map((x,d)=>pts[j][d]+k*(x-pts[j][d])))
 }
 if(Math.abs(cross20(...v))<.37*max*min)return
 let sum=0,worst=0
 for(const q of ps){
  const err=Math.min(segDist(q,v[0],v[1]),segDist(q,v[1],v[2]),segDist(q,v[2],v[0]))
  sum+=err*err;worst=Math.max(worst,err)
 }
 if(Math.sqrt(sum/ps.length)>Math.min(.053*max,.125*min)||worst>Math.min(.135*max,.29*min)+1/zoom)return
 return regularTriangle20(v)
}
function straight20(ps){
 const a=ps[0],b=ps.at(-1),len=dist(a,b)
 if(!len)return false
 const errors=ps.map(q=>cross20(a,b,q)/len)
 const avg=errors.reduce((s,x)=>s+Math.abs(x),0)/ps.length
 let offset=Math.abs(errors.reduce((s,x)=>s+x,0))/ps.length
 // Exclude a long, consistently bowed arc and a hook at either end.
 if(avg>.047*len+1/zoom||offset>.035*len+1/zoom)return false
 for(const i of [6,12,ps.length-7,ps.length-13]){
  const tip=i<ps.length/2?a:b
  if(Math.abs(errors[i])>Math.max(2.6/zoom,.47*dist(tip,ps[i])))return false
 }
 return true
}
function smart20(o,shift){
 const ps=evenPoints(o.p,96)
 if(ps.length!==97)return null
 const b=span(ps),size=Math.max(b.w,b.h),s=size*zoom,gap=dist(ps[0],ps.at(-1))
 if(s<(shift?12:36))return null
 if(o.t==='pen'&&gap<.51*size&&Math.min(b.w,b.h)*zoom>(shift?6:11)){
  const tri=triangle20(ps,b)
  if(tri)return tri
 }
 let f=recognize(o,shift)
 if(!f)return null
 if(f.t==='line'||f.t==='marker'){
  if(!shift&&(s<54||!straight20(ps)))return null
  return f
 }
 if(f.t==='triangle')return regularTriangle20(f.p.slice(0,3))
 if(!shift&&(gap>.36*size+3/zoom||s<40&&f.t==='ellipse'))return null
 return f
}

// Only the last one or two *fresh* pen strokes can participate. PDF content,
// pasted objects and previous lessons are never considered as candidate sides.
const freshInk20=new WeakMap()
function joinTriangle20(g,current,shift){
 const recent=[],all=g.pg.ink
 let later=g.down20
 for(let offset=1;offset<=2;offset++){
  const o=all.at(-offset),then=o&&freshInk20.get(o)
  if(then==null||later-then>4500||!['line','pen'].includes(o.t)||
   o.w!==current.w||o.c!==current.c||o.pattern!==current.pattern)break
  later=then;recent.unshift(o)
 }
 if(!recent.length)return
 for(let count=recent.length;count>=1;count--){
  const strokes=[current,...recent.slice(-count)].map(o=>evenPoints(o.p,36))
  if(strokes.some(p=>p.length<3||dist(p[0],p.at(-1))*zoom<15))continue
  const b=span(strokes.flat()),size=Math.max(b.w,b.h)
  if(size*zoom<(shift?32:56)||Math.min(b.w,b.h)*zoom<(shift?12:25))continue
  let best=null,score=Infinity
  const orders=count===1?[[0,1]]:[[0,1,2],[0,2,1]]
  for(const order of orders)for(let mask=0;mask<1<<count;mask++){
   const pieces=order.map((i,k)=>k&&mask&(1<<(k-1))?strokes[i].slice().reverse():strokes[i])
   const gaps=pieces.map((p,i)=>dist(p.at(-1),pieces[(i+1)%pieces.length][0]))
   if(gaps.some(x=>x>Math.min(.22*size,Math.max(12/zoom,.145*size)+3/zoom)))continue
   const error=gaps.reduce((a,b)=>a+b*b,0)
   if(error<score){score=error;best=pieces}
  }
  if(!best)continue
  const chain=best.flat(),closed=evenPoints(chain.concat([chain[0]]))
  const tri=triangle20(closed,b)
  if(!tri)continue
  if(count===2&&best.some(piece=>!tri.p.some(v=>dist(piece[0],v)<.17*size+2/zoom)))continue
  return {...tri,join:count}
 }
}
function showSides20(g,show){
 for(const node of g.sides20||[])node.style.visibility=show?'':'hidden'
}
function commitSides20(g,old){
 const n=g.snap?.join
 if(!n)return old
 const index=old.length-n
 for(const node of g.sides20)node.remove()
 const mini=g.pg.mini
 if(mini)while(mini.childElementCount>index)mini.lastElementChild.remove()
 return old.slice(0,index)
}

function stopHold(g){
 if(g?.holdTimer){clearTimeout(g.holdTimer);g.holdTimer=0}
 if(g?.snap||!$('snapHint').hidden)$('snapHint').hidden=true
 if(!$('magnet10').hidden)$('magnet10').hidden=true
}
// Process genuine tablet samples once. Only the latest cursor and stroke tail are painted per frame.
// One stream drives the tip and the path. A normal move can replay an entire raw batch.
function writeEvents11(g,e){
 const list=e.getCoalescedEvents?.(),raw=e.type==='pointerrawupdate',n17=g.item.p.length
 let accepted
 function sample(ev){
 if(zero18(ev)||ev.timeStamp<g.lastT12)return
 if(!raw&&g.raw11!=null&&ev.timeStamp<=g.raw11)return
 // Some tablet drivers clear pressure before releasing the button. Keep
 // pressureless devices usable, but never append a hover to a pressure stroke.
 if(g.stylus){
  if(ev.pressure>0)g.sawPressure=true
  else if(g.sawPressure&&ev.pressure===0)return
 }
 if(g.lastX12===ev.clientX&&g.lastY12===ev.clientY)return
 accepted=ev
 g.lastT12=ev.timeStamp;g.lastX12=ev.clientX;g.lastY12=ev.clientY
 drawMove(ev,g)
 }
 if(list?.length){
 for(const ev of list)sample(ev)
 const last=list.at(-1)
 if(Math.hypot(last.clientX-e.clientX,last.clientY-e.clientY)>1.5&&e.timeStamp>last.timeStamp)sample(e)
 }else sample(e)
 if(!accepted)return
 ring(accepted===e?e:{clientX:accepted.clientX,clientY:accepted.clientY,pointerType:e.pointerType,type:e.type,target:e.target})
 if(!g.snap&&n17===g.item.p.length&&!e.shiftKey&&!e.altKey)return
 waitForHold(g,e);queuePreview(g)
}
// Work in screen pixels so stabilization has the same radius at every zoom.
// Never alter committed objects. Low velocity gets more damping, fast motion keeps its endpoints.
function filter12(g,p,e){
 const mode=pref.feel11,last=g.item.p.at(-1)
 const dx=(p[0]-last[0])*zoom,dy=(p[1]-last[1])*zoom,gap=Math.hypot(dx,dy)
 if(mode==='direct')return p
 const steady=mode==='steady'
 const f=g.motion12??={x:last[0],y:last[1],step:0,n:0,vx:0,vy:0}
 const lift=e.type==='pointerup'
 let u=(p[0]-f.x)*zoom,v=(p[1]-f.y)*zoom,step=Math.hypot(u,v)
 if(lift){
 if(step<1.1&&gap<(steady?2.5:1.6)||gap<(steady?1.85:1.1))return null
 return p
 }
 if(f.n>=3&&step>Math.max(23,6*f.step)&&!f.pending){
 f.pending=p;return null
 }
 if(f.pending){
 const q=f.pending;f.pending=null
 if(step>Math.max(6,3*f.step)&&dist(q,p)*zoom<step*.75){
 sampleStroke(g,g.item,q.slice(),e,last)
 f.x=q[0];f.y=q[1];f.vx=f.vy=0;f.n=0
 return filter12(g,p,e)
 }
 }
 f.x=p[0];f.y=p[1]
 f.step=f.n?f.step*.74+Math.min(step,50)*.26:step
 f.n++
 const reverse=f.vx*u+f.vy*v<0
 f.vx=.70*f.vx+.30*u;f.vy=.70*f.vy+.30*v
 const drift=Math.hypot(f.vx,f.vy)
 if(gap<(steady?.75:.46)||step<.04||drift<.5&&gap<(steady?.85:.62))return null
 if(step>7||gap>10||reverse&&step>3.3)return p
 const strength=steady?.19:.30
 const speed=clamp((drift-.35)/(steady?5.7:4.5),0,1)
 let a=strength+(1-strength)*speed
 // Bound the lag at the end of a fast stroke. A subpixel wobble stays inside the nib.
 a=Math.max(a,1-(steady?2.15:1.42)/gap)
 if(gap<1.25&&drift<.38)a*=.62
 if(gap*a<(steady?.46:.26))return null
 return [round(last[0]+dx*a/zoom),round(last[1]+dy*a/zoom)]
}

function releaseJump11(g,e){
 if(!g.stylus||g.type!=='pen'||!g.item)return false
 const pts=g.snap?g.snap.original.p:g.item.p, n=pts.length
 if(n<2)return false
 const p=point(e,g),tail=pts[n-1],gap=dist(tail,p)*zoom
 if(gap<=6)return false
 // Some M8 drivers include the first hover coordinate in the lift event.
 let prev=pts[n-2],u=dist(tail,prev)*zoom,v=n>2?dist(prev,pts[n-3])*zoom:u
 const speed=Math.max(1,Math.min(40,Math.max(u,v)))
 const dot=(tail[0]-prev[0])*(p[0]-tail[0])+(tail[1]-prev[1])*(p[1]-tail[1])
 return gap>Math.max(19,speed*4.5)||dot<0&&gap>Math.max(8,speed*1.25)
}

function waitForHold(g,ev){
 if(g.snap||g.ignoreHold||!['pen','marker'].includes(g.type)||g.item.p.length<2)return
 const shift=!!ev.shiftKey,delay=shift?Math.min(450,pref.hold||450):pref.hold
 if(!delay||ev.altKey){
  if(g.holdTimer)clearTimeout(g.holdTimer)
  g.holdTimer=0;g.lastAnchor=null;return
 }
 const q=g.item.p.at(-1)
 // Skip timers on dots, taps and small handwriting. Use screen distances at
 // any zoom level; tolerate a pen rocking slightly while still in contact.
 if(!g.large20){
  if(!shift&&dist(g.start,q)*zoom<15)return
  g.large20=true
 }
 const jitter=g.stylus?4.1:g.touch11?5:2.6
 if(g.lastAnchor&&dist(q,g.lastAnchor)*zoom<jitter&&shift===g.holdEvent.shiftKey)return
 g.lastAnchor=xy(q);g.anchorIndex=g.item.p.length-1
 g.holdSince=performance.now();g.holdEvent={shiftKey:shift,delay}
 if(g.holdTimer)return
 const attempt=()=>{
  g.holdTimer=0
  if(gesture!==g||g.snap||g.ignoreHold||!g.item||document.hidden)return
  const left=g.holdEvent.delay-(performance.now()-g.holdSince)
  if(left>1){g.holdTimer=setTimeout(attempt,Math.ceil(left));return}
  const shift=g.holdEvent.shiftKey,raw=g.item.p
  const candidate=g.anchorIndex+1<raw.length?{...g.item,p:raw.slice(0,g.anchorIndex+1)}:g.item
  let fitted=smart20(candidate,shift)
  if(g.type==='pen'&&(!fitted||fitted.t==='line')){
   fitted=joinTriangle20(g,candidate,shift)||fitted
  }
  if(!fitted)return
  let {p,t,name,join=0}=fitted
  if(join){
   // Preview without changing ink or undo history until lift.
   const old=g.pg.ink
   if(g.pg.layer.children.length!==old.length+1||g.preview!==g.pg.layer.lastElementChild)return
   g.sides20=Array.from({length:join},(_,i)=>g.pg.layer.children[old.length-join+i])
   showSides20(g,false)
  }
  p=p.map(([x,y])=>xy([clamp(x,0,g.pg.w),clamp(y,0,g.pg.h)]))
  const b=span(p)
  g.snap={original:g.item,base:p,anchor:xy(raw.at(-1)),center:[b.cx,b.cy],name,join}
  g.item={...g.item,t,p};updatePreview(g)
  hint22(g)
 }
 g.holdTimer=setTimeout(attempt,delay)
}
// All live edits start at the original contact, including presses slightly off the handle.
const offset22=(q,start,p)=>[q[0]+p[0]-start[0],q[1]+p[1]-start[1]]
function angleLimit22(pg,a,p){
 let k=1
 for(let i=0;i<2;i++){
  const d=p[i]-a[i],limit=i?pg.h:pg.w
  if(d>0)k=Math.min(k,(limit-a[i])/d)
  if(d<0)k=Math.min(k,-a[i]/d)
 }
 return xy([a[0]+(p[0]-a[0])*k,a[1]+(p[1]-a[1])*k])
}
function angle22(a,b){
 if(dist(a,b)*zoom<4)return
 // Inclination expressed in page-independent Cartesian coordinates.
 const deg=Math.round(Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI)
 const hint=$('snapHint'),label=((deg+180)%180)+'°'
 if(hint.textContent!==label)hint.textContent=label
 if(hint.hidden)hint.hidden=false
}
function scaleFrom22(pg,points,origin,k){
 for(const pt of points)for(let i=0;i<2;i++){
  let d=pt[i]-origin[i]
  if(d>0)k=Math.min(k,((i?pg.h:pg.w)-origin[i])/d)
  if(d<0)k=Math.min(k,-origin[i]/d)
 }
 return points.map(pt=>xy(pt.map((x,i)=>origin[i]+(x-origin[i])*k)))
}
function hint22(g){
 let hint=$('snapHint')
 hint.textContent=g.snap.name+(g.item.t==='line'?' · 拖动转向，Esc 保留手绘':' · 松笔编辑，Esc 保留手绘')
 hint.hidden=false
}
// The ordinary release path ignores small marks and examines at most 36 samples.
// Disable automatic conversion for interrupted strokes, hooks, retracing and bows.
// Accept only large, nearly closed polygons with straight sides on a quick lift.
// Sample a short, bounded subset. Small letters, figures and curves keep the
// original handwriting path, and a deliberate pause still uses the full fitter.
function quickPolygon22(g){
 const o=g.item,P=o.p,n=P.length
 if(n<4||!pref.hold||o.t!=='pen'||g.snap||g.alt22||g.ignoreHold)return false
 const gap=dist(P[0],P[n-1])*zoom
 if(gap>36)return false
 const sample=n<=96?P:Array.from({length:96},(_,i)=>P[Math.round(i*(n-1)/95)])
 const b=span(sample),size=Math.max(b.w,b.h)*zoom
 if(size<102||Math.min(b.w,b.h)*zoom<49||gap>.155*size)return false
 let area=0,len=0
 for(let i=0;i<sample.length;i++){
  const q=sample[i],r=sample[(i+1)%sample.length]
  area+=q[0]*r[1]-r[0]*q[1];len+=dist(q,r)
 }
 const fraction=Math.abs(area)/(2*b.w*b.h)
 if(fraction<.26||fraction>1.025||len>2.23*(b.w+b.h))return false
 const fit=polygonFit(sample,b,.87,true)
 if(!fit)return false
 const v=vertices15(fit)
 if(!v||v.some((u,i)=>dist(u,v[(i+1)%v.length])*zoom<.125*size))return false
 let sum=0,perimeter=0
 for(let j=0;j<v.length;j++)perimeter+=dist(v[j],v[(j+1)%v.length])
 if(len>perimeter*1.13||len<perimeter*.88)return false
 for(let q of sample){
  let err=Infinity
  for(let i=0;i<v.length;i++)err=Math.min(err,segDist(q,v[i],v[(i+1)%v.length]))
  if(err*zoom>.076*size)return false
  sum+=err*err
 }
 if(sum*zoom*zoom>sample.length*(.032*size)**2)return false
 const base=fit.p.map(q=>xy([clamp(q[0],0,g.pg.w),clamp(q[1],0,g.pg.h)]))
 g.snap={original:o,base,anchor:xy(P.at(-1)),name:fit.name}
 g.item={...o,t:fit.t,p:base}
 return true
}
// Replace only the edited ink. A newly written line may still be pending
// in the thumbnail queue when the first handle drag finishes.
function patchShape22(s,next){
 const pg=s.pg,before=pg.ink,old=s.list[0]
 if(!next||!(isLine10(old.t)||old.t==='ellipse'||vertices15(old))||
    !pg.layer||pg.layer.childElementCount!==before.length||editing?.pg===pg)return false
 const i=before.indexOf(old)
 if(i<0||s.nodes[0]!==pg.layer.children[i])return false
 const node=inkNode(next)
 s.nodes[0].replaceWith(node)
 const after=before.slice();after[i]=next;pg.ink=after
 if(pg.mini?.isConnected){
  const mini=pg.mini.children[i]
  if(mini)mini.replaceWith(node.cloneNode(false))
  else{
   const task=miniQueue19.get(pg)?.items.find(t=>t.index===i&&t.obj===old)
   if(task){task.node=node;task.obj=next}
   else paint(pg,true)
  }
 }
 record({pg,before,after})
 return true
}
function line22(g,forced=false){
 const o=g.item,P=o.p,n=P.length
 if(n<2||g.snap||o.t!=='pen'||!forced&&(!pref.hold||g.ignoreHold||g.alt22))return false
 const a=xy(P[0]),z=xy(P[n-1]),len=dist(a,z),size=len*zoom
 if(size<(forced?5:94))return false
 if(!forced){
  const dx=(z[0]-a[0])/len,dy=(z[1]-a[1])/len,cap=clamp(.019*size,2.2,4.5)
  const count=Math.min(n-1,36)
  let high=0,sum=0
  for(let j=1;j<=count;j++){
   const q=P[Math.round((n-1)*j/count)],x=(q[0]-a[0])*zoom,y=(q[1]-a[1])*zoom
   const along=dx*x+dy*y,err=Math.abs(dx*y-dy*x)
   if(err>cap||along<high-2.4)return false
   high=Math.max(high,along);sum+=err*err
  }
  if(sum>Math.max(1,count-1)*(.54*cap)**2)return false
 }
 stopHold(g)
 const base=[a,z]
 g.snap={original:o,base,anchor:z,name:'直线',forced}
 g.item={...o,t:'line',p:base}
 if(forced){updatePreview(g);hint22(g)}
 return true
}
// Keep a raw continuation for Escape, a clearly curved handwriting hook,
// or a polygon drawn after pausing on the first side. It is never saved twice.
function trace22(g,p,e){
 const s=g.snap,raw=s.original.p,last=raw.at(-1)
 if(dist(p,last)*zoom<.32||e.type==='pointerup')return false
 raw.push(pressure(p.slice(),e,last))
 if(s.forced)return false
 const [a,b]=s.base,len=dist(a,b),[x,y]=s.anchor
 s.traceCount=(s.traceCount||0)+1
 if(!e.shiftKey&&Math.abs(a[0]-b[0])<.17*len&&b[1]>a[1]&&len*zoom<155){
  s.low=Math.max(s.low||y,p[1])
  if(s.traceCount>=5&&(s.low-y)*zoom>5&&(s.low-p[1])*zoom>3.5&&
     Math.abs(p[0]-x)*zoom>7&&Math.abs(p[0]-x)<len*.75){
   freehand(g,true);return true
  }
 }
 if(g.holdTimer){clearTimeout(g.holdTimer);g.holdTimer=0}
 if(s.traceCount>=2&&dist(p,a)<.35*len&&pref.hold){
  g.holdTimer=setTimeout(()=>{
   g.holdTimer=0
   if(gesture!==g||g.snap!==s||document.hidden)return
   const fit=smart20(s.original,e.shiftKey)
   if(!fit||!['triangle','rect','poly','ellipse'].includes(fit.t))return
   const base=fit.p.map(q=>xy([clamp(q[0],0,g.pg.w),clamp(q[1],0,g.pg.h)]))
   g.snap={original:s.original,anchor:xy(raw.at(-1)),base,name:fit.name}
   g.item={...g.item,t:fit.t,p:base};updatePreview(g);hint22(g)
  },pref.hold)
 }
 return false
}
function adjustSnap(g,p,shift,e,modifier=false){
 const s=g.snap,pg=g.pg,line=g.item.t==='line'
 g.last22=p
 if(line&&!modifier&&trace22(g,p,e))return
 if(!s.changed&&dist(s.anchor,p)*zoom<(line?1.25:g.stylus?4:2.5))return
 s.changed=true
 if(line||g.item.t==='marker'){
  const [a,b]=s.base,raw=offset22(b,s.anchor,p)
  const end=line?magnet10(g,raw,e,a):snappedEnd(a,raw,shift)
  if(dist(a,end)*zoom>=3){g.item.p=[a,end];if(line)angle22(a,end)}
  return
 }
 const source={...g.item,t:s.kind22??=g.item.t,p:s.base}
 const ellipse=source.t==='ellipse'
 const pts=ellipse?corners9(box(...s.base)):vertices15(source)
 if(!pts)return
 const i=s.index22??=pts.reduce((best,q,k)=>dist(q,s.anchor)<dist(pts[best],s.anchor)?k:best,0)
 const moved=offset22(pts[i],s.anchor,p)
 let next
 if(shift){
  $('magnet10').hidden=true
  next=scalePoints15(pg,pts,i,moved)
 }else{
  next=pts.slice();next[i]=magnet10(g,moved,e,null)
 }
 if(ellipse){
  const a=next[(i+2)%4],b=next[i]
  if(b.some((x,j)=>Math.abs(a[j]-x)*zoom<3))return
  g.item.p=[a,b]
 }else{
  if(next.some((q,j)=>dist(q,next[(j+1)%next.length])*zoom<1.5))return
  if(source.t==='rect'&&shift){g.item.t='rect';g.item.p=[next[0],next[2]]}
  else{g.item.t=source.t==='rect'?'poly':source.t;g.item.p=next.concat([next[0].slice()])}
 }
}
function modifier22(g,e){
 if(!g?.last22||e.repeat)return
 if(g.type==='adjust10')gripMove10(g,g.last22,e)
 else if(g.snap){adjustSnap(g,g.last22,e.shiftKey,e,true);queuePreview(g)}
 else if(g.type==='shape'&&isLine10(g.item.t)){
  const a=g.start,b=magnet10(g,g.last22,e,a)
  g.item.p=[a,b];angle22(a,b);updatePreview(g)
 }
}
function freehand(g,resume=false){
 stopHold(g);showSides20(g,true);g.sides20=null
 g.item=g.snap.original;g.snap=null;g.ignoreHold=!resume
 g.lastAnchor=null;g.motion12=null;g.drawn19=g.item.p.length;updatePreview(g)
}
function segmented(options,field,label){
 let group=el('div','seg');group.setAttribute('aria-label',label)
 for(let [value,title] of options){
 let btn=el('button',pref[field]===value?'active':'');btn.textContent=title;btn.setAttribute('aria-pressed',String(pref[field]===value))
 btn.onclick=()=>{pref[field]=value;savePref();syncToolbar()
 for(let a of group.children){a.classList.toggle('active',a===btn);a.setAttribute('aria-pressed',String(a===btn))}}
 group.append(btn)
 }
 return group
}
function addWritingOptions(its){
 its.push(null,'智能图形 · 松笔快识别，停笔精细识别',segmented([[0,'关闭'],[280,'0.28 秒'],[450,'0.45 秒'],[700,'0.7 秒']],'hold','停笔识别时间'),
 '笔尖游标',segmented([['nib','笔形'],['dot','圆点'],['halo','圆环'],['system','系统']],'cursor','游标样式'))
 if(tool==='pen')its.push('书写手感',segmented([['direct','跟手'],['natural','自然'],['steady','平稳']],'feel11','书写手感'))
}

window.addEventListener('keyup',e=>{
 if(e.key==='Shift'||e.key==='Alt')modifier22(gesture,e)
 if(e.key==='Shift'&&gesture?.type==='pen'&&!gesture.snap)waitForHold(gesture,e)
})
// The pen and the mouse can both be primary on Windows. A capture belongs
// to one device AND pointer id. A hover never ends another device's stroke.
let canvasInput=null
function deviceOf(g){return g.device||(g.stylus?'pen':g.touch11?'touch':'mouse')}
function ownsPointer(g,e){
 return g.id===e.pointerId&&(!e.pointerType||deviceOf(g)===e.pointerType)
}
function claimCanvas(device,contact=true){
 canvasInput={device,contact,at:performance.now(),candidate:null,firstHover:contact}
}
function hoverCanvas(e){
 if(e.buttons||zero18(e)||e.pointerType==='touch')return
 const kind=e.pointerType||'mouse',s=canvasInput,x=e.clientX,y=e.clientY,now=performance.now()
 // Capture release generates pointerover at the first out-of-range point.
 // Only movement or a new press may move an already visible tip.
 if(e.type==='pointerover'&&s)return
 if(!s||s.device==='touch')claimCanvas(kind,false)
 else if(s.device!==kind){
  if(kind==='pen'){
   // Keep a mouse in control even if a pen is resting above the tablet.
   // The first incidental mouse-over on page load must not lock out the pen.
   if(s.contact||now-s.at<180)return
   claimCanvas(kind,false)
  }else{
   // After lift, Windows can report the old mouse position, or mirror
   // the last pen sample. Require actual travel, never a timer or a click.
   const a=s.candidate
   if(previousHover&&Math.hypot(x-previousHover.clientX,y-previousHover.clientY)<7&&now-s.at<180)return
   const gap=a?Math.hypot(x-a.x,y-a.y):Infinity
   if(!a||a.id!==e.pointerId||now-a.at>240||gap>160){
    s.candidate={x,y,at:now,id:e.pointerId};return
   }
   if(gap<(now-s.at<120?9:4))return
   claimCanvas(kind)
  }
 }else if(kind==='pen'&&previousHover?.pointerType==='pen'){
  // A tablet moving out of range may emit one spurious hover coordinate.
  // Confirm large jumps before painting, without filtering contact samples.
  const gap=Math.hypot(x-previousHover.clientX,y-previousHover.clientY)
  if(s.firstHover&&gap<3&&now-s.at<100)return
  if(gap>70&&(!s.jump||now-s.jump.at>160||Math.hypot(x-s.jump.x,y-s.jump.y)>Math.max(45,gap*.4))){
   s.jump={x,y,at:now};return
  }
  s.jump=null
 }
 canvasInput.at=now;canvasInput.firstHover=false
 ring(e)
}
let previousHover=null,tip18=null
function keepTip18(){
 if(tool!=='pen'||!tip18||tip18.doc!==D||space||dialog.open||pref.cursor==='system'||!tip18.page?.isConnected)return false
 const {clientX,clientY,pointerType,page}=tip18
 ring({clientX,clientY,pointerType,target:page,parked18:true})
 return true
}
function leaveSurface18(){
 if(!keepTip18()){hideCursor();previousHover=null}
}
function zero18(e){return e.clientX===0&&e.clientY===0&&e.pointerType!=='touch'}
window.addEventListener('focus',()=>{if(!gesture)keepTip18()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!gesture)keepTip18()})
dialog.addEventListener('close',()=>{if(!gesture)keepTip18()})
function hideCursor(){
 $('ring').hidden=true;stack.classList.remove('customcursor')
}
function hoverAgain(){
 if(gesture||document.hidden||dialog.open)return
 if(!previousHover){keepTip18();return}
 let {clientX,clientY,pointerType}=previousHover,target=document.elementFromPoint(clientX,clientY)
 if(pointerType==='touch'||!target?.closest('.paper')){leaveSurface18();return}
 ring({clientX,clientY,pointerType,target})
}
function ring(e){
 let t=gesture?.type||tool,pg=gesture?.pg||e.target.closest('.paper')?.pg
 let {clientX,clientY,pointerType}=e
 if(zero18(e)||!Number.isFinite(clientX)||!Number.isFinite(clientY))return
 if(t==='pen'&&!pg&&!gesture){leaveSurface18();return}
 if(t==='pen'&&pg){
 if(!e.parked18&&(!gesture||gesture.type==='pen')){
 // Do not follow boundary coordinates or a rejected outlier.
 if(gesture?.motion12?.pending&&e.type!=='pointerdown')return
 if(tip18?.page===pg.el&&pref.feel11!=='direct'&&e.type!=='pointerdown'&&
 (e.type==='pointermove'||e.type==='pointerrawupdate'||e.type==='pointerover')&&
 Math.hypot(tip18.clientX-clientX,tip18.clientY-clientY)<(pref.feel11==='steady'?.85:.62))return
 tip18={doc:D,page:pg.el,clientX,clientY,pointerType}
 }
 }else if(tool!=='pen')tip18=null
 previousHover={clientX,clientY,pointerType}
 if(!gesture&&(tool==='select'||selection?.fresh21)){
 let q=pg&&point(e,{pg}),stylus=pointerType==='pen'
 const hovered=pg?knob9(pg,q,stylus):-1
 view.dataset.knob=hovered>=20?'v'+(hovered-20):hovered
 const over=!!(pg&&(canMove(pg,q,stylus)||(!selection?.fresh21&&selectionTarget(pg,q,stylus))))
 view.classList.toggle('overInk',over)
 if(selection?.fresh21&&(over||hovered>=0))t='select'
 }
 if(space||!pg||!['erase','pen','marker','shape','laser','mask'].includes(t)||e.target.id==='editor'){hideCursor();return}
 let style=t==='laser'?'laser':t==='erase'?'erase':pref.cursor==='nib'&&!['shape','pen'].includes(t)?'dot':pref.cursor
 if(style==='system'||pointerType==='touch'&&e.type==='pointerup'){hideCursor();return}
 let a=$('ring');if(a.hidden)a.hidden=false;if(!stack.classList.contains('customcursor'))stack.classList.add('customcursor')
 let width=style==='nib'?0:t==='erase'?2*eraseRadius(gesture||{})*zoom:t==='laser'?11:style==='halo'?16:t==='marker'?clamp(pref.high*zoom,9,55):clamp(pref[t==='shape'?'shape':'pen']*zoom+2,6,24)
 let color=t==='marker'?pref.marker:t==='mask'?'#4a5361':pref.ink
 let cl='tip-'+style+(t==='marker'?' marker':'')+(gesture&&t!=='pen'?' drawing':'')+(['#ffffff','#e4e6ec','#ffec8b','#ffdd37'].includes(color)?' pale':'')
 if(a.className!==cl)a.className=cl
 if(a.tone!==color){a.style.setProperty('--tipColor',color);a.tone=color}
 if(a.diameter!==width){a.style.width=a.style.height=width+'px';a.diameter=width}
 a.style.transform='translate3d('+clientX+'px,'+clientY+'px,0) translate(-50%,-50%)'
}
// Some Windows tablet drivers release capture before sending the final
// button-up. Keep one undo group while the side button is held.
function armErase27(g){
 clearTimeout(g.eraseTimer27)
 g.eraseTimer27=setTimeout(()=>{if(gesture===g)finishInterrupted(null)},1600)
}
// Use screen coordinates before clamping to the PDF. An out-of-window
// tablet sample must never turn into a drag or an eraser sweep to (0,0).
const editing28=g=>g&&['drag','adjust10','size9','shape','mask'].includes(g.type)
function confirmed28(g,e){
 const p=g.pending28
 return p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<Math.max(25,Math.min(94,p.gap*.32))
}
function usable28(g,e,eraser=false){
 const x=e.clientX,y=e.clientY
 if(!Number.isFinite(x)||!Number.isFinite(y)||zero18(e))return false
 const last=g.sample28||g,dx=x-last.x,dy=y-last.y,gap=Math.hypot(dx,dy)
 const r=g.pageRect||(g.pageRect=g.pg.el.getBoundingClientRect())
 const out=Math.max(-x,-y,x-innerWidth,y-innerHeight,
  ...(g.fromHandle?[]:[r.left-x,r.top-y,x-r.right,y-r.bottom]))
 if(eraser&&out>1){g.gap28=true;g.pending28=null;return false}
 if(out>24&&gap>55||out>4&&gap>160)return false
 const confirmed=confirmed28(g,e)
 if(!confirmed&&e.type==='pointerup'&&g.sample28&&gap>Math.max(42,Math.min(110,last.gap*3)))return false
 if(!confirmed&&g.stylus&&e.pointerType!=='mouse'&&e.type!=='pointerup'&&
    gap>Math.max(136,Math.min((last.gap||0)*4,300))){
  g.pending28={x,y,gap}
  return false
 }
 g.pending28=null
 if(gap>.01)g.sample28={x,y,gap}
 return true
}
function disarm28(g){
 clearTimeout(g.eraseTimer27);clearTimeout(g.lostTimer28);clearTimeout(g.idleButton28)
}
function waitLost28(g){
 g.lost28=true
 clearTimeout(g.lostTimer28)
 g.lostTimer28=setTimeout(()=>{if(gesture===g)finishInterrupted(null)},1600)
}
function holdRight28(g){
 if(g.idleButton28)return
 g.idleButton28=setTimeout(()=>{if(gesture===g)endQuick27(g,null)},g.stylus?230:95)
}
function erasePoint28(g,e){
 if(!usable28(g,e,true))return
 const p=point(e,g)
 if(g.gap28){
  g.gap28=false
  // Re-entering the sheet starts a new sweep, never a chord across the page.
  g.last=p;g.sweeping=true
 }
 eraseAt(g,p)
}
function eraseSample27(g,e){
 if(zero18(e))return
 clearTimeout(g.idleButton28);g.idleButton28=0
 if(g.break27)armErase27(g)
 const samples=e.getCoalescedEvents?.(),last=samples?.at(-1)
 for(const q of samples||[])erasePoint28(g,q)
 if(!last||last.clientX!==e.clientX||last.clientY!==e.clientY)erasePoint28(g,e)
 if(!g.gap28&&!g.pending28){rememberRight(e);ring(e)}
}
function endQuick27(g,e){
 disarm28(g)
 if(e&&!zero18(e))rememberRight(e)
 endGesture(null)
 hoverAgain()
}
// Some pen drivers hand the rest of a press to the compatibility mouse
// after pointercancel. Only rebind an interrupted right-button contact.
function bridge28(g,e){
 if(!g?.quick||!g.break27||!rightHeld27(g,e)||e.pointerType==='touch')return false
 // Keep the interrupted Windows barrel-button fallback one-way and local.
 if(e.pointerType==='pen'&&deviceOf(g)!=='pen'||!nearErase(g,e))return false
 g.id=e.pointerId;g.mouseFallback=false;g.device=e.pointerType||'mouse'
 eraseSample27(g,e)
 return true
}
function nearErase(g,e){
 const q=g.sample28||g
 return Math.hypot(e.clientX-q.x,e.clientY-q.y)<=Math.min(100,innerWidth*.2)
}
function startQuick27(e,pg,mouseFallback=false){
 if(!pg||!D||busy||gesture||zero18(e))return
 e.preventDefault();hideTip();closeMenu();finishText();deselect();rememberRight(e)
 if(!pg.layer)render(pg)
 const g={pg,type:'erase',quick:true,stylus:e.pointerType==='pen',touch11:false,
  id:mouseFallback?-1:e.pointerId,x:e.clientX,y:e.clientY,before:pg.ink,
  mouseFallback,barrel27:e.button===5||!!(e.buttons&32),ctrl27:e.ctrlKey&&e.button===0}
 gesture=g;g.start=point(e,g)
 if(mouseFallback)claimCanvas('mouse')
 else capturePointer(g)
 eraseAt(g,g.start);ring(e)
}
function rightHeld27(g,e){
 return !!(e.buttons&34)||g.ctrl27&&!!(e.buttons&1)
}
// Mouse-only fallback for drivers that deliver compatibility mouse events
// instead of a second pointerdown. Native pen/mouse contacts take priority.
window.addEventListener('mousedown',e=>{
 if(e.button!==2||gesture||!stack.contains(e.target)||e.target.id==='editor')return
 if(withinEvent(e,lastSecondary,140)){e.preventDefault();return}
 const pg=e.target.closest('.paper')?.pg
 if(pg)startQuick27(e,pg,true)
},true)
window.addEventListener('mousemove',e=>{
 const g=gesture
 if(!g?.quick||!g.mouseFallback&&!g.break27)return
 if(rightHeld27(g,e)&&(g.mouseFallback||nearErase(g,e)))eraseSample27(g,e)
},true)
window.addEventListener('mouseup',e=>{
 const g=gesture
 if(!g?.quick||e.button!==2&&!g.ctrl27||g.ctrl27&&e.button!==0)return
 if(deviceOf(g)==='pen'&&!(g.break27&&nearErase(g,e)))return
 if(g.mouseFallback){
  endGesture({clientX:e.clientX,clientY:e.clientY,pointerType:'mouse',pointerId:g.id,button:e.button,
   type:'pointerup',target:e.target});hoverAgain()
 }else endQuick27(g,e)
},true)
window.addEventListener('pointermove',e=>{
 const g=gesture
 if(!g||stack.contains(e.target))return
 if(g.quick){
  if(ownsPointer(g,e)&&rightHeld27(g,e))eraseSample27(g,e)
  else bridge28(g,e)
 }else if(ownsPointer(g,e)&&editing28(g)&&(e.buttons&1)){
  drawMove(e,g);queuePreview(g)
 }
},true)
window.addEventListener('pointerup',e=>{
 const g=gesture
 if(!g||!ownsPointer(g,e)||stack.contains(e.target))return
 if(g.quick)endQuick27(g,e)
 else if(editing28(g))endGesture(e)
},true)

function finishInterrupted(e){
 if(!gesture||e&&!ownsPointer(gesture,e))return
 if(editing28(gesture)&&e?.type==='lostpointercapture'&&(e.buttons&1)){
  waitLost28(gesture);return
 }
 if(gesture.quick&&e&&['pointercancel','lostpointercapture'].includes(e.type)){
  clearTimeout(gesture.idleButton28);gesture.idleButton28=0
  gesture.break27=true;armErase27(gesture);return
 }
 // An input device may release capture on its own. Retain all delivered samples.
 let g=gesture
 endGesture(null,false)
 if(g.type==='pen'&&keepTip18())return
 if(g.stylus&&e&&e.type!=='pointercancel')hoverAgain()
 else hideCursor()
}
function pressErase(e){
 if(e.repeat||eraseHotkey)return
 if(tool==='erase'){setTool('pen');return}
 eraseHotkey={code:e.code||e.key.toLowerCase(),from:tool,time:performance.now(),used:false}
 setTool('erase')
}
function releaseErase(){
 let h=eraseHotkey;eraseHotkey=null
 if(!h||tool!=='erase'||!h.used&&performance.now()-h.time<260)return
 if(gesture)gesture.afterTool=h.from
 else setTool(h.from)
}

// All temporary ink shares one idle timeout, independent of the permanent PDF.
const trails=new Map(),laserLifetime=1000
let laserUntil=0,laserTimer=0
function clearLaser(){
 clearTimeout(laserTimer);laserUntil=0
 for(let lines of trails.values())for(let layer of lines)layer.remove()
 trails.clear()
}
function expireLaser(){
 if(!laserUntil)return
 clearTimeout(laserTimer)
 let left=laserUntil-Date.now()
 if(left<=0)clearLaser()
 else laserTimer=setTimeout(expireLaser,left)
}
document.addEventListener('visibilitychange',expireLaser)
window.addEventListener('pageshow',expireLaser)
function restoreTrails(pg){
 if(!trails.has(pg))return
 if(laserUntil&&Date.now()>=laserUntil){clearLaser();return}
 for(let layer of trails.get(pg))if(layer.parentNode!==pg.el)pg.el.append(layer)
}
function laserPath(layer,p){
 let path=svg('path',{stroke:'#ff3044','stroke-width':3.45,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke',d:'M'+p.join(' ')+'l.01 0'})
 layer.append(path);return path
}
function beginLaser(g,p){
 expireLaser();clearTimeout(laserTimer);laserUntil=0
 let layer=svg('svg',{viewBox:'0 0 '+g.pg.w+' '+g.pg.h,class:'flashtrail',preserveAspectRatio:'none','aria-hidden':'true'})
 let path=laserPath(layer,p);g.pg.el.append(layer);g.laser={layer,path,points:[p]}
}
function traceLaser(g,p){
 let l=g.laser,points=l.points
 if(dist(points.at(-1),p)*zoom<.8)return
 if(points.length>=160){
 l.path=laserPath(l.layer,points.at(-1));points=l.points=[points.at(-1)]
 }
 points.push(p);l.path.setAttribute('d',smooth(points).map(a=>a.join(' ')).join(' '))
}
function endLaser(g,cancel){
 let layer=g.laser.layer
 if(cancel)layer.remove()
 else{
 if(!trails.has(g.pg))trails.set(g.pg,[])
 trails.get(g.pg).push(layer)
 }
 if(trails.size){laserUntil=Date.now()+laserLifetime;expireLaser()}
}
function capturePointer(g){
 claimCanvas(deviceOf(g))
 try{stack.setPointerCapture(g.id)}catch{}
}

let lastStylus=-Infinity
stack.oncontextmenu=contextErase
stack.addEventListener('pointerdown',e=>{
 if(e.target.id==='editor'||busy||!D||zero18(e))return
 if(gesture?.quick&&e.pointerType!=='touch'&&(gesture.break27||deviceOf(gesture)===e.pointerType))finishInterrupted(null)
 if(gesture){
 // A new contact is a definite boundary even if the driver skipped the previous up.
 if(ownsPointer(gesture,e)||e.pointerType==='pen'&&(gesture.stylus||gesture.touch11)){
 finishInterrupted(null)
 }else return
 }
 if(e.pointerType==='touch'&&performance.now()-lastStylus<650)return
 if(e.pointerType==='pen')lastStylus=performance.now()
 let pg=e.target.closest('.paper')?.pg,stylus=e.pointerType==='pen',t=tool
 let quick=secondary(e)
 if(quick){
  if(pg)startQuick27(e,pg)
  return
 }
 if(space||e.button===1)t='hand'
 if(e.pointerType==='touch'&&t==='hand')return
 if(!pg&&t!=='hand')return
 if(e.button>2&&e.button!==5)return
 e.preventDefault();finishText();hideTip();closeMenu()
 if(pg&&!pg.layer)render(pg)
 let g={pg,type:t,quick,stylus,touch11:e.pointerType==='touch',id:e.pointerId,x:e.clientX,y:e.clientY,before:pg?.ink,sl:view.scrollLeft,st:view.scrollTop}
 if(t==='hand'){gesture=g;capturePointer(g);return}

 let p=point(e,g);g.start=p;g.alt22=e.altKey
 if(t==='shape'&&ruler23&&ruler23.doc===D&&pref.form==='line'){
  g.ruler23=ruler23;ruler23.used=true
 }
 if(selection?.fresh21&&(t==='pen'||t==='shape')){
  if(knob9(pg,p,stylus)>=0||canMove(pg,p,stylus))t='select'
  else{
   // Tapping blank paper dismisses the controls. A continuous drag on the
   // same contact starts the next stroke from the original press point.
   deselect();g.dismiss21=true
  }
 }
 if(t==='laser'){gesture=g;beginLaser(g,p);capturePointer(g);ring(e);return}
 let target=()=>nearestInk(pg,p,5/zoom)
 if(t==='text'){let item=target();if(item?.t!=='text')item=null;startText(pg,item?item.p[0]:p,item);return}
 if(t==='select'){
 dropCrop10()
 let knob=knob9(pg,p,stylus)
 if(knob>=0){
 if(knob===99){resizeStart9(g,2);g.corner=gripPoint27(g.s);g.whole27=true}
 else if(knob>=4)gripStart10(g,knob)
 else if(selection.list[0].t==='ellipse')gripStart10(g,10+knob)
 else resizeStart9(g,knob)
 return
 }
 if(selection?.fresh21){
  startMove(g);gesture=g;capturePointer(g);ring(e);return
 }
 let obj=g.targetInk=selectionTarget(pg,p,g.stylus)
 if(!e.shiftKey&&obj?.t==='text'&&e.timeStamp-(pg.lastDown||-1000)<340&&pg.lastObj===obj)g.editOnTap=obj
 pg.lastDown=e.timeStamp;pg.lastObj=obj
 if(!beginSelection(g,e))return
 }else if(t==='erase'){deselect();if(eraseHotkey)eraseHotkey.used=true;eraseAt(g,p)}
 else{
 if(selection||crop10)deselect();let typ=t==='shape'?pref.form:t
 if(t==='shape'&&isLine10(typ)){g.rawStart10=p;g.start=p=magnet10(g,p,e,null)}
 let first=t==='pen'?pressure(p.slice(),e):p
 if(t==='pen'){g.down20=performance.now();g.sawPressure=e.pressure>0}
 g.item={t:typ,c:t==='marker'?pref.marker:t==='mask'?'#ffffff':pref.ink,w:t==='marker'?pref.high:t==='shape'?pref.shape:pref.pen,p:t==='shape'||t==='mask'?[p,p]:[first]}
 if(typ==='pen'&&['dash','dot'].includes(pref.pattern))g.item.pattern=pref.pattern
 if(typ==='triangle')g.item.p=[p,p,p,p]
 g.preview=inkNode(g.item)
 if(g.dismiss21)g.preview.style.visibility='hidden'
 pg.layer.append(g.preview)
 }
 gesture=g;capturePointer(g);ring(e)
})
function drawMove(e,g){
 let {pg,type:t,start:a}=g
 if(editing28(g)||g.snap){
  if(!usable28(g,e))return
  if(g.lost28)waitLost28(g)
 }
 if(t==='hand'){view.scrollLeft=g.sl-(e.clientX-g.x);view.scrollTop=g.st-(e.clientY-g.y);return}
 let p=g.fromHandle?[(e.clientX-g.x)/zoom,(e.clientY-g.y)/zoom]:point(e,g)
 if(e.altKey)g.alt22=true
 if(g.dismiss21){
  if(e.type==='pointerup'&&g.stylus||dist(p,g.start)*zoom<(g.stylus||g.touch11?4:2))return
  g.dismiss21=false;g.preview.style.visibility=''
 }
 if(['pen','marker','shape'].includes(t)&&e.type!=='pointerup'&&(e.clientX!==g.x||e.clientY!==g.y))g.received16=true
 if(t==='pen'&&!g.snap){
 p=filter12(g,p,e)
 if(!p)return
 }
 if(t==='laser'){traceLaser(g,p);return}
 if(g.snap){
 adjustSnap(g,p,e.shiftKey,e);return
 }
 if(t==='erase'){erasePoint28(g,e);return}
 if(t==='lasso'){traceLasso(g,p);return}
 if(['adjust10','size9','drag'].includes(t)&&e.type!=='pointerup')g.moved22=true
 if(t==='adjust10'){gripMove10(g,p,e);return}
 if(t==='size9'){resize9(g,p);return}
 if(t==='drag'){moveGroup(g,p,e);return}
 if(!g.item)return
 let o=g.item
 if(t==='shape'||t==='mask'){
 if(e.shiftKey&&t==='shape'&&!isLine10(o.t)){
 let dx=p[0]-a[0],dy=p[1]-a[1],len=Math.hypot(dx,dy),theta=Math.round(Math.atan2(dy,dx)*4/Math.PI)*Math.PI/4
 if(['ellipse','rect','triangle'].includes(o.t)){let m=Math.max(Math.abs(dx),Math.abs(dy));p=[a[0]+Math.sign(dx||1)*m,a[1]+Math.sign(dy||1)*m]}
 else p=[round(a[0]+len*Math.cos(theta)),round(a[1]+len*Math.sin(theta))]
 }
 if(isLine10(o.t)){
  g.last22=point(e,g)
  if(dist(g.rawStart10,g.last22)*zoom<1)return
  p=magnet10(g,g.last22,e,a)
  if(dist(a,p)*zoom<Math.min(5,dist(o.p[0],o.p[1])*zoom))return
  angle22(a,p)
 }
 if(o.t==='triangle'){
 if(e.shiftKey)p=[p[0],round(a[1]+Math.sign(p[1]-a[1]||1)*Math.abs(p[0]-a[0])*Math.sqrt(3)/2)]
 let top=[round(a[0]+(p[0]-a[0])*((e.shiftKey||e.altKey) ? .5 : .38)),a[1]]
 o.p=[top,[a[0],p[1]],p,top.slice()]
 }else o.p[1]=p
 }else{
 let last=o.p.at(-1)
 if(dist(last,p)*zoom<(t==='pen'?(pref.feel11==='direct'?.12:pref.feel11==='steady'?.50:.29):.32))return
 if(t==='marker'&&e.shiftKey)o.p=[a,[p[0],a[1]]]
 else if(t==='pen')sampleStroke(g,o,p,e,last)
 else o.p.push(p)
 }
}
// Keep the visible tip at the newest sample. Only the preceding point may be adjusted.
function sampleStroke(g,o,p,e,last){
 const pts=o.p,n=pts.length,mode=pref.feel11
 if(n>1&&mode!=='direct'){
 const a=pts[n-2],vx=last[0]-a[0],vy=last[1]-a[1],wx=p[0]-last[0],wy=p[1]-last[1]
 const u=Math.hypot(vx,vy),v=Math.hypot(wx,wy)
 if(u>0&&v>0){
 const bend=(vx*wx+vy*wy)/(u*v),size=Math.max(u,v)*zoom
 // Use a pair of nearby control points to preserve a deliberately sharp, sparsely sampled corner.
 if(bend<.25&&Math.min(u,v)*zoom>3.5){
 const left=Math.min(.35,1.15/(u*zoom)),right=Math.min(.35,1.15/(v*zoom))
 let q=last.slice(),r=last.slice()
 q[0]=round(last[0]-vx*left);q[1]=round(last[1]-vy*left)
 r[0]=round(last[0]+wx*right);r[1]=round(last[1]+wy*right)
 pts[n-1]=q;pts.push(last,r)
 }else if(size<19){
 const stronger=mode==='steady',amount=stronger?.57:.39
 const straight=clamp((bend+.18)/1.04,0,1)
 let weight=amount*Math.max(straight,clamp((1.95-size)/1.65,0,1))
 const tx=(wx*u-vx*v)/(u+v),ty=(wy*u-vy*v)/(u+v)
 weight=Math.min(weight,(stronger?1.1:.58)/(zoom*(Math.hypot(tx,ty)||1)))
 last[0]=round(last[0]+tx*weight);last[1]=round(last[1]+ty*weight)
 }
 }
 }
 pts.push(pressure(p,e,last))
}
// The display uses one continuous path. Cache the stable prefix, rebuilding only
// the last quadratic spans (the smoothing filter can still edit the penultimate point).
function clearPreviewParts(g){
 if(g.frame){cancelAnimationFrame(g.frame);g.frame=0}
 g.prefix16=null
}
function paintLiveInk(g){
 const pts=g.item.p,n=pts.length
 if(n<3){updatePreview(g);return}
 const cache=g.prefix16??={i:1,d:'M '+pts[0][0]+' '+pts[0][1]}
 const quad=i=>' Q '+pts[i][0]+' '+pts[i][1]+' '+mid(pts[i],pts[i+1]).join(' ')
 while(cache.i<n-5)cache.d+=quad(cache.i++)
 let d=cache.d
 for(let i=cache.i;i<n-1;i++)d+=quad(i)
 let tail=pts[n-1]
 g.preview.setAttribute('d',d+' L '+tail[0]+' '+tail[1])
}
function paintFrame19(g){
 if(g.item.t==='pen'&&g.item.p[0].length===2&&!g.snap)paintLiveInk(g)
 else updatePreview(g)
}
function commitPreview19(g){
 if(g.type==='pen'&&g.item.t==='pen'&&!g.snap){
  if(g.item.p.length!==(g.drawn19??1))paintFrame19(g)
 }else updatePreview(g)
}
const miniQueue19=new Map()
let miniJob19=0
function queueMini19(pg,index,obj,node){
 if(!pg.mini||!pg.mini.isConnected)return
 let batch=miniQueue19.get(pg)
 if(!batch||batch.mini!==pg.mini)miniQueue19.set(pg,batch={mini:pg.mini,items:[]})
 batch.items.push({index,obj,node})
 if(!miniJob19)miniJob19=setTimeout(runMini19,125)
}
function runMini19(){
 if(gesture){miniJob19=setTimeout(runMini19,90);return}
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,0))
 idle(()=>{
  miniJob19=0
  if(gesture){miniJob19=setTimeout(runMini19,80);return}
  const until=performance.now()+2
  for(const [pg,{mini,items}] of miniQueue19){
   if(pg.mini===mini&&mini.isConnected){
    const frag=document.createDocumentFragment()
    let at=mini.childElementCount
    while(items.length){
     const {index,obj,node}=items.shift()
     if(index===at&&pg.ink[index]===obj){
      const path=node.cloneNode(false)
      path.classList.remove('pickedInk');path.removeAttribute('transform')
      frag.append(path);at++
     }
     if(performance.now()>=until)break
    }
    if(frag.firstChild)mini.append(frag)
    if(items.length)break
   }
   miniQueue19.delete(pg)
   if(performance.now()>=until)break
  }
  if(miniQueue19.size)miniJob19=setTimeout(runMini19,20)
 },{timeout:240})
}
function queuePreview(g){
 if(!g.item||g.frame)return
 if(g.type!=='pen'&&g.type!=='marker'){updatePreview(g);return}
 g.frame=requestAnimationFrame(()=>{
 g.frame=0
 if(gesture!==g||!g.item)return
 paintFrame19(g)
 g.drawn19=g.item.p.length
 })
}
function updatePreview(g){
 clearPreviewParts(g)
 if(!g.item)return
 let {d,fill}=geometry(g.item),node=g.preview
 const path=d.map(c=>c.join(' ')).join(' ')
 if(node.getAttribute('d')!==path)node.setAttribute('d',path)
 if(node.getAttribute('fill')!==(fill?g.item.c:'none')){node.setAttribute('fill',fill?g.item.c:'none');node.setAttribute('stroke',fill?'none':g.item.c)}
}
stack.addEventListener('pointerrawupdate',e=>{
 let g=gesture
 // Raw input is for ink. Hover is handled once, by the frame's pointermove.
 if(!g||g.type!=='pen'||!ownsPointer(g,e)||!(e.buttons&1)||(e.buttons&34)||g.snap)return
 if(e.timeStamp<g.lastT12)return
 g.raw11=e.timeStamp
 writeEvents11(g,e)
 },{passive:true})
stack.addEventListener('pointermove',e=>{
 let g=gesture
 if(!g){hoverCanvas(e);return}
 if(!ownsPointer(g,e)){bridge28(g,e);return}
 if(zero18(e)){if(g.quick)g.gap28=true;return}
 if(g.quick){
  if(rightHeld27(g,e))eraseSample27(g,e)
  else if(!g.break27&&!e.buttons&&!e.pressure)holdRight28(g)
  return
 }
 if(g.stylus&&!e.buttons&&!e.pressure&&['shape','drag','size9','adjust10','lasso'].includes(g.type))return
 if(g.type==='pen'&&e.buttons===0&&e.pressure===0){
 finishInterrupted(e);return
 }
 if((e.buttons&34)&&g.type!=='erase'&&g.pg&&g.item){
 // Some tablet drivers signal the barrel switch mid-contact, with no second pointerdown.
 if(g.snap?.join)freehand(g)
 stopHold(g);clearPreviewParts(g);g.preview.remove()
 if(!g.dismiss21&&g.item.p.length>1&&dist(g.start,point(e,g))*zoom>3)replace(g.pg,g.pg.ink.concat(g.item))
 g.dismiss21=false
 g.before=g.pg.ink;g.item=null;g.snap=null;g.quick=true;g.type='erase';g.start=point(e,g);g.barrel27=!!(e.buttons&32)
 rememberRight(e);eraseAt(g,g.start);ring(e);return
 }
 if(g.type==='pen'){
 // Chrome also delivers a normal pointermove for the same batch of raw samples.
 if(!g.snap&&g.raw11!=null&&e.timeStamp-g.raw11<5)return
 writeEvents11(g,e);return
 }
 ring(e);let co=['marker','erase','lasso','laser'].includes(g.type)&&e.getCoalescedEvents?.()
 if(co?.length){for(let ev of co)drawMove(ev,g)}else drawMove(e,g)
 if(g.type==='lasso')g.outline.setAttribute('d',loopD(g.trail))
 waitForHold(g,e);queuePreview(g)
})
stack.onpointerleave=e=>{
 if(gesture&&ownsPointer(gesture,e)&&gesture.type==='pen'&&!e.buttons&&!e.pressure)finishInterrupted(e)
 if(!gesture&&(!canvasInput||canvasInput.device===e.pointerType))leaveSurface18()
}
stack.onpointerover=e=>{if(!gesture)hoverCanvas(e)}
function releaseIsHover16(g,e){
 if(!g||!e||g.id!==e.pointerId)return false
 if(zero18(e))return true
 // A tap may have no move at all. Its lift coordinate is not a second point.
 if(g.stylus&&g.type==='pen'&&!g.snap)return true
 if(e.type==='pointerup'&&confirmed28(g,e)&&!g.break27)return false
 if(g.quick&&(g.stylus||g.break27))return true
 if(g.stylus&&g.moved22&&['drag','adjust10','size9'].includes(g.type))return true
 if(!['pen','marker','shape'].includes(g.type))return false
 if(g.stylus&&g.received16)return true
 if(g.type==='pen'&&g.received16&&g.lastX12===e.clientX&&g.lastY12===e.clientY)return true
 return false
}
function endGesture(e,cancel=false){
 let g=gesture;if(!g||e&&!ownsPointer(g,e))return
 claimCanvas(deviceOf(g))
 disarm28(g)
 if(!cancel&&e&&!zero18(e)&&!releaseIsHover16(g,e)&&g.type!=='hand'&&!(e.pointerType==='pen'&&e.clientX===0&&e.clientY===0)&&!releaseJump11(g,e))drawMove(e,g)
 if(!cancel&&g.item&&g.type==='pen'&&!g.snap&&!g.ignoreHold&&!g.alt22&&e?.type==='pointerup'&&!e.altKey){
  const pts=g.item.p
  if(pts.length<=12&&pts.every(q=>dist(q,g.start)*zoom<3)){
   const existing=nearestInk(g.pg,g.start,(g.stylus?5:3.5)/zoom,false,true)
   if(existing&&(isLine10(existing.t)||vertices15(existing)||existing.t==='ellipse')){
    g.pick22=existing;g.preview.remove();g.item=null
   }
  }else if(!g.dismiss21&&!line22(g))quickPolygon22(g)
 }
 if(g.dismiss21&&g.item){g.preview.remove();g.item=null}
 if(!cancel&&e?.type==='pointerup'&&g.type==='pen'&&g.item?.t==='line'&&g.snap?.traceCount&&!g.snap.forced&&!e.shiftKey&&!e.altKey){
  const candidate={item:g.snap.original,pg:g.pg,alt22:g.alt22}
  if(quickPolygon22(candidate)){g.item=candidate.item;g.snap=candidate.snap}
 }
 if(g.quick&&e&&!zero18(e))rememberRight(e)
 if(!cancel&&(g.type==='drag'||g.type==='adjust10'||g.type==='size9'||g.type==='shape'||g.snap))editTime27=performance.now()
 if(g.item&&!cancel){
 let last=releaseIsHover16(g,e)?previousHover:e||previousHover
 if(last)lastWrite={at:performance.now(),x:last.clientX,y:last.clientY,stylus:last.pointerType==='pen'}
 }
 let {pg,type:t}=g
 if(g.item&&!cancel&&(t==='pen'||t==='marker'))commitPreview19(g)
 if(t!=='pen'||g.holdTimer||g.snap)stopHold(g)
 clearPreviewParts(g);gesture=null
 if(g.restoreTool23)restoreLine27(g.restoreTool23)
 if(t==='pen'){
 if(cancel)g.preview.remove()
 else if(g.item&&g.preview.parentNode!==pg.layer)pg.layer.append(g.preview)
 }
 if(!g.mouseFallback&&stack.hasPointerCapture(g.id))try{stack.releasePointerCapture(g.id)}catch{}
 if((e?.pointerType==='touch'||cancel)&&!keepTip18())hideCursor()
 if(t==='hand')return
 if(g.stylus)lastStylus=performance.now()
 if(g.pick22){select(pg,[g.pick22],null,true);return}
 if(t==='laser'){endLaser(g,cancel);return}
 if(t==='lasso'){finishLasso(g,cancel,!e);return}
 if(t==='adjust10'){gripEnd10(g,cancel);return}
 if(t==='size9'){resizeEnd9(g,cancel);return}
 if(t==='drag'){finishMove(g,cancel);return}
 if(cancel){pg.ink=g.before;deselect();refresh(pg);return}
 if(t==='erase'){
 if(pg.ink!==g.before)replace(pg,pg.ink,g.before)
 else if(e&&g.quick&&!g.barrel27&&!g.break27&&!g.sweeping&&e.button!==5&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)paperMenu17(pg,e)
 }
 else if(g.item){
 let o=g.item
 if((t==='mask'||t==='shape')&&dist(o.p[0],o.p[1])<1/zoom){g.preview.remove();return}
 if(t!=='pen'&&t!=='marker')updatePreview(g)
 let old=pg.ink,base=commitSides20(g,old)
 pg.ink=base.concat(o);if(!old.length)pg.tb.classList.add('marked')
 if(t==='pen'&&(o.t==='pen'||o.t==='line'))freshInk20.set(o,performance.now())
 if(t==='pen'&&g.snap?.original?.t==='pen'){
  const sides=old.slice(base.length).flatMap(x=>original23.get(x)||[x])
  original23.set(o,sides.concat(g.snap.original))
 }
 if(markedOnly&&old.length===0)filterThumbs(true);if(t==='pen'||t==='marker'||t==='shape')queueMini19(pg,base.length,o,g.preview)
 else if(pg.mini){miniQueue19.delete(pg);paint(pg,true)}
 record({pg,before:old,after:pg.ink,append29:base===old})
 // Only finished geometry enters direct editing. Freehand writing, laser and
 // highlighter strokes never allocate handles or open the floating actions.
 if(!g.afterTool&&(t==='shape'||(t==='pen'&&g.snap))&&
    (isLine10(o.t)||['rect','ellipse','triangle','poly'].includes(o.t))){
  select(pg,[o],null,true)
  return
 }
 }
 if(g.afterTool)setTool(g.afterTool)
 if(t!=='pen')positionChoice();if(!pg.visible&&editing?.pg!==pg)discardPage(pg)
}
stack.onpointerup=e=>{
 const g=gesture
 if(!g||!ownsPointer(g,e))return
 const freeze=g?.type==='pen'&&(g.received16||g.stylus||g.touch11)
 endGesture(e)
 if(gesture)return
 if(freeze&&!selection?.fresh21&&tool==='pen'&&tip18?.page===g.pg.el&&!$('ring').hidden&&!space)return
 if((freeze||zero18(e)||e.pointerType==='touch')&&keepTip18())return
 if(e.pointerType==='touch'){hideCursor();return}
 const target=document.elementFromPoint(e.clientX,e.clientY)
 if(target?.closest('.paper'))ring({clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType,target})
 else leaveSurface18()
};stack.onpointercancel=finishInterrupted;stack.onlostpointercapture=finishInterrupted
window.onblur=()=>{if(gesture)finishInterrupted(null);releaseLine23(true);releaseErase();space=false;view.classList.remove('move');leaveSurface18()}
window.addEventListener('keydown',e=>{
 if(e.key==='Alt'&&gesture&&!e.repeat)modifier22(gesture,e)
 if(e.isComposing||dialog.open||!D||busy||e.altKey||e.defaultPrevented)return
 if(e.key==='Escape'&&!pop.hidden&&pop.contains(e.target)){e.preventDefault();closeMenu();return}
 if(e.target.matches('input,textarea,select,[contenteditable]')){
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(!e.repeat)saveFile(e.shiftKey?'as':'normal')}
 return
 }
 let k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey,handled=true
 if(!mod&&e.shiftKey&&k==='enter'&&!gesture&&(selection||crop10)){
  const b=$('choice').querySelector('.lessonBtn29')
  if(b&&!$('choice').hidden){e.preventDefault();if(!e.repeat)b.click();return}
 }
 if(!mod&&!e.shiftKey&&k==='f2'&&!gesture){e.preventDefault();if(!e.repeat)action(renameActive14)();return}
 if(gesture){
 if(k==='shift')modifier22(gesture,e)
 if(k==='shift'&&!e.repeat&&gesture.type==='pen')waitForHold(gesture,e)
 if(gesture.type==='pen'&&gesture.item&&!gesture.snap&&!e.repeat&&keymap.shape&&shortcutCode(e)===keymap.shape){
  if(line22(gesture,true))e.preventDefault()
  return
 }
 if(k==='escape'){if(gesture.snap)freehand(gesture);else endGesture(null,true);e.preventDefault()}return}
 if(mod){
 if(e.shiftKey&&!['s','z','+','='].includes(k))return
 if(k==='z')undo(e.shiftKey)
 else if(k==='y'&&e.ctrlKey&&!e.metaKey)undo(true)
 else if(k==='o')pick()
 else if(k==='s'){if(!e.repeat)saveFile(e.shiftKey?'as':'normal')}
 else if(k==='a'){setTool('select');let pg=pages[current];select(pg,pg.ink.filter(o=>!pinned24(o)))}
 else if(k==='c'&&crop10&&crop10.pg.src!=null)action(runCrop10)(crop10,'copy')
 else if(k==='c'&&selection){copyItems(selection.list);copyStamp9=performance.now();handled=false;say('已复制所选批注，按 ⌘V 粘贴')}
 else if(k==='x'&&selection){copyItems(selection.list);copyStamp9=performance.now();handled=false;deleteSelection()}
 else if(k==='v'){if(lastPage19&&pageClip19)pastePage19();else{requestPaste9();handled=false}}
 else if(k==='0')changeZoom('auto')
 else if(k==='='||k==='+')changeZoom(zoom*1.18)
 else if(k==='-')changeZoom(zoom/1.18)
 else handled=false
 }else if(k==='escape'){
 if(!pop.hidden)closeMenu();else if(selection||crop10)deselect();else setTool('pen')
 }else if(k===' '){
 if(selection||crop10){closeMenu();deselect();space=false;view.classList.remove('move')}
 else if(!e.repeat){space=true;view.classList.add('move');hideCursor()}
 }
 else if(k==='delete'||k==='backspace'){if(!e.repeat)deleteInk()}
 else if(selection&&['arrowleft','arrowright','arrowup','arrowdown'].includes(k))nudge10(k,e.shiftKey?10:1)
 else if(k==='pageup'||k==='arrowleft')jump(current-1)
 else if(k==='pagedown'||k==='arrowright')jump(current+1)
 else if(k==='arrowup'||k==='arrowdown')view.scrollTop+=k==='arrowup'?-80:80
 else if(k==='home')jump(0)
 else if(k==='end')jump(pages.length-1)
 else if(k==='?')help()
 else if(k==='='||k==='+')changeZoom(zoom*1.18)
 else if(k==='-')changeZoom(zoom/1.18)
 else handled=fireShortcut(e)
 if(handled)e.preventDefault()
})
window.addEventListener('keyup',e=>{if(ruler23?.code===(e.code||e.key.toLowerCase()))releaseLine23();if(eraseHotkey?.code===(e.code||e.key.toLowerCase()))releaseErase();if(e.key===' '){space=false;view.classList.remove('move');hoverAgain()}})
window.addEventListener('beforeunload',e=>{if(D?.dirty||saving||writingJob||editing||gesture||renaming14){e.preventDefault();e.returnValue=''}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&D){if(gesture)finishInterrupted(null);finishText();if(D.dirty){persist();if(D.plan)flushAuto()}}})
const isLine10=t=>['line','dash','arrow'].includes(t)
const lineOf10=s=>s?.list.length===1&&isLine10(s.list[0].t)&&s.list[0].p.length===2?s.list[0]:null
const tintable10=o=>o.t!=='mask'&&o.t!=='image'
function commit10(s,list,loop=s.loop){
 if(selection!==s||gesture||busy)return
 const pg=s.pg
 deselect()
 if(list.length!==1||s.list.length!==1||!patchShape22(s,list[0])){
  const m=new Map(s.list.map((o,i)=>[o,list[i]]))
  replace(pg,pg.ink.map(o=>m.get(o)||o))
 }
 select(pg,list,loop,s.fresh21);selection.placed=s.placed
}
function tint10(c){
 let s=selection
 if(!s||!/^#[0-9a-f]{6}$/i.test(c))return
 closeMenu()
 if(s.list.some(o=>tintable10(o)&&o.c!==c))commit10(s,s.list.map(o=>tintable10(o)?{...o,c}:o))
}
function colorMenu10(anchor){
 const s=selection,group=el('div','swatches10'),cur=s.list.find(tintable10).c
 for(let [i,c] of [...new Set([...colors,...colorSet(),cur])].entries()){
 let b=el('button');b.style.background=c;b.setAttribute('aria-label',(['黑','蓝','红','橙','绿','紫'][i]||c)+'色')
 if(c===cur)b.innerHTML=ic('Check')
 b.dataset.tone=c;b.onclick=()=>tint10(c);group.append(b)
 }
 const custom=el('input');custom.type='color';custom.title='自定义颜色';custom.setAttribute('aria-label',custom.title);custom.value=cur
 custom.onchange=()=>{if(s===selection)tint10(custom.value)};group.append(custom)
 menu(anchor,['修改所选颜色',group])
}
function nudge10(k,d){
 const s=selection,{pg,b}=s
 let dx=clamp(k==='arrowleft'?-d:k==='arrowright'?d:0,Math.min(-b.x,0),Math.max(pg.w-b.x-b.w,0))
 let dy=clamp(k==='arrowup'?-d:k==='arrowdown'?d:0,Math.min(-b.y,0),Math.max(pg.h-b.y-b.h,0))
 if(dx||dy)commit10(s,s.list.map(o=>translate(o,dx,dy)),s.loop?.map(([x,y])=>[round(x+dx),round(y+dy)]))
}
async function turn10(s){
 let o=s.list[0],img=new Image();img.src=o.data
 await img.decode()
 if(selection!==s)return
 let c=el('canvas');c.width=img.naturalHeight;c.height=img.naturalWidth
 let ctx=c.getContext('2d');ctx.translate(0,c.height);ctx.rotate(-Math.PI/2);ctx.drawImage(img,0,0)
 let data=c.toDataURL('image/png')
 if(data.length>16000000&&o.data.startsWith('data:image/jpeg'))data=c.toDataURL('image/jpeg',.97)
 c.width=c.height=0
 const {pg,b}=s,k=Math.min(1,pg.w/b.h,pg.h/b.w),w=b.h*k,h=b.w*k
 let x=clamp(b.x+(b.w-w)*.5,0,pg.w-w),y=clamp(b.y+(b.h-h)*.5,0,pg.h-h)
 let next={...o,data,p:[[x,y],[x+w,y+h]]}
 if(!validMedia9(next)){say('图片过大，请缩小原图后再旋转');return}
 commit10(s,[next],null)
}
function handles10(s){
 let line=lineOf10(s);if(line)return line.p
 const v=vertices15(s.list[0]);if(v)return v
 let a=corners9(s.b)
 return a.concat(a.map((p,i)=>mid(p,a[(i+1)%4])))
}
function gripStart10(g,k){
 g.type='adjust10';g.s=selection;g.handle=k;g.obj=selection.list[0];g.next=null
 if(k>=20){g.vertices15=vertices15(g.obj)}
 gesture=g;$('choice').hidden=true;capturePointer(g)
}
function gripMove10(g,p,e){
 const {s,obj:o,handle:k,pg}=g
 g.last22=p
 if(!g.next&&dist(p,g.start)*zoom<((k===8||k===9) ? .35 : g.stylus ? 1.65 : 1))return
 if(k>=20)return dragVertex15(g,p,e)
 let next
 if(k>=10){
 const v=corners9(box(o.p[0],o.p[1])),index=k-10,anchor=v[(index+2)%4]
 let moved=v[index].map((x,i)=>clamp(x+p[i]-g.start[i],0,i?pg.h:pg.w))
 if(e.shiftKey)moved=scalePoints15(pg,v,index,moved)[index]
 if(moved.some((x,i)=>Math.abs(x-anchor[i])*zoom<4))return
 next={...o,p:[anchor,moved]}
 }else if(k>=8){
 const a=o.p[9-k],raw=offset22(o.p[k-8],g.start,p),b=magnet10(g,raw,e,a)
 angle22(a,b)
 if(dist(a,b)*zoom<Math.min(6,dist(...o.p)*zoom))return
 next={...o,p:k===8?[b,a]:[a,b]}
 }else{
 let i=k%2?0:1,b=box(o.p[0],o.p[1]),dim=i?b.h:b.w,near=k===4||k===7
 if(dim<.01)return
 let anchor=(i?b.y:b.x)+(near?dim:0)
 let size=clamp(dim+(near?-1:1)*(p[i]-g.start[i]),Math.min(dim,14/zoom),Math.max(dim,near?anchor:(i?pg.h:pg.w)-anchor))
 const opposite=mid(o.p[0],o.p[1]);opposite[i]=anchor
 if(e.shiftKey&&o.t==='ellipse')next={...o,p:scaleFrom22(pg,o.p,opposite,size/dim)}
 else next={...o,p:o.p.map(q=>{let v=q.slice();v[i]=round(anchor+(q[i]-anchor)*size/dim);return v})}
 }
 g.next=next
 const node=s.nodes[0]
 let b=bounds(next)
 if(media9(o)){
 for(let [attr,value] of Object.entries({x:b.x,y:b.y,width:b.w,height:b.h}))node.setAttribute(attr,value)
 }else node.setAttribute('d',geometry(next).d.map(row=>row.join(' ')).join(' '))
 if(k===8||k===9){
 const dots=s.path.querySelectorAll('.end10')
 next.p.forEach(([x,y],i)=>{dots[i].setAttribute('cx',x);dots[i].setAttribute('cy',y)})
 s.path.querySelector('.aura')?.setAttribute('d',node.getAttribute('d'))
 s.path.querySelector('.boundary')?.remove()
 }else{
 let old=s.b
 if(s.loop)g.loop10=s.loop.map(([x,y])=>[b.x+(x-old.x)*b.w/old.w,b.y+(y-old.y)*b.h/old.h])
 let frame=s.path.querySelector('.frame9')
 if(frame)for(let [attr,value] of Object.entries({x:b.x,y:b.y,width:b.w,height:b.h}))frame.setAttribute(attr,value)
 const dots=s.path.querySelectorAll('.knob9')
 handles10({...s,b}).forEach(([x,y],i)=>{dots[i].setAttribute('cx',x);dots[i].setAttribute('cy',y)})
 if(g.loop10)s.path.querySelector('.boundary')?.setAttribute('d',loopD(g.loop10)+' Z')
 if(!media9(o))s.path.querySelector('.aura')?.setAttribute('d',node.getAttribute('d'))
 }
}
function gripEnd10(g,cancel){
 if(g.next&&!cancel){commit10(g.s,[g.next],g.loop10||null);return}
 if(g.next)refresh(g.pg)
 positionChoice()
}
function moveSnap10(g,dx,dy,e){
 $('magnet10').hidden=true
 if(!pref.snap10||e.altKey||Math.hypot(dx,dy)*zoom<5)return [dx,dy]
 let line=lineOf10(g.s),{vertices}=g.targets10??=targets10(g.pg,line)
 let near=(g.stylus?12:8)/zoom,match
 for(let p of line.p)for(let v of vertices){
 let x=v[0]-p[0],y=v[1]-p[1],d=Math.hypot(x-dx,y-dy)
 if(d<near&&Math.hypot(x,y)*zoom>2){
 let b=g.s.b
 if(b.x+x<0||b.y+y<0||b.x+x+b.w>g.pg.w||b.y+y+b.h>g.pg.h)continue
 match=[x,y,v];near=d
 }
 }
 if(match){markSnap10(g,match[2]);return match.slice(0,2)}
 return [dx,dy]
}
// Screen-space tolerances keep the construction aids consistent across zoom levels.
// Project the fixed endpoint onto actual segments, never onto their extensions.
function guide23(g,p,base,edges){
 let reach=(g.stylus?10:7)/zoom,nearest=null,label=''
 const pin=(q,name)=>{
  if(base&&dist(q,base)*zoom<8)return
  const d=dist(p,q)
  if(d<reach){reach=d;nearest=q;label=name}
 }
 for(const [a,b] of edges){
  const u=b[0]-a[0],v=b[1]-a[1],den=u*u+v*v
  if(den*zoom*zoom<34*34)continue
  if(p[0]<Math.min(a[0],b[0])-reach||p[0]>Math.max(a[0],b[0])+reach||
     p[1]<Math.min(a[1],b[1])-reach||p[1]>Math.max(a[1],b[1])+reach)continue
  const midpoint=mid(a,b)
  let foot
  if(base){
   const k=((base[0]-a[0])*u+(base[1]-a[1])*v)/den
   if(k>0&&k<1)foot=xy([a[0]+k*u,a[1]+k*v])
  }
  if(foot&&dist(midpoint,foot)<.012)pin(midpoint,'中点 · 垂足')
  else{pin(midpoint,'中点');if(foot)pin(foot,'垂足')}
 }
 if(nearest){markSnap10(g,nearest,label);return nearest}
}
function markSnap10(g,best,label=''){
 let ring=$('magnet10'),r=g.pageRect||g.pg.el.getBoundingClientRect()
 if(label){ring.dataset.guide23=label;ring.classList.toggle('flip23',r.left+best[0]*r.width/g.pg.w>innerWidth-102)}
 else delete ring.dataset.guide23
 ring.style.left=r.left+best[0]*r.width/g.pg.w+'px';ring.style.top=r.top+best[1]*r.height/g.pg.h+'px';ring.hidden=false
}
// Candidate geometry is calculated once per drag. Prefer vertices to projections onto a side.
function targets10(pg,skip){
 const vertices=[],edges=[]
 for(let o of pg.ink){
 if(o===skip)continue
 let pts=o.p
 if(o.t==='axis'){
 let {x,y,w,h}=bounds(o),one=o.kind==='positive',single=o.kind==='line'
 let X=x+(one?26/252:.5)*w,Y=y+(one?186/212:single?21/48:.5)*h
 vertices.push([X,Y]);edges.push([[x,Y],[x+w,Y]])
 if(!single)edges.push([[X,y],[X,y+h]])
 continue
 }
 if(o.t==='ellipse'){
 const b=box(pts[0],pts[1]),a=corners9(b)
 vertices.push(...a.map((q,i)=>mid(q,a[(i+1)%4])),mid(a[0],a[2]));continue
 }
 if(o.t==='rect'){pts=corners9(box(pts[0],pts[1]));pts.push(pts[0])}
 else if(!isLine10(o.t)&&!['poly','polyline','triangle'].includes(o.t))continue
 vertices.push(...pts)
 for(let i=1;i<pts.length;i++)edges.push([pts[i-1],pts[i]])
 }
 return {vertices,edges}
}
function magnet10(g,p,e,base){
 let ring=$('magnet10');ring.hidden=true
 let q=base&&e.shiftKey?snappedEnd(base,p,true):p
 const limit=a=>[round(clamp(a[0],0,g.pg.w)),round(clamp(a[1],0,g.pg.h))]
 if(base&&e.shiftKey)return angleLimit22(g.pg,base,q)
 if(!pref.snap10||e.altKey)return limit(q)
 let {vertices,edges}=g.targets10??=targets10(g.pg,g.obj),n=(g.stylus?15:11)/zoom,best=null
 const i=g.handle,origin=g.type==='adjust10'?(i===8||i===9?g.obj.p[i-8]:i>=20?g.vertices15[i-20]:null):null
 const leaving=origin&&dist(origin,p)<n*1.25
 function consider(v){
 if(leaving&&dist(origin,v)<(g.stylus?15:11)/zoom)return
 if(base&&dist(base,v)*zoom<3)return
 let d=dist(v,p);if(d<n){n=d;best=v}
 }
 for(let v of vertices)consider(v)
 if(!best&&!leaving&&((g.type==='shape'&&isLine10(pref.form))||base&&g.item?.t==='line'||g.type==='adjust10'&&isLine10(g.obj.t))){
  const found=guide23(g,p,base,edges)
  if(found)return limit(found)
 }
 if(!best){
 n=(g.stylus?8:5)/zoom
 for(let [[x,y],[u,v]] of edges){
 if(leaving&&segDist(origin,[x,y],[u,v])*zoom<(g.stylus?8:5))continue
 let a=u-x,b=v-y,t=((p[0]-x)*a+(p[1]-y)*b)/(a*a+b*b)
 if(t>0&&t<1)consider([x+a*t,y+b*t])
 }
 }
 if(!best)return limit(q)
 markSnap10(g,best)
 return limit(best)
}

let crop10=null
function dropCrop10(){
 if(!crop10)return
 crop10.path.parentNode?.remove();crop10=null;$('choice').current=null;$('choice').hidden=true
}
// A teaching page is an ordinary, undoable PDF sheet. Only stable ids, not
// filenames, device paths or mutable page numbers, are saved in the link.
function readLesson29(text){
 try{
  if(!text||text.length>512)return
  const a=JSON.parse(text),ok=x=>typeof x==='string'&&/^[\da-f-]{36}$/.test(x)
  if(ok(a?.id))return {id:a.id}
  if(ok(a?.from)&&Array.isArray(a.r)&&a.r.length===4&&a.r.every(x=>Number.isFinite(x)&&x>=0&&x<1e6)&&a.r[2]&&a.r[3])return {from:a.from,r:a.r}
 }catch{}
}
const places29=new WeakMap(),lastSheet29=new WeakMap()
function related29(pg){
 const id=pg?.lesson29?.id
 return id?pages.filter(p=>p.lesson29?.from===id):[]
}
function source29(pg){
 const id=pg?.lesson29?.from
 if(!id)return
 const a=pages.filter(p=>p.lesson29?.id===id)
 if(a.length===1)return a[0]
}
function nav29(pg){
 const btn=$('lessonNav29')
 const source=source29(pg),list=related29(pg)
 btn.hidden=!source&&!list.length
 if(btn.hidden){if(pop.anchor===btn)closeMenu();return}
 const label=source?'回原题':list.length>1?'讲解 · '+list.length:'看讲解'
 const guide=source?'返回第 '+(source.idx+1)+' 页的题目':list.length>1?'选择要继续的讲解页':'继续上次讲解'
 tip(btn,label+'　'+guide)
 btn.innerHTML=ic(source?'ArrowLeft':'FilePenLine')+'<span>'+label+'</span>'
}
function remember29(pg){
 const spot=capture25()
 if(spot?.index===pg.idx&&pages.includes(pg))places29.set(pg,spot)
}
function travel29(to,from,back=false){
 if(!to||!pages.includes(to)||!back&&!pages.includes(from)||gesture||busy)return
 finishText();closeMenu();deselect()
 remember29(from)
 if(back)lastSheet29.set(to,from)
 else lastSheet29.set(from,to)
 const stored=places29.get(to)
 const b=from.lesson29?.r
 const desired=stored?.mode??'auto'
 updatePage(to.idx,true)
 mode=desired;zoom=resolveZoom(mode);layout()
 jump(to.idx)
 view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
 if(stored)resumePlace25({...stored,time:Date.now(),index:to.idx,start:stored.start&&to.idx===0,end:stored.end&&to.idx===pages.length-1})
 else if(back&&b){
  const top=to.el.offsetTop+b[1]*zoom
  view.scrollTop=Math.max(to.el.offsetTop-90,top-Math.max(128,view.clientHeight*.27))
  view.scrollLeft=to.el.offsetLeft+(b[0]+b[2]/2)*zoom-view.clientWidth/2
 }
 for(const pg of pages)if(pg.visible)render(pg)
 if(!back)setTool('pen')
 queuePlace25()
}
bind('lessonNav29',btn=>{
 const pg=pages[current],source=source29(pg),list=related29(pg)
 if(source)return travel29(source,pg,true)
 if(list.length===1)return travel29(list[0],pg)
 if(list.length<2)return
 const panel=el('div','lastLessons29')
 for(const to of list){
  const b=el('button'),text=el('span')
  const img=to.ink.find(o=>o.t==='image')
  if(img){const preview=el('img');preview.src=img.data;preview.alt='';b.append(preview)}
  text.textContent='第 '+(to.idx+1)+' 页'
  b.append(text);if(to===lastSheet29.get(pg)){text.textContent+=' · 上次';b.classList.add('active')}
  b.onclick=()=>travel29(to,pg);panel.append(b)
 }
 menu(btn,['本页讲解',panel])
},true)
function lessonBox29(s){
 if(!s||s.pg.src==null||s.pg.lesson29?.from||!s.crop&&!s.loop)return
 const b=s.crop?s.extent:span(s.loop),{w,h}=s.pg,x=clamp(b.x,0,w),y=clamp(b.y,0,h)
 const W=Math.min(w,b.x+b.w)-x,H=Math.min(h,b.y+b.h)-y
 if(W>5&&H>4)return {x,y,w:W,h:H}
}
function sameLesson29(pg,b){
 let best=null,score=.72
 for(const p of related29(pg)){
  const [x,y,w,h]=p.lesson29.r
  const common=Math.max(0,Math.min(b.x+b.w,x+w)-Math.max(b.x,x))*Math.max(0,Math.min(b.y+b.h,y+h)-Math.max(b.y,y))
  const ratio=common/(b.w*b.h+w*h-common)
  if(ratio>score){score=ratio;best=p}
 }
 return best
}
function offerLesson29(s,c){
 const b=lessonBox29(s)
 if(!b)return
 const match=sameLesson29(s.pg,b),btn=el('button','sm lessonBtn29')
 const name=match?'继续讲解':'另页讲解'
 btn.innerHTML=ic(match?'FilePenLine':'FilePlus2')+'<span>'+name+'</span>'
 tip(btn,name+'　'+(match?'打开已有讲解页':'在原题后加入一页，固定圈内原题，不复制手写批注')+' · Shift + Enter')
 btn.onclick=action(()=>teach29(s,b,match,btn))
 c.append(btn)
}
async function teach29(s,b,match,btn){
 if(!D||busy||gesture||s.pending||s!==(selection||crop10))return
 const pg=s.pg,doc=D
 if(match&&pages.includes(match))return travel29(match,pg)
 s.pending=true;btn.disabled=true;btn.querySelector('span').textContent='取题中…'
 try{
  const {o}=await (s.crop?(s.job??=renderCrop10(s)):renderCrop10({pg,extent:b,doc}))
  if(s!==(selection||crop10)||D!==doc||busy||gesture||!pages.includes(pg)||dialog.open)return
  // Give even a wide scan a portrait writing area. Keep the printed aspect ratio.
  const blank=sheet(),edge=26
  blank.paper14='#ffffff';blank.rule17='plain'
  const k=Math.min((blank.w-edge*2)/b.w,blank.h*.43/b.h,2.45)
  const w=round(k*b.w),h=round(k*b.h)
  if(w<2||h<2)throw Error('size')
  const x=round((blank.w-w)/2)
  const image={...o,p:[[x,edge],[round(x+w),round(edge+h)]],pinned24:true,label:'原题'}
  if(!validMedia9(image))throw Error('size')
  blank.ink=[image]
  const id=pg.lesson29?.id||crypto.randomUUID()
  blank.lesson29={from:id,r:[b.x,b.y,b.w,b.h]}
  const i=pg.idx+1+related29(pg).filter((p,n)=>p.idx===pg.idx+1+n).length
  finishText();remember29(pg)
  if(markedOnly)filterThumbs(false)
  pg.lesson29={id};lastSheet29.set(pg,blank)
  pages.splice(i,0,blank)
  mode='auto';updateSheetList(i,blank)
  view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
  setTool('pen');record({insert:blank,index:i,origin29:pg})
  say('题目已固定，直接在下方写解答。可撤销',1850)
 }catch{if(D===doc){s.job=null;say('没能截取这道题，请缩小范围再试。')}}
 finally{s.pending=false;btn.disabled=false;btn.querySelector('span').textContent='另页讲解'}
}
// All measurements use unzoomed, rotation-corrected page coordinates.
// Keep construction results as ordinary editable vectors for old PDF copies.
function buildLines29(pg,o,k,at=0){
 const tri=vertices15(o),v=tri||o.p,arr=[]
 if((tri&&tri.length!==3)||(!tri&&v.length!==2))return []
 const A=v[at],B=v[(at+1)%v.length],C=v[(at+2)%v.length]
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 const unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)]
 const off=(a,u,d)=>[a[0]+d*u[0],a[1]+d*u[1]]
 const w=round(clamp(o.w*.86,.45,1.6)),c=o.c.toLowerCase()==='#255fce'?'#d73949':'#255fce'
 const place=(t,p,thin=false)=>arr.push({t,p:p.map(xy),w:thin?round(w*.86):w,c})
 function square(m,u,v,d){
  if(d<1.5)return
  const n=off(m,u,d)
  place('polyline',[n,off(n,v,d),off(m,v,d)],true)
 }
 const a=dist(B,C),b=dist(C,A),d=dist(A,B)
 if(tri){
  if(Math.min(a,b,d)<3)return []
  const u=unit(B,C)
  const t=((A[0]-B[0])*u[0]+(A[1]-B[1])*u[1])/a,F=mix(B,C,t)
  const h=dist(A,F)
  if(h<2||a*h/Math.max(a,b,d)<1.5)return []
  if(k==='mid')place('line',[mix(A,B,.5),mix(A,C,.5)])
  else if(k==='median')place('line',[A,mix(B,C,.5)])
  else if(k==='bisect')place('line',[A,mix(B,C,d/(b+d))])
  else if(k==='alt'){
   if(Math.min(F[0],F[1],pg.w-F[0],pg.h-F[1])<0)return []
   if(Math.min(dist(F,B),dist(F,C))>.08)place('line',[A,F])
   if((t<0||t>1)&&Math.min(dist(F,B),dist(F,C))>.08)place('dash',[t<0?B:C,F],true)
   const end=t<.5?C:B
   square(F,unit(F,end),unit(F,A),Math.min(9,h*.22,dist(F,end)*.21))
  }else return []
 }else{
  if(d<6)return []
  const m=mix(A,B,.5),u=unit(A,B),normal=[-u[1],u[0]]
  let half=k==='mark'?Math.min(4.5,d*.12):Math.min(d*.45,150)
  const reach=v=>Math.min(half,...v.map((e,i)=>Math.abs(e)<1e-9?Infinity:(e>0?((i?pg.h:pg.w)-m[i]):(-m[i]))/e))
  let l=reach(normal),r=reach(normal.map(x=>-x))
  if(Math.min(l,r)>2)l=r=Math.min(l,r)
  if(Math.max(l,r)<1)return []
  place('line',[off(m,normal,-r),off(m,normal,l)])
  if(k==='perp')square(m,u,l>r?normal:normal.map(x=>-x),Math.min(9,d*.1,Math.max(l,r)*.33))
 }
 return arr.filter(q=>q.p.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=pg.w+.005&&y<=pg.h+.005))
}
function applyLines29(s,k,at){
 if(selection!==s||gesture||busy)return
 const pg=s.pg,old=s.list[0],before=pg.ink
 const items=buildLines29(pg,old,k,at)
 if(!items.length){say('空间不足，请把图形移到纸内，或换一个顶点');return}
 const fresh=items.filter(q=>!before.some(a=>a.t===q.t&&a.p.length===q.p.length&&
  (q.p.every((p,i)=>dist(p,a.p[i])<.04)||q.p.every((p,i)=>dist(p,a.p.at(-1-i))<.04))))
 if(!fresh.length){say('这里已有相同的辅助线',1400);return}
 deselect();replace(pg,before.concat(fresh))
 const returnToPen=tool==='pen'&&fresh.length>1
 if(fresh.length>1&&tool!=='select')setTool('select')
 select(pg,fresh,null,(tool==='pen'||tool==='shape')&&fresh.length===1&&isLine10(fresh[0].t))
 if(returnToPen)selection.placed=true
}
function constructMenu29(s,btn){
 const pg=s.pg,o=s.list[0],v=vertices15(o)
 const wrap=el('div','compass29'),head=el('div','compassHead29'),label=el('strong')
 label.textContent=v?'选择顶点':'线段作图';head.append(label);wrap.append(head)
 let at=v?v.reduce((n,p,i)=>p[1]<v[n][1]?i:n,0):0
 const choices=v?[['alt','高'],['median','中线'],['bisect','角平分线'],['mid','中位线']]:[['perp','垂直平分线'],['mark','标记中点']]
 const preview=svg('svg',{viewBox:'0 0 236 118','aria-hidden':true}),buttons=el('div','constructKeys29')
 let focus=choices[0][0]
 const pts=v||o.p,order=v?[at,(at+1)%3,(at+2)%3]:[]
 if(v&&v[order[1]][0]>v[order[2]][0])[order[1],order[2]]=[order[2],order[1]]
 const name=i=>'ABC'[order.indexOf(i)]
 function picture(){
  let aux=buildLines29(pg,o,focus,at)
  const b=span([...pts,...aux.flatMap(o=>o.p)])
  const scale=Math.min(174/Math.max(b.w,1),76/Math.max(b.h,1))
  const pt=p=>[118+(p[0]-b.x-b.w/2)*scale,59+(p[1]-b.y-b.h/2)*scale]
  preview.replaceChildren()
  const path=(p,col,dashed)=>preview.append(svg('polyline',{points:p.map(x=>pt(x).join(',')).join(' '),stroke:col,'stroke-width':1.8,fill:'none','stroke-linejoin':'round','stroke-linecap':'round','stroke-dasharray':dashed?'4 3':'none'}))
  path(o.p,'#394b62',false)
  for(let line of aux)path(line.p,line.c,line.t==='dash')
  if(v)for(let i of order){
   const [x,y]=pt(v[i]),node=svg('g',{class:'compassPin29'})
   node.append(svg('circle',{cx:x,cy:y,r:10,fill:i===at?'#2064d2':'#fff',stroke:i===at?'#2064d2':'#a4b4cc'}))
   const tag=svg('text',{x,y:y+4,'text-anchor':'middle','font-weight':600,'font-size':11,fill:i===at?'white':'#334c6f'})
   tag.textContent=name(i);node.append(tag);node.onclick=()=>choose(i);preview.append(node)
  }
 }
 function choose(i){
  at=i
  for(const b of head.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.i===i))
  for(const b of buttons.children)b.disabled=!buildLines29(pg,o,b.dataset.calc,at).length
  picture()
 }
 for(let i of order){
  const b=el('button');b.dataset.i=i;b.textContent=name(i);b.setAttribute('aria-label','选顶点 '+name(i));b.onclick=()=>choose(i);head.append(b)
 }
 for(const [key,title] of choices){
  const b=el('button');b.textContent=title;b.dataset.calc=key
  b.onpointerenter=b.onfocus=()=>{focus=key;picture()}
  b.onclick=()=>{closeMenu();applyLines29(s,key,at)}
  buttons.append(b)
 }
 wrap.append(preview,buttons);choose(at);menu(btn,[wrap])
 // Keep the real diagram and its handles in view where space permits.
 if(!pop.hidden&&pop.anchor===btn){
  const rect=pg.el.getBoundingClientRect(),v=view.getBoundingClientRect(),panel=pop.getBoundingClientRect(),choice=$('choice').getBoundingClientRect()
  const left=rect.left+zoom*s.b.x,right=left+zoom*s.b.w,top=rect.top+zoom*s.b.y,bottom=top+zoom*s.b.h
  const near=clamp(top-12,10,Math.max(10,innerHeight-panel.height-10))
  for(const [x,y] of [[right+27,near],[left-27-panel.width,near],[panel.x,bottom+24],[panel.x,top-panel.height-24]]){
   if(x<v.left+8||x+panel.width>v.right-8||y<8||y+panel.height>innerHeight-8)continue
   if([choice,rack.getBoundingClientRect(),$('dock').getBoundingClientRect()].some(q=>x<q.right+5&&x+panel.width+5>q.left&&y<q.bottom+5&&y+panel.height+5>q.top))continue
   pop.style.left=x+'px';pop.style.top=y+'px';break
  }
 }
}

function cropPath10(b){return 'M'+b.x+' '+b.y+'h'+b.w+'v'+b.h+'h-'+b.w+'Z'}
function offerCrop10(pg,b,loop=null){
 deselect()
 if(pg.src==null&&!copyBuffer?.length)return
 let path=makeOutline(pg);path.setAttribute('d',pg.src==null&&loop?loopD(loop)+' Z':cropPath10(b))
 crop10={pg,extent:b,crop:true,path,doc:D};positionChoice()
}
function cropActions10(c,s){
 offerLesson29(s,c)
 const rows=[]
 if(s.pg.src!=null){
  rows.push(['copy','Copy','复制图片'],['scale','Scale27','缩放副本'])
  if(!copyBuffer?.length)rows.push(['insert','ImagePlus','插入副本'])
 }
 if(copyBuffer?.length)rows.push(['paste','Paste19','粘贴'])
 if(s.pg.src!=null)rows.push(['star','Star','收藏'])
 rows.push(['cancel','X','取消'])
 for(const [k,icon,title] of rows){
  let b=el('button','sm clip10'+(k==='paste'?' paste19':''));b.dataset.op=k;b.innerHTML=ic(icon)+'<span>'+title+'</span>'
  if(k==='scale'){b.dataset.pop='1';b.onclick=()=>scaleMenu27(s,b);c.append(b);continue}
  b.onclick=action(()=>k==='cancel'?deselect():k==='paste'?pasteAtSelection19(s):runCrop10(s,k,b));c.append(b)
 }
}
async function renderCrop10(s){
 const {pg,extent:b,doc}=s,page=await doc.doc.getPage(pg.src)
 const c=el('canvas'),k=Math.min(3,3200/Math.max(b.w,b.h),Math.sqrt(2500000/(b.w*b.h)))
 c.width=Math.max(1,Math.round(k*b.w));c.height=Math.max(1,Math.round(k*b.h))
 let dx=c.width/b.w,dy=c.height/b.h
 try{
 await page.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:page.getViewport({scale:k}),transform:[dx/k,0,0,dy/k,-b.x*dx,-b.y*dy],background:'#fff'}).promise
 const png=await new Promise((resolve,reject)=>c.toBlob(v=>v?resolve(v):reject(Error('png')),'image/png'))
 let o={t:'image',p:[[b.x,b.y],[b.x+b.w,b.y+b.h]],c:'#202a3c',w:1,data:c.toDataURL('image/png'),label:'第 '+(pg.idx+1)+' 页截图'}
 if(!validMedia9(o))throw Error('crop')
 return {png,o}
 }finally{c.width=c.height=0}
}
async function runCrop10(s,op,btn){
 if(s!==crop10||s.pending||s.pg.src==null)return
 const ticket=op==='star'?copyEpoch19:++copyEpoch19
 s.pending=true
 try{
 let job=s.job??=renderCrop10(s),system=null
 if(op==='copy'&&navigator.clipboard?.write&&window.ClipboardItem){
 try{
 const promise=job.then(r=>r.png);promise.catch(()=>{})
 system=navigator.clipboard.write([new ClipboardItem({'image/png':promise})]).then(()=>true,()=>false)
 }catch{}
 }
 const {o}=await job
 if(D!==s.doc||ticket!==copyEpoch19)return
 if(op==='star'){if(s===crop10)await saveFav9([o],btn);return}
 copyItems([o],s);copyStamp9=-1000
 if(op==='insert'&&s===crop10){paste(s.pg);return}
 say('已复制图片，可圈出新位置后点「粘贴」',1800)
 }catch{s.job=null;say('无法截取，请缩小选区后重试')}finally{s.pending=false}
}

let tocShown10=pref.directory10===true
const rail10=document.querySelector('aside')
function railState10(){
 let open=!document.body.classList.contains('noside')
 for(let [id,on] of [['sideBtn',open],['pages10',!tocShown10],['titles10',tocShown10]]){
 let b=$(id);b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
 }
 rail10.classList.toggle('outline10',tocShown10)
 document.body.classList.toggle('outline10',tocShown10)
 $('toc10').hidden=!tocShown10
}
function openRail10(toc,inner=false){
 if(innerWidth<=760&&!document.body.classList.contains('filesClosed12'))toggleFiles12(false)
 let visible=!document.body.classList.contains('noside')
 if(tocShown10===toc&&visible&&!inner){side(false);return}
 tocShown10=pref.directory10=toc;railState10();side(true);renderTitles10()
}
bind('pages10',()=>openRail10(false,true));bind('titles10',()=>openRail10(true,true))
bind('mark10',()=>editTitle10(pages[current]))
async function editTitle10(pg){
 if(!pg||busy||gesture)return
 finishText();const before=pg.title10||''
 let input=el('input','markInput10');input.value=before;input.maxLength=100;input.placeholder='例如　例 3 · 勾股定理';input.setAttribute('aria-label','目录标题')
 let job=modal((before?'编辑':'添加')+'目录 · 第 '+(pg.idx+1)+' 页',input,[...(before?[['移除目录项','remove']]:[]),['取消',false],['保存','save']])
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();dialog.querySelector('.primary').click()}}
 input.focus();input.select()
 let ok=await job;if(!ok||!pages.includes(pg))return
 let after=ok==='remove'?'':input.value.trim()
 if(ok==='save'&&!after){say('目录标题不能为空');return}
 if(before===after)return
 pg.title10=after;record({pg,titleEdit10:true,before,after});renderTitles10()
}
async function readTitles10(doc){
 doc.outline10=[];doc.reading10=true;renderTitles10()
 try{
 const tree=await doc.doc.getOutline()||[]
 async function walk(nodes,level=0){
 if(level>40)return
 for(const node of nodes){
 if(doc!==D||doc.outline10.length>=10000)return
 try{
 let dest=typeof node.dest==='string'?await doc.doc.getDestination(node.dest):node.dest
 if(dest?.[0]!=null){
 let page=Number.isInteger(dest[0])?dest[0]:await doc.doc.getPageIndex(dest[0])
 if(page>=0&&page<doc.doc.numPages)doc.outline10.push({src:page+1,title:(node.title||'第 '+(page+1)+' 页').trim().slice(0,300),level})
 }
 }catch{}
 if(node.items?.length)await walk(node.items,level+1)
 }
 }
 await walk(tree)
 }catch{}finally{if(D===doc){doc.reading10=false;renderTitles10()}}
}
function track10(){
 if(!tocShown10||!pages.length)return
 const pg=pages[current],b=$('mark10')
 b.innerHTML=ic(pg?.title10?'Pencil':'Plus');b.append((pg?.title10?'编辑':'添加')+'第 '+(current+1)+' 页')
 let list=$('titlesList10'),active=null
 for(const row of list.children){
  if(row.dataset.index!=null&&Number(row.dataset.index)<=current)active=row
 }
 let old=list.querySelector('.here10')
 if(old!==active){
 old?.classList.remove('here10');active?.classList.add('here10')
 if(active&&!list.matches(':hover')){if(active.offsetTop<list.scrollTop)list.scrollTop=active.offsetTop;else if(active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=active.offsetTop+active.offsetHeight-list.clientHeight}
 }
}
function renderTitles10(){
 if(!D||!tocShown10)return
 let list=$('titlesList10'),frag=document.createDocumentFragment(),items=new Map()
 for(let o of D.outline10||[]){if(!items.has(o.src))items.set(o.src,[]);items.get(o.src).push(o)}
 function entry(pg,title,depth,mine){
 let row=el('div','entry10'),link=el('button','go10'),label=el('span'),num=el('small')
 row.dataset.index=pg.idx;link.style.paddingLeft=6+Math.min(depth,4)*8+'px';link.title=title
 label.textContent=title;num.textContent=pg.idx+1;link.append(label,num)
 link.onclick=()=>{jump(pg.idx);if(innerWidth<=760)side(false)}
 row.append(link)
 link.oncontextmenu=e=>{e.preventDefault();pageMenu(link,pg.idx)}
 if(mine){
 let edit=el('button','edit10');edit.setAttribute('aria-label','编辑目录项');edit.innerHTML=ic('Pencil');edit.onclick=action(()=>editTitle10(pg));row.append(edit)
 }
 frag.append(row)
 }
 for(let pg of pages){
 for(let item of items.get(pg.src)||[])entry(pg,item.title,item.level,false)
 items.delete(pg.src)
 if(pg.title10)entry(pg,pg.title10,0,true)
 }
 if(!frag.childNodes.length)para(frag,D.reading10?'正在读取目录…':'此 PDF 没有目录。翻到需要标记的页面，点上方按钮添加。','empty10')
 list.replaceChildren(frag);track10()
}
function makePdfIndex10(pdf,snapshot,original){
 let entries=[],seen=new Set(),bySource=new Map()
 for(const o of original){
 if(!bySource.has(o.src))bySource.set(o.src,[])
 bySource.get(o.src).push(o)
 }
 snapshot.forEach((pg,i)=>{
 if(!seen.has(pg.src))for(let o of bySource.get(pg.src)||[])entries.push([i,o.title])
 seen.add(pg.src)
 if(!original.length&&pg.title10)entries.push([i,pg.title10])
 })
 if(!entries.length)return
 const ctx=pdf.context,root=ctx.obj({Type:'Outlines',Count:entries.length}),ref=ctx.register(root)
 // Preserve imported bookmarks inside rebuilt documents, even when they have no editable paper titles.
 if(!original.length)root.set(key('ZhiOutline10'),ctx.obj(1))
 const nodes=entries.map(([i,title])=>ctx.obj({ZhiEntry10:1,Title:PDFHexString.fromText(title),Parent:ref,Dest:ctx.obj([pdf.getPage(i).ref,'Fit'])})),refs=nodes.map(o=>ctx.register(o))
 nodes.forEach((node,i)=>{if(i)node.set(key('Prev'),refs[i-1]);if(refs[i+1])node.set(key('Next'),refs[i+1])})
 root.set(key('First'),refs[0]);root.set(key('Last'),refs.at(-1));pdf.catalog.set(key('Outlines'),ref)
}

function floatPosition10(){
 if(rack.dataset.edge!=='float'||moving)return
 let pos=pref.float10||{x:.05,y:.5},w=rack.offsetWidth,h=rack.offsetHeight
 let x=clamp((innerWidth-w)*pos.x,8,innerWidth-w-8),y=clamp((innerHeight-h)*pos.y,12,innerHeight-h-8)
 let a=$('actions').getBoundingClientRect()
 if(x+w>a.left-8&&y<a.bottom+10)y=a.bottom+11
 Object.assign(rack.style,{left:x+'px',top:y+'px',bottom:'auto',right:'auto',transform:'none'})
}
function toggleStyles12(){
 closeMenu();hideTip();pref.fold=!pref.fold;savePref();syncTray();positionChoice()
}


new ResizeObserver(()=>{floatPosition10();positionChoice()}).observe(rack)
let remainder10=0
view.addEventListener('wheel',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||gesture||!e.cancelable||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return
 let speed=Number(pref.speed10)||1
 if(speed===1||view.scrollHeight<=view.clientHeight)return
 e.preventDefault()
 let unit=e.deltaMode===1?16:e.deltaMode===2?view.clientHeight:1
 if(e.deltaX)view.scrollLeft+=e.deltaX*unit
 let value=view.scrollTop+remainder10+e.deltaY*unit*speed
 view.scrollTop=value
 remainder10=clamp(value-view.scrollTop,-.99,.99)
},{passive:false})
// The directory handle remains the source of truth. No pre-defined directory layout.
let currentDir12=[],expanded12=new Set(),pinned12=new Set(),fileBusy12=false,reading12=false,treeId12=0,ready12=false,activePath12='',showStars12=false
const binName12='.纸上回收站',tree12=$('tree12'),treeCollator12=new Intl.Collator('zh-CN',{numeric:true})
const asPDF12=value=>value.replace(/\.pdf$/i,'')+'.pdf'
const fileLock10=fn=>navigator.locks?navigator.locks.request('paper-pdf-write',fn):fn()
const pageDB12=(key,value)=>writeDB(s=>s('records').put(value,key)).catch(()=>{})
// A short list of references only. Open the current disk file, never a second cached copy.
const historyKey16='recentFiles16'
let historyList16=[],historyView16=false,historyQueue16=Promise.resolve()
async function same16(a,b){
 if(!a||!b)return false
 try{return a===b||await a.isSameEntry(b)}catch{return false}
}
function updateHistory16(change){
 const task=async()=>{
 let before=await readDB('records',historyKey16)
 if(!Array.isArray(before))before=historyList16
 const list=await change(before)
 if(!list)return
 historyList16=list.slice(0,20)
 try{await writeDB(s=>s('records').put(historyList16,historyKey16))}catch{}
 }
 const run=()=>navigator.locks?navigator.locks.request('recentFiles16',task):task()
 return historyQueue16=historyQueue16.then(run).catch(()=>{})
}
function remember16(doc,root,rel){
 if(!doc||doc.demo||doc.deleted12)return
 const h=doc.handle||null,name=doc.name
 const entry={id:doc.id,name,h,placeKey25:doc.placeKey25,rel:rel||null,root:rel?root:null,time:Date.now()}
 return updateHistory16(async rows=>{
 const keep=await Promise.all(rows.map(async old=>{
 if(!old.h)return old.id!==entry.id
 if(!h)return true
 if(rel&&old.rel&&old.rel.join('/')===rel.join('/')&&await same16(root,old.root))return false
 return !(await same16(h,old.h))
 }))
 return [entry,...rows.filter((_,i)=>keep[i])]
 })
}
function forget16(item){
 return updateHistory16(rows=>rows.filter(v=>!(item.id===v.id&&item.time===v.time)))
}
function changeHistoryPath16(root,from,to){
 return updateHistory16(async rows=>{
 const result=[]
 for(const row of rows){
 if(!row.rel||!applies14(row.rel.join('/'),from)||!await same16(root,row.root)){result.push(row);continue}
 if(!to)continue
 let rel=(to+row.rel.join('/').slice(from.length)).split('/'),name=rel.at(-1)
 try{
 const dir=await subdir(root,rel.slice(0,-1)),h=await fileAt(dir,name)
 if(h)result.push({...row,name,rel,h})
 }catch{}
 }
 return result
 })
}
async function recentOpen16(entry){
 if(gesture||fileBusy12||busy||saving||reading12)return
 if(entry.h){
 try{
 await recentFile27(entry,true)
 }catch(e){
 if(e.name==='NotFoundError'){await forget16(entry);await renderTree12();say('原文件已移动或删除，请从新位置打开。')}
 else if(e.name!=='AbortError')say('暂时无法读取，请检查文件夹权限。')
 }
 }else if(entry.id!==D?.id){
 if(!await readDB('index',entry.id)){await forget16(entry);await renderTree12();say('这份本机草稿已移除。');return}
 await recent(entry.id)
 if(innerWidth<=760&&D?.id===entry.id)toggleFiles12(false)
 }
}
async function recentRows16(frag){
 await historyQueue16
 const rows=await readDB('records',historyKey16)
 if(Array.isArray(rows))historyList16=rows
 historyList16=historyList16.filter(x=>localEntry31(x)&&!x.rel?.slice(0,-1).some(internal27))
 if(!historyList16.length){para(frag,'打开过的讲义会显示在这里。','emptyTree12');return}
 for(const item of historyList16){
 const here=item.h?await same16(item.h,D?.handle):D?.id===item.id&&!D.handle
 const r=el('div','fileLine12 recentRow16'+(here?' selected12':''))
 const where=item.rel?[item.root.name,...item.rel.slice(0,-1)].join(' / '):item.h?'其他位置':'本机草稿'
 const b=btn12(r,'FileText',where+' / '+item.name,()=>recentOpen16(item),'fileItem12')
 b.setAttribute('aria-label',item.name);b.setAttribute('aria-current',String(here))
 const label=el('span');label.textContent=item.name.replace(/\.pdf$/i,'')
 if(!item.h||historyList16.some(x=>x!==item&&x.name===item.name)){
 const sub=el('small');sub.textContent=where;label.append(sub);r.classList.add('withPath16')
 }
 b.append(label)
 const remove=async()=>{await forget16(item);await renderTree12()}
 btn12(r,'X','从最近打开移除',remove,'removeRecent16')
 b.oncontextmenu=e=>{e.preventDefault();menu(b,[['X','从最近打开移除',remove]])}
 if(item.h&&item.rel?.length&&await same16(item.root,folder)){
  try{
   const parts=item.rel.slice(0,-1),dir=await subdir(folder,parts)
   if(await same16(item.h,await fileAt(dir,item.name)))wireEntry19(b,{h:item.h,dir,parts},()=>[['X','从最近打开移除',remove]])
  }catch{}
 }
 frag.append(r)
 }
}
bind('recentFilter16',()=>{historyView16=!historyView16;showStars12=false;tree12.scrollTop=0;return renderTree12()})

function expand12(parts){
 currentDir12=parts.slice()
 for(let i=1;i<=parts.length;i++)expanded12.add(parts.slice(0,i).join('/'))
}
function toggleFiles12(on){
 if(gesture)return
 document.body.classList.toggle('filesClosed12',!on);pref.files12=on;savePref()
 $('recentsBtn').setAttribute('aria-expanded',String(on))
 if(on&&innerWidth<=760&&!document.body.classList.contains('noside'))side(false)
 changeZoom(mode);if(on)renderTree12()
}
function btn12(parent,icon,title,fn,cls=''){
 const b=el('button',cls);b.innerHTML=ic(icon);tip(b,title);b.onclick=action(()=>fn(b));parent.append(b);return b
}
async function name12(title,initial=''){
 let box=el('div','nameBox12'),input=el('input','markInput10')
 input.placeholder=title==='新建文件夹'?'文件夹名称':'文件名';input.value=initial;input.setAttribute('aria-label',input.placeholder)
 box.append(input);para(box,[folder?.name,...currentDir12].filter(Boolean).join(' / '),'where12')
 let p=modal(title,box,[['取消',false],[title==='另存为'?'保存':'新建',true]])
 let ok=dialog.querySelector('.primary')
 input.oninput=()=>{let v=input.value.trim();ok.disabled=!v||v.length>160||v.startsWith('.')||/[\\/:*?"<>|]/.test(v)}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok.click()}}
 input.oninput();input.focus();input.select()
 return await p?input.value.trim():null
}
async function makeFolder12(){
 if(!folder||fileBusy12||busy||gesture)return
 let name=await name12('新建文件夹')
 if(!name)return
 if(internal27(name))return say('这个名称用于保存阅读进度，请换个名字。')
 try{
 const dir=await subdir(folder,currentDir12)
 if(await child(dir,name)){say('已有同名文件夹');return}
 await dir.getDirectoryHandle(name,{create:true});expand12([...currentDir12,name]);historyView16=false;showStars12=false
 await renderTree12();tree12.querySelector('.dirHere12')?.scrollIntoView({block:'nearest'})
 }catch{say('创建失败，请检查名称或文件夹权限')}
}
async function chooseFolder(){
 if(busy||gesture||fileBusy12||saving)return
 if(!window.showDirectoryPicker){say('请用桌面版 Chrome 或 Edge 连接本地文件夹。也可先打开单份 PDF。',4500);return localPick()}
 try{
 const next=await window.showDirectoryPicker({id:'zhishang7',mode:'readwrite',...(folder?{startIn:folder}:{})})
 if(internal27(next.name))return say('请选择存放 PDF 的上级文件夹。')
 if(!await hasAccess(next,true))return say('没有取得文件夹的读写权限')
 if(!await flushForSwitch())return
 if(!folder||!await same16(folder,next)){
 clearPicked19();expanded12.clear();pinned12.clear();currentDir12=[];historyView16=false;showStars12=false
 await pageDB12('pins12',[]);await pageDB12('lastPath12/local',[])
 }
 folder=next
 await pageDB12(folderKey,folder)
 await refreshPosition26(D)
 await syncFile12(D);await renderTree12()
 }catch(e){if(e.name!=='AbortError')say('无法连接文件夹，请检查读写权限。')}
}
async function openFile12(h,authorizedRoot=null,ask=true){
 if(!h||busy||gesture||saving||reading12||fileBusy12)return
 reading12=true
 try{
 if(D?.handle&&await same16(h,D.handle)&&!D.issue){
 let f=await h.getFile()
 if(f.lastModified===D.time&&f.size===D.size){await refreshPosition26(D);if(innerWidth<=760)toggleFiles12(false);return}
 }
 if(authorizedRoot&&ask&&!await hasAccess(authorizedRoot,true)){
  say('需要重新连接讲义文件夹。');return
 }
 let writable=!!authorizedRoot||await hasAccess(h)
 if(!writable){
  const parent=await relative(h,folder)
  writable=await hasAccess(parent?.length?folder:h,ask)
 }
 if(!writable){
 if(!ask)return
 if(h.queryPermission&&(await h.queryPermission({mode:'read'}))!=='granted')return say('未取得读取权限，请重新连接讲义文件夹。')
 await sourceFile(await h.getFile())
 say('当前 PDF 仅可读取，请用「另存为」保存修改。',3500)
 }else await sourceFile(await h.getFile(),h)
 if(innerWidth<=760)toggleFiles12(false)
 }catch(e){if(e.name!=='AbortError')say('无法读取这份 PDF，请检查文件是否可用。');renderTree12()}
 finally{reading12=false}
}
async function syncFile12(doc,track=false){
 if(!doc||doc!==D)return
 const root=folder,rel=await relative(doc.handle,root)
 if(doc!==D||folder!==root)return
 activePath12=rel?.join('/')||''
 if(track){await remember16(doc,root,rel);if(doc!==D||folder!==root)return}
 if(rel){
 expand12(rel.slice(0,-1))
 if(!pinned12.has(activePath12))showStars12=false
 if(ready12)await pageDB12('lastPath12/local',rel)
 }
 if(ready12){
 await renderTree12()
 tree12.querySelector('.selected12')?.scrollIntoView({block:'nearest'})
 }
}
async function importFiles12(files,handles=[]){
 if(busy||gesture||fileBusy12||saving||!files.length)return
 if(!folder)return handles[0]?openFile12(handles[0]):sourceFile(files[0])
 const dst=await subdir(folder,currentDir12)
 let first,failed=0
 fileBusy12=true
 try{
 for(let [i,f] of files.entries()){
 try{
 if(!/\.pdf$/i.test(f.name)||!(await f.slice(0,1024).text()).includes('%PDF-')){failed++;continue}
 const h=handles[i],old=await fileAt(dst,f.name)
 if(h&&old&&await same16(old,h)){first??=h;continue}
 let saved=await fileLock10(async()=>{
 const result=await outputFile(dst,f.name)
 await checkedWrite(result.h,new Uint8Array(await f.arrayBuffer()),result.time,result.size)
 return result.h
 })
 first??=saved
 }catch{failed++}
 }
 }finally{fileBusy12=false}
 showStars12=false;await renderTree12()
 if(first)await openFile12(first)
 if(failed)say(failed+' 份文件未能导入，请检查格式或权限')
}
async function import12(){
 if(busy||gesture||saving||fileBusy12)return
 if(!folder||!await hasAccess(folder))return pick()
 if(!window.showOpenFilePicker){$('addLocal12').value='';$('addLocal12').click();return}
 try{
 const dir=await subdir(folder,currentDir12)
 let handles=await window.showOpenFilePicker({types:fileTypes,multiple:true,startIn:dir})
 await importFiles12(await Promise.all(handles.map(h=>h.getFile())),handles)
 }catch(e){if(e.name!=='AbortError')say('无法导入文件，请检查是否已下载到本机。')}
}
function pin12(path){
 if(pinned12.has(path))pinned12.delete(path);else pinned12.add(path)
 pageDB12('pins12',[...pinned12]);renderTree12()
}
function addPDFRow12(container,entry,depth=0){
 const {h,parts}=entry,path=[...parts,h.name].join('/'),chosen=activePath12===path
 let r=el('div','fileLine12'+(chosen?' selected12':''));r.style.setProperty('--indent',Math.min(depth,5)*13+'px')
 const b=btn12(r,'FileText',path,()=>openFile12(h,folder),'fileItem12')
 let label=el('span');label.textContent=h.name.replace(/\.pdf$/i,'');b.append(label)
 b.setAttribute('aria-label',h.name);b.setAttribute('aria-current',String(chosen))
 let star=btn12(r,'Star',pinned12.has(path)?'取消收藏':'收藏文件',()=>pin12(path),'itemStar12')
 star.classList.toggle('marked12',pinned12.has(path))
 btn12(r,'Trash2','删除 · '+h.name,()=>deletePicked19(forEntry19(entry)),'itemTrash12')
 wireEntry19(b,entry,()=>[['Star',pinned12.has(path)?'取消收藏':'收藏文件',()=>pin12(path)]])
 container.append(r)
}
async function drawDir12(dir,parts,target,token){
 let entries=[]
 for await(let h of dir.values()){
 if(treeId12!==token)return
 if(h.kind==='directory'&&internal27(h.name))continue
 if(!h.name.startsWith('.')&&(h.kind==='directory'||/\.pdf$/i.test(h.name)))entries.push(h)
 }
 entries.sort((a,b)=>a.kind===b.kind?treeCollator12.compare(a.name,b.name):a.kind==='directory'?-1:1)
 for(const h of entries){
 if(treeId12!==token)return
 if(h.kind==='file'){addPDFRow12(target,{h,parts,dir},parts.length);continue}
 const sub=[...parts,h.name],path=sub.join('/'),opened=expanded12.has(path),here=path===currentDir12.join('/')
 let row=el('div','dirLine12'+(here?' dirHere12':''));row.style.setProperty('--indent',Math.min(parts.length,5)*13+'px')
 let b=btn12(row,'ChevronRight',path,()=>{
 if(opened){expanded12.delete(path);currentDir12=parts.slice()}else expand12(sub)
 renderTree12()
 },'dirItem12')
 b.setAttribute('aria-expanded',String(opened));b.setAttribute('aria-label',h.name)
 b.insertAdjacentHTML('beforeend',ic(opened?'FolderOpen':'Folder12'))
 let title=el('span');title.textContent=h.name;b.append(title);target.append(row)
 const item={dir,h,parts}
 btn12(row,'Trash2','删除文件夹 · '+h.name,()=>deletePicked19(forEntry19(item)),'itemTrash12')
 wireEntry19(b,item,()=>[['FolderPlus12','新建子文件夹',()=>{expand12(sub);renderTree12();return makeFolder12()}],['FileInput','导入 PDF',()=>{expand12(sub);renderTree12();return import12()}]])
 if(opened)try{await drawDir12(h,sub,target,token)}catch{para(target,'未能读取此目录','emptyTree12')}
 }
 if(!entries.length){
 if(parts.length)para(target,'空文件夹','emptyTree12')
 else{
  const intro=el('div','treeIntro12')
  btn12(intro,'FileInput','导入 PDF',import12,'connect12').textContent='导入 PDF'
  para(intro,'也可以把 PDF 拖到这里。')
  target.append(intro)
 }
 }
}
async function renderTree12(){
 if(!ready12)return
 let token=++treeId12,root=folder,frag=document.createDocumentFragment()
 let ok=root&&await hasAccess(root)
 if(token!==treeId12)return
 $('rootName12').textContent=root?.name||'我的讲义'
 $('root12').title=root?.name||'选择讲义文件夹'
 $('recentFilter16').setAttribute('aria-pressed',String(historyView16))
 $('filesPath12').textContent=historyView16||showStars12?'‹ 全部文件':currentDir12.length?'‹ 根目录':'文件夹'
 $('filesPath12').title=[root?.name,...currentDir12].join(' / ')
 $('newFolder12').disabled=!ok;$('trashView12').disabled=!ok;$('pinFilter12').disabled=!ok
 $('pinFilter12').classList.toggle('active',showStars12)
 $('filesPath12').disabled=!currentDir12.length&&!showStars12&&!historyView16
 tip($('import12'),ok?'导入 PDF 到「'+(currentDir12.at(-1)||root.name)+'」':'选择 PDF')
 try{
 if(historyView16)await recentRows16(frag)
 else if(!ok){
 let intro=el('div','treeIntro12')
 intro.innerHTML=ic('FolderOpen')
 let b=btn12(intro,'Plus',root?'重新连接':'选择本地文件夹',async()=>{
 if(root){
 if(!await hasAccess(root,true))return say('文件夹权限未开启，可在浏览器里允许访问，或点上方文件夹更换目录。',4200)
 if(D?.demo&&!D.dirty)await reopenLast12(root)
 else await refreshPosition26(D)
 if(root===folder){await renderTree12()}
 return
 }
 return chooseFolder()
 },'connect12')
 b.textContent=root?'重新连接':'选择本地文件夹'
 para(intro,root?'若浏览器提供「始终允许」，选它可减少重复授权。':'选择存放 PDF 的文件夹。批注和阅读进度自动保存在本地。')
 frag.append(intro)
 if(D&&!D.demo){let row=el('div','fileLine12 selected12'),btn=btn12(row,'FileText',D.name,()=>{},'fileItem12'),lab=el('span');lab.textContent=D.name.replace(/\.pdf$/i,'');btn.append(lab);btn.onclick=action(renameActive14);frag.append(row)}
 }else if(showStars12){
 for(const path of pinned12){
 const parts=path.split('/'),name=parts.pop()
 if(parts.some(internal27))continue
 try{let dir=await subdir(root,parts),h=await fileAt(dir,name);if(h)addPDFRow12(frag,{h,dir,parts})}catch{}
 }
 if(!frag.children.length)para(frag,'点文件旁的星标添加收藏','emptyTree12')
 }else await drawDir12(root,[],frag,token)
 }catch{para(frag,'无法列出文件。点击上方文件夹重新连接。','emptyTree12')}
 if(token===treeId12){let y=tree12.scrollTop;tree12.replaceChildren(frag);paintPicked19();tree12.scrollTop=y}
}
async function reopenLast12(root){
 const doc=D,rel=await readDB('records','lastPath12/local')||await readDB('records','lastPath12')
 if(!rel?.length||rel.slice(0,-1).some(internal27))return
 try{
 const dir=await subdir(root,rel.slice(0,-1)),h=await fileAt(dir,rel.at(-1))
 if(h&&D===doc&&root===folder&&!D?.dirty&&!reading12&&!gesture)await openFile12(h,root,false)
 }catch{}
}
async function initTree12(){
 pinned12=new Set(await readDB('records','pins12')||[])
 ready12=true
 await syncFile12(D)
}
function rootMenu12(anchor){
 if(!folder)return chooseFolder()
 menu(anchor,[['FolderOpen','更换文件夹',chooseFolder],['FileInput','选择其他 PDF',()=>pick(),'⌘O'],['RefreshCw','刷新',()=>renderTree12()],['FolderClock','找回草稿',openRecent]])
}
// Rebind only verified handles. Never write a draft to a new path just because its name matches.
let renaming14=false
const validName14=x=>{
 const s=x.trim()
 return !!s&&s.length<=180&&!s.startsWith('.')&&!s.endsWith('.')&&!/[\\/:*?"<>|\u0000-\u001f]/.test(s)&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s)
}
const applies14=(p,from)=>p===from||p.startsWith(from+'/')
// Keyboard selection belongs to the file tree, independently of the current PDF or ink selection.
const picked19=new Set(),bar19=$('batchBar19')
let anchor19='',treeFocus19=false
const path19=e=>[...e.parts,e.h.name].join('/')
const visible19=()=>all('.dirItem12,.fileItem12',tree12).filter(b=>b.entry19)
function entries19(){
 return visible19().filter(b=>picked19.has(b.path19)).map(b=>b.entry19)
}
function forEntry19(entry){
 return picked19.has(path19(entry))&&picked19.size>1?entries19():[entry]
}
function roots19(list){
 const dirs=new Set(list.filter(e=>e.h.kind==='directory').map(path19))
 return list.filter(e=>!e.parts.some((_,i)=>dirs.has(e.parts.slice(0,i+1).join('/'))))
}
function paintPicked19(){
 const rows=visible19(),paths=new Set(rows.map(b=>b.path19))
 for(const k of picked19)if(!paths.has(k))picked19.delete(k)
 if(!paths.has(anchor19))anchor19=''
 const count=picked19.size
 tree12.classList.toggle('many19',count>1)
 for(const b of rows){
  const selected=picked19.has(b.path19)
  b.parentNode.classList.toggle('picked19',selected)
  b.setAttribute('aria-pressed',String(selected))
 }
 bar19.hidden=count<2
 bar19.firstElementChild.textContent='已选 '+count+' 项'
}
function clearPicked19(){
 treeFocus19=false;anchor19=''
 if(!picked19.size)return
 picked19.clear();paintPicked19()
}
function chooseRow19(b,e){
 const path=b.path19,add=e.metaKey||e.ctrlKey,rows=visible19()
 let start=rows.findIndex(x=>x.path19===anchor19)
 if(start<0)start=rows.findIndex(x=>x.path19===activePath12)
 if(!add)picked19.clear()
 if(e.shiftKey&&start>=0){
  let i=rows.indexOf(b)
  for(const row of rows.slice(Math.min(start,i),Math.max(start,i)+1))picked19.add(row.path19)
  anchor19=rows[start].path19
 }else{
  if(add&&picked19.has(path))picked19.delete(path)
  else picked19.add(path)
  anchor19=path
 }
 treeFocus19=true;paintPicked19()
}
function wireEntry19(b,entry,extras){
 const row=b.parentElement,activate=b.onclick
 b.entry19=entry;b.path19=path19(entry)
 b.onclick=e=>{
  if(fileBusy12||busy||gesture||reading12&&!(e.shiftKey||e.ctrlKey||e.metaKey))return
  chooseRow19(b,e)
  if(e.shiftKey||e.metaKey||e.ctrlKey){e.preventDefault();return}
  return activate(e)
 }
 row.oncontextmenu=e=>{
  e.preventDefault();e.stopPropagation()
  if(fileBusy12||busy||gesture)return
  if(!picked19.has(b.path19))chooseRow19(b,{})
  const list=forEntry19(entry),multi=list.length>1
  const opts=[['Download','导出',()=>export19(list),multi?list.length+' 项':''],['Pencil','重命名',()=>renamePicked19(list),'F2']]
  if(!multi)opts.push(...extras())
  opts.push(null,['Trash2','删除',()=>deletePicked19(list),'',false,'danger'])
  closeMenu();menu(b,opts)
 }
 b.oncontextmenu=null
}
bind('bundle19',()=>export19(entries19()))
bind('rename19',()=>renamePicked19(entries19()))
bind('trash19',()=>deletePicked19(entries19()))
bind('cancel19',clearPicked19)
document.addEventListener('pointerdown',e=>{
 if(!treeFocus19||dialog.open||e.target.closest('#batchBar19,#pop'))return
 let row=e.target.closest('.dirLine12,.fileLine12')
 if(!row||!row.querySelector('.fileItem12,.dirItem12')?.entry19)clearPicked19()
},true)
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||dialog.open||busy||gesture||fileBusy12||e.target.closest('input,textarea,select,[contenteditable]'))return
 const active=e.target.closest('.dirItem12,.fileItem12')
 if(active?.entry19&&!treeFocus19)chooseRow19(active,{})
 if(!treeFocus19||document.body.classList.contains('filesClosed12'))return
 const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
 if(!['escape','delete','backspace','f2','enter'].includes(key)&&!(mod&&key==='a'))return
 const list=entries19()
 if(key==='enter'&&e.target.closest('button')&&!active)return
 e.preventDefault();e.stopImmediatePropagation()
 if(e.repeat)return
 closeMenu()
 if(key==='a'){
  for(const b of visible19())picked19.add(b.path19)
  paintPicked19()
 }else if(key==='escape')clearPicked19()
 else if(list.length){
  if(key==='enter'||key==='f2')action(renamePicked19)(list)
  else action(deletePicked19)(list)
 }
},true)

async function workFiles19(root,doc,title,perform){
 if(!root||root!==folder||doc!==D||fileBusy12||busy||gesture||saving||reading12||dialog.open)return say('文件正在处理中，请稍后重试。')
 fileBusy12=true
 try{
  finishText()
  if(doc?.plan&&(doc.dirty||writingJob)&&(!await flushForSwitch()||doc.dirty||writingJob))return say('请先保存当前讲义。')
  if(root!==folder||doc!==D||gesture)return
  busy=true;status()
  const t=el('p');t.textContent='正在处理…'
  modal(title,t,[]);dialog.oncancel=e=>e.preventDefault()
  try{await perform(t)}
  finally{dialog.oncancel=null;if(t.isConnected){dialog.close();dialog.finishModal?.()}}
 }catch(e){say(e.message==='exists'?'存在同名项目，已暂停。':'操作未完成，请检查文件夹权限或同步状态。',3600)}
 finally{fileBusy12=busy=false;status();clearPicked19();await renderTree12()}
}

function renamePlan19(list){
 const box=el('div','batchEdit19'),bar=el('div','format19'),rows=el('div','scroll renameRows19'),warn=el('div','warn19')
 const style=el('select'),prefix=el('input'),start=el('input')
 for(const name of ['逐项编辑','统一编号','替换文字'])style.add(new Option(name))
 style.setAttribute('aria-label','命名方式')
 prefix.maxLength=start.maxLength=164
 bar.append(style,prefix,start)
 warn.setAttribute('role','alert')
 box.append(bar,rows,warn)
 const data=list.map((entry,i)=>{
  const h=entry.h,dir=h.kind==='directory',old=h.name,stem=dir?old:old.slice(0,-4)
  let row=el('label'),label=el('span'),input=el('input')
  label.textContent=old;label.title=path19(entry);input.value=stem;input.maxLength=180
  input.setAttribute('aria-label','新名称 '+(i+1)+' · '+old)
  input.autocomplete='off';input.spellcheck=false
  row.append(label,input);rows.append(row)
  return {entry,old,stem,dir,input}
 })
 let values=null,checking=false
 const promise=modal('重命名 '+list.length+' 项',box,[['取消',false],['保存',true]])
 const ok=dialog.querySelector('.primary'),submit=ok.onclick
 function check(){
  const names=new Set()
  let msg='',changed=false
  for(const d of data){
   const v=d.input.value.trim(),name=d.dir?v:asPDF12(v),key=d.entry.parts.concat(name).join('/').normalize('NFC').toLowerCase()
   if(v===d.stem)d.next=d.old
   else d.next=name
   const issue=!v||!validName14(d.dir?v:v.replace(/\.pdf$/i,''))?'请填入有效名称。':names.has(key)?'同一文件夹内的名称不能重复。':''
   if(issue&&!msg)msg=issue
   d.input.setAttribute('aria-invalid',String(!!issue));names.add(key)
   if(d.next!==d.old)changed=true
  }
  if(style.selectedIndex===1&&!/^\d{1,7}$/.test(start.value))msg='起始序号请填入数字。'
  ok.disabled=checking||!!msg||!changed;warn.textContent=msg
 }
 function generate(){
  const m=style.selectedIndex
  data.forEach((d,i)=>{
   const num=String(i+Number(start.value)).padStart(Math.max(2,start.value.length),'0')
   d.input.value=m===1?prefix.value+num:m===2&&prefix.value?d.stem.split(prefix.value).join(start.value):d.stem
  })
  check()
 }
 style.onchange=()=>{
  let m=style.selectedIndex
  prefix.hidden=start.hidden=!m
  prefix.value='';start.value=m===1?'01':''
  prefix.placeholder=m===1?'名称前缀':'查找文字';start.placeholder=m===1?'起始序号':'替换成'
  prefix.setAttribute('aria-label',prefix.placeholder);start.setAttribute('aria-label',start.placeholder)
  generate()
  const input=m?prefix:data[0].input;input.focus();input.select()
 }
 prefix.oninput=start.oninput=generate
 data.forEach(({input},i)=>{
  input.oninput=check
  input.onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing)return
   e.preventDefault()
   if(i===data.length-1||e.ctrlKey||e.metaKey)ok.click()
   else {const x=data[i+1].input;x.focus();x.select()}
  }
 })
 ok.onclick=action(async()=>{
  if(ok.disabled)return
  checking=true;ok.disabled=true;box.inert=true
  const jobs=data.filter(d=>d.old!==d.next).sort((a,b)=>b.entry.parts.length-a.entry.parts.length)
  try{
   for(const d of jobs){
    if(await nameTaken14(d.entry.dir,d.next)){
     warn.textContent='「'+d.next+'」已存在，请换个名字。'
     d.input.setAttribute('aria-invalid','true')
     box.inert=false;d.input.focus();d.input.select();return
    }
    if(!dialog.open||!box.isConnected)return
   }
   values=jobs;submit()
  }catch{warn.textContent='无法核对现有文件，请检查文件夹权限。'}
  finally{checking=false;box.inert=false}
 })
 style.onchange()
 return promise.then(ok=>ok?values:null)
}
async function renamePicked19(list){
 if(!list.length)return
 if(list.length===1)return rename14(list[0])
 const doc=D,root=folder,plan=await renamePlan19(list)
 if(!plan?.length)return
 await workFiles19(root,doc,'批量重命名',async progress=>{
  let n=0
  for(const {entry,next} of plan){
   progress.textContent=(n+1)+' / '+plan.length+'　'+next
   const result=await rename14(entry,next)
   if(result!=='ok'){
    say('已完成 '+n+' 项。请检查「'+next+'」'+(result==='partial'?'及原目录。':'，后续项目未改动。'),5000);return
   }
   n++
  }
  say('已重命名 '+n+' 项')
 })
}

// Store PDF files without re-encoding them. Use UTF-8 file names and retain relative paths.
const crcTable19=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=(n&1)?0xedb88320^(n>>>1):n>>>1
 return n>>>0
})
async function archive19(items,progress){
 const payload=[],directory=[],enc=new TextEncoder()
 let pos=0,dirSize=0
 if(items.length>=65535)codeFail('large')
 for(let i=0;i<items.length;i++){
  const {name,h}=items[i],f=h?await h.getFile():null,size=f?.size||0,filename=enc.encode(name)
  if(pos+dirSize+size+filename.length*2+120>=0xffffffff||filename.length>65535)codeFail('large')
  progress.textContent=(i+1)+' / '+items.length+'　'+name
  let crc=-1
  if(f){
   let reader=f.stream().getReader()
   for(;;){
    const {done,value}=await reader.read();if(done)break
    for(let k=0;k<value.length;k++)crc=(crc>>>8)^crcTable19[(crc^value[k])&255]
   }
  }
  crc=(~crc)>>>0
  const time=new Date(f?.lastModified||Date.now())
  const head=new DataView(new ArrayBuffer(30))
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(6,2048,true)
  head.setUint16(10,(time.getHours()<<11)|(time.getMinutes()<<5)|(time.getSeconds()>>1),true)
  head.setUint16(12,((clamp(time.getFullYear(),1980,2107)-1980)<<9)|((time.getMonth()+1)<<5)|time.getDate(),true)
  head.setUint32(14,crc,true);head.setUint32(18,size,true);head.setUint32(22,size,true);head.setUint16(26,filename.length,true)
  payload.push(head,filename);if(f)payload.push(f)
  const center=new DataView(new ArrayBuffer(46))
  center.setUint32(0,0x02014b50,true);center.setUint16(4,20,true)
  new Uint8Array(center.buffer,6,26).set(new Uint8Array(head.buffer,4))
  center.setUint32(38,f?0:16,true);center.setUint32(42,pos,true)
  directory.push(center,filename)
  dirSize+=46+filename.length;pos+=30+filename.length+size
 }
 const end=new DataView(new ArrayBuffer(22))
 end.setUint32(0,0x06054b50,true);end.setUint16(8,items.length,true);end.setUint16(10,items.length,true)
 end.setUint32(12,dirSize,true);end.setUint32(16,pos,true)
 return new Blob([...payload,...directory,end],{type:'application/zip'})
}
async function export19(list){
 if(!list.length)return
 const doc=D,root=folder
 await workFiles19(root,doc,'导出讲义',async progress=>{
  const items=[],top=roots19(list)
  async function collect(h,name){
   if(h.kind==='file'){if(/\.pdf$/i.test(h.name))items.push({name,h});return}
   items.push({name:name+'/'})
   for await(const child of h.values()){
    if(!child.name.startsWith('.'))await collect(child,name+'/'+child.name)
   }
  }
  for(let e of top){
   if((await relative(e.h,root))?.join('/')!==path19(e))return say('路径已变化，请刷新文件夹。')
   await collect(e.h,path19(e))
  }
  const single=top.length===1&&top[0].h.kind==='file'
  try{
   const contents=single?await top[0].h.getFile():await archive19(items,progress)
   const a=el('a')
   a.download=single?top[0].h.name:top.length===1?top[0].h.name+'.zip':'讲义_'+items.filter(x=>x.h).length+'份.zip'
   a.href=URL.createObjectURL(contents);document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),180000)
  }catch(e){say(e.message==='large'?'压缩包超过格式上限，请分批导出。':'无法导出，请确认所选文件已下载到本机。',3800)}
 })
}

async function renameForm14(original,isDir,parent){
 const box=el('div','nameBox12'),input=el('input','markInput10'),warn=el('p','warn14')
 const label=isDir?'文件夹':'PDF',stem=isDir?original:original.replace(/\.pdf$/i,'')
 input.value=stem;input.setAttribute('aria-label',label+'名称');input.maxLength=180;input.autocomplete='off'
 warn.setAttribute('role','alert')
 box.append(input,warn)
 if(!parent)para(box,'当前为本机草稿。保存时将使用新文件名。','where12')
 let job=modal('重命名'+(isDir?'文件夹':' PDF'),box,[['取消',false],['保存',true]])
 const ok=dialog.querySelector('.primary'),submit=ok.onclick
 const value=()=>isDir?input.value.trim():asPDF12(input.value.trim())
 let pending=false
 function check(){
 const next=value(),trim=input.value.trim()
 let warning=trim&&(!validName14(trim)||(!isDir&&!validName14(next.slice(0,-4))))?'请去掉开头或末尾的点、斜杠等特殊字符。':''
 warn.textContent=warning
 ok.disabled=pending||!trim||!!warning||next===original
 }
 ok.onclick=action(async()=>{
 if(pending||ok.disabled)return
 pending=true;ok.disabled=true;input.readOnly=true
 let message=''
 try{
 if(parent&&await nameTaken14(parent,value()))message='已有同名文件或文件夹，请换一个名称。'
 }catch{message='无法访问所在文件夹，请重新授权。'}
 if(!box.isConnected||!dialog.open)return
 pending=false;input.readOnly=false
 if(message){warn.textContent=message;input.focus();input.select();return}
 submit()
 })
 input.oninput=check;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok.click()}}
 check();input.focus();input.select()
 return await job?value():null
}
async function nameTaken14(dir,name){
 // Check both files and directories, including case aliases on a Mac volume.
 try{await dir.getFileHandle(name);return true}
 catch(e){if(e.name==='TypeMismatchError')return true;if(e.name!=='NotFoundError')throw e}
 try{await dir.getDirectoryHandle(name);return true}
 catch(e){if(e.name==='TypeMismatchError')return true;if(e.name!=='NotFoundError')throw e}
 return false
}
async function renameActive14(){
 if(!D||busy||fileBusy12||reading12||gesture||saving||renaming14||dialog.open)return
 finishText();closeMenu()
 const doc=D,h=doc.handle
 if(doc.deleted12)return say('请先从回收站还原这份 PDF。')
 if(!h){
 const next=await renameForm14(doc.name,false,null)
 if(!next||doc!==D)return
 doc.name=next;doc.untitled=true;doc.demo=false
 status();await persist();await remember16(doc);await renderTree12();say('已更改草稿名称')
 return
 }
 const rel=await relative(h)
 if(rel?.length)return rename14({h,dir:await subdir(folder,rel.slice(0,-1)),parts:rel.slice(0,-1)})
 if(!window.showDirectoryPicker)return say('请先在左侧连接这份文件所在的文件夹。')
 const ok=await modal('重命名 PDF','请先选择「'+h.name+'」所在的文件夹，以便修改文件名。',[['取消',false],['选择所在文件夹',true]])
 if(!ok||doc!==D)return
 const parent=await window.showDirectoryPicker({mode:'readwrite',startIn:h})
 if(doc!==D)return
 const local=await fileAt(parent,h.name)
 if(!local||!await h.isSameEntry(local))return say('所选目录与这份 PDF 的位置不一致。')
 return rename14({h:local,dir:parent,parts:[],outside:true})
}
bind('name12',renameActive14)
$('name12').oncontextmenu=e=>{e.preventDefault();action(renameActive14)()}
async function renameFolder14(h,parent,next,targetParent=parent){
 let old=h.name
 if(typeof h.move==='function'){
 try{await h.move(targetParent,next);return false}
 catch(e){if(!['NotSupportedError','InvalidModificationError','TypeError','NotAllowedError'].includes(e.name))throw e}
 }
 // Browsers without directory move: verify ALL copies before removing any source entry.
 if(await nameTaken14(targetParent,next))codeFail('exists')
 const dest=await targetParent.getDirectoryHandle(next,{create:true})
 const copies=[],dirs=[]
 async function copyTree(src,target,level=0){
 if(level>96)throw Error('depth')
 for await(let entry of src.values()){
 const name=entry.name
 if(await nameTaken14(target,name))codeFail('exists')
 if(entry.kind==='directory'){
 const nested=await target.getDirectoryHandle(name,{create:true})
 await copyTree(entry,nested,level+1)
 dirs.push({parent:src,h:entry,name})
 }else{
 const original=await entry.getFile()
 const to=await verifiedCopy14(entry,src,target,name,original)
 copies.push({dir:src,name,h:entry,original,to,copy:await to.getFile()})
 }
 }
 }
 const unchanged=async x=>{
 const file=await x.h.getFile(),copy=await x.to.getFile()
 if(file.lastModified!==x.original.lastModified||file.size!==x.original.size||copy.lastModified!==x.copy.lastModified||copy.size!==x.original.size||!await (await x.dir.getFileHandle(x.name)).isSameEntry(x.h))codeFail('conflict')
 }
 await copyTree(h,dest)
 for(const x of copies)await unchanged(x)
 dirs.push({parent,h,name:old})
 try{
 for(const x of copies){await unchanged(x);await x.dir.removeEntry(x.name)}
 for(const x of dirs){
 if(!await (await x.parent.getDirectoryHandle(x.name)).isSameEntry(x.h))codeFail('conflict')
 await x.parent.removeEntry(x.name)
 }
 }catch{return true}
 return false
}
async function rename14({h,dir,parts,outside=false},preset19=null){
 if(!h||!preset19&&(busy||saving||fileBusy12||reading12||gesture||renaming14||dialog.open))return
 finishText();closeMenu()
 const doc=D,root=folder,old=h.name,isDir=h.kind==='directory'
 const next=preset19||await renameForm14(old,isDir,dir)
 if(!next||next===old||root!==folder||D!==doc||!preset19&&(busy||gesture||fileBusy12||saving))return
 if(isDir&&internal27(next))return preset19?'failed':say('这个名称用于保存阅读进度，请换个名字。')
 const from=parts.concat(old).join('/'),to=parts.concat(next).join('/')
 const map=p=>applies14(p,from)?to+p.slice(from.length):p
 renaming14=fileBusy12=true
 let moved=false,affected=false
 try{
 const rel=outside?[old]:await relative(doc?.handle,root)
 affected=isDir?!!rel&&applies14(rel.join('/'),from):!!doc?.handle&&await doc.handle.isSameEntry(h)
 if(affected&&(!await flushForSwitch()||doc.dirty||writingJob||doc.issue))return say('请先保存当前笔记，再改名。')
 if(gesture||D!==doc||root!==folder)return
 busy=true;status()
 if(isDir&&!preset19)say('正在重命名文件夹…',60000)
 const leftover=await fileLock10(async()=>{
 if(!outside&&(await relative(h,root))?.join('/')!==from)codeFail('conflict')
 if(affected){
 let file=await doc.handle.getFile()
 if(file.lastModified!==doc.time||file.size!==doc.size)codeFail('conflict')
 }
 if(await nameTaken14(dir,next))codeFail('exists')
 if(isDir)return renameFolder14(h,dir,next)
 await movePdf12(h,dir,dir,next)
 return false
 })
 moved=true
 const newRel=isDir?rel&&map(rel.join('/')).split('/'):parts.concat(next)
 if(affected){
 const parent=outside?dir:await subdir(root,newRel.slice(0,-1))
 const handle=await parent.getFileHandle(newRel.at(-1)),f=await handle.getFile()
 if(f.size!==doc.size)codeFail('conflict')
 doc.placeKey25=await fileKey25(handle,doc.placeKey25)
 doc.book26=null
 Object.assign(doc,{handle,name:handle.name,path:newRel.join(' / '),time:f.lastModified,size:f.size,
 plan:{direct12:true,root:outside?null:root,parts:newRel.slice(0,-1)},source:null,sourcePath:'',saved:true})
 activePath12=outside?'':newRel.join('/')
 await retarget26(doc)
 await persist()
 }
 if(!outside){
 const last=await readDB('records','lastPath12/local')
 if(affected)await pageDB12('lastPath12/local',newRel)
 else if(last?.length&&applies14(last.join('/'),from))await pageDB12('lastPath12/local',map(last.join('/')).split('/'))
 pinned12=new Set([...pinned12].map(map));await pageDB12('pins12',[...pinned12])
 if(isDir){
 expanded12=new Set([...expanded12].map(map))
 if(currentDir12.length)currentDir12=map(currentDir12.join('/')).split('/')
 }
 }
 if(!outside)await changeHistoryPath16(root,from,to)
 else if(affected){await updateHistory16(rows=>rows.filter(x=>x.id!==doc.id));await remember16(doc)}
 if(preset19)return leftover?'partial':'ok'
 say(leftover?'新文件夹已就绪，旧目录有未移除的内容，请检查。':'已重命名为「'+next+'」',leftover?4800:1650)
 }catch(e){
 if(moved&&affected){doc.issue='文件已更名，请重新打开';doc.conflict=true}
 if(preset19)return moved?'partial':'failed'
 say(moved?'已更名，请刷新目录后重新打开。':e.message==='exists'?'已有同名项目，未覆盖。':e.message==='conflict'?'文件已变化，请刷新后重试。':'未完成更名，请检查文件夹权限与同步状态。',4200)
 }finally{
 renaming14=false
 if(!preset19){
 fileBusy12=busy=false;status();clearPicked19();await renderTree12()
 if(affected)tree12.querySelector('.selected12')?.scrollIntoView({block:'nearest'})
 }
 }
}

bind('recentsBtn',()=>toggleFiles12(document.body.classList.contains('filesClosed12')))
bind('root12',rootMenu12,true)
bind('filesPath12',()=>{historyView16=false;currentDir12=[];showStars12=false;renderTree12()})
bind('newFolder12',makeFolder12);bind('newPDF12',blank);bind('import12',import12)
bind('pinFilter12',()=>{historyView16=false;showStars12=!showStars12;renderTree12()})
$('addLocal12').onchange=action(e=>importFiles12(Array.from(e.target.files)))
if(innerWidth<=760||pref.files12===false)document.body.classList.add('filesClosed12')
$('recentsBtn').setAttribute('aria-expanded',String(!document.body.classList.contains('filesClosed12')))
window.addEventListener('focus',()=>{if(ready12&&folder&&!reading12&&!fileBusy12&&!gesture)renderTree12()})

// Keep a recoverable PDF in the selected folder before removing the active directory entry.
let lastTrash12=null,undoTimer12
async function movePdf12(h,from,to,name){
 const current=await h.getFile()
 if(await fileAt(to,name))throw Error('exists')
 if(h.move){
 try{await h.move(to,name);return await to.getFileHandle(name)}
 catch(e){if(!['NotSupportedError','InvalidModificationError','TypeError','NotAllowedError'].includes(e.name))throw e}
 }
 const dest=await verifiedCopy14(h,from,to,name,current)
 await from.removeEntry(h.name)
 return dest
}
async function verifiedCopy14(h,from,to,name,current){
 const dest=await to.getFileHandle(name,{create:true}),blank=await dest.getFile()
 if(blank.size)throw Error('exists')
 const w=await dest.createWritable({mode:'exclusive'})
 try{await w.write(current);await w.close()}catch(e){try{await w.abort()}catch{}throw e}
 let copy=await dest.getFile()
 if(copy.size!==current.size)throw Error('verify')
 const size=1048576*4
 for(let i=0;i<current.size;i+=size){
 let a=new Uint8Array(await current.slice(i,i+size).arrayBuffer()),b=new Uint8Array(await copy.slice(i,i+size).arrayBuffer())
 if(a.length!==b.length)throw Error('verify')
 for(let j=0;j<a.length;j++)if(a[j]!==b[j])throw Error('verify')
 }
 const check=await from.getFileHandle(h.name),f=await check.getFile(),c=await dest.getFile()
 if(!await check.isSameEntry(h)||f.size!==current.size||f.lastModified!==current.lastModified||c.size!==copy.size||c.lastModified!==copy.lastModified)throw Error('conflict')
 return dest
}
// Each directory keeps its complete tree, not just the PDFs listed in the sidebar.
// The suffix records its original nesting depth for recovery even after restarting.
async function trashOne19({h,dir,parts},root,doc){
 const name=h.name,path=parts.concat(name).join('/'),isDir=h.kind==='directory'
 const rel=await relative(doc?.handle,root),open=!!rel&&applies14(rel.join('/'),path)
 if(open&&(doc.issue||doc.dirty||writingJob))codeFail('conflict')
 if(open)await flush26()
 const item=await fileLock10(async()=>{
  if((await relative(h,root))?.join('/')!==path)codeFail('conflict')
  if(open){
   const f=await doc.handle.getFile()
   if(f.lastModified!==doc.time||f.size!==doc.size)codeFail('conflict')
  }
  const tag=Date.now()+'-'+crypto.randomUUID().slice(0,8)+(isDir?'-d'+parts.length:'')
  const dest=await subdir(root,[binName12,tag,...parts],true)
  if(await nameTaken14(dest,name))codeFail('exists')
  let moved,partial=false
  if(isDir){
   partial=await renameFolder14(h,dir,name,dest)
   moved=await dest.getDirectoryHandle(name)
  }else moved=await movePdf12(h,dir,dest,name)
  return {h:moved,dir:dest,parts,tag,root,name,partial}
 })
 if(open){
  clearTimeout(autoTimer);clearTimeout(draftTimer)
  Object.assign(doc,{book26:null,handle:null,source:null,plan:null,time:null,size:null,issue:null,saved:false,deleted12:true,trashTag12:item.tag,trashTail19:rel.slice(parts.length+1),path:''})
  activePath12=''
 }
 if(isDir){
  if(applies14(currentDir12.join('/'),path))currentDir12=parts.slice()
  expanded12=new Set([...expanded12].filter(p=>!applies14(p,path)))
 }
 const last=await readDB('records','lastPath12/local')
 if(open||last?.length&&applies14(last.join('/'),path))await pageDB12('lastPath12/local',[])
 await changeHistoryPath16(root,path,null)
 return item
}
async function deletePicked19(list){
 if(!list.length||busy||gesture||saving||fileBusy12||reading12||!folder)return
 const root=folder,doc=D,chosen=roots19(list),dirs=chosen.filter(e=>e.h.kind==='directory')
 if(chosen.length>1||dirs.length){
  const box=el('div','deleteFiles19')
  para(box,dirs.length?'所选文件夹里的全部内容都会移入回收站，包括子文件夹和其他格式的文件。可从左下角回收站还原。':'可从左下角回收站还原。')
  const preview=el('div','scroll')
  for(let e of chosen){let line=el('div');line.textContent=path19(e)+(e.h.kind==='directory'?' /':'');preview.append(line)}
  box.append(preview)
  if(!await modal(chosen.length>1?'删除 '+chosen.length+' 项？':'删除文件夹？',box,[['取消',false],['移到回收站',true]]))return
 }
 await workFiles19(root,doc,'移到回收站',async progress=>{
  const done=[]
  let warn=''
  for(const entry of chosen){
   progress.textContent=(done.length+1)+' / '+chosen.length+'　'+entry.h.name
   try{
    const item=await trashOne19(entry,root,doc)
    done.push(item)
    if(item.partial){warn='已保留副本，原目录还有未移除的内容，请检查。';break}
   }catch{warn='「'+entry.h.name+'」未完成，请检查权限和同步状态。';break}
  }
  if(done.length){
   lastTrash12=done
   const bar=$('undoTrash12');bar.hidden=false
   bar.querySelector('span').textContent=done.length===1?'已移入回收站':done.length+' 项已移入回收站'
   clearTimeout(undoTimer12);undoTimer12=setTimeout(()=>bar.hidden=true,7000)
  }
  if(warn)say(warn,5200)
 })
}
async function restoreOne19(item){
 const {h,dir,root,parts,name,tag}=item,isDir=h.kind==='directory'
 const where=await subdir(root,parts,true)
 let next=name,i=1,partial=false
 const restored=await fileLock10(async()=>{
  while(await nameTaken14(where,next)){
   const suffix='（恢复 '+(i++)+'）'
   next=isDir?name+suffix:name.replace(/\.pdf$/i,suffix+'.pdf')
  }
  if(isDir){
   partial=await renameFolder14(h,dir,next,where)
   return where.getDirectoryHandle(next)
  }
  return movePdf12(h,dir,where,next)
 })
 if(!partial)for(let j=parts.length;j>=0;j--){
  try{let a=[binName12,tag,...parts.slice(0,j)],b=a.pop();await (await subdir(root,a)).removeEntry(b)}catch{break}
 }
 if(D?.deleted12&&!D.dirty&&D.trashTag12===tag){
  const rel=[...parts,next,...(D.trashTail19||[])],dirParts=rel.slice(0,-1)
  const handle=isDir?await (await subdir(root,dirParts)).getFileHandle(rel.at(-1)):restored
  const f=await handle.getFile()
  Object.assign(D,{plan:{direct12:true,root,parts:dirParts},handle,deleted12:false,name:f.name,saved:true,path:joinPath(dirParts,f.name),time:f.lastModified,size:f.size})
  await retarget26(D)
  activePath12=rel.join('/');await pageDB12('lastPath12/local',rel);await remember16(D,root,rel);status()
 }
 showStars12=false;historyView16=false;expand12(parts)
 if(partial)codeFail('partial')
}
async function restore12(item){
 const items=Array.isArray(item)?item:item?[item]:[]
 if(!items.length||items.some(v=>v.root!==folder))return
 await workFiles19(folder,D,'还原',async progress=>{
  let n=0
  try{
   for(const entry of items){
    progress.textContent=entry.name
    await restoreOne19(entry);n++
    if(lastTrash12)lastTrash12=lastTrash12.filter(a=>a.tag!==entry.tag)
   }
   say(n===1?'已还原 · '+items[0].name:'已还原 '+n+' 项')
  }catch(e){say(e.message==='partial'?'目录已还原，回收站仍有副本，请核对。':'已还原 '+n+' 项，请检查其他项目的权限。',4200)}
  if(!lastTrash12?.length)$('undoTrash12').hidden=true
 })
}
async function trashList12(){
 if(!folder||fileBusy12||busy||gesture)return
 const root=folder,bin=await child(root,binName12),items=[],box=el('div','scroll trashList12')
 async function scan(dir,tag,parts,depth){
  for await(const h of dir.values()){
   if(depth===parts.length&&h.kind==='directory'||depth<0&&h.kind==='file'&&/\.pdf$/i.test(h.name))items.push({root,tag,parts,h,dir,name:h.name})
   else if(h.kind==='directory'&&parts.length<128)await scan(h,tag,parts.concat(h.name),depth)
  }
 }
 if(bin)for await(const d of bin.values()){
  let match=/^\d{13}-[a-f0-9]{8}(?:-d(\d+))?$/.exec(d.name)
  if(d.kind==='directory'&&match)await scan(d,d.name,[],match[1]!=null?Number(match[1]):-1)
 }
 for(const item of items.sort((a,b)=>b.tag.localeCompare(a.tag))){
  let row=el('div','trashEntry12'),span=el('span')
  span.textContent=joinPath(item.parts,item.name)+(item.h.kind==='directory'?' /':'');row.append(span)
  const b=btn12(row,'RotateCcw','还原',()=>{dialog.close();dialog.finishModal?.();return restore12(item)})
  b.append('还原');box.append(row)
 }
 if(!items.length)para(box,'回收站是空的。')
 modal('回收站',box,[['关闭',false]])
}

bind('trashView12',trashList12)
bind('restore12',()=>restore12(lastTrash12))

if(innerWidth<=760||!pref.sidebar)document.body.classList.add('noside')
setEdge(pref.edge||'top',false)
all('[data-tip]').forEach(b=>tip(b,b.dataset.tip));updateKeys();syncToolbar()
const recentIndex16=((await readDB('index'))||[]).sort((a,b)=>b.time-a.time)
folder=await loadFolder31()
const opening16=(await readDB('records',historyKey16))?.find(localEntry31)
const resume16=opening16&&recentIndex16.find(v=>v.id===opening16.id)
if(resume16&&(resume16.dirty||!opening16.h))await recent(resume16.id)
if(!D&&opening16?.h){
 try{await recentFile27(opening16,false)}catch{}
}
if(!D){
 const last=recentIndex16.find(r=>!r.repoId)
 if(last?.dirty||(!folder&&last&&!last.id.startsWith('folder/')))await recent(last.id)
}
if(!D&&folder&&await hasAccess(folder))await reopenLast12(folder)
if(!D)await demo()
await initTree12()

