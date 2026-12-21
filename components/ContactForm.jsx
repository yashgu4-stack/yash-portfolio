import {useRef,useState} from 'react'
import Link from 'next/link'
const fields=[['name','Your name','text',120,'name'],['email','Your email','email',200,'email'],['subject','Subject','text',160,'off'],['message','Your message','textarea',3000,'off']]
export default function ContactForm({enabled,email}){
 const [status,setStatus]=useState(''),[errors,setErrors]=useState({}),[sending,setSending]=useState(false)
 const id=useRef(null), lock=useRef(false), feedback=useRef(null)
 async function submit(e){
  e.preventDefault()
  const form=e.currentTarget;if(!form.reportValidity()||lock.current)return
  const payload=Object.fromEntries(new FormData(form))
  id.current??=window.crypto?.randomUUID?.()
  payload.requestId=id.current
  lock.current=true;setSending(true);setStatus('');setErrors({})
  try{
   const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
   const result=await res.json()
   if(!res.ok||!result.ok){
    setErrors(result.errors||{});setStatus(result.error||'Please review the highlighted fields.')
    const key=Object.keys(result.errors||{})[0];if(key)form.elements[key]?.focus()
   }else{form.reset();id.current=null;setStatus('Thanks. Your message was sent.');feedback.current?.focus()}
  }catch{setStatus('Delivery could not be confirmed. Try again or email me directly.')}
  finally{lock.current=false;setSending(false)}
 }
 if(process.env.NEXT_PUBLIC_STATIC_SITE==="yes")return <section className="panel contact-panel"><h2>Start a conversation</h2><p>Share your brief, preferred format and timeline. I’ll reply by email.</p><a className="btn" href={"mailto:"+email}>Email Yash ↗</a></section>
 return <section className="panel contact-panel"><h2>Send a message</h2>
  {!enabled&&<p className="muted">The form isn’t connected yet. You can <a href={'mailto:'+email}>email me directly</a>.</p>}
  <form className="contact-form" onSubmit={submit} onChange={()=>{if(!lock.current)id.current=null}}>
   <div className="form-grid">{fields.map(([id,label,type,max,auto])=>{
    const props={name:id,id,required:true,maxLength:max,autoComplete:auto,'aria-invalid':errors[id]?true:undefined,'aria-describedby':errors[id]?id+'-error':undefined}
    return <label htmlFor={id} key={id} className={id==='name'||id==='email'?'':'full'}>{label}{type==='textarea'?<textarea {...props} rows={5}/>:<input {...props} type={type}/>}
    {errors[id]&&<small className="form-error" id={id+'-error'}>{errors[id]}</small>}</label>
   })}</div>
   <div className="trap" aria-hidden="true"><label>Leave blank<input name="website" autoComplete="off" tabIndex={-1}/></label></div>
   <p className="form-privacy">I’ll use these details to respond to your inquiry. <Link href="/privacy">Privacy notice</Link></p>
   <button className="btn" type="submit" disabled={!enabled||sending}>{sending?'Sending…':'Send Message'}</button>
   <p role="status" ref={feedback} tabIndex={-1}>{status}</p>
  </form>
 </section>
}
