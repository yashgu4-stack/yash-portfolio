import test from 'node:test'
import assert from 'node:assert/strict'
import {categories,filterId,youtubeId,visible,sessionFor,nextIndex} from '../lib/catalog.js'
const [a,b]=categories.map(c=>c.id)
const videos=[
 {id:'a1',youtubeId:'AAAAAAAAAAA',categoryIds:[a],primaryCategoryId:a,sortOrder:1,featuredOrder:1,published:true,featured:true},
 {id:'b1',youtubeId:'BBBBBBBBBBB',categoryIds:[b],primaryCategoryId:b,sortOrder:2,featuredOrder:2,published:true,featured:true},
 {id:'a2',youtubeId:'CCCCCCCCCCC',categoryIds:[a],primaryCategoryId:a,sortOrder:3,featuredOrder:3,published:true,featured:true},
 {id:'draft',youtubeId:'DDDDDDDDDDD',categoryIds:[a],primaryCategoryId:a,sortOrder:0,published:false,featured:true},
 {id:'a3',youtubeId:'EEEEEEEEEEE',categoryIds:[a],primaryCategoryId:a,sortOrder:4,featuredOrder:4,published:true,featured:false}
]
const ids=clips=>clips.map(c=>c.id)
test('normalize supported links and reject lookalike hosts',()=>{
 for(const url of ['AAAAAAAAAAA','https://youtu.be/AAAAAAAAAAA?t=5','https://www.youtube.com/watch?v=AAAAAAAAAAA','https://m.youtube.com/shorts/AAAAAAAAAAA','https://www.youtube-nocookie.com/embed/AAAAAAAAAAA'])assert.equal(youtubeId(url),'AAAAAAAAAAA')
 for(const url of ['https://youtube.com.evil.invalid/watch?v=AAAAAAAAAAA','javascript:AAAAAAAAAAA','https://youtube-nocookie.com/watch?v=AAAAAAAAAAA','https://youtube.com:123/watch?v=AAAAAAAAAAA','https://user@youtube.com/watch?v=AAAAAAAAAAA','https://youtu.be/too-short','https://youtu.be/AAAAAAAAAAA/extra'])assert.equal(youtubeId(url),null)
})
test('visible list orders featured, category and All correctly',()=>{
 assert.equal(filterId(['all']),a)
 assert.equal(filterId('invalid'),a)
 assert.deepEqual(ids(visible(videos,a)),['a1','a2','a3'])
 assert.deepEqual(ids(visible(videos,'quick')),['a1','b1','a2'])
 assert.deepEqual(ids(visible(videos,'all')),['a1','b1','a2','a3'])
})
test('category queue is a snapshot and starts on clicked item',()=>{
 const state=sessionFor(videos,videos[2],a)
 assert.equal(state.index,1);assert.deepEqual(ids(state.queue),['a1','a2','a3'])
 assert.notEqual(state.queue[0],videos[0]);assert.notEqual(state.queue[0].categoryIds,videos[0].categoryIds)
 assert.equal(sessionFor(videos,videos[1],a),null)
})
test('All and Quick View stay in category unless tab order is enabled',()=>{
 assert.deepEqual(ids(sessionFor(videos,videos[0],'all').queue),['a1','a2','a3'])
 assert.deepEqual(ids(sessionFor(videos,videos[0],'quick').queue),['a1','a2'])
 assert.deepEqual(ids(sessionFor(videos,videos[0],'quick','tab-order').queue),['a1','b1','a2'])
})
test('showreel is standalone; disabled and completed queues never advance',()=>{
 assert.deepEqual(ids(sessionFor(videos,videos[0],'showreel').queue),['a1'])
 assert.equal(nextIndex(0,3,true),1)
 assert.equal(nextIndex(2,3,true),null)
 assert.equal(nextIndex(0,3,false),null)
})

import {validateContact,validateContent,contentRevision,cleanUrl} from '../lib/server.js'
import seed from '../data/content.json' with {type:'json'}
test('CMS keeps explicit valid social URLs and rejects malformed edits',()=>{
 const valid=structuredClone(seed)
 assert.deepEqual(validateContent(valid).settings.socials,seed.settings.socials)
 valid.settings.socials.push({label:'Broken',url:'not a URL'})
 assert.throws(()=>validateContent(valid),/HTTPS URL/)
 assert.equal(cleanUrl('/api/media/image.webp'),'/api/media/image.webp')
 assert.equal(cleanUrl('//example.invalid/image.webp'),'')
})
test('a content edit changes its revision; identical content does not',()=>{
 assert.equal(contentRevision(seed),contentRevision(structuredClone(seed)))
 const changed=structuredClone(seed);changed.settings.tagline+='!'
 assert.notEqual(contentRevision(seed),contentRevision(changed))
})
test('contact validation requires all fields and accepts a normal inquiry',()=>{
 assert.equal(Object.keys(validateContact({}).errors).length,4)
 const entry={name:'Jane Example',email:'jane@example.com',subject:'Portfolio inquiry',message:'A video production project.'}
 assert.deepEqual(validateContact(entry),{data:entry,errors:{}})
})
