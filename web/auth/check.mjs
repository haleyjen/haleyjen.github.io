import assert from 'node:assert/strict';
import { randomBytes, createHash } from 'node:crypto';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('./github-login.mjs',import.meta.url),'utf8');
const service='https://login.example.invalid',client='https://haleyjen.github.io',path='/zhitu-auth/',base=service+path;
const config={site:{id:'fixture'},deploy:{context:'production'}};
let record,permission='selected',count=1,owner=365438169,grants=0,refreshes=0,ownerID=9,visibility=true;
const token='ghu_'+'a'.repeat(40),refresh='ghr_'+'b'.repeat(38);
const random=()=>randomBytes(32).toString('base64url');
const key=random(),challenge=createHash('sha256').update(key).digest('base64url');
const repo={name:'testdata',full_name:'example/testdata',id:125,owner:{type:'User',login:'example',id:9}};
const perms={contents:'write',metadata:'read'};
const make=Function('getStore','randomBytes','fetch',source.replace(/^import .*$/mg,'').replace('export const config','const config').replace('export default handle;','return handle;').replace(/const SERVICE=.*?;/,'const SERVICE="'+service+'",SITE="fixture";'));
const handle=make(()=>({async get(){return record},async setJSON(k,v,opts){assert(opts.onlyIfNew);assert.equal(k,'application');assert.equal(record,undefined);record=v;return {modified:true}}}),randomBytes,async (url,options)=>{
 const path=new URL(url).pathname;
 if(path.startsWith('/app-manifests/'))return Response.json({owner:{id:owner,type:'User'},external_url:client+'/zhitu/',permissions:perms,id:234,slug:'zhitu-fixture',client_id:'mock-client',client_secret:'MOCK',pem:'NOT STORED'});
 if(path==='/login/oauth/access_token'){
  assert.equal(options.redirect,'error');
  const data=new URLSearchParams(options.body);
  if(data.has('refresh_token')){assert.equal(data.get('refresh_token'),refresh);refreshes++}
  else{assert.equal(data.get('code_verifier'),key);grants++}
  return Response.json({access_token:token,refresh_token:refresh,expires_in:28800})
 }
 assert.equal(options.headers.Authorization,'Bearer '+token);
 if(path==='/user')return Response.json(repo.owner);
 if(path==='/user/installations')return Response.json({installations:[{id:873,app_id:234,account:{id:ownerID,type:'User'},permissions:perms,repository_selection:permission}]});
 if(path==='/user/installations/873/repositories')return Response.json({total_count:count,repositories:[{...repo,private:visibility}]});
 if(path==='/repos/example/testdata')return Response.json({...repo,private:visibility,visibility:visibility?'private':'public'});
 throw Error('unexpected URL')
});
const get=(route,cookie='')=>handle(new Request(base+route,{headers:{Cookie:cookie}}),config);
const loc=r=>r.headers.get('location');
const cookie=r=>r.headers.get('set-cookie').split(';')[0];
const start='start?challenge='+challenge;
assert.equal((await get('status')).status,200);
assert.match(loc(await get(start)),/zhitu_error=setup/);
const page=await get(start+'&setup=1'), reg=cookie(page);
const form=await page.text();assert(form.includes('Create GitHub App'));const state=reg.split('.')[1];
assert.match(loc(await get('register?state=bad&code='+random(),reg)),/error=state/);
owner=10;assert.match(loc(await get('register?state='+state+'&code='+random(),reg)),/error=owner/);assert(!record);
owner=365438169;const install=await get('register?state='+state+'&code='+random(),reg);
assert.deepEqual(Object.keys(record).sort(),['client_id','client_secret','id','slug']);assert.match(loc(install),/^https:\/\/github\.com\/apps\/zhitu-fixture\/installations\/new/);
const auth=await get('installed?state='+cookie(install).split('.')[1],cookie(install));
const login=new URL(loc(auth));assert.equal(login.searchParams.get('code_challenge'),challenge);assert.equal(login.searchParams.get('code_challenge_method'),'S256');
assert.equal(login.searchParams.get('redirect_uri'),base+'callback');
assert.match(loc(await get('callback?code='+random()+'&state=bad',cookie(auth))),/error=state/);
const cb=await get('callback?code='+random()+'&state='+login.searchParams.get('state'),cookie(auth));
assert(loc(cb).startsWith(client+'/zhitu/#zhitu_code='));
const post=(p='exchange',origin=client)=>handle(new Request(base+p,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(p==='exchange'?{verifier:key,code:random()}:{refresh})}),config);
assert.equal((await post('exchange','https://example.invalid')).status,403);assert.equal(grants,0);
const result=await (await post()).json();assert.equal(result.access,token);assert.equal(result.slug,repo.full_name);assert.equal(result.ownerId,9);
assert.equal((await post('refresh')).status,200);assert.equal(refreshes,1);
for(const run of [()=>{permission='all'},()=>{permission='selected';count=2},()=>{count=1;visibility=false},()=>{visibility=true;ownerID=22}]){
 run();const res=await post();assert.equal(res.status,403);assert(!(await res.text()).includes(token))
}
console.log('PASS: simulated app setup, OAuth state, PKCE, refresh, reject public / multiple / unrelated repositories and different origins');
