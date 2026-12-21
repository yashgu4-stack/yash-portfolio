import Head from 'next/head'
import Link from 'next/link'
export default function Privacy(){
 return <main className="wrap standalone"><Head><title>Privacy | Yash Gupta</title><meta name="robots" content="noindex"/></Head><Link href="/">← Home</Link><h1>Privacy notice</h1><p>Email links open your email app. This static site has no contact database. Thumbnails and video embeds may load from YouTube and Vimeo. See <a href="https://vimeo.com/privacy">Vimeo’s privacy policy</a>. Google may process your playback and connection information under its <a href="https://policies.google.com/privacy">privacy policy</a>.</p></main>
}
