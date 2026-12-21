import Vimeo from './Vimeo.jsx'
import {useEffect,useRef,useState} from 'react'
import {getYouTube,playerError} from '../lib/youtube.js'
import {categoryLabel,nextIndex} from '../lib/catalog.js'

function YouTube({video,generation,valid,onEnded,onState,player}){
 const mount=useRef(null), callbacks=useRef(null)
 callbacks.current={onEnded,onState}
 useEffect(()=>{
  let alive=true, api, played=false, ended=false, readyTimer, playTimer
  const root=mount.current, current=()=>alive&&valid(generation)
  const report=(...args)=>{if(current())callbacks.current.onState(...args)}
  const clear=()=>{clearTimeout(readyTimer);clearTimeout(playTimer)}
  const destroy=()=>{try{api?.destroy?.()}catch{}root.replaceChildren()}
  getYouTube().catch(()=>null).then(YT=>{
   if(!current())return
   const url=new URL('https://www.youtube.com/embed/'+video.youtubeId)
   for(const [k,v] of Object.entries({enablejsapi:1,playsinline:1,controls:1,rel:0,origin:window.location.origin}))url.searchParams.set(k,v)
   const frame=document.createElement('iframe')
   frame.title=video.title+' · YouTube video player'
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
   frame.allowFullscreen=true
   frame.referrerPolicy='strict-origin-when-cross-origin'
   if(!YT)url.searchParams.delete('enablejsapi')
   frame.src=url.href
   root.replaceChildren(frame)
   if(!YT){report('manual');return}
   readyTimer=setTimeout(()=>report('error','The video player timed out. Please retry.'),16000)
   api=new YT.Player(frame,{events:{
    onReady:({target})=>{
     if(!current())return
     clearTimeout(readyTimer)
     player.current=target;report('ready')
     target.playVideo()
     playTimer=setTimeout(()=>{
      if(current()&&!played&&[-1,5].includes(target.getPlayerState?.()))report('blocked')
     },3500)
    },
    onAutoplayBlocked:()=>{clearTimeout(playTimer);report('blocked')},
    onError:({data})=>{clear();report('error',playerError(data))},
    onStateChange:({data})=>{
     if(!current())return
     if(data===1){clearTimeout(playTimer);played=true;ended=false;report('playing')}
     if(data===0&&played&&!ended){ended=true;callbacks.current.onEnded()}
    }
   }})
  }).catch(e=>{if(!current())return;clear();destroy();report('error',e.message||'Could not start the video player.')})
  return ()=>{alive=false;clear();if(player.current===api)player.current=null;destroy()}
 },[video.youtubeId,video.title,generation,player,valid])
 return <div className="iframe-host" ref={mount}/>
}

export default function VideoModal({session,onClose}){
 const dialog=useRef(null), close=useRef(null), player=useRef(null)
 const revision=useRef(0), closed=useRef(false), validity=useRef(g=>!closed.current&&revision.current===g)
 const [position,setPosition]=useState({index:session.index,generation:0}), [auto,setAuto]=useState(true)
 const autoLatest=useRef(true)
 const [status,setStatus]=useState('loading'), [error,setError]=useState('')
 const {queue}=session, {index,generation}=position, video=queue[index], Embed=video.vimeoId?Vimeo:YouTube
 useEffect(()=>{
  const trigger=document.activeElement, prev=document.body.style.overflow, node=dialog.current
  closed.current=false
  node.showModal();document.body.style.overflow='hidden';close.current.focus({preventScroll:true})
  return ()=>{closed.current=true;if(node.open)node.close();document.body.style.overflow=prev;if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})}
 },[])
 function stop(){closed.current=true;revision.current++;onClose()}
 function change(i){
  if(i<0||i>=queue.length||closed.current)return
  player.current?.pauseVideo?.()
  const next=++revision.current
  setStatus('loading');setError('');setPosition({index:i,generation:next})
 }
 function ended(){
  if(!validity.current(generation))return
  const next=nextIndex(index,queue.length,autoLatest.current)
  if(next!==null)change(next)
  else setStatus(index===queue.length-1?'finished':'ended')
 }
 function state(value,msg){setStatus(value);setError(msg??'')}
 function manual(replay=false){
  if(!player.current){change(index);return}
  if(replay)player.current.seekTo(0,true)
  player.current.playVideo()
 }
 return <dialog className="video-dialog" aria-labelledby="video-title" ref={dialog} onCancel={e=>{e.preventDefault();stop()}} onClick={e=>{if(e.target===dialog.current)stop()}}>
  <div className="dialog-inner">
   <div className="dialog-head"><div><p className="eyebrow">{categoryLabel(video.primaryCategoryId)}{video.isDemo?' · Demo':''}</p><h2 id="video-title">{video.title}</h2></div><button className="icon-button" ref={close} onClick={stop} aria-label="Close video">×</button></div>
   <div className={'video-frame '+(video.aspectRatio==='9:16'?'portrait':'landscape')}>
    <Embed key={generation} video={video} generation={generation} valid={validity.current} onEnded={ended} onState={state} player={player}/>
   </div>
   <div className="video-status" role="status">
    {status==='loading'&&<span>Loading player…</span>}
    {status==='manual'&&<><span>Use the player controls to play. Automatic advance is unavailable.</span> <button className="btn small" onClick={()=>change(index)}>Retry controls</button></>}
    {status==='blocked'&&<><span>Your browser paused automatic playback.</span> <button className="btn small" onClick={()=>manual()}>Play video</button></>}
    {status==='error'&&<><span>{error}</span> <button className="btn small" onClick={()=>change(index)}>Retry</button>{index+1<queue.length&&<button className="btn secondary small" onClick={()=>change(index+1)}>Skip</button>}</>}
    {(status==='finished'||status==='ended')&&<><span>{status==='finished'?'End of playlist.':'Video finished.'}</span> <button className="btn small" onClick={()=>manual(true)}>Replay</button></>}
   </div>
   <div className="queue"><button className="btn secondary small" disabled={index===0} onClick={()=>change(index-1)}>← Previous</button>
    <span aria-label={'Video '+(index+1)+' of '+queue.length}>{index+1} / {queue.length}</span>{queue.length>1&&status!=='manual'&&<label className="switch"><input type="checkbox" checked={auto} onChange={e=>{autoLatest.current=e.target.checked;setAuto(e.target.checked)}}/> Autoplay next</label>}
    <button className="btn secondary small" disabled={index>=queue.length-1} onClick={()=>change(index+1)}>Next →</button></div>
   <p className="embed-notice">Playback by {video.vimeoId?'Vimeo':'YouTube'}. The player may show branding, links or ads.</p>
  </div>
 </dialog>
}
