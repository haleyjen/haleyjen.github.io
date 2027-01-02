import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const read=name=>readFileSync(new URL('./'+name,import.meta.url))
const template=read('shell.gz')
if(createHash('sha256').update(template).digest('hex')!=='0190c648030786fec2ecc96df288a7f82b92790934c4770d6f4b8e9222d46003') throw Error('Invalid runtime')
const code=read('storage.js')+'\n'+read('editor.js')
if(/<\/script/i.test(code)) throw Error('Unexpected script delimiter')
const html=gunzipSync(template).toString().replace('__CLIENT__',()=>code).replace('__STYLE__',()=>read('shelf.css').toString())
if(!html.includes('id="privateShelf"')||!html.includes('https://api.github.com')||/netlify\.(app|com)|github_pat_[\w]{20}/i.test(html)) throw Error('Unexpected dependency or credential')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
console.log('GitHub Pages build:',createHash('sha256').update(html).digest('hex'))
