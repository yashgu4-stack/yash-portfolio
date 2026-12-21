import {useState} from 'react'
import Head from 'next/head'
import Link from 'next/link'
import {categories,youtubeId} from '../lib/catalog.js'
import {getContent,contentRevision,adminStatus,rate} from '../lib/server.js'
export async function getServerSideProps({req,res}){
 res.setHeader('Cache-Control','no-store')
 const auth=adminStatus(req)
 if(auth===404)return {notFound:true}
 if(auth===401){
  if(rate(req,'admin-page',15,60000)){res.statusCode=401;res.setHeader('WWW-Authenticate','Basic realm="Portfolio CMS", charset="UTF-8"')}
  else res.statusCode=429
  return {props:{initial:null}}
 }
 const initial=await getContent()
 return {props:{initial,revision:contentRevision(initial)}}
}
const settingsFields=[['headline','Headline'],['subheadline','Subheadline'],['summary','Summary'],['tagline','Tagline'],['email','Public email'],['phone','Public phone'],['location','Location'],['portraitUrl','Portrait URL'],['resumeUrl','Résumé URL'],['showreelId','Showreel URL or ID']]
const videoFields=[['title','Title'],['youtubeId','YouTube URL or ID'],['description','Description'],['thumbnailUrl','Thumbnail URL'],['durationSeconds','Duration (seconds)','number'],['sortOrder','Gallery order','number'],['featuredOrder','Featured order','number'],['credits','Credits'],['rights','Rights notes (private)']]
function saveDownload(data){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='portfolio-content-backup.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),900)
}
function toBase64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(file)})}
export default function Admin({initial,revision:initialRevision}){
 const [revision,setRevision]=useState(initialRevision)
 const [data,setData]=useState(initial),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[preview,setPreview]=useState(null),[remove,setRemove]=useState(null),[dirty,setDirty]=useState(false)
 if(!data)return <main className="wrap standalone"><h1>Portfolio CMS</h1><p>Sign in with your administrator credentials before editing.</p><Link href="/">Return to portfolio</Link></main>
 const settings=(key,value)=>{setDirty(true);setData(d=>({...d,settings:{...d.settings,[key]:value}}))}
 const video=(id,key,value)=>{setDirty(true);setData(d=>({...d,videos:d.videos.map(v=>v.id===id?{...v,[key]:value}:v)}))}
 const add=()=>{setDirty(true);setData(d=>({...d,videos:[{id:crypto.randomUUID(),title:'',youtubeId:'',categoryIds:[categories[0].id],primaryCategoryId:categories[0].id,aspectRatio:'16:9',sortOrder:d.videos.length,featuredOrder:d.videos.length,published:false,featured:false},...d.videos]}))}
 async function upload(file,kind,set){
  if(!file)return
  if(file.size>6*1024*1024){setStatus('Choose a file below 6 MB.');return}
  setBusy(true);setStatus('Uploading…')
  try{
   const r=await fetch('/api/admin/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:await toBase64(file),kind})})
   const j=await r.json();if(!r.ok)throw Error(j.error)
   set(j.url);setStatus('Uploaded. Save your changes to use the file.')
  }catch(e){setStatus(e.message||'Upload failed.')}finally{setBusy(false)}
 }
 async function save(e){
  e.preventDefault();setBusy(true);setStatus('Saving…')
  try{
   const r=await fetch('/api/admin/content',{method:'PUT',headers:{'Content-Type':'application/json','If-Match':revision},body:JSON.stringify(data)})
   const j=await r.json();if(!r.ok)throw Error(j.error)
   setData(j);setRevision(r.headers.get('ETag'));setDirty(false);setStatus('Changes saved.')
  }catch(e){setStatus(e.message||'Could not save.')}finally{setBusy(false)}
 }
 return <main className="wrap standalone admin"><Head><title>Portfolio CMS</title><meta name="robots" content="noindex,nofollow"/></Head>
  <p><Link href="/">← Portfolio</Link></p><h1>Portfolio CMS</h1><p>Manage profile assets and the video catalog. Draft videos stay off the site.</p>
  <form onSubmit={save}>
   <div className="admin-actions"><button className="btn" type="submit" disabled={busy||!dirty}>Save changes</button><button className="btn secondary" type="button" onClick={()=>saveDownload(data)}>Export JSON</button><span role="status">{status}</span></div>
   <fieldset disabled={busy} className="panel admin-fields"><legend>Profile settings</legend>
    <div className="form-grid">{settingsFields.map(([id,label])=><label key={id}>{label}{id==='summary'?<textarea rows={3} value={data.settings[id]} onChange={e=>settings(id,e.target.value)}/>:<input value={data.settings[id]} onChange={e=>settings(id,e.target.value)}/>}</label>)}
    <label>Upload portrait<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e.target.files[0],'photo',url=>settings('portraitUrl',url))}/></label>
    <label>Upload résumé<input type="file" accept="application/pdf" onChange={e=>upload(e.target.files[0],'resume',url=>settings('resumeUrl',url))}/></label>
    <label>All / Quick View autoplay<select value={data.settings.specialQueues} onChange={e=>settings('specialQueues',e.target.value)}><option value="same-category">Stay in the clicked video's category</option><option value="tab-order">Follow gallery order (may cross categories)</option></select></label>
    <label>Verified social links (one per line: label | URL)<textarea rows={3} defaultValue={data.settings.socials.map(s=>s.label+' | '+s.url).join('\n')} onChange={e=>settings('socials',e.target.value.split('\n').filter(s=>s.trim()).map(s=>{const [label,url='']=s.split('|');return {label:label.trim(),url:url.trim()}}))}/></label></div>
   </fieldset>
   <div className="section-head"><h2>Video catalog ({data.videos.length})</h2><button className="btn secondary" type="button" onClick={add} disabled={busy}>+ Add video</button></div>
   {data.videos.map(v=><fieldset className="panel admin-fields" disabled={busy} key={v.id}><legend>{v.title||'New video'} {v.published?'· Published':'· Draft'}</legend>
    <div className="form-grid">{videoFields.filter(([key])=>!v.vimeoId||key!=='youtubeId').map(([id,label,type])=><label key={id}>{label}<input type={type||'text'} min={type==='number'?0:undefined} value={v[id]??''} onChange={e=>video(v.id,id,e.target.value)} required={['title','youtubeId'].includes(id)}/></label>)}
    <label>Orientation<select value={v.aspectRatio} onChange={e=>video(v.id,'aspectRatio',e.target.value)}><option>16:9</option><option>9:16</option></select></label>
    <label>Primary category<select value={v.categoryIds.includes(v.primaryCategoryId)?v.primaryCategoryId:(v.categoryIds[0]||'')} onChange={e=>video(v.id,'primaryCategoryId',e.target.value)}>{v.categoryIds.map(id=><option key={id} value={id}>{categories.find(c=>c.id===id)?.label}</option>)}</select></label>
    <label>Upload thumbnail<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e.target.files[0],'photo',url=>video(v.id,'thumbnailUrl',url))}/></label></div>
    <div className="admin-checks">{categories.map(c=><label key={c.id}><input type="checkbox" checked={v.categoryIds.includes(c.id)} onChange={e=>video(v.id,'categoryIds',e.target.checked?[...v.categoryIds,c.id]:v.categoryIds.filter(id=>id!==c.id))}/>{c.label}</label>)}</div>
    <div className="admin-checks">{['published','featured'].map(k=><label key={k}><input type="checkbox" checked={v[k]} onChange={e=>video(v.id,k,e.target.checked)}/>{k==='published'?'Published':'Featured in Quick View'}</label>)}</div>
    <div className="buttons"><button className="btn secondary small" type="button" disabled={!youtubeId(v.youtubeId)} onClick={()=>setPreview(preview===v.id?null:v.id)}>{preview===v.id?'Close preview':'Preview embed'}</button>
    {remove!==v.id?<button className="btn secondary small" type="button" onClick={()=>setRemove(v.id)}>Delete…</button>:<><span>Delete this record on save?</span><button type="button" className="btn small" onClick={()=>{setData(d=>({...d,videos:d.videos.filter(x=>x.id!==v.id)}));setDirty(true);setRemove(null)}}>Confirm deletion</button><button className="btn secondary small" type="button" onClick={()=>setRemove(null)}>Cancel</button></>}</div>
    {preview===v.id&&youtubeId(v.youtubeId)&&<div className={'video-frame '+(v.aspectRatio==='9:16'?'portrait':'landscape')}><iframe title={'Preview '+v.title} src={'https://www.youtube.com/embed/'+youtubeId(v.youtubeId)+'?playsinline=1'} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>}
   </fieldset>)}
  </form>
 </main>
}
