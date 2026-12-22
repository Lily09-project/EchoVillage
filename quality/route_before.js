function baselineRoute(x,y){
 const start=[Math.round(p.x/4)*4,Math.round(p.y/4)*4]
 const queue=[start],seen=new Set(),dest=[x,y]
 let best=start
 for(let k=0;k<queue.length;k++){
  const u=queue[k]
  if(distance(u,dest)<distance(best,dest))best=u
  if(distance(best,dest)<3)break
  for(const [dx,dy] of [[4,0],[0,4],[-4,0],[0,-4]]){
   let a=u[0]+dx,b=u[1]+dy,key=a+b*500
   if(seen.has(key)||!walkable(a,b))continue
   seen.add(key);queue.push([a,b,u])
  }
 }
 let result=[]
 for(let step=best;step;step=step[2])result.push(step)
 return result
}
