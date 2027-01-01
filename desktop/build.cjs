const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const version=fs.readFileSync(__dirname+'/version','utf8').trim();
assert.match(version,/^\d+\.\d+\.\d+$/);
const dir='mac-app';
fs.mkdirSync(dir,{recursive:true});assert.deepEqual(fs.readdirSync(dir),[]);
const files=['main.cjs','accounts.cjs','vault.cjs','pairs.cjs','sync.cjs','bridge.cjs','smoke.cjs','editor.js','editor.html'];
for(const file of files){
 const b=fs.readFileSync(path.join(__dirname,file),'utf8');
 if(file!=='editor.html')new vm.Script(b);
 else{
  assert(b.includes("connect-src 'none'")&&b.includes("script-src 'self'"));
  assert.deepEqual(b.match(/<script\b[^>]*>/g),['<script src="editor.js">']);
 }
 assert(!/github_pat_[a-zA-Z0-9_]{24}|gh[pousr]_[a-zA-Z0-9]{24}|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY|\.netlify\.app|data:image\/[^;]+;base64,[A-Za-z0-9+/]{256,}/i.test(b));
 fs.writeFileSync(dir+'/'+file,b)
}
fs.writeFileSync(dir+'/package.json',JSON.stringify({name:'zhitu-mac',productName:'枝图',version,private:true,description:'枝图 · 本机思维导图',main:'main.cjs',author:'Haley Jen'}));
assert.deepEqual(fs.readdirSync(dir).sort(),[...files,'package.json'].sort());
console.log('PASS: clean allowlisted Mac app payload. No account files, maps or PDFs.');
