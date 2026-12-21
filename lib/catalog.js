export const categories = [
 ['ai-animation','AI + Animation'], ['manual-animation','Manual Animation'],
 ['explainer-shorts','Explainer Shorts'], ['green-screen-trailer','Green Screen & Trailer'],
 ['ads-promotions','Ads & Promotions'], ['intro-hooks','Hooks & Motivation']
].map(([id,label])=>({id,label}))
export const categoryLabel=id=>categories.find(x=>x.id===id)?.label ?? 'Showreel'
export const filterId=value=>value==='all'||categories.some(c=>c.id===value)?value:categories[0].id
export const youtubeId=value=>{
 if(typeof value!=='string')return null
 const raw=value.trim(), valid=/^[\w-]{11}$/
 if(valid.test(raw))return raw
 try {
  const u=new URL(raw), p=u.pathname.split('/').filter(Boolean)
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)return null
  const short=u.hostname==='youtu.be'
  const normal=['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)
  const privacy=['youtube-nocookie.com','www.youtube-nocookie.com'].includes(u.hostname)
  const candidate=short&&p.length===1?p[0]:normal&&u.pathname==='/watch'?u.searchParams.get('v'):
    p.length===2&&((normal&&['embed','shorts','live'].includes(p[0]))||(privacy&&p[0]==='embed'))?p[1]:null
  return candidate&&valid.test(candidate)?candidate:null
 } catch {return null}
}
export const published=videos=>videos.filter(v=>v.published&&(youtubeId(v.youtubeId)||/^[0-9]{6,12}$/.test(v.vimeoId))).sort((a,b)=>a.sortOrder-b.sortOrder||a.id.localeCompare(b.id))
export const featured=videos=>published(videos).filter(v=>v.featured).sort((a,b)=>a.featuredOrder-b.featuredOrder||a.sortOrder-b.sortOrder)
export const visible=(videos,filter)=>filter==='quick'?featured(videos):published(videos).filter(v=>filter==='all'||v.categoryIds.includes(filter))
export function sessionFor(videos, clicked, filter, specialQueues='same-category') {
 const options=filter==='showreel'?[clicked]:visible(videos,filter)
 const restricted=(filter==='quick'||filter==='all')&&specialQueues==='same-category'
 const queue=(restricted?options.filter(v=>v.categoryIds.includes(clicked.primaryCategoryId)):options).map(v=>({...v,categoryIds:[...v.categoryIds]}))
 const index=queue.findIndex(v=>v.id===clicked.id)
 return index<0?null:{queue,index}
}
export const nextIndex=(index,length,autoNext)=>autoNext&&index+1<length?index+1:null
