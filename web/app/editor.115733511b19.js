
(async function launchZhitu12(){
'use strict';
const ztInstaller=(()=>{
 'use strict';
 const problem=msg=>{throw new Error(msg)};
 async function digest(bytes){
  if(!globalThis.crypto?.subtle)problem('文件校验不可用，请重新启动枝图。');
  const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
 }

 function database(){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('zhitu.web.resources',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('data');
   req.onsuccess=()=>resolve(req.result);
   req.onerror=req.onblocked=()=>reject(Error('无法打开备份库。'))
  })
 }
 async function store(key,val){
  const db=await database();
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction('data',val===undefined?'readonly':'readwrite'),s=tx.objectStore('data');
    const req=val===undefined?s.get(key):s.put(val,key);
    tx.oncomplete=()=>resolve(req.result);
    tx.onerror=tx.onabort=()=>reject(Error('备份失败。'))
   })
  }finally{db.close()}
 }
 return {store,readDigest:digest}
})();
const $=s=>document.getElementById(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={profile:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',more:'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2m7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2',backPage:'m15 6-6 6 6 6',
 pointer:'M4 3.5 20 12l-7.3 1.5-3.3 7.2Z',hand:'M6 12V6.5a1.5 1.5 0 0 1 3 0V11M9 7V4a1.5 1.5 0 0 1 3 0v7M12 7V5a1.5 1.5 0 0 1 3 0v6M15 9V7a1.5 1.5 0 0 1 3 0v7c0 4.5-2 7.5-6.5 7.5-3 0-4.7-1.1-6.3-3.5l-3.1-5.4c-.9-1.9 1.4-3.2 2.5-1.8L6 12.5',refresh:'M3 11a9 9 0 0 1 15.3-5L21 9M21 4v5h-5M21 13a9 9 0 0 1-15.3 5L3 15M3 20v-5h5',
 
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M18 6 6 18',check:'M5 12l4 4L19 6',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',up:'m6 15 6-6 6 6',checkCircle:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM8 12l3 3 5-6',
 folder:'M3 18V6q0-2 2-2h5l2.5 3H19q2 0 2 2v1M3 19h16l3-9H6L3 19Z',save:'M4 3h13l4 4v13q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM7 3v6h9V3M7 21v-7h10v7',out:'M12 15V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',search:'M17 10.5a6.8 6.8 0 1 1-13.6 0 6.8 6.8 0 1 1 13.6 0ZM16 16l5 5',
 undo:'M4 10h10a6 6 0 0 1 6 6v2M9 5l-5 5 5 5',redo:'M20 10H10a6 6 0 0 0-6 6v2m11-13 5 5-5 5',child:'M2 9h7v6H2zM15 3h7v6h-7zM9 12h3V6h3M12 12v6h3m4-3v6m-3-3h6',sibling:'M10 3h11v6H10zM5 6v10q0 2 2 2h3M5 6h5m6 9v6m-3-3h6',
 arrow:'M3 17h4v4H3zM5 17C5 5 11 5 21 5m-4-3 4 3-4 4',note:'M5 3h14q1 0 1 1v11l-6 6H5q-1 0-1-1V4q0-1 1-1ZM14 21v-6h6M8 8h8m-8 4h4',flag:'M5 21V4q4-2 8 0t7 0v10q-4 2-8 0t-7 0',
 layout:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',style:'M21 11a9 9 0 1 0-9 10c2 0 3-1 2-3s0-3 2-3h2q3 0 3-4ZM7.5 11a.7.7 0 1 1-1.4 0 .7.7 0 1 1 1.4 0Zm3.5-4a.7.7 0 1 1-1.4 0 .7.7 0 1 1 1.4 0Zm5 1a.7.7 0 1 1-1.4 0 .7.7 0 1 1 1.4 0Z',
 map:'M2 9h6v6H2zM16 3h6v6h-6zm0 12h6v6h-6zM8 12h4V6h4m-4 6v6h4',list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 fit:'M9 3H4a1 1 0 0 0-1 1v5m0 6v5q0 1 1 1h5m6 0h5q1 0 1-1v-5m0-6V4q0-1-1-1h-5M8 9h8v6H8z',full:'M8 3H3v5m13-5h5v5m-5 13h5v-5m-13 5H3v-5',small:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 9a3 3 0 1 1 4.7 2.5Q12 12.5 12 14m0 3h.01',
 file:'M5 3h10l5 5v13H5zM14 3v6h6M9 13h7m-7 4h5',copy:'M8 8h12v13H8zM4 16V3h11',cut:'M10 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM10 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM9 8l12 12M9 16 21 4',paste:'M8 5H5v16h14V5h-3M8 3h8v5H8zM9 12h6m-6 4h4',edit:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',image:'M3 4h18v16H3zM3 17l5-5 4 4 4-4 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6Zm0 0v14',calc:'M6 2.5h12q1.5 0 1.5 1.5v16q0 1.5-1.5 1.5H6q-1.5 0-1.5-1.5V4q0-1.5 1.5-1.5ZM8 7h8M8 11.5h.2m3.8 0h.2m3.8 0h.2M8 15h.2m3.8 0h.2m3.8 0v3.5M8 18.5h.2m3.8 0h.2',
 eq:'M3 6h8m-8 4h8m4-7 6 9m0-9-6 9M3 16h7m-3.5-3.5v7M14 17h7',chart:'M3 3v18h18M6 16q3-10 6-6t8-6',compass:'M14.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM10.5 7 4 21M13.5 7 20 21M3 12q8 10 18 0',bars:'M4 20v-8h4v8zm6 0V4h4v16zm6 0V8h4v12z',layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
 star:'m12 2 3 6 7 1-5 5 1.2 7-6.2-3.4L5.8 21 7 14 2 9l7-1z',heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z',light:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4zM10 21h4',target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5L21 3m-4 0h4v4',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2',pin:'M6 3h12l-2 3v5l4 4H4l4-4V6zM12 15v7',pen:'m3 21 1-5L17 3l4 4L8 20Zm1-5 4 4m6-14 4 4',alert:'M12 3 2 21h20zM12 9v5m0 3v.3',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
};
Object.assign(icons,{
open8:'M3 18V5q0-1 1-1h5l2 3h8q1 0 1 1v2M3 19l3-8h16l-3 9H3z',
newdir:'M3 6q0-2 2-2h4l2 3h8q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM9 13h6m-3-3v6',
parentFolder:'M3 6q0-2 2-2h4l2 3h8q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM12 17v-7m-3 3 3-3 3 3',
back8:'M20 12H4l7-7m-7 7 7 7',right8:'M9 5l7 7-7 7',
settings:'M4 6h3m5 0h8M4 18h8m5 0h3M12 6a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0ZM17 18a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0Z'
});
const icon=(name,cls='')=>'<svg viewBox="0 0 24 24" class="icon '+cls+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[name]||'')+'"/></svg>';
Object.assign(icons,{
 folder10:'M3 18V6a2 2 0 0 1 2-2h5l2.2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
 outfolder10:'M13 19H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v2m-7 3h7v7m0-7-7 7',
 frame10:'M9 4h6m5 5v6m-5 5H9M4 15V9M4 6a2 2 0 0 1 2-2m12 0a2 2 0 0 1 2 2m0 12a2 2 0 0 1-2 2M6 20a2 2 0 0 1-2-2',
 collapse10:'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 4v16m7-11-3 3 3 3',
 select10:'M19 11v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9m-6 6 3 3 9-10',
 arrow:'M9.5 14.5l5-5M12 6l1.4-1.4a4.3 4.3 0 1 1 6 6L17 13m-5 5-1.4 1.4a4.3 4.3 0 1 1-6-6L7 11',
 note:'M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v9.5l-6 6H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5ZM14 20v-4.5a1.5 1.5 0 0 1 1.5-1.5H20M8 8h8m-8 4h3',
 undo:'M9 5 3.5 10 9 15M4 10h9a7 7 0 0 1 7 7v1',
 redo:'M15 5l5.5 5-5.5 5m5-5h-9a7 7 0 0 0-7 7v1'
});
Object.assign(icons,{
 panel12:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM9 4v16M5.8 8.5h.5m-.5 3h.5',
 summary12:'M6 3h1.5q3.5 0 3.5 3.5v2q0 3.5 4.5 3.5Q11 12 11 15.5v2Q11 21 7.5 21H6M18 12h3',
 folder11:'M3 18V6q0-2 2-2h5l2.5 3H19q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3.5 10h17',
 filePlus11:'M13 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9l-6-6ZM13 3v6h6m-7 3v6m-3-3h6',
 import11:'M12 3v12m-5-5 5 5 5-5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 update11:'M6.5 19a9 9 0 1 1 11 0M12 21V8m-4 4 4-4 4 4',
 select11:'M7 3H4a1 1 0 0 0-1 1v3m0 3v3m0 3v3a1 1 0 0 0 1 1h3M10 3h3m3 0h3q1 0 1 1v3M10 10l11 4.5-5 1.5-1.5 5zM16 16l5 5',
 frame10:'M7 4h10q4 0 4 4v8q0 4-4 4H7q-4 0-4-4V8q0-4 4-4Z'
});
Object.assign(icons,{
 find14:'M17 10.5a6.8 6.8 0 1 1-13.6 0 6.8 6.8 0 1 1 13.6 0ZM15.2 15.4 21 21',
 center14:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v4m0 14v4M1 12h4m14 0h4M14.4 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0Z',
 arrow:'M8 17.5a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 1 1 5.4 0ZM21.4 6.5a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 1 1 5.4 0ZM5.4 14.8Q5.5 6.5 16 6.5M12 3.7l3.3 2.8-3 3.2',
 both14:'M9 9h6v6H9zM9 12H6Q5 12 5 9V6H2m7 6H6q-1 0-1 3v3H2m13-6h3q1 0 1-3V6h3m-7 6h3q1 0 1 3v3h3',
 left14:'M16 9h6v6h-6zM2 3h6v6H2zm0 12h6v6H2zM16 12h-4V6H8m4 6v6H8'
});
let box11=false;
function setBox11(on){
 finish();hidePop();prevTap={};cancelRel();
 if(on&&handMode)toolMode(false);
 if(on&&outline)view(false);
 box11=on;
 stage.classList.toggle('boxmode11',on);
 $('select11').classList.toggle('on',on);
 $('select11').setAttribute('aria-pressed',String(on));toolStatus10()
}
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon,e.className));
const mac=/Mac|iPhone|iPad/.test(navigator.platform),mod=mac?'⌘':'Ctrl+',shift=mac?'⇧':'Shift+';
const tools=[['select11','框选','拖动框选，松开后在右侧写概要'],['arrow','连线','选择两个主题，或从一个主题拖到另一个'],['note','备注',shift+'F4'],['flag','标记','点击主题上的标记可移除'],['summary12','概要','只加大括号，在外侧写概要'],['layout','布局','']];
$('tools').innerHTML=tools.map(t=>t?'<button id="'+t[0]+'" class="square" title="'+t[1]+(t[2]?' · '+t[2]:'')+'" aria-label="'+t[1]+'">'+icon(t[0])+'</button>':'<i class="divider"></i>').join('');

document.querySelectorAll('button[title]').forEach(b=>{if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',b.title.split(' · ')[0])});
const palettes=[
 ['缤纷','#4e8cf2','#16b5a2','#fa9346','#9368eb','#ef7095','#61b461'],
 ['海岸','#4589e6','#099cac','#47b5d8','#526fce','#798de5','#347c95'],
 ['秋日','#c55d4b','#e19631','#839959','#b34e70','#bd804e','#cd7351'],
 ['莫兰迪','#8c94b4','#83a29d','#c18e77','#9b83b5','#b6809b','#849e74'],
 ['墨色','#536279','#536279','#536279','#536279','#536279','#536279'],
 ['明快','#855ce9','#5067ee','#20aa95','#fa9243','#ec6984','#4da6ec']
];
const marks=['star','heart','book','checkCircle','light','flag','alert','target','clock','pin','calc','eq','chart','compass','bars','layers','pen','map','help','sun'];
const markNames='星标 喜欢 书本 完成 灵感 旗帜 注意 目标 时间 图钉 计算 方程 函数 几何 统计 分层 书写 导图 疑问 太阳'.split(' ');
const uid=()=>Math.random().toString(36).slice(2,11)+Date.now().toString(36).slice(-5);
const node=(text,props={})=>({id:uid(),text,kids:[],...props});
function fresh(root=node('中心主题')){
 return {id:uid(),name:'',root,theme:0,layout:'right',shape:'line',dots:true,edges:[],time:Date.now()};
}
function blank(){
 const d=fresh();d.shape='plain';d.dots=false;d.theme=5;d.layout='right';return d
}
function sample(){
 const root=node('初中函数');
 const first=node('函数类型',{slot:1,kids:['一次函数','反比例函数','二次函数'].map(s=>node(s))});
 const second=node('分析方法',{slot:0,kids:['画出图像','判断增减性','求交点坐标'].map(s=>node(s))});
 root.kids.push(first,second);
 const d=fresh(root);d.layout='right';d.shape='plain';d.dots=false;d.theme=5;
 d.frames=[{id:uid(),kind:'summary',side:1,boxed:true,ids:first.kids.map(n=>n.id),title:'比较图像与性质'}];
 return d
}









const title=d=>d.name||d.root.text.replace(/\s+/g,' ').slice(0,60)||'未命名导图';
const clone=o=>JSON.parse(JSON.stringify(o));
const walk=(n,fn,p=null,l=0)=>{fn(n,p,l);for(let k of n.kids)walk(k,fn,n,l+1)};
const stage=$('stage'),world=$('world'),editor=$('editor'),pop=$('pop'),dlg=$('dialog'),paper=$('paper');
const pref='zhitu.web.v1.',key=pref+'last';
const images=new Map();
let doc,sel=[],past=[],future=[],fileHandle=null,dict=new Map(),geom=new Map(),bounds={},camera={x:0,y:0,z:1},outline=false,editing=null,relation=null,notice,savedRaw=null,storageOK=true,drag=null,fitMode=true,clipboard=null,busy=false;
const cur=()=>dict.get(sel[sel.length-1])?.n||root16();
const info=n=>dict.get(n.id);
// The center and each floating topic own distinct trees. A floating root has no parent.
const isFloating=n=>Number.isFinite(n?.fx)&&Number.isFinite(n?.fy);
const rootsOf=d=>[d.root,...(d.floating||[])];
function walkPage(d,fn){for(const root of rootsOf(d))walk(root,fn)}
function coordsOk(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=1e7&&Math.abs(y)<=1e7}
function siblingSpot(n){
 const g=geom.get(n.id),x=n.fx;
 let y=n.fy+Math.max(78,(g?.sub||g?.h||48)/2+50);
 const occupied=(doc.floating||[]).filter(t=>Math.abs(t.fx-x)<Math.max(150,(g?.w||130)/2+70)).sort((a,b)=>a.fy-b.fy);
 for(const t of occupied){
  const gap=(geom.get(t.id)?.sub||46)/2+50;
  if(Math.abs(t.fy-y)<gap)y=t.fy+gap+5
 }
 return {x,y}
}
function addFloating(spot){
 finish();cancelRel();hidePop();
 if(dict.size>=10000)return toast('导图已到编辑上限，请拆分为多张图');
 if(!coordsOk(spot.x,spot.y))return toast('请在导图范围内添加主题');
 const prior=snapshot(),n=node('浮动主题',{fx:spot.x,fy:spot.y,slot:doc.floating.length%6});
 doc.floating.push(n);sel=[n.id];fitMode=false;index();draw();edit(n,undefined,prior)
}
function detachTopic(n){
 const p=info(n)?.p,g=geom.get(n.id);
 if(!p||!g||outline)return;
 const fx=g.x,fy=g.y;
 fitMode=false;
 change(()=>{
  const at=p.kids.indexOf(n);p.kids.splice(at,1);
  n.fx=fx;n.fy=fy;
  if(n.slot===undefined)n.slot=doc.floating.length%6;
  doc.floating.push(n);sel=[n.id]
 },{reveal:false});
 toast('已转为浮动主题，可拖到任意位置')
}
function backFromFloat(n){
 const {box,prior}=editing,at=doc.floating.indexOf(n);
 const prev=doc.floating[at-1]?.id;
 editing=null;box.onblur=null;box.hidden=true;box.blur();
 if(prior)restorePageState(prior);
 else{
  const snap=snapshot();
  n.kids.forEach((k,i)=>{
   const b=geom.get(k.id);
   k.fx=b?.x??n.fx;k.fy=b?.y??(n.fy+i*78)
  });
  doc.floating.splice(at,1,...n.kids);
  doc.edges=doc.edges.filter(e=>e.a!==n.id&&e.b!==n.id);sel=[];index();checkpoint(snap)
 }
 const target=dict.get(prev)?.n;
 if(target)sel=[target.id];draw();
 if(target){
  edit(target);if(!editing)return;const t=editing.box;t.setSelectionRange(t.value.length,t.value.length);editing.freshBack=true
 }
}
function connectPage(root,exp=false){
 let str=connect(root);
 for(const n of doc.floating||[]){
  const g=geom.get(n.id);if(g===root||!g?.kids.length)continue;
  const path=connect(g);
  str+=exp?path:'<g data-float-wire="'+n.id+'">'+path+'</g>'
 }
 return str
}
// Only move the SVG groups of the affected topics until pointer-up. No history writes on move.
function startFloatDrag(d){
 d.kind='floating';d.nodes=[];d.lines=[];d.roots=d.ns.filter(isFloating);
 d.zoom=camera.z;
 const collect=g=>{
  if(!g)return;
  nodeEls.get(g.id)?.classList.add('onLift');d.nodes.push({g,el:nodeEls.get(g.id),x:g.x,y:g.y});g.kids.forEach(collect)
 };
 for(const n of d.roots){
  collect(geom.get(n.id));
  const line=wires.querySelector('[data-float-wire="'+n.id+'"]');
  if(line)d.lines.push(line)
 }
}
function previewFloatDrag(d,dx,dy){
 d.dx=dx/d.zoom;d.dy=dy/d.zoom;
 if(d.frame)return;
 d.frame=requestAnimationFrame(()=>{
  d.frame=0;if(drag!==d)return;
  for(const {el,x,y,g} of d.nodes){
   const nx=x+d.dx,ny=y+d.dy;
   el?.setAttribute('transform','translate('+nx+' '+ny+')');g.x=nx;g.y=ny
  }
  for(const line of d.lines)line.setAttribute('transform','translate('+d.dx+' '+d.dy+')');
  if(doc.frames?.length){const keep={...bounds};drawFrameLayers18(true);bounds=keep}
  if(doc.edges.length){
   const oldBounds={...bounds};edgesLayer.innerHTML=relationships(false);bounds=oldBounds
  }
 })
}
function clearFloatPreview(d){
 if(d.frame)cancelAnimationFrame(d.frame);
 for(const {g,el,x,y} of d.nodes){
  el?.classList.remove('onLift');g.x=x;g.y=y;el?.setAttribute('transform','translate('+x+' '+y+')')
 }
 for(const line of d.lines)line.removeAttribute('transform');
 if(doc.edges.length)edgesLayer.innerHTML=lastEdges
 if(doc.frames?.length)drawFrameLayers18(true);
}
function index(){
 dict=new Map();
 for(const t of rootsOf(doc))walk(t,(n,p,l)=>dict.set(n.id,{n,p,l,tree:t}),null,t===doc.root?0:1);
 if(doc.frames?.length)doc.frames=cleanFrames10(doc.frames);
 sel=sel.filter(id=>dict.has(id));
}
function toast(s,ms=2200){clearTimeout(notice);$('toast').textContent=s;$('toast').hidden=false;notice=setTimeout(()=>$('toast').hidden=true,ms)}
let diskVersion=null;
function unsavedPictures(d){return imageKeys(d).some(k=>imageWait.has(k)||imageErrors.has(k))}
function mediaSafe(d){return imageKeys(d).every(k=>images.has(k)&&!imageWait.has(k)&&!imageErrors.has(k))}
function showState(){fileStatus()}
function changedElsewhere(old){
 if(!old||old===savedRaw)return false;
 if(!savedRaw)return true;
 try{return bookVersion(JSON.parse(old))!==bookVersion(JSON.parse(savedRaw))}catch{return true}
}
function persist(){
 let conflict=false;
 try{
  const old=localStorage.getItem(pref+doc.id);
  if(changedElsewhere(old)){doc.id=uid();doc.name=title(doc)+' · 副本';fileHandle=null;conflict=true}
  doc.time=Date.now();
  const body=JSON.stringify(doc);localStorage.setItem(pref+doc.id,body);savedRaw=body;
  localStorage.setItem(key,doc.id);storageOK=true;
  if(conflict){past=[];future=[];toast('其他窗口修改过原图，当前修改已另存为副本',4000)}
 }catch(e){if(storageOK)toast('本机草稿空间不可用，请点击「保存」存到文件',5000);storageOK=false}
 showState();updateList10()
}
function sync(){
 paintBooks();drawTabs();
 modeUI();toolStatus10();world.classList.toggle('multi',sel.length>1);
 document.title=title(doc)+' · 枝图';
 $('arrow').classList.toggle('on',!!relation);$('hint').hidden=!relation;
 $('outlineView').hidden=!outline;stage.hidden=outline;updateMode15();
 stage.classList.toggle('rel',!!relation);stage.classList.toggle('dots',doc.dots);
}
// One book owns the document name and disk binding. Only the current sheet is exposed to the editor.
const pageMemory=new Map(),tabs=$('tabs');
let tabStamp='',movingPage='',removedPage=null;
function initPages(d){
 if(!d.pageId)d.pageId=uid();
 if(!Array.isArray(d.floating))d.floating=[];
 if(typeof d.pageLabel!=='string')d.pageLabel='';
 if(!Array.isArray(d.sheets))d.sheets=[];
 for(const p of d.sheets)if(!Array.isArray(p.floating))p.floating=[];
 if(!Array.isArray(d.pageOrder))d.pageOrder=[d.pageId];
 return d
}
function pagePart(d){
 const {pageId,pageLabel,root,theme,layout,shape,dots,columns,edges}=d;
 return {pageId,pageLabel,root,theme,layout,shape,dots,columns,edges,floating:d.floating||[],frames:d.frames||[]}
}
function allPages(d=doc){
 if(!d.sheets?.length)return [d];
 const byId=new Map(d.sheets.map(k=>[k.pageId,k]));byId.set(d.pageId,d);
 return d.pageOrder.map(id=>byId.get(id))
}
function pageName(d){return d.pageLabel||d.root.text.replace(/\s+/g,' ').trim().slice(0,80)||'未命名分页'}
function bookVersion(d){return JSON.stringify([d.id,d.name,allPages(d).map(pagePart)])}
function pageState(){return JSON.stringify(pagePart(doc))}
function restorePageState(s){Object.assign(doc,{columns:undefined,frames:[]},JSON.parse(s.v));sel=s.sel;index()}
function choosePage(d,id){
 const at=d.sheets.findIndex(p=>p.pageId===id);
 if(at<0)return false;
 const next=d.sheets[at];d.sheets[at]=pagePart(d);Object.assign(d,{columns:undefined,floating:[],frames:[]},next);return true
}
function initBook(d,known){
 prevTap={};pageMemory.clear();removedPage=null;tabStamp='';movingPage='';initPages(d);
 if(known)try{choosePage(d,localStorage.getItem(pref+'page.'+d.id))}catch{}
 $('outlineView').scrollTop=0;paper.scrollLeft=0
}

// Draft-local UI state is never written into .zhitu files.
function independent17(src){
 const d=clone(src),pages=allPages(d);
 d.id=uid();
 for(const p of pages){
  p.pageId=uid();
  const remap=new Map();
  walkPage(p,n=>{const old=n.id;n.id=uid();remap.set(old,n.id)});
  p.edges=(p.edges||[]).map(e=>({...e,id:uid(),a:remap.get(e.a),b:remap.get(e.b)}));
  p.frames=cleanFrames10(p.frames,remap)
 }
 d.pageOrder=pages.map(p=>p.pageId);return d
}
function resumeKey17(d=doc){return 'zt.resume17.'+d.id+'.'+d.pageId}
function saveReading17(){
 if(!doc||scoped16()||!activeBook||!dict.size)return;
 try{
  let at=-1,i=0;const closed=[];
  const current=sel.at(-1);
  for(const [id,r] of dict){
   if(id===current)at=i;
   if(folds15.has(id)&&r.n.kids.length)closed.push(i);i++
  }
  const view={list:outline,y:outline?outline15.scrollTop:(listScroll15.get(doc.pageId)?.y||0),at,closed,count:i};
  localStorage.setItem(resumeKey17(),JSON.stringify(view))
 }catch{}
}
function revealParents17(id){
 if(!id||!dict.has(id))return;
 for(let p=dict.get(id).p;p;p=info(p).p)if(p.fold){peekingPage14=doc.pageId;peek14.add(p.id)}
}
function recallReading17(restoreMode=true){
 try{
  const v=JSON.parse(localStorage.getItem(resumeKey17()));
  if(!v||v.count!==dict.size||!Array.isArray(v.closed))return false;
  const nodes=[...dict.keys()];
  if(restoreMode)outline=v.list===true;
  for(const id of nodes)folds15.delete(id);
  for(const i of v.closed)if(nodes[i])folds15.add(nodes[i]);
  const id=nodes[v.at];sel=id?[id]:[];
  listScroll15.set(doc.pageId,{y:Math.max(0,Number(v.y)||0),selected:id});
  if(id&&outline)expandTo15(id);
  if(!outline)revealParents17(id);
  return true
 }catch{return false}
}
function preservePageKeys17(d,raw){
 if(!raw)return;
 try{
  const old=initPages(JSON.parse(raw)),before=allPages(old),now=allPages(d);
  if(old.id!==d.id||now.length!==before.length||new Set(before.map(p=>p.pageId)).size!==now.length)return;
  if(!before.every(p=>typeof p.pageId==='string'&&/^[a-z0-9]{5,48}$/i.test(p.pageId)))return;
  now.forEach((p,i)=>p.pageId=before[i].pageId);
  d.pageOrder=now.map(p=>p.pageId);
  choosePage(d,localStorage.getItem(pref+'page.'+d.id))
 }catch{}
}
async function matchSource17(handle,file){
 // Only reuse the same closed draft for an unchanged, verified file handle.
 const prefix=singleKey14('');let ids=[];
 try{ids=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&localStorage.getItem(k)==='saved').map(k=>k.slice(prefix.length)).filter(id=>!findBook(id)&&!fileJobs.has(id)&&localStorage.getItem(pref+id))}catch{}
 for(const id of ids){
  try{
   const source=singles14.get(id)||await ztInstaller.store(singleKey14(id));
   if(!source?.handle||source.stamp!==fileStamp9(file)||!(await source.handle.isSameEntry(handle)))continue;
   const raw=localStorage.getItem(pref+id);
   if(raw&&JSON.parse(raw).id===id&&localStorage.getItem(singleKey14(id))==='saved'&&!fileJobs.has(id))return {raw,id}
  }catch{}
 }
 return null
}


function rememberActive(){try{localStorage.setItem(pref+'page.'+doc.id,doc.pageId)}catch{}}
function updateBook(){remember16();persist();rememberActive();autoSave();sync()}
function openPage(id){
 if(!id||id===doc.pageId||!doc.pageOrder.includes(id))return;
 if(lens16)leave16();
 prevTap={};
 finish();hidePop();cancelRel();
 saveReading17();clearPeek14();rememberList15();stashView12();pageMemory.set(doc.pageId,{camera:{...camera},sel:[...sel],past,future,outline,fitMode,scroll:$('outlineView').scrollTop,left:paper.scrollLeft});
 if(!choosePage(doc,id))return;
 const m=pageMemory.get(id);pageMemory.delete(id);
 sel=m?.sel||[doc.root.id];past=m?.past||[];future=m?.future||[];
 camera=m?.camera||{x:0,y:0,z:1};fitMode=m?.fitMode??true;
 index();if(!m)recallReading17(false);else if(!outline)revealParents17(sel.at(-1));draw();
 if(outline){outline15.scrollTop=listScroll15.get(doc.pageId)?.y||0;if(!search14.hidden)showRow15(cur().id)}
 else if(fitMode&&!recallView12())fit();
 rememberActive()
}
function pageAt(offset){
 const ids=doc.pageOrder;
 openPage(ids[(ids.indexOf(doc.pageId)+offset+ids.length)%ids.length])
}
function insertPage(page,at){
 if(!doc.name)doc.name=title(doc);
 doc.sheets.push(pagePart(page));doc.pageOrder.splice(at,0,page.pageId);
 openPage(page.pageId);updateBook()
}
function addPage(){
 finish();hidePop();
 let i=doc.pageOrder.length+1;const used=new Set(allPages().map(pageName));
 while(used.has('分页 '+i))i++;
 const fallback='分页 '+i;
 form('新建分页',fallback,v=>{
  const d=initPages(blank());d.root.text=v||fallback;insertPage(d,doc.pageOrder.length)
 },false,[],'输入分页名，例如「初二数学」。新页会以它为中心主题。')
}
function renamePage(){
 finish();const old=pageName(doc),id=doc.pageId;
 const linked=!doc.pageLabel&&doc.root.text===old&&old.length<=80;
 const hint=linked?'同时修改中心主题':'只修改底部标签，留空跟随中心主题。';
 form('重命名分页',old,v=>{
  if(doc.pageId!==id)return;
  const link=linked&&$('linkTitle').checked;
  if(link&&v&&old!==v&&!doc.name&&old!=='中心主题')doc.name=title(doc);
  change(()=>{if(link&&v){doc.root.text=v;doc.pageLabel=''}else doc.pageLabel=v===doc.root.text?'':v})
 },false,[],linked?'':hint);
 if(linked)$('field').insertAdjacentHTML('afterend','<label class="syncTitle"><input id="linkTitle" type="checkbox" checked> '+hint+'</label>')
}
function copyPage(){
 finish();const d=clone(pagePart(doc)),ids=new Map();
 d.pageId=uid();d.pageLabel=pageName(doc).slice(0,71)+' · 副本';
 walkPage(d,n=>{const key=uid();ids.set(n.id,key);n.id=key});
 d.edges=d.edges.map(e=>({...e,id:uid(),a:ids.get(e.a),b:ids.get(e.b)}));
 d.frames=cleanFrames10(d.frames,ids);
 insertPage(d,doc.pageOrder.indexOf(doc.pageId)+1)
}
function reorderPage(id,to){
 const ids=doc.pageOrder,at=ids.indexOf(id);
 if(at<0||at===to||to<0||to>=ids.length)return;
 ids.splice(at,1);ids.splice(to,0,id);updateBook()
}
function deletePage(){
 finish();const id=doc.pageId,ids=doc.pageOrder,at=ids.indexOf(id);
 if(ids.length<2)return toast('至少保留一个分页');
 modal('删除分页','<p>删除「'+esc(pageName(doc))+'」及其中的 '+dict.size+' 个主题？其他分页会保留。</p>',[['取消'],['删除分页',()=>{
  if(doc.pageId!==id||ids.length<2)return;
  remember16('删除分页前');if(removedPage)pageMemory.delete(removedPage.data.pageId);
  openPage(ids[at+1]||ids[at-1]);
  removedPage={data:doc.sheets.find(p=>p.pageId===id),at};
  doc.sheets=doc.sheets.filter(p=>p.pageId!==id);ids.splice(at,1);updateBook();
 },'danger']])
}
function recoverPage(){
 if(!removedPage)return;
 const {data,at}=removedPage;removedPage=null;insertPage(data,Math.min(at,doc.pageOrder.length))
}
function pageMenu(el){
 finish();const ids=doc.pageOrder,at=ids.indexOf(doc.pageId);
 let html=section('第 '+(at+1)+' 页 / 共 '+ids.length+' 页')+row('rename','重命名分页','edit','双击')+row('copy','复制分页','copy');
 if(at>0)html+=row('left','向左移动','backPage');
 if(at<ids.length-1)html+=row('right','向右移动','right');
 if(removedPage)html+='<hr>'+row('recover','恢复上次删除的分页','undo');
 if(ids.length>1)html+='<hr>'+row('delete','删除分页','trash','',false,'danger');
 menu(el,html,cmd=>({rename:renamePage,copy:copyPage,delete:deletePage,recover:recoverPage,left:()=>reorderPage(doc.pageId,at-1),right:()=>reorderPage(doc.pageId,at+1)})[cmd]?.(),'pagesMenu')
}
function showCurrentTab(){
 const active=tabs.querySelector('[aria-selected=true]');if(!active)return;
 const x=active.offsetLeft-tabs.scrollLeft,w=active.offsetWidth;
 if(x<0)tabs.scrollLeft+=x;
 else if(x+w>tabs.clientWidth)tabs.scrollLeft+=x+w-tabs.clientWidth
}
function drawTabs(){
 const pages=allPages(),stamp=JSON.stringify([doc.pageId,pages.map(p=>[p.pageId,pageName(p)])]);
 if(stamp===tabStamp)return;tabStamp=stamp;
 const oldTabs=new Map(Array.from(tabs.children,t=>[t.dataset.pid,t]));
 pages.forEach((d,i)=>{
  const id=d.pageId,text=pageName(d),active=d===doc;
  let tab=oldTabs.get(id);
  if(!tab){
   tab=document.createElement('button');tab.type='button';tab.draggable=true;tab.dataset.pid=id;tab.setAttribute('role','tab');
   tab.innerHTML='<span class="tabText"></span>';
   tab.onclick=()=>{tab.blur();openPage(id)};
   tab.ondblclick=()=>{openPage(id);renamePage()};
   tab.oncontextmenu=e=>{e.preventDefault();openPage(id);pageMenu(tab)};
   tab.ondragstart=e=>{movingPage=id;e.dataTransfer.setData('application/x-zhitu-page',id);e.dataTransfer.effectAllowed='move';tab.classList.add('lifting')};
   tab.ondragover=e=>{
    if(movingPage&&movingPage!==id){
     e.preventDefault();e.dataTransfer.dropEffect='move';
     tab.classList.add(doc.pageOrder.indexOf(movingPage)<doc.pageOrder.indexOf(id)?'afterTab':'beforeTab')
    }
   };
   tab.ondragleave=()=>tab.classList.remove('beforeTab','afterTab');
   tab.ondrop=e=>{if(movingPage){e.preventDefault();reorderPage(movingPage,doc.pageOrder.indexOf(id));endTabMove()}};
   tab.ondragend=endTabMove
  }
  oldTabs.delete(id);tab.querySelector('.tabText').textContent=text;
  tab.title=text+' · 双击重命名，右键管理，拖动排序';tab.setAttribute('aria-label',text);
  tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
  if(tabs.children[i]!==tab)tabs.insertBefore(tab,tabs.children[i]||null)
 });
 oldTabs.forEach(t=>t.remove());
 showCurrentTab()
}
function endTabMove(){movingPage='';for(const b of tabs.children)b.classList.remove('beforeTab','afterTab','lifting')}
tabs.addEventListener('wheel',e=>{
 if(e.ctrlKey||tabs.scrollWidth<=tabs.clientWidth)return;
 e.preventDefault();tabs.scrollLeft+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?18:1)
},{passive:false});
tabs.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){pageAt(e.key==='ArrowLeft'?-1:1);tabs.querySelector('[aria-selected=true]').focus()}
 else if(e.key==='F2')renamePage();
 else if(e.key==='Enter'||e.key===' ')pageMenu(e.target);
 else if(e.key==='Tab'){e.stopPropagation();return}
 else return;
 e.preventDefault();e.stopPropagation()
});

$('pageAdd').onclick=e=>{e.currentTarget.blur();addPage()};
window.addEventListener('resize',showCurrentTab);
// A file owns all its sheets, history, current view, and local save target.
const opened=[],rail=$('bookTabs'),sessionKey=pref+'opened.v8';
let activeBook=null,railStamp='',hoverBook=null,readingMany=false,restoreList=null;
const findBook=id=>opened.find(b=>b.d.id===id);
function rememberBooks(){
 try{sessionStorage.setItem(sessionKey,JSON.stringify({ids:opened.map(b=>b.d.id),active:doc.id}))}catch{}
}
function restoreBooks(){
 if(!restoreList||restoreList.active!==doc.id||!Array.isArray(restoreList.ids))return;
 const items=[];
 for(const id of new Set(restoreList.ids)){
  if(id===doc.id){items.push(activeBook);continue}
  try{
   const raw=localStorage.getItem(pref+id),d=JSON.parse(raw);
   if(d?.id===id&&Array.isArray(d.root?.kids)){
    initPages(d);choosePage(d,localStorage.getItem(pref+'page.'+id));
    items.push({d,cold:true,savedRaw:raw})
   }
  }catch{}
 }
 if(items.includes(activeBook)){opened.splice(0,opened.length,...items);paintBooks();if(fitMode)fit()}
 restoreList=null
}
function leaveBook(){
 if(lens16)leave16();
 if(!search14.hidden)closeFind14(false);clearPeek14();cancelRel();
 if(activeBook){saveReading17();rememberList15();stashView12()}
 finish();hidePop();cancelRel();prevTap={};points.clear();pinch=null;release();
 if(!activeBook)return;
 Object.assign(activeBook,{sel,past,future,fileHandle,diskVersion,storageOK,savedRaw,outline,camera:{...camera},fitMode,removedPage,
  pageMemory:new Map(pageMemory),scroll:$('outlineView').scrollTop,left:paper.scrollLeft,width:stage.clientWidth,height:stage.clientHeight});
 rememberActive()
}
function activateBook(b){
 if(!b||!opened.includes(b))return false;
 if(b===activeBook){hidePop();return true}
 leaveBook();activeBook=b;doc=b.d;
 sel=b.sel||[];past=b.past||[];future=b.future||[];fileHandle=b.fileHandle||null;diskVersion=b.diskVersion??null;
 storageOK=b.storageOK!==false;savedRaw=b.savedRaw||null;outline=!!b.outline;
 camera=b.camera?{...b.camera}:{x:0,y:0,z:1};fitMode=b.fitMode??true;
 pageMemory.clear();for(const [id,m] of b.pageMemory||[])pageMemory.set(id,m);
 b.pageMemory=null;removedPage=b.removedPage||null;tabStamp='';movingPage='';
 try{localStorage.setItem(key,doc.id)}catch{}
 index();const resumed=b.cold&&recallReading17();if(!outline)revealParents17(sel.at(-1));draw();showState();
 if(outline){$('outlineView').scrollTop=resumed?(listScroll15.get(doc.pageId)?.y||0):(b.scroll||0);paper.scrollLeft=b.left||0}
 else if((!b.camera&&!recallView12())||(fitMode&&(stage.clientWidth!==b.width||stage.clientHeight!==b.height)))fit();
 if(b.cold||!imageReady(doc))restoreImages(doc);b.cold=false;
 if(!sideBusy10&&!removing9&&parentOfActive10())renderSide10();
 scheduleCheck13();
 return true
}
function switchDoc(d,known=false,existingRaw=null){
 const old=findBook(d.id);if(old)return activateBook(old);
 leaveBook();activeBook={d};opened.push(activeBook);outline=false;doc=d;sel=[];past=[];future=[];fileHandle=null;diskVersion=null;
 savedRaw=known?JSON.stringify(d):existingRaw;initBook(d,known);
 index();if(known||existingRaw)recallReading17();persist();draw();
 if(outline)outline15.scrollTop=listScroll15.get(doc.pageId)?.y||0;
 else if(!recallView12())fit();
 restoreImages(d);fileStatus();return true
}
function bookUnsafe(b){
 if(b.cold)return false;
 const current=b===activeBook;
 return (!(current?storageOK:b.storageOK)||unsavedPictures(b.d))&&(current?diskVersion:b.diskVersion)!==bookVersion(b.d)
}
function closeBook(b,deleted=false){
 if(!b||!opened.includes(b))return;
 finish();hidePop();
 if(!deleted&&bookUnsafe(b))return toast('这份导图尚未安全保存，请先保存再关闭。',4000);
 const i=opened.indexOf(b);
 if(b===activeBook){
  if(opened.length>1)activateBook(opened[i+1]||opened[i-1]);
  else switchDoc(blank())
 }
 opened.splice(opened.indexOf(b),1);paintBooks();
 if(deleted)try{localStorage.removeItem(pref+'page.'+b.d.id)}catch{}
 if(fitMode&&!outline&&opened.length===1)fit()
}
function cycleBook(delta){
 if(opened.length>1)activateBook(opened[(opened.indexOf(activeBook)+delta+opened.length)%opened.length])
}
function exposeBook(){
 const t=rail.querySelector('.bookActive');if(!t)return;
 const a=t.getBoundingClientRect(),bounds=rail.getBoundingClientRect();
 if(a.left<bounds.left)rail.scrollLeft+=a.left-bounds.left;
 else if(a.right>bounds.right)rail.scrollLeft+=a.right-bounds.right
}
function bookName(b){
 const bind=getBinding(b.d);
 return b.d.name||bind?.base||b.filename||title(b.d)
}
function paintBooks(){
 if(!activeBook||!document.body)return;
 const names=opened.map(bookName),fingerprint=JSON.stringify([doc.id,opened.map((b,i)=>[b.d.id,names[i]])]);
 if(railStamp===fingerprint)return;
 railStamp=fingerprint;rememberBooks();active10();updateList10();
 const multi=opened.length>1;
 document.body.classList.toggle('multiBook',multi);$('bookBar').hidden=!multi;
 $('bookCount').textContent=opened.length;
 if(!multi){rail.replaceChildren();return}
 const duplicates=new Set(names.filter((n,i)=>names.indexOf(n)!==i)),taken=new Map();
 const remain=new Set(rail.children);
 opened.forEach((b,i)=>{
  const n=names[i],binding=getBinding(b.d),folder=duplicates.has(n)&&binding?.base?pathFor(home,binding).at(-1)||home.handle.name:'';
  const base=folder?n+' · '+folder:n,count=(taken.get(base)||0)+1;taken.set(base,count);
  const name=count===1?base:base+' · '+count,active=b===activeBook;
  let t=b.tab;
  if(!t){
   t=document.createElement('div');b.tab=t;
   t.innerHTML='<button class="bookGo" role="tab">'+'<span class="short"></span></button><button class="bookClose">'+icon('x','sm')+'</button>';
   const btn=t.firstChild;
   btn.onclick=()=>{btn.blur();activateBook(b)};
   t.lastChild.onclick=()=>closeBook(b);
   t.onauxclick=e=>{if(e.button===1){e.preventDefault();closeBook(b)}}
  }
  const btn=t.firstChild,close=t.lastChild;
  t.className='book'+(active?' bookActive':'');btn.tabIndex=active?0:-1;
  btn.setAttribute('aria-selected',String(active));btn.setAttribute('aria-label',name);
  btn.title=binding?.base?bindingLabel(home,binding)+' / '+binding.base+'.zhitu':name;
  if(btn.lastChild.textContent!==name)btn.lastChild.textContent=name;
  close.title='关闭 '+name;close.setAttribute('aria-label',close.title);
  remain.delete(t);if(rail.children[i]!==t)rail.insertBefore(t,rail.children[i]||null)
 });
 for(const old of remain)old.remove();exposeBook()
}
rail.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&rail.scrollWidth>rail.clientWidth){
  e.preventDefault();rail.scrollLeft+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?20:1)
 }
},{passive:false});
rail.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
  e.preventDefault();e.stopPropagation();
  if(e.key==='Home'||e.key==='End')activateBook(opened[e.key==='Home'?0:opened.length-1]);else cycleBook(e.key==='ArrowRight'?1:-1);
  rail.querySelector('.bookActive .bookGo')?.focus()
 }else if(!e.ctrlKey&&!e.metaKey)e.stopPropagation()
});
$('bookMenu').onclick=()=>menu($('bookMenu'),section('已打开 · '+opened.length)+opened.map((b,i)=>row('b'+i,bookName(b),'map','',b===activeBook)).join(''),cmd=>activateBook(opened[Number(cmd.slice(1))]),'docs');
$('bookTabs').addEventListener('contextmenu',e=>{const t=e.target.closest('.book');if(t){e.preventDefault();const b=opened.find(k=>k.tab===t);if(b){activateBook(b);docMenu(t.firstChild)}}});
window.addEventListener('resize',exposeBook);
function launch(){
 let old;
 try{old=JSON.parse(localStorage.getItem(pref+localStorage.getItem(key)));if(old&&!old.root?.kids)old=null}catch{}
 if(!old)switchDoc(sample());
 else switchDoc(old,true)
}
function snapshot(){return {v:pageState(),sel:[...sel]}}
function checkpoint(before){
 remember16();
 past.push(before);if(past.length>100)past.shift();
 while(past.length>3&&past.length*before.v.length>12000000)past.shift();
 future=[];persist();autoSave()
}
function change(fn,opts={}){
 const before=snapshot();fn();index();
 doc.edges=doc.edges.filter(e=>dict.has(e.a)&&dict.has(e.b));
 if(pageState()!==before.v)checkpoint(before);
 if(opts.fit)fitMode=true;
 draw();if(opts.fit&&!outline)fit();else if(opts.reveal!==false&&sel.length){refitIfNeeded();reveal()}
}
function refitIfNeeded(){
 if(!fitMode||outline)return;
 const {x,y,z}=camera,{left,right,top,bottom}=bounds,W=stage.clientWidth,H=stage.clientHeight;
 if(x+left*z<25||x+right*z>W-25||y+top*z<80||y+bottom*z>H-70){
  const old={...camera};fit();
  if(camera.z<Math.min(.58,old.z)){camera=old;fitMode=false;transform()}
 }
}
function step(back){
 finish();cancelRel();const from=back?past:future,to=back?future:past;if(!from.length)return;
 to.push(snapshot());const snap=from.pop();restorePageState(snap);persist();autoSave();draw();reveal()
}
function sideFor(n){return doc.layout==='right'?1:doc.layout==='left'?-1:n.side===-1?-1:1}
function decorate(n,side){
 const siblings=doc.root.kids.filter(c=>c!==n),balance=siblings.reduce((v,c)=>v+(c.side===-1?-1:1),0);
 n.side=side||(balance>0?-1:1);
 if(!Number.isInteger(n.slot)){
  const slots=[0,0,0,0,0,0];siblings.forEach(c=>slots[(c.slot||0)%6]++);
  n.slot=slots.indexOf(Math.min(...slots))
 }
}
function family(n){let t=n;while(info(t)?.p&&info(t).p!==doc.root)t=info(t).p;return t}
function color(n){
 let a=n;while(a&&a!==doc.root){if(a.color)return a.color;if(!info(a).p||info(a).p===doc.root)return palettes[doc.theme][1+(a.slot||0)%6];a=info(a).p}
 return doc.root.color||(doc.shape==='plain'?'#040407':'#37345f')
}
function mix(h,r,t=255){let v=parseInt(h.slice(1),16);return '#'+[16,8,0].map(i=>Math.round(((v>>i)&255)*(1-r)+t*r).toString(16).padStart(2,'0')).join('')}
const font='-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const ctx=document.createElement('canvas').getContext('2d');
const measured=new WeakMap();
function measure(n,level){
 const signature=[level,n.bold,n.mark,!!n.note,doc.columns,doc.shape,n.picture?.key,n.picture?.width].join(':');
 let saved=measured.get(n);
 if(!saved||saved.signature!==signature||saved.text!==n.text){
  saved={signature,text:n.text,base:metrics(n,level)};
  measured.set(n,saved)
 }
 return {...saved.base,c:color(n),kids:[],x:0,y:0,side:0}
}
function metrics(n,level){
 const plain=doc.shape==='plain';
 const fs=level===0?(plain?28:24):level===1?(plain?22:18):16,lh=Math.ceil(fs*(plain?1.35:1.47)),weight=level===0?(n.bold?800:700):level===1?(n.bold?800:plain?700:600):n.bold?700:400;
 const max=level===0?Math.min(760,fs*24):fs*(doc.columns||38);
 ctx.font=weight+' '+fs+'px '+font;
 let lines=[],w=0;
 const fastWidths=new Map();
 for(let part of n.text.split('\n')){
  if(part&&part.length<=240){
   const width=ctx.measureText(part).width;
   if(width<=max+.6){lines.push(part);fastWidths.set(part,width);continue}
  }
  let line='';
  for(let s of part.match(/[a-zA-Z0-9_.'-]{1,14}|./gu)||[]){
   if(line&&ctx.measureText(line+s).width>max+.6){
    if(/^[，。？！、：；）】》」”]/u.test(s)&&Array.from(line).length>2){
     const buf=Array.from(line),last=buf.pop();lines.push(buf.join('').trimEnd());line=last
    }else{lines.push(line.trimEnd());line='';if(!s.trim())continue}
   }
   line+=s;
  }
  lines.push(line||' ');
 }
 for(let t of lines)w=Math.max(w,fastWidths.get(t)??ctx.measureText(t).width);
 const symbol=n.mark?fs+11:0,ann=n.note?23:0;
 const p=n.picture,pw=p?Math.min(p.width,Math.max(60,850*p.w/p.h)):0,ph=p?Math.min(850,pw*p.h/p.w):0;
 const width=Math.max(pw+(p?24:0),level===0?155:plain?32:level===1?132:111,Math.ceil(w)+symbol+ann+(level===0?52:level===1?(plain?42:36):24));
 if(!n.text&&p&&!n.note&&!n.mark)lines=[];
 const height=ph+(ph&&lines.length?8:0)+lines.length*lh+(level===0?36:level===1?(plain?18:24):doc.shape==='box'?13:11);
 return {n,id:n.id,level,fs,lh,weight,lines,symbol,ann,pw,ph,max,textWidth:w,w:width,h:height}
}
// Search is transient. Looking at a collapsed descendant never changes the saved document.
const search14=$('search14'),query14=$('query14'),findBtn14=$('find14');
let matches14=[],hit14=-1,searchTimer14,searchRun14=0,searchBook14=null,peek14=new Set(),peekingPage14=null;

// A temporary reading view. It only filters preview layout, never the source tree.
let lens16=null;
const bar16=$('reader16');
function scoped16(){return !!lens16&&doc===lens16.book&&lens16.page===doc.pageId}
function root16(){return scoped16()?(dict.get(lens16.path.at(-1))?.n||doc.root):doc.root}
function branch16(){return scoped16()&&root16()!==doc.root}
function inside16(n){return !branch16()||!!n&&ancestor(root16(),n)}
function isOpen16(n){
 const pinned=lens16.extra.get(n.id);if(pinned!==undefined)return pinned;
 const level=(info(n)?.l||0)-(info(root16())?.l||0);
 return !lens16.depth||level<lens16.depth
}
function showParent16(n){if(scoped16())lens16.extra.set(n.id,true);else n.fold=false}
function route16(id){
 let changed=false;
 if(scoped16())for(let p=dict.get(id)?.p;p&&inside16(p);p=info(p)?.p){
  if(!isOpen16(p)){showParent16(p);changed=true}
 }
 return changed
}
function forget16(){
 lens16=null;bar16.hidden=true;document.body.classList.remove('reading16')
}
function prepare16(){
 if(!lens16)return;
 if(!scoped16()){forget16();return}
 if(!dict.has(lens16.path.at(-1))||sel.some(id=>!inside16(dict.get(id)?.n))){
  const old=lens16;forget16();fitMode=old.fit;camera={...old.camera};return
 }
 for(const id of sel)route16(id);
 sync16()
}
function sync16(){
 if(!scoped16())return;
 document.body.classList.add('reading16');bar16.hidden=false;
 const n=root16(),under=branch16(),label=n.text||'图片主题';
 const caption=$('caption16');caption.textContent=label;caption.title=label;
 $('back16').hidden=lens16.path.length<3;
 $('exit16').textContent=under?'返回全图':'还原视图';
 $('exit16').setAttribute('aria-label',$('exit16').textContent);
 for(const b of bar16.querySelectorAll('[data-depth16]'))b.setAttribute('aria-pressed',String(+b.dataset.depth16===lens16.depth));
 const extra=$('extra16');extra.hidden=lens16.depth<=3;extra.textContent=extra.hidden?'':lens16.depth+' 层';
 $('image16').title=under?'导出当前分支 PNG':'导出当前视图 PNG'
}
function read16(n,depth=0,back=false){
 if(drag||dlg.open)return;
 finish();cancelRel();hidePop();clearPeek14();if(box11)setBox11(false);
 if(!search14.hidden)closeFind14(false);
 if(!scoped16()){
  stashView12();rememberList15();
  lens16={book:doc,page:doc.pageId,camera:{...camera},fit:fitMode,selected:[...sel],scroll:outline15.scrollTop,wasList:outline,w:stage.clientWidth,h:stage.clientHeight,path:[doc.root.id],extra:new Map()}
 }
 if(back&&lens16.path.length>1)lens16.path.pop();
 else if(n&&n!==root16()){
  const steps=[];for(let t=n;t&&t!==doc.root;t=info(t)?.p)steps.unshift(t.id);
  lens16.path=[doc.root.id,...steps]
 }
 lens16.depth=depth;lens16.extra.clear();
 sel=[root16().id];draw();
 if(outline){outline15.scrollTop=0;outline15.focus({preventScroll:true})}
 else{fit();stage.focus({preventScroll:true})}
}
function leave16(restore=true){
 if(!lens16)return;
 finish();cancelRel();hidePop();if(!lens16)return;
 const old=lens16,same=scoped16();forget16();if(!same)return;
 clearPeek14();
 camera={...old.camera};fitMode=old.fit;
 sel=old.selected.filter(id=>dict.has(id));
 if(!restore)return;
 if(!outline&&sel.length)for(let p=dict.get(sel.at(-1))?.p;p;p=info(p)?.p)if(p.fold){peekingPage14=doc.pageId;peek14.add(p.id)}
 draw();
 if(outline){
  outline15.scrollTop=old.wasList?old.scroll:(listScroll15.get(doc.pageId)?.y||0);
  if(sel.length&&!listEls.has(sel.at(-1)))showRow15(sel.at(-1));
  outline15.focus({preventScroll:true})
 }else{
  if(fitMode)fit();else if(old.w!==stage.clientWidth||old.h!==stage.clientHeight){if(!recallView12())reveal(cur().id,true)}
  stage.focus({preventScroll:true})
 }
}
function flip16(n){
 if(!n?.kids.length)return;
 const g=geom.get(n.id),before=fitMode;
 lens16.extra.set(n.id,!isOpen16(n));sel=[n.id];draw();
 if(!outline&&before)fit();
 else if(!outline&&g&&geom.get(n.id)){
  const v=geom.get(n.id);camera.x+=(g.x-v.x)*camera.z;camera.y+=(g.y-v.y)*camera.z;transform()
 }
 reveal(n.id)
}
bar16.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='exit16')leave16();
 else if(b.id==='back16')read16(null,0,true);
 else if(b.id==='image16'){finish();exportImage(true,true)}
 else if(b.dataset.depth16!=null)read16(null,Number(b.dataset.depth16))
};
$('image16').innerHTML=icon('out','sm')+'<span>PNG</span>';
$('back16').innerHTML=icon('right','sm');
window.addEventListener('keydown',e=>{
 if(typeTarget(e)||e.isComposing||e.keyCode===229||dlg.open||sideBusy10||removing9||drag||!pop.hidden)return;
 if(e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&/^Digit[0-9]$/.test(e.code)){
  e.preventDefault();e.stopImmediatePropagation();read16(null,+e.code.slice(-1));return
 }
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key==='F6'&&!e.repeat){
  e.preventDefault();e.stopImmediatePropagation();
  if(scoped16()&&cur()===root16())leave16();else read16(cur(),cur()===doc.root?1:0);return
 }
 if(e.key==='Escape'&&scoped16()&&!box11&&!relation&&search14.hidden){
  e.preventDefault();e.stopImmediatePropagation();leave16()
 }
},true);


const shown14=n=>scoped16()?isOpen16(n):!n.fold||(peekingPage14===doc.pageId&&peek14.has(n.id));
function clearPeek14(){
 peek14.clear();peekingPage14=null
}
function center14(){
 if(lens16)leave16();
 finish();hidePop();cancelRel();if(box11)setBox11(false);
 if(!search14.hidden)closeFind14(false);
 if(peek14.size){clearPeek14();draw()}
 if(outline)view(false);
 if(mobile10.matches&&!side10.hidden)showSide10(false);
 const root=geom.get(doc.root.id);
 camera={x:stage.clientWidth/2-(root?.x||0),y:stage.clientHeight/2-(root?.y||0),z:1};
 fitMode=false;pick([doc.root.id]);transform();stashView12();stage.focus({preventScroll:true});
}

let marks17=null,activeMatch17=null;
function findMark14(){
 const current=!search14.hidden&&matches14[hit14],pool=outline?listEls:nodeEls;
 const valid=current&&searchBook14===doc.id;
 const refresh=!valid||!marks17||marks17.pool!==pool||marks17.page!==doc.pageId||marks17.query!==matches14;
 if(refresh){
  if(marks17)for(const el of marks17.items)el.classList.remove('match14');
  marks17=null;
  if(valid){
   const items=new Set();
   for(const h of matches14)if(h.page===doc.pageId){
    const el=pool.get(h.id);if(el&&!items.has(el)){items.add(el);el.classList.add('match14')}
   }
   marks17={page:doc.pageId,pool,query:matches14,items}
  }
 }
 const next=valid&&current.page===doc.pageId?pool.get(current.id):null;
 if(activeMatch17&&activeMatch17!==next)activeMatch17.classList.remove('currentHit14');
 if(next)next.classList.add('currentHit14');
 activeMatch17=next
}
// Only mount the visible result rows, even for a very common search term.
const hits17=$('hits17'),rows17=$('rows17'),hitSize17=52;
let firstPage17=null,hitStamp17='',changed17=0;
function updateHits17(){
 const has=matches14.length>0;
 $('place14').hidden=has||!query14.value.trim();
 hits17.hidden=!has;query14.setAttribute('aria-expanded',String(has));
 if(!has){
  rows17.replaceChildren();query14.removeAttribute('aria-activedescendant');hitStamp17='';return
 }
 rows17.style.height=matches14.length*hitSize17+'px';
 const y=hit14*hitSize17;
 if(y<hits17.scrollTop)hits17.scrollTop=y;
 else if(y+hitSize17>hits17.scrollTop+hits17.clientHeight)hits17.scrollTop=y+hitSize17-hits17.clientHeight;
 drawHits17()
}
function drawHits17(){
 if(search14.hidden||hits17.hidden)return;
 const lo=Math.max(0,Math.floor(hits17.scrollTop/hitSize17)-4);
 const hi=Math.min(matches14.length,lo+Math.ceil(hits17.offsetHeight/hitSize17)+9);
 const stamp=[lo,hi,changed17].join(':');
 if(hit14>=lo&&hit14<hi)query14.setAttribute('aria-activedescendant','found17-'+hit14);
 else query14.removeAttribute('aria-activedescendant');
 if(stamp===hitStamp17){
  const old=rows17.querySelector('[aria-selected=true]'),now=rows17.children[hit14-lo];
  if(old!==now){old?.setAttribute('aria-selected','false');now?.setAttribute('aria-selected','true')}
  return
 }
 hitStamp17=stamp;
 const f=document.createDocumentFragment();
 for(let i=lo;i<hi;i++){
  const hit=matches14[i],el=document.createElement('button');
  el.type='button';el.tabIndex=-1;el.className='findRow17';el.id='found17-'+i;
  el.setAttribute('role','option');el.setAttribute('aria-selected',String(i===hit14));
  el.setAttribute('aria-setsize',matches14.length);el.setAttribute('aria-posinset',i+1);
  el.title=hit.location;el.dataset.ix=i;el.style.top=i*hitSize17+'px';
  const title=document.createElement('strong'),detail=document.createElement('span');
  detail.textContent=hit.path;
  const v=hit.clip,j=hit.start;
  if(j>=0){
   const mark=document.createElement('mark');mark.textContent=v.slice(j,j+hit.length);
   title.append(v.slice(0,j),mark,v.slice(j+hit.length))
  }else title.textContent=v;
  el.append(title,detail);f.append(el)
 }
 rows17.replaceChildren(f)
}
hits17.addEventListener('scroll',drawHits17,{passive:true});
hits17.onmousedown=e=>e.preventDefault();
hits17.onclick=e=>{
 const choice=e.target.closest('[data-ix]');if(!choice||search14.dataset.waiting)return;
 const ix=Number(choice.dataset.ix);if(!matches14[ix])return;
 goHit14(ix);closeFind14(true);reveal(cur().id,true)
};
function makeHit17(text,needle,id,page,path){
 const raw=String(text||'').normalize('NFKC').replace(/\s+/g,' ').trim();
 const k=raw.toLocaleLowerCase().indexOf(needle);if(k<0)return null;
 const begin=Math.max(0,k-9),end=k+Math.max(42,needle.length);
 const clip=(begin?'…':'')+raw.slice(begin,end)+(end<raw.length?'…':'');
 return {page,id,clip,start:k-begin+(begin?1:0),length:needle.length,path,location:path+' / '+clip}
}
function queryHits17(p,result,needle){
 const page=pageName(p).slice(0,42),titles=new Map();
 const add=(n,text,trail)=>{
  const h=makeHit17(text,needle,n.id,p.pageId,trail);if(h)result.push(h);return !!h
 };
 walkPage(p,(n,parent)=>{
  const name=n.text.slice(0,38)||'图片主题';titles.set(n.id,name);
  const location=parent&&parent!==p.root?page+'  /  '+(titles.get(parent.id)||''):page+(isFloating(n)?'  /  浮动主题':'');
  if(!add(n,n.text,location))add(n,n.note,page+'  /  '+name+'  ·  备注')
 });
 for(const f of p.frames||[])if(f.ids?.length)add({id:f.ids[0]},f.title,page+'  /  '+(summary12(f)?'概要':'外框'));
 for(const e of p.edges||[])add({id:e.a},e.text,page+'  /  连线');
 if(p.pageLabel&&p.pageLabel!==p.root.text)add(p.root,p.pageLabel,page+'  /  分页')
}


function closeFind14(refocus=true){
 clearTimeout(searchTimer14);delete search14.dataset.waiting;searchRun14++;search14.hidden=true;findBtn14.classList.remove('on');findBtn14.setAttribute('aria-expanded','false');
 matches14=[];hit14=-1;searchBook14=null;firstPage17=null;updateHits17();findMark14();
 if(refocus)(outline?outline15:stage).focus({preventScroll:true})
}
function openFind14(){
 if(dlg.open||drag)return;
 if(lens16)leave16();
 finish();hidePop();cancelRel();if(box11)setBox11(false);
 if(mobile10.matches&&!side10.hidden)showSide10(false);
 if(search14.hidden)firstPage17=doc.pageId;
 search14.hidden=false;findBtn14.classList.add('on');findBtn14.setAttribute('aria-expanded','true');
 query14.focus({preventScroll:true});query14.select();
 if(searchBook14!==doc.id||!query14.value.trim())runFind14()
}
function statusFind14(){
 const count=matches14.length,has=!!query14.value.trim(),current=matches14[hit14];
 $('amount14').textContent=has?(count?hit14+1+' / '+count:'0 / 0'):'';
 $('prev14').disabled=$('next14').disabled=count<2;
 const tip=$('place14');tip.hidden=!has;
 tip.textContent=!has?'':!current?'未找到匹配内容':current.location;tip.title=tip.textContent;updateHits17()
}
function goHit14(i){
 if(searchBook14!==doc.id||!matches14.length)return;
 const h=matches14[hit14=(i+matches14.length)%matches14.length];
 if(doc.pageId!==h.page)openPage(h.page);
 const entry=dict.get(h.id);
 if(!entry){runFind14();return}
 if(outline){
  if(expandTo15(h.id))renderOutline();
  pick([h.id]);findMark14();statusFind14();showRow15(h.id,true);return
 }
 const needs=new Set();
 for(let parent=entry.p;parent;parent=info(parent).p)if(parent.fold)needs.add(parent.id);
 const redo=peekingPage14!==doc.pageId&&needs.size>0||needs.size!==peek14.size||[...needs].some(id=>!peek14.has(id));
 peek14=needs;peekingPage14=doc.pageId;
 if(redo)draw();
 pick([h.id]);findMark14();statusFind14();
 const g=geom.get(h.id);
 if(g){
  const W=stage.clientWidth,H=stage.clientHeight;
  const z=clamp(Math.min(Math.max(.88,Math.min(camera.z,1.15)),(W-42)/g.w,(H-106)/g.h),.1,1.15);
  const edge=search14.getBoundingClientRect().left-stage.getBoundingClientRect().left;
  const offset=search14.offsetHeight+16;
  const hitX=W/2+g.w*z/2>edge&&edge>g.w*z+70?edge/2:W/2;
  const hitY=hitX===W/2&&hitX+g.w*z/2>edge?Math.min(H*.84,(H+offset)/2):H/2;
  camera={x:hitX-g.x*z,y:hitY-g.y*z,z};
  fitMode=false;transform();stashView12()
 }
}
function runFind14(){
 clearTimeout(searchTimer14);delete search14.dataset.waiting;const token=++searchRun14;
 const normalize=s=>(s||'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
 const needle=normalize(query14.value);
 matches14=[];hit14=-1;searchBook14=doc.id;changed17++;hits17.scrollTop=0;
 if(!needle){statusFind14();findMark14();return}
 const pages=allPages(),start=Math.max(0,pages.findIndex(p=>p.pageId===firstPage17));
 const result=[];
 for(let i=0;i<pages.length;i++)queryHits17(pages[(start+i)%pages.length],result,needle);
 if(token!==searchRun14)return;
 matches14=result;if(result.length)goHit14(0);else{statusFind14();findMark14()}
}
function advanceFind14(delta){
 if(search14.dataset.waiting){delete search14.dataset.waiting;runFind14();return}
 goHit14(hit14+delta)
}
query14.oninput=e=>{
 clearTimeout(searchTimer14);if(e.isComposing){search14.dataset.waiting='1';return}
 search14.dataset.waiting='1';
 searchTimer14=setTimeout(()=>{delete search14.dataset.waiting;runFind14()},70)
};
query14.oncompositionend=()=>query14.oninput({});
search14.onkeydown=e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){
  e.preventDefault();e.stopPropagation();
  if(search14.dataset.waiting)runFind14();
  if(matches14.length){closeFind14(true);reveal(cur().id,true)}
  return
 }
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeFind14()}
 else if(e.target===query14&&['Enter','ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();e.stopPropagation();advanceFind14(e.shiftKey||e.key==='ArrowUp'?-1:1)
 }
};
$('prev14').onclick=()=>{advanceFind14(-1);query14.focus({preventScroll:true})};
$('next14').onclick=()=>{advanceFind14(1);query14.focus({preventScroll:true})};
$('close14').onclick=()=>closeFind14();
findBtn14.onclick=()=>search14.hidden?openFind14():closeFind14();
$('center14').onclick=center14;
findBtn14.title='搜索 · '+mod+'F';
$('center14').title='定位中心主题 · 100% · Home';
window.addEventListener('keydown',e=>{
 if(dlg.open||e.isComposing||e.keyCode===229)return;
 const cmd=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
 if(cmd&&key==='f'&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();openFind14();return}
 if(!search14.hidden&&(e.key==='F3'||cmd&&key==='g')){
  e.preventDefault();e.stopImmediatePropagation();advanceFind14(e.shiftKey?-1:1)
 }else if(!search14.hidden&&e.key==='Escape'&&!editing&&!drag){
  e.preventDefault();e.stopImmediatePropagation();closeFind14()
 }else if(!typeTarget(e)&&!drag&&(e.key==='Home'||cmd&&key==='1')){
  e.preventDefault();e.stopImmediatePropagation();center14()
 }
},true);
document.addEventListener('pointerdown',e=>{
 if(!search14.hidden&&!search14.contains(e.target)&&!findBtn14.contains(e.target))closeFind14(false)
},true);
function split14(){
 doc.layout='both';doc.root.fold=false;
 const main=doc.root.kids,cut=Math.floor(main.length/2);
 main.forEach((n,i)=>n.side=i<cut?-1:1)
}


function layout(preview=false){
 geom=new Map();
 const fids=new Map(),captioned=new Set();
 for(const f of doc.frames||[]){
  if(!summary12(f))captioned.add(f.id);
  for(const id of f.ids){let set=fids.get(id);if(!set)fids.set(id,set=new Set());set.add(f.id)}
 }
 const space=(a,b,normal)=>{
  if(!fids.size)return normal;
  const before=a.groups,after=b.groups;
  let need=0;
  for(const x of before)if(!after.has(x)){need=10;break}
  for(const x of after)if(!before.has(x)){need+=captioned.has(x)?36:10;break}
  return need?Math.max(normal,need+10):normal
 };
 const spacing=(kids,gap)=>kids.reduce((total,k,i)=>{
  k.after=i+1<kids.length?space(k,kids[i+1],gap):0;return total+k.sub+k.after
 },0);
 const head=preview?root16():doc.root;
 const root=measure(head,0);if(head!==doc.root&&doc.shape==='plain')root.c='#101419';
 geom.set(root.id,root);
 const mk=(n,l,s)=>{
  const g=measure(n,l);g.side=s;geom.set(n.id,g);
  g.gap= l===1 ? 21 : 18;
  g.kids=(preview?!shown14(n):n.fold)?[]:n.kids.map(ch=>mk(ch,l+1,s));
  if(fids.size){g.groups=new Set(fids.get(n.id));for(const k of g.kids)for(const id of k.groups)g.groups.add(id)}
  g.span=spacing(g.kids,g.gap);g.sub=Math.max(g.h,g.span);
  return g;
 };
 const place=(g,x,y)=>{
  g.x=x;g.y=y;
  let offset=y-g.span/2;
  for(let k of g.kids){
   place(k,x+g.side*(g.w/2+(doc.shape==='plain'?76:g.level===1?58:46)+k.w/2),offset+k.sub/2);offset+=k.sub+k.after;
  }
 };
 if(preview?shown14(head):!head.fold)for(let s of [-1,1]){
  const group=head.kids.filter(n=>(head===doc.root?sideFor(n):doc.layout==='left'?-1:1)===s).map(n=>mk(n,1,s));
  root.kids.push(...group);
  const gap=group.length>5?38:group.length>3?48:58;
  const span=spacing(group,gap);
  let y=-span/2;
  for(let g of group){
   place(g,s*(root.w/2+(doc.shape==='plain'?73:114)+g.w/2),y+g.sub/2);y+=g.sub+g.after
  }
 }
 if(!preview||head===doc.root)for(const n of doc.floating||[]){
  const g=mk(n,1,doc.layout==='left'?-1:1);
  place(g,n.fx,n.fy);g.side=0
 }
 bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
 for(const g of geom.values()){
  addBound(g.x-g.w/2-(g.n.fold?24:0),g.y-g.h/2);addBound(g.x+g.w/2+(g.n.fold?24:0),g.y+g.h/2);
 }
 return root;
}
function addBound(x,y){bounds.left=Math.min(bounds.left,x);bounds.top=Math.min(bounds.top,y);bounds.right=Math.max(bounds.right,x);bounds.bottom=Math.max(bounds.bottom,y)}
const lineMode=g=>g.level>1&&doc.shape==='line';
const ay=g=>lineMode(g)?g.y+g.h/2-1:g.y;
function connect(g){
 let str='';
 for(let k of g.kids){
  const d=k.side,x1=g.x+d*(g.w/2-1),y1=ay(g),x2=k.x-d*(k.w/2-1),y2=ay(k),dx=x2-x1;
  const bend='C'+(x1+dx*.5)+' '+y1+' '+(x2-dx*.57)+' '+y2+' '+x2+' '+y2;
  if(doc.shape==='plain'){
   str+='<path d="M'+x1+' '+y1+bend+'" fill="none" stroke="'+k.c+'" stroke-width="3.6" stroke-linecap="round"/>';
  }else if(k.level===1){
   str+='<path d="M'+x1+' '+(y1-3.5)+' C'+(x1+dx*.52)+' '+(y1-3.5)+' '+(x2-dx*.6)+' '+(y2-1.9)+' '+x2+' '+(y2-1.9)+' v3.8 C'+(x2-dx*.6)+' '+(y2+1.9)+' '+(x1+dx*.52)+' '+(y1+3.5)+' '+x1+' '+(y1+3.5)+'Z" fill="'+k.c+'" stroke="'+k.c+'" stroke-width="1.25" stroke-linejoin="round"/>';
  }else{
   str+='<path d="M'+x1+' '+y1+bend+(lineMode(k)?'h'+(d*(k.w-1)):'')+'" stroke="'+k.c+'" stroke-width="'+(k.level===2?2.1:1.7)+'" fill="none" stroke-linecap="round"/>';
  }
  str+=connect(k);
 }
 return str;
}
const glyph=(key,x,y,size,c)=>'<g class="glyph" transform="translate('+x+' '+y+') scale('+(size/24)+')" fill="none" stroke="'+c+'" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[key]+'"/></g>';
function paint(g,exp){
 const {n,level:l,fs,lh,weight,lines,symbol,ann,w,h,c}=g;
 let bg=!l?c:l===1?mix(c,.847):mix(c,.928),ink=!l?'white':l===1?mix(c,.4,15):'#2e3446';
 const free=!!l&&isFloating(n),transparent=!free&&(lineMode(g)||l>0&&doc.shape==='plain'),leftAlign=l>0&&lines.length>1;
 if(l&&doc.shape==='plain')ink=l===1?'#101013':'#27272b';
 if(!l&&parseInt(c.slice(1,3),16)*.299+parseInt(c.slice(3,5),16)*.587+parseInt(c.slice(5),16)*.114>170)ink='#192039';
 if(free){bg=mix(c,.925);ink='#222439'}
 const radius=!l?17:l===1?12:8,markC=!l?ink:mix(c,.12,0),tw=g.textWidth+symbol+ann;
 let s='<g transform="translate('+g.x+' '+g.y+')"'+(exp?'':' data-node="'+g.id+'" class="node'+(!l?' root':'')+(selectedSet.has(n.id)?' sel':'')+'" role="button" aria-label="'+esc(n.text)+'"')+'>';
 if(!l&&!exp&&doc.shape!=='plain')s+='<rect x="'+(-w/2)+'" y="'+(-h/2+3)+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="#373061" opacity=".09"/>';
 s+='<rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+(transparent?'transparent':bg)+'" stroke="'+(l&&!transparent?mix(c,.66):'none')+'"/>';
 s+=pictureMarkup(g,exp);
 const cy=(lineMode(g)?-1:0)+(g.ph&&lines.length?(g.ph+8)/2:0),si=fs+3;
 if(symbol)s+=markGlyph10(n,-tw/2,cy-si/2,si,markC,exp);
 s+='<text fill="'+ink+'" font-size="'+fs+'" font-weight="'+weight+'" text-anchor="'+(leftAlign?'start':'middle')+'">';
 lines.forEach((line,i)=>{s+='<tspan x="'+(leftAlign?-tw/2+symbol:(symbol-ann)/2)+'" y="'+(cy+(i-(lines.length-1)/2)*lh+fs*.355)+'">'+esc(line)+'</tspan>'});
 s+='</text>';
 if(ann){
  s+='<g data-note="'+n.id+'">'+glyph('note',tw/2-16,cy-8,16,markC)+'<rect x="'+(tw/2-19)+'" y="'+(cy-11)+'" width="22" height="22" fill="transparent"><title>'+esc(n.note)+'</title></rect></g>';
 }
 if(!exp){
  s+='<rect class="outline" pointer-events="none" x="'+(-w/2-4)+'" y="'+(-h/2-4)+'" width="'+(w+8)+'" height="'+(h+8)+'" rx="'+(radius+3)+'" fill="none" stroke="'+(l?c:'#8064f1')+'" stroke-width="2"/>';
 }
 const folded14=exp&&!imageView16?n.fold:!shown14(n);
 const knobSide=g.side||(free&&doc.layout==='left'?-1:1);
 if((!exp||folded14)&&n.kids.length){
  let x=knobSide*(w/2+12),y=ay(g)-g.y;
  s+='<g class="fold '+(folded14?'always':'knob')+'" transform="translate('+x+' '+y+')" data-fold="'+n.id+'"><circle r="12" fill="transparent"/><circle r="9" fill="white" stroke="'+c+'" stroke-width="1.5"/><path d="M-4 0h8'+(folded14?'M0-4v8':'')+'" stroke="'+c+'" stroke-width="1.6" stroke-linecap="round"/><title>'+(folded14?'展开':'折叠')+'分支</title></g>'
 }
 return s+'</g>'
}
function relationships(exp){
 let s='';
 for(const e of doc.edges){
  const a=geom.get(e.a),b=geom.get(e.b);if(!a||!b)continue;
  let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const bend=Math.min(150,Math.max(65,len*.24));
  const x=(a.x+b.x)/2+dy/len*bend,y=(a.y+b.y)/2-dx/len*bend;
  function end(g){
   let u=x-g.x,v=y-g.y,t=Math.min((g.w/2+5)/Math.abs(u||.001),(g.h/2+5)/Math.abs(v||.001));
   return [g.x+u*t,g.y+v*t]
  }
  let [ax,ay]=end(a),[bx,by]=end(b),mx=(ax+2*x+bx)/4,my=(ay+2*y+by)/4;
  let d='M'+ax+' '+ay+'Q'+x+' '+y+' '+bx+' '+by;
  let angle=Math.atan2(by-y,bx-x)*180/Math.PI;
  if(a.level===b.level&&a.side===b.side&&Math.abs(dy)>50){
   const side=a.side||1;
   ax=a.x+side*(a.w/2+6);ay=a.y;bx=b.x+side*(b.w/2+6);by=b.y;
   let outer=Math.max(side*ax,side*bx);
   for(const g of geom.values())if(g.side===a.side&&g.level===a.level&&g.y>Math.min(ay,by)&&g.y<Math.max(ay,by))outer=Math.max(outer,g.x*side+g.w/2);
   const cx=side*(outer+Math.min(190,Math.max(78,Math.abs(dy)*.42)));
   d='M'+ax+' '+ay+'C'+cx+' '+ay+' '+cx+' '+by+' '+bx+' '+by;
   mx=(ax+6*cx+bx)/8;my=(ay+by)/2;angle=side>0?180:0;
   addBound(cx,my)
  }
  s+='<g class="edge" data-edge="'+e.id+'"><path d="'+d+'" fill="none" stroke="#8876c7" stroke-width="1.7" stroke-dasharray="6 4"/><path transform="translate('+bx+' '+by+') rotate('+angle+')" d="M-9-4 0 0-9 4" fill="none" stroke="#8876c7" stroke-width="2"/>';
  if(!exp)s+='<path d="'+d+'" fill="none" stroke="transparent" stroke-width="15"/>';
  let w=Math.max(10,(e.text||'').length*14+16);
  if(e.text)s+='<rect x="'+(mx-w/2)+'" y="'+(my-13)+'" width="'+w+'" height="26" rx="6" fill="#f3f0ff"/><text x="'+mx+'" y="'+(my+5)+'" fill="#584299" text-anchor="middle" font-size="14">'+esc(e.text)+'</text>';
  s+='</g>';addBound(mx-w/2,my-17);addBound(mx+w/2,my+17);addBound(x,y);
 }
 return s
}
let imageView16=false;
function art(exp=false){
 const root=layout(imageView16),labels=[];
 return '<g font-family="'+esc(font)+'">'+frameSVG10(exp,labels)+connectPage(root,exp)+relationships(exp)+labels.join('')+[...geom.values()].map(g=>paint(g,exp)).join('')+'</g>';
}
let selectedSet=new Set(),nodeEls=new Map(),listEls=new Map();
let wires,edgesLayer,nodeLayer,lastWires='',lastEdges='';
function draw(anchor=null){
 prepare16();
 selectedSet=new Set(sel);sync();
 const tree=layout(true);
 if(outline){renderOutline();return}
 if(anchor){
  const b=geom.get(anchor.id);
  if(b){camera.x+=(anchor.x-b.x+(b.w-anchor.w)*b.side/2)*camera.z;camera.y+=(anchor.y-b.y)*camera.z}
 }
 if(!wires){
  world.setAttribute('font-family',font);
  const group=()=>world.appendChild(document.createElementNS('http://www.w3.org/2000/svg','g'));
  frameLayer10=group();wires=group();edgesLayer=group();labelLayer18=group();nodeLayer=group()
 }
 const paths=connectPage(tree),rel=relationships(false);
 drawFrameLayers18();
 if(lastWires!==paths)wires.innerHTML=lastWires=paths;
 if(lastEdges!==rel)edgesLayer.innerHTML=lastEdges=rel;
 for(const [id,el] of nodeEls)if(!geom.has(id)){el.remove();nodeEls.delete(id)}
 const slot=document.createElementNS('http://www.w3.org/2000/svg','g'),frag=document.createDocumentFragment();
 for(const g of geom.values()){
  const n=g.n,meta=measured.get(n),sig=[g.c,g.side,isFloating(n),doc.layout,!shown14(n),n.kids.length>0,n.picture&&images.has(n.picture.key)].join(':');
  let el=nodeEls.get(g.id);
  if(!el||el._m!==meta||el._sig!==sig||el._note!==n.note){
   slot.innerHTML=paint(g,false);
   const fresh=slot.firstElementChild;
   if(el)el.replaceWith(fresh);else frag.appendChild(fresh);
   nodeEls.set(g.id,fresh);fresh._m=meta;fresh._sig=sig;fresh._note=n.note;
   fresh._x=g.x;fresh._y=g.y
  }else{
   if(el._x!==g.x||el._y!==g.y){el._x=g.x;el._y=g.y;el.setAttribute('transform','translate('+g.x+' '+g.y+')')}
   if(el.style.visibility)el.style.visibility='';
   if(el.classList.contains('sel')!==selectedSet.has(g.id))el.classList.toggle('sel',selectedSet.has(g.id))
  }
 }
 if(frag.childNodes.length)nodeLayer.appendChild(frag);
 transform();if(listEls.size){listEls.clear();paper.replaceChildren()}
 if(!search14.hidden){if(marks17)marks17.pool=null;findMark14()}
}
let nextFrame=0;
// Positions belong to this device, independent of the printed or synchronized map.
function viewKey12(){return 'zhitu.view12.'+doc.id+'.'+doc.pageId}
function stashView12(){
 if(scoped16())return;
 if(!doc||outline||!stage.clientWidth||!stage.clientHeight)return;
 try{
  if(fitMode){localStorage.removeItem(viewKey12());return}
  const v=[camera.x-stage.clientWidth/2,camera.y-stage.clientHeight/2,camera.z];
  localStorage.setItem(viewKey12(),JSON.stringify(v))
 }catch{}
}
function recallView12(){
 if(scoped16())return false;
 if(outline)return false;
 try{
  const v=JSON.parse(localStorage.getItem(viewKey12()));
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite)||v[2]<.035||v[2]>4)return false;
  const W=stage.clientWidth,H=stage.clientHeight,z=v[2],x=W/2+v[0],y=H/2+v[1];
  for(const g of geom.values()){
   const cx=x+g.x*z,cy=y+g.y*z;
   if(cx+g.w*z*.4<20||cx-g.w*z*.4>W-20||cy+g.h*z*.4<20||cy-g.h*z*.4>H-20)continue;
   camera={x,y,z};fitMode=false;transform();return true
  }
 }catch{}
 return false
}
let viewTimer12;
function deferView12(){clearTimeout(viewTimer12);viewTimer12=setTimeout(stashView12,180)}
window.addEventListener('pagehide',()=>{stashView12();saveReading17()});

function smoothTransform(){
 deferView12();
 if(!nextFrame)nextFrame=requestAnimationFrame(()=>{nextFrame=0;transform()})
}
function transform(){
 const {x,y,z}=camera;world.setAttribute('transform','translate('+x+' '+y+') scale('+z+')');
 if(editing&&!outline)sizeEditor()
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function fit(reset=false){
 if(outline)return;
 const {left,right,top,bottom}=bounds,W=stage.clientWidth,H=stage.clientHeight;
 if(W<60||H<100)return;
 let z=reset?1:clamp(Math.min((W-(W>700?112:34))/(right-left),(H-(H>450?110:75))/(bottom-top)),.035,1.12);
 if(z>=1&&z<1.08)z=1;
 camera={x:W/2-z*(left+right)/2,y:H/2-z*(top+bottom)/2,z};
 fitMode=!reset;transform();deferView12()
}
function zoomAt(z,x=stage.clientWidth/2,y=stage.clientHeight/2){if(outline)return;
 const k=clamp(z,.035,4)/camera.z;camera.x=x-(x-camera.x)*k;camera.y=y-(y-camera.y)*k;camera.z*=k;fitMode=false;smoothTransform();
}
function reveal(id=cur().id,center=false){
 if(outline){showRow15(id,center);return}
 let g=geom.get(id);if(!g)return;
 const W=stage.clientWidth,H=stage.clientHeight;
 if(W<60||H<100)return;
 let x=camera.x+g.x*camera.z,y=camera.y+g.y*camera.z;
 if(!center&&isFloating(g.n)&&x>=0&&x<=W&&y>=0&&y<=H)return;
 let dx=Math.min(W/2-2,g.w*camera.z/2+34),dy=Math.min((H-52)/2,g.h*camera.z/2+13);
 let mx=(center?W/2:clamp(x,dx,W-dx))-x,my=(center?H/2:clamp(y,22+dy,H-22-dy))-y;
 if(mx||my){camera.x+=mx;camera.y+=my;fitMode=false;transform()}
}
let handMode=false;
function toolMode(hand){
 prevTap={};handMode=hand;cancelRel();release();modeUI()
}
function modeUI(){
 stage.classList.toggle('hand',handMode||spacePan);
}
function pick(ids){
 const next=new Set(ids.filter(id=>dict.has(id)));
 if(sel.length===next.size&&ids.length===sel.length&&sel.every((k,i)=>ids[i]===k))return;
 const toggle=(id,on)=>{
  nodeEls.get(id)?.classList.toggle('sel',on);
  if(outline){const el=listEls.get(id);el?.classList.toggle('sel',on);el?.setAttribute('aria-selected',String(on))}
 };
 for(const id of selectedSet)if(!next.has(id))toggle(id,false);
 for(const id of next)if(!selectedSet.has(id))toggle(id,true);
 selectedSet=next;sel=[...next];if(outline)focusID15();world.classList.toggle('multi',sel.length>1);
 toolStatus10();
}
// The list and the map edit the same topics. Fold and scroll here are transient.
const listMode15=$('listMode15'),outline15=$('outlineView'),folds15=new Set(),listScroll15=new Map();
const entry15=new WeakMap();
function updateMode15(){
 listMode15.classList.toggle('on',outline);
 listMode15.setAttribute('aria-pressed',String(outline));
 const name=outline?'返回导图':'列表模式';
 listMode15.title=name;listMode15.setAttribute('aria-label',name);
}
function visibleIDs15(){return outline?[...listEls.keys()]:[...geom.keys()]}
function expandTo15(id){
 if(scoped16())return route16(id);
 let changed=false;
 for(let p=dict.get(id)?.p;p;p=info(p).p)if(folds15.delete(p.id))changed=true;
 return changed
}
function done15(n){
 if(!n||n===doc.root)return;
 finish();const members=sel.includes(n.id)&&sel.length>1?sel.map(id=>dict.get(id)?.n).filter(t=>t&&t!==doc.root):[n];
 const value=!n.done15;
 change(()=>{for(const t of members){if(value)t.done15=true;else delete t.done15}sel=members.map(t=>t.id)},{reveal:false})
}
function toggle15(n){
 if(scoped16())return flip16(n);
 if(!n.kids.length)return;
 if(folds15.has(n.id))folds15.delete(n.id);else folds15.add(n.id);
 pick([n.id]);renderOutline();reveal(n.id)
}
function renderOutline(){
 const scroll=outline15.scrollTop;
 const prior=listEls;
 const next=new Map();
 const ordered=[];
 // Reuse unchanged rows so focusing a second row commits the first without swallowing the click.
 function row(n,l){
  const root=n===root16(),c=color(n),has=n.kids.length>0,shut=has&&(scoped16()?!isOpen16(n):folds15.has(n.id));
  const photo=n.picture&&picSource(n.picture);
  const sig=[l,c,has,shut,root,n.text,n.note,n.mark,n.picture?.key,!!photo,n.bold,n.done15].map(v=>String(v??'')).join('\x00');
  const el=prior.get(n.id)||document.createElement('div');
  if(editing?.id!==n.id&&(el._sig15!==sig||el.querySelector('textarea'))){
   el._sig15=sig;el.dataset.row=n.id;
   el.setAttribute('role','treeitem');el.setAttribute('aria-level',l+1);
   el.setAttribute('aria-label',n.text||'图片主题');
   if(has)el.setAttribute('aria-expanded',String(!shut));else el.removeAttribute('aria-expanded');
   el.className='oline'+(root?' root15':l<=1?' heading15':' leaf15')+(n.bold?' strong15':'')+(n.done15&&n!==doc.root?' completed15':'');
   el.style.setProperty('--tint15',c);el.style.setProperty('--indent15',Math.min(l,18));
   const title=n.done15?'取消完成':'标为完成';
   const toggle=has?'<button tabindex="-1" class="fold15" data-toggle="'+n.id+'" title="'+(shut?'展开':'折叠')+'" aria-label="'+(shut?'展开':'折叠')+'">'+icon(shut?'right':'down')+'</button>':'<span class="fold15"></span>';
   const check=n===doc.root?'':'<button class="tick15" data-done15="'+n.id+'" tabindex="-1" aria-pressed="'+!!n.done15+'" title="'+title+'" aria-label="'+title+'"><span>'+icon('check')+'</span></button>';
   const mark=n.mark?'<button tabindex="-1" class="olmark10" style="color:var(--tint15)" data-mark10="'+n.id+'" title="移除标记">'+icon(n.mark)+'</button>':'';
   const note=n.note?'<button tabindex="-1" class="badge" data-note="'+n.id+'" aria-label="查看备注" title="'+esc(n.note)+'">'+icon('note','sm')+'</button>':'';
   const pic=photo?'<img draggable="false" loading="lazy" class="rowPic" data-photo="'+n.id+'" src="'+esc(photo)+'" alt="主题图片">':'';
   el.innerHTML=(root?'':grip17)+toggle+check+mark+'<span class="label"><span class="name15">'+esc(n.text)+'</span>'+pic+'</span>'+note;
  }
  el.classList.toggle('sel',selectedSet.has(n.id));
  const selected=String(selectedSet.has(n.id));
  if(el.getAttribute('aria-selected')!==selected)el.setAttribute('aria-selected',selected);
  if(!el.id)el.id='topic15-'+n.id;
  next.set(n.id,el);ordered.push(el);
  if(!shut)for(const ch of n.kids)row(ch,l+1)
 }
 row(root16(),0);
 if(!branch16()&&doc.floating?.length){
  let t=paper.querySelector('.floatingTitle');
  if(!t){t=document.createElement('div');t.className='floatingTitle';t.textContent='浮动主题'}
  ordered.push(t);
  for(const n of doc.floating)row(n,0)
 }
 listEls=next;
 if(!prior.size||!next.has(prior.keys().next().value))paper.replaceChildren(...ordered);
 else{
  for(const [id,e] of prior)if(!next.has(id))e.remove();
  if(branch16()||!doc.floating?.length)paper.querySelector('.floatingTitle')?.remove();
  let at=paper.firstChild;
  for(const el of ordered){if(at===el)at=at.nextSibling;else paper.insertBefore(el,at)}
 }
 outline15.scrollTop=scroll;
 focusID15();
 if(!search14.hidden)findMark14()
}
function focusID15(){
 const id=sel.at(-1);
 if(outline&&id&&listEls.has(id))outline15.setAttribute('aria-activedescendant','topic15-'+id);
 else outline15.removeAttribute('aria-activedescendant')
}
function showRow15(id,center=false){
 if(!outline)return;
 if(!listEls.has(id)&&expandTo15(id))renderOutline();
 const el=listEls.get(id);if(!el)return;
 const b=el.getBoundingClientRect(),v=outline15.getBoundingClientRect();
 const inset=search14.hidden?12:Math.min(v.height*.4,search14.offsetHeight+18);
 const top=v.top+inset,bottom=v.bottom-15;
 if(center)outline15.scrollTop+=b.top+Math.min(b.height,bottom-top)/2-(top+bottom)/2;
 else if(b.top<top||b.height>bottom-top)outline15.scrollTop+=b.top-top;
 else if(b.bottom>bottom)outline15.scrollTop+=b.bottom-bottom
}
function rememberList15(){
 if(scoped16())return;
 if(!outline||!doc)return;
 listScroll15.set(doc.pageId,{y:outline15.scrollTop,selected:sel.at(-1)})
}
function view(v){
 if(v===outline)return;
 finish();cancelRel();hidePop();prevTap={};
 if(!search14.hidden)closeFind14(false);
 if(v){
  if(box11)setBox11(false);
  if(handMode)toolMode(false);
  stashView12();
  const enterID15=sel.at(-1);
  entry15.set(doc,{selected:enterID15,page:doc.pageId,w:stage.clientWidth,h:stage.clientHeight});
  const memory=listScroll15.get(doc.pageId);
  if(enterID15)expandTo15(enterID15);
  outline=true;draw();
  outline15.scrollTop=scoped16()?0:(memory?.y||0);
  if(enterID15&&(scoped16()||enterID15!==memory?.selected))showRow15(enterID15);
  outline15.focus({preventScroll:true});
 }else{
  rememberList15();
  const entry=entry15.get(doc),target=sel.at(-1),jump=!!target&&(target!==entry?.selected||entry?.page!==doc.pageId);
  if(target&&!scoped16())for(let p=dict.get(target)?.p;p;p=info(p).p)if(p.fold){peekingPage14=doc.pageId;peek14.add(p.id)}
  outline=false;draw();
  if(!entry&&!scoped16()){if(!recallView12())fit()}
  else if(fitMode)fit();
  else if(doc.pageId!==entry?.page||entry?.w!==stage.clientWidth||entry?.h!==stage.clientHeight){if(!recallView12()&&target)reveal(target,true)}
  if(jump&&geom.has(target)){
   if(camera.z<.52){camera.z=.9;fitMode=false;transform();reveal(target,true)}
   else reveal(target);
  }
  stage.focus({preventScroll:true});stashView12()
 }
}
listMode15.onclick=()=>{
 if(drag||dlg.open)return;
 if(mobile10.matches&&!side10.hidden)showSide10(false);
 view(!outline)
};
paper.addEventListener('pointerdown',e=>{
 if(!e.target.closest('textarea')&&!editing&&e.button===0)outline15.focus({preventScroll:true})
});


let editorRAF=0;
function sizeEditor(){
 if(!editing)return;if(editing.tipId)return sizeTip18();
 const box=editing.box;
 if(outline){
  const max=Math.max(86,outline15.clientHeight-105);
  box.style.height='0px';const h=box.scrollHeight;
  box.style.height=Math.min(h,max)+'px';box.style.overflowY=h>max?'auto':'hidden';
  const rect=box.getBoundingClientRect(),out=outline15.getBoundingClientRect();
  if(rect.bottom>out.bottom-10)outline15.scrollTop+=rect.bottom-out.bottom+10;
  if(rect.top<out.top)outline15.scrollTop+=rect.top-out.top-8;
  return
 }
 const g=geom.get(editing.id);if(!g)return;
 let fs=clamp(g.fs*camera.z,16,42),maxw=Math.min(g.max*fs/g.fs+24,stage.clientWidth-16),maxh=Math.max(82,stage.clientHeight-177);
 ctx.font=g.weight+' '+fs+'px '+font;
 let w=Math.min(maxw,Math.max(145,g.w*camera.z,32+Math.max(...box.value.slice(0,2000).split('\n').slice(0,160).map(x=>ctx.measureText(x.slice(0,130)).width))));
 box.style.textAlign=g.level>0&&(box.value.includes('\n')||ctx.measureText(box.value.slice(0,140)).width>w-24)?'left':'center';
 box.style.width=w+'px';box.style.fontSize=fs+'px';box.style.fontWeight=g.weight;
 box.style.height='auto';let h=Math.min(maxh,Math.max(box.scrollHeight+4,fs*1.45+17));box.style.height=h+'px';
 const anchorWidth=g.w*camera.z,offset=g.side===1?-anchorWidth/2:g.side===-1?anchorWidth/2-w:-w/2;
 box.style.left=clamp(camera.x+g.x*camera.z+offset,6,stage.clientWidth-w-6)+'px';
 box.style.top=clamp(camera.y+g.y*camera.z-h/2,6,stage.clientHeight-6-h)+'px'
}
function edit(n=cur(),initial,prior){
 finish();cancelRel();
 n=dict.get(n?.id)?.n;if(!n)return;
 if(!outline&&!geom.has(n.id)){
  if(scoped16())route16(n.id);
  else{
   peekingPage14=doc.pageId;
   for(let p=info(n)?.p;p;p=info(p)?.p)if(p.fold)peek14.add(p.id)
  }
  draw()
 }
 pick([n.id]);reveal();
 let box=editor;
 if(outline){
  const row=paper.querySelector('[data-row="'+n.id+'"]');if(!row)return;
  box=document.createElement('textarea');box.rows=1;box.spellcheck=false;row.querySelector('.label').replaceWith(box);box.setAttribute('aria-label','编辑主题')
 }else{
  const el=nodeEls.get(n.id);if(!el)return;el.style.visibility='hidden'
 }
 editing={box,id:n.id,prior};
 box.hidden=false;box.value=initial===undefined?n.text:initial;box.maxLength=12000;box.oninput=()=>{if(!editing)return;editing.freshBack=false;if(!editorRAF)editorRAF=requestAnimationFrame(()=>{editorRAF=0;sizeEditor()})};
 box.onblur=()=>finish();
 box.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(editing?.freshBack&&e.repeat&&e.key==='Backspace'){e.preventDefault();e.stopPropagation();return}
  if(editing?.freshBack&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey){
   e.preventDefault();e.stopPropagation();finish(true);step(true);return
  }
  if(e.key==='Backspace'&&!box.value.trim()&&n!==doc.root){
   e.preventDefault();e.stopPropagation();backFromEmpty(n);return
  }
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(true)}
  else if(e.key==='Enter'&&!e.shiftKey&&!e.altKey){e.preventDefault();e.stopPropagation();finish()}
  else if(e.key==='Tab'){e.preventDefault();e.stopPropagation();finish();if(e.shiftKey)outdent();else add(true)}
  else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();e.stopPropagation();finish();saveFile()}
 };
 sizeEditor();box.focus({preventScroll:true});if(initial===undefined)box.select();else box.selectionStart=box.selectionEnd=box.value.length;
}
function backFromEmpty(n){
 if(!editing||n===doc.root)return;
 if(!editing.prior)remember16('删除主题前');
 if(isFloating(n))return backFromFloat(n);
 const {box,prior}=editing,p=info(n).p,idx=p.kids.indexOf(n);
 const previous=idx>0?p.kids[idx-1].id:p.id;
 editing=null;box.onblur=null;box.hidden=true;box.blur();
 if(prior){
  restorePageState(prior)
 }else{
  const before=snapshot();
  if(p===doc.root)for(const child of n.kids)decorate(child,n.side);
  p.kids.splice(idx,1,...n.kids);
  doc.edges=doc.edges.filter(e=>e.a!==n.id&&e.b!==n.id);index();checkpoint(before)
 }
 const target=dict.get(previous)?.n||cur();
 sel=[target.id];draw();refitIfNeeded();edit(target);
 if(!editing)return;const t=editing.box;t.setSelectionRange(t.value.length,t.value.length);editing.freshBack=true
}
function finish(cancel=false){
 if(!editing)return;if(editing.tipId)return finishTip18(cancel);
 const {box,id,prior}=editing,n=dict.get(id)?.n;editing=null;box.onblur=null;box.hidden=true;box.blur();
 if(cancel&&prior){restorePageState(prior);persist()}
 else if(n){
  const text=box.value.trim()||n.text;
  if(!cancel&&text!==n.text){const prev=prior||snapshot();n.text=text;checkpoint(prev)}
  else if(prior)checkpoint(prior)
 }
 const anchor=!outline&&n&&!cancel&&n!==doc.root?geom.get(id):null;
 draw(anchor);fileStatus();
 if(outline)outline15.focus({preventScroll:true});
 if(!outline&&isFloating(n))return;
 refitIfNeeded();reveal()
}
function add(child,before=false){
 finish();cancelRel();hidePop();
 const active=cur();
 if(!child&&isFloating(active)&&active!==root16())return addFloating(siblingSpot(active));
 const parent=child||active===root16()?active:info(active).p;
 if(info(parent).l>=90||dict.size>=10000)return toast('导图已到编辑上限，请拆分为多张图');
 const prior=snapshot(),n=node(parent===doc.root?'分支主题':'子主题');
 const where=active===parent?parent.kids.length:parent.kids.indexOf(active)+(before?0:1);
 if(parent===doc.root)decorate(n,doc.layout==='both'||active===doc.root?null:active.side);
 showParent16(parent);parent.kids.splice(where,0,n);
 index();sel=[n.id];draw();refitIfNeeded();edit(n,undefined,prior)
}
function toggle(n){
 if(scoped16())return flip16(n);
 if(outline)return toggle15(n);
 if(peek14.has(n.id)&&n.fold){clearPeek14();pick([n.id]);draw();reveal(n.id);return}
 if(!n.kids.length)return toast('当前主题还没有子主题');
 const g=geom.get(n.id),wasFit=fitMode;
 change(()=>{n.fold=!n.fold;sel=[n.id]},{reveal:false});
 if(!outline){
  const h=geom.get(n.id);
  if(wasFit)fit();else if(g&&h){camera.x+=(g.x-h.x)*camera.z;camera.y+=(g.y-h.y)*camera.z;transform();reveal()}
 }
}
function ancestor(a,b){for(let p=b;p;p=info(p)?.p)if(a===p)return true;return false}
function tops(includeRoot=false){
 const selected=new Set(sel);
 return [...dict.values()].map(r=>r.n).filter(n=>{
  if(!selected.has(n.id)||!includeRoot&&n===doc.root)return false;
  for(let p=info(n).p;p;p=info(p).p)if(selected.has(p.id)&&(p!==doc.root||includeRoot))return false;
  return true
 })
}
function remove(ns=tops()){
 if(!ns.length)return toast('中心主题不能删除');
 remember16('删除分支前');
 const p=info(ns[0]).p,a=p?p.kids:doc.floating,idx=a.indexOf(ns[0]);
 change(()=>{
  for(const n of ns){
   const parent=info(n).p,siblings=parent?parent.kids:doc.floating,i=siblings.indexOf(n);
   if(i>=0)siblings.splice(i,1)
  }
  const next=a[idx]||a[idx-1]||p;sel=next?[next.id]:[]
 },{reveal:!!p});
}
function replaceIDs(n){
 n.id=uid();n.kids.forEach(replaceIDs);return n
}
// Only duplicate links whose endpoints are in the copied set.
function parts16(ns){
 const ids=new Set();for(const n of ns)walk(n,k=>ids.add(k.id));
 return {nodes:clone(ns),edges:clone(doc.edges.filter(e=>ids.has(e.a)&&ids.has(e.b))),frames:clone((doc.frames||[]).filter(f=>f.ids.length&&f.ids.every(i=>ids.has(i))))}
}
function freshParts16(pkg){
 const ids=new Map(),pack=clone(pkg);
 for(const n of pack.nodes)walk(n,k=>{const old=k.id;k.id=uid();ids.set(old,k.id)});
 for(const e of pack.edges){e.id=uid();e.a=ids.get(e.a);e.b=ids.get(e.b)}
 for(const f of pack.frames){f.id=uid();f.ids=f.ids.map(i=>ids.get(i))}
 return pack
}
function attach16(pkg){
 if(!pkg)return;
 for(const e of pkg.edges)doc.edges.push(e);
 for(const f of pkg.frames)(doc.frames??=[]).push(f)
}
function duplicate(){
 const ns=tops();if(!ns.length){duplicateDoc();return}
 const pack=parts16(ns);let count=dict.size;
 for(const n of ns)walk(n,()=>count++);
 if(count>10000)return toast('导图已到编辑上限，请拆分为多张图');
 const fresh=freshParts16(pack);
 change(()=>{sel=[];ns.forEach((n,i)=>{
  const p=info(n).p,copy=fresh.nodes[i];
  if(!p){const spot=siblingSpot(n);copy.fx=spot.x;copy.fy=spot.y;doc.floating.push(copy)}
  else p.kids.splice(p.kids.indexOf(n)+1,0,copy);
  sel.push(copy.id)
 });attach16(fresh)})
}
function move(ns,parent,at=null,after=false,side=null){
 if(!ns.length||!parent||ns.some(n=>n===doc.root||!info(n)||ancestor(n,parent)||n===at))return;
 let deep=0;ns.forEach(n=>walk(n,(_,p,d)=>deep=Math.max(deep,d)));
 if(info(parent).l+1+deep>90)return toast('层级过深，请换到上层分支');
 change(()=>{
  for(let n of ns){
   const old=info(n).p,wasFree=!old,a=old?old.kids:doc.floating;
   a.splice(a.indexOf(n),1);delete n.fx;delete n.fy;
   if(parent===doc.root){
    if(wasFree){delete n.slot;delete n.side}
    decorate(n,side||at?.side||n.side)
   }
  }
  showParent16(parent);
  const pos=at?parent.kids.indexOf(at)+(after?1:0):parent.kids.length;
  parent.kids.splice(pos,0,...ns);sel=ns.map(n=>n.id)
 });
}
function insertParent(){
 finish();cancelRel();const ns=tops(),p=ns.length&&info(ns[0]).p;
 if(!p||ns.some(n=>info(n).p!==p))return toast('请先选择同一父主题下的分支');
 let deep=0;ns.forEach(n=>walk(n,a=>deep=Math.max(deep,info(a).l)));
 if(deep>=90||dict.size>=10000)return toast('导图过大，请拆分后编辑');
 const prior=snapshot(),idx=p.kids.indexOf(ns[0]),n=node('父主题',{kids:ns});
 if(p===doc.root){n.side=ns[0].side;n.slot=ns[0].slot;if(ns[0].color)n.color=ns[0].color}
 p.kids=p.kids.filter(k=>!ns.includes(k));p.kids.splice(idx,0,n);index();sel=[n.id];draw();refitIfNeeded();edit(n,undefined,prior)
}
function indent(){
 const ns=tops(),p=ns.length&&info(ns[0]).p;
 if(!p||ns.some(n=>info(n).p!==p))return toast('请选择同一级的主题');
 let prev=p.kids[p.kids.indexOf(ns[0])-1];
 if(!prev)return toast('同级的第一项无法再缩进');
 move(ns,prev)
}
function outdent(){
 const ns=tops(),p=ns.length&&info(ns[0]).p;
 if(!p||!info(p).p)return toast('已在第一级分支');
 if(ns.some(n=>info(n).p!==p))return toast('请选择同一父主题下的分支');
 move(ns,info(p).p,p,true,p.side)
}
function siblingMove(dir){swap17(dir)}
function go(dir,extend=false){
 const n=cur(),g=geom.get(n.id),p=n===root16()?null:info(n).p;
 let target;
 if(dir==='Up'||dir==='Down'){
  const down=dir==='Down';
  if(outline){const ids=visibleIDs15();const j=ids.indexOf(n.id);target=dict.get(ids[j+(down?1:-1)])?.n}
  else if(g){
   let a=[...geom.values()].filter(k=>k.side===g.side&&k.level===g.level&&info(k.n).tree===info(n).tree).sort((a,b)=>a.y-b.y);
   target=a[a.indexOf(g)+(down?1:-1)]?.n;
   if(!p){const row=g.kids.filter(k=>k.side===1);target=(row.length?row:g.kids).at(down?-1:0)?.n}
  }
 }else{
  const d=dir==='Right'?1:-1,side=outline?1:g?.side;
  if(outline&&d===-1&&n.kids.length&&(scoped16()?isOpen16(n):!folds15.has(n.id)))return toggle15(n);
  if(outline&&d===-1&&!p)return;
  if(p&&side!==d)target=p;
  else if((scoped16()?!isOpen16(n):outline?folds15.has(n.id):n.fold)&&n.kids.length)toggle(n);
  else if(!p&&!outline)target=g?.kids.find(k=>k.side===d)?.n;
  else target=n.kids[0]
 }
 if(target){pick(extend?[...sel.filter(id=>id!==target.id),target.id]:[target.id]);reveal()}
}
function cancelRel(){clearLine14();relation=null;$('hint').hidden=true;stage.classList.remove('rel');$('arrow').classList.remove('on')}
function linkTo(n){
 if(!relation)return false;
 if(relation==='@first'){beginLink14(n.id);return true}
 if(n.id===relation)return true;
 const a=relation;cancelRel();
 const old=doc.edges.find(e=>e.a===a&&e.b===n.id);
 if(old)edgeDialog(old);
 else{const e={id:uid(),a,b:n.id,text:''};change(()=>doc.edges.push(e));if(fitMode)fit()}
 return true
}
function actionRel(){
 if(relation){cancelRel();return}
 if(handMode)toolMode(false);if(outline)view(false);
 if(sel.length===2){relation=sel[0];linkTo(cur());return}
 beginLink14(sel.length===1?cur().id:null)
}
const pos=e=>({x:e.clientX-stage.getBoundingClientRect().left,y:e.clientY-stage.getBoundingClientRect().top});
const worldPos=q=>({x:(q.x-camera.x)/camera.z,y:(q.y-camera.y)/camera.z});
let highlight=null;let points=new Map(),pinch=null,prevTap={};
function release(){
 clearMove17();
 clearLine14();
 if(drag?.kind==='floating')clearFloatPreview(drag);
 drag=null;stage.classList.remove('panning','selecting','dragging');$('insertLine').hidden=true;$('ghost').hidden=$('marquee').hidden=true;
 if(highlight){highlight.classList.remove('target');highlight=null}
}
// Keep the secondary button dedicated to pan, including on a topic's badges.
// Browsers can deliver contextmenu on press or release, so it must not end the drag.
let lastPanEnd=null;
function beginRightPan(e,q){
 e.preventDefault();prevTap={};hidePop();
 if(pinch||points.size&& !points.has(e.pointerId))return;
 if(drag?.kind==='box')pick(drag.original);
 release();
 if(editing)finish();
 stage.focus({preventScroll:true});
 stage.setPointerCapture(e.pointerId);
 points.set(e.pointerId,q);
 drag={kind:'pan',targetId:e.target.closest('[data-node]')?.dataset.node,frameId:e.target.closest('[data-frame10]')?.dataset.frame10,manual:true,secondary:true,pid:e.pointerId,q,x:camera.x,y:camera.y,moved:false};
 stage.classList.add('panning')
}
function panTo(e,d){
 const dx=e.clientX-d.q.cx,dy=e.clientY-d.q.cy;
 if(!d.moved&&Math.hypot(dx,dy)<5)return;
 if(!d.moved)fitMode=false;
 d.moved=true;camera.x=d.x+dx;camera.y=d.y+dy;smoothTransform()
}
function endRightPan(e,d){
 panTo(e,d);lastPanEnd={x:e.clientX,y:e.clientY,time:Date.now()};
 points.delete(e.pointerId);release();if(d.moved)stashView12();
 if(stage.hasPointerCapture?.(e.pointerId))stage.releasePointerCapture(e.pointerId);
 if(!d.moved&&e.type==='pointerup'){
  const at={clientX:e.clientX,clientY:e.clientY};
  const f=doc.frames?.find(a=>a.id===d.frameId);
  if(f)return frameMenu10(f,at);
  if(box11)setBox11(false);
  context(at,dict.get(d.targetId)?.n)
 }
}
function moreActions(){
 finish();prevTap={};const el=(outline?listEls:nodeEls).get(cur().id)||(outline?outline15:stage);const a=el.getBoundingClientRect();context({clientX:a.left+a.width/2,clientY:a.top+a.height/2},sel.length?cur():null)
}
function doubleTap(d,e,id,photo){
 const now=Date.now(),touch=e.pointerType==='touch',gap=touch?22:9;
 const same=prevTap.id===id&&prevTap.photo===photo&&prevTap.device===e.pointerType&&prevTap.page===doc.pageId&&
  now-prevTap.time<=(touch?460:500)&&now-d.time<450&&Math.hypot(d.q.x-prevTap.x,d.q.y-prevTap.y)<=gap;
 prevTap=same||now-d.time>=450?{}:{id,photo,device:e.pointerType,page:doc.pageId,time:now,x:d.q.x,y:d.q.y};
 return same
}
stage.onpointerdown=e=>{
 if(e.target===editor&&editing?.tipId)return;
 if(e.button===2&&e.pointerType!=='touch')return beginRightPan(e,{cx:e.clientX,cy:e.clientY});
 if(e.target===editor||e.button>1||drag?.secondary)return;
 const el=e.target.closest('[data-node]'),id=el?.dataset.node,q=pos(e);
 let special=e.target.closest('[data-fold],[data-mark10],[data-frame10],[data-note],[data-edge]')?.dataset;
 if(special){special={...special,isLabel12:!!e.target.closest('[data-label12]'),caption13:!!e.target.closest('[data-plus13],[data-title13]')};prevTap={}}
 finish();hidePop();e.preventDefault();stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);
 points.set(e.pointerId,q);
 if(points.size===2){
  prevTap={};release();const [a,b]=[...points.values()];pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),z:camera.z,x:(a.x+b.x)/2,y:(a.y+b.y)/2};return
 }
 if(pinch||points.size>1)return;
 let multi=e.ctrlKey||e.metaKey||e.shiftKey;
 if((multi||relation)&&special?.mark10)special=null;
 const manual=e.button===1||spacePan||handMode;
 if(manual||multi||relation)prevTap={};
 let kind=manual?'pan':box11?'box':special?'action':id?'node':e.pointerType==='touch'&&!multi?'pan':'box';
 if(relation&&!manual){
  kind='link14';
  if(relation==='@first'&&id)beginLink14(id)
 }
 drag={touch14:e.pointerType==='touch',boxTool:box11&&!manual,q,id,photo:!!e.target.closest('[data-photo]'),special,kind,multi,manual,original:[...sel],base:multi||kind!=='box'?[...sel]:[],time:Date.now(),pid:e.pointerId,x:camera.x,y:camera.y,moved:false};
 if(kind==='node'&&!multi&&!relation&&!sel.includes(id))pick([id]);
};
// Determine the destination from the pointer's final position. Hovering only previews it.
const guide14=$('guide14'),stroke14=$('wire14'),tip14=$('end14');
let hoverLink14=null;
function clearLine14(){
 guide14.style.display='none';hoverLink14?.classList.remove('linkAim14');hoverLink14=null
}
function drawLine14(from,to,mode){
 if(!from||!to){clearLine14();return}
 const z=camera.z,cx=camera.x+from.x*z,cy=camera.y+from.y*z;
 let x=to.x,y=to.y;
 const dx=x-cx,dy=y-cy;
 if(Math.hypot(dx,dy)<2){clearLine14();return}
 const ratio=Math.min((from.w*z/2+2)/(Math.abs(dx)||.001),(from.h*z/2+2)/(Math.abs(dy)||.001),.94);
 let a=cx+dx*ratio,b=cy+dy*ratio;
 if(Math.abs(dx)>from.w*z/2+8&&mode!=='connect'){a=cx+Math.sign(dx)*from.w*z/2;b=cy}
 const t=(a+x)/2;
 const curve=mode==='connect'?'Q'+(t+(y-b)*.15)+' '+((b+y)/2-(x-a)*.15):'C'+t+' '+b+' '+t+' '+y;
 stroke14.setAttribute('d','M'+a+' '+b+curve+' '+x+' '+y);
 tip14.setAttribute('cx',x);tip14.setAttribute('cy',y);
 guide14.dataset.mode=mode;guide14.style.display='block'
}
function rectGap14(g,q){
 const dx=q.x-(camera.x+g.x*camera.z),dy=q.y-(camera.y+g.y*camera.z),w=g.w*camera.z/2,h=g.h*camera.z/2;
 return {dx,dy,w,h,x:Math.max(0,Math.abs(dx)-w),y:Math.max(0,Math.abs(dy)-h)}
}
function nearLink14(q){
 let best=null,score=Infinity;
 for(const g of geom.values()){
  if(g.id===relation)continue;
  const m=rectGap14(g,q);if(m.x>18||m.y>13)continue;
  let a=m.x*m.x+m.y*m.y+Math.abs(m.dy)*.05;
  if(a<score){best=g;score=a}
 }
 return best
}
function previewLink14(q){
 if(!relation||relation==='@first')return;
 const from=geom.get(relation),goal=nearLink14(q),el=goal&&nodeEls.get(goal.id);
 if(el!==hoverLink14){hoverLink14?.classList.remove('linkAim14');hoverLink14=el;el?.classList.add('linkAim14')}
 if(goal&&from){
  const {x,y,z}=camera;
  let u=from.x-goal.x,v=from.y-goal.y,t=Math.min((goal.w/2+4)/(Math.abs(u)||.001),(goal.h/2+4)/(Math.abs(v)||.001));
  q={x:x+(goal.x+t*u)*z,y:y+(goal.y+t*v)*z}
 }
 drawLine14(from,q,'connect')
}
function beginLink14(id){
 relation=id||'@first';pick(id?[id]:[]);
 $('hint').firstChild.textContent=id?'点击另一主题完成连线':'点击或拖动，连接两个主题';
 sync()
}
function finishLink14(d,q){
 const goal=nearLink14(q);
 if(goal&&relation&&relation!=='@first')linkTo(goal.n);
 else if(!d.moved&&d.id&&relation==='@first')beginLink14(d.id);
 else if(!d.moved&&!d.id)cancelRel();
 else clearLine14()
}
function dropPlan(q,d){
 const {ns,blocked}=d,z=camera.z;
 if(!ns?.length||q.x<0||q.y<0||q.x>=stage.clientWidth||q.y>=stage.clientHeight)return null;
 if(d.excluded?.some(b=>q.x>=b.left&&q.x<b.right&&q.y>=b.top&&q.y<b.bottom))return null;
 let best=null,metric=null,score=Infinity,overSource=false;
 const touch=d.touch14,rx=touch?52:42,ry=touch?38:30;
 for(const g of geom.values()){
  const ox=q.x-camera.x-g.x*z,oy=q.y-camera.y-g.y*z,w=g.w*z/2,h=g.h*z/2;
  const x=Math.max(0,Math.abs(ox)-w),y=Math.max(0,Math.abs(oy)-h);
  if(x>rx||y>ry)continue;
  if(blocked.has(g.id)){
   if(x===0&&y===0&&!d.roots?.includes(info(g.n).tree))overSource=true;
   continue
  }
  const weight=x*x/(rx*rx)+y*y/(ry*ry)+.00012*Math.abs(oy)+.000003*Math.abs(ox);
  if(weight<score){best=g;metric={x,y,oy,ox,w,h};score=weight}
 }
 if(overSource)return null;
 if(!best)return {free:true,label:ns.every(isFloating)?'':'松开变为浮动主题'};
 const n=best.n,label=n.text.slice(0,18)||'图片主题',p=n===root16()?null:info(n).p;
 // The middle accepts children. The upper and lower bands extend well beyond the label.
 const band=Math.max(4,Math.min(metric.h*.60,metric.h-6));
 if(!d.hasFloat&&p&&Math.abs(metric.oy)>band&&(metric.y>0||metric.x<24)){
  const after=metric.oy>0;
  return {parent:p,at:n,after,side:best.side,label:'移到「'+label+'」'+(after?'下方':'上方'),id:n.id}
 }
 const side=n===doc.root&&doc.layout==='both'?(metric.ox<0?-1:1):undefined;
 return {parent:n,side,label:'成为「'+label+'」的子主题',id:n.id}
}
function showDropTarget(d,q,e){
 const plan=dropPlan(q,d);d.plan=plan;
 const guide=$('insertLine'),ref=plan?.at&&geom.get(plan.at.id),z=camera.z;
 const candidate=plan?.id&&!ref?nodeEls.get(plan.id):null;
 if(highlight!==candidate){
  highlight?.classList.remove('target');highlight=candidate;highlight?.classList.add('target')
 }
 guide.hidden=!ref;
 const origin=geom.get(info(d.ns[0])?.p?.id);
 const dest=plan?.parent&&geom.get(plan.parent.id);
 if(ref){
  const width=Math.max(84,ref.w*z+22),top=camera.y+ref.y*z+(plan.after?1:-1)*(ref.h*z/2+Math.min(8,5*z+2));
  const left=camera.x+ref.x*z-width/2;
  Object.assign(guide.style,{top:top-1.5+'px',left:left+'px',width:width+'px'});
  drawLine14(dest,{x:ref.side===-1?left+width:left,y:top},'insert')
 }else if(dest){
  const moving=geom.get(d.ns[0].id);
  if(d.hasFloat&&d.origins.length){
   const o=d.origins[0];drawLine14(dest,{x:camera.x+o.x*z+q.x-d.q.x,y:camera.y+o.y*z+q.y-d.q.y},'attach')
  }else{
   const src=moving||origin;
   const dx=dest.x-src.x,dy=dest.y-src.y;
   const t=Math.min(src.w/2/(Math.abs(dx)||.001),src.h/2/(Math.abs(dy)||.001));
   drawLine14(dest,{x:camera.x+(src.x+dx*t)*z,y:camera.y+(src.y+dy*t)*z},'attach')
  }
 }else if(plan?.free&&origin)drawLine14(origin,q,'free');
 else clearLine14();
 const g=$('ghost'),label=plan?plan.label:'松开取消';
 if(!label){g.hidden=true;return}
 g.hidden=false;
 if(g.textContent!==label||d.lastLabel14!==label){
  g.textContent=label;d.lastLabel14=label;d.labelW14=g.offsetWidth;d.labelH14=g.offsetHeight
 }
 const left=e.clientX+19,top=e.clientY+23;
 g.style.left=Math.max(8,Math.min(innerWidth-d.labelW14-8,left))+'px';
 g.style.top=(top+d.labelH14+10>innerHeight?e.clientY-17-d.labelH14:top)+'px'
}

function finishDrop(d,q){
 const plan=dropPlan(q,d),dx=(q.x-d.q.x)/d.zoom,dy=(q.y-d.q.y)/d.zoom;
 release();
 if(!plan||Math.hypot(q.x-d.q.x,q.y-d.q.y)<5)return;
 if(!plan.free)return move(d.ns,plan.parent,plan.at,plan.after,plan.side);
 const moved=d.origins.map(({n,x,y})=>({n,x:x+dx,y:y+dy}));
 if(moved.some(p=>!coordsOk(p.x,p.y)))return toast('已到画布边缘');
 fitMode=false;
 change(()=>{
  for(const {n,x,y} of moved){
   const p=info(n).p;
   if(p){
    p.kids.splice(p.kids.indexOf(n),1);if(n.slot===undefined)n.slot=doc.floating.length%6;
    doc.floating.push(n)
   }
   n.fx=x;n.fy=y
  }
  sel=moved.map(v=>v.n.id)
 },{reveal:false})
}
stage.onpointermove=e=>{
 if(relation&&!pinch&&!drag?.manual)previewLink14(pos(e));
 if(!points.has(e.pointerId))return;
 if(drag?.secondary&&e.pointerId===drag.pid){
  if(typeof e.buttons==='number'&&!(e.buttons&2))endRightPan(e,drag);
  else panTo(e,drag);
  return
 }
 const q=pos(e);points.set(e.pointerId,q);
 if(pinch&&points.size===2){
  const [a,b]=[...points.values()];let x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  camera.x+=x-pinch.x;camera.y+=y-pinch.y;pinch.x=x;pinch.y=y;
  zoomAt(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,x,y);return
 }
 if(!drag||drag.pid!==e.pointerId)return;
 const d=drag,dx=q.x-d.q.x,dy=q.y-d.q.y;
 if(!d.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?10:6))return;
 if(!d.moved){
  prevTap={};d.moved=true;
  if(d.kind==='link14'&&relation&&d.id&&relation!==d.id){beginLink14(d.id);previewLink14(q)}
  if(d.kind==='node'&&d.id===root16().id)d.kind='pan';
  if(d.kind==='box')stage.classList.add('selecting');
  if(d.kind==='node')stage.classList.add('dragging');
  if(d.kind==='node'){
   if(!sel.includes(d.id))pick([d.id]);
   d.ns=tops().filter(n=>n!==root16()&&geom.has(n.id));d.zoom=camera.z;d.hasFloat=d.ns.some(isFloating);
   d.excluded=[];
   d.origins=d.ns.map(n=>({n,x:geom.get(n.id).x,y:geom.get(n.id).y}));
   d.blocked=new Set();for(const branch of d.ns)walk(branch,n=>d.blocked.add(n.id));
   if(d.hasFloat&&!relation)startFloatDrag(d)
  }
 }
 if(d.kind==='floating'){previewFloatDrag(d,dx,dy);showDropTarget(d,q,e);return}
 if(d.kind==='pan'){
  stage.classList.add('panning');camera.x=d.x+dx;camera.y=d.y+dy;fitMode=false;smoothTransform()
 }else if(d.kind==='box'){
  const x=Math.min(d.q.x,q.x),y=Math.min(d.q.y,q.y);
  $('marquee').hidden=false;Object.assign($('marquee').style,{top:y+'px',left:x+'px',width:Math.abs(dx)+'px',height:Math.abs(dy)+'px'});
  const a=worldPos({x,y}),b=worldPos({x:x+Math.abs(dx),y:y+Math.abs(dy)});
  pick([...d.base,...[...geom.values()].filter(g=>g.x+g.w/2>a.x&&g.x-g.w/2<b.x&&g.y+g.h/2>a.y&&g.y-g.h/2<b.y).map(g=>g.id)])
 }else if(d.kind==='node'&&!relation&&d.ns.length){
  showDropTarget(d,q,e)
 }
};
stage.onpointerup=e=>{
 if(drag?.secondary&&e.pointerId===drag.pid)return endRightPan(e,drag);
 points.delete(e.pointerId);if(pinch){if(!points.size)pinch=null;return}
 const d=drag;if(!d||e.pointerId!==d.pid)return;
 if(d.kind==='link14'){release();if(relation)finishLink14(d,pos(e));return}
 if(d.moved&&!relation&&d.ns?.length&&(d.kind==='floating'||d.kind==='node'))return finishDrop(d,pos(e));
 release();
 if(d.manual)return;
 if(d.moved){
  if(d.kind==='pan')stashView12();
  if(d.boxTool){setBox11(false);if(sel.length)frameAction10()}
  return
 }
 let n=dict.get(d.id)?.n;
 if(d.boxTool&&n){
  if(doubleTap(d,e,n.id,d.photo)){setBox11(false);pick([n.id]);return edit(n)}
  pick(sel.includes(n.id)?sel.filter(id=>id!==n.id):[...sel,n.id]);return
 }
 if(d.kind==='action'){
  const a=d.special;
  if(a.fold&&n)toggle(n);
  if(a.mark10&&n)dropMark10(n);
  if(a.frame10){const f=doc.frames?.find(f=>f.id===a.frame10);if(a.isLabel12&&summary12(f))summaryEdit12(f);else if(a.caption13)titleFrame13(f);else frameMenu10(f,{clientX:e.clientX,clientY:e.clientY})}
  if(a.note&&n){pick([n.id]);notes(n)}
  if(a.edge)edgeDialog(doc.edges.find(r=>r.id===a.edge));
  return
 }
 if(!n){
  const linking=!!relation;cancelRel();
  if(!d.multi)pick([]);
  if(linking||d.multi)prevTap={};
  else if(doubleTap(d,e,'',false)){if(box11)setBox11(false);addFloating(worldPos(d.q))}
  return
 }
 if(linkTo(n)){prevTap={};return}
 if(d.multi){pick(sel.includes(n.id)?sel.filter(id=>id!==n.id):[...sel,n.id]);prevTap={};return}
 pick([n.id]);
 if(e.pointerType==='touch'&&Date.now()-d.time>=500){context(e,n);prevTap={};return}
 if(doubleTap(d,e,n.id,d.photo)){
  if(d.photo&&n.picture)picturePanel(n);
  else edit(n)
 }
};
stage.addEventListener('lostpointercapture',e=>{
 points.delete(e.pointerId);
 if(drag&&drag.pid===e.pointerId){prevTap={};release()}
 if(!points.size)pinch=null
});
stage.addEventListener('pointerleave',()=>{if(relation&&!drag)clearLine14()});
stage.onpointercancel=()=>{prevTap={};points.clear();pinch=null;release()};
stage.oncontextmenu=e=>{
 if(e.target===editor)return;
 e.preventDefault();
 if(drag?.secondary||lastPanEnd&&Date.now()-lastPanEnd.time<260)return;
 const f=doc.frames?.find(a=>a.id===e.target.closest('[data-frame10]')?.dataset.frame10);
 if(f)return frameMenu10(f,e);
 context(e,dict.get(e.target.closest('[data-node]')?.dataset.node)?.n)
};
stage.onauxclick=e=>{if(e.button===2)e.preventDefault()};
window.addEventListener('contextmenu',e=>{
 if(drag?.secondary||lastPanEnd&&Date.now()-lastPanEnd.time<220&&Math.hypot(e.clientX-lastPanEnd.x,e.clientY-lastPanEnd.y)<5){
  e.preventDefault();e.stopPropagation()
 }
},true);
stage.addEventListener('wheel',e=>{
 prevTap={};if(drag?.secondary||drag?.kind==='floating'||drag?.kind==='node'){e.preventDefault();return}
 if(e.target===editor||editing)return;
 e.preventDefault();let q=pos(e);
 if(e.ctrlKey||e.metaKey||!mac&&(e.deltaMode||Math.abs(e.deltaY)>=70&&e.deltaX===0&&!e.shiftKey)){
  zoomAt(camera.z*Math.exp(-clamp(e.deltaY*(e.deltaMode ? .05 : e.ctrlKey ? .009 : .0016),-.42,.42)),q.x,q.y)
 }else{camera.x-=e.shiftKey?e.deltaY:e.deltaX;camera.y-=e.shiftKey?0:e.deltaY;fitMode=false;smoothTransform()}
},{passive:false});

// The handle does not replace the label, so normal clicks and double clicks stay local.
const tip17=document.createElement('div');tip17.id='moveHint17';tip17.hidden=true;document.body.append(tip17);
const grip17='<button type="button" tabindex="-1" class="grip17" aria-label="拖动排序" title="拖动排序，拖到文字中间作为子主题"><svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">'+[4,9,14].map(y=>'<circle cx="4" cy="'+y+'" r="1.25"/><circle cx="10" cy="'+y+'" r="1.25"/>').join('')+'</svg></button>';
let arm17=null,blockedClick17=false;
function clearMove17(){
 const d=drag;
 arm17=null;
 if(d?.kind!=='list17')return;
 cancelAnimationFrame(d.raf);
 d.el?.classList.remove('above17','within17','below17');
 for(const el of d.sources)el.classList.remove('moving17');
 tip17.hidden=true;outline15.classList.remove('movingList17');
 if(outline15.hasPointerCapture(d.pid))outline15.releasePointerCapture(d.pid);
 blockedClick17=true;setTimeout(()=>blockedClick17=false,0)
}
function plan17(d,x,y){
 const box=outline15.getBoundingClientRect();
 if(x<box.left+1||x>=box.right-1||y<box.top||y>=box.bottom)return;
 let el=document.elementFromPoint(x,y)?.closest('[data-row]');
 if(!el){
  const b=paper.getBoundingClientRect();
  el=document.elementFromPoint(b.right-20,y)?.closest('[data-row]')
 }
 if(!el||!paper.contains(el))return;
 const n=dict.get(el.dataset.row)?.n;
 if(!n||d.ns.some(m=>ancestor(m,n)))return;
 const r=el.getBoundingClientRect(),p=info(n).p,margin=Math.min(15,r.height*.30);
 const pos=!p||n===root16()?'within17':y<r.top+margin?'above17':y>r.bottom-margin?'below17':'within17';
 const child=pos==='within17',after=pos==='below17';
 const name=(n.text||'图片主题').slice(0,20);
 return {el,pos,parent:child?n:p,at:child?null:n,after,label:child?'移入「'+name+'」':'放在「'+name+'」'+(after?'之后':'之前')}
}
function preview17(d){
 if(drag!==d)return;
 const {cx:x,cy:y}=d;
 const plan=plan17(d,x,y);
 if(plan?.el!==d.el||plan?.pos!==d.pos){
  d.el?.classList.remove('above17','within17','below17');
  d.el=plan?.el;d.pos=plan?.pos;d.el?.classList.add(d.pos)
 }
 d.plan=plan;
 tip17.hidden=!plan;
 if(plan){
  if(tip17.textContent!==plan.label)tip17.textContent=plan.label;
  tip17.style.left=clamp(x+20,6,innerWidth-tip17.offsetWidth-8)+'px';
  tip17.style.top=(y+58>innerHeight?y-45:y+19)+'px'
 }
}
function edgeScroll17(d){
 if(drag!==d)return;
 const v=outline15.getBoundingClientRect(),t=d.cy-v.top,b=v.bottom-d.cy;
 if(t>=0&&b>=0&&d.cx>=v.left&&d.cx<=v.right&&(t<52||b<52)){
  const old=outline15.scrollTop;
  outline15.scrollTop+=Math.sign(t-b)*Math.ceil((52-Math.min(t,b))*.26);
  if(old!==outline15.scrollTop)preview17(d)
 }
 d.raf=requestAnimationFrame(()=>edgeScroll17(d))
}
paper.addEventListener('pointerdown',e=>{
 if(!outline||e.button!==0||editing||drag||e.ctrlKey||e.metaKey||e.shiftKey||dlg.open)return;
 const grip=e.target.closest('.grip17');
 if(!grip&&(e.pointerType!=='mouse'||e.target.closest('button,img,textarea')))return;
 const el=e.target.closest('[data-row]'),n=dict.get(el?.dataset.row)?.n;
 if(!n||n===root16())return;
 arm17={x:e.clientX,y:e.clientY,pid:e.pointerId,id:n.id,page:doc.pageId};
 if(grip)e.preventDefault()
});
window.addEventListener('pointermove',e=>{
 if(arm17&&arm17.pid===e.pointerId){
  const a=arm17;
  if(!outline||doc.pageId!==a.page||!dict.has(a.id)||!e.buttons||drag||editing){arm17=null;return}
  if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return;
  arm17=null;
  const original=sel.slice();if(!sel.includes(a.id))pick([a.id]);
  const ns=tops().filter(n=>n!==root16()&&listEls.has(n.id));
  if(!ns.length)return;
  const sources=ns.map(n=>listEls.get(n.id));
  drag={kind:'list17',ns,pid:a.pid,sources,original};
  try{outline15.setPointerCapture(e.pointerId)}catch{}
  for(const el of sources)el.classList.add('moving17');
  outline15.classList.add('movingList17');
  const m=drag;m.raf=requestAnimationFrame(()=>edgeScroll17(m))
 }
 const d=drag;if(d?.kind!=='list17'||d.pid!==e.pointerId)return;
 e.preventDefault();d.cx=e.clientX;d.cy=e.clientY;preview17(d)
},{passive:false});
function endListDrag17(e){
 if(arm17?.pid===e.pointerId)arm17=null;
 const d=drag;if(d?.kind!=='list17'||d.pid!==e.pointerId)return;
 const plan=e.type==='pointerup'&&outline?plan17(d,e.clientX,e.clientY):null;
 release();
 if(plan){
  const {parent,at,after}=plan;
  if(at&&info(at)?.p!==parent)return;
  if(at&&d.ns.every(n=>info(n).p===parent)){
   const rest=parent.kids.filter(n=>!d.ns.includes(n));rest.splice(rest.indexOf(at)+(after?1:0),0,...d.ns);
   if(parent.kids.every((v,i)=>rest[i]===v))return
  }
  move(d.ns,parent,at,after,at?.side);
  if(sel.length)showRow15(sel.at(-1))
 }else pick(d.original);
 outline15.focus({preventScroll:true})
}
window.addEventListener('pointerup',endListDrag17,true);
window.addEventListener('pointercancel',endListDrag17,true);
outline15.addEventListener('lostpointercapture',endListDrag17);
function swap17(dir){
 const ns=tops().filter(n=>n!==root16()),p=ns.length&&info(ns[0]).p;
 if(!p||ns.some(n=>info(n).p!==p))return;
 const siblings=p.kids.filter(k=>outline||p!==doc.root||sideFor(k)===sideFor(ns[0]));
 const a=siblings.indexOf(ns[0]);
 if(a<0||ns.some((n,i)=>siblings[a+i]!==n))return toast('请选中连续的同级主题');
 const other=siblings[dir<0?a-1:a+ns.length];
 if(other)move(ns,p,other,dir>0,ns[0].side)
}


paper.onclick=e=>{
 if(editing||blockedClick17)return;
 const item=e.target.closest('[data-row]');if(!item)return;
 const id=item.dataset.row,n=dict.get(id).n;
 outline15.focus({preventScroll:true});
 if(e.target.closest('[data-done15]')){if(e.detail<2)done15(n);return}
 if(e.target.closest('[data-mark10]'))return dropMark10(n);
 if(e.shiftKey&&!e.ctrlKey&&!e.metaKey&&sel.length&&listEls.has(sel[0])){
  const ids=visibleIDs15(),a=ids.indexOf(sel[0]),b=ids.indexOf(id);
  pick(a<=b?ids.slice(a,b+1):ids.slice(b,a+1).reverse());return
 }
 if(e.ctrlKey||e.metaKey||e.shiftKey){pick(sel.includes(id)?sel.filter(k=>k!==id):[...sel,id]);return}
 pick([id]);
 if(e.target.closest('[data-photo]'))picturePanel(n);else if(e.target.closest('[data-note]'))notes(n);
 else if(e.target.closest('[data-toggle]')&&e.detail<2)toggle(n);
};
paper.ondblclick=e=>{
 if(editing||dlg.open||e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey||e.target.closest('button,[data-photo],textarea'))return;
 const id=e.target.closest('[data-row]')?.dataset.row;
 if(id){e.preventDefault();pick([id]);edit(dict.get(id).n)}
 else if(e.target===paper){e.preventDefault();pick([]);const last=doc.floating.at(-1);addFloating(last?siblingSpot(last):{x:0,y:bounds.bottom+92})}
};
paper.oncontextmenu=e=>{if(editing)return;e.preventDefault();context(e,dict.get(e.target.closest('[data-row]')?.dataset.row)?.n)};
let anchor=null;
function hidePop(){
 if(anchor instanceof Element)anchor.classList.remove('on');
 anchor=null;pop.hidden=true;pop.innerHTML=''
}
function menu(el,html,fn,cls=''){
 if(anchor===el&&!pop.hidden){hidePop();return}
 hidePop();anchor=el;pop.className='pop '+cls;pop.innerHTML=html;pop.hidden=false;
 let x,y;
 if(el instanceof Element){
  el.classList.add('on');const r=el.getBoundingClientRect();
  x=el.id==='files'?r.left:el.id==='export'?r.right-pop.offsetWidth:r.left+r.width/2-pop.offsetWidth/2;y=r.bottom+9
  if(cls==='pagesMenu'){x=r.left;y=r.top-pop.offsetHeight-11}
 }else{x=el.clientX;y=el.clientY}
 pop.style.left=clamp(x,9,innerWidth-pop.offsetWidth-9)+'px';
 pop.style.top=clamp(y,9,innerHeight-pop.offsetHeight-9)+'px';pop.scrollTop=0;
 pop.onclick=e=>{
  const b=e.target.closest('button[data-cmd]');if(!b)return;
  const cmd=b.dataset.cmd;hidePop();fn(cmd)
 };
}
const row=(cmd,name,ic='',tip='',active=false,cls='')=>'<button class="row '+(active?'on ':'')+cls+'" data-cmd="'+esc(cmd)+'">'+(ic?icon(ic):'')+'<span class="short">'+esc(name)+'</span>'+(tip?'<small>'+esc(tip)+'</small>':active?'<span class="checkmark">'+icon('check','sm')+'</span>':'')+'</button>';
const section=s=>'<div class="section">'+s+'</div>';
function modal(head,content,actions,ready){
 dlg.removeAttribute('aria-label');
 hidePop();if(dlg.open)dlg.close();
 dlg.innerHTML='<div class="head"><h3>'+esc(head)+'</h3><button class="square" aria-label="关闭" data-close>'+icon('x')+'</button></div>'+content+(actions?'<div class="foot">'+actions.map(([title,fn,cls],i)=>'<button class="'+(cls||'')+'" data-i="'+i+'">'+esc(title)+'</button>').join('')+'</div>':'');
 dlg.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close'))dlg.close();
  if(b.dataset.i){dlg.close();actions[+b.dataset.i][1]?.()}
 };
 dlg.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&(e.target.tagName==='INPUT'||(e.target.tagName==='TEXTAREA'&&(e.ctrlKey||e.metaKey)))){e.preventDefault();dlg.querySelector('.primary')?.click()}};
 dlg.showModal();ready?.()
}
function form(head,value,fn,area=false,extra=[],hint=''){
 const input=area?'<textarea class="field" id="field" rows="7" maxlength="30000" placeholder="补充说明、解题思路或备忘…">'+esc(value)+'</textarea>':'<input class="field" id="field" maxlength="80" value="'+esc(value)+'">';
 modal(head,input+(hint?'<p class="muted">'+esc(hint)+'</p>':''),[...extra,['取消'],['确定',()=>fn($('field').value.trim()),'primary']],()=>{$('field').focus();if(!area)$('field').select()})
}
function notes(n=cur()){form('主题备注',n.note||'',v=>change(()=>{n.note=v}),true)}
function edgeDialog(e){
 if(!e)return;
 form('连线说明',e.text,v=>change(()=>e.text=v),false,[['删除连线',()=>change(()=>doc.edges=doc.edges.filter(k=>k!==e)),'danger']])
}

// History belongs to this local draft. Never overwrite a bound file on restore.
const archived16=new Map(),problems16=new Map();
let revisionTail16=Promise.resolve();
function versionsDB16(){
 return new Promise((ok,bad)=>{
  const req=indexedDB.open(pref+'revisions16',1);
  req.onupgradeneeded=()=>{
   const db=req.result;
   db.createObjectStore('index',{keyPath:'seq',autoIncrement:true}).createIndex('doc','doc');
   db.createObjectStore('body');
  };
  req.onsuccess=()=>ok(req.result);
  req.onerror=req.onblocked=()=>bad(Error('无法访问本机历史记录'))
 })
}
async function tx16(write,fn){
 const db=await versionsDB16();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(['index','body'],write?'readwrite':'readonly');
  let ret;
  tx.oncomplete=()=>resolve(ret);tx.onabort=tx.onerror=()=>reject(Error('历史记录写入或读取失败'));
  fn(tx.objectStore('index'),tx.objectStore('body'),v=>ret=v)
 })}finally{db.close()}
}
function remember16(label='自动保留',manual=false){
 const id=doc.id,now=Date.now(),source=manual?JSON.stringify(doc):savedRaw;
 if(!source||(!manual&&label==='自动保留'&&now-(archived16.get(id)||0)<300000))return revisionTail16;
 archived16.set(id,now);
 revisionTail16=revisionTail16.then(async()=>{
  if(source.length>6000000)throw Error('导图较大，请另存为独立文件');
  const d=JSON.parse(source);if(!d?.root||d.id!==id)return;
  const pages=allPages(d);let size=0;for(const p of pages)walkPage(p,()=>size++);
  const meta={doc:id,stamp:now,label,title:title(d),size,count:pages.length,bytes:source.length*2,preview:d.root.kids.map(n=>n.text).slice(0,5).join(' · ').slice(0,100)};
  await tx16(true,(idx,body)=>{
   idx.getAll().onsuccess=e=>{
    const list=e.target.result.reverse(),last=list.find(x=>x.doc===id);
    const put=()=>{
     let bytes=meta.bytes,count=1,local=1;
     for(const entry of list){
      if(entry.doc===id&&++local>12||count>=180||bytes+entry.bytes>48000000){
       body.delete(entry.seq);idx.delete(entry.seq)
      }else{bytes+=entry.bytes;count++}
     }
     idx.add(meta).onsuccess=e=>body.put(source,e.target.result)
    };
    if(last){
     body.get(last.seq).onsuccess=r=>{
      if(r.target.result===source&&(!manual||last.label===label))return;
      put()
     }
    }else put()
   }
  });
  problems16.delete(id)
 }).catch(e=>{archived16.delete(id);problems16.set(id,e?.message||'本机历史记录不可用')});
 return revisionTail16
}
function forgetHistory16(id){
 archived16.delete(id);problems16.delete(id);
 revisionTail16=revisionTail16.then(()=>tx16(true,(idx,body)=>{
  idx.index('doc').getAllKeys(id).onsuccess=e=>{for(const seq of e.target.result){body.delete(seq);idx.delete(seq)}}
 })).catch(()=>{})
}
async function historyList16(id){
 await revisionTail16;
 return tx16(false,(idx,body,set)=>{idx.index('doc').getAll(id).onsuccess=e=>set(e.target.result.reverse())})
}
async function restoreCopy16(id,seq){
 const source=await tx16(false,(idx,body,set)=>{body.get(seq).onsuccess=e=>set(e.target.result)});
 if(!source)throw Error('这条记录已过期，请重新打开历史记录');
 const d=JSON.parse(source);
 if(d.id!==id||!d.root)throw Error('无法核对原导图，已停止恢复');
 const keys=imageKeys(d);
 for(const k of keys)if(!images.has(k)){
  const data=await ztInstaller.store('image:'+k);
  if(!data)throw Error('本机缺少历史图片，请打开原始文件');
  rememberPicture(k,data,false)
 }
 const copy=nativeDoc(JSON.parse(await diskData(d).text()));
 if(doc.id!==id||!dlg.open||!$('versions16'))return;
 copy.id=uid();copy.name=title(d).slice(0,62)+' · 恢复副本';
 dlg.close();switchDoc(copy);
 if(home&&homeOpen)autoSave();
 toast('已打开恢复副本，原导图保留在原标签')
}
async function history16(){
 finish();hidePop();const id=doc.id;
 modal('本机历史版本','<div id="versions16"><div class="vTitle16"></div><div id="records16">正在读取…</div><p class="muted">每次打开后的首次编辑前自动留存，连续编辑时每 5 分钟最多留一次，另保留删除前的版本。每份草稿最多 12 条，空间不足时可能更少。仅在此浏览器保存，清理浏览器数据会清除记录。</p><div id="issue16" role="status"></div></div>',[['关闭'],['保留当前版本',async()=>{if(doc.id!==id)return;await remember16('手动保留',true);if(doc.id===id&&!dlg.open)history16()},'primary']]);
 const area=$('records16'),msg=$('issue16');dlg.querySelector('.vTitle16').textContent=title(doc);
 try{
  const rows=await historyList16(id);if(!area.isConnected)return;
  area.textContent=rows.length?'':'暂时没有历史版本，可以先保留当前版本。';
  if(problems16.has(id))msg.textContent=problems16.get(id);
  for(const x of rows){
   const el=document.createElement('div');el.className='versionRow16';
   const date=new Date(x.stamp),pad=x=>String(x).padStart(2,'0');
   const stamp=date.getFullYear()+'/'+pad(1+date.getMonth())+'/'+pad(date.getDate())+'  '+pad(date.getHours())+':'+pad(date.getMinutes())+':'+pad(date.getSeconds());
   el.innerHTML='<div><b>'+stamp+' <em>'+esc(x.label)+'</em></b><div>'+x.count+' 页 · '+x.size+' 个主题　'+esc(x.preview||x.title)+'</div></div><button>恢复为副本</button>';
   el.title=x.title+' · '+x.preview;
   el.querySelector('button').onclick=async()=>{
    if(area.inert)return;area.inert=true;msg.textContent='正在读取…';
    try{await restoreCopy16(id,x.seq)}
    catch(e){msg.textContent=e.message||'恢复失败，原图未改动'}finally{area.inert=false}
   };
   area.append(el)
  }
 }catch{msg.textContent='当前浏览器不支持本机历史记录，请使用另存为。';area.textContent=''}
}


function docMenu(at=$('manage10')){
 finish();
 const html=row('source14','下载原文件','folder11')+row('history16','本机历史版本','clock')+row('rename','重命名导图','file')+row('dup','创建副本','copy')+row('saveAs','另存为…','save',mod+shift+'S')+'<hr>'+row('grades','初中数学模板','filePlus11','新建 3 页')+'<hr>'+row('manage',home?'管理保存位置':'连接本地文件夹','folder11')+row('data','存储说明','file')+row('help','快捷键','help','?')+'<hr>'+row('version','版本与更新','update11',macState.version)+(at===$('manage10')?row('aboutAuthor','关于作者','profile'):'');
 menu(at,html,cmd=>({history16,source14:()=>source14(),rename:renameCurrent11,dup:duplicateDoc,saveAs:()=>saveFile(true),manage:folderSettings11,data:storageInfo,help,grades:gradeBook,version:showUpgrade,aboutAuthor})[cmd]?.())
}
function folderSettings11(){return home?libraryPrefs(home):chooseFolder(false)}
async function changeName11(r){
 if(sideBusy10||removing9)return;
 const folder=home;
 await openRecords10([r]);
 if(folder===home&&(r.draft?r.draft===doc.id:recordMatches(r,getBinding(doc),folder)))renameCurrent11()
}
function renameCurrent11(){
 finish();hidePop();
 const target=doc,f=home,b=getBinding(target,f),disk=!!b?.base;
 form('重命名导图',disk?b.base:title(target),async value=>{
  const name=disk?value.replace(/\.zhitu$/i,''):value;
  if(doc!==target||home!==f||!name)return;
  if(!disk){target.name=name;updateBook();return}
  if(name===b.base)return;
  if(name!==tidyName(name)||name.startsWith('.'))return toast('文件名含有特殊字符，请换个名称。');
  let msg='';sideLock10(true);removing9=true;
  try{
   drain();await chain;
   const link=getBinding(target,f);
   if(!homeOpen||!await permitted(f.handle,true))throw Error('文件夹未连接，请重新授权。');
   if(!link||link.base!==b.base||link.pending||link.external||fileJobs.has(target.id)||!samePath(pathFor(f,link),pathFor(f,b)))throw Error('请先确认文件已保存，再重命名。');
   msg=await renameDisk11(f,target,link,name)
  }catch(e){msg=folderError(e)}
  finally{sideLock10(false);removing9=false}
  if(!side10.hidden)await folderView(mode10,true);
  if(msg)toast(msg,5200)
 },false,[],disk?'同步修改文件夹中的导图和配套 PDF 文件名。':fileHandle?'修改当前导图标题，独立文件名保持不变。':'')
}
async function renameDisk11(f,target,b,name){
 const dir=await directoryAt(f,pathFor(f,b)),old=b.base;
 const conflict='原文件有变化，请重新打开后再重命名。';
 if(await existing(dir,name+'.zhitu')||await existing(dir,name+'.pdf'))throw Error('此处已有同名文件，请换个名称。');
 const source=await dir.getFileHandle(old+'.zhitu'),file=await source.getFile();
 const pdf=await existing(dir,old+'.pdf'),pdfFile=pdf?await pdf.getFile():null,paired=pdfFile&&await ours9(pdfFile);
 if(fileStamp9(file)!==b.z||(paired?fileStamp9(pdfFile):null)!==b.p)throw Error(conflict);
 const data=JSON.parse(await file.text());
 if(data?.format!=='zhitu'||!data.map)throw Error('不能重命名此文件格式。');
 const assertCurrent=()=>{
  if(target!==doc||home!==f||fileJobs.has(doc.id)||changedElsewhere(localStorage.getItem(pref+target.id))||JSON.stringify(getBinding(target,f))!==JSON.stringify(b))throw Error(conflict)
 };
 assertCurrent();
 data.map.name=name;
 const create=async(suffix,content)=>{
  const path=name+suffix,stampNew=await safeWrite(dir,path,content,null);
  const written=await (await dir.getFileHandle(path)).getFile();
  const digest=ztInstaller.readDigest;
  if(fileStamp9(written)!==stampNew||await digest(await written.arrayBuffer())!==await digest(await content.arrayBuffer()))throw Error('新文件校验失败，已保留原文件。');
  return stampNew
 };
 const z=await create('.zhitu',new Blob([JSON.stringify(data)]));
 const p=paired?await create('.pdf',new Blob([await pdfFile.arrayBuffer()])):null;
 const unchanged=async(h,rev)=>{
  const current=await existing(dir,h.name);
  return current&&await h.isSameEntry(current)&&await stamp(current)===rev
 };
 if(!await unchanged(source,b.z)||paired&&!await unchanged(pdf,b.p))throw Error(conflict+' 已保留两份文件。');
 assertCurrent();
 setBinding(target,{...b,base:name,z,p},f);
 target.name=name;diskVersion=bookVersion(target);persist();sync();showState();
 if(!storageOK||getBinding(target,f)?.base!==name)return '草稿状态已变化，已保留原文件和新文件。';
 try{
  if(await stamp(await existing(dir,name+'.zhitu'))!==z||!await unchanged(source,b.z))throw Error();
  await dir.removeEntry(source.name);
  if(paired){
   if(await stamp(await existing(dir,name+'.pdf'))!==p||!await unchanged(pdf,b.p))throw Error();
   await dir.removeEntry(pdf.name)
  }
 }catch{return '新文件已保存，旧文件未全部移除，请检查文件夹。'}
 return ''
}
function fileOptions11(r,at){
 menu(at,row('open','打开','file')+row('source14','下载原文件','folder11')+row('history16','本机历史版本','clock')+(r.pdf?row('pdf','查看 PDF','out'):'')+(mode10==='opened'?row('close','关闭标签','x'):'')+row('rename','重命名导图','edit','F2')+row('dup','创建副本','copy')+'<hr>'+row('remove',r.draft&&mode10!=='opened'?'删除本机草稿':'删除导图','trash','',false,'danger'),async cmd=>{
  clearPick12();
  if(cmd==='source14')return source14(r);
  if(cmd==='pdf')return libraryPdf(r.pdf).catch(e=>status10.textContent=folderError(e));
  if(cmd==='close'){closeBook(findBook(r.draft));renderSide10();return}
  if(cmd==='rename')return changeName11(r);
  if(cmd==='remove')return removeRecords10([r]);
  await openRecords10([r]);
  if(cmd==='history16'&&(r.draft?r.draft===doc.id:recordMatches(r,getBinding(doc),home)))return history16();
  if(cmd==='dup'&&(r.draft?r.draft===doc.id:recordMatches(r,getBinding(doc),home))){
   const d=independent17(doc);d.name=title(doc)+' · 副本';
   if(!r.draft)setBinding(d,{path:r.path,nested:r.nested,pending:false});
   if(switchDoc(d))autoSave()
  }
 })
}
function dirOptions11(f,p,name,at){
 const child=[...p,name],canDelete=!useShelf(f)||p[0]===shelfName;
 menu(at,row('new','新建导图','filePlus11')+row('sub','新建子文件夹','newdir')+(canDelete?'<hr>'+row('remove','删除空文件夹','trash','',false,'danger'):''),async cmd=>{
  if(cmd==='sub')return showCreateFolder(f,child);
  if(cmd==='remove')return emptyFolder10(f,p,name);
  if(!expanded10.has(pkey10(child)))await toggleTree10(child);
  if(!expanded10.has(pkey10(child))||home!==f)return;
  path10=child;setLocation(f,path10);renderSide10();sideDone10();newInFolder(f,child)
 })
}
async function createFolder11(){
 if(!home){
  await chooseFolder(false);
  if(!home||!homeOpen)return
 }else if(!homeOpen||mode10!=='disk')await folderView('disk');
 if(homeOpen&&home&&mode10==='disk')showCreateFolder(home,path10.slice())
}
function gradeBook(){
 const pages=['初一数学','初二数学','初三数学'].map(title=>{
  const d=initPages(blank());d.root.text=title;return d
 });
 if(switchDoc(joinPages(pages,'数学'))){
  pick([doc.root.id]);autoSave();toast('已新建「数学」，在底部切换年级')
 }
}
function duplicateDoc(){const d=independent17(doc);d.name=title(doc)+' · 副本';if(switchDoc(d))autoSave()}
function storageInfo(){desktopCloud()

}
function help(){
 const items=[['只看分支 / 返回全图','F6 / Esc'],['按层查看 / 全部展开','Alt + 1…9 / 0'],['列表缩进 / 提升',mod+'] / '+mod+'['],['搜索所有分页',mod+'F'],['选定搜索结果',mod+'Enter'],['上一处 / 下一处','Shift + Enter / Enter'],['回到中心 · 100%','Home / '+mod+'1'],['切换文件','Alt + ← / →'],['切换分页','Alt + PgUp / PgDn'],['重命名分页','双击底部标签'],['空主题退回上一项','Backspace'],['选择主题','左键单击'],['新建浮动主题','双击空白处'],['添加子主题','Tab'],['编辑主题','双击主题 / 空格 / F2'],['更多操作','Shift + F10'],['添加同级主题','Enter'],['确认文字 / 文字换行','Enter / Shift + Enter'],['选择相邻主题','↑ ↓ ← →'],['折叠或展开','/'],['向上 / 向下换位','Alt + ↑ / ↓'],['提升一级','Shift + Tab'],['插入父主题',mod+'Enter'],['多选 / 追加选择','拖动空白 / Shift + 单击'],['移动画布','按住右键拖动 / 双指滑动'],['复制 / 剪切 / 粘贴',mod+'C / X / V'],['撤销 / 重做',mod+'Z / '+mod+shift+'Z'],['添加外框',mod+shift+'B'],['文件夹 / 保存',mod+'O / S'],['适应画布 / 回到中心',mod+'0 / 1'],['退出当前操作','Esc']];
 modal('操作与快捷键','<div class="shortcuts">'+items.map(([a,b])=>'<span>'+a+'</span><span>'+b+'</span>').join('')+'</div><p>点左上角图标开关目录，拖目录边缘调宽度。单击文件打开，按住 ⌘ 或 Ctrl 点选多个文件，Shift 连选。右键可下载原文件、改名、批量打开或删除。用顶部标签切换文件，底部「＋」添加分页。点侧栏底部的回收站找回删除的文件。右键画布空白处可查看本机历史版本，恢复会打开独立副本。</p><p>右键点主题可只看此分支。按层查看时，按 Esc 回到原视图，临时折叠不改动文件。点分支上方的 PNG 只导出当前可见内容。右上角列表按钮切换视图。列表中拖动主题可排序。松到文字中间可改为子主题，松到上沿或下沿可同级换位，Esc 取消拖动。按 Shift 连选多行，点圆圈批量勾选，点箭头折叠分支。复制一组主题会带上组内连线、外框和概要。双击主题编辑，双击空白新建浮动主题。拖动中心主题或按住右键拖动画布，右键单击打开菜单。拖到主题的上方或下方排序，拖到文字中间成为子主题。看虚线确定位置，拖远到空白处变为浮动主题。选中两个主题后点击连线，或右键选择「从这里连线」。点击连线可修改说明和删除。</p><p>点「框选」后拖过主题，松开即可在右侧尖角旁写概要。回车或点空白处保存，Shift + 回车换行，Esc 取消。点尖角、加号或文字可继续编辑。右键框边可只留大括号或移除外框和概要。直接拖选多个主题后，也可点「概要」只加大括号。点主题上的标记可直接清除。选中主题后可以粘贴图片。</p>',[['知道了',null,'primary']])
}
// Frame members are stable topic IDs. Geometry is recalculated for the current view and exports.
function cleanFrames10(frames,ids=null){
 if(!Array.isArray(frames))return [];
 const result=[],seen=new Set();
 for(const f of frames){
  if(!Array.isArray(f?.ids))continue;
  const members=[...new Set(f.ids.map(k=>ids?ids.get(k):k).filter(k=>ids?!!k:dict.has(k)))];
  if(!members.length)continue;
  const key=(summary12(f)?'summary':'frame')+members.slice().sort().join('|');if(seen.has(key))continue;
  seen.add(key);result.push({...(summary12(f)?{kind:'summary',side:f.side===-1?-1:1,...(f.boxed===true?{boxed:true}:{})}:{}),id:ids?uid():f.id,ids:members,title:typeof f.title==='string'?f.title.slice(0,summary12(f)?320:80):''})
 }
 return result
}
function summary12(f){return f?.kind==='summary'}
// Group captions use the existing summary record. "boxed" adds a light
// enclosure to the same brace, so old documents and their labels still load.
const tipAnchors18=new Map();
let labelLayer18=null,lastLabels18='';
function sameGroup18(a,b){
 return a.length===b.length&&a.every(id=>b.includes(id))
}
function summaryEdit12(f=null,copy=null){
 finish();hidePop();
 if(f)return editTip18(f.id);
 const ids=copy?copy.ids.slice():sel.slice();
 if(!ids.length)return;
 const found=doc.frames?.find(g=>summary12(g)&&sameGroup18(g.ids,ids));
 if(found)return editTip18(found.id);
 createTip18(ids,!!copy,copy)
}
function createTip18(ids,boxed,replace=null){
 if(!ids.length)return;
 finish();hidePop();cancelRel();prevTap={};
 if(outline)view(false);
 if(!ids.some(id=>geom.has(id)))return;
 const prior=snapshot(),id=uid();
 if(replace)doc.frames=doc.frames.filter(g=>g.id!==replace.id);
 (doc.frames??=[]).push({id,ids:ids.slice(),kind:'summary',boxed,side:1,title:replace?.title||''});
 index();draw();
 editTip18(id,prior)
}
function summaryAction12(){
 finish();
 if(!sel.length)return;
 const f=matchingFrame10(true);
 if(f)return editTip18(f.id);
 summaryEdit12()
}
function summaryMenu12(f,at=$('summary12')){
 const toggle=f.boxed?'只留大括号':'加上外框';
 const other=!f.boxed&&doc.frames.some(g=>!summary12(g)&&sameGroup18(g.ids,f.ids));
 menu(at,row('edit',f.title?'编辑概要':'写概要','edit')+
  (other?'':row('box',toggle,f.boxed?'summary12':'frame10'))+
  (f.boxed?'':row('side',f.side===-1?'移到右侧':'移到左侧','summary12'))+
  row('pick','选中组内主题','select11',f.ids.length+' 个')+
  '<hr>'+row('remove',f.boxed?'移除外框和概要':'移除概要','trash','',false,'danger'),cmd=>{
  const live=doc.frames?.find(g=>g.id===f.id);if(!live)return;
  if(cmd==='edit')return editTip18(live.id);
  if(cmd==='pick')return pick(live.ids.filter(id=>geom.has(id)));
  if(cmd==='remove')return change(()=>{doc.frames=doc.frames.filter(g=>g.id!==live.id)},{reveal:false});
  change(()=>{
   if(cmd==='box'){live.boxed=!live.boxed;live.side=1}
   else if(cmd==='side')live.side=live.side===-1?1:-1
  },{reveal:false});
  exposeTip18(live.id)
 })
}
function exposeTip18(id,editingNow=false){
 if(outline)return;
 if(fitMode)refitIfNeeded();
 const a=tipAnchors18.get(id);if(!a)return;
 const W=stage.clientWidth,H=stage.clientHeight;
 if(W<64||H<64)return;
 const w=Math.min(W-26,Math.max(editingNow?144:24,camera.z*a.w)),h=Math.min(H-32,Math.max(42,camera.z*a.h));
 const x=camera.x+camera.z*a.edge+(a.side>0?0:-w),y=camera.y+camera.z*a.mid;
 const dx=clamp(x,13,W-13-w)-x,dy=clamp(y,16+h/2,H-16-h/2)-y;
 if(dx||dy){camera.x+=dx;camera.y+=dy;fitMode=false;transform();deferView12()}
}
function sizeTip18(){
 const a=tipAnchors18.get(editing.tipId);if(!a)return;
 const box=editing.box,z=camera.z,W=stage.clientWidth,H=stage.clientHeight,fs=clamp(16*z,16,34);
 ctx.font='600 '+fs+'px '+font;
 const wide=box.value.split('\n').reduce((v,s)=>Math.max(v,ctx.measureText(s).width),0);
 const anchor=camera.x+z*a.edge,room=(a.side>0?W-anchor:anchor)-8;
 const w=Math.max(48,Math.min(W-18,Math.max(144,room),fs*17+32,Math.max(144,wide+34)));
 const x=camera.x+z*a.edge-(a.side<0?w:0),y=camera.y+z*a.mid;
 const hmax=Math.max(48,H-44);
 Object.assign(box.style,{fontWeight:'600',fontSize:fs+'px',width:w+'px',height:'auto',
   textAlign:wide>w-30?'left':'center',overflowY:'hidden'});
 const h=Math.min(hmax,Math.max(box.scrollHeight+4,Math.ceil(fs*1.45)+17));
 box.style.height=h+'px';box.style.overflowY=box.scrollHeight>h-4?'auto':'hidden';
 box.style.left=clamp(x,8,W-w-8)+'px';box.style.top=clamp(y-h/2,8,H-h-8)+'px'
}
function editTip18(id,prior=null){
 finish();hidePop();cancelRel();prevTap={};
 if(outline)view(false);
 const f=doc.frames?.find(v=>v.id===id);
 if(!f||!tipAnchors18.has(id)){
  if(prior){restorePageState(prior);draw()}
  return
 }
 exposeTip18(id,true);
 const box=editor;
 const target=[...labelLayer18.children].find(el=>el.dataset.frame10===id);
 if(target)target.style.visibility='hidden';
 editing={box,tipId:id,prior,target};
 box.classList.add('tipEntry18');
 box.setAttribute('aria-label','编辑概要');box.placeholder='输入概要';
 box.maxLength=320;box.value=f.title||'';box.hidden=false;
 box.onblur=()=>finish();
 box.oninput=()=>{if(editing?.tipId===id)sizeTip18()};
 box.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return;
  const save=(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s';
  if(e.key==='Escape'||e.key==='Tab'||(e.key==='Enter'&&!e.shiftKey&&!e.altKey)||save){
   e.preventDefault();e.stopPropagation();finish(e.key==='Escape');
   if(save)saveFile()
  }
 };
 sizeTip18();box.focus({preventScroll:true});box.select()
}
function finishTip18(cancel){
 const {box,tipId,prior,target}=editing, text=box.value.trim();
 editing=null;box.onblur=null;box.oninput=null;box.onkeydown=null;
 box.hidden=true;box.blur();box.classList.remove('tipEntry18');
 box.placeholder='';box.style.overflowY='';box.setAttribute('aria-label','编辑主题');
 if(target)target.style.visibility='';
 const f=doc.frames?.find(g=>g.id===tipId);
 if(cancel&&prior)restorePageState(prior);
 else if(f&&!cancel&&(prior||text!==f.title)){
  const before=prior||snapshot();f.title=text;checkpoint(before)
 }
 draw();fileStatus();
 if(!cancel)exposeTip18(tipId);
 if(!outline)stage.focus({preventScroll:true})
}
function drawFrameLayers18(preview=false){
 const labels=[],back=frameSVG10(false,labels),front=labels.join('');
 if(preview||lastFrames10!==back)frameLayer10.innerHTML=back;
 if(preview||lastLabels18!==front)labelLayer18.innerHTML=front;
 if(!preview){lastFrames10=back;lastLabels18=front}
}
function captionMetrics18(title){
 ctx.font='600 16px '+font;
 let width=0;const lines=[];
 for(const paragraph of title.split('\n')){
  let line='';
  for(const c of paragraph){
   if(line&&ctx.measureText(line+c).width>256){lines.push(line);line=''}
   line+=c;width=Math.max(width,ctx.measureText(line).width)
  }
  lines.push(line)
 }
 return {lines,w:Math.max(64,Math.ceil(width)+28),h:lines.length*24+14}
}
// Keep the point on the enclosure. Put the label in the closest available
// space on its outer side, even if another branch is already there.
function positionTip18(start,mid,w,h,side,seen,used){
 const obstacles=[];
 for(const g of geom.values()){
  if(seen.has(g.id)||side*g.x+g.w/2<start-10)continue;
  obstacles.push({l:side*g.x-g.w/2-10,r:side*g.x+g.w/2+12,t:g.y-g.h/2-7,b:g.y+g.h/2+7})
 }
 for(const q of used)obstacles.push({l:(side>0?q.l:-q.r)-8,r:(side>0?q.r:-q.l)+10,t:q.t-6,b:q.b+6});
 let edge=start;
 for(const a of obstacles.filter(a=>a.t<mid+h/2&&a.b>mid-h/2).sort((a,b)=>a.l-b.l)){
  if(a.l<edge+w&&a.r>edge)edge=a.r
 }
 return edge
}
function braceArt12(f,exp,used,labels){
 const boxed=f.boxed===true,side=!boxed&&f.side===-1?-1:1;
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 const seen=new Set();
 const include=g=>{
  if(!g||seen.has(g.id))return;
  seen.add(g.id);left=Math.min(left,g.x-g.w/2);right=Math.max(right,g.x+g.w/2);
  top=Math.min(top,g.y-g.h/2);bottom=Math.max(bottom,g.y+g.h/2);
  if(!boxed)for(const child of g.kids)include(child)
 };
 for(const id of f.ids)include(geom.get(id));
 if(!seen.size)return '';
 const mid=(top+bottom)/2,half=Math.max(22,(bottom-top)/2+(boxed?11:5));
 const t=mid-half,b=mid+half,radius=Math.min(13,half*.47),curl=Math.min(15,half*.5);
 const start=side>0?right:-left;
 let spine=start+(boxed?16:26);
 if(!boxed){
  for(const q of used){
   if(q.t>=b||q.b<=t)continue;
   const lo=side>0?q.l:-q.r,hi=side>0?q.r:-q.l;
   if(lo<spine+19&&hi>spine-radius)spine=hi+radius+8
  }
 }
 const tip=spine+17,base=spine-radius;
 const wrap=boxed?' H'+(left-16+radius)+' Q'+(left-16)+' '+b+' '+(left-16)+' '+(b-radius)+
  ' V'+(t+radius)+' Q'+(left-16)+' '+t+' '+(left-16+radius)+' '+t+' Z':'';
 const shoulder='M'+base+' '+t+' Q'+spine+' '+t+' '+spine+' '+(t+radius)+' V'+(mid-curl);
 const point=' C'+spine+' '+(mid-5)+' '+(spine+5)+' '+(mid-4)+' '+tip+' '+mid+
  ' C'+(spine+5)+' '+(mid+4)+' '+spine+' '+(mid+5)+' '+spine+' '+(mid+curl);
 const path=shoulder+point+' V'+(b-radius)+' Q'+spine+' '+b+' '+base+' '+b;
 const hit='M'+spine+' '+(mid-curl)+point;
 const color='#5979c9',attr=exp?'':' data-frame10="'+esc(f.id)+'"';
 const g0='<g'+attr+(exp?'':' class="tipBrace18"')+(side<0?' transform="scale(-1 1)"':'')+'>';
 let art=g0;
 if(boxed)art+='<path d="'+path+wrap+'" fill="#6487e6" fill-opacity=".045" stroke="#9aafe0" stroke-width="1.5" pointer-events="none"/>';
 art+='<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>';
 if(!exp){
  art+='<path d="'+path+wrap+'" fill="none" stroke="transparent" stroke-width="13" pointer-events="stroke"><title>右键管理概要</title></path>'+
   '<path d="'+hit+'" data-label12="1" fill="none" stroke="transparent" stroke-width="19" pointer-events="stroke"><title>点击写概要</title></path>'
 }
 art+='</g>';
 const l=boxed?left-16:side>0?base:-tip, r=side>0?tip:-base;
 addBound(l-3,t-3);addBound(r+3,b+3);
 const m=f.title?captionMetrics18(f.title):{lines:[],w:26,h:26};
 const edge=positionTip18(tip+11,mid,m.w,m.h,side,seen,used);
 const x=side>0?edge:-edge-m.w, y=mid-m.h/2;
 const bounds18={l,r,t,b};used.push(bounds18);
 if(!exp)tipAnchors18.set(f.id,{edge:edge*side,mid,side,w:m.w,h:m.h});
 if(!f.title&&exp)return art;
 used.push({l:x,r:x+m.w,t:y,b:y+m.h});
 addBound(x-3,y-3);addBound(x+m.w+3,y+m.h+3);
 if(edge>tip+11){
  art+='<path d="M'+(side*tip)+' '+mid+' H'+(side*(edge-4))+'" stroke="#8ba3d7" stroke-width="1.5" stroke-dasharray="4 4" pointer-events="none"/>'
 }
 const labelAttr=exp?'':' class="tipLabel18" data-label12="1" data-frame10="'+esc(f.id)+'" role="button" aria-label="'+esc(f.title?'编辑概要 '+f.title:'添加概要')+'"';
 let label='<g'+labelAttr+' transform="translate('+x+' '+y+')">';
 if(f.title){
  label+='<rect width="'+m.w+'" height="'+m.h+'" rx="9" fill="#f5f8ff" stroke="#99b0e0" stroke-width="1.35"/>'+
   '<text font-size="16" font-weight="600" text-anchor="middle" fill="#274c8d">'+
   m.lines.map((line,i)=>'<tspan x="'+(m.w/2)+'" y="'+(25+24*i)+'">'+esc(line)+'</tspan>').join('')+'</text>'
 }else{
  label+='<title>点击写概要</title><rect x="-4" y="-4" width="34" height="34" fill="transparent"/>'+
   '<circle cx="13" cy="13" r="11" fill="white" stroke="#95acdf" stroke-width="1.4"/>'+
   '<path d="M8 13H18M13 8V18" stroke="'+color+'" stroke-width="1.8" stroke-linecap="round"/>'
 }
 labels.push(label+'</g>');return art
}






















































































function matchingFrame10(summary=false){
 if(!sel.length||!doc.frames?.length)return;
 return doc.frames.find(f=>(summary12(f)===summary||(!summary&&f.boxed))&&f.ids.length===sel.length&&f.ids.every(id=>selectedSet.has(id)))
}
function toolStatus10(){
 const n=cur(),frame=matchingFrame10();
 $('summary12').disabled=!sel.length;
 $('summary12').classList.toggle('marked10',!!matchingFrame10(true));
 $('select11').classList.toggle('marked10',!!frame);
 $('select11').title=box11?'拖动框选 · 松开后写概要 · Esc 取消':frame?'编辑右侧概要':sel.length>1?'加框并写概要 · '+mod+shift+'B':'框选 · 拖动后在右侧写概要';
 $('note').classList.toggle('marked10',!!sel.length&&!!n.note);
 $('flag').classList.toggle('marked10',sel.some(id=>dict.get(id)?.n.mark))
}
function frameMenu10(f,anchor=$('select11')){
 if(!f)return;
 if(summary12(f))return summaryMenu12(f,anchor);
 const remove=()=>change(()=>doc.frames=doc.frames.filter(g=>g.id!==f.id),{reveal:false});
 const rename=()=>titleFrame13(f);
 menu(anchor,row('name',f.title?'修改标题':'添加标题','edit')+(doc.frames.some(g=>summary12(g)&&g.ids.length===f.ids.length&&f.ids.every(k=>g.ids.includes(k)))?'':row('convert','改为右侧概要','summary12'))+row('pick','选中框内主题','select10',f.ids.length+' 个')+'<hr>'+row('remove','移除外框','trash','',false,'danger'),cmd=>{
  if(cmd==='pick')pick(f.ids.filter(id=>geom.has(id)));
  else if(cmd==='remove')remove();
  else if(cmd==='convert')summaryEdit12(null,f);
  else rename()
 })
}
function boxAction13(){
 finish();hidePop();
 if(box11){
  setBox11(false);
  if(sel.length)frameAction10();
  return
 }
 if(matchingFrame10()||sel.length>1)return frameAction10();
 setBox11(true);
 if(sel.length)pick([])
}
function titleFrame13(f){
 if(!f||summary12(f))return;
 const id=f.id;
 form('外框标题',f.title||'',value=>{
  const frame=doc.frames?.find(g=>g.id===id);
  if(!frame||frame.title===value)return;
  change(()=>{frame.title=value},{reveal:false});
  if(fitMode)fit();
  else if(value){
   const ref=frameRects13.find(g=>g.id===id);
   if(ref){
    const y=camera.y+camera.z*(ref.y-29),x=camera.x+camera.z*ref.x;
    if(y<10)camera.y+=10-y;
    if(x<10)camera.x+=10-x;
    transform()
   }
  }
 },false,f.title?[['移除标题',()=>{const frame=doc.frames?.find(g=>g.id===id);if(frame)change(()=>{frame.title=''},{reveal:false})},'danger']]:[])
}
let frameRects13=[],hotFrame13=null;
function hot13(id){
 if(hotFrame13?.dataset.frame10===id&&hotFrame13?.isConnected)return;
 hotFrame13?.classList.remove('hot13');hotFrame13=null;
 if(id&&frameLayer10){
  hotFrame13=[...frameLayer10.children].find(el=>el.dataset.frame10===id);
  hotFrame13?.classList.add('hot13')
 }
}
stage.addEventListener('pointerleave',()=>hot13(null));
stage.addEventListener('pointermove',e=>{
 if(!frameRects13.length||drag||pinch||box11||editing){if(hotFrame13)hot13(null);return}
 const hit=e.target.closest('.frameLine10');
 if(hit){hot13(hit.dataset.frame10);return}
 const {x,y}=worldPos(pos(e));
 let found=null,area=Infinity;
 for(const f of frameRects13){
  if(f.named)continue;
  const overTop=x>=f.x-3&&x<=f.x+36&&y>=f.y-31&&y<f.y;
  if(overTop||x>=f.x-6&&x<=f.r+6&&y>=f.y-6&&y<=f.b+6){
   const a=(f.b-f.y)*(f.r-f.x);
   if(a<area){area=a;found=f.id}
  }
 }
 hot13(found)
});
function frameAction10(){
 finish();if(!sel.length)return;
 const frame=matchingFrame10()||matchingFrame10(true);
 if(frame)return summary12(frame)?editTip18(frame.id):frameMenu10(frame,$('select11'));
 createTip18(sel.slice(),true)




}
let frameLayer10,lastFrames10='';
function frameSVG10(exp,labels){
 const frames=(!exp||imageView16)&&branch16()?(doc.frames||[]).filter(f=>f.ids.every(id=>inside16(dict.get(id)?.n))):(doc.frames||[]);
 let content='';const used=[];
 if(!exp){tipAnchors18.clear();frameRects13=[]}
 for(const f of frames){
  if(summary12(f))continue;
  let x=Infinity,y=Infinity,r=-Infinity,b=-Infinity;
  for(const k of f.ids){
   const g=geom.get(k);if(!g)continue;
   x=Math.min(x,g.x-g.w/2);y=Math.min(y,g.y-g.h/2);
   r=Math.max(r,g.x+g.w/2);b=Math.max(b,g.y+g.h/2)
  }
  if(!Number.isFinite(x))continue;
  x-=14;y-=9;r+=14;b+=9;
  if(!exp)frameRects13.push({x,y,r,b,id:f.id,named:!!f.title});
  const geo=' x="'+x+'" y="'+y+'" width="'+(r-x)+'" height="'+(b-y)+'" rx="14"';
  let label='';
  if(f.title){
   ctx.font='600 15px '+font;
   const tw=Math.ceil(ctx.measureText(f.title).width);
   addBound(x+tw+7,y-28);
   label='<text'+(exp?'':' data-title13="1"')+' x="'+(x+4)+'" y="'+(y-9)+'" font-size="15" font-weight="600" fill="#4d529e">'+esc(f.title)+'</text>'
  }else if(!exp){
   addBound(x,y-28);
   label='<g class="framePlus13" data-plus13="1" transform="translate('+(x+14)+' '+(y-15)+')" role="button" aria-label="添加外框标题"><title>添加外框标题</title><rect x="-14" y="-14" width="30" height="31" fill="transparent"/><circle r="10.5" fill="#fff" stroke="#8b99d9" stroke-width="1.3"/><path d="M-4.5 0H4.5M0-4.5V4.5" stroke="#5266ba" stroke-width="1.8" stroke-linecap="round"/></g>'
  }
  addBound(x,y);addBound(r,b);
  used.push({l:x,r,t:y-(f.title?27:0),b});
  content+='<g'+(exp?'':' class="frameLine10" data-frame10="'+esc(f.id)+'"')+'><rect'+geo+' fill="#7283dd" fill-opacity=".052" stroke="#959ddc" stroke-width="1.6" class="frameStroke10" pointer-events="none"/>'+
   (exp?'':'<rect'+geo+' fill="none" stroke="transparent" stroke-width="11" pointer-events="stroke"><title>管理外框</title></rect>')+label+'</g>'
 }
 for(const f of frames)if(summary12(f))content+=braceArt12(f,exp,used,labels);
 return content
}
function markGlyph10(n,x,y,size,c,exp){
 const g=glyph(n.mark,x,y,size,c);if(exp)return g;
 const cx=x+size/2,cy=y+size/2;
 return '<g data-mark10="'+esc(n.id)+'"><title>点击移除标记</title>'+g+'<g class="markDel" transform="translate('+cx+' '+cy+')" pointer-events="none"><circle r="10" fill="#fee7e9"/><path d="M-4-4l8 8m0-8-8 8" stroke="#c34751" stroke-width="1.9" stroke-linecap="round"/></g><rect x="'+(x-2)+'" y="'+(y-2)+'" width="'+(size+4)+'" height="'+(size+4)+'" fill="transparent"/></g>'
}
function dropMark10(n){
 if(!n)return;
 if(!sel.includes(n.id))pick([n.id]);
 change(()=>{delete n.mark},{reveal:false})
}
function markMenu(){
 const ns=sel.length?sel.map(id=>dict.get(id).n):[cur()];
 const all=m=>ns.every(n=>n.mark===m);
 const remove=ns.some(n=>n.mark)?row('clear',ns.length>1?'移除所选标记':'移除标记','x','',false,'danger')+'<hr>':'';
 menu($('flag'),remove+'<div class="picker">'+marks.map((m,i)=>'<button title="'+markNames[i]+'" aria-label="'+markNames[i]+'" aria-pressed="'+all(m)+'" data-cmd="'+m+'" class="'+(all(m)?'on':'')+'">'+icon(m)+'</button>').join('')+'</div>',m=>{
  const clear=m==='clear'||all(m);
  applyNodes(n=>{if(clear)delete n.mark;else n.mark=m})
 },'marks')
}

function applyNodes(fn){change(()=>{if(!sel.length)sel=[root16().id];sel.forEach(id=>fn(dict.get(id).n))})}
function layoutMenu(at=$('layout')){
 let html=section('导图结构')+[['right','向右逻辑图'],['both','双向树形图'],['left','向左逻辑图']].map(([k,v])=>row(k,v,k==='both'?'both14':k==='left'?'left14':'map','',doc.layout===k)).join('')+'<hr>'+row('levels16','按层查看','layers','Alt + 1…9')+row('all','展开全部','plus')+row('one','仅显示主分支','minus')+row('fold',(scoped16()?!isOpen16(cur()):outline?folds15.has(cur().id):cur().fold)?'展开当前分支':'折叠当前分支','list','/')+'<hr>'+row('fit','适应画布','fit',mod+'0')+row('reset','回到中心 · 100%','center14',mod+'1')+row('full',document.fullscreenElement?'退出全屏':'全屏','full');
 menu(at,html,cmd=>{
  if(cmd==='levels16')return read16(null,1);
  if(cmd==='fold')return toggle(cur());
  if(outline)view(false);
  if(cmd==='fit')return fit();if(cmd==='reset')return center14();if(cmd==='full')return full();
  if(lens16)leave16();
  clearPeek14();
  change(()=>{
   if(cmd==='all'||cmd==='one'){walkPage(doc,(n,p,l)=>n.fold=cmd==='one'&&l===1&&!!n.kids.length);sel=[]}
   else if(cmd==='both')split14();
   else{doc.root.fold=false;doc.layout=cmd}
  },{fit:true})
 })
}
function context(e,n){
 cancelRel();
 if(n&&!sel.includes(n.id))pick([n.id]);
 if(!n){menu(e,row('all','全选可见主题','map',mod+'A')+row('paste',sel.length?'粘贴为子主题':'粘贴到中心','paste')+row('center14','回到中心 · 100%','center14')+row('fit','适应画布','fit')+row('source14','下载原文件','folder11')+row('history16','本机历史版本','clock')+row('help','快捷键','help'),cmd=>({all:()=>pick(visibleIDs15()),paste:pasteButton,center14,source14:()=>source14(),fit:()=>fit(),history16,help})[cmd]());return}
 let html=(sel.length===1?row('read16',n===root16()?(scoped16()?'还原视图':'按层查看'):'只看此分支','target','F6'):'')+row('connect14',sel.length===2?'连接所选主题':'从这里连线','arrow')+(n!==doc.root?(isFloating(n)?'':row('parent','插入父主题','layout',mod+'Enter')+(outline?'':row('detach','转为浮动主题','out'))):'')+row('summary',matchingFrame10(true)?'管理概要':'添加概要','summary12')+row('frame',matchingFrame10()?'管理外框':'添加外框','frame10')+row('note','备注','note')+row('picture',n.picture?'查看或替换图片':'插入图片','image')+(n.kids.length?row('fold',(scoped16()?!isOpen16(n):outline?folds15.has(n.id):n.fold)?'展开':'折叠','list','/'):'')+'<hr>'+row('copy','复制','copy',mod+'C')+row('paste','粘贴为子主题','paste',mod+'V');
 if(n===doc.root&&sel.some(id=>id!==n.id))html+='<hr>'+row('del','删除所选分支','trash','⌫',false,'danger');
 if(n!==doc.root)html+=row('cut','剪切','cut',mod+'X')+row('dup','创建副本','copy',mod+'D')+(doc.layout==='both'&&info(n).p===doc.root?row('side','移到另一侧','map'):'')+'<hr>'+row('del','删除'+(sel.length>1?'所选主题':'分支'),'trash','⌫',false,'danger');
 menu(e,html,cmd=>({read16:()=>n===root16()?(scoped16()?leave16():read16(null,1)):read16(n),connect14:()=>{if(sel.length!==2)pick([n.id]);actionRel()},edit:()=>edit(n),summary:summaryAction12,frame:frameAction10,detach:()=>detachTopic(n),parent:insertParent,picture:()=>picturePanel(n),note:()=>notes(n),fold:()=>toggle(n),copy:()=>copyNodes(),paste:pasteButton,cut:()=>copyNodes(true),dup:duplicate,side:()=>change(()=>n.side=-(n.side||1),{fit:true}),del:()=>remove()})[cmd]())
}
function textOutline(n,markdown=false,depth=0){
 const head=markdown?(depth===0?'# ':'  '.repeat(depth-1)+'- '):'\t'.repeat(depth);
 return head+n.text.replace(/\n/g,' ')+n.kids.map(k=>'\n'+textOutline(k,markdown,depth+1)).join('')
}
function copyNodes(cut=false,evt){
 const ns=tops(true);if(!ns.length)return;
 const text=ns.map(n=>textOutline(n)).join('\n');
 clipboard={text,...parts16(ns)};
 if(evt){evt.preventDefault();evt.clipboardData.setData('text/plain',text)}
 else navigator.clipboard?.writeText(text).catch(()=>{});
 if(cut&&ns[0]!==doc.root)remove(ns);
 else if(!evt)toast('已复制分支')
}
function parseOutline(text){
 const fake=node(''),stack=[{n:fake,d:-1}];
 let count=0;
 for(let line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  if(!line.trim())continue;
  let d=line.match(/^\s*/)[0].replace(/\t/g,'    ').length;
  const head=line.match(/^\s*(#{1,6})\s+/);
  if(head)d=head[1].length-1;
  if(!head&&stack[1]?.heading)d+=stack.filter(v=>v.heading).length;
  let msg=line.trim().replace(/^(?:#{1,6}|[-+*•]|\d+[.)])\s+/,'').trim();if(!msg)continue;
  const tick=msg.match(/^(?:\[([ xX✓])\]|([☑☐✅]))\s+(.+)$/u);
  if(tick)msg=tick[3].trim();
  while(stack.length>1&&stack.at(-1).d>=d)stack.pop();
  if(++count>10000||stack.length>90||msg.length>12000)throw Error('大纲过长，请分段导入');
  const n=node(msg);if(tick&&tick[1]!==' '&&tick[2]!=='☐')n.done15=true;stack.at(-1).n.kids.push(n);stack.push({n,d,heading:!!head})
 }
 return fake.kids
}
function pasteText(text,internal=false){
 try{
  if(!text&&!clipboard)return;
  const pack=clipboard&&(internal||clipboard.text===String(text||'').replace(/\r\n?/g,'\n'))?freshParts16(clipboard):null;
  const ns=pack?pack.nodes:parseOutline(text||'');
  if(!ns.length)return;
  const p=cur();let count=0,depth=0;
  ns.forEach(n=>walk(n,(n,p,l)=>{count++;depth=Math.max(depth,l)}));
  if(count+dict.size>10000||info(p).l+1+depth>90)return toast('内容较多，请拆分粘贴');
  const floatPaste=!sel.length&&ns.every(isFloating);
  change(()=>{
   if(!floatPaste)showParent16(p);
   for(const n of ns){
    if(floatPaste){const spot=siblingSpot(n);n.fx=spot.x;n.fy=spot.y;doc.floating.push(n);continue}
    delete n.fx;delete n.fy;
    if(p===doc.root){delete n.slot;decorate(n)}p.kids.push(n)
   }
   attach16(pack);sel=ns.map(n=>n.id)
  },{fit:ns.length>4})
 }catch(e){toast(e.message)}
}
async function pasteButton(){
 try{
  if(navigator.clipboard?.read){
   const items=await navigator.clipboard.read();
   for(const item of items){
    const type=item.types.find(t=>t.startsWith('image/'));
    if(type)return insertPicture(await item.getType(type));
    if(item.types.includes('text/plain'))return pasteText(await (await item.getType('text/plain')).text())
   }
  }else{
   const text=await navigator.clipboard.readText();if(text)return pasteText(text)
  }
 }catch{}
 if(clipboard)return pasteText(null,true);toast('请按 '+mod+'V 粘贴图片、文字或大纲')
}
function snapshotArt(d){
 const prev={doc,dict,geom,bounds,sel};
 try{
  doc=clone(d);walkPage(doc,n=>{n.fold=false});sel=[];index();return exportArt()
 }finally{({doc,dict,geom,bounds,sel}=prev)}
}
function packagePdf(pages){
 const enc=new TextEncoder(),bytes=[],offsets=[0];let count=0;
 const write=v=>{const b=typeof v==='string'?enc.encode(v):v;bytes.push(b);count+=b.byteLength};
 const obj=(i,data,stream=null)=>{
  offsets[i]=count;write(i+' 0 obj\n'+data);
  if(stream){write('\nstream\n');write(stream);write('\nendstream')}
  write('\nendobj\n')
 };
 const num=x=>String(+x.toFixed(4));
 let next=3;
 for(const p of pages){p.object=next;next+=2+p.tiles.length}
 const outlineId=next;
 write('%PDF-1.5\n%枝图\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R'+(pages.length>1?' /Outlines '+outlineId+' 0 R':'')+' >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map(p=>p.object+' 0 R').join(' ')+'] >>');
 for(const {w,h,tiles,object:id} of pages){
  const scale=Math.min(.75,14200/w,14200/h);
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+num(w*scale)+' '+num(h*scale)+'] /Resources << /XObject << '+tiles.map((t,i)=>'/I'+i+' '+(id+2+i)+' 0 R').join(' ')+' >> >> /Contents '+(id+1)+' 0 R >>');
  const content=enc.encode(tiles.map((t,i)=>'q '+num(t.w*scale)+' 0 0 '+num(t.h*scale)+' '+num(t.x*scale)+' '+num((h-t.h-t.y)*scale)+' cm /I'+i+' Do Q\n').join(''));
  obj(id+1,'<< /Length '+content.length+' >>',content);
  tiles.forEach((t,i)=>obj(id+i+2,'<< /Type /XObject /Subtype /Image /Width '+t.pw+' /Height '+t.ph+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+t.data.length+' >>',t.data))
 }
 if(pages.length>1){
  obj(outlineId,'<< /Type /Outlines /First '+(outlineId+1)+' 0 R /Last '+(outlineId+pages.length)+' 0 R /Count '+pages.length+' >>');
  pages.forEach((p,i)=>{
   const id=outlineId+i+1;
   const name='FEFF'+p.title.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('');
   obj(id,'<< /Title <'+name+'> /Parent '+outlineId+' 0 R /Dest ['+p.object+' 0 R /Fit]'+(i?' /Prev '+(id-1)+' 0 R':'')+(i+1<pages.length?' /Next '+(id+1)+' 0 R':'')+' >>')
  })
 }
 const at=count;write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)write(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+at+'\n%%EOF\n');
 return new Blob(bytes,{type:'application/pdf'})
}
const pdfCache=new Map();let pdfCost=0;
async function makePdf(d,stale=()=>false){
 if(!imageReady(d))throw Error('图片未完整加载，暂时无法生成 PDF。');
 const pages=[],source=allPages(d).map(p=>({id:p.pageId,raw:JSON.stringify(pagePart(p))}));
 for(const {id,raw} of source){
  if(stale())return null;
  const old=id&&pdfCache.get(id);
  const page=old?.raw===raw?old.page:await renderPdfPage(JSON.parse(raw));
  if(id&&source.length>1&&!stale()){
   if(pdfCache.has(id)){pdfCost-=pdfCache.get(id).size;pdfCache.delete(id)}
   const size=2*raw.length+page.tiles.reduce((n,t)=>n+t.data.byteLength,0);
   pdfCache.set(id,{raw,page,size});pdfCost+=size;
   while(pdfCost>24000000||pdfCache.size>48){
    const key=pdfCache.keys().next().value;pdfCost-=pdfCache.get(key).size;pdfCache.delete(key)
   }
  }
  pages.push({...page})
 }
 if(stale())return null;
 return packagePdf(pages)
}
async function renderPdfPage(d){
 const {w,h,svg}=snapshotArt(d),scale=Math.min(2.5,Math.sqrt(48000000/(w*h))),step=Math.max(32,Math.floor(3000/scale)),tiles=[];
 const canvas=document.createElement('canvas');
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const tw=Math.min(step,w-x),th=Math.min(step,h-y);
  const pw=Math.max(1,Math.ceil(tw*scale)),ph=Math.max(1,Math.ceil(th*scale));
  const page=svg.replace(/width="\d+" height="\d+" viewBox="[^"]+"/,'width="'+pw+'" height="'+ph+'" preserveAspectRatio="none" viewBox="'+[x,y,tw,th].join(' ')+'"').replace('<rect width="100%" height="100%" fill="white"/>','');
  const url=URL.createObjectURL(new Blob([page],{type:'image/svg+xml;charset=utf-8'}));
  try{
   const im=new Image();im.src=url;await im.decode();
   canvas.width=pw;canvas.height=ph;
   const c=canvas.getContext('2d',{alpha:false});c.fillStyle='#fff';c.fillRect(0,0,pw,ph);c.drawImage(im,0,0,pw,ph);
   const jpg=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.96));if(!jpg)throw Error('PDF 图像渲染失败');
   tiles.push({x,y,w:tw,h:th,pw,ph,data:new Uint8Array(await jpg.arrayBuffer())})
  }finally{URL.revokeObjectURL(url)}
 }
 canvas.width=1;canvas.height=1;return {w,h,tiles,title:pageName(d)}
}
async function downloadPdf(){
 finish();const name=fileName('.pdf');try{const pdf=await makePdf(doc);dump(pdf,name);toast('已导出完整导图 PDF')}catch(e){toast('PDF 导出失败 · '+e.message,4000)}
}
let home=null,homeOpen=false,chain=Promise.resolve(),homeProblem='',fileJobs=new Map(),inFlight=0,restoringFolder=false;
const folderDBKey='zt3-folder';
function bindingKey(d,folder=home){return 'ztweb3.link.'+folder.id+'.'+d.id}
function getBinding(d,folder=home){
 if(!folder)return null;
 try{return JSON.parse(localStorage.getItem(bindingKey(d,folder)))}catch{return null}
}
function setBinding(d,b,folder=home){
 try{localStorage.setItem(bindingKey(d,folder),JSON.stringify(b))}catch{throw Error('浏览器无法保存文件夹设置，请用「另存为」保存。')}
}
function savePath13(f,b){
 if(b?.base||Array.isArray(b?.path))return pathFor(f,b);
 if(f===sideFolder10&&mode10==='disk'&&!side10.hidden&&cache10.has(pkey10(path10)))return path10.slice();
 return lastLocation(f)
}
let issue13=new Map();
let ready14=false;
function fileStatus(){
 if($('save'))$('save').setAttribute('aria-busy',String(fileJobs.size>0||inFlight>0));
 paintBooks();
 const btn=$('directory'),b=getBinding(doc),job=fileJobs.get(doc.id),single=direct14(doc);
 const path=home?[home.handle.name,...savePath13(home,b)].join(' / '):'';
 const target=single?(singles14.get(doc.id)?.handle.name||'独立原文件'):home?path+' / '+(b?.base||tidyName(title(doc)))+'.zhitu':fileHandle?.name||'';
 btn.classList.remove('warn');btn.classList.toggle('bound',!!home&&homeOpen);
 btn.title=home?'文件夹 · '+path:'文件夹 · 本机草稿和本地文件';
 let reason='',hint='';
 if(restoringFolder||!ready14)hint='正在连接保存位置';
 else if(job?.error)reason=job.error;
 else if(issue13.has(doc.id))reason=issue13.get(doc.id);
 else if(single){if(job)hint='自动保存中'}
 else if(home&&!homeOpen)reason='文件夹未授权，点击保存恢复';
 else if(b?.external&&!job)reason='目标文件已变化，请先从目录核对';
 else if(job)hint='自动保存中';
 else if(home){
  if(b?.pending)reason='上次写入未完成，点击保存重试';
  else if(!b?.base||!b?.z)hint='将自动保存到当前文件夹'
 }else if(!fileHandle)reason=storageOK?'未连接文件夹，点击保存选择位置':'尚未保存，点击选择位置';
 else if(diskVersion!==bookVersion(doc))hint='点击保存写入文件';
 const save=$('save');
 save.classList.toggle('pending13',!!reason);
 save.title=(reason||hint||'已保存')+(target?' · '+target:'')+' · '+mod+'S';
 save.setAttribute('aria-description',save.title)
}

function queueBinding13(d){
 const b=getBinding(d)||{};
 const path=savePath13(home,b);
 return {...b,path:path.slice(),nested:useShelf(home)&&path[0]===shelfName,pending:true}
}
async function checkTarget13(){
 if(direct14(doc))return checkSingle14(doc);
 const d=doc,f=home;
 if(!d||!f||restoringFolder||removing9||sideBusy10||busy||fileJobs.has(d.id))return;
 const b=getBinding(d,f);
 if(!b?.base||b.pending||b.external)return;
 const valid=()=>home===f&&doc===d&&!fileJobs.has(d.id)&&!removing9&&JSON.stringify(b)===JSON.stringify(getBinding(d,f));
 try{
  const can=await permitted(f.handle);
  if(!valid())return;
  homeOpen=can;
  if(!can){fileStatus();return}
  const dir=await directoryAt(f,pathFor(f,b));
  const z=await stamp(await existing(dir,b.base+'.zhitu'));
  const p=b.p&&await stamp(await existing(dir,b.base+'.pdf'));
  if(!valid())return;
  if(z!==b.z||(b.p&&p!==b.p))issue13.set(d.id,'目标文件被移动或修改，请从文件夹核对');
  else issue13.delete(d.id)
 }catch(e){if(valid())issue13.set(d.id,folderError(e))}
 if(d===doc)fileStatus()
}
let checkTimer13;
function scheduleCheck13(){
 clearTimeout(checkTimer13);
 if(home||direct14(doc))checkTimer13=setTimeout(()=>{if(!dlg.open)checkTarget13()},200)
}
window.addEventListener('focus',scheduleCheck13);

async function permitted(handle,ask=false){
 try{
  if(!handle.queryPermission)return true;
  const options={mode:'readwrite'};
  if(await handle.queryPermission(options)==='granted')return true;
  return ask&&await handle.requestPermission(options)==='granted'
 }catch{return false}
}
function tidyName(t){
 let s=t.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').trim().replace(/^[. ]+|[. ]+$/g,'').slice(0,96).replace(/[. ]+$/g,'');
 if(/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i.test(s))s='_'+s;
 return s||'思维导图'
}
async function existing(dir,name){
 try{return await dir.getFileHandle(name)}catch(e){if(e.name==='NotFoundError')return null;throw e}
}
async function stamp(h){if(!h)return null;const f=await h.getFile();return String(f.lastModified)+'-'+f.size}
async function unused(dir,want){
 let name=want,i=2;
 while(await existing(dir,name+'.zhitu')||await existing(dir,name+'.pdf')){
  if(i>500)throw Error('重名文件太多，请修改导图名称。');
  name=want+' ('+(i++)+')'
 }
 return name
}
async function safeWrite(dir,name,blob,prior){
 const current=await existing(dir,name);
 if(await stamp(current)!==prior)throw Error('文件已在其他位置更改，请在文件夹菜单打开最新文件。');
 const handle=current||await dir.getFileHandle(name,{create:true});
 const initial=await stamp(handle);
 if(current?initial!==prior:(await handle.getFile()).size!==0)throw Error('同名文件正在修改，已暂停写入。');
 const stream=await handle.createWritable({mode:'exclusive'});
 try{
  await stream.write(blob);
  if(await stamp(handle)!==initial)throw Error('写入期间文件被修改，已停止。');
  await stream.close()
 }catch(e){try{await stream.abort()}catch{}throw e}
 const saved=await handle.getFile();
 if(saved.size!==blob.size)throw Error('写入文件长度核对失败，请重试。');
 return String(saved.lastModified)+'-'+saved.size
}
function folderError(e){
 return e.name==='NotAllowedError'||e.name==='SecurityError'?'请点击「文件夹」重新授权。':e.name==='NotFoundError'?'文件夹或文件已移动，请重新选择。':e.message||'无法写入文件夹'
}
async function writePair(job){
 const {d,folder,manual}=job;
 if(!await permitted(folder.handle)){
  if(home?.id===folder.id)homeOpen=false;
  throw Error('请点击「重新授权」恢复文件夹自动保存。')
 }
 if(!imageReady(d))throw Error('图片尚未加载完整，请重新打开导图。');
 let b=getBinding(d,folder)||{},base=b.base,changed=false;
 let path=pathFor(folder,b),nested=useShelf(folder)&&path[0]===shelfName,dir=await directoryAt(folder,path,true);
 const docStamp=base?await stamp(await existing(dir,base+'.zhitu')):null;
 const pdfStamp=base?await stamp(await existing(dir,base+'.pdf')):null;
 if(base&&docStamp&&docStamp===b.z&&!pdfStamp&&b.p)b.p=null;
 if(base&&(docStamp!==b.z||pdfStamp!==b.p)){
  changed=true;base=null
 }
 if(!base){
  base=await unused(dir,tidyName(title(d))+(changed?' - 本机副本':''));
  b={base,nested,path,z:null,p:null,pending:true}
 }
 const native=diskData(d);
 b.z=await safeWrite(dir,base+'.zhitu',native,b.z);
 b.pending=true;setBinding(d,b,folder);
 if(fileJobs.get(d.id)!==job)return;
 const pdf=await makePdf(d,()=>fileJobs.get(d.id)!==job);
 if(!pdf||fileJobs.get(d.id)!==job)return;
 b.p=await safeWrite(dir,base+'.pdf',pdf,b.p);
 const zNow=await stamp(await existing(dir,base+'.zhitu'));
 const pNow=await stamp(await existing(dir,base+'.pdf'));
 if(zNow!==b.z||pNow!==b.p)throw Error('文件已在别处变更，请核对保存位置');
 b.pending=fileJobs.get(d.id)!==job;
 setBinding(d,b,folder);
 issue13.delete(d.id);
 if(changed)toast('原文件已在别处更改，本次已保存为「'+base+'」',5000);
 if(fileJobs.get(d.id)===job){
  const bDoc=findBook(d.id);if(doc.id===d.id)diskVersion=bookVersion(d);
  else if(bDoc)bDoc.diskVersion=bookVersion(d)
 }
 paintBooks();updateList10(true);
 return b
}
function queuePair(manual=false,d=doc){
 if(!d||(!home&&!direct14(d)))return Promise.resolve();
 const previous=fileJobs.get(d.id);if(previous)clearTimeout(previous.timer);
 const job={d:clone(d),folder:direct14(d)?{single14:true}:home,manual};
 fileJobs.set(d.id,job);
 try{if(job.folder.single14)markDirect14(d,true);else setBinding(d,queueBinding13(d))}catch(e){job.error=e.message;fileStatus();return Promise.resolve()}
 const run=()=>{
  if(job.started)return job.promise;
  job.started=true;clearTimeout(job.timer);
  chain=chain.catch(()=>{}).then(async()=>{
   if(fileJobs.get(d.id)!==job)return;
   inFlight++;
   try{
    const b=await (job.folder.single14?writeSingle14(job):writePair(job));
    if(fileJobs.get(d.id)===job)fileJobs.delete(d.id);
    return b
   }catch(e){job.error=folderError(e);issue13.set(d.id,job.error)}
   finally{inFlight--;if(doc.id===d.id){fileStatus()}}
  });
  job.promise=chain;return chain
 };
 job.run=run;
 if(!job.folder.single14&&!homeOpen&&!manual){job.error='文件夹待授权';fileStatus();return Promise.resolve()}
 fileStatus();if(manual)return run().then(b=>{if(b&&macState.connected)bridge('sync').catch(deskError);return b});
 job.timer=setTimeout(run,1400);return Promise.resolve()
}
let dirtyOnBoot=false;
function autoSave(){if(home||direct14(doc))queuePair();else if(restoringFolder)dirtyOnBoot=true}
function drain(){
 for(const j of fileJobs.values())if(!j.error&&!j.started)j.run?.()
}
async function setupFolder(){
 try{
  restoringFolder=true;
  home=desktopFolder();
  if(!home)return;
  home.library=true;
  homeOpen=await permitted(home.handle);
  const b=getBinding(doc);
  if(b?.pending&&!b.external&&homeOpen&&imageReady(doc))queuePair();
  else if(b?.base&&homeOpen&&!fileJobs.has(doc.id)){
   const original=doc.id;
   const dir=await directoryAt(home,pathFor(home,b));
   const z=await stamp(await existing(dir,b.base+'.zhitu'));
   const p=await stamp(await existing(dir,b.base+'.pdf'));
   if(original===doc.id&&(b.z!==z||b.p!==p)){
    setBinding(doc,{...b,pending:true,external:true});
    issue13.set(doc.id,'目标文件已更新，请从文件夹打开最新导图')
   }
  }
 }catch{homeOpen=false}
 finally{restoringFolder=false;ready14=true;if(direct14(doc))checkSingle14(doc);if(dirtyOnBoot&&home){dirtyOnBoot=false;autoSave()}fileStatus()}
}
const shelfName='枝图文件';
const useShelf=f=>!!f?.library&&f.handle.name!==shelfName;
function folderLabel(f,nested=useShelf(f)){return f.handle.name+(nested?' / '+shelfName:'')}
async function folderDir(f,nested,create=false){
 if(!nested)return f.handle;
 const h=await f.handle.getDirectoryHandle(shelfName,{create});
 f.shelf=h;return h
}
async function bindLibrary(h){
 if(!await permitted(h,true))throw Error('未获写入权限，未启用自动保存。');
 const same=home&&await h.isSameEntry(home.handle).catch(()=>false);
 drain();await chain;
 const next={id:same?home.id:uid(),handle:h,library:true};
 if(useShelf(next))await folderDir(next,true,true);
 await ztInstaller.store(folderDBKey,{id:next.id,handle:h,library:true});
 if(!same){for(const [id,j] of fileJobs)if(!j.folder.single14)fileJobs.delete(id);for(const id of issue13.keys())if(!direct14({id}))issue13.delete(id)}
 home=next;homeOpen=true;homeProblem='';if(!same)setLocation(next,defaultPath(next));fileStatus();
 return next
}
async function chooseFolder(saveNow=false){
 if(!window.showDirectoryPicker)return noFolderSupport();
 try{
  const args={id:'zhitu-map-folder',mode:'readwrite'};
  if(homeOpen&&home)args.startIn=home.handle;
  const h=await window.showDirectoryPicker(args);
  const bound=await bindLibrary(h);
  if(saveNow){
   await queuePair(true);
   if(bound===home&&!side10.hidden)await folderView(savePath13(bound,getBinding(doc,bound)));
   fileStatus();return
  }
  if(bound===home)await folderView(lastLocation(bound))
 }catch(e){if(e.name!=='AbortError')toast('无法选择文件夹 · '+folderError(e),5000)}
}
function noFolderSupport(){
 modal('本地导图','<p>当前浏览器不能记住本地文件夹。如需集中保存，请用桌面版 Chrome 或 Edge 打开枝图。</p>',[['打开文件',browseFile],['导出 PDF',downloadPdf],['保存副本',()=>saveFile(true),'primary']])
}
function offerLibrary(saveNow=false){
 if(!window.showDirectoryPicker)return noFolderSupport();
 modal('设置固定文件夹','<div class="folderInfo">'+icon('folder')+'<strong>所选文件夹 / 枝图文件</strong></div><p>选择存放枝图程序的本地文件夹，也可以选网盘同步目录。枝图会在里面建立「枝图文件」，集中保存可编辑的导图和同名 PDF。</p><p class="dirFoot">以后点左上角的文件夹图标就能看到列表。若浏览器收回权限，点「重新授权」即可。已有文件不会被移动。</p>',[
  saveNow?['仅另存一次',()=>saveFile(true)]:['打开其他文件',browseFile],
  [saveNow?'选择文件夹并保存':'选择文件夹',()=>chooseFolder(saveNow),'primary']
 ])
}
async function libraryPdf(handle){return bridge('pdf',handle.parts).catch(deskError)

}
function dateOfMap(time){
 if(!time)return '';
 const t=new Date(time),pad=n=>String(n).padStart(2,'0');
 return t.getFullYear()+'/'+pad(t.getMonth()+1)+'/'+pad(t.getDate())+' '+pad(t.getHours())+':'+pad(t.getMinutes())
}
const defaultPath=f=>useShelf(f)?[shelfName]:[];
const pathFor=(f,b)=>Array.isArray(b?.path)?b.path:b?.base?(b.nested?[shelfName]:[]):defaultPath(f);
const bindingLabel=(f,b)=>[f.handle.name,...pathFor(f,b)].join(' / ');
const samePath=(a,b)=>a.length===b.length&&a.every((k,i)=>k===b[i]);
function setLocation(f,path){
 try{localStorage.setItem(pref+'location.'+f.id,JSON.stringify(path))}catch{}
}
function lastLocation(f){
 try{const path=JSON.parse(localStorage.getItem(pref+'location.'+f.id));if(Array.isArray(path)&&path.every(k=>typeof k==='string'))return path}catch{}
 return defaultPath(f)
}
async function directoryAt(f,path,create=false){
 let current=f.handle;
 for(const k of path){
  if(typeof k!=='string'||!k||k==='.'||k==='..'||/[\/\\]/.test(k))throw Error('文件夹名称无效');
  if(current===f.handle&&k===shelfName&&useShelf(f))current=await folderDir(f,true,create);
  else current=await current.getDirectoryHandle(k)
 }
 return current
}
async function entriesHere(f,path){
 const nested=useShelf(f)&&path[0]===shelfName;
 const dir=await directoryAt(f,path),folders=[],maps=[],pdfs=new Map();
 for await(const item of dir.values()){
  if(item.kind==='directory'){
   if(!item.name.startsWith('.')&&!['$RECYCLE.BIN','System Volume Information'].includes(item.name))folders.push(item.name)
  }else if(/\.zhitu$/i.test(item.name))maps.push({f:item,base:item.name.slice(0,-6),dir,nested,path,time:0});
  else if(/\.pdf$/i.test(item.name))pdfs.set(item.name.slice(0,-4),item)
 }
 for(let i=0;i<maps.length;i+=16)await Promise.all(maps.slice(i,i+16).map(async r=>{
  r.pdf=pdfs.get(r.base);if(r.pdf)try{r.pdfStamp=await stamp(r.pdf)}catch{}
  try{const file=await r.f.getFile();r.time=file.lastModified;r.size=file.size}catch{}
 }));
 const keyOrder=str=>str.replace(/([一二三四五六七八九十])(?=年级|[上下册]|数学|$)/g,(_,c)=>String('零一二三四五六七八九十'.indexOf(c)));
 folders.sort((a,b)=>keyOrder(a).localeCompare(keyOrder(b),'zh-CN',{numeric:true}));
 maps.sort((a,b)=>b.time-a.time||a.base.localeCompare(b.base,'zh-CN',{numeric:true}));
 return {dir,folders,maps}
}
function localMaps(){
 const maps=[];
 try{for(const k of Object.keys(localStorage)){
  if(!k.startsWith(pref)||k===key||k.startsWith(pref+'page.')||k.startsWith(pref+'location.'))continue;
  try{const d=JSON.parse(localStorage.getItem(k));if(d?.root&&k===pref+d.id)maps.push({draft:d.id,base:title(d),time:d.time||0})}catch{}
 }}catch{}
 return maps.sort((a,b)=>b.time-a.time)
}
const recordMatches=(r,b,f)=>!!b&&r.base===b.base&&samePath(pathFor(f,b),r.path);
function bookForRecord(r,f){
 if(r.draft)return findBook(r.draft);
 return opened.find(b=>recordMatches(r,getBinding(b.d,f),f))
}
async function readRecord(record,folder,valid){
 const prior=bookForRecord(record,folder);
 if(record.draft){
  if(prior)return activateBook(prior);
  const d=JSON.parse(localStorage.getItem(pref+record.draft));
  if(!d?.root)throw Error('本机草稿已移除。');
  if(!valid())return;
  switchDoc(d,true);
  if(direct14(d))checkSingle14(d);
  const b=getBinding(d);
  if(homeOpen&&b?.pending&&!b.external&&imageReady(d))queuePair();
  return true
 }
 const {f,base,dir,path,nested}=record,file=await f.getFile();
 if(file.size>120000000)throw Error('文件过大，请分图保存。');
 const z=String(file.lastModified)+'-'+file.size;
 if(prior&&getBinding(prior.d,folder).z===z&&valid())return activateBook(prior);
 const d=nativeDoc(JSON.parse(await file.text()));
 const pdfEntry=await existing(dir,base+'.pdf'),p=await stamp(pdfEntry);
 const ownPdf=!pdfEntry||(await (await pdfEntry.getFile()).slice(0,40).text()).includes('%枝图');
 if(!valid())return;
 const binding={base,path:[...path],nested,z,p:ownPdf?p:null,pending:false};
 let oldId=null;
 for(const k of Object.keys(localStorage))if(k.startsWith('ztweb3.link.'+folder.id+'.')){
  try{
   const m=JSON.parse(localStorage.getItem(k));
   if(recordMatches(record,m,folder)&&!m.pending&&m.z===z){oldId=k.split('.').at(-1);break}
  }catch{}
 }
 const raw=oldId&&localStorage.getItem(pref+oldId);
 if(raw){d.id=oldId;preservePageKeys17(d,raw)}
 if(!switchDoc(d,false,raw||null))return;
 setBinding(d,binding,folder);issue13.delete(d.id);diskVersion=bookVersion(d);fileStatus();
 if(!ownPdf)toast('同名 PDF 来自其他软件，后续保存将使用新文件名。',4300);
 else if(prior)toast('已打开磁盘上的新版本。原标签的修改将另存为本机副本。',5000);
 return true
}
function sizeLabel(bytes){
 if(!Number.isFinite(bytes))return '';
 return bytes<1048576?Math.max(1,Math.ceil(bytes/1024))+' KB':(bytes/1048576).toFixed(1)+' MB'
}
function newInFolder(f,path){
 if(home!==f||!homeOpen)return;
 const d=blank();setBinding(d,{path:[...path],nested:useShelf(f)&&path[0]===shelfName,pending:false},f);
 switchDoc(d);edit(d.root)
}
function showCreateFolder(f,path){
 form('新建文件夹','',async name=>{
  if(home!==f)return;
  const fail=async message=>{await folderView(path);if($('shelfError'))$('shelfError').textContent=message};
  if(!name||tidyName(name)!==name||name.startsWith('.'))return fail('请填写有效的文件夹名称，避开特殊字符。');
  try{
   const dir=await directoryAt(f,path,true);
   let exists=false;
   try{await dir.getDirectoryHandle(name);exists=true}catch(e){if(e.name!=='NotFoundError')throw e}
   if(exists)return fail('此处已存在同名文件夹。');
   await dir.getDirectoryHandle(name,{create:true});await folderView([...path,name])
  }catch(e){await fail('未能新建文件夹 · '+folderError(e))}
 },false,[],'位置为 '+[f.handle.name,...path].join(' / '));
}
const folderArt='<svg class="folderArt" viewBox="0 0 36 30" aria-hidden="true"><path fill="#EDA536" d="M1 5Q1 2 4 2h9l4 4h14q3 0 3 3v13H1Z"/><rect x="4" y="8" width="27" height="11" rx="2" fill="#fff7e5"/><path fill="#FFCC62" d="M1 12q0-2 2-2h30q2.5 0 2.2 2.6L34 25q-.2 2.6-3 2.6H5q-3 0-3-3Z"/><path d="M3 25q1 1 3 1h24q2 0 3-1" fill="none" stroke="#F4B549" stroke-width="1.3"/></svg>';
// Keep recoverable copies separate from active drafts and the update backup.
let removing9=false;
async function binTx9(op,arg){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open(pref+'bin',1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('names');req.result.createObjectStore('items')};
  req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject(Error('无法访问本机回收站。'))
 });
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(['names','items'],['list','read'].includes(op)?'readonly':'readwrite'),a=tx.objectStore('names'),b=tx.objectStore('items');
  let req;
  tx.oncomplete=()=>resolve(req?.result);
  tx.onerror=tx.onabort=()=>reject(Error('回收站读写失败，请检查浏览器可用空间。'));
  if(op==='list')req=a.getAll();
  else if(op==='read')req=b.get(arg);
  else if(op==='add'){a.add(arg.meta,arg.meta.id);b.add(arg,arg.meta.id)}
  else if(op==='drop'){a.delete(arg);b.delete(arg)}
 })}finally{db.close()}
}
function binMeta9(base,kind,place){
 return {base,kind,place,id:uid(),time:Date.now()}
}
function closeDraft9(id,raw,folder){
 const b=findBook(id);
 if(localStorage.getItem(pref+id)!==raw)return false;
 if(b)closeBook(b,true);
 localStorage.removeItem(pref+id);localStorage.removeItem(pref+'page.'+id);forgetHistory16(id);
 if(folder)localStorage.removeItem(bindingKey({id},folder));
 return true
}
function canClose9(id,raw){
 const b=findBook(id);
 if(fileJobs.has(id)||b&&(bookUnsafe(b)||(b===activeBook?savedRaw:b.savedRaw)!==raw))throw Error('该导图还有未保存的更改，请先保存或重新打开。')
}
async function trashDraft9(r){
 const raw=localStorage.getItem(pref+r.draft),d=JSON.parse(raw);
 if(!d?.root||d.id!==r.draft||d.time!==r.time)throw Error('草稿已变化，请刷新列表。');
 canClose9(d.id,raw);
 const record={meta:binMeta9(title(d),'draft','本机草稿'),raw,page:localStorage.getItem(pref+'page.'+d.id)};
 await binTx9('add',record);
 if(!closeDraft9(d.id,raw,home)){await binTx9('drop',record.meta.id);throw Error('草稿已变化，未删除。')}
}
function linkedDrafts9(r,f,z){
 const links=[],prefix='ztweb3.link.'+f.id+'.';
 for(const k of Object.keys(localStorage)){
  if(!k.startsWith(prefix))continue;
  const id=k.slice(prefix.length),b=getBinding({id},f);
  if(!recordMatches(r,b,f)||b.z!==z||b.external)continue;
  const raw=localStorage.getItem(pref+id);
  if(!raw)continue;
  if(b.pending)throw Error('该文件尚未完成保存。');
  canClose9(id,raw);links.push({id,raw})
 }
 return links
}
const fileStamp9=f=>String(f.lastModified)+'-'+f.size;
const ours9=async f=>(await f.slice(0,42).text()).startsWith('%PDF-1.5\n%枝图\n');
async function trashMap9(r,f,withPdf){
 const dir=await directoryAt(f,r.path);
 if(!await dir.isSameEntry(r.dir))throw Error('文件夹已变化，请重新打开。');
 const h=await dir.getFileHandle(r.f.name),file=await h.getFile(),z=fileStamp9(file);
 if(!await h.isSameEntry(r.f)||file.lastModified!==r.time||file.size!==r.size)throw Error('文件已变化，请重新打开。');
 const links=linkedDrafts9(r,f,z);
 const record={meta:binMeta9(r.base,'map',[f.handle.name,...r.path].join(' / ')),path:r.path,homeId:f.id,homeHandle:f.handle,name:file.name,data:await file.arrayBuffer()};
 if(withPdf&&r.pdf){
  const pdf=await r.pdf.getFile();
  if(await ours9(pdf)){
   if(fileStamp9(pdf)!==r.pdfStamp)throw Error('同名 PDF 已变化，请重新打开。');
   record.pdf=await pdf.arrayBuffer();record.pdfName=pdf.name
  }
 }
 await binTx9('add',record);
 let deleted=false;
 try{
  if(await stamp(await existing(dir,file.name))!==z||links.some(x=>localStorage.getItem(pref+x.id)!==x.raw))throw Error('导图已变化，已停止删除。');
  await dir.removeEntry(file.name);deleted=true;
  for(const x of links)closeDraft9(x.id,x.raw,f);
  if(record.pdf){
   const current=await existing(dir,record.pdfName);
   if(!current)return;
   if(await stamp(current)!==r.pdfStamp||!await current.isSameEntry(r.pdf)||!await ours9(await current.getFile()))throw Error('导图已移入回收站，同名 PDF 有变化，已保留。');
   try{await dir.removeEntry(record.pdfName)}catch{throw Error('导图已移入回收站，PDF 正在使用，已保留。')}
  }
 }catch(e){if(!deleted)await binTx9('drop',record.meta.id);throw e}
}
function ask9(title,text,button,option=false){
 return new Promise(resolve=>{
  const el=document.createElement('dialog');el.className='ask9';el.setAttribute('aria-label',title);
  el.innerHTML='<div class="head"><h3>'+esc(title)+'</h3></div>'+text+
   (option?'<p>枝图生成的配套 PDF 也会移入最近删除。</p>':'')+
   '<div class="foot"><button type="button" autofocus>取消</button><button type="button" class="confirm9">'+esc(button)+'</button></div>';
  document.body.append(el);
  el.querySelector('.foot button').onclick=()=>el.close();
  el.querySelector('.confirm9').onclick=()=>el.close('yes');
  el.onclose=()=>{const ok=el.returnValue==='yes',pdf=!!option;el.remove();resolve({ok,pdf})};
  el.showModal()
 })
}
async function restore9(meta){
 const item=await binTx9('read',meta.id);
 if(!item)throw Error('记录已经变化，请刷新。');
 if(meta.kind==='draft'){
  const d=JSON.parse(item.raw);if(!d?.root)throw Error('本机草稿读取失败。');
  if(localStorage.getItem(pref+d.id)||findBook(d.id))d.id=uid();
  d.time=Date.now();localStorage.setItem(pref+d.id,JSON.stringify(d));
  if(item.page)localStorage.setItem(pref+'page.'+d.id,item.page);
  await binTx9('drop',meta.id);
  updateList10();
  return '已恢复到本机草稿'
 }
 if(!home||!(home.id===item.homeId||await home.handle.isSameEntry(item.homeHandle)))throw Error('请先连接原文件夹「'+item.homeHandle.name+'」。');
 if(!await permitted(home.handle,true))throw Error('请先恢复文件夹权限。');
 homeOpen=true;fileStatus();
 let dir=home.handle;
 for(const name of item.path)dir=await dir.getDirectoryHandle(name,{create:true});
 let base=meta.base;
 if(await existing(dir,item.name)||(item.pdf&&await existing(dir,item.pdfName)))base=await unused(dir,tidyName(base)+' - 恢复');
 const fileName=base===meta.base?item.name:base+'.zhitu';
 await safeWrite(dir,fileName,new Blob([item.data]),null);
 if(item.pdf)await safeWrite(dir,base===meta.base?item.pdfName:base+'.pdf',new Blob([item.pdf]),null);
 await binTx9('drop',meta.id);
 updateList10(true);
 setLocation(home,item.path);
 return '已恢复「'+fileName+'」'
}
async function binView9(back){
 const ticket=++shelfRev;
 modal('最近删除','<div id="binView9"><p>仅保存在此浏览器中。清除浏览器数据会清空回收站。恢复时会保留已有的同名文件。</p><div class="binRows9">正在读取…</div><div class="binInfo9" role="status"></div></div>',[['返回导图',back,'primary']]);
 const rows=dlg.querySelector('.binRows9'),info=dlg.querySelector('.binInfo9');
 const valid=()=>ticket===shelfRev&&dlg.open&&rows.isConnected;
 const render=async()=>{
  const list=await binTx9('list');if(!valid())return;
  rows.replaceChildren();if(!list.length)rows.innerHTML='<div class="noFile">回收站为空</div>';
  for(const meta of list.sort((a,b)=>b.time-a.time)){
   const line=document.createElement('div');line.className='binRow9';
   line.innerHTML='<span class="mapBadge">'+icon(meta.kind==='draft'?'clock':'map')+'</span><span class="binName9"><strong>'+esc(meta.base&&(meta.base.trim())||'未命名导图')+'</strong><small>'+esc(meta.place)+' · '+esc(dateOfMap(meta.time))+'</small></span><button class="restore9">恢复</button><button class="erase9" title="彻底删除">'+icon('trash')+'</button>';
   const run=async erase=>{
    if(removing9||!valid())return;
    if(erase&&!(await ask9('彻底删除','<p>彻底删除回收站里的「'+esc(meta.base)+'」？删除后无法恢复。</p>','彻底删除')).ok)return;
    removing9=true;rows.inert=true;info.textContent='';
    try{
     if(erase)await binTx9('drop',meta.id);
     else info.textContent=await restore9(meta);
     await render()
    }catch(e){info.textContent=folderError(e)}finally{removing9=false;rows.inert=false}
   };
   line.querySelector('.restore9').onclick=()=>run(false);
   line.querySelector('.erase9').onclick=()=>run(true);rows.append(line)
  }
 };
 try{await render()}catch(e){rows.textContent=folderError(e)}
}
let shelfRev=0;
const side10=$('side10'),list10=$('dirList'),status10=$('shelfError'),mobile10=matchMedia('(max-width:740px)');
let sideFolder10,mode10='',base10=[],path10=[],epoch10=0,cache10=new Map(),expanded10=new Set(),picked10=new Map(),multi10=false,lastPick10=null;
let sideBusy10=false,redraw10=0,activeRows10=[],indexRows10=[],forceList10=false;
const pkey10=p=>JSON.stringify(p);
function showSide10(yes){
 if(yes===!side10.hidden)return;
 finish();hidePop();prevTap={};
 const width=stage.clientWidth;side10.hidden=!yes;
 document.body.classList.toggle('withSide10',yes);$('directory').setAttribute('aria-expanded',String(yes));
 $('toggle12').setAttribute('aria-expanded',String(yes));$('toggle12').title=yes?'收起侧栏':'展开侧栏';
 clearPick12();storeSide12();requestAnimationFrame(exposeBook);
 if(!outline){
  if(fitMode)fit();else{camera.x+=(stage.clientWidth-width)/2;transform()}
 }
 if(!yes){epoch10++;stage.focus({preventScroll:true})}
}
function toggleSide10(){
 if(sideBusy10||removing9)return;
 if(!side10.hidden){showSide10(false);return}
 return folderView(sideFolder10===home&&mode10?mode10:undefined)
}
function sideDone10(){if(mobile10.matches)showSide10(false);if(!outline)stage.focus({preventScroll:true})}
function parentOfActive10(){
 if(mode10!=='disk'||!home||side10.hidden||sideFolder10!==home||multi10)return false;
 const binding=getBinding(doc,home);
 if(!binding?.base)return false;
 const p=pathFor(home,binding);
 if(samePath(p,path10)||!cache10.has(pkey10(p)))return false;
 if(!samePath(p.slice(0,base10.length),base10))return false;
 for(let i=base10.length+1;i<=p.length;i++)if(!expanded10.has(pkey10(p.slice(0,i))))return false;
 path10=[...p];setLocation(home,path10);return true
}
function active10(){
 if(side10.hidden)return;
 const disk=new Map(),drafts=new Map();
 for(const book of opened){
  drafts.set(book.d.id,book);
  const b=getBinding(book.d,sideFolder10);if(b?.base)disk.set(pkey10([...pathFor(sideFolder10,b),b.base]),book)
 }
 for(const {r,el} of activeRows10){
  const b=r.draft?drafts.get(r.draft):disk.get(pkey10([...r.path,r.base]));
  el.classList.toggle('current10',b===activeBook);
  el.classList.toggle('loaded10',!!b);
  if(b===activeBook)el.querySelector('.go10').setAttribute('aria-current','true');
  else el.querySelector('.go10').removeAttribute('aria-current')
 }
}
function updateList10(disk=false){
 if(side10.hidden)return;
 forceList10||=disk;
 clearTimeout(redraw10);
 redraw10=setTimeout(()=>{
  if(side10.hidden)return;
  if(sideBusy10||removing9){updateList10();return}
  if(multi10){active10();return}
  if(mode10==='disk'&&forceList10){forceList10=false;folderView('disk',true)}
  else if(mode10!=='disk')renderSide10();else active10()
 },180)
}
function changeSource10(){
 const h=(home?row('disk',useShelf(home)?shelfName:home.handle.name,'folder10','',mode10==='disk'&&samePath(base10,defaultPath(home)))+(useShelf(home)?row('parent',home.handle.name,'parentFolder','',mode10==='disk'&&!base10.length):'')+'<hr>':'')+
  row('draft','本机草稿','clock','',mode10==='draft')+row('opened','已打开','map',String(opened.length),mode10==='opened')+'<hr>'+row('manage',home?'管理保存位置':'连接文件夹','settings');
 menu(mobile10.matches?$('smallSource12'):$('source10'),h,cmd=>{
  if(cmd==='manage')return folderSettings11();
  if(cmd==='disk')return folderView(defaultPath(home));
  return folderView(cmd==='parent'?[]:cmd)
 })
}
function startNew10(){
 if(!side10.hidden&&mode10==='disk'&&home&&(!homeOpen||!cache10.has(pkey10(path10)))){return folderView('disk').then(()=>{if(homeOpen&&cache10.has(pkey10(path10)))startNew10()})}
 if(!side10.hidden&&mode10==='disk'&&homeOpen&&home&&cache10.has(pkey10(path10))){
  const p=[...path10];sideDone10();newInFolder(home,p)
 }else{sideDone10();if(switchDoc(blank()))edit(doc.root)}
}
async function folderView(where,keep=false,boot=false){
 if(sideBusy10)return;
 if(!keep){finish();hidePop();showSide10(true)}
 const seq=++epoch10;
 if(restoringFolder)await initialFolder;
 if(seq!==epoch10||side10.hidden)return;
 const f=home,mode=where==='opened'?'opened':where==='draft'||!f?'draft':'disk';
 const fresh=sideFolder10!==home||mode10!==mode||Array.isArray(where);
 sideFolder10=f;mode10=mode;
 const valid=()=>seq===epoch10&&!side10.hidden&&f===home&&(!keep||!multi10);
 const scroll=fresh?0:list10.scrollTop;
 if(!keep){forceList10=false;picked10.clear();multi10=false;lastPick10=null;anchorKey12=null}
 status10.textContent='';
 if(fresh||!keep)cache10.clear();
 if(mode!=='disk'){
  renderSide10();list10.scrollTop=scroll;return
 }
 if(fresh){
  path10=Array.isArray(where)?[...where]:lastLocation(f);
  base10=useShelf(f)&&path10[0]===shelfName?[shelfName]:[];
  expanded10.clear();
  for(let i=base10.length+1;i<=path10.length;i++)expanded10.add(pkey10(path10.slice(0,i)))
 }
 if(!homeOpen){
  if(keep||boot){cache10.clear();renderSide10();return}
  try{homeOpen=await permitted(f.handle,true)}catch{}
  if(!valid())return;
  fileStatus();
  if(!homeOpen){cache10.clear();renderSide10();return}
  for(const j of [...fileJobs.values()])if(j.folder.id===home.id&&j.error)queuePair(false,j.d);
  const b=getBinding(doc);if(b?.pending&&!b.external&&!fileJobs.has(doc.id)&&imageReady(doc))queuePair()
 }
 if(!keep)renderSide10();
 try{
  if(samePath(base10,defaultPath(f)))await directoryAt(f,base10,true);
  const next=new Map();
  async function list(p){
   const data=await entriesHere(f,p);if(!valid())return;
   next.set(pkey10(p),data);
   for(const folder of data.folders){
    const sub=[...p,folder],k=pkey10(sub);
    if(expanded10.has(k)&&valid())try{await list(sub)}catch(e){expanded10.delete(k);status10.textContent=folderError(e)}
   }
  }
  await list(base10);if(!valid()||keep&&sideBusy10)return;
  cache10=next;
  while(path10.length>base10.length&&!next.has(pkey10(path10)))path10.pop();
  setLocation(f,path10);renderSide10();list10.scrollTop=scroll;
  if(fresh&&path10.length>base10.length)list10.querySelector('.here10')?.scrollIntoView({block:'nearest'})
 }catch(e){
  if(!valid())return;
  if(['NotAllowedError','SecurityError'].includes(e.name))homeOpen=false;
  cache10.clear();fileStatus();renderSide10();status10.textContent=folderError(e)
 }
}
async function toggleTree10(p){
 if(sideBusy10||removing9)return;clearPick12();
 const key=pkey10(p),f=home,seq=++epoch10;
 const before=list10.scrollTop;
 if(expanded10.has(key)){
  expanded10.delete(key);
  if(samePath(p,path10.slice(0,p.length)))path10=p.slice(0,-1)
 }else{
  try{
   const data=await entriesHere(f,p);
   if(epoch10!==seq||home!==f||side10.hidden)return;
   path10=p;cache10.set(key,data);expanded10.add(key);
   for(const sub of [...expanded10]){
    const a=JSON.parse(sub);if(a.length>p.length&&samePath(a.slice(0,p.length),p))expanded10.delete(sub)
   }
  }catch(e){status10.textContent=folderError(e);return}
 }
 setLocation(f,path10);status10.textContent='';renderSide10();list10.scrollTop=before;
 list10.querySelector('.here10')?.scrollIntoView({block:'nearest'})
}
function iconBtn10(id,label,fn,cls=''){
 const b=document.createElement('button');b.className='square '+cls;b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon(id);b.onclick=fn;return b
}
function renderSide10(){
 if(side10.hidden)return;
 const f=sideFolder10,live=mode10==='opened',draft=mode10==='draft',disk=!live&&!draft;
 const src=disk?base10.at(-1)||f.handle.name:live?'已打开':'本机草稿';
 $('smallSource12').querySelector('span').textContent=src;$('source10').querySelector('span').textContent=src;$('source10').title=src+' · 切换位置';
 const conn=$('connect10');conn.hidden=!(!f||disk&&!homeOpen);
 if(!conn.hidden){
  const link=iconBtn10('folder11',!f?'连接本地文件夹':'重新授权文件夹',()=>!home?chooseFolder(false):folderView('disk'));
  link.className='';link.innerHTML=icon('open8');link.append(document.createTextNode(link.title));conn.replaceChildren(link)
 }
 const all=disk?cache10.get(pkey10(path10)):{maps:draft?localMaps():opened.map(b=>({draft:b.d.id,base:bookName(b),time:b.d.time}))};
 const cap=$('shelfCount');
 const deep=disk&&path10.length>base10.length;
 cap.textContent=!all?(homeOpen?'读取中…':'未连接'):disk?(deep?'‹ '+path10.at(-1)+' · '+all.maps.length+' 份':all.folders.length+' 文件夹 · '+all.maps.length+' 导图'):all.maps.length+' 份导图';
 cap.title=disk?(deep?'返回上级 · ':'')+[f.handle.name,...path10].join(' / ')+(all?' · '+all.folders.length+' 个文件夹 · '+all.maps.length+' 份导图':''):cap.textContent;
 cap.setAttribute('aria-label',cap.title);cap.disabled=!deep;cap.onclick=()=>{if(deep){path10=path10.slice(0,-1);setLocation(f,path10);renderSide10()}};
 $('makeFolder').hidden=false;$('add10').hidden=false;
 $('add10').title='新建导图'+(disk&&all?' · '+[f.handle.name,...path10].join(' / '):'');
 $('reload10').hidden=false;
 const frag=document.createDocumentFragment();activeRows10=[];indexRows10=[];
 const indent=i=>6+Math.min(6,i)*13+'px';
 function empty(depth,p){
  const el=document.createElement('div');el.className='empty10';el.style.setProperty('--in',indent(depth));el.textContent='暂无导图';
  if(disk&&homeOpen){const b=document.createElement('button');b.textContent='在此新建';b.onclick=()=>{sideDone10();newInFolder(f,p)};el.append(b)}
  frag.append(el)
 }
 function dirRows(p,depth){
  const data=cache10.get(pkey10(p));if(!data)return;
  for(const name of data.folders){
   const child=[...p,name],id=pkey10(child),expanded=expanded10.has(id),sub=cache10.get(id),chosen=samePath(child,path10);
   const el=document.createElement('div');el.className='sideRow10 dir10'+(chosen?' here10':'');
   el.style.setProperty('--in',indent(depth));
   const btn=document.createElement('button');btn.className='go10';btn.setAttribute('aria-expanded',String(expanded));btn.setAttribute('aria-label','文件夹 '+name);btn.title=name;
   btn.innerHTML=icon(expanded?'down':'right','sm')+icon(expanded?'open8':'folder11')+'<span class="short">'+esc(name)+'</span>';
   btn.onclick=()=>toggleTree10(child);el.append(btn);
   el.oncontextmenu=e=>{e.preventDefault();clearPick12();dirOptions11(f,p,name,e)};
   frag.append(el);
   if(expanded&&sub)dirRows(child,depth+1)
  }
  if(!data.folders.length&&!data.maps.length)empty(depth,p);
  for(const r of data.maps)fileRow(r,depth)
 }
 function fileRow(r,depth){
  const el=document.createElement('div'),key=r.draft||pkey10([...r.path,r.f.name]),i=indexRows10.length;
  el.className='sideRow10 file11';el.style.setProperty('--in',indent(depth));
  const go=document.createElement('button');go.className='go10';go.setAttribute('aria-label','打开 '+r.base);
  go.title=(disk?[f.handle.name,...r.path,r.base].join(' / '):r.base)+(r.time?' · '+dateOfMap(r.time):'');
  go.innerHTML=icon('file')+'<span class="short">'+esc(r.base)+'</span>';el.append(go);
  const item={key,r,el,go,i};
  activeRows10.push(item);indexRows10.push(item);frag.append(el);
  go.onclick=e=>{
   if(e.button!==0)return;
   if(e.shiftKey||e.ctrlKey||e.metaKey)return pickFiles12(i,e);
   clearPick12();anchorKey12=key;
   openRecords10([r])
  };
  el.oncontextmenu=e=>{
   e.preventDefault();e.stopPropagation();hidePop();
   if(!picked10.has(key)){clearPick12();anchorKey12=key;picked10.set(key,r);checks10()}
   const selected=indexRows10.filter(a=>picked10.has(a.key)).map(a=>a.r);
   if(selected.length>1)manyMenu12(e,selected);
   else fileOptions11(r,e)
  };
  go.onkeydown=e=>{
   if(e.key==='F2'){e.stopPropagation();e.preventDefault();clearPick12();changeName11(r)}
   else if(e.key==='Enter'&&multi10){e.stopPropagation();e.preventDefault();openPicked12()}
   else if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();e.stopPropagation();const pos=clamp(i+(e.key==='ArrowDown'?1:-1),0,indexRows10.length-1);
    if(!e.shiftKey){clearPick12();anchorKey12=indexRows10[pos].key}
    pickFiles12(pos,e);indexRows10[pos].go.focus()
   }
  }
 }
 if(disk)dirRows(base10,0);else{for(const r of all.maps)fileRow(r,0);if(!all.maps.length)empty(0)}
 list10.replaceChildren(frag);active10();checks10()
}
let anchorKey12=null;
function checks10(){
 multi10=picked10.size>0;
 list10.classList.toggle('selecting12',multi10);
 for(const {key,el,go} of indexRows10){
  el.classList.toggle('picked10',picked10.has(key));
  if(go)go.setAttribute('aria-description',picked10.has(key)?'已选中':'')
 }
}
function clearPick12(){
 const had=multi10;picked10.clear();lastPick10=null;checks10();
 if(had&&forceList10)updateList10(true)
}
function pickFiles12(i,e){
 const item=indexRows10[i];if(!item)return;
 const toggle=e.ctrlKey||e.metaKey;
 const anchor=indexRows10.findIndex(a=>a.key===anchorKey12);
 if(e.shiftKey){
  const active=indexRows10.findIndex(a=>a.el.classList.contains('current10'));
  const a=anchor>=0?anchor:active>=0?active:i;
  if(!toggle)picked10.clear();
  for(const x of indexRows10.slice(Math.min(a,i),Math.max(a,i)+1))picked10.set(x.key,x.r);
  anchorKey12=indexRows10[a].key
 }else{
  if(toggle&&!multi10&&anchor>=0&&anchor!==i&&indexRows10[anchor].el.classList.contains('current10'))picked10.set(anchorKey12,indexRows10[anchor].r);
  if(toggle&&picked10.has(item.key))picked10.delete(item.key);else picked10.set(item.key,item.r);
  anchorKey12=item.key
 }
 checks10()
}
function openPicked12(){
 const rows=indexRows10.filter(a=>picked10.has(a.key)).map(a=>a.r);
 clearPick12();if(rows.length)openRecords10(rows)
}
function manyMenu12(at,rows){
 const k=rows.length,live=mode10==='opened';
 menu(at,row('open','打开所选导图','file',k+' 份')+'<hr>'+row(live?'close':'remove',live?'关闭所选标签':mode10==='draft'?'删除所选草稿':'删除所选导图',live?'x':'trash','',false,'danger'),cmd=>{
  clearPick12();
  if(cmd==='open')return openRecords10(rows);
  if(cmd==='close'){for(const r of rows)closeBook(findBook(r.draft));renderSide10();return}
  return removeRecords10(rows)
 })
}
list10.addEventListener('pointerdown',e=>{if(!e.target.closest('.sideRow10')){clearPick12();anchorKey12=null}});
document.addEventListener('pointerdown',e=>{
 if(!multi10||list10.contains(e.target)||pop.contains(e.target)||e.target.closest('dialog'))return;
 clearPick12();anchorKey12=null
},true);
list10.oncontextmenu=e=>{
 if(e.target.closest('.sideRow10'))return;
 e.preventDefault();menu(e,row('new','新建导图','filePlus11')+row('folder','新建文件夹','newdir')+row('open','打开其他文件','import11')+'<hr>'+row('reload','刷新列表','refresh'),cmd=>({new:startNew10,folder:createFolder11,open:browseFile,reload:()=>folderView(mode10)})[cmd]())
};

function sideLock10(yes){
 sideBusy10=yes;side10.inert=yes;
 for(const el of [stage,$('outlineView'),$('tools'),$('dock'),document.querySelector('header')])el.inert=yes
}
async function openRecords10(rows){
 if(!rows.length||sideBusy10||removing9)return;
 finish();const f=home,seq=++epoch10,valid=()=>seq===epoch10&&home===f&&!side10.hidden;
 const errors=[];status10.textContent='';sideLock10(true);
 let done=0;
 try{
  for(const r of rows){
   if(!valid())break;
   try{
    const old=bookForRecord(r,f);
    if(old&&(r.draft||fileJobs.has(old.d.id))){activateBook(old);done++}
    else if(await readRecord(r,f,valid))done++;
   }catch(e){errors.push(r.base+' · '+(e instanceof SyntaxError?'文件格式有误':folderError(e)))}
  }
 }finally{sideLock10(false)}
 if(!valid())return;
 if(done){multi10=false;picked10.clear();lastPick10=null;parentOfActive10();renderSide10();if(!errors.length)sideDone10()}
 if(errors.length)status10.textContent=errors.join(' / ')
}
async function removeRecords10(records){
 if(sideBusy10||removing9||!records.length)return;
 finish();const f=home,seq=++epoch10,valid=()=>seq===epoch10&&home===f&&!side10.hidden;
 status10.textContent='';const failed=[];sideLock10(true);removing9=true;
 try{
  drain();await chain;if(!valid())return;
  if(mode10==='opened'){
   const r=records[0],b=findBook(r.draft),bind=b&&getBinding(b.d,f);
   if(bind?.base){
    const found=(await entriesHere(f,pathFor(f,bind))).maps.find(a=>a.base===bind.base);
    if(!found||String(found.time)+'-'+found.size!==bind.z)throw Error('磁盘上的文件已变化，请从原目录重新打开。');
    records=[found]
   }else if(b)records=[{...r,base:title(b.d),time:b.d.time}]
  }
  const real=!!records[0].f;
  let pdf=false;
  if(real){
   const msg='<p>将删除以下 '+records.length+' 份导图并关闭对应标签。同步文件夹里的删除会同步到其他设备。</p><div class="names9">'+records.map(r=>'<div>'+esc([f.handle.name,...r.path,r.f.name].join(' / '))+'</div>').join('')+'</div>';
   const answer=await ask9('删除本地导图',msg,'删除',records.some(r=>r.pdf));
   if(!answer.ok||!valid())return;pdf=answer.pdf;
   if(!await permitted(f.handle,true))throw Error('请先恢复文件夹权限。')
  }
  for(const r of records){
   try{if(real)await trashMap9(r,f,pdf);else await trashDraft9(r)}
   catch(e){failed.push(r.base+' · '+folderError(e))}
  }
 }catch(e){failed.push(folderError(e))}
 finally{sideLock10(false);removing9=false}
 if(valid()){await folderView(mode10);status10.textContent=failed.join(' / ')}
}
async function emptyFolder10(f,p,name){
 if(removing9||sideBusy10)return;
 const seq=epoch10;status10.textContent='';
 try{
  const dir=await directoryAt(f,p),child=await dir.getDirectoryHandle(name);
  for await(const entry of child.values()){status10.textContent='「'+name+'」里还有内容，已保留。';return}
  if(seq!==epoch10||!(await ask9('删除空文件夹','<p>删除空文件夹「'+esc(name)+'」？</p>','删除空文件夹')).ok||seq!==epoch10)return;
  if(!await child.isSameEntry(await dir.getDirectoryHandle(name)))throw Error('文件夹已变化。');
  await dir.removeEntry(name,{recursive:false});await folderView('disk')
 }catch(e){status10.textContent=e.name==='InvalidModificationError'?'文件夹里还有内容，已保留。':folderError(e)}
}
$('smallSource12').onclick=changeSource10;
const sidePref12='zhitu.pane.12',split12=$('split12');
function restoreSide12(){
 let show=true;
 try{
  const p=JSON.parse(localStorage.getItem(sidePref12));
  if(p&&Number.isFinite(p.width))width12(p.width);
  if(p?.open===false)show=false
 }catch{}
 if(show&&!mobile10.matches)folderView(undefined,false,true)
}
function storeSide12(){
 if(mobile10.matches)return;
 try{
  const old=JSON.parse(localStorage.getItem(sidePref12)||'{}');
  localStorage.setItem(sidePref12,JSON.stringify({open:!side10.hidden,width:parseInt(document.documentElement.style.getPropertyValue('--userWidth12'))||null}))
 }catch{}
}
function width12(px){
 const n=Math.round(clamp(px,172,450));
 document.documentElement.style.setProperty('--userWidth12',n+'px');
 split12.setAttribute('aria-valuenow',n)
}
function setWidth12(n){
 const start=stage.clientWidth;
 width12(n);
 if(outline)return;
 if(fitMode)fit();else{camera.x+=(stage.clientWidth-start)/2;transform()}
}
let sliding12=null;
split12.onpointerdown=e=>{
 if(e.button!==0||mobile10.matches)return;
 e.preventDefault();finish();hidePop();clearPick12();
 sliding12={id:e.pointerId,x:e.clientX,start:side10.offsetWidth,pre:side10.offsetWidth};
 split12.setPointerCapture(e.pointerId);document.body.classList.add('resizing12')
};
split12.onpointermove=e=>{
 if(e.pointerId!==sliding12?.id)return;
 sliding12.pre=sliding12.start+e.clientX-sliding12.x;
 setWidth12(sliding12.pre)
};
function endSplit12(e){
 if(!sliding12||e.pointerId!==sliding12.id)return;
 const d=sliding12;sliding12=null;document.body.classList.remove('resizing12');
 if(split12.hasPointerCapture(e.pointerId))split12.releasePointerCapture(e.pointerId);
 if(e.type==='pointercancel')setWidth12(d.start);
 else if(d.pre<120){setWidth12(d.start);showSide10(false)}
 storeSide12()
}
split12.onpointerup=split12.onpointercancel=split12.onlostpointercapture=endSplit12;
split12.ondblclick=()=>{setWidth12(clamp(innerWidth*.17,210,255));storeSide12()};
split12.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();setWidth12(side10.offsetWidth+(e.key==='ArrowLeft'?-12:12));storeSide12()}
};
$('toggle12').onclick=toggleSide10;
$('shade10').onclick=()=>showSide10(false);
$('source10').onclick=changeSource10;
$('manage10').onclick=()=>docMenu($('manage10'));
$('reload10').onclick=()=>folderView(mode10);
$('makeFolder').onclick=createFolder11;
$('add10').onclick=startNew10;
$('recentBin9').onclick=()=>binView9(()=>folderView(mode10));
side10.addEventListener('keydown',e=>{
 const cmd=e.ctrlKey||e.metaKey;
 if(e.key==='Escape'){e.stopPropagation();if(!pop.hidden)hidePop();else if(multi10)clearPick12();else showSide10(false)}
 else if(cmd&&e.key.toLowerCase()==='a'){
  e.stopPropagation();e.preventDefault();for(const i of indexRows10)picked10.set(i.key,i.r);checks10()
 }else if(['Backspace','Delete'].includes(e.key)){
  e.preventDefault();e.stopPropagation();
  if(!pop.hidden||mode10==='opened')return;
  const rows=multi10?[...picked10.values()]:indexRows10.filter(a=>a.el.contains(e.target)).map(a=>a.r);
  if(rows.length){clearPick12();removeRecords10(rows)}
 }else if(!cmd)e.stopPropagation()
});
function libraryPrefs(folder){desktopCloud()

}
async function unlinkFolder(){
 drain();await chain;
 try{await ztInstaller.store(folderDBKey,null)}catch{toast('无法清除文件夹记忆');return}
 home=null;homeOpen=false;for(const [id,j] of fileJobs)if(!j.folder.single14)fileJobs.delete(id);for(const id of issue13.keys())if(!direct14({id}))issue13.delete(id);fileStatus();if(!side10.hidden)await folderView('draft');toast('已断开，文件夹内的导图和 PDF 都会保留')
}
function fileName(ext){
 const scoped=doc.sheets?.length&&['.png','.svg'].includes(ext);
 const name=scoped?title(doc).slice(0,36)+' - '+(doc.pageOrder.indexOf(doc.pageId)+1)+' '+pageName(doc):title(doc);
 return (name.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,80).trim()||'思维导图')+ext}
function dump(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const safeImage=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const imageWait=new Map(),imageErrors=new Set(),imageLookup=new Map();
let imageTarget=null;
function imageKeys(d){
 const keys=new Set();
 for(const p of allPages(d))walkPage(p,n=>{if(n.picture)keys.add(n.picture.key)});
 return [...keys]
}
function imageReady(d){return imageKeys(d).every(k=>images.has(k))}
function picSource(p,exp=false){
 const cached=images.get(p.key);
 return cached?(exp?cached.data:cached.src):''
}
function rememberPicture(key,data,persist=true){
 if(!safeImage.test(data))throw Error('图片数据无效，请检查原文件');
 const b64=data.slice(data.indexOf(',')+1),raw=atob(b64),type=data.slice(5,data.indexOf(';'));
 const blob=new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type});
 images.set(key,{data,src:URL.createObjectURL(blob)});imageLookup.set(data,key);if(!persist)imageErrors.delete(key);
 if(persist){
  const promise=ztInstaller.store('image:'+key,data).then(()=>imageErrors.delete(key)).catch(()=>{
   imageErrors.add(key);toast('浏览器未能缓存图片，请点保存写入独立文件',5200)
  }).finally(()=>{imageWait.delete(key);if(doc)showState()});
  imageWait.set(key,promise)
 }
}
async function restoreImages(d){
 const keys=imageKeys(d).filter(k=>!images.has(k));if(!keys.length)return;
 await Promise.all(keys.map(async k=>{
  try{const data=await ztInstaller.store('image:'+k);if(data)rememberPicture(k,data,false)}catch{}
 }));
 if(doc!==d)return;
 draw();showState();
 if(!imageReady(d)){for(const k of keys)if(!images.has(k))imageErrors.add(k);showState();toast('有图片未能读取，请打开保存的 .zhitu 文件恢复。',4400)}
 else if(homeOpen&&getBinding(d)?.pending&&!getBinding(d)?.external&&!fileJobs.has(d.id))queuePair()
}
function getPicture(file){
 return new Promise(async(resolve,reject)=>{
  let src,img;
  try{
   if(file.size>35*1024*1024)throw Error('单张图片请控制在 35 MB 内');
   if(!/^image\/(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.type))throw Error('请插入 PNG、JPG、WebP 等普通图片');
   src=URL.createObjectURL(file);img=new Image();img.src=src;await img.decode();
   const scale=Math.min(1,2160/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
   c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);
   const png=file.type==='image/png'&&c.width*c.height<1600000;
   let blob=await new Promise(ok=>c.toBlob(ok,png?'image/png':'image/webp',.93));
   if(blob&&blob.size>1800000)blob=await new Promise(ok=>c.toBlob(ok,'image/webp',.9));
   if(!blob)throw Error('无法处理图片');
   const reader=new FileReader();
   reader.onerror=()=>reject(Error('无法读取图片'));
   reader.onload=()=>resolve({data:reader.result,w:c.width,h:c.height});
   reader.readAsDataURL(blob)
  }catch(e){reject(e.name==='EncodingError'?Error('浏览器无法解码图片，请换成 PNG 或 JPG'):e)}
  finally{if(src)URL.revokeObjectURL(src)}
 })
}
async function insertPicture(file,n=cur(),replace=false){
 if(!file||!n)return;
 const original=doc,id=n.id;
 try{
  const {data,w,h}=await getPicture(file);
  if(doc!==original||!dict.has(id))return toast('导图已切换，未插入图片');
  let total=0;
  for(const k of imageKeys(doc))total+=images.get(k)?.data.length||0;
  if(total+data.length>95000000)throw Error('单张导图图片已接近 95 MB，请分图整理。');
  const key=imageLookup.get(data)||uid(),width=Math.max(80,Math.round(Math.min(300,260*w/h,w)));
  if(!images.has(key)||imageErrors.has(key))rememberPicture(key,data);
  const pic={key,w,h,width};
  change(()=>{
   n=dict.get(id).n;
   if(n.picture&&!replace){const child=node('',{picture:pic});if(n===doc.root)decorate(child);n.kids.push(child);showParent16(n);sel=[child.id]}
   else {n.picture=pic;sel=[id]}
  });
  toast('图片已插入 · 双击图片可放大或调整宽度')
 }catch(e){toast(e.message||'未能插入图片',3600)}
}
function choosePicture(n=cur()){
 if(!n)return;
 imageTarget={docId:doc.id,id:n.id};const picker=$('pictureInput');picker.value='';picker.click()
}
$('pictureInput').onchange=e=>{
 if(imageTarget?.docId===doc.id&&dict.has(imageTarget.id))insertPicture(e.target.files[0],dict.get(imageTarget.id).n,true)
};
function picturePanel(n=cur()){
 if(!n.picture)return choosePicture(n);
 const p=n.picture,url=picSource(p);
 const actions=[['移除图片',()=>change(()=>{delete n.picture;if(!n.text)n.text='主题'}),'danger'],['替换',()=>choosePicture(n)],['完成',()=>{
   const w=Number($('picWidth').value);
   if(w!==p.width)change(()=>p.width=w)
 },'primary']];
 modal('主题图片',(url?'<img class="previewPic" src="'+url+'" alt="主题图片">':'<p>图片暂时无法读取</p>')+'<label class="picSlider">宽度<input id="picWidth" type="range" min="80" max="900" step="1" value="'+p.width+'"><output id="picOutput">'+p.width+' px</output></label>',actions,()=>{
  $('picWidth').oninput=e=>$('picOutput').textContent=e.target.value+' px'
 })
}
function fixAsset(v,n,assets,assetKeys){
 if(!v.picture)return;
 const {key,w,h,width}=v.picture;
 if(![w,h,width].every(x=>Number.isFinite(x)&&x>0)||typeof key!=='string'||!/^[a-z0-9]{5,48}$/i.test(key)||!assets||typeof assets[key]!=='string')throw Error('文件中的图片信息不完整，未导入');
 if(!assetKeys.has(key)){
  const newKey=imageLookup.get(assets[key])||uid();if(!images.has(newKey)||imageErrors.has(newKey))rememberPicture(newKey,assets[key]);assetKeys.set(key,newKey)
 }
 n.picture={key:assetKeys.get(key),w:clamp(w,1,16000),h:clamp(h,1,16000),width:clamp(Math.round(width),80,900)}
}
function pictureMarkup(g,exp){
 const p=g.n.picture;if(!p)return '';
 const src=picSource(p,exp),x=-g.pw/2,y=-g.h/2+(g.level===0?15:g.level===1?10:6);
 if(!src)return '<text text-anchor="middle" font-size="13" fill="#85859d" y="'+(y+g.ph/2)+'">图片未加载</text>';
 return '<image '+(exp?'':'data-photo="'+g.id+'" ')+'href="'+src+'" x="'+x+'" y="'+y+'" width="'+g.pw+'" height="'+g.ph+'" preserveAspectRatio="xMidYMid meet"/>';
}
function diskData(d=doc){
 const assets={};for(const id of imageKeys(d)){
  const img=images.get(id);if(!img)throw Error('图片尚未完整加载');
  assets[id]=img.data
 }
 const hasFloating=allPages(d).some(p=>p.floating?.length);
 const multi=!!d.sheets?.length||hasFloating;
 const map=multi?{name:d.name,pages:allPages(d).map(pagePart),current:d.pageOrder.indexOf(d.pageId)}:{id:d.id,name:d.name,...pagePart(d),time:d.time};
 return new Blob([JSON.stringify({format:'zhitu',version:hasFloating?3:multi?2:1,map,assets})],{type:'application/json'})
}
async function saveFile(as=false){
 finish();if(busy)return;if(restoringFolder)await initialFolder;if(!imageReady(doc))return toast('有图片尚未加载，请稍后再保存');
 if(!as&&direct14(doc))return queuePair(true);
 if(!as&&!home&&!fileHandle&&window.showDirectoryPicker)return chooseFolder(true);
 if(home&&!as){
  if(!homeOpen||fileJobs.get(doc.id)?.error){
   try{homeOpen=await permitted(home.handle,true)}catch{homeOpen=false}
   if(!homeOpen){fileStatus();return}
  }
  return queuePair(true)
 }
 const id=doc.id,name=fileName('.zhitu'),blob=diskData(),version=bookVersion(doc);
 busy=true;
 try{
  if(as||!window.showSaveFilePicker){dump(blob,name);if(as)toast('已下载文件副本');else{issue13.set(id,'已下载副本，此浏览器无法核对固定目录');fileStatus()}return}
  let handle=as?null:fileHandle;
  if(!handle)handle=await window.showSaveFilePicker({...(homeOpen&&home?{startIn:home.shelf||home.handle}:{}),suggestedName:name,types:[{description:'枝图思维导图',accept:{'application/json':['.zhitu']}}]});
  const out=await handle.createWritable();await out.write(blob);await out.close();
  if(as&&direct14({id})&&doc.id===id&&bookVersion(doc)===version){
   const job=fileJobs.get(id);
   if(!job||job.error){
    if(job?.error)fileJobs.delete(id);
    const source={handle,stamp:await stamp(handle)};
    await ztInstaller.store(singleKey14(id),source);
    singles14.set(id,source);markDirect14({id},false);
    activeBook.filename=handle.name.replace(/\.zhitu$/i,'');railStamp=''
   }
  }
  if(doc.id===id){fileHandle=handle;diskVersion=version;showState()}
  else{const b=findBook(id);if(b){b.fileHandle=handle;b.diskVersion=version}}
  issue13.delete(id);if(doc.id===id)fileStatus()
 }catch(e){
  if(e.name!=='AbortError'){if(!as)issue13.set(id,folderError(e));if(doc.id===id)fileStatus();if(as)toast('另存为未完成 · '+folderError(e))}
 }finally{busy=false}
}
function exportArt(visible=false){
 const keep14={geom,bounds,imageView16};let content,left,right,top,bottom;
 try{imageView16=visible;content=art(true);({left,right,top,bottom}=bounds)}
 finally{({geom,bounds,imageView16}=keep14)}
 const w=Math.ceil(right-left)+100,h=Math.ceil(bottom-top)+100;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/><g transform="translate('+(50-left)+' '+(50-top)+')">'+content+'</g></svg>';
 return {w,h,svg}
}
async function exportImage(png,visible=false){
 const {w,h,svg}=exportArt(visible),blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
 if(!png){dump(blob,fileName('.svg'));return}
 const image=new Image(),url=URL.createObjectURL(blob),name=visible?tidyName(root16().text||title(doc))+' - 分支.png':fileName('.png');
 try{
  image.src=url;await image.decode();
  const c=document.createElement('canvas'),ratio=Math.min(3,15000/w,15000/h,Math.sqrt(40000000/w/h));
  c.width=Math.max(1,Math.ceil(w*ratio));c.height=Math.max(1,Math.ceil(h*ratio));
  c.getContext('2d').drawImage(image,0,0,c.width,c.height);
  const out=await new Promise(r=>c.toBlob(r,'image/png'));if(!out)throw Error();
  dump(out,name)
 }catch{toast('图片生成失败，请改用 SVG 矢量图')}finally{URL.revokeObjectURL(url)}
}
function printMap(){
 finish();if(!imageReady(doc))return toast('图片还没加载完整');$('forPrint').innerHTML=exportArt().svg;window.print()
}
const formatKey13='zhitu.export.format.v13';
const formats13=[
 ['png','PNG','高清图片','当前分页'],
 ['pdf','PDF','适合打印','整份文件'],
 ['svg','SVG','矢量图','当前分页'],
 ['xmind','XMind','思维导图','整份文件'],
 ['native','枝图','可编辑副本','整份文件']
];
function preferred13(){
 try{
  const val=localStorage.getItem(formatKey13);
  return formats13.some(x=>x[0]===val)?val:null
 }catch{return null}
}
function exportsMenu(){
 finish();hidePop();
 const stored=preferred13(),current=stored||'png';
 const list=formats13.map(([key,name,what,scope])=>
  '<label class="format13"><input type="radio" name="format13" value="'+key+'" '+(current===key?'checked':'')+'><strong>'+name+'</strong><span>'+what+'</span>'+(doc.sheets.length?'<small>'+scope+'</small>':'')+'</label>').join('');
 modal('导出导图','<div id="formats13" role="radiogroup" aria-label="导出格式">'+list+'</div>',[['导出',()=>{
  const fmt=dlg.querySelector('input[name=format13]:checked')?.value||'png';
  try{
   if($('remember13').checked)localStorage.setItem(formatKey13,fmt);
   else localStorage.removeItem(formatKey13)
  }catch{toast('无法记住格式，本次仍可导出。')}
  exportAs13(fmt)
 },'primary']],()=>{
  const control=document.createElement('label');control.className='remember13';
  control.innerHTML='<input type="checkbox" id="remember13" '+(stored?'checked':'')+'>记住选择';
  dlg.querySelector('.foot').prepend(control);
  dlg.querySelector('input[name=format13]:checked')?.focus({preventScroll:true});
  dlg.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.tagName==='INPUT'){e.preventDefault();dlg.querySelector('.primary').click()}}
 })
}
async function exportAs13(fmt){
 if(!imageReady(doc))return toast('图片还没加载完整，暂时不能导出');
 try{
  if(fmt==='png'||fmt==='svg')return await exportImage(fmt==='png');
  if(fmt==='pdf')return await downloadPdf();
  if(fmt==='native')return dump(diskData(),fileName('.zhitu'));
  if(fmt==='xmind'){
   dump(toXmind(),fileName('.xmind'));
   if(imageKeys(doc).length||allPages(doc).some(p=>p.frames?.length))toast('XMind 只保留文字、层级和备注。图片、外框与概要请用枝图或 PDF 保存。',4000)
  }
 }catch(e){toast('未能导出 · '+e.message)}
}
const utf8=new TextEncoder(),decode=bytes=>new TextDecoder().decode(bytes);
const crcTable=Array.from({length:256},(_,i)=>{
 for(let t=0;t<8;t++)i=i&1?(i>>>1)^0xedb88320:i>>>1;return i>>>0
});
function crc32(a){let n=-1;for(let b of a)n=(n>>>8)^crcTable[(n^b)&255];return (n^-1)>>>0}
function zipStore(files){
 const data=[],dir=[];let offset=0,size=0;
 for(let [name,str] of Object.entries(files)){
  const nameBytes=utf8.encode(name),bytes=utf8.encode(str),head=new Uint8Array(30+nameBytes.length),v=new DataView(head.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,2048,true);v.setUint16(12,0x5821,true);
  v.setUint32(14,crc32(bytes),true);v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);v.setUint16(26,nameBytes.length,true);
  head.set(nameBytes,30);data.push(head,bytes);
  const rec=new Uint8Array(46+nameBytes.length),dv=new DataView(rec.buffer);
  dv.setUint32(0,0x02014b50,true);dv.setUint16(4,20,true);rec.set(head.subarray(4,30),6);dv.setUint32(42,offset,true);rec.set(nameBytes,46);
  dir.push(rec);offset+=head.length+bytes.length;size+=rec.length
 }
 const end=new Uint8Array(22),ev=new DataView(end.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,dir.length,true);ev.setUint16(10,dir.length,true);ev.setUint32(12,size,true);ev.setUint32(16,offset,true);
 return new Blob([...data,...dir,end],{type:'application/octet-stream'})
}
async function unXmind(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u=i=>v.getUint16(i,true),l=i=>v.getUint32(i,true);
 let end=bytes.length-22;
 while(end>=Math.max(0,bytes.length-65557)&&l(end)!==0x06054b50)end--;
 if(end<0||l(end)!==0x06054b50)throw Error('未找到有效的 XMind 文件目录');
 let offset=l(end+16);const files={};
 for(let k=0;k<u(end+10);k++){
  if(l(offset)!==0x02014b50)break;
  const len=u(offset+28),name=decode(bytes.subarray(offset+46,offset+46+len)).replace(/^\.\//,'');
  if(name==='content.json'||name==='content.xml')files[name]=offset;
  offset+=46+len+u(offset+30)+u(offset+32)
 }
 const file=files['content.json']!==undefined?'content.json':'content.xml',at=files[file];
 if(at===undefined||u(at+8)&1)throw Error('未找到可读取的 XMind 内容，请使用未加密的导图文件');
 const mode=u(at+10),start=l(at+42),from=start+30+u(start+26)+u(start+28),limit=25000000;
 if(l(at+24)>limit)throw Error('主题数据超过 25 MB，请拆分后导入');
 let body=bytes.subarray(from,from+l(at+20));
 if(mode===8){
  if(typeof DecompressionStream==='undefined')throw Error('请用新版 Chrome 或 Edge 打开压缩的 XMind 文件');
  const reader=new Blob([body]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  let chunks=[],size=0;
  while(true){let {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){reader.cancel();throw Error('解压后数据过大')}chunks.push(value)}
  body=new Uint8Array(await new Blob(chunks).arrayBuffer())
 }else if(mode!==0)throw Error('暂不支持该压缩方式');
 if(body.length!==l(at+24)||crc32(body)!==l(at+16))throw Error('导图数据不完整，请检查原文件');
 return {xml:file.endsWith('.xml'),text:decode(body)}
}
function toXmind(){
 const pages=allPages(),sheets=pages.map(p=>xSheet(p)),sheetID=sheets[pages.indexOf(doc)].id;
 return zipStore({'content.json':JSON.stringify(sheets),'metadata.json':JSON.stringify({creator:{name:'ZhiTu',version:'6.0'},activeSheetId:sheetID}),'manifest.json':JSON.stringify({'file-entries':{'content.json':{},'metadata.json':{}}})})
}
function xSheet(page){
 const prev={doc,dict,sel};
 try{
 doc=page;sel=[];index();
 const sheetID=uid();
 const topic=n=>{
  const t={id:n.id,class:'topic',title:n.text};
  if(n.note)t.notes={plain:{content:n.note}};
  if(n.fold&&n.kids.length)t.branch='folded';
  if(n.kids.length){
   let a=[...n.kids];
   if(n===doc.root&&doc.layout==='both')a.sort((a,b)=>sideFor(b)-sideFor(a));
   t.children={attached:a.map(topic)}
  }
  if(n===doc.root){
   t.structureClass=doc.layout==='both'?'org.xmind.ui.map.unbalanced':'org.xmind.ui.logic.'+doc.layout;
   if(doc.layout==='both')t.extensions=[{provider:t.structureClass,content:[{name:'right-number',content:String(n.kids.filter(k=>sideFor(k)>0).length)}]}]
  }
  const l=info(n).l,c=color(n);
  t.style={id:uid(),type:'topic',properties:{'line-color':c,'svg:fill':l===0?c:l===1?mix(c,.84):'none','fo:color':l===0?'#ffffff':'#2e3446','shape-class':l<2||doc.shape==='box'?'org.xmind.topicShape.roundedRect':'org.xmind.topicShape.underline','fo:font-size':l===0?'24pt':l===1?'17pt':'15pt'}};
  return t
 };
 const main=topic(doc.root);
 if(doc.floating?.length){
  main.children??={};
  main.children.detached=doc.floating.map(n=>({...topic(n),position:{x:n.fx,y:n.fy}}))
 }
 const sheet={id:sheetID,class:'sheet',title:pageName(doc),rootTopic:main,relationships:doc.edges.map(e=>({id:e.id,class:'relationship',end1Id:e.a,end2Id:e.b,title:e.text}))};
 return sheet
 }finally{({doc,dict,sel}=prev)}
}
function guardLevel(l,count){if(l>90||count>10000)throw Error('导图层级过深或超过 10000 个主题，请拆分导入')}
const isColor=c=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c);
function joinPages(pages,name,current=0){
 const d=pages[current];
 d.name=name||pageName(pages[0]);d.sheets=pages.filter(p=>p!==d).map(pagePart);d.pageOrder=pages.map(p=>p.pageId);return d
}
function nativeDoc(o){
 if(o?.format!=='zhitu'||![2,3].includes(o.version))return readPage(o);
 const {pages,name,current}=o.map||{};
 if(!Array.isArray(pages)||!pages.length||!Number.isInteger(current)||current<0||current>=pages.length)throw Error('分页信息不完整，未导入');
 const shared=new Map();
 const d=joinPages(pages.map(map=>readPage({format:'zhitu',version:1,map,assets:o.assets},shared)),typeof name==='string'?name:'',current);
 if(pages.length===1)d.name=typeof name==='string'?name:'';
 return d
}
function readPage(o,assetKeys=new Map()){
 if(o?.format!=='zhitu'||o.version!==1||!o.map?.root)throw Error('无法识别这份枝图文件');
 const src=o.map,ids=new Map();let count=0;
 const rec=(v,l=0)=>{
  guardLevel(l,++count);
  if(!v||typeof v.text!=='string'||!Array.isArray(v.kids)||typeof v.id!=='string'||ids.has(v.id))throw Error('文件中存在无效主题');
  const n=node(v.text);ids.set(v.id,n.id);fixAsset(v,n,o.assets,assetKeys);
  if(typeof v.note==='string')n.note=v.note;
  if(marks.includes(v.mark))n.mark=v.mark;
  if(v.done15===true)n.done15=true;
  if(isColor(v.color))n.color=v.color;
  if(v.bold)n.bold=true;if(v.fold&&v.kids.length)n.fold=true;
  if(v.side===-1||v.side===1)n.side=v.side;
  if(Number.isInteger(v.slot)&&v.slot>=0&&v.slot<6)n.slot=v.slot;
  n.kids=v.kids.map(k=>rec(k,l+1));return n
 };
 const d=fresh(rec(src.root));
 initPages(d);
 if(src.floating!=null&&!Array.isArray(src.floating))throw Error('浮动主题列表无效，未导入');
 for(const f of src.floating||[]){
  if(!coordsOk(f?.fx,f?.fy))throw Error('浮动主题坐标无效，未导入');
  const n=rec(f,1);n.fx=f.fx;n.fy=f.fy;d.floating.push(n)
 }
 if(typeof src.pageLabel==='string')d.pageLabel=src.pageLabel.trim().slice(0,80);
 if(typeof src.name==='string')d.name=src.name;
 if(Number.isInteger(src.theme)&&palettes[src.theme])d.theme=src.theme;
 if(['left','right','both'].includes(src.layout))d.layout=src.layout;
 if(['box','plain','line'].includes(src.shape))d.shape=src.shape;if([24,38,52].includes(src.columns))d.columns=src.columns;d.dots=src.dots!==false;
 if(Array.isArray(src.edges))for(let e of src.edges){
  if(ids.has(e.a)&&ids.has(e.b)&&e.a!==e.b)d.edges.push({id:uid(),a:ids.get(e.a),b:ids.get(e.b),text:String(e.text||'')})
 }
 d.frames=cleanFrames10(src.frames,ids);
 return d
}
function xDoc(sheet){
 let count=0;const ids=new Map(),root=sheet.rootTopic,detached=[];
 const rec=(v,l=0)=>{
  guardLevel(l,++count);
  const n=node(String(v.title||'未命名主题'));ids.set(v.id,n.id);
  if(v.notes?.plain?.content)n.note=String(v.notes.plain.content);
  if(v.branch==='folded')n.fold=true;
  n.kids=(v.children?.attached||[]).map(k=>rec(k,l+1));
  for(const k of v.children?.detached||[]){
   const a=rec(k,l+1),pos=k.position;
   if(coordsOk(pos?.x,pos?.y)){a.fx=pos.x;a.fy=pos.y}
   else{a.fx=-310;a.fy=120+detached.length*125}
   a.slot=detached.length%6;detached.push(a)
  }
  return n
 };
 const d=fresh(rec(root));d.floating=detached;if(/\.map\.|map\.unbalanced|map\.clockwise/.test(root.structureClass||''))d.layout='both';
 if(sheet.title&&sheet.title!==root.title)d.name=String(sheet.title);
 let nr=Number(root.extensions?.find(e=>/map.unbalanced/.test(e.provider))?.content?.find(c=>c.name==='right-number')?.content);
 if(/logic\.right$/.test(root.structureClass))d.layout='right';
 if(/logic\.left$/.test(root.structureClass))d.layout='left';
 const hues=(root.children?.attached||[]).map(k=>String(k.style?.properties?.['line-color']||'').toLowerCase());
 if(hues.length&&hues.every(isColor)){
  const theme=palettes.findIndex(a=>hues.every(c=>a.includes(c)));
  if(theme!==-1)d.theme=theme
 }
 d.root.kids.forEach((n,i)=>{
  n.side=i<(Number.isInteger(nr)?nr:Math.ceil(d.root.kids.length/2))?1:-1;
  const idx=palettes[d.theme].indexOf(hues[i])-1;
  n.slot=idx>=0&&d.theme!==4?idx:i%6
 });
 for(let e of sheet.relationships||[])if(ids.has(e.end1Id)&&ids.has(e.end2Id))d.edges.push({id:uid(),a:ids.get(e.end1Id),b:ids.get(e.end2Id),text:String(e.title||'')});
 return d
}
function xmlSheets(s,mm){
 if(/<!DOCTYPE|<!ENTITY/i.test(s))throw Error('请使用不含外部声明的 XML 导图');
 const xml=new DOMParser().parseFromString(s,'application/xml');
 if(xml.querySelector('parsererror'))throw Error('导图 XML 无法解析');
 const children=(el,name)=>[...(el?.children||[])].filter(k=>k.localName===name);
 let count=0;
 const rec=(el,l=0)=>{
  guardLevel(l,++count);
  const groups=mm?[]:children(children(el,'children')[0],'topics'),position=children(el,'position')[0];
  const kids=mm?children(el,'node'):groups.filter(t=>t.getAttribute('type')!=='detached').flatMap(t=>children(t,'topic'));
  const free=groups.filter(t=>t.getAttribute('type')==='detached').flatMap(t=>children(t,'topic'));
  return {id:el.getAttribute(mm?'ID':'id')||uid(),title:mm?el.getAttribute('TEXT')||el.querySelector('body')?.textContent:children(el,'title')[0]?.textContent,branch:el.getAttribute('branch'),position:position?{x:Number(position.getAttribute('x')),y:Number(position.getAttribute('y'))}:undefined,children:{attached:kids.map(k=>rec(k,l+1)),detached:free.map(k=>rec(k,l+1))}}
 };
 const roots=mm?children(xml.documentElement,'node'):children(xml.documentElement,'sheet').map(x=>children(x,'topic')[0]).filter(Boolean);
 return roots.map(el=>({rootTopic:rec(el)}))
}
function openSheets(sheets,book=''){
 const a=sheets.filter(s=>s?.rootTopic);
 if(!a.length)throw Error('这份文件中没有可导入的主题');
 const pages=a.map(s=>{
  const d=initPages(xDoc(s));
  if(d.name)d.pageLabel=d.name.slice(0,80);
  return d
 });
 const d=pages.length===1?pages[0]:joinPages(pages,book);
 if(switchDoc(d)){if(!readingMany)toast('已导入 '+a.length+' 页，图片与部分格式不会保留',3500);return true}
}
async function loadFile(file,batch=false){
 if(!file)return;
 finish();hidePop();
 if(file.size>120000000){if(batch)throw Error('文件超过 120 MB');return toast('文件超过 120 MB，请拆分后导入')}
 try{
  const ext=file.name.split('.').pop().toLowerCase();
  if(ext==='html')return askPackage12();
  if(ext==='xmind'){
   const {xml,text}=await unXmind(new Uint8Array(await file.arrayBuffer()));
   return openSheets(xml?xmlSheets(text,false):JSON.parse(text),file.name.replace(/\.xmind$/i,''))
  }
  const s=await file.text();
  if(ext==='mm'){return openSheets(xmlSheets(s,true))}
  let d;
  if(['md','markdown','txt'].includes(ext)){
   const a=parseOutline(s);if(!a.length)throw Error('文件中没有文字');
   d=fresh(a.length===1?a[0]:node(file.name.replace(/\.[^.]+$/,''),{kids:a}));
   d.root.kids.forEach((n,i)=>{n.side=i<Math.ceil(d.root.kids.length/2)?1:-1;n.slot=i%6})
  }else if(['zhitu','json'].includes(ext)){
   const o=JSON.parse(s);if(Array.isArray(o)){return openSheets(o)}d=nativeDoc(o)
  }else throw Error('请选择 .zhitu、.xmind、.mm、.md 或 .txt 文件');
  if(switchDoc(d)){if(!batch)toast('已打开为新的本机草稿');return true}
 }catch(e){if(batch)throw e;toast(e instanceof SyntaxError?'文件格式有误，未更改当前导图':'无法导入 · '+e.message,4600)}
}
let spacePan=false;
const typeTarget=e=>e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||dlg.open;
window.addEventListener('copy',e=>{if(!typeTarget(e)&&sel.length)copyNodes(false,e)});
window.addEventListener('cut',e=>{if(!typeTarget(e)&&sel.length)copyNodes(true,e)});
window.addEventListener('paste',e=>{
 const image=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));
 if(image&&!editing?.tipId&&!dlg.open&&(editing||!typeTarget(e))){e.preventDefault();const id=editing?.id||cur().id;finish();insertPicture(image,dict.get(id)?.n);return}
 if(typeTarget(e))return;const s=e.clipboardData.getData('text/plain');if(s){e.preventDefault();pasteText(s)}});
window.addEventListener('keydown',e=>{
 prevTap={};
 if(typeTarget(e)||e.isComposing||e.keyCode===229||removing9||sideBusy10)return;
 if(e.target?.tagName==='BUTTON'&&['Enter',' ','Tab'].includes(e.key))return;
 const cmd=e.metaKey||e.ctrlKey,k=e.key.toLowerCase(),s=e.shiftKey;
 if(box11&&k==='enter'&&!drag){e.preventDefault();boxAction13();return}
 if(box11&&k!=='escape'&&!['control','shift','alt','meta',' '].includes(k)&&!drag)setBox11(false);
 if(k==='escape'){
  if(drag?.secondary){
   const pid=drag.pid;points.delete(pid);release();if(stage.hasPointerCapture?.(pid))stage.releasePointerCapture(pid);return
  }
  if(!pop.hidden)hidePop();else if(relation)cancelRel();else if(drag){if(drag.kind==='box'||drag.kind==='list17')pick(drag.original);release()}else if(box11)setBox11(false);else if(handMode)toolMode(false);else if(multi10)clearPick12();else if(sel.length)pick([]);else if(!side10.hidden)showSide10(false);
  return
 }
 if(!pop.hidden)return;
 if(drag)return;
 let action;
 if(cmd){
  if(outline&&k===']')action=indent;
  else if(outline&&k==='[')action=outdent;
  else action=({enter:insertParent,'/':()=>toggle(cur()),s:()=>saveFile(s),o:toggleSide10,p:printMap,z:()=>step(!s),y:()=>step(false),d:duplicate,'0':()=>fit(),'1':center14,'+':()=>zoomAt(camera.z*1.16),'=':()=>zoomAt(camera.z*1.16),'-':()=>zoomAt(camera.z/1.16),a:()=>pick(visibleIDs15()),b:s?frameAction10:()=>{const v=!cur().bold;applyNodes(n=>n.bold=v)}})[k]
 }else if(e.altKey){
  if(k==='arrowleft'||k==='arrowright')action=()=>cycleBook(k==='arrowleft'?-1:1);
  else if(k==='pageup'||k==='pagedown')action=()=>pageAt(k==='pageup'?-1:1);
  else if(k==='arrowup'||k==='arrowdown')action=()=>siblingMove(k==='arrowup'?-1:1)
 }else if(k.startsWith('arrow'))action=()=>go(e.key.slice(5),s);
 else if(k===' '){if(e.repeat){e.preventDefault();return}spacePan=true;modeUI();e.preventDefault();return}
 else if(k==='tab')action=s?outdent:()=>add(true);
 else if(k==='insert')action=()=>add(true);
 else if(k==='enter')action=()=>add(false,s);
 else if(k==='f2')action=()=>edit();
 else if((k==='f10'&&s)||k==='contextmenu')action=moreActions;
 else if(k==='f4'&&s)action=()=>notes();
 else if(k==='backspace'||k==='delete')action=()=>{if(!e.repeat)remove()};
 else if(k==='/')action=()=>toggle(cur());
 else if(k==='?')action=help;
 else if(e.key.length===1&&sel.length&&!e.repeat)action=()=>edit(cur(),e.key);
 if(action){e.preventDefault();action()}
});
window.addEventListener('keyup',e=>{
 if(e.key===' '&&spacePan){
  spacePan=false;modeUI();if(!spaceMoved&&!typeTarget(e)&&!drag&&sel.length)edit();spaceMoved=false
 }
});
let spaceMoved=false;
window.addEventListener('pointerdown',e=>{
 lastPanEnd=null;
 if(!stage.contains(e.target)||e.target===editor)prevTap={};
 if(spacePan)spaceMoved=true;
 if(!pop.hidden&&!pop.contains(e.target)&&!anchor?.contains?.(e.target))hidePop();
 if(editing&&e.target!==editing.box&&!stage.contains(e.target))finish()
},true);
window.addEventListener('blur',()=>{prevTap={};spacePan=spaceMoved=false;modeUI();points.clear();pinch=null;release()});
window.addEventListener('resize',()=>{hidePop();if(!outline){if(fitMode)fit();else if(!recallView12())reveal()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(editing)finish();saveReading17();stashView12();drain()}});
window.addEventListener('pagehide',()=>{if(editing)finish();drain()});
window.addEventListener('beforeunload',e=>{if(editing)finish();if(opened.some(bookUnsafe)||removing9||readingMany||busy||inFlight||[...fileJobs.values()].some(j=>!j.error)){drain();e.preventDefault();e.returnValue=''}});
window.addEventListener('afterprint',()=>$('forPrint').innerHTML='');
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器无法进入全屏，请使用浏览器的全屏命令')}
}
// A loose .zhitu opened with a file-system handle keeps its own destination.
// Imported formats and files without handles remain independent drafts.
const singles14=new Map(),singleKey14=id=>pref+'source14.'+id;
function direct14(d){
 if(!d)return false;
 if(singles14.has(d.id))return true;
 try{return !!localStorage.getItem(singleKey14(d.id))}catch{return false}
}
function markDirect14(d,pending){
 try{localStorage.setItem(singleKey14(d.id),pending?'pending':'saved')}catch{}
}
async function handle14(d){
 if(singles14.has(d.id))return singles14.get(d.id);
 const s=await ztInstaller.store(singleKey14(d.id));
 if(!s?.handle)throw Error('未找到原文件，请重新打开或另存为');
 singles14.set(d.id,s);return s
}
async function checkSingle14(d){
 if(!direct14(d)||fileJobs.has(d.id))return;
 try{
  const s=await handle14(d);
  if(!await permitted(s.handle))throw Error('点击保存授权写入原文件');
  if(await stamp(s.handle)!==s.stamp)throw Error('原文件已变化，请先核对，或另存为');
  if(fileJobs.has(d.id))return;
  if(localStorage.getItem(singleKey14(d.id))==='pending')throw Error('上次写入未完成，请点击保存重试');
  issue13.delete(d.id)
 }catch(e){if(!fileJobs.has(d.id))issue13.set(d.id,folderError(e))}
 if(doc===d)fileStatus()
}
async function writeSingle14(job){
 const {d,manual}=job,s=await handle14(d);
 if(!await permitted(s.handle,manual))throw Error('点击保存授权写入原文件');
 if(!imageReady(d))throw Error('图片未完整加载，已保留原文件');
 const blob=diskData(d),check=async()=>{
  if(await stamp(s.handle)!==s.stamp)throw Error('原文件已在别处修改，请另存为以保留当前修改')
 };
 await check();
 if(fileJobs.get(d.id)!==job)return;
 const out=await s.handle.createWritable({mode:'exclusive'});
 try{
  await out.write(blob);await check();
  if(fileJobs.get(d.id)!==job){await out.abort();return}
  await out.close()
 }catch(e){try{await out.abort()}catch{}throw e}
 const file=await s.handle.getFile();
 if(file.size!==blob.size)throw Error('原文件写入未完成');
 s.stamp=fileStamp9(file);
 await ztInstaller.store(singleKey14(d.id),s);
 if(fileJobs.get(d.id)===job){
  markDirect14(d,false);issue13.delete(d.id);
  if(doc.id===d.id)diskVersion=bookVersion(d);
  else if(findBook(d.id))findBook(d.id).diskVersion=bookVersion(d)
 }
 return true
}
async function originalRecord14(f,path,base){
 if(!f||home!==f)throw Error('未连接原文件夹');
 if(!await permitted(f.handle,true))throw Error('请先授权原文件夹');
 homeOpen=true;
 const dir=await directoryAt(f,path),handle=await dir.getFileHandle(base+'.zhitu');
 const file=await handle.getFile(),pdf=await existing(dir,base+'.pdf');
 return {f:handle,dir,base,path:path.slice(),pdf,nested:useShelf(f)&&path[0]===shelfName,size:file.size,time:file.lastModified}
}
async function openNative14(handle){
 finish();hidePop();
 const f=home;
 if(f&&typeof f.handle.resolve==='function'){
  const pieces=await f.handle.resolve(handle).catch(()=>null);
  if(pieces?.length&&pieces.at(-1).endsWith('.zhitu')&&await permitted(f.handle)){
   const path=pieces.slice(0,-1),base=pieces.at(-1).slice(0,-6);
   const record=await originalRecord14(f,path,base);
   if(!await record.f.isSameEntry(handle))throw Error('文件位置发生变化，请重试');
   const prior=bookForRecord(record,f);
   if(prior&&fileJobs.has(prior.d.id))return activateBook(prior);
   await readRecord(record,f,()=>home===f);setLocation(f,path);
   if(!side10.hidden)await folderView(path);
   return true
  }
 }
 for(const b of opened){
  if(!direct14(b.d))continue;
  const s=await handle14(b.d).catch(()=>null);
  if(s&&await s.handle.isSameEntry(handle).catch(()=>false)&&
    (fileJobs.has(b.d.id)||await stamp(handle)===s.stamp))return activateBook(b)
 }
 const file=await handle.getFile();
 if(file.size>120000000)throw Error('文件超过 120 MB');
 const d=nativeDoc(JSON.parse(await file.text())),s={handle,stamp:fileStamp9(file)};
 const auth=await permitted(handle,true);
 const prior=await matchSource17(handle,file);
 if(prior){
  if(findBook(prior.id))return activateBook(findBook(prior.id));
  d.id=prior.id;preservePageKeys17(d,prior.raw)
 }
 if(await stamp(handle)!==s.stamp)throw Error('读取时原文件发生了变化，请重新打开');
 await ztInstaller.store(singleKey14(d.id),s);
 singles14.set(d.id,s);markDirect14(d,false);
 if(!auth)issue13.set(d.id,'点击保存授权写入原文件');
 switchDoc(d,false,prior?.raw||null);activeBook.filename=file.name.slice(0,-6);diskVersion=bookVersion(d);railStamp='';fileStatus();return true
}
async function browseFile(){return fallbackOpen14()

}
function systemWindow14(h){
 if(!window.showOpenFilePicker)return;
 window.showOpenFilePicker({startIn:h,multiple:false}).then(async files=>{
  const file=files[0];if(!file)return;
  if(/\.zhitu$/i.test(file.name))await openNative14(file);
  else await loadMany([await file.getFile()])
 }).catch(e=>{if(e.name!=='AbortError')toast(folderError(e))})
}
async function source14(r=null){try{const b=r||getBinding(doc);if(!b?.base)return deskFolder();await bridge('show',[...(b.path||[]),b.base+'.zhitu'])}catch(e){deskError(e)}

}
$('save').oncontextmenu=e=>{e.preventDefault();source14()};


function fallbackOpen14(){$('load').value='';$('load').click()}
function openDialog(){
 return folderView(sideFolder10===home&&mode10?mode10:undefined)
}
async function loadMany(files){
 if(!files?.length)return;
 if(readingMany)return toast('正在打开文件，请稍候');
 if(files.length===1&&/\.html$/i.test(files[0].name))return askPackage12(files[0]);
 finish();hidePop();readingMany=true;
 const failed=[];let count=0,again=0,imported=false;
 try{
  for(const f of files){
   try{
    if(f.size>120000000)throw Error('文件超过 120 MB，请拆分后导入');
    if(/\.html$/i.test(f.name))throw Error('请单独选择更新包');
    const stamp=[f.name,f.size,f.lastModified].join('|');
    let identity=null;
    if(globalThis.crypto?.subtle&&opened.some(b=>b.importStamp===stamp)){
     identity=await ztInstaller.readDigest(await f.arrayBuffer());
     const old=opened.find(b=>b.importStamp===stamp&&b.importHash===identity);
     if(old){activateBook(old);again++;continue}
    }
    if(!identity&&globalThis.crypto?.subtle)identity=await ztInstaller.readDigest(await f.arrayBuffer());
    const ok=await loadFile(f,true);
    if(ok){
     if(home&&imageReady(doc))queuePair();count++;activeBook.importStamp=stamp;activeBook.importHash=identity;
     activeBook.filename=f.name.replace(/\.[^.]+$/,'');
     if(/\.(mm|xmind)$/i.test(f.name))imported=true
    }
   }catch(e){failed.push(f.name+' · '+(e instanceof SyntaxError?'格式有误':e.message))}
  }
 }finally{readingMany=false;paintBooks()}
 const summary=[count?'已打开 '+count+' 份导图':'',again?'已切换到已有标签':'',failed.length?failed.length+' 份未打开 · '+failed[0]:'',imported?'导入的图片和部分格式可能不保留':''].filter(Boolean).join('，');
 if(summary)toast(summary,failed.length?6200:3200)
}
$('load').onchange=e=>{const files=[...e.target.files];e.target.value='';return loadMany(files)};
window.addEventListener('dragover',e=>{if(!dlg.open&&e.dataTransfer.types.includes('Files')){e.preventDefault();$('drop').hidden=false}});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('drop').hidden=true});
window.addEventListener('drop',e=>{e.preventDefault();$('drop').hidden=true;if(dlg.open)return;
 const file=e.dataTransfer.files[0];if(!file)return;

 if(file.type.startsWith('image/')){
  const el=e.target.closest('[data-node],[data-row]'),id=el?.dataset.node||el?.dataset.row||cur().id;finish();insertPicture(file,dict.get(id)?.n)
 }else loadMany([...e.dataTransfer.files])});
const acts={
 summary12:summaryAction12,directory:toggleSide10,upgrade:showUpgrade,select11:boxAction13,layout:()=>layoutMenu($('layout')),
 open:()=>{sideDone10();browseFile()},save:()=>saveFile(),export:exportsMenu,arrow:actionRel,note:()=>notes(),flag:markMenu,cancelRel
};
Object.entries(acts).forEach(([id,fn])=>$(id).onclick=e=>{
 if(box11&&id!=='select11')setBox11(false);
 if(id!=='arrow'&&!['prev','next','closeFind','plus','minus','fit','percent','full'].includes(id))cancelRel();
 if(!['prev','next'].includes(id))e.currentTarget.blur();fn()
});
$('directory').title+=' · '+mod+'O';
let updating=false;
async function bridge(op,payload){
 const r=await window.zhituWeb.call(op,payload);
 if(r.ok)return r.value;
 const e=new Error(r.error);e.name=r.code==='ENOENT'?'NotFoundError':String(r.code||'Error');throw e
}
class ZHandle{
 constructor(kind,parts=[]){this.kind=kind;this.parts=parts;this.name=parts.at(-1)||'枝图文件'}
 async isSameEntry(h){return this.kind===h?.kind&&JSON.stringify(this.parts)===JSON.stringify(h?.parts)}
 async queryPermission(){return 'granted'}
 async requestPermission(){return 'granted'}
 async resolve(h){if(!Array.isArray(h?.parts)||!this.parts.every((p,i)=>p===h.parts[i]))return null;return h.parts.slice(this.parts.length)}
 async * values(){for(const r of await bridge('disk',{op:'list',parts:this.parts}))yield new ZHandle(r.kind,[...this.parts,r.name])}
 async child(name,kind,options){
  const parts=[...this.parts,name];await bridge('disk',{op:kind,parts,create:!!options?.create});return new ZHandle(kind,parts)
 }
 getDirectoryHandle(name,options){return this.child(name,'directory',options)}
 getFileHandle(name,options){return this.child(name,'file',options)}
 removeEntry(name){return bridge('disk',{op:'remove',parts:[...this.parts,name]})}
 async getFile(){const r=await bridge('disk',{op:'read',parts:this.parts});return new File([r.bytes],this.name,{type:/\.pdf$/i.test(this.name)?'application/pdf':'application/json',lastModified:r.time})}
 async createWritable(){
  const first=await this.getFile(),stamp=first.lastModified+'-'+first.size;
  let bytes;
  return {write:async b=>{bytes=new Uint8Array(await b.arrayBuffer())},abort:async()=>{bytes=null},close:async()=>{if(!bytes)throw Error('未完成写入');await bridge('disk',{op:'write',parts:this.parts,stamp,bytes});bytes=null}}
 }
}
function desktopFolder(){return {id:'web-library-v1',handle:new ZHandle('directory'),library:true}}
function deskError(e){toast(e.message||'操作未完成',4800)}
let signInTimer,signInPending=false;
function loginProgress(text){
 signInPending=true;
 const b=$('macSync');
 b.disabled=true;b.setAttribute('aria-busy','true');b.title=text;
 $('macSyncText').textContent=text;
 if(dlg.open&&$('ghConfirm')){
  $('ghConfirm').disabled=true;$('ghConfirm').textContent=text;
  $('ghCancel').disabled=true;
  $('ghNotice').textContent='正在为此浏览器保存授权，请稍候。'
 }
 clearTimeout(signInTimer);
 signInTimer=setTimeout(()=>{
  if(!signInPending)return;
  const msg='连接较慢，仍在处理。请先不要关闭页面。';
  if(dlg.open&&$('ghNotice'))$('ghNotice').textContent=msg;else toast(msg,6500)
 },9500)
}
function finishProgress(){
 clearTimeout(signInTimer);signInPending=false;
 $('macSync').disabled=false;$('macSync').removeAttribute('aria-busy');
 if(dlg.open&&$('ghConfirm'))dlg.close()
}
function confirmGithub(slug){
 return new Promise(resolve=>{
  let decided=false;
  const settle=ok=>{
   if(decided)return;decided=true;
   dlg.removeEventListener('close',closed);
   if(!ok&&dlg.open)dlg.close();
   resolve(ok)
  };
  const closed=()=>{if(!dlg.open)settle(false)};
  modal('确认同步到私库','<div id="ghAccount"><span>GitHub 账号已验证</span><b>'+esc(slug)+'</b></div>'+
    '<p>将在此浏览器保持登录，自动同步导图、图片、PDF 和删除操作。</p>'+
    '<p class="finePrint" role="status" id="ghNotice">仅在自己的设备上确认。仓库内的文件未额外加密，有读取权限的人可以查看。</p>'+
    '<div class="foot"><button type="button" id="ghCancel">取消</button><button type="button" class="primary" id="ghConfirm">确认并同步</button></div>',null,()=>{
      $('ghCancel').onclick=()=>settle(false);
      $('ghConfirm').onclick=()=>{if(!decided){$('ghConfirm').disabled=true;settle(true)}};
      dlg.addEventListener('close',closed)
    })
 })
}
function githubPanel(){
 const dest=macState.destination;
 modal('GitHub 登录','<p class="ghIntro">在不同设备上打开同一份导图。</p><p>'+(dest?'已绑定 <b>'+esc(dest)+'</b>，请使用原账号登录。':'首次授权时，在 GitHub 选择 <b>Only select repositories</b>，只勾选你用来保存导图的一个个人私库。')+'</p>'+
 '<button type="button" id="startGithub" class="primary"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21v-3c0-1 .15-1.7.65-2.1C5 15.5 3.5 13.3 3.5 10c0-1.45.55-2.75 1.6-3.7C4.7 5 4.8 4 5.2 2.8c1.6.1 2.65.7 3.85 1.45a12 12 0 0 1 5.9 0c1.2-.75 2.25-1.35 3.85-1.45.4 1.2.5 2.2.1 3.5 1.05.95 1.6 2.25 1.6 3.7 0 3.3-1.5 5.5-6.15 5.9.5.4.65 1.1.65 2.1v3M9 19c-4 1-4-2-5-2"/></svg>使用 GitHub 登录</button>'+
 '<p class="finePrint">导图、图片、同名 PDF 和删除操作会同步。授权前保存在当前浏览器，清除网站数据前请备份。</p>'+
 '<div class="macTitle"><button id="showDisk">导出当前导图</button><button id="newGHRepo">新建私库 ↗</button><button id="manualGithub">其他连接方式</button></div>',null,()=>{
  $('startGithub').onclick=()=>{dlg.close();loginGithub()};
  $('newGHRepo').onclick=()=>bridge('newRepo').catch(deskError);
  $('manualGithub').onclick=()=>desktopCloud(true,true);
  $('showDisk').onclick=()=>{dlg.close();deskFolder()}
 })
}
async function loginGithub(mode='login'){
 finish();hidePop();drain();await chain;
 if(busy||readingMany||removing9||fileJobs.size||opened.some(bookUnsafe))return toast('还有文件正在处理，请保存后再登录。');
 try{await bridge('github',mode)}catch(e){githubProblem(e)}
}
function githubProblem(e){
 const install=e.name==='install',configure=['private','selection','metadata'].includes(e.name),init=e.name==='setup';
 const extra=install?'<p>在授权页选择 Only select repositories，只勾选存放导图的一个私库。</p>':'';
 const option=init?['作者启用',()=>loginGithub('setup'),'primary']:install?['选择资料库',()=>loginGithub('install'),'primary']:configure?['管理授权 ↗',()=>bridge('permissions'),'primary']:['重新登录',()=>loginGithub(),'primary'];
 modal('GitHub 登录','<p>'+esc(e.message)+'</p>'+extra+'<p class="finePrint">本机文件会保留。你可以先继续编辑。</p>',[['关闭'],['其他方式',()=>desktopCloud(true,true)],option])
}
function deskFolder(){saveFile(true)}
function desktopCloud(renew=false,manual=false){
 finish();hidePop();
 const on=macState.connected&&!renew,locked=macState.locked&&!renew&&!manual;
 if(!manual&&!on&&!locked)return githubPanel();
 const intro='<div class="macTitle"><b>此浏览器自动保存</b><button id="showDisk">导出当前导图</button></div>'+
 '<p class="finePrint">清除网站数据会清除本机副本。换设备前请先同步或导出。</p>';
 const current='<div class="syncBox"><p class="macDest">'+(macState.github?'<small>GitHub 已登录</small><br>':'')+esc(macState.destination||'')+'<br><small>zhitu-sync-v1</small></p><p id="macInfo">'+esc(macState.status)+'</p></div>'+(macState.temporary?'<p>浏览器未能记住授权。本次仍可同步，关闭页面后需重新登录。</p>':'');
 const pw='<div class="repoLabel"><label for="webPassword">'+(locked?'本机解锁密码':'记住授权（可选）')+'</label></div>'+
 '<input id="webPassword" type="password" class="field" autocomplete="off" placeholder="'+(locked?'输入本机解锁密码':'留空只连接本次，或设置至少 8 位密码')+'">';
 const setup='<div class="repoLabel"><label for="macTarget">自己的 GitHub 私库</label><button id="repoOpen">新建私库 ↗</button></div>'+
 '<input class="field" id="macTarget" maxlength="140" placeholder="仓库名，例如 zhitu-data" autocomplete="off" spellcheck="false">'+
 '<div class="repoLabel"><label for="macSecret">细粒度令牌</label><button id="gitOpen">创建令牌 ↗</button></div>'+
 '<input id="macSecret" type="password" class="field" autocomplete="off" spellcheck="false" placeholder="只授权给这一个私库">'+
 '<p class="finePrint">新建仓库请选 Private 并添加 README。令牌只勾选该仓库，Contents 选 Read and write。</p>'+pw+
 '<p class="finePrint">设置密码后，令牌加密保存在此浏览器。以后打开网页可用密码解锁。密码仅用于令牌。</p>';
 const details='<p>同步此浏览器内的导图、图片、同名 PDF 和删除操作。断开后保留两端文件。</p>';
 modal('保存与私库同步',intro+(on?current+details:locked?current+pw+details:setup),on?
 [['断开同步',disconnectDesk],['重新登录',()=>loginGithub()],['立即同步',syncDesk,'primary']]:locked?
 [['移除授权',disconnectDesk],['GitHub 登录',()=>loginGithub()],['解锁同步',()=>linkDesk(true),'primary']]:
 [['取消'],['核对私库',()=>linkDesk(false),'primary']],()=>{
  $('showDisk').onclick=()=>{dlg.close();deskFolder()};
  const inputs=Array.from(dlg.querySelectorAll('input[type=password]'));
  dlg.addEventListener('close',()=>{for(const input of inputs)input.value=''},{once:true});
  if(locked)$('webPassword').focus();
  else if(!on){
   $('macTarget').value=macState.destination||'';
   $('repoOpen').onclick=()=>bridge('newRepo').catch(deskError);
   $('gitOpen').onclick=()=>bridge('tokenPage').catch(deskError);
   $('macTarget').focus()
  }
 })
}
async function linkDesk(unlock){
 const token=$('macSecret')?.value.trim()||'',target=$('macTarget')?.value.trim()||'',password=$('webPassword').value;
 for(const i of dlg.querySelectorAll('input[type=password]'))i.value='';
 try{
  if(!unlock&&(!target||!token))throw Error('请填写私库名和细粒度令牌');
  if(unlock&&!password)throw Error('请输入本机解锁密码');
  toast('正在核对私库…');const next=await bridge('link',{token,target,password,unlock});if(!next)return;
  macState=next;deskPaint();toast('已连接，正在同步')
 }catch(e){
  modal('暂时无法连接','<p>'+esc(e.message)+'</p><p>本机导图仍可使用。</p>',[['关闭'],['重新连接',()=>{desktopCloud(!unlock,!unlock);if($('macTarget'))$('macTarget').value=target},'primary']])
 }
}
function aboutAuthor(){
 finish();hidePop();
 modal('关于作者','<div class="authorCard"><div class="authorMark" aria-hidden="true">HJ</div><div class="authorBio"><div class="authorName"><b>Haley Jen</b>'+
  '<button id="moreAuthor" type="button" aria-label="更多" title="更多" aria-expanded="false" aria-controls="authorActions">⋯</button></div>'+
  '<p>我做了枝图，平时用它整理思路。<br>如果你也用得顺手，我会很高兴。</p></div></div><div id="authorActions" hidden></div>',null,()=>{
   const more=$('moreAuthor'),actions=$('authorActions');
   more.onclick=()=>{
    const reveal=actions.hidden;
    actions.hidden=!reveal;more.setAttribute('aria-expanded',String(reveal));
    actions.replaceChildren();
    if(!reveal)return;
    const button=document.createElement('button');
    button.id='tipAuthor';button.type='button';
    button.innerHTML=icon('heart','sm')+'自愿打赏<span>前往 B 站 ↗</span>';
    button.onclick=()=>bridge('author').catch(deskError);
    actions.append(button)
   }
 })
}
function disconnectDesk(){modal('断开私库同步','<p>移除本机授权，已保存的导图和私库历史均会保留。</p>',[['取消'],['断开',async()=>{try{macState=await bridge('disconnect');deskPaint()}catch(e){deskError(e)}},'primary']])}
async function syncDesk(){try{finish();drain();await chain;await bridge('sync');toast(macState.status)}catch(e){deskError(e)}}
function deskPaint(){
 if(signInPending)return;
 const github=macState.github&&macState.connected;
 const label=github?(macState.temporary?'本次已登录':'已登录')+' · '+(macState.problem?'同步待重试':macState.status.startsWith('私库已同步')?'已同步':macState.status.includes('等待 PDF')?'等待保存':'同步中…'):(macState.connected||macState.locked||macState.problem?macState.status:'GitHub 登录');
 $('macSyncText').textContent=label;
 $('macSync').setAttribute('aria-label',label);
 $('macSync').classList.toggle('connected',!!macState.connected);
 $('macSync').classList.toggle('issue',!!macState.problem);
 $('macSync').title=(github?macState.destination+' · ':'')+macState.status+' · 保存与私库同步';
 if($('macInfo'))$('macInfo').textContent=macState.status;
 $('upgrade').classList.toggle('newVersion',!!macState.update);
 $('upgrade').querySelector('span').textContent='网页版';
 $('upgrade').querySelector('small').textContent=macState.version;
}
function showUpgrade(){
 finish();hidePop();
 modal('枝图网页版','<p>当前版本 '+esc(macState.version)+'。更新后打开原网址即可使用。</p><p>刷新会保留浏览器里的导图。使用 GitHub 登录后，刷新可自动恢复连接。</p>',[['关闭'],['刷新页面',async()=>{
  try{drain();await chain;if(busy||readingMany||removing9||fileJobs.size||opened.some(bookUnsafe))return toast('还有文件正在处理，请保存后再刷新。');location.reload()}catch(e){deskError(e)}
 },'primary']])
}
function askPackage12(){showUpgrade()}
let macState={version:'1.2.1',status:'本机保存 · 连接私库'};
function bindMac(){
 $('macSyncText').setAttribute('role','status');
 $('macSync').onclick=()=>desktopCloud();
 window.zhituWeb.listen(ev=>{
  if(ev.type==='confirmGithub')return confirmGithub(ev.slug);
  if(ev.type==='progress')return loginProgress(ev.label);
  if(ev.type==='cancelled'){finishProgress();deskPaint();toast('已取消连接，导图仍保存在本机。');return}
  if(ev.type==='signedIn'){
   finishProgress();
   toast(ev.temporary?'GitHub 本次登录成功。此浏览器无法记住授权，下次需重新登录。':'GitHub 登录成功，正在同步私库。',ev.temporary?8000:3800);
   return
  }
  if(ev.type==='state'){
   const previous=macState;macState=ev.value;deskPaint();
   if(macState.github&&macState.connected){
    if(dlg.open&&$('startGithub'))dlg.close();
    if(macState.problem&&!previous.problem)toast('GitHub 已连接，同步未完成。'+macState.status,6500)
   }
  }
  if(ev.type==='push'){cache10.clear();updateList10(true);scheduleCheck13();if(ev.note)toast(ev.note,6400)}
 });
 bridge('state').then(async v=>{macState=v;deskPaint();try{const next=await bridge('resume');if(next){macState=next;deskPaint()}}catch(e){finishProgress();deskPaint();githubProblem(e)}}).catch(e=>{finishProgress();deskPaint();githubProblem(e)});
}
let initialFolder;
function connectHome(){initialFolder=setupFolder()}
try{restoreList=JSON.parse(sessionStorage.getItem(sessionKey))}catch{}
launch();restoreBooks();connectHome();
$('select11').setAttribute('aria-pressed','false');
restoreSide12();
document.addEventListener('pointerdown',e=>{if(box11&&!stage.contains(e.target)&&!$('select11').contains(e.target))setBox11(false)},true);


bindMac();
/* tests-before-end */
})();
