import Head from 'next/head'
import Link from 'next/link'
export default function NotFound(){return <main className="wrap standalone"><Head><title>Page not found | Yash Gupta</title><meta name="robots" content="noindex"/></Head><p className="eyebrow">404</p><h1>Page not found</h1><p>The page may have moved. You can go back to the portfolio or browse the work.</p><div className="buttons"><Link className="btn" href="/">Portfolio home</Link><Link className="btn secondary" href="/work">View Work</Link></div></main>}
