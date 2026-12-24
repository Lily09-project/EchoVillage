// Bundle scripts for direct offline play without a server.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
function bundle(overrides={}){
 return read('index.html').replace(/<script src="([a-z]+\.js)"><\/script>/g,
  (_,file)=>'<script>\n'+(overrides[file]??read(file))+'\n</script>')
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'回聲村_潮燈祭.html'),bundle())
module.exports={bundle}
