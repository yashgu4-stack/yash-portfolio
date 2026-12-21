import {cp,writeFile} from 'node:fs/promises'
await cp('public','pages-site/out',{recursive:true})
await writeFile('pages-site/out/.nojekyll','')
const root='https://yashgu4-stack.github.io/yash-portfolio/'
await writeFile('pages-site/out/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','about/','work/','experience/','skills/','contact/'].map(p=>'<url><loc>'+root+p+'</loc></url>').join('')+'</urlset>')
