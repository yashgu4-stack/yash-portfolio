import {routeMeta} from '../../lib/profile.js'
import {published,filterId} from '../../lib/catalog.js'
import seed from '../../data/content.json'
export {default} from '../../components/Portfolio.jsx'
export function getStaticPaths(){
 return {paths:Object.keys(routeMeta).map(path=>({params:{route:path.split('/').filter(Boolean)}})),fallback:false}
}
export function getStaticProps({params}){
 const path='/'+(params?.route||[]).join('/')
 const asset=url=>url?.startsWith('/')?process.env.NEXT_PUBLIC_BASE_PATH+url:url
 const settings={...seed.settings,resumeUrl:asset(seed.settings.resumeUrl),portraitUrl:asset(seed.settings.portraitUrl)}
 const videos=published(seed.videos).map(({rights,createdAt,updatedAt,...v})=>({...v,thumbnailUrl:asset(v.thumbnailUrl)}))
 return {props:{path,initialFilter:filterId(''),data:{settings,videos,siteUrl:'https://yashgu4-stack.github.io/yash-portfolio/',contactEnabled:false,indexable:true,demo:false}}}
}
