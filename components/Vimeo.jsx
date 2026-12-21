import {useEffect,useRef} from 'react'

let loading
function loadSDK(){
 if(window.Vimeo?.Player)return Promise.resolve(window.Vimeo.Player)
 if(!loading) loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  const timer=setTimeout(fail,12000)
  function fail(){clearTimeout(timer);script.remove();reject(new Error('Vimeo controls unavailable'))}
  script.onload=()=>{clearTimeout(timer);window.Vimeo?.Player?resolve(window.Vimeo.Player):fail()}
  script.onerror=fail
  script.src='https://player.vimeo.com/api/player.js'
  document.head.append(script)
 }).catch(e=>{loading=null;throw e})
 return loading
}
export default function Vimeo({video,onEnded,onState,generation,valid}){
 const frame=useRef(null), callbacks=useRef({})
 callbacks.current={onEnded,onState}
 useEffect(()=>{
  let active=true, instance, ended=false
  const current=()=>active&&valid(generation)
  const report=(...args)=>{if(current())callbacks.current.onState(...args)}
  loadSDK().then(Player=>{
   if(!current())return
   instance=new Player(frame.current)
   instance.on('play',()=>{ended=false;report('playing')})
   instance.on('ended',()=>{if(current()&&!ended){ended=true;callbacks.current.onEnded()}})
   instance.on('error',()=>report('error','Vimeo could not play this video.'))
   instance.ready().then(()=>report('ready')).catch(()=>report('error','Check Vimeo playback permissions.'))
  }).catch(()=>report('manual'))
  return ()=>{active=false;for(const event of ['play','ended','error'])instance?.off(event)}
 },[generation,valid])
 return <iframe ref={frame} title={video.title+' · Vimeo video player'} src={'https://player.vimeo.com/video/'+video.vimeoId+'?quality=720p&autoplay=1&playsinline=1&dnt=1'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
}
