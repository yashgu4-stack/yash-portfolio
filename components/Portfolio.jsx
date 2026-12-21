import icons from '../lib/toolIcons.js'
import {useEffect,useRef,useState} from 'react'
import {useRouter} from 'next/router'
import Link from 'next/link'
import {Layout,Resume} from '../components/Layout.jsx'
import {Gallery,QuickView,Ribbon} from '../components/Galleries.jsx'
import VideoModal from '../components/VideoModal.jsx'
import ContactForm from '../components/ContactForm.jsx'
import {filterId,sessionFor} from '../lib/catalog.js'
import {education,impact,name,roles,routeMeta,skills,toolGroups,professionalSummary} from '../lib/profile.js'
function Portrait({url}){
 return url?<div className="portrait photo"><img alt="Portrait of Yash Gupta" src={url} width="1254" height="1254" fetchPriority="high"/></div>:
  <div className="portrait typographic" aria-hidden="true"><div className="frame-mark tl"/><div className="frame-mark tr"/><div className="frame-mark bl"/><div className="frame-mark br"/><span>YG</span><small>YASH GUPTA / PORTFOLIO</small></div>
}
function Impact(){return <div className="impact" aria-label="Selected results">{impact.map(([value,label])=><div key={label}><strong>{value.replace('–',' – ')}</strong><span>{label}</span></div>)}</div>}
// The PDF logos have different amounts of whitespace. Fit the visible mark to a common square.
const logoBounds={
 'Premiere Pro':[48,53.5,74], 'After Effects':[61,53.5,74],
 'Adobe Photoshop':[50.5,53.5,76], 'Adobe Illustrator':[30,52.5,57],
 'Higgsfield AI':[54,53.5,76], Runway:[49.5,53,94], ElevenLabs:[46.5,55.5,83],
 'Google Flow':[50,50,98], MiniMax:[50,50,118], HeyGen:[50,50,104],
 ChatGPT:[49.5,53,94], Claude:[52,54,65], Gemini:[53,54.5,90]
}
function ToolLogo({name}){
 const [x,y,size]=logoBounds[name]||[50,50,100]
 return <span className="tool-logo" data-name={name}><img src={icons[name]} alt="" style={{width:10000/size+'%',transform:'translate(-'+x+'%,-'+y+'%)'}}/></span>
}
function SkillGrid(){return <div className="quad">{skills.map(([title,copy],i)=><article className="panel skill" key={title}><span className="mini-index">0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>}
function Intro({label,title,accent,copy}){return <header className="page-intro"><p className="eyebrow">{label}</p><h1>{title} <em>{accent}</em></h1>{copy&&<p className="lede">{copy}</p>}</header>}

export default function Portfolio({path,data,initialFilter}){
 const router=useRouter(), [session,setSession]=useState(null), sequence=useRef(0), positions=useRef({})
 const {settings,videos,siteUrl,contactEnabled,demo,indexable}=data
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
 return <Layout path={path} settings={settings} siteUrl={siteUrl} demo={demo} indexable={indexable}>
  {path==='/'&&<>
   <section className="hero">
    <div className="hero-copy"><p className="eyebrow">Creative professional</p><h1>YASH GUPTA<span>.</span></h1>
    <p className="hero-title">{settings.headline}</p><p className="hero-sub">{settings.subheadline}</p><p className="lede">{settings.summary}</p>
    <div className="buttons">{settings.showreelId?<button className="btn" onClick={showreel}><span aria-hidden="true">▶</span> View Showreel</button>:<Link href="/work" className="btn">Explore My Work <span aria-hidden="true">→</span></Link>}<Resume url={settings.resumeUrl}/></div></div>
    <Portrait url={settings.portraitUrl}/>
   </section>
   <Impact/>
   <div className="home-work"><Ribbon current="quick" home/><QuickView videos={videos} onPlay={play}/><Link className="btn secondary" href="/work?category=all#categories">Explore All Work <span aria-hidden="true">→</span></Link></div>
  </>}
  {path==='/about'&&<>
   <section className="about-hero"><Portrait url={settings.portraitUrl}/><div><Intro label="About me" title="Creative" accent="Professional" copy={professionalSummary}/><div className="buttons"><Link href="/work" className="btn">View Work</Link><Link href="/contact" className="btn secondary">Get in Touch</Link></div></div></section>
   <Impact/><section className="section-block"><h2>What I Do</h2><SkillGrid/></section>
   <section className="section-block"><h2>Education & Recognition</h2><div className="education">{education.map(([title,detail])=><article key={title} className="panel"><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
  </>}
  {path==='/work'&&<>
   <Intro label="Portfolio" title="My" accent="Work" copy="Browse performance ads, brand films, product explainers, animation and educational videos. Select any thumbnail to watch here."/>
   <QuickView videos={videos} onPlay={play}/>
   <section className="section-block" id="categories" aria-labelledby="category-title">
    <div className="section-head"><div><p className="eyebrow">Find a project</p><h2 id="category-title">Work Categories</h2></div></div>
    <Ribbon current={filter} onSelect={id=>{if(id!==filter)void router.push({pathname:'/work',query:{category:id}},undefined,{shallow:true,scroll:false})}}/>
    <Gallery key={filter} videos={videos} filter={filter} onPlay={play} positions={positions}/>
   </section>
  </>}
  {path==='/experience'&&<>
   <Intro label="My journey" title="Work" accent="Experience" copy="6+ years across four companies, from educational videos in Kota to FinTech campaigns in Jaipur."/>
   <div className="timeline">{roles.map(([org,company,dates,place,role,highlight,detail],i)=><article className="timeline-item" key={org}><div className="date"><strong>{dates}</strong><span>{place}</span></div><details className="panel" open={i===0?true:undefined}><summary><span><strong>{org}</strong>{company&&<small>{company}</small>}<span>{role}</span><b className="role-result">{highlight}</b></span></summary><ul className="role-notes">{detail.map(line=><li key={line}>{line}</li>)}</ul></details></article>)}</div>
   <section className="section-block"><h2>Selected Impact</h2><Impact/></section>
  </>}
  {path==='/skills'&&<>
   <Intro label="My expertise" title="Skills &" accent="Tools" copy="From storyboards and motion design to sound, color and campaign testing."/>
   <SkillGrid/><section className="section-block"><h2>Tools & Technologies</h2>{toolGroups.map(([group,names])=><div className="tool-group" key={group}><h3>{group}</h3><ul className="tool-grid">{names.map(t=><li key={t}><ToolLogo name={t}/><span>{t}</span></li>)}</ul></div>)}</section>
  </>}
  {path==='/contact'&&<>
   <Intro label="Get in touch" title="Let’s Create" accent="Something Great." copy="For projects, collaborations or creative roles, reach me by email, phone or LinkedIn."/>
   <div className="contact-grid"><ContactForm enabled={contactEnabled} email={settings.email}/><section className="panel contact-panel"><h2>Contact Details</h2><dl className="contact-details"><div><dt>Email</dt><dd><a href={'mailto:'+settings.email}>{settings.email}</a></dd></div><div><dt>Phone</dt><dd><a href={'tel:'+settings.phone.replace(/[^+\d]/g,'')}>{settings.phone}</a></dd></div><div><dt>Location</dt><dd>{settings.location}</dd></div></dl>{settings.socials.length>0&&<><h3>Connect With Me</h3><div className="buttons">{settings.socials.map(s=><a className="btn secondary" rel="noopener noreferrer" key={s.url} href={s.url}>{s.label}</a>)}</div></>}</section></div>
  </>}
  {['/experience','/skills'].includes(path)&&<div className="buttons journey-links"><Link className="btn" href="/work?category=all#categories">Browse All Projects →</Link><Link className="btn secondary" href="/contact">Contact Me</Link></div>}
  {session&&<VideoModal key={session.key} session={session} onClose={()=>setSession(null)}/>}
 </Layout>
}
