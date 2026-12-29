'use strict'
// Only started via the local load harness. No production storage or external listener.
if(!process.send)throw Error('IPC required')
const app=require('./harbor.cjs').serve({dbPath:':memory:',limit:20000})
require('./test-listen.cjs').listenLocal(app).then(port=>process.send(port))
process.on('message',msg=>{if(msg==='rss')process.send(process.memoryUsage().rss)})
process.on('disconnect',()=>app.close())
