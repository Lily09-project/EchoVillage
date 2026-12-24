'use strict'
// Keep gameplay predicates in the trusted local module. Only expose its text to authors.
const fs=require('node:fs')
const path=require('node:path')
const {bundle}=require('../Tide/pack.cjs')
const source=fs.readFileSync(path.join(__dirname,'../Tide/story.js'),'utf8')
const chapter=/^  \['([^']+)','([^']+)','([^']+)',/gm
const original=Array.from(source.matchAll(chapter),([,title,body,goal],id)=>({id,title,body,goal}))
if(original.length!==30)throw Error('島信原稿格式已變更，請檢查章節和條件。')
function compile(rows){
 if(!Array.isArray(rows)||rows.length!==original.length)throw Error('須保留所有章節')
 let next=0
 const story=source.replace(chapter,()=>{
  const row=rows[next]
  if(!row||row.id!==next||row.goal!==original[next].goal||Object.keys(row).length!==4)
   throw Error('不能變更順序、目標或欄位')
  next++
  const strings=[row.title,row.body,row.goal].map((value,i)=>{
   if(typeof value!=='string'||!value.trim()||value.length>(i===0?32:1200)||value.includes('\0'))
    throw Error('請檢查第 '+next+' 章字數')
   return JSON.stringify(value).replaceAll('<','\\u003c')
  })
  return '  ['+strings.join(',')+','
 })
 return bundle({'story.js':story})
}
if(require.main===module){
 const [mode,input,output]=process.argv.slice(2)
 if(mode==='export'&&input?.endsWith('.json')){
  fs.writeFileSync(input,JSON.stringify(original,null,2),{flag:'wx'})
 }else if(mode==='build'&&input?.endsWith('.json')&&output?.endsWith('.html')){
  if(fs.statSync(input).size>262144)throw Error('檔案過大')
  fs.writeFileSync(output,compile(JSON.parse(fs.readFileSync(input,'utf8'))),{flag:'wx'})
 }else throw Error('export letters.json 或 build letters.json preview.html')
}
module.exports={original,compile}
