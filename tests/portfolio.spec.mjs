import {test,expect} from '@playwright/test'
const paths=['/','/about','/work','/experience','/skills','/contact']
const nav=['Home','About','Work','Experience','Skills','Contact']
test('all six pages have no page-wide overflow at guide widths',async({page})=>{
 test.setTimeout(60000)
 await page.route('https://i.ytimg.com/**',route=>route.abort())
 for(const width of [320,360,390,768,1024,1440,1920]){
  await page.setViewportSize({width,height:850})
  for(const path of paths){
   await page.goto(path,{waitUntil:'domcontentloaded'});await expect(page.locator('h1')).toBeVisible()
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
 }
 await page.setViewportSize({width:390,height:850});await page.goto('/')
 await page.getByRole('button',{name:'Open menu'}).click()
 await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link')).toHaveText([...nav,/Download Resume/])
 await page.getByRole('navigation',{name:'Main navigation'}).getByText('Work',{exact:true}).click()
 await expect(page).toHaveURL(/\/work$/)
})
test('category history and gallery placement',async({page})=>{
 await page.goto('/work')
 let ribbon=page.getByRole('navigation',{name:'Work categories'})
 await expect(ribbon.getByText('AI + Animation',{exact:true})).toHaveAttribute('aria-current','true')
 await ribbon.getByText('All',{exact:true}).click()
 await expect(page).toHaveURL(/category=all/)
 await expect(page.locator('.category-gallery')).toHaveCount(0)
 await page.goBack()
 await expect(ribbon.getByText('AI + Animation',{exact:true})).toHaveAttribute('aria-current','true')
})
const mockYT=`(()=>{window.__player=null;window.YT={Player:class{
 constructor(el,{events}){this.el=el;this.events=events;window.__player=this;setTimeout(()=>events.onReady({target:this}),20)}
 playVideo(){this.started=true;this.events.onStateChange({data:1})} seekTo(){} destroy(){this.el.remove()}
 }};window.onYouTubeIframeAPIReady?.()})()`
test('YouTube adapter advances same category, stops at the end, and restores focus',async({page})=>{
 await page.setViewportSize({width:360,height:800})
 await page.goto('/work')
 test.skip(await page.locator('.demo-banner').count()===0,'Run with DEMO_MODE=1')
 await page.route('https://www.youtube.com/iframe_api',route=>route.fulfill({contentType:'application/javascript',body:mockYT}))
 await page.route('https://www.youtube.com/embed/**',route=>route.fulfill({contentType:'text/html',body:'<p>Stub frame</p>'}))
 const gallery=page.getByLabel('AI + Animation gallery')
 const trigger=gallery.getByRole('button',{name:'Play API demo · sample 01'})
 await trigger.click()
 const dialog=page.getByRole('dialog')
 await expect(dialog).toBeVisible()
 await expect(dialog.locator('iframe')).toHaveCount(1)
 expect((await dialog.locator('iframe').boundingBox()).height).toBeGreaterThanOrEqual(200)
 await page.waitForFunction(()=>window.__player?.started)
 await page.evaluate(()=>{const former=window.__player;former.events.onStateChange({data:2});former.events.onStateChange({data:0});former.events.onStateChange({data:0});former.events.onError({data:150})})
 await expect(dialog.getByRole('heading')).toHaveText('Portrait layout · sample 02')
 await expect(dialog.getByText('The owner has disabled playback on other sites.')).toHaveCount(0)
 await expect(dialog.getByRole('button',{name:'Next →'})).toBeDisabled()
 await expect(dialog.locator('iframe')).toHaveCount(1)
 await page.waitForFunction(()=>window.__player?.started&&window.__player?.el?.src?.includes('aqz-KE-bpKQ'))
 await page.evaluate(()=>window.__player.events.onStateChange({data:0}))
 await expect(dialog.getByText('End of playlist.')).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(dialog).toHaveCount(0)
 await expect(trigger).toBeFocused()
 await expect(page).toHaveURL(/\/work$/)
})
test('contact endpoint rejects invalid submissions and unconfirmed sending',async({request,baseURL})=>{
 const headers={Origin:baseURL,'Content-Type':'application/json'}
 const wrong=await request.post('/api/contact',{headers:{...headers,Origin:'https://example.invalid'},data:{}})
 expect(wrong.status()).toBe(403)
 const invalid=await request.post('/api/contact',{headers,data:{email:'bad'}})
 expect(invalid.status()).toBe(400)
 expect((await invalid.json()).errors.email).toBeTruthy()
 const honest=await request.post('/api/contact',{headers,data:{name:'Test Sender',email:'test@example.com',subject:'Test',message:'Test inquiry'}})
 expect(honest.status()).toBe(503)
})
test('résumé is downloadable and admins require sign-in',async({request})=>{
 const resume=await request.get('/Yash-Gupta-Resume.pdf')
 expect(resume.status()).toBe(200)
 expect(resume.headers()['content-type']).toContain('application/pdf')
 const admin=await request.get('/api/admin/content')
 expect([401,404]).toContain(admin.status())
})

test('authorized CMS can validate and save content without exposing rights notes',async({request,baseURL})=>{
 test.skip(Boolean(process.env.E2E_URL),'Isolated local test state required')
 const auth='Basic '+Buffer.from('testowner:local-test-only-long-credential').toString('base64')
 const headers={Authorization:auth,Origin:baseURL,'Content-Type':'application/json'}
 const initial=await request.get('/api/admin/content',{headers})
 const current=await initial.json()
 const revision=initial.headers().etag
 expect(revision).toMatch(/^"[a-f0-9]{64}"$/)
 const protectedWrite={...headers,'If-Match':revision}
 expect((await request.put('/api/admin/content',{headers,data:current})).status()).toBe(428)
 const broken=await request.put('/api/admin/content',{headers:protectedWrite,data:{...current,videos:[{title:'Invalid'}]}})
 expect(broken.status()).toBe(400)
 const good=await request.put('/api/admin/content',{headers:protectedWrite,data:{...current,videos:[{id:'test-cms-1',title:'CMS verified item',youtubeId:'M7lc1UVf-VE',published:true,featured:true,categoryIds:['ai-animation'],aspectRatio:'16:9',rights:'PRIVATE RIGHTS MARKER'}]}})
 expect(good.status()).toBe(200)
 const live=await (await request.get('/work')).text()
 expect(live).toContain('CMS verified item')
 expect(live).not.toContain('PRIVATE RIGHTS MARKER')
 expect((await request.put('/api/admin/content',{headers:protectedWrite,data:current})).status()).toBe(409)
 expect((await request.put('/api/admin/content',{headers:{...headers,'If-Match':good.headers().etag},data:current})).status()).toBe(200)
})
test('all six public routes return server-rendered content',async({request})=>{
 for(const path of paths){
  const response=await request.get(path)
  expect(response.status()).toBe(200)
  expect(await response.text()).toMatch(/<h1[ >]/)
 }
 expect((await request.get('/not-a-portfolio-route')).status()).toBe(404)
})

test('blocked autoplay, native embed error, retry and route cleanup',async({page})=>{
 await page.route('https://www.youtube.com/iframe_api',route=>route.fulfill({contentType:'application/javascript',body:mockYT}))
 await page.route('https://www.youtube.com/embed/**',route=>route.fulfill({contentType:'text/html',body:'<p>Stub frame</p>'}))
 await page.goto('/')
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Work',exact:true}).click()
 await expect(page.getByRole('heading',{name:'My Work'})).toBeVisible()
 test.skip(await page.locator('.demo-banner').count()===0,'Requires demo fixture')
 await page.getByLabel('AI + Animation gallery').getByRole('button',{name:'Play API demo · sample 01'}).click()
 const dialog=page.getByRole('dialog')
 await page.waitForFunction(()=>window.__player?.started)
 await page.evaluate(()=>window.__player.events.onAutoplayBlocked({}))
 await expect(dialog.getByRole('button',{name:'Play video',exact:true})).toBeVisible()
 await dialog.getByRole('button',{name:'Play video',exact:true}).click()
 await expect(dialog.getByRole('button',{name:'Play video',exact:true})).toHaveCount(0)
 await page.evaluate(()=>window.__player.events.onError({data:150}))
 await expect(dialog.getByText('The owner has disabled playback on other sites.')).toBeVisible()
 await dialog.getByRole('button',{name:'Retry',exact:true}).click()
 await expect(dialog.locator('iframe')).toHaveCount(1)
 await dialog.getByLabel('Autoplay next').uncheck()
 await page.waitForFunction(()=>window.__player?.started)
 await page.evaluate(()=>window.__player.events.onStateChange({data:0}))
 await expect(dialog.getByText('Video finished.')).toBeVisible()
 await expect(dialog.getByText('1 / 2',{exact:true})).toBeVisible()
 await page.goBack()
 await expect(dialog).toHaveCount(0)
 await expect(page.locator('iframe')).toHaveCount(0)
})
test('preview is intentionally not indexed',async({request})=>{
 const h=await (await request.get('/')).text()
 expect(h).toContain('noindex,nofollow')
 expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /')
 expect((await request.get('/sitemap.xml')).status()).toBe(404)
})
test('WCAG A/AA automated checks on public pages and open player',async({page})=>{
 test.setTimeout(65000)
 const {default:AxeBuilder}=await import('@axe-core/playwright')
 await page.route('https://i.ytimg.com/**',route=>route.abort())
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:850})
  for(const path of paths){
   await page.goto(path,{waitUntil:'domcontentloaded'})
   const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
   expect(violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),path+' at '+width).toEqual([])
  }
 }
 await page.route('https://www.youtube.com/iframe_api',route=>route.fulfill({contentType:'application/javascript',body:mockYT}))
 await page.route('https://www.youtube.com/embed/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><head><title>Proof fixture</title></head><body><main>Video fixture</main></body></html>'}))
 await page.goto('/work')
 if(await page.locator('.demo-banner').count()){
  await page.getByLabel('AI + Animation gallery').getByRole('button',{name:'Play API demo · sample 01'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  expect(violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
 }
})
test('CMS media upload is authenticated and the supported asset is retrievable',async({request,baseURL})=>{
 test.skip(Boolean(process.env.E2E_URL),'Isolated local test state required')
 const data={kind:'photo',data:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jqioAAAAASUVORK5CYII='}
 const headers={Origin:baseURL,'Content-Type':'application/json'}
 expect((await request.post('/api/admin/upload',{headers,data})).status()).toBe(401)
 headers.Authorization='Basic '+Buffer.from('testowner:local-test-only-long-credential').toString('base64')
 const asset=await request.post('/api/admin/upload',{headers,data})
 expect(asset.status()).toBe(201)
 const served=await request.get((await asset.json()).url)
 expect(served.status()).toBe(200)
 expect(served.headers()['content-type']).toBe('image/png')
 expect(await served.body()).toEqual(Buffer.from(data.data,'base64'))
})

test('mobile deep link keeps selected category visible',async({page})=>{
 await page.setViewportSize({width:360,height:780})
 await page.goto('/work?category=intro-hooks')
 await page.locator('.ribbon').evaluate(row=>window.scrollBy(0,row.getBoundingClientRect().top-160))
 await expect(page.locator('.ribbon [aria-current]')).toBeInViewport({ratio:0.95})
})
test('blocked API keeps native controls and one frame on mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.route('https://www.youtube.com/iframe_api',r=>r.abort())
 await page.route('https://www.youtube.com/embed/**',r=>r.fulfill({contentType:'text/html',body:'Test embed'}))
 await page.goto('/work')
 await page.locator('.cover.center').click()
 const dialog=page.getByRole('dialog')
 await expect(dialog.getByText(/Automatic advance is unavailable/)).toBeVisible()
 const frame=dialog.locator('iframe')
 await expect(frame).toHaveAttribute('src',/controls=1/)
 const first=await frame.getAttribute('src')
 await dialog.getByRole('button',{name:/Next →/}).click()
 await expect(frame).toHaveCount(1)
 await expect(frame).not.toHaveAttribute('src',first)
 await page.keyboard.press('Escape')
 await expect(page.locator('iframe')).toHaveCount(0)
})

test('toolkit images and company responsibilities match the resume',async({page})=>{
 await page.goto('/skills')
 const icons=page.locator('.tool-grid img')
 await expect(icons).toHaveCount(13)
 await icons.evaluateAll(images=>Promise.all(images.map(image=>image.decode())))
 await page.goto('/experience')
 await expect(page.locator('.role-result')).toHaveCount(4)
 for(const card of await page.locator('.timeline details').all())if(await card.getAttribute('open')===null)await card.locator('summary').click()
 await expect(page.locator('details[open] .role-notes li')).toHaveCount(15)
 await expect(page.getByText(/three junior editors/)).toBeVisible()
})
test('mobile navigation dismisses on an outside click',async({page})=>{
 await page.setViewportSize({width:390,height:850})
 await page.goto('/skills')
 await page.getByRole('button',{name:'Open menu'}).click()
 await page.mouse.click(25,695)
 await expect(page.getByRole('button',{name:'Open menu'})).toBeVisible()
})

test('software marks and captions stay centered and impact figures fit',async({page})=>{
 for(const width of [320,390,768,1024,1536,1920]){
  await page.setViewportSize({width,height:900})
  await page.goto('/skills')
  const issues=await page.locator('.tool-grid li').evaluateAll(items=>items.flatMap(item=>{
   const card=item.getBoundingClientRect(), icon=item.firstElementChild.getBoundingClientRect(), caption=item.lastElementChild.getBoundingClientRect()
   const centered=box=>Math.abs(box.x+box.width/2-card.x-card.width/2)<1
   const fits=caption.bottom<card.bottom && item.scrollWidth<=item.clientWidth
   return centered(icon)&&centered(caption)&&fits&&icon.bottom<caption.top?[]:[item.innerText]
  }))
  expect(issues).toEqual([])
  await page.goto('/about')
  const fits=await page.locator('.impact strong').evaluateAll(nodes=>nodes.length===4&&nodes.every(n=>n.scrollWidth<=n.clientWidth&&getComputedStyle(n).letterSpacing==='normal'))
  expect(fits).toBe(true)
 }
})
