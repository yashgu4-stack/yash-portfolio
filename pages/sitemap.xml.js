import {routeMeta} from '../lib/profile.js'
import {siteOrigin} from '../lib/server.js'
export default function Sitemap(){return null}
export function getServerSideProps({res}){
 const site=siteOrigin()
 if(!site||process.env.DEMO_MODE==='1'){res.statusCode=404;res.end();return {props:{}}}
 res.setHeader('Content-Type','application/xml; charset=utf-8')
 res.end('<?xml version="1.0" encoding="UTF-8"?>'+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...Object.keys(routeMeta),'/privacy'].map(p=>'<url><loc>'+site+p+'</loc></url>').join('')+'</urlset>')
 return {props:{}}
}
