import {randomUUID} from 'node:crypto'
import {sameOrigin,rate,validateContact,isContactEnabled} from '../../lib/server.js'
export const config={api:{bodyParser:{sizeLimit:'16kb'}}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).end()}
 if(!sameOrigin(req)||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).json({error:'Submit the form from the website.'})
 if(!rate(req,'contact',5,600000))return res.status(429).json({error:'Too many attempts. Please try again later.'})
 if(typeof req.body?.website==='string'&&req.body.website.trim())return res.status(400).json({error:'Unable to submit this message.'})
 const {data,errors}=validateContact(req.body)
 if(Object.keys(errors).length)return res.status(400).json({errors})
 const {RESEND_API_KEY:key,CONTACT_FROM:from,CONTACT_TO:to}=process.env
 if(!isContactEnabled())return res.status(503).json({error:'The form is not configured yet. Please use the email link.'})
 try {
  const requestId=/^[\da-f-]{36}$/i.test(req.body.requestId||'')?req.body.requestId:randomUUID()
  const upstream=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':requestId},body:JSON.stringify({from,to:[to],reply_to:data.email,subject:'Portfolio inquiry: '+data.subject,text:'From: '+data.name+' <'+data.email+'>\n\n'+data.message}),signal:AbortSignal.timeout(9000)})
  if(!upstream.ok)throw Error('Provider failure')
  const receipt=await upstream.json()
  if(typeof receipt?.id!=='string'||!receipt.id)throw Error('Provider did not return a message ID')
  return res.status(200).json({ok:true})
 }catch{return res.status(502).json({error:'Email could not be confirmed. Retry or use the direct email link.'})}
}
