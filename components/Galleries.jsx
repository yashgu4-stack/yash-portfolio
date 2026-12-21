import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {categories,categoryLabel,visible} from '../lib/catalog.js'
const filters=[{id:'all',label:'All'},...categories]
export const workUrl=id=>'/work?category='+encodeURIComponent(id)
export function Ribbon({current,home=false,onSelect}){
 const ribbon=useRef(null)
 useEffect(()=>{
  const row=ribbon.current, active=row?.querySelector('[aria-current]')
  if(!active)return
  const a=active.getBoundingClientRect(), r=row.getBoundingClientRect()
  if(a.left<r.left||a.right>r.right)row.scrollLeft+=a.left-r.left-(r.width-a.width)/2
 },[current])
 const items=home?[{id:'quick',label:'Quick View'},...filters]:filters
 return <nav ref={ribbon} className="ribbon" aria-label={home?'Explore work':'Work categories'}>{items.map(x=>
  <Link key={x.id} href={x.id==='quick'?'#quick-view':workUrl(x.id)} aria-current={current===x.id?'true':undefined} onClick={e=>{if(onSelect&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){e.preventDefault();onSelect(x.id)}}}>{x.label}</Link>
 )}</nav>
}
function length(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
export function Card({video,onClick,center=true,eager=false,style,className=''}){
 const fallback=video.vimeoId?video.thumbnailUrl:'https://i.ytimg.com/vi/'+video.youtubeId+'/hqdefault.jpg'
 const [failed,setFailed]=useState({})
 const poster=video.thumbnailUrl&&!failed[video.thumbnailUrl]?video.thumbnailUrl:fallback
 const [loaded,setLoaded]=useState('')
 const portrait=video.aspectRatio==='9:16'
 const generated=!video.vimeoId&&poster===fallback
 return <button className={'work-card '+className} style={style} onClick={onClick}>
  <span className="sr-only">{center?'Play ':'Center '} </span>
  <span className={'poster '+(loaded===poster?'loaded':'')} style={{aspectRatio:portrait?'9/16':'16/9'}}>
   {!failed[poster]&&<img key={poster} src={poster} srcSet={generated?'https://i.ytimg.com/vi/'+video.youtubeId+'/mqdefault.jpg 320w, '+fallback+' 480w':undefined}
    sizes={generated?(portrait?'(max-width: 767px) 150px, 240px':'(max-width: 767px) 300px, 480px'):undefined}
    alt="" loading={eager?'eager':'lazy'} decoding="async" width={portrait?270:480} height={portrait?480:270}
    onLoad={()=>setLoaded(poster)} onError={()=>setFailed(old=>({...old,[poster]:true}))}/>}
   {center&&<span className="play" aria-hidden="true">▶</span>}
   {Number.isInteger(video.durationSeconds)&&video.durationSeconds>0&&<span className="duration">{length(video.durationSeconds)}</span>}
  </span>
  <span className="card-meta"><strong>{video.title}</strong><small>{video.isDemo?'DEMO · ':''}{categoryLabel(video.primaryCategoryId)}</small></span>
 </button>
}
const emptyCopy={quick:'Featured videos will appear here once they’re added.',all:'Videos will appear here once they’re published.'}
export function QuickView({videos,onPlay}){
 const clips=visible(videos,'quick'), [ix,setIx]=useState(0), start=useRef(null), suppressed=useRef(0)
 const index=Math.min(ix,Math.max(0,clips.length-1))
 function go(i){setIx(Math.max(0,Math.min(clips.length-1,i)))}
 function swipe(e){
  if(start.current===null)return
  const dx=e.changedTouches[0].clientX-start.current;start.current=null
  if(Math.abs(dx)>45){suppressed.current=Date.now()+450;go(index+(dx<0?1:-1))}
 }
 return <section id="quick-view" className="section-block" aria-labelledby="quick-title">
  <div className="section-head"><div><p className="eyebrow">Selected projects</p><h2 id="quick-title">Quick View</h2></div>{clips.length>1&&<div className="arrows"><button className="icon-button" disabled={index===0} onClick={()=>go(index-1)} aria-label="Previous featured video">←</button><button className="icon-button" disabled={index>=clips.length-1} onClick={()=>go(index+1)} aria-label="Next featured video">→</button></div>}</div>
  {!clips.length?<div className="empty"><span aria-hidden="true">◇</span><p>{emptyCopy.quick}</p></div>:<>
   <div className="coverflow" tabIndex={0} aria-label="Featured carousel" onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}}} onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchCancel={()=>{start.current=null}} onTouchEnd={swipe}>
    {clips.map((v,i)=>Math.abs(i-index)<=2&&<Card key={v.id} video={v} eager={true} center={i===index} className={'cover '+(i===index?'center':'side')+(Math.abs(i-index)>1?' outer':'')} style={{'--offset':i-index,'--distance':Math.abs(i-index),'--angle':(i===index?0:i<index?16:-16)+'deg','--scale':[1,.82,.65][Math.abs(i-index)],zIndex:3-Math.abs(i-index)}} onClick={()=>{if(Date.now()>suppressed.current)i===index?onPlay(v,'quick'):go(i)}}/>)}
   </div>
   <div className="dots" aria-label="Featured video position">{clips.length<=12?clips.map((v,i)=><button key={v.id} aria-label={'Feature '+v.title} aria-current={i===index?'true':undefined} onClick={()=>go(i)}/>):<span>{index+1} / {clips.length}</span>}</div>
  </>}
 </section>
}
export function Gallery({videos,filter,onPlay,positions}){
 const clips=visible(videos,filter)
 const [limit,setLimit]=useState(()=>Math.max(60,positions.current[filter]?.limit||0))
 const [edges,setEdges]=useState({start:true,end:true})
 const rail=useRef(null)
 useEffect(()=>{
  const el=rail.current
  if(!el)return
  el.scrollLeft=positions.current[filter]?.left||0
  const update=()=>setEdges({start:el.scrollLeft<3,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-3})
  update();const ro=new ResizeObserver(update)
  ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild)
  el.addEventListener('scroll',update,{passive:true})
  return ()=>{ro.disconnect();el.removeEventListener('scroll',update)}
 },[filter,positions,clips.length])
 const scroll=dir=>rail.current?.scrollBy({left:dir*rail.current.clientWidth*.72,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 const display=clips.slice(0,limit)
 return clips.length?<div className={'gallery-panel '+(filter==='all'?'all':'category-gallery')}>
   <div className="gallery-bar"><p>{clips.length} {clips.length===1?'video':'videos'}</p><div className="arrows"><button className="icon-button" aria-label="Scroll gallery left" disabled={edges.start} onClick={()=>scroll(-1)}>←</button><button className="icon-button" aria-label="Scroll gallery right" disabled={edges.end} onClick={()=>scroll(1)}>→</button></div></div>
   <div className="gallery-viewport" ref={rail} tabIndex={0} aria-label={filter==='all'?'All video collage':categoryLabel(filter)+' gallery'} onKeyDown={e=>{if(e.target===e.currentTarget&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();scroll(e.key==='ArrowLeft'?-1:1)}}} onScroll={e=>{positions.current[filter]={left:e.currentTarget.scrollLeft,limit}}}>
    <div className="gallery-grid">{[0,1].map(row=><div className="gallery-row" key={row}>{display.filter((_,i)=>i%2===row).map(v=><Card key={v.id} video={v} className={v.aspectRatio==='9:16'?'vertical':'wide'} onClick={()=>onPlay(v,filter)}/>)}</div>)}</div>
   </div>
   {clips.length>limit&&<button className="btn secondary" onClick={()=>{positions.current[filter]={left:rail.current?.scrollLeft||0,limit:limit+48};setLimit(limit+48)}}>Load more videos</button>}
  </div>:<div className="empty" role="status"><span aria-hidden="true">◇</span><p>{emptyCopy[filter]||'No published videos in this category yet.'}</p></div>
}
