import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import Head from 'next/head'
import {name,routeMeta} from '../lib/profile.js'
const entries=Object.entries(routeMeta)
export function Resume({url,compact=false}){
 return url?<a className="btn secondary" href={url} download><span aria-hidden="true">↓</span> Download Resume</a>:
  !compact&&<button className="btn secondary" disabled title="The résumé PDF hasn’t been added yet."><span aria-hidden="true">↓</span> Download Resume</button>
}
export function Layout({path,settings,siteUrl,children,demo=false,indexable=false}){
 const [menu,setMenu]=useState(false)
 const previousPath=useRef(path), main=useRef(null)
 useEffect(()=>{if(previousPath.current!==path){previousPath.current=path;setMenu(false);main.current?.focus({preventScroll:true})}},[path])
 useEffect(()=>{
  if(!menu)return
  const key=e=>{if(e.key==='Escape'){setMenu(false);document.getElementById('menu-toggle')?.focus()}}
  const outside=e=>{if(!e.target.closest('#main-nav,#menu-toggle'))setMenu(false)}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',key)
  return ()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside)}
 },[menu])
 const [title,description]=routeMeta[path]
 const canonical=siteUrl?new URL(process.env.NEXT_PUBLIC_STATIC_SITE==="yes"?(path==="/"?"./":path.slice(1)+"/"):path,siteUrl).href:null
 const og=siteUrl?new URL(settings.portraitUrl||'og.png',siteUrl).href:null
 const schema={ '@context':'https://schema.org','@type':'Person',name,jobTitle:'Senior Video Editor and Motion Graphics Designer',...(siteUrl?{url:siteUrl}:{}),...(settings.socials.length?{sameAs:settings.socials.map(s=>s.url)}:{}) }
 const ld=JSON.stringify(schema).replace(/</g,'\\u003c')
 return <>
  <Head><title>{path==='/'?name+' | Video Editor & Motion Designer':title+' | '+name}</title><meta name="description" content={description}/><meta name="theme-color" content="#121212"/><link rel="icon" href={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/icon.svg"}/>{canonical&&<link rel="canonical" href={canonical}/>}<meta property="og:title" content={title+' | '+name}/><meta property="og:description" content={description}/>{canonical&&<meta property="og:url" content={canonical}/>}{og&&<meta property="og:image" content={og}/>}<meta property="og:type" content="website"/><meta name="twitter:card" content="summary_large_image"/>{!indexable&&<meta name="robots" content="noindex,nofollow"/>}{path==='/'&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld}}/>}</Head>
  <a className="skip" href="#main">Skip to content</a>
  <header className="header"><div className="wrap header-inner">
   <Link className="wordmark" aria-label="Yash Gupta, homepage" href="/" onClick={()=>setMenu(false)}><b>YASH</b> GUPTA<span/></Link>
   <button className="icon-button menu-toggle" id="menu-toggle" aria-label={menu?'Close menu':'Open menu'} aria-controls="main-nav" aria-expanded={menu} onClick={()=>setMenu(v=>!v)}>{menu?'×':'☰'}</button>
   <nav className={'main-nav '+(menu?'open':'')} id="main-nav" aria-label="Main navigation">{entries.map(([url,[label]])=><Link href={url} key={url} aria-current={path===url?'page':undefined} onClick={()=>setMenu(false)}>{label}</Link>)}<span className="mobile-resume"><Resume compact url={settings.resumeUrl}/></span></nav>
   <span className="header-resume"><Resume compact url={settings.resumeUrl}/></span>
  </div></header>
  {demo&&<div className="demo-banner" role="note">DEMO MODE · Sample clips are not portfolio work.</div>}
  <main className="wrap" id="main" tabIndex={-1} ref={main}>{children}</main>
  <footer className="footer wrap"><div className="footer-line"><span/><p>{settings.tagline==='Better Videos. Bigger Impact.'?<>Better Videos. <em>Bigger Impact.</em></>:settings.tagline}</p><span/></div><div className="footer-links"><Link href="/">{name}</Link><Link href="/contact">Contact</Link>{settings.socials.map(s=><a href={s.url} key={s.url} rel="noopener noreferrer">{s.label}</a>)}<Link href="/privacy">Privacy</Link></div></footer>
 </>
}
