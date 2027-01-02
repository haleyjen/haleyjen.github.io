// GitHub is the only network service. File handles contain paths, never credentials.
const cloud30=(()=>{
 const branch='pdf-library', base='PDF/', endpoint='https://api.github.com', key='paper.private.v1'
 const validName=s=>typeof s==='string'&&s!=='.'&&s!=='..'&&s.length>0&&s.length<=240&&!/[\/\\\x00-\x1f\x7f]/.test(s)
 const isHandle=h=>!!h&&h.paperGit===1
 const pathKey=p=>p.join('/')
 const missing=()=>{throw new DOMException('文件不存在','NotFoundError')}
 const error=(msg,status=0)=>Object.assign(new Error(msg),{status,cloud:true})
 const mismatch=()=>{throw error('conflict',409)}
 const enc=p=>p.split('/').map(encodeURIComponent).join('/')
 const statusText={401:'授权已失效，请重新连接 GitHub',403:'请检查私库的 Contents 读写权限或 GitHub 请求额度',404:'未找到私库，请检查仓库名及授权范围',409:'文件已在别处更新，请刷新后再打开',422:'文件或分支有冲突，请先刷新目录',413:'文件太大，未写入私库',429:'请求过于频繁，请稍后重试'}
 let active=null, chain=Promise.resolve(), pending=0, issue=''
 function paint(){
   const b=$('privateShelf')
   b.dataset.connected=active?'1':'0'
   b.querySelector('small').textContent=issue?'需检查':pending?'同步中':active?(isHandle(folder)?'已连接':'进入'):'连接'
   b.title=issue||active?.slug||'连接自己的 GitHub 私有仓库'
   b.classList.toggle('needsAttention',!!issue)
 }
 function showError(e){
   issue=e?.message==='conflict'?statusText[409]:e?.cloud?e.message:'私库同步失败，请检查网络后重试'
   paint()
 }
 async function request(access,route,method='GET',body,raw=false){
   const url=new URL(route,endpoint)
   if(url.origin!==endpoint||url.pathname+url.search!==route||url.hash)throw error('无效的 GitHub 地址')
   const headers={Authorization:'Bearer '+access.token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}
   if(body)headers['Content-Type']='application/json'
   let res
   try {
     res=await fetch(url,{method,body:body?JSON.stringify(body):undefined,headers,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(raw||body?.content?110000:20000)})
   }catch{throw error('暂时无法连接 GitHub，请检查网络')}
   if(!res.ok)throw error(statusText[res.status]||'GitHub 暂时无法完成请求（'+res.status+'）',res.status)
   return raw?res.arrayBuffer():res.json()
 }
 async function validate(a){
   const repo=await request(a,a.api)
   if(repo.private!==true||repo.visibility!=='private'||repo.full_name?.toLowerCase()!==a.slug||repo.owner?.id!==a.uid||
     repo.owner?.type!=='User'||!Number.isSafeInteger(repo.id)||repo.id<=0||repo.archived||repo.disabled||repo.permissions?.push===false||
     (a.id&&a.id!==repo.id))throw error('仅允许连接自己拥有的、可写的私有仓库。已停止读写。')
   a.id=repo.id
 }
 async function authenticate(data){
   const token=data.token.trim(),target=data.repo.trim().toLowerCase()
   if(!/^github_pat_[a-zA-Z0-9_]{30,250}$/.test(token))throw error('请使用以 github_pat_ 开头的 GitHub 细粒度令牌')
   if(!/^(?:[a-z0-9-]+\/)?[a-z0-9._-]{1,100}$/.test(target)||['.','..'].includes(target.split('/').at(-1)))throw error('请填写私库名称或 用户名/仓库名')
   const user=await request({token},'/user')
   if(!Number.isSafeInteger(user.id)||!/^[a-z0-9-]+$/i.test(user.login))throw error('GitHub 账号验证未通过')
   const owner=user.login.toLowerCase(),slug=target.includes('/')?target:owner+'/'+target
   if(slug.split('/')[0]!==owner)throw error('只能选择自己的私库')
   const a={token,uid:user.id,slug,api:'/repos/'+slug,id:data.id,files:new Map,dirs:new Set,cache:new Map}
   await validate(a)
   await refresh(a,true)
   return a
 }
 async function setup(a){
   // A new independent branch has no inherited files, workflow or publishing config.
   const x=await request(a,a.api+'/git/trees','POST',{tree:[{path:'PDF/.keep',mode:'100644',type:'blob',content:'\n'}]})
   const c=await request(a,a.api+'/git/commits','POST',{tree:x.sha,parents:[],message:'Create private PDF library'})
   await request(a,a.api+'/git/refs','POST',{ref:'refs/heads/'+branch,sha:c.sha})
 }
 function index(a,tree){
   if(tree.truncated)throw error('目录过大，未完整读取。已停止同步。')
   const files=new Map,dirs=new Set([''])
   for(const item of tree.tree){
     if(!item.path.startsWith(base))continue
     const path=item.path.slice(base.length),parts=path.split('/')
     if(!parts.every(validName))continue
     if(item.type==='tree')dirs.add(path)
     if(item.type!=='blob'||!['100644','100755'].includes(item.mode))continue
     files.set(path,item)
     for(let i=1;i<parts.length;i++)dirs.add(pathKey(parts.slice(0,i)))
   }
   a.files=files;a.dirs=dirs;a.tree=tree.sha
 }
 async function refresh(a,init=false){
   let tree
   try{tree=await request(a,a.api+'/git/trees/'+branch+'?recursive=1')}
   catch(e){
     if(!init||e.status!==404)throw e
     try{await setup(a)}catch(err){if(err.status!==422)throw err}
     tree=await request(a,a.api+'/git/trees/'+branch+'?recursive=1')
   }
   index(a,tree)
 }
 function session(h){
   if(!active||h.repoId!==active.id||!Array.isArray(h.parts)||!h.parts.every(validName))throw error('请先连接这份讲义所在的私库')
   return active
 }
 function serial(a,fn){
   pending++;paint()
   const run=async()=>{
     if(a!==active)throw error('当前私库已切换')
     await validate(a)
     if(a!==active)throw error('当前私库已切换')
     const r=await fn()
     issue=''
     return r
   }
   const next=chain.then(run).catch(e=>{showError(e);throw e}).finally(()=>{pending--;paint()})
   chain=next.catch(()=>{})
   return next
 }
 const stamp=sha=>sha?parseInt(sha.slice(0,12),16):0
 function putCache(a,sha,blob){
   if(a.cache.size>=8)a.cache.delete(a.cache.keys().next().value)
   a.cache.set(sha,blob)
 }
 async function put(a,p,data,prior){
   if(data.size>94*1024*1024)throw error('单份 PDF 请控制在 94 MB 以内，可先拆分保存')
   if(!p.split('/').every(validName)||!/(\.pdf|\.json|\.keep)$/i.test(p))throw error('无效的私库文件类型')
   const bytes=new Uint8Array(await data.arrayBuffer())
   let content=''
   for(let i=0;i<bytes.length;i+=24576)content+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
   const req={branch,message:/\.pdf$/i.test(p)?'Save handout':'Save library state',content}
   if(prior)req.sha=prior
   let result
   try{result=await request(a,a.api+'/contents/'+enc(base+p),'PUT',req)}
   catch(e){if([409,422].includes(e.status))mismatch();throw e}
   const sha=result.content?.sha
   if(!/^[a-f0-9]{40,64}$/.test(sha))throw error('GitHub 没有确认保存结果')
   a.files.set(p,{sha,size:data.size,type:'blob',mode:'100644',path:base+p})
   putCache(a,sha,data)
   return sha
 }
 async function relocate(h,to,name,remove=false){
   const a=session(h),from=pathKey(h.parts)
   if(!from||(!remove&&(!validName(name)||a!==session(to))))throw error('无效的目标目录')
   const dst=remove?null:pathKey(to.parts.concat(name))
   const matches=k=>k===from||k.startsWith(from+'/')
   if(dst&&matches(dst))throw error('请选择其他目录')
   const snapshot=new Map([...a.files].filter(([k])=>matches(k)))
   return serial(a,async()=>{
     const ref=await request(a,a.api+'/git/ref/heads/'+branch)
     const parent=ref.object.sha
     const list=await request(a,a.api+'/git/trees/'+parent+'?recursive=1')
     index(a,list)
     const rows=[...a.files].filter(([k])=>matches(k))
     if(snapshot.size!==rows.length||rows.some(([k,v])=>v.sha!==snapshot.get(k)?.sha))mismatch()
     if(dst&&(a.files.has(dst)||a.dirs.has(dst)))throw error('目标已存在')
     if(remove&&rows.some(([k])=>!k.endsWith('/.keep')))throw new DOMException('非空目录','InvalidModificationError')
     const edits=[]
     for(const [k,v] of rows){
       edits.push({path:base+k,mode:v.mode,type:'blob',sha:null})
       if(dst)edits.push({path:base+dst+k.slice(from.length),mode:v.mode,type:'blob',sha:v.sha})
     }
     if(!edits.length){a.dirs.delete(from);if(dst)a.dirs.add(dst);return}
     const tr=await request(a,a.api+'/git/trees','POST',{base_tree:list.sha,tree:edits})
     const c=await request(a,a.api+'/git/commits','POST',{message:'Organize private library',parents:[parent],tree:tr.sha})
     await request(a,a.api+'/git/refs/heads/'+branch,'PATCH',{sha:c.sha,force:false})
     await refresh(a)
   })
 }
 class Entry{
   constructor(a,parts,kind){this.paperGit=1;this.repoId=a.id;this.parts=parts.slice();this.kind=kind;this.name=parts.at(-1)||'GitHub 私库'}
   async queryPermission(){return this.repoId===active?.id?'granted':'denied'}
   async requestPermission(){return this.queryPermission()}
   async isSameEntry(h){return isHandle(h)&&this.repoId===h.repoId&&this.kind===h.kind&&pathKey(this.parts)===pathKey(h.parts)}
   async resolve(h){return isHandle(h)&&h.repoId===this.repoId&&h.parts.length>=this.parts.length&&this.parts.every((v,i)=>v===h.parts[i])?h.parts.slice(this.parts.length):null}
   async *values(){
     const a=session(this),prefix=this.parts.length?pathKey(this.parts)+'/':''
     for(const [items,kind] of [[a.dirs,'directory'],[a.files.keys(),'file']])for(const path of items){
       if(!path.startsWith(prefix))continue
       const leaf=path.slice(prefix.length)
       if(leaf&&leaf!=='.keep'&&validName(leaf))yield new Entry(a,this.parts.concat(leaf),kind)
     }
   }
   async getDirectoryHandle(name,{create=false}={}){
     if(!validName(name))throw error('文件夹名称无效')
     const a=session(this),parts=this.parts.concat(name),p=pathKey(parts)
     if(a.files.has(p))throw new DOMException('类型不符','TypeMismatchError')
     if(!a.dirs.has(p)){
       if(!create)missing()
       if(!internal27(parts[0])&&parts[0]!==binName12)await serial(a,()=>put(a,p+'/.keep',new Blob(['\n'])))
       a.dirs.add(p)
     }
     return new Entry(a,parts,'directory')
   }
   async getFileHandle(name,{create=false}={}){
     if(!validName(name))throw error('文件名无效')
     const a=session(this),parts=this.parts.concat(name),p=pathKey(parts)
     if(a.dirs.has(p))throw new DOMException('类型不符','TypeMismatchError')
     if(!a.files.has(p)&&!create)missing()
     const h=new Entry(a,parts,'file')
     if(create&&!a.files.has(p))h.fresh=true
     return h
   }
   async getFile(){
     const a=session(this),p=pathKey(this.parts),m=a.files.get(p)
     if(!m){if(this.fresh)return new File([],this.name,{lastModified:0});missing()}
     if(this.fresh)mismatch()
     const sha=m.sha
     let blob=a.cache.get(sha)
     if(!blob){
       if(m.size>100*1024*1024)throw error('单个文件过大')
       const buf=await request(a,a.api+'/git/blobs/'+sha,'GET',undefined,true)
       if(buf.byteLength!==m.size)throw error('下载不完整，请重试')
       blob=new Blob([buf]);putCache(a,sha,blob)
     }
     if(session(this)!==a||a.files.get(p)?.sha!==sha)mismatch()
     return new File([blob],this.name,{type:/\.pdf$/i.test(p)?'application/pdf':'application/json',lastModified:stamp(sha)})
   }
   async createWritable(){
     const a=session(this),p=pathKey(this.parts),prior=a.files.get(p)?.sha
     if(this.fresh&&prior)mismatch()
     let data
     return {
       write:async x=>{data=new Blob([x])},
       abort:async()=>{data=null},
       close:()=>serial(a,async()=>{
         if(!data||a.files.get(p)?.sha!==prior)mismatch()
         await put(a,p,data,prior)
         delete this.fresh
       })
     }
   }
   move(to,name){return relocate(this,to,name)}
   async removeEntry(name){return relocate(await this.getDirectoryHandle(name),null,null,true)}
 }
 function hydrate(r){
   if(r&&typeof r==='object'){
     if(isHandle(r)&&Array.isArray(r.parts)&&r.parts.every(validName))Object.setPrototypeOf(r,Entry.prototype)
     else if(Array.isArray(r))r.forEach(hydrate)
     else for(const k of ['h','root','handle','source','plan'])if(r[k])hydrate(r[k])
   }
   return r
 }
 async function saveGrant(a,remember){
   // Optional local trust, isolated from all PDF records and sync files.
   if(!remember){await writeDB(s=>s('records').delete(key));return}
   const deviceKey=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const bytes=new TextEncoder().encode(JSON.stringify({repo:a.slug,id:a.id,token:a.token}))
   const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},deviceKey,bytes)
   await writeDB(s=>s('records').put({iv,deviceKey,ciphertext},key))
 }
 async function restore(){
   const stored=await readDB('records',key)
   if(stored){
     try{
       const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:stored.iv},stored.deviceKey,stored.ciphertext)
       active=await authenticate(JSON.parse(new TextDecoder().decode(raw)))
     }catch(e){showError(e)}
   }
   paint()
 }
 async function activate(a){
   if(busy||fileBusy12||saving||gesture)return false
   if(!(isHandle(D?.handle)&&D.handle.repoId===a.id&&D.issue)&&!await flushForSwitch())return false
   if(folder&&!isHandle(folder))await pageDB12('paper.localFolder',folder)
   active=a
   folder=new Entry(a,[],'directory')
   clearPicked19();expanded12.clear();pinned12=new Set(await readDB('records','pins12/github/'+a.id)||[])
   currentDir12=[];historyView16=false;showStars12=false;notice=null;scanID++
   await pageDB12(folderKey,folder)
   paint()
   if(document.body.classList.contains('filesClosed12'))toggleFiles12(true)
   await syncFile12(D)
   await renderTree12()
   if(D?.demo&&!D.dirty&&a.files.size)await reopenLast12(folder)
   return true
 }
 async function connect(){
   if(busy||gesture||fileBusy12||saving)return
   const box=el('div','githubConnect')
   box.innerHTML='<p>讲义、批注和进度存入你自己的私库。仅同步导入或新建在私库中的文件。</p><label>GitHub 私库<input class="repoInput" type="text" autocomplete="off" spellcheck="false" value="notability" placeholder="用户名/仓库名"></label><label>细粒度令牌<a target="_blank" rel="noreferrer noopener" href="https://github.com/settings/personal-access-tokens/new?name=PDF-Library&amp;contents=write&amp;expires_in=90">在 GitHub 创建 ↗</a><input type="password" class="secretInput" autocapitalize="off" autocomplete="off" placeholder="github_pat_…" spellcheck="false"></label><p class="note">选 Only select repositories，仅勾选你的私库，Contents 设为 Read and write。令牌只发给 GitHub。</p><label class="trust"><input type="checkbox">在这台私人电脑上记住授权</label><div class="cloudMessage" role="status"></div>'
   const repo=box.querySelector('.repoInput'),token=box.querySelector('.secretInput'),msg=box.querySelector('.cloudMessage')
   if(active)repo.value=active.slug
   const done=modal('连接 GitHub 私库',box,[['取消',false],['连接',true]])
   const ok=dialog.querySelector('.primary')
   let checking=false
   ok.onclick=action(async()=>{
     if(checking)return
     checking=true;ok.disabled=true;ok.textContent='正在连接…';msg.textContent=''
     try{
       const a=await authenticate({repo:repo.value,token:token.value})
       if(!box.isConnected||!dialog.open)return
       if(isHandle(D?.handle)&&D.dirty&&D.handle.repoId!==a.id){msg.textContent='请先保存当前讲义后再切换仓库。';return}
       if(!await activate(a)){msg.textContent='当前讲义尚未保存，请先保存再连接。';return}
       await saveGrant(a,box.querySelector('[type=checkbox]').checked)
       issue='';paint();dialog.close();dialog.finishModal?.()
       if(isHandle(D?.handle)&&D.dirty&&D.issue&&!D.conflict)await flushAuto(true)
       else say('已连接 '+a.slug+'  ·  导入 PDF 后自动保存到私库',3600)
     }catch(e){msg.textContent=e.cloud?e.message:'暂时无法连接，请检查网络和浏览器存储权限。'}
     finally{checking=false;ok.disabled=false;ok.textContent='连接'}
   })
   box.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok.click()}}
   token.focus();await done;token.value=''
 }
 async function reload(){
   if(!active)return connect()
   try{
     const a=active
     if(D?.dirty&&isHandle(D.handle))return say('请先保存讲义，或另存副本后再刷新。')
     await serial(a,()=>refresh(a))
     if(!isHandle(folder))return activate(a)
     await renderTree12()
     if(isHandle(D?.handle)&&!D.dirty&&a.files.has(pathKey(D.handle.parts)))await openFile12(D.handle,folder,false)
     say('已刷新私库')
   }catch(e){showError(e);say(issue,4200)}
 }
 async function disconnect(){
   if(busy||gesture||saving||fileBusy12||pending)return say('请等待保存完成')
   if(!await flushForSwitch())return
   await chain
   await writeDB(s=>s('records').delete(key))
   if(isHandle(folder)){
     folder=await readDB('records','paper.localFolder')||null
     await pageDB12(folderKey,folder)
   }
   active=null;issue='';paint()
   location.reload()
 }
 async function saveCurrent(){
   if(!D||busy||saving||gesture||fileBusy12)return
   if(!active)return connect()
   if(!isHandle(folder)&&!await activate(active))return
   if(isHandle(D.handle)&&D.handle.repoId===active.id)return saveFile()
   return saveFile('github')
 }
 async function manage(anchor){
   if(!active)return connect()
   if(!isHandle(folder))return reload()
   menu(anchor,[active.slug,['FileInput','导入 PDF',import12],['RefreshCw','刷新私库',reload],
     ...(D&&!isHandle(D.handle)?[['SaveAll','将当前讲义存入私库',saveCurrent]]:[]),
     ['FolderOpen','在 GitHub 查看',()=>window.open('https://github.com/'+active.slug+'/tree/'+branch+'/PDF','_blank','noopener,noreferrer')],
     null,['Settings2','更换授权',connect],['X','断开连接',disconnect]])
 }
 function start(){
   bind('privateShelf',manage,true)
   bind('refresh12',()=>isHandle(folder)?reload():renderTree12())
   paint()
 }
 return {start,restore,isHandle,hydrate,manage,saveCurrent,reload,connect,paint,showError,
   ready:h=>!!active&&h?.repoId===active.id,
   warning:()=>issue, busy:()=>!!pending,
   onCloud:()=>!!active&&isHandle(folder)&&folder.repoId===active.id}
})()
