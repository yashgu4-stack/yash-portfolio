import {adminStatus,getContent,saveContent,contentRevision,validateContent,sameOrigin,rate} from '../../../lib/server.js'
export const config={api:{bodyParser:{sizeLimit:'2mb'}}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const auth=adminStatus(req)
 if(auth===404)return res.status(404).json({error:'Admin is not configured.'})
 if(auth===401){if(!rate(req,'admin',20,60000))return res.status(429).json({error:'Try again in a minute.'});res.setHeader('WWW-Authenticate','Basic realm="Portfolio CMS", charset="UTF-8"');return res.status(401).json({error:'Sign in first.'})}
 if(req.method==='GET'){const data=await getContent();res.setHeader('ETag',contentRevision(data));res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(JSON.stringify(data))}
 if(req.method!=='PUT'){res.setHeader('Allow','GET, PUT');return res.status(405).end()}
 if(!sameOrigin(req)||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).json({error:'Open the CMS from the configured SITE_URL.'})
 const match=req.headers['if-match']
 if(typeof match!=='string'||!/^"[a-f0-9]{64}"$/.test(match))return res.status(428).json({error:'Reload the CMS before saving.'})
 let clean
 try{clean=validateContent(req.body)}catch(e){return res.status(400).json({error:e.message})}
 try{const revision=await saveContent(clean,match);if(!revision)return res.status(409).json({error:'A newer version was saved. Export your current edits, then reload and reconcile them before saving.'});res.setHeader('ETag',revision);res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(JSON.stringify(clean))}catch{return res.status(500).json({error:'Content could not be saved. Check the server’s writable content directory.'})}
}
