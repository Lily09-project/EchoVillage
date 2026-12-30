// Run from the repository root with node --expose-gc quality/routes.cjs
const H=require('../Tide/harbor.js')
const {performance}=require('node:perf_hooks')
const {createHash}=require('node:crypto')
const targets=H.places.map(([,x,y])=>[x,y]).concat([[132,130],[128,213],[129,130]])
function batch(){
 return targets.map(([x,y])=>H.route(128,130,x,y))
}
for(let i=0;i<5;i++)batch()
global.gc?.()
const start=process.memoryUsage(),samples=[]
for(let i=0;i<30;i++){
 const t=performance.now()
 batch()
 samples.push(performance.now()-t)
}
const end=process.memoryUsage()
samples.sort((a,b)=>a-b)
console.log(JSON.stringify({routes:targets.length,rounds:samples.length,medianMs:samples[15],p95Ms:samples[28],heapDelta:end.heapUsed-start.heapUsed,arrayBufferDelta:end.arrayBuffers-start.arrayBuffers,routeDigest:createHash('sha256').update(JSON.stringify(batch())).digest('hex')}))
