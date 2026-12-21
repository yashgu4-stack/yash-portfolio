import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {randomUUID,timingSafeEqual,createHash} from 'node:crypto'
import seed from '../data/content.json' with {type:'json'}
import {categories,youtubeId,published} from './catalog.js'
export const contentDir=()=>resolve(/*turbopackIgnore: true*/ process.env.CONTENT_DIR||'content-store')
const entry=()=>join(contentDir(),'content.json')
export async function getContent(){
 try{return JSON.parse(await readFile(entry(),'utf8'))}
 catch(e){if(e.code==='ENOENT')return structuredClone(seed);throw e}
}
export const contentRevision=content=>'"'+createHash('sha256').update(JSON.stringify(content)).digest('hex')+'"'
export async function saveContent(content, expectedRevision){
 const state=globalThis.__yashContentWrites??={tail:Promise.resolve()}
 const task=state.tail.then(async()=>{
  const current=await getContent()
  if(contentRevision(current)!==expectedRevision)return null
  // Next.js requests share this writer in the documented single-instance setup.
  await mkdir(contentDir(),{recursive:true})
  const tmp=join(contentDir(),randomUUID()+'.tmp')
  try{
   await writeFile(tmp,JSON.stringify(content,null,2),{flag:'wx',mode:0o600})
   await rename(tmp,entry())
  }catch(e){await unlink(tmp).catch(()=>{});throw e}
  return contentRevision(content)
 })
 state.tail=task.catch(()=>{})
 return task
}
export const isIndexable=()=>process.env.SITE_INDEXABLE==='1'&&process.env.DEMO_MODE!=='1'&&siteOrigin().startsWith('https://')
export const isContactEnabled=()=>process.env.DEMO_MODE!=='1'&&!!(process.env.RESEND_API_KEY&&process.env.CONTACT_FROM&&process.env.CONTACT_TO)
const demoIds=['M7lc1UVf-VE','aqz-KE-bpKQ','ScMzIvxBSiE']
export async function pageContent(){
 const data=await getContent(), demo=process.env.DEMO_MODE==='1'&&process.env.SITE_INDEXABLE!=='1'&&!data.videos.length
 const demos=demo?demoIds.map((youtubeId,i)=>({
  id:'sample-'+i,title:['API demo · sample 01','Portrait layout · sample 02','Cross-category check · sample 03'][i],
  youtubeId,categoryIds:[categories[i===2?1:0].id], primaryCategoryId:categories[i===2?1:0].id,
  aspectRatio:i===1?'9:16':'16:9',published:true,featured:true,sortOrder:i,featuredOrder:i,isDemo:true,description:'Technical test asset. Not Yash Gupta’s work.'
 })):[]
 const videos=published(demo?demos:data.videos).map(({credits,rights,createdAt,updatedAt,...v})=>({...v,credits:credits||''}))
 return {settings:data.settings,videos,demo,siteUrl:siteOrigin()||null,indexable:isIndexable(),contactEnabled:isContactEnabled()}
}
const email=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/
const str=(v,max=180)=>typeof v==='string'?v.trim().slice(0,max):''
export function cleanUrl(value,{relative=true}={}){
 const s=str(value,800)
 if(!s)return ''
 if(relative&&/^\/(?!\/)[\w./-]+$/.test(s)&&!s.split('/').includes('..'))return s
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function validateContent(raw){
 if(!raw||!raw.settings||!Array.isArray(raw.videos))throw Error('Invalid content.')
 const input=raw.settings
 const s={}
 for(const k of ['headline','subheadline','summary','tagline','email','phone','location'])s[k]=str(input[k],k==='summary'?1400:200)
 if(!s.headline||!s.tagline||!email.test(s.email)||!/^\+?[\d ()-]{7,25}$/.test(s.phone))throw Error('Provide a headline, tagline, valid email and valid phone.')
 for(const k of ['portraitUrl','resumeUrl']){
  s[k]=cleanUrl(input[k]);if(input[k]&&!s[k])throw Error('Invalid asset URL.')
 }
 s.showreelId=youtubeId(input.showreelId)||''
 if(input.showreelId&&!s.showreelId)throw Error('Invalid showreel URL or ID.')
 const socials=Array.isArray(input.socials)?input.socials:[]
 if(socials.length>10)throw Error('Add up to 10 social links.')
 s.socials=socials.map((x,i)=>{
  const link={label:str(x?.label,40),url:cleanUrl(x?.url,{relative:false})}
  if(!link.label||!link.url)throw Error('Social link '+(i+1)+' needs a label and an HTTPS URL.')
  return link
 })
 if(new Set(s.socials.map(x=>x.url)).size!==s.socials.length)throw Error('Remove duplicate social URLs.')
 s.specialQueues=input.specialQueues==='tab-order'?'tab-order':'same-category'
 const existing=new Set(), sources=new Set()
 const now=new Date().toISOString()
 const videos=raw.videos.map((v,i)=>{
  const id=str(v?.id,70), title=str(v?.title), vm=/^[0-9]{6,12}$/.test(v?.vimeoId)?String(v.vimeoId):null, yt=vm?'vimeo-'+vm:youtubeId(v?.youtubeId), ids=[...new Set(Array.isArray(v?.categoryIds)?v.categoryIds:[])].filter(id=>categories.some(c=>c.id===id))
  if(!/^[a-zA-Z0-9_-]+$/.test(id)||!title||!yt||!ids.length)throw Error('Video '+(i+1)+': title, a valid YouTube URL and a category are required.')
  if(existing.has(id)||sources.has(yt))throw Error('Duplicate video: '+title)
  existing.add(id);sources.add(yt)
  const number=(n,fallback)=>n!==null&&n!==undefined&&n!==''&&Number.isSafeInteger(Number(n))&&Number(n)>=0&&Number(n)<=100000?Number(n):fallback
  const slug=str(v.slug,180)||title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||id
  const thumbnailUrl=cleanUrl(v.thumbnailUrl)
  if(v.thumbnailUrl&&!thumbnailUrl)throw Error('Invalid thumbnail URL: '+title)
  return {id,title,slug,youtubeId:vm?'':yt,...(vm?{vimeoId:vm}:{}),categoryIds:ids,primaryCategoryId:ids.includes(v.primaryCategoryId)?v.primaryCategoryId:ids[0],
    description:str(v.description,1400),thumbnailUrl,aspectRatio:v.aspectRatio==='9:16'?'9:16':'16:9',
    durationSeconds:v.durationSeconds?number(v.durationSeconds,null):null,featured:v.featured===true,featuredOrder:number(v.featuredOrder,i),
    sortOrder:number(v.sortOrder,i),published:v.published===true,credits:str(v.credits,300),rights:str(v.rights,300),
    createdAt:/^\d{4}-\d\d-\d\dT/.test(v.createdAt)?str(v.createdAt,32):now,updatedAt:now}
 })
 return {settings:s,videos}
}
export function siteOrigin(){
 try {
  const u=new URL(process.env.SITE_URL)
  if(u.username||u.password||u.pathname!=='/'||u.search||u.hash)return ''
  const localhost=['localhost','127.0.0.1','[::1]'].includes(u.hostname)
  return u.protocol==='https:'||(localhost&&u.protocol==='http:')?u.origin:''
 }catch{return ''}
}
export function sameOrigin(req){
 const origin=req.headers.origin
 if(!origin||req.headers['sec-fetch-site']==='cross-site')return false
 try {
  const u=new URL(origin), configured=siteOrigin()
  if(configured)return origin===configured
  return process.env.NODE_ENV!=='production'&&u.host===req.headers.host&&['http:','https:'].includes(u.protocol)
 } catch{return false}
}
export function adminStatus(req){
 const user=process.env.ADMIN_USER,pw=process.env.ADMIN_PASSWORD
 if(!user||user.includes(':')||!pw||pw.length<24)return 404
 const header=req.headers.authorization||''
 const actual=header.startsWith('Basic ')?Buffer.from(header.slice(6),'base64'):''
 const hash=v=>createHash('sha256').update(v).digest()
 return timingSafeEqual(hash(actual),hash(user+':'+pw))?200:401
}
export const rate=(req,key,limit,ms)=>{
 const map=globalThis.__portfolioLimits??=new Map()
 const header=process.env.TRUST_PROXY==='1'?(req.headers['x-forwarded-for']||'').split(',').at(-1).trim():''
 const addr=header||req.socket.remoteAddress||'unknown', id=key+':'+addr, now=Date.now()
 for(const [k,v] of map)if(v.exp<=now)map.delete(k)
 let v=map.get(id)
 if(!v){if(map.size>=10000)return false; map.set(id,v={n:0,exp:now+ms})}
 return ++v.n<=limit
}
export function validateContact(raw) {
 const limits={name:120,email:200,subject:160,message:3000}
 const data={},errors={}
 for(const [k,max] of Object.entries(limits)){
  const v=typeof raw?.[k]==='string'?raw[k].trim():''
  if(!v||v.length>max||(['name','email','subject'].includes(k)&&/[\r\n]/.test(v)))errors[k]='Enter a valid '+k+' (up to '+max+' characters).'
  data[k]=v
 }
 if(!email.test(data.email))errors.email='Enter a valid email address.'
 return {data,errors}
}
