'use strict'
// Only started via the local load harness. No production storage or external listener.
if(!process.send)throw Error('IPC required')
const app=require('./harbor.cjs').serve({dbPath:':memory:',limit:20000})
app.listen(0,'127.0.0.1',()=>process.send(app.address().port))
process.on('message',msg=>{if(msg==='rss')process.send(process.memoryUsage().rss)})
process.on('disconnect',()=>app.close())
