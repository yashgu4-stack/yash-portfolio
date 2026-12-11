import {useEffect,useRef,useState} from 'react'
import {getYouTube,playerError} from '../lib/youtube.js'
import {categoryLabel,nextIndex} from '../lib/catalog.js'

function YouTube({video,onEnded,onState,player}){
 const mount=useRef(null), callbacks=useRef(null)
 callbacks.current={onEnded,onState}
 useEffect(()=>{
  let active=true, api, played=false, ended=false, timeout
  const root=mount.current
  const url=new URL('https://www.youtube.com/embed/'+video.youtubeId)
  Object.entries({enablejsapi:1,playsinline:1,controls:1,rel:0,origin:window.location.origin}).forEach(([k,v])=>url.searchParams.set(k,v))
  const report=(...args)=>{if(active)callbacks.current.onState(...args)}
  getYouTube().then(YT=>{
   if(!active)return
   const frame=document.createElement('iframe')
   frame.title=video.title+' · YouTube video player'
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
   frame.allowFullscreen=true
   frame.referrerPolicy='strict-origin-when-cross-origin'
   frame.src=url.href
   root.replaceChildren(frame)
   timeout=setTimeout(()=>report('error','The video player timed out. Please retry.'),16000)
   api=new YT.Player(frame,{events:{
    onReady:({target})=>{if(!active)return;clearTimeout(timeout);player.current=target;report('ready');target.playVideo()},
    onAutoplayBlocked:()=>report('blocked'),
    onError:({data})=>{clearTimeout(timeout);report('error',playerError(data))},
    onStateChange:({data})=>{
     if(!active)return
     if(data===1){played=true;ended=false; report('playing')}
     if(data===0&&played&&!ended){ended=true;callbacks.current.onEnded()}
    }
   }})
  }).catch(e=>report('error',e.message))
  return ()=>{active=false;clearTimeout(timeout);if(player.current===api)player.current=null;api?.destroy?.();root.replaceChildren()}
 },[video.youtubeId,video.title,player])
 return <div className="iframe-host" ref={mount}/>
}

export default function VideoModal({session,onClose}){
 const dialog=useRef(null), close=useRef(null), player=useRef(null)
 const [index,setIndex]=useState(session.index), [attempt,setAttempt]=useState(0), [auto,setAuto]=useState(true)
 const [status,setStatus]=useState('loading'), [error,setError]=useState('')
 const {queue}=session, video=queue[index]
 useEffect(()=>{
  const trigger=document.activeElement, prev=document.body.style.overflow, node=dialog.current
  node.showModal();document.body.style.overflow='hidden';close.current.focus()
  return ()=>{if(node.open)node.close();document.body.style.overflow=prev;if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})}
 },[])
 function change(i){setStatus('loading');setError('');setIndex(i)}
 function ended(){
  const next=nextIndex(index,queue.length,auto)
  if(next!==null)change(next)
  else setStatus(index===queue.length-1?'finished':'ended')
 }
 function state(value,msg){setStatus(value);setError(msg??'')}
 function retry(){setStatus('loading');setError('');setAttempt(x=>x+1)}
 function manual(replay=false){
  if(!player.current){retry();return}
  if(replay)player.current.seekTo(0,true)
  player.current.playVideo()
 }
 return <dialog className="video-dialog" aria-labelledby="video-title" ref={dialog} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}>
  <div className="dialog-inner">
   <div className="dialog-head"><div><p className="eyebrow">{categoryLabel(video.primaryCategoryId)}{video.isDemo?' · Demo':''}</p><h2 id="video-title">{video.title}</h2></div><button className="icon-button" ref={close} onClick={onClose} aria-label="Close video">×</button></div>
   <div className={'video-frame '+(video.aspectRatio==='9:16'?'portrait':'landscape')}>
    <YouTube key={index+':'+attempt} video={video} onEnded={ended} onState={state} player={player}/>
   </div>
   <div className="video-status" aria-live="polite">
    {status==='loading'&&<span>Loading player…</span>}
    {status==='blocked'&&<><span>Your browser paused automatic playback.</span> <button className="btn small" onClick={()=>manual()}>Play video</button></>}
    {status==='error'&&<><span>{error}</span> <button className="btn small" onClick={retry}>Retry</button>{index+1<queue.length&&<button className="btn secondary small" onClick={()=>change(index+1)}>Skip</button>}</>}
    {(status==='finished'||status==='ended')&&<><span>{status==='finished'?'End of playlist.':'Video finished.'}</span> <button className="btn small" onClick={()=>manual(true)}>Replay</button></>}
   </div>
   <div className="queue"><button className="btn secondary small" disabled={index===0} onClick={()=>change(index-1)}>← Previous</button>
    <span>{index+1} / {queue.length}</span>{queue.length>1&&<label className="switch"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> Autoplay next</label>}
    <button className="btn secondary small" disabled={index>=queue.length-1} onClick={()=>change(index+1)}>Next →</button></div>
   <p className="embed-notice">Videos are played through YouTube. Its player may show branding, links or ads.</p>
  </div>
 </dialog>
}
