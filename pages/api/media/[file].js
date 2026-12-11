import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {contentDir} from '../../../lib/server.js'
export default async function handler(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end()}
 const file=req.query.file
 if(typeof file!=='string'||!/^([a-f0-9-]{36})\.(jpg|png|webp|pdf)$/.test(file))return res.status(404).end()
 try {
  const b=await readFile(join(contentDir(),'media',file)), ext=file.split('.').at(-1)
  res.setHeader('Content-Type',({jpg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf'})[ext])
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control','public, max-age=86400')
  if(ext==='pdf')res.setHeader('Content-Disposition','attachment; filename="Yash-Gupta-Resume.pdf"')
  res.setHeader('Content-Length',b.length)
  if(req.method==='HEAD')return res.status(200).end()
  return res.status(200).send(b)
 }catch{return res.status(404).end()}
}
