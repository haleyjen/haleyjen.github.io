import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
const origin='https://haleyjen.github.io';
const base='https://zhitu-github-connect.fulldate64.chatgpt.site/zhitu-auth/';
const request=(path,options={})=>fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(18000),headers:{origin},...options});
const status=await request('status');
console.log('HTTP status',status.status,status.headers.get('content-type'),status.headers.get('access-control-allow-origin'));
assert.equal(status.status,200);
const cors=r=>assert([origin,'*'].includes(r.headers.get('access-control-allow-origin')));
cors(status);
const publicInfo=await status.json();
assert.equal(publicInfo.name,'zhitu-login');
for(const op of ['exchange','refresh']){
 const r=await request(op,{method:'OPTIONS',headers:{origin,'access-control-request-method':'POST','access-control-request-headers':'content-type'}});
 console.log('HTTP status',op,r.status);assert(r.ok);cors(r);assert(r.headers.get('access-control-allow-methods')?.includes('POST'));
}
const proof=randomBytes(32).toString('base64url');
const response=await request('start?setup=1&challenge='+proof);
console.log('HTTP status',response.status,'configured',publicInfo.configured);
if(response.status===200){
 assert(!publicInfo.configured);const html=await response.text();assert(html.includes('https://github.com/settings/apps/new?state='));
 assert(html.includes('Create GitHub App'));
}else{
 assert.equal(response.status,303);assert.equal(new URL(response.headers.get('location')).origin,'https://github.com');
}
const cookies=response.headers.getSetCookie();assert(cookies.some(s=>s.startsWith('__Host-zhitu_auth=')&&/HttpOnly/i.test(s)&&/Secure/i.test(s)&&/SameSite=Lax/i.test(s)),'The OAuth state cookie must be present');
console.log('PASS: public sign-in service health, preflight, setup or authorization redirect and secure state cookie');
