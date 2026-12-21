import {useEffect,useRef} from 'react'

// Consume vertical motion only while this strip can move. Leave zoom and page edges native.
export default function useWheel(ref,active,step){
 const callback=useRef(step)
 callback.current=step
 useEffect(()=>{
  const el=ref.current
  if(!el||!active)return
  let sum=0,last=0,moved=-Infinity
  function wheel(e){
   if(e.ctrlKey||e.metaKey||e.defaultPrevented||!e.cancelable)return
   const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
   if(horizontal&&!callback.current)return
   const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?36:e.deltaMode===2?el.clientWidth:1)
   if(!delta)return
   if(callback.current){
    const now=performance.now()
    if(now-last>180||sum*delta<0)sum=0
    last=now
    sum+=delta
    if(Math.abs(sum)>=32&&now-moved>170){
     if(!callback.current(Math.sign(sum)))return
     moved=now
     sum=0
    }
   }else{
    const room=el.scrollWidth-el.clientWidth
    if(delta<0?el.scrollLeft<=1:el.scrollLeft>=room-1)return
    el.scrollLeft+=delta
   }
   e.preventDefault()
  }
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>el.removeEventListener('wheel',wheel)
 },[ref,active])
}
