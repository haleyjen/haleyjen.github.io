import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'

const local=readFileSync('dist/index.html')
for (const path of ['/jingye/','/jingye/index.html']) {
  let ok=false
  for (let attempt=0;attempt<15 && !ok;attempt++){
    if(attempt)await pause(4000)
    try {
      const resp=await fetch('https://haleyjen.github.io'+path,{headers:{'cache-control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(15000)})
      const bytes=Buffer.from(await resp.arrayBuffer())
      ok=resp.status===200 && bytes.equals(local)
      console.log('Anonymous GET',path,resp.status,'bytes',bytes.length,'exact release',ok)
    } catch(e){ console.log('Retrying after',e.name) }
  }
  assert.ok(ok,'Unexpected response at '+path)
}
