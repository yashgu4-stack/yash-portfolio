import {siteOrigin} from '../lib/server.js'
export default function Robots(){return null}
export function getServerSideProps({res}){
 const site=siteOrigin()
 res.setHeader('Content-Type','text/plain; charset=utf-8')
 res.end('User-agent: *\n'+(process.env.DEMO_MODE==='1'?'Disallow: /\n':'Disallow: /admin\nDisallow: /api/\n'+(site?'Sitemap: '+site+'/sitemap.xml\n':'')))
 return {props:{}}
}
