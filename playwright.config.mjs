import {defineConfig} from '@playwright/test'
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
const external=process.env.E2E_URL
const local='http://localhost:4207'
const demo=process.env.E2E_DEMO!== '0'
const dir=mkdtempSync(join(tmpdir(),'portfolio-test-'))
if(demo)writeFileSync(join(dir,'content.json'),JSON.stringify({...JSON.parse(readFileSync('data/content.json')),videos:[]}))
export const adminUser='testowner'
export const adminPass='local-test-only-long-credential'
export default defineConfig({
 testDir:'./tests',testMatch:'*.spec.mjs',workers:1,timeout:24000,
 use:{baseURL:external||local,launchOptions:process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}},
 webServer:external?undefined:{command:'npm run start -- -H localhost -p 4207',url:local,reuseExistingServer:false,timeout:20000,env:{
  SITE_URL:local,DEMO_MODE:demo?'1':'0',ADMIN_USER:adminUser,ADMIN_PASSWORD:adminPass,CONTENT_DIR:dir,RESEND_API_KEY:'',CONTACT_FROM:''
 }}
})
