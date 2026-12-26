'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const tools=path.resolve(__dirname,'../tools')
const html=fs.readFileSync(path.join(tools,'harbor-editor.html'),'utf8')
function load(source){
 const menu={selectedIndex:0,options:[],add(item){this.options.push(item);this.value=this.options[0].name}}
 const inputs=[{},{},{}]
 let pixels=0
 const elements={select:menu,output:{},canvas:{getContext:()=>({fillRect(){pixels++}})},'#place':{},'#undo':{},'#save':{}}
 const world=vm.createContext({structuredClone,Option:class{constructor(name){this.name=name}},
  document:{querySelector:key=>elements[key],querySelectorAll:()=>inputs}})
 for(const [,src,inline] of source.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  vm.runInContext(src?fs.readFileSync(path.resolve(tools,src),'utf8'):inline,world,{filename:src||'editor'})
 }
 return {menu,inputs,elements,pixels}
}
test('editor loads modules in page order, draws and undoes a move',()=>{
 assert.throws(()=>load(html.replace('<script src="../Tide/reserve.js"></script>','')),/Reserve is not defined/)
 const {menu,inputs,elements,pixels}=load(html)
 assert.equal(menu.options.length,17)
 assert.ok(pixels>=256*256)
 const before=inputs[0].value
 inputs[0].valueAsNumber=80;inputs[1].valueAsNumber=80
 elements['#place'].onclick()
 assert.equal(inputs[0].value,80)
 elements['#undo'].onclick()
 assert.equal(inputs[0].value,before)
})
