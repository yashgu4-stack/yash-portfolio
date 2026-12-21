import {filterId} from '../lib/catalog.js'
import {routeMeta} from '../lib/profile.js'
export {default} from '../components/Portfolio.jsx'
import {pageContent} from '../lib/server.js'

export async function getServerSideProps({params,query}){
 const path='/'+(params?.route||[]).join('/')
 if(!routeMeta[path])return {notFound:true}
 return {props:{path,initialFilter:filterId(query.category),data:await pageContent()}}
}
