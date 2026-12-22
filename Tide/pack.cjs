// Bundle scripts for direct offline play without a server.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const page=read('index.html').replace(/<script src="([a-z]+\.js)"><\/script>/g,
 (_,file)=>'<script>\n'+read(file)+'\n</script>')
fs.writeFileSync(path.join(__dirname,'回聲村_潮燈祭.html'),page)
