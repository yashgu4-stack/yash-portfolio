import {mkdir,writeFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {join} from 'node:path'
import {adminStatus,sameOrigin,contentDir,rate} from '../../../lib/server.js'
export const config={api:{bodyParser:{sizeLimit:'9mb'}}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const auth=adminStatus(req)
 if(auth!==200)return res.status(auth).json({error:'Sign in to the CMS first.'})
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).end()}
 if(!sameOrigin(req)||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).json({error:'Open the CMS from SITE_URL.'})
 if(!rate(req,'upload',30,60000))return res.status(429).json({error:'Try again in a minute.'})
 const {data,kind}=req.body||{}
 if(typeof data!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(data)||!['photo','resume'].includes(kind))return res.status(400).json({error:'Invalid file.'})
 const b=Buffer.from(data,'base64')
 if(!b.length||b.length>6*1024*1024)return res.status(413).json({error:'Choose a file below 6 MB.'})
 const ext=kind==='resume'?(b.subarray(0,5).toString()==='%PDF-'?'pdf':''):
  b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))?'png':b[0]===255&&b[1]===216&&b[2]===255?'jpg':b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP'?'webp':''
 if(!ext)return res.status(415).json({error:'Use PDF for a résumé, or JPG, PNG or WebP for photos.'})
 const dir=join(contentDir(),'media'), filename=randomUUID()+'.'+ext
 try{await mkdir(dir,{recursive:true});await writeFile(join(dir,filename),b,{flag:'wx'});return res.status(201).json({url:'/api/media/'+filename})}
 catch{return res.status(500).json({error:'This server could not write the media file.'})}
}
