import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
const CONFIG={prepare(sql){
 const s=db.prepare(sql);
 return {first:()=>s.get(),run:()=>({meta:s.run()}),bind:(...args)=>({run:()=>({meta:s.run(...args)})})}
}};
const root='https://suiji-login.haley22048.workers.dev',client='https://haleyjen.github.io';
const send=(route,params={},headers={})=>worker.fetch(new Request(root+'/auth/'+route+'?'+new URLSearchParams(params),{headers}),{CONFIG});
const post=(route,data,origin=client)=>worker.fetch(new Request(root+'/auth/'+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)}),{CONFIG});
const user={login:'haleyjen',id:365438169,type:'User'};
const permissions={metadata:'read',contents:'write'},secret=crypto.randomUUID(),access='ghu_'+crypto.randomUUID(),refresh='ghr_'+crypto.randomUUID();
const app={id:123,slug:'suiji-test',owner:user,permissions,external_url:client+'/suiji/',client_id:crypto.randomUUID(),client_secret:secret,public:false,pem:'not-for-storage'};
const repo={id:52,name:'fixture',owner:user,private:true,visibility:'private',permissions:{push:true}};
let mode='normal';
const challenge='a'.repeat(43),state='b'.repeat(43),code=crypto.randomUUID(),verifier='c'.repeat(43);
const cookies=r=>({Cookie:r.headers.get('Set-Cookie').split(';')[0]});
const location=r=>new URL(r.headers.get('Location'));
let visits=[];
globalThis.fetch=async(url,options)=>{
 const {pathname,hostname}=new URL(url);
 assert(['api.github.com','github.com'].includes(hostname));
 visits.push(pathname);
 const out=x=>new Response(JSON.stringify(x));
 if(pathname.startsWith('/app-manifests/'))return out(mode==='other'?{...app,owner:{...user,id:1}}:app);
 if(pathname==='/login/oauth/access_token'){
  const body=new URLSearchParams(options.body);
  assert.equal(body.get('client_secret'),secret);
  if(body.has('code')){assert.equal(body.get('code_verifier'),verifier);assert.equal(body.get('redirect_uri'),root+'/auth/callback')}
  else assert.equal(body.get('refresh_token'),refresh);
  return out({access_token:access,expires_in:28800,refresh_token:refresh})
 }
 assert.equal(options.headers.Authorization,'Bearer '+access);
 if(pathname==='/user')return out(mode==='other'?{...user,id:4}:user);
 if(pathname==='/user/installations')return out({installations:mode==='missing'?[]:[{id:5,app_id:123,account:user,repository_selection:mode==='all'?'all':'selected',permissions}]});
 if(pathname==='/user/installations/5/repositories')return out({total_count:mode==='multiple'?2:1,repositories:[repo]});
 if(pathname==='/repos/haleyjen/fixture')return out(mode==='public'?{...repo,private:false,visibility:'public'}:repo);
 throw Error('unexpected request')
};
test('private registration, installation, PKCE, grant rotation, owner and repository restrictions',async()=>{
 assert.equal((await worker.fetch(new Request('https://preview.example.workers.dev/auth/status'),{CONFIG})).status,404);
 assert.equal((await (await send('status')).json()).configured,false);
 const start=await send('start',{state,challenge}),form=await start.text();
 assert.equal(start.status,200);assert(form.includes('Only select repositories'));
 const manifest=JSON.parse(form.match(/name="manifest" value="([^"]+)"/)[1].replaceAll('&quot;','"'));
 assert.equal(manifest.public,false);assert.deepEqual(manifest.default_permissions,{contents:'write'});
 const nonce=form.match(/settings\/apps\/new\?state=([\w-]+)/)[1];
 const register=st=>send('register',{state:st,code},cookies(start));
 assert(location(await register('wrong')).hash.includes('suiji_error=proof'));
 mode='other';assert(location(await register(nonce)).hash.includes('suiji_error=owner'));
 assert.equal((await (await send('status')).json()).configured,false);
 mode='normal';const registered=await register(nonce);
 assert.equal(location(registered).pathname,'/apps/suiji-test/installations/new');
 const installed=await send('installed',{state:location(registered).searchParams.get('state')},cookies(registered));
 const redirect=location(installed);
 assert.equal(redirect.pathname,'/login/oauth/authorize');
 assert.equal(redirect.searchParams.get('code_challenge'),challenge);
 assert.equal(redirect.searchParams.get('code_challenge_method'),'S256');
 assert(!redirect.href.includes(secret));
 const callback=await send('callback',{state:redirect.searchParams.get('state'),code},cookies(installed));
 assert.equal(location(callback).origin,client);
 assert.equal(new URLSearchParams(location(callback).hash.slice(1)).get('suiji_code'),code);
 assert(!location(callback).href.includes(access));
 assert.equal((await post('exchange',{code,verifier},'https://other.example')).status,403);
 assert.equal((await post('exchange',{code,verifier,notes:[]})).status,403);
 for(const [key,expected] of Object.entries({other:'owner',multiple:'selection',all:'selection',missing:'install',public:'notPrivate'})){
  mode=key;
  const res=await post('exchange',{code,verifier});
  assert.equal(res.status,403);assert.deepEqual(await res.json(),{error:expected})
 }
 mode='normal';
 for(const res of [await post('exchange',{code,verifier}),await post('refresh',{refresh})]){
  assert.equal(res.status,200);assert.equal(res.headers.get('Access-Control-Allow-Origin'),client);
  const grant=await res.json();assert.equal(grant.access,access);assert.equal(grant.name,repo.name);assert.equal(grant.refresh,refresh);
  assert(!JSON.stringify(grant).includes(secret))
 }
 const direct=await send('start',{state,challenge});
 assert.equal(location(direct).pathname,'/login/oauth/authorize');
 const saved=db.prepare('SELECT app FROM suiji_app').get().app;
 for(const v of [access,refresh,'not-for-storage',repo.name])assert(!saved.includes(v));
 assert(!visits.some(v=>v.includes('contents')||v.includes('blobs')))
});
