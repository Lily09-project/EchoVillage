'use strict'
// Bind test services in the dynamic range that Chromium and Node fetch can use.
const {randomInt}=require('node:crypto')

function listenLocal(app){
 return new Promise((resolve,reject)=>{
  let attempts=0
  const bind=()=>app.listen(randomInt(49152,65536),'127.0.0.1')
  const onError=error=>{
   if(['EADDRINUSE','EACCES'].includes(error.code)&&++attempts<16){bind();return}
   app.removeListener('listening',onListening)
   app.removeListener('error',onError)
   reject(error)
  }
  const onListening=()=>{
   app.removeListener('error',onError)
   resolve(app.address().port)
  }
  app.once('listening',onListening)
  app.on('error',onError)
  bind()
 })
}

module.exports={listenLocal}
