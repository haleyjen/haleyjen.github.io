'use strict';
// The released v1.1 assets stay unchanged. The default target is an intercepted test host.
const fs=require('node:fs'), path=require('node:path'),{createHash}=require('node:crypto');
const origin=process.env.ZHITU_LOGIN_ORIGIN||'https://login.example.invalid';
if(!/^https:\/\/[a-z0-9-]+\.netlify\.app$/.test(origin)&&origin!=='https://login.example.invalid')throw Error('Unexpected login host');
const read=x=>fs.readFileSync(path.join(__dirname,x),'utf8');
const out=path.join(__dirname,'../app');
const write=(f,s)=>fs.writeFileSync(path.join(out,f),s);
const js=(k,s)=>{const name=k+'.'+createHash('sha256').update(s).digest('hex').slice(0,12)+'.js';write(name,s);return name};
const edit=read('../app/editor.ca2fa0a0c5f1.js');
const e=edit.slice(0,edit.indexOf('async function bridge('))+read('controls.js')+edit.slice(edit.indexOf('let initialFolder;'));
const before=read('../app/storage.7a0272e991f9.js'),b=before.slice(0,before.indexOf("const branch='zhitu-sync-v1'"))+read('sync.js').replace('{{ORIGIN}}',origin);
const home=read('../app/index.html').replace("connect-src https://api.github.com;","connect-src https://api.github.com "+origin+";").replace('仅本机 · 连接私库','GitHub 登录').replace('</head>','<style>'+read('controls.css')+'</style></head>').replace('editor.ca2fa0a0c5f1.js',js('editor',e)).replace('storage.7a0272e991f9.js',js('storage',b));
write('index.html',home);
