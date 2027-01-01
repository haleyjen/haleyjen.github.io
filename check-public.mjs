import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'

const local=readFileSync('dist/index.html')
for (const path of ['/','/index.html']) {
  const url='https://haleyjen-jingye.netlify.app'+path
  let ok=false
  for(let attempt=0;attempt<3&&!ok;attempt++) {
    if(attempt)await pause(2000)
    const response=await fetch(url,{headers:{'cache-control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(25000)})
    const body=Buffer.from(await response.arrayBuffer())
    ok=response.status===200 && body.equals(local)
    if(!ok && response.status===200 && attempt===0){
      let start=0,end=0
      while(start<local.length && local[start]===body[start])start++
      while(end<local.length-start && local.at(-1-end)===body.at(-1-end))end++
      const extra=body.subarray(start,body.length-end).toString()
      console.log('Anonymous GET response shape',start,end,extra.length,'only addition:',start+end===local.length,extra.slice(0,260).replace(/[A-Za-z0-9_./:+-]{20,}/g,'[url or id]').replace(/[0-9]{4,}/g,'#'))
    }
    console.log('Anonymous GET',path,response.status,'bytes',body.length,'matches local build',ok)
  }
  assert.ok(ok,'Expected the standalone app at '+path)
}
