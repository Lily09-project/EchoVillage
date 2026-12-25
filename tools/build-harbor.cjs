'use strict'
const fs=require('node:fs')
const path=require('node:path')
const layout=require('./harbor-layout.js')
const harbor=require('../Tide/harbor.js')
const happenings=require('../Tide/happenings.js')
const {bundle}=require('../Tide/pack.cjs')

function build(rows){
 const error=layout.error(harbor,rows)
 if(error)throw Error(error)
 const source=fs.readFileSync(path.join(__dirname,'../Tide/harbor.js'),'utf8')
 const marker=' const blocked=new Set()'
 if(!source.includes(marker))throw Error('地圖格式變更，請更新打包工具')
 const positions=rows.map(([,x,y])=>[x,y])
 const setup=' '+JSON.stringify(positions)+'.forEach(([x,y],i)=>places[i].splice(1,2,x,y))'
 const custom=source.replace(marker,';\n'+setup+'\n'+marker)
 // Load only the local game module with validated integer coordinates.
 const vm=require('node:vm')
 const sandbox={module:{exports:{}},require:require('node:module').createRequire(require.resolve('../Tide/harbor.js'))}
 vm.runInNewContext(custom,sandbox)
 const instance=sandbox.module.exports
 const stops=rows.map(([name,x,y])=>({name,x,y}))
 for(let day=1;day<=7;day++)for(let period=0;period<3;period++)
  stops.push(...instance.roster(day,period))
 const checked=new Set()
 for(const {name,x,y} of stops){
  const tile=x+instance.size*y
  if(checked.has(tile))continue
  checked.add(tile)
  if(!instance.route(128,130,x,y).length)throw Error(name+'無法從廣場抵達')
 }
 // Every happening must be reachable, and must leave the way open to everywhere else.
 for(const [k,[title,[x,y]]] of happenings.list.entries()){
  const {shut,extra}=happenings.ground(k),changed=shut.length+extra.length
  instance.happen(k)
  for(const [name,a,b] of [[title,x,y],...(changed?[...rows,...instance.spots]:[])]){
   if(!instance.route(128,130,a,b).length)throw Error(title+'發生時，'+name+'無法從廣場抵達')
  }
 }
 instance.happen(-1)
 return bundle({'harbor.js':custom})
}
if(require.main===module){
 const input=process.argv[2],output=process.argv[3]
 if(!input||!output||!output.endsWith('.html'))throw Error('請指定輸入 JSON 和新 HTML 的路徑')
 if(fs.statSync(input).size>16384)throw Error('檔案過大')
 const page=build(JSON.parse(fs.readFileSync(input,'utf8')))
 fs.writeFileSync(output,page,{flag:'wx'})
}
module.exports={build}
