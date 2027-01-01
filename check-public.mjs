import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'

const local=readFileSync('dist/index.html')
for (const path of ['/','/index.html']) {
  const url='https://haleyjen-jingye.netlify.app'+path
  let ok=false
  for(let attempt=0;attempt<3&&!ok;attempt++) {
    if(attempt)await pause(4000)
    const response=await fetch(url,{headers:{'cache-control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(25000)})
    const body=Buffer.from(await response.arrayBuffer())
    ok=response.status===200 && body.equals(local)
    console.log('Anonymous GET',path,response.status,'bytes',body.length,'matches local build',ok)
  }
  assert.ok(ok,'Expected the standalone app at '+path)
}
