import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN})
const base='http://127.0.0.1:4194/yash-portfolio/'
try {
const page=await browser.newPage()
page.setDefaultTimeout(12000)
await page.route('https://**/*',r=>r.abort())
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.url())})
for(const width of [390,1440]){
 await page.setViewportSize({width,height:900})
 for(const path of ['','about/','work/?category=all','experience/','skills/','contact/','privacy/']){
  const response=await page.goto(base+path)
  assert.equal(response.status(),200)
  await page.waitForSelector('h1')
  if(path!=='privacy/'){
   const links=await page.locator('a[download]').evaluateAll(nodes=>nodes.map(a=>a.href))
   assert.ok(links.length && links.every(url=>url===base+'Yash_Gupta_Resume_2027.pdf'))
  }
  if(path===''){
   assert.match(await page.locator('.hero-sub').innerText(),/Creative Storytelling/)
   assert.equal(await page.locator('.impact strong').count(),4)
  }
  if(path==='experience/')assert.equal(await page.locator('.role-notes li').count(),15)
  if(path==='skills/'){
   assert.equal(await page.locator('.tool-grid img').count(),13)
   await page.locator('.tool-grid img').evaluateAll(nodes=>Promise.all(nodes.map(img=>img.decode())))
  }
  if(path===''||path==='about/'){
   const portrait=page.locator('.portrait.photo img')
   await portrait.evaluate(img=>img.decode())
   assert.ok(await portrait.evaluate(img=>img.naturalWidth>0))
  }
  if(path.startsWith('work')){
   await page.locator('.coverflow').hover()
   const first=await page.locator('.cover.center').innerText()
   await page.mouse.wheel(0,112)
   await page.waitForFunction(title=>document.querySelector('.cover.center').innerText!==title,first)
   assert.equal(await page.locator('.cover').count(),5)
   await page.locator('.cover.center').click()
   await page.waitForSelector('dialog iframe')
   assert.match(await page.locator('dialog iframe').getAttribute('src'),/autoplay=1/)
   await page.keyboard.press('Escape')
   const rail=page.locator('.gallery-viewport')
   await rail.hover()
   await page.mouse.wheel(0,165)
   await page.waitForFunction(()=>document.querySelector('.gallery-viewport').scrollLeft>0)
   const ends=await page.locator('.gallery-row').evaluateAll(rows=>rows.map(r=>r.lastElementChild.getBoundingClientRect().right))
   assert.ok(Math.abs(ends[0]-ends[1])<2)

   await page.waitForSelector('.all .gallery-row')
   assert.equal(await page.locator('.gallery-row button').count(),53)
   assert.equal(await page.locator('.gallery-row .vertical').count(),26)
   await page.locator('.gallery-row button').filter({hasText:'REEl-3_1'}).click()
   assert.match(await page.locator('dialog iframe').getAttribute('src'),/^https:\/\/player.vimeo.com\/video\/1252342485/)
   await page.keyboard.press('Escape')
   await page.locator('.ribbon a[href*="manual-animation"]').click()
   await page.waitForSelector('.category-gallery')
   await page.goBack()
   await page.waitForSelector('.all')
  }
  if(path==='contact/')assert.ok(await page.locator('a[href^="mailto:"]').count())
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log(width,path||'home',await page.locator('h1').first().innerText())
 }
}
const resume=await readFile('public/Yash_Gupta_Resume_2027.pdf')
for(const file of ['Yash-Gupta-Resume.pdf','Yash_Gupta_Resume_2027.pdf']){
 const response=await page.request.get(base+file)
 assert.equal(response.status(),200)
 assert.ok(resume.equals(await response.body()))
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
