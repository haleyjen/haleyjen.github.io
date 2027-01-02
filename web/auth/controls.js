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
