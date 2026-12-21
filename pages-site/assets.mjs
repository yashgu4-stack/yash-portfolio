import {cp,writeFile} from 'node:fs/promises'
await cp('public','pages-site/out',{recursive:true})
await writeFile('pages-site/out/.nojekyll','')
