import {useEffect,useRef,useState} from 'react'
import {useRouter} from 'next/router'
import Link from 'next/link'
import {Layout,Resume} from '../components/Layout.jsx'
import {Gallery,QuickView,Ribbon} from '../components/Galleries.jsx'
import VideoModal from '../components/VideoModal.jsx'
import ContactForm from '../components/ContactForm.jsx'
import {filterId,sessionFor} from '../lib/catalog.js'
import {education,impact,name,roles,routeMeta,skills,tools} from '../lib/profile.js'
import {pageContent} from '../lib/server.js'

export async function getServerSideProps({params,query}){
 const path='/'+(params?.route||[]).join('/')
 if(!routeMeta[path])return {notFound:true}
 return {props:{path,initialFilter:filterId(query.category),data:await pageContent()}}
}
function Portrait({url}){
 return url?<div className="portrait photo"><img alt="Portrait of Yash Gupta" src={url} width="640" height="720" fetchPriority="high"/></div>:
  <div className="portrait typographic" aria-hidden="true"><div className="frame-mark tl"/><div className="frame-mark tr"/><div className="frame-mark bl"/><div className="frame-mark br"/><span>YG</span><small>YASH GUPTA / PORTFOLIO</small></div>
}
function Impact(){return <div className="impact" aria-label="Selected results">{impact.map(([value,label])=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>}
function SkillGrid(){return <div className="quad">{skills.map(([title,copy],i)=><article className="panel skill" key={title}><span className="mini-index">0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>}
function Intro({label,title,accent,copy}){return <header className="page-intro"><p className="eyebrow">{label}</p><h1>{title} <em>{accent}</em></h1>{copy&&<p className="lede">{copy}</p>}</header>}

export default function Portfolio({path,data,initialFilter}){
 const router=useRouter(), [session,setSession]=useState(null), sequence=useRef(0), positions=useRef({})
 const {settings,videos,siteUrl,contactEnabled,demo}=data
 const filter=router.isReady?filterId(router.query.category):initialFilter
 useEffect(()=>{
  const close=()=>setSession(null)
  router.events.on('routeChangeStart',close)
  return ()=>router.events.off('routeChangeStart',close)
 },[router.events])
 function play(v,mode){
  const next=sessionFor(videos,v,mode,settings.specialQueues)
  if(next)setSession({...next,key:++sequence.current})
 }
 function showreel(){
  if(settings.showreelId)play({id:'showreel',title:'Yash Gupta · Showreel',youtubeId:settings.showreelId,aspectRatio:'16:9',categoryIds:[],primaryCategoryId:''},'showreel')
 }
 return <Layout path={path} settings={settings} siteUrl={siteUrl} demo={demo}>
  {path==='/'&&<>
   <section className="hero">
    <div className="hero-copy"><p className="eyebrow">Creative portfolio</p><h1>YASH GUPTA<span>.</span></h1>
    <p className="hero-title">{settings.headline}</p><p className="hero-sub">{settings.subheadline}</p><p className="lede">{settings.summary}</p>
    <div className="buttons">{settings.showreelId?<button className="btn" onClick={showreel}><span aria-hidden="true">▶</span> View Showreel</button>:<Link href="/work" className="btn">Explore My Work <span aria-hidden="true">→</span></Link>}<Resume url={settings.resumeUrl}/></div></div>
    <Portrait url={settings.portraitUrl}/>
   </section>
   <Impact/>
   <div className="home-work"><Ribbon current="quick" home/><QuickView videos={videos} onPlay={play}/><Link className="btn secondary" href="/work?category=all">Explore All Work <span aria-hidden="true">→</span></Link></div>
  </>}
  {path==='/about'&&<>
   <section className="about-hero"><Portrait url={settings.portraitUrl}/><div><Intro label="About me" title="Creative" accent="Professional" copy="Senior Video Editor & Motion Graphics Designer with 6+ years of experience across FinTech, EdTech and digital marketing."/><p className="lede">I create performance-driven video and motion design, using generative AI where it helps the work. My workflow covers prompt engineering, text-to-video, image-to-video, storyboarding and AI-assisted post-production.</p><div className="buttons"><Link href="/work" className="btn">View Work</Link><Link href="/contact" className="btn secondary">Get in Touch</Link></div></div></section>
   <Impact/><section className="section-block"><h2>What I Do</h2><SkillGrid/></section>
   <section className="section-block"><h2>Education & Recognition</h2><div className="education">{education.map(([title,detail])=><article key={title} className="panel"><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
  </>}
  {path==='/work'&&<>
   <Intro label="Portfolio" title="My" accent="Work" copy="A selection of video editing, motion design and AI-assisted projects."/>
   <QuickView videos={videos} onPlay={play}/>
   <section className="section-block" aria-labelledby="category-title">
    <div className="section-head"><div><p className="eyebrow">Find a project</p><h2 id="category-title">Work Categories</h2></div></div>
    <Ribbon current={filter} onSelect={id=>router.push({pathname:'/work',query:{category:id}},undefined,{shallow:true,scroll:false})}/>
    <Gallery key={filter} videos={videos} filter={filter} onPlay={play} positions={positions}/>
   </section>
  </>}
  {path==='/experience'&&<>
   <Intro label="My journey" title="Work" accent="Experience" copy="Video editing, motion design and production across FinTech, EdTech and digital marketing."/>
   <div className="timeline">{roles.map(([org,company,dates,place,role,detail],i)=><article className="timeline-item" key={org}><div className="date"><strong>{dates}</strong><span>{place}</span></div><details className="panel" open={i===0?true:undefined}><summary><span><strong>{org}</strong>{company&&<small>{company}</small>}<span>{role}</span></span></summary><p>{detail}</p></details></article>)}</div>
   <section className="section-block"><h2>Selected Results</h2><Impact/></section>
  </>}
  {path==='/skills'&&<>
   <Intro label="My expertise" title="Skills &" accent="Tools" copy="The skills behind my editing, motion and generative AI work."/>
   <SkillGrid/><section className="section-block"><p className="eyebrow">Software & platforms</p><h2>My Toolkit</h2><ul className="tool-grid">{tools.map(t=><li key={t}>{t}</li>)}</ul></section>
  </>}
  {path==='/contact'&&<>
   <Intro label="Get in touch" title="Let’s Create" accent="Something Great." copy="Have a project, role or collaboration in mind? Tell me a little about it."/>
   <div className="contact-grid"><ContactForm enabled={contactEnabled} email={settings.email}/><section className="panel contact-panel"><h2>Contact Details</h2><dl className="contact-details"><div><dt>Email</dt><dd><a href={'mailto:'+settings.email}>{settings.email}</a></dd></div><div><dt>Phone</dt><dd><a href={'tel:'+settings.phone.replace(/[^+\d]/g,'')}>{settings.phone}</a></dd></div><div><dt>Location</dt><dd>{settings.location}</dd></div></dl>{settings.socials.length>0&&<><h3>Connect With Me</h3><div className="buttons">{settings.socials.map(s=><a className="btn secondary" rel="noopener noreferrer" key={s.url} href={s.url}>{s.label}</a>)}</div></>}</section></div>
  </>}
  {session&&<VideoModal key={session.key} session={session} onClose={()=>setSession(null)}/>}
 </Layout>
}
