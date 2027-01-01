'use strict';
const {app, BrowserWindow,Menu,ipcMain,dialog,shell,safeStorage,Notification,session}=require('electron');
const {PairVault}=require('./pairs.cjs');
const {atomic,hash,fail}=require('./vault.cjs');
const {remote,reconcile,loadIndex}=require('./sync.cjs');
const {api,verify,verifyConnection,guardExisting,scoped,credentials,parseTarget}=require('./accounts.cjs');
const code='haleyjen/haleyjen.github.io';
const authorURL='https://space.bilibili.com/3546900949108817';
const testLinks=[];
const openFixed=url=>smoke?testLinks.push(url):shell.openExternal(url);
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const smoke=process.argv.includes('--zhitu-self-test');
app.setName('枝图');
const base=smoke?fs.mkdtempSync(path.join(app.getPath('temp'),'zhitu-ci-')):path.join(app.getPath('appData'),'com.haleyjen.zhitu');
fs.mkdirSync(base,{recursive:true,mode:0o700});app.setPath('userData',base);
const page=path.join(__dirname,'editor.html'),secret=path.join(base,'github.key');
let identity=null,legacy='',linkBusy=false;
let win,vault,token='',epoch=0,running=null,delay,queued=false,closing=false,staged=null,downloading=false;
const state={version:app.getVersion(),destination:'',legacy:false,status:'仅本机 · 连接私库',problem:false,connected:false,update:''};
function emit(type,more={}){if(win&&!win.isDestroyed())win.webContents.send('zhitu:push',{type,...more})}
function status(s,problem=false){Object.assign(state,{status:s,problem,connected:!!token,destination:identity?.slug||'',legacy:!!legacy});emit('state',{value:state})}
function pending(){
 if(!token)return;
 clearTimeout(delay);if(running)queued=true;
 status('已存本机 · 等待同步');delay=setTimeout(()=>{delay=null;sync().catch(()=>{})},9000)
}
async function sync(){
 if(!token)fail('请先连接 GitHub 私库');
 if(running){queued=true;return running}
 clearTimeout(delay);delay=null;const key=token,g=epoch,bound=identity;
 const call=(...a)=>{if(g!==epoch)fail('已断开');return api(key,...a)};
 running=(async()=>{
  try{
   status('正在同步…');const target=await verify(call,bound.slug,bound);guardExisting(base,target);const id=target.id;
   const {index,save}=loadIndex(base,id);
   const stats=await reconcile(vault,index,save,remote(scoped(call,target),target.slug),()=>g!==epoch);
   if(g!==epoch)return;
   if(stats.received||stats.conflicts)emit('push',{note:stats.conflicts?'两端都改过，已保留本机冲突副本。请从目录打开最新导图。':'已收到其他设备的导图，请从左栏打开最新文件。'});
   if(stats.retry)queued=true;
   if(stats.waiting)status('等待 PDF 完成 · 已存本机',true);else status('私库已同步 · '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}))
  }catch(e){if(epoch===g){status(e.message||'连接中断 · 已存本机',true);throw e}}
  finally{running=null;if(queued&&token){queued=false;pending()}}
 })();
 return running
}
async function connect(input){
 if(linkBusy||running)fail('正在检查私库，请稍后再试');
 const value=credentials(input?.token||legacy);
 const g=epoch;
 linkBusy=true;
 try{
  const info=await verifyConnection((...a)=>api(value,...a),input?.target,base);
  if(g!==epoch)fail('授权状态已变化，请重试');
  if(identity&&(info.id!==identity.id||info.ownerId!==identity.ownerId))fail('账号或仓库不一致，请使用原来的账号和资料库。');
  const result=await dialog.showMessageBox(win,{type:'question',title:'确认私库',message:'同步到 '+info.slug+' ？',
   detail:'枝图会在 zhitu-sync-v1 分支同步应用内已有和新建的导图、图片与 PDF。删除也会同步。仓库中有读取权限的人可查看文件，历史版本可能仍保留。',buttons:['取消','连接并同步'],defaultId:1,cancelId:0});
  if(result.response!==1)return null;
  const plain=JSON.stringify({format:2,token:value,identity:info});
  let sealed;
  if(typeof safeStorage.encryptStringAsync==='function')sealed=await safeStorage.encryptStringAsync(plain);
  else{
   if(!safeStorage.isEncryptionAvailable())fail('系统钥匙串不可用，未保存授权');
   sealed=safeStorage.encryptString(plain)
  }
  if(g!==epoch)fail('授权已变更，请重试');
  atomic(secret,sealed);epoch++;identity=info;legacy='';token=value;status('已连接，准备同步');sync().catch(()=>{});
  return state
 }finally{linkBusy=false}
}
const releaseLink='https://github.com/haleyjen/haleyjen.github.io/tree/zhitu-public';
function newer(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false}
async function check(){
 let r;
 try{
  const resp=await fetch('https://api.github.com/repos/'+code+'/releases?per_page=50',{headers:{Accept:'application/vnd.github+json','User-Agent':'ZhituDesktop'},redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!resp.ok)throw Error();
  const all=await resp.json();
  r=all.find(x=>!x.draft&&!x.prerelease&&/^zhitu-v\d+\.\d+\.\d+$/.test(x.tag_name))
 }catch{fail('无法连接更新服务，请稍后重试')}
 if(!r)fail('暂无可用的正式版本');
 const v=r.tag_name.slice('zhitu-v'.length);
 const asset=r.assets.find(x=>x.name==='Zhitu-Mac.zip');
 if(!asset)fail('当前版本没有 Mac 安装包');
 if(!newer(v,state.version)){staged=null;state.update='';return state}
 staged=asset;state.update=v;emit('state',{value:state});
 const notified=path.join(base,'notified');
 if((!fs.existsSync(notified)||fs.readFileSync(notified,'utf8')!==v)&&Notification.isSupported()){
  const n=new Notification({title:'枝图 '+v+' 可用',body:'点开查看更新。你的导图会留在本机。'});
  n.on('click',()=>{win.show();emit('update')});n.show();atomic(notified,v)
 }
 return state
}
async function download(){
 if(downloading)fail('新版正在下载中');
 if(!staged)fail('请重新检查版本');
 const asset=staged,version=state.update;
 if(!asset.digest?.match(/^sha256:[a-f0-9]{64}$/)||asset.size>600000000||!Number.isSafeInteger(asset.id))fail('缺少更新校验信息，请在私库查看版本');
 downloading=true;
 try{
  const init=await fetch('https://api.github.com/repos/'+code+'/releases/assets/'+asset.id,{redirect:'manual',headers:{Accept:'application/octet-stream','User-Agent':'ZhituDesktop'},signal:AbortSignal.timeout(90000)});
  let r=init;
  if(init.status===302){
   const url=new URL(init.headers.get('location'));
   if(url.protocol!=='https:'||!['release-assets.githubusercontent.com','objects.githubusercontent.com','github-releases.githubusercontent.com'].includes(url.hostname))fail('下载来源异常');
   r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(600000)})
  }
  if(!r.ok)fail('下载未完成，请稍后重试');
  const b=Buffer.from(await r.arrayBuffer());
  if('sha256:'+hash(b)!==asset.digest||b.length!==asset.size)fail('文件校验未通过，已取消');
  const out=path.join(app.getPath('downloads'),'枝图-Mac-'+version+'-'+Date.now()+'.zip');
  fs.writeFileSync(out,b,{flag:'wx',mode:0o600});shell.showItemInFolder(out)
 }finally{downloading=false}
}
async function handle(op,x){
 switch(op){
 case 'disk':return vault.request(x);
 case 'folder':return shell.openPath(vault.dir);
 case 'show':{const f=vault.locate(x);if(fs.existsSync(f))shell.showItemInFolder(f);else await shell.openPath(vault.dir);return}
 case 'pdf':{const f=vault.locate(x);if(!/\.pdf$/i.test(f))fail('只允许打开 PDF');return shell.openPath(f)}
 case 'state':return state;
 case 'link':return connect(x);
 case 'author':return openFixed(authorURL);
 case 'newRepo':return openFixed('https://github.com/new?name=zhitu-data&visibility=private');
 case 'tokenPage':return openFixed('https://github.com/settings/personal-access-tokens/new?name=Zhitu-Mac&contents=write&expires_in=90');
 case 'releasePage':return openFixed(releaseLink);
 case 'sync':await sync();return state;
 case 'disconnect':fs.rmSync(secret,{force:true});epoch++;token='';identity=null;legacy='';clearTimeout(delay);delay=null;queued=false;status('仅本机 · 连接私库');return state;
 case 'check':return check();
 case 'download':return download();
 case 'flushed':
  if(!closing)return;
  if(x&&dialog.showMessageBoxSync(win,{message:'还有文件未存好',detail:'建议留在枝图检查保存状态。强制退出可能丢失未保存内容。',buttons:['返回枝图','仍然退出'],cancelId:0,defaultId:0})===0){closing=false;return}
  if(token&&!x){
   // Write local files first. A slow connection must never hold the application open indefinitely.
   status('正在完成同步…');
   await Promise.race([(async()=>{try{if(running)await running;if(token)await sync()}catch{}})(),new Promise(resolve=>setTimeout(resolve,5500))])
  }
  if(!win.isDestroyed())win.destroy();app.quit();return;
 default:fail('未知操作')
 }
}
function menus(){
 const send=type=>()=>emit(type);
 Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:'枝图',submenu:[{label:'关于枝图',role:'about'},{label:'设置…',accelerator:'CommandOrControl+,',click:send('settings')},{label:'检查更新…',click:send('update')},{label:'保存与私库同步…',click:send('cloud')},{type:'separator'},{role:'hide',label:'隐藏枝图'},{role:'quit',label:'退出枝图'}]},
  {label:'文件',submenu:[{label:'新建导图',click:send('new')},{label:'导入导图…',click:send('open')},{label:'在访达中打开资料目录',click:send('folder')},{type:'separator'},{role:'close',label:'关闭窗口'}]},
  {label:'编辑',submenu:['撤销','重做','剪切','复制','粘贴','全选'].map((label,i)=>({label,role:['undo','redo','cut','copy','paste','selectAll'][i]}))},
  {label:'窗口',submenu:[{role:'minimize',label:'最小化'},{role:'zoom',label:'缩放'},{role:'togglefullscreen',label:'全屏'}]}
 ]))
}
async function boot(){
 vault=new PairVault(base,pending);
 if(fs.existsSync(secret))try{
  const bytes=fs.readFileSync(secret);
  const raw=typeof safeStorage.decryptStringAsync==='function'?await safeStorage.decryptStringAsync(bytes):safeStorage.decryptString(bytes);
  const plain=typeof raw==='string'?raw:raw.result;
  if(!plain)throw Error();
  if(plain.startsWith('github_pat_')){
   legacy=credentials(plain);status('请确认原来的私库',true)
  }else{
   const saved=JSON.parse(plain),pin=saved.identity;
   if(saved.format!==2||!pin||parseTarget(pin.slug).length!==2||!Number.isSafeInteger(pin.ownerId)||!Number.isSafeInteger(pin.id))throw Error();
   guardExisting(base,pin);identity=pin;token=credentials(saved.token);status('已连接 · 等待同步')
  }
 }catch{token='';identity=null;legacy='';status('请重新连接私库',true)}
 session.defaultSession.setPermissionRequestHandler((_w,perm,cb)=>cb(['clipboard-sanitized-write','notifications'].includes(perm)));
 session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_d,cb)=>cb({cancel:true}));
 win=new BrowserWindow({title:'枝图',width:1280,height:830,minWidth:800,minHeight:550,show:false,backgroundColor:'#ffffff',
  webPreferences:{preload:path.join(__dirname,'bridge.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,webviewTag:false,devTools:!app.isPackaged}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',ev=>ev.preventDefault());
 win.webContents.on('will-attach-webview',ev=>ev.preventDefault());
 ipcMain.handle('zhitu:call',async(ev,op,x)=>{
  try{
   if(ev.sender!==win.webContents||ev.senderFrame!==win.webContents.mainFrame||ev.senderFrame.url!==pathToFileURL(page).href)fail('非本机窗口');
   return {ok:true,value:await handle(op,x)}
  }catch(e){return {ok:false,error:String(e.message||'暂时无法执行').slice(0,200),code:e.code}}
 });
 app.setAboutPanelOptions({applicationName:'枝图',applicationVersion:state.version,credits:'Haley Jen'});
 menus();win.on('ready-to-show',()=>win.show());
 win.on('close',ev=>{if(smoke)return;ev.preventDefault();if(!closing){closing=true;emit('flush');setTimeout(()=>{if(closing&&win&&!win.isDestroyed()){closing=false;dialog.showErrorBox('暂时无法退出','请检查保存状态后再试。')}},18000)}});
 win.webContents.on('render-process-gone',()=>{if(!win.isDestroyed()){win.destroy();app.quit()}});
 if(smoke)require('./smoke.cjs')(win,vault,app,testLinks);
 await win.loadFile(page);
 if(smoke)return;
 if(token)sync().catch(()=>{});
 check().catch(()=>{});
 setInterval(()=>{if(token&&!running&&!delayPending())sync().catch(()=>{})},180000);
 setInterval(()=>check().catch(()=>{}),6*3600000)
}
function delayPending(){return !!delay}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win&&!win.isDestroyed()){win.show();win.focus()}});
 app.whenReady().then(boot).catch(e=>{if(smoke)console.error(e);else dialog.showErrorBox('枝图未能启动',e.message);app.exit(1)})
}
