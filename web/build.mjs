import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const read=name=>readFileSync(new URL('./'+name,import.meta.url))
const template=read('shell.gz')
if(createHash('sha256').update(template).digest('hex')!=='f778be3df45e188493cba5f09d55af75bae5b6fde37ef0c96716fc4237c56e40') throw Error('Invalid runtime')
const code=read('editor.js').toString()
if(/<\/script/i.test(code)) throw Error('Unexpected script delimiter')
const html=gunzipSync(template).toString().replace('__CLIENT__',()=>code)
if(!html.includes('connect-src blob: data:;') || !html.includes('showDirectoryPicker') ||
 /privateShelf|github_pat_|api[.]github[.]com|netlify[.](app|com)|cloud30|secretInput|私库/.test(html))
 throw Error('The local editor must not include online storage or sign-in')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
console.log('GitHub Pages build:',createHash('sha256').update(html).digest('hex'))
