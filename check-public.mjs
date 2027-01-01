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
    // Netlify can append a single public project badge after the entire HTML.
    const suffix=body.subarray(local.length).toString().trim()
    const badge=/^<script async src="[^"<>]+\?variant=public" data-nf-variant="public" [^<>]*><\/script>$/.test(suffix)
    const matches=body.subarray(0,local.length).equals(local)
    const csp=response.headers.get('content-security-policy')||''
    console.log('Anonymous GET payload equals app',matches,'public badge',badge,'tail bytes',suffix.length)
    ok=response.status===200 && matches && (!suffix||badge) && csp.includes("connect-src blob: data:") && csp.includes("script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:")
    console.log('Anonymous GET',path,response.status,'bytes',body.length,'matches local build',ok)
  }
  assert.ok(ok,'Expected the standalone app at '+path)
}
