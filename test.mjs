import fs from 'node:fs'
import assert from 'node:assert/strict'
const elements={app:{},profile:{},msg:{}}
globalThis.document={getElementById:k=>elements[k],addEventListener(){}}
globalThis.window={config:null}
globalThis.confirm=()=>true
const source=fs.readFileSync('src/app.js','utf8')
await Function('assert','return (async()=>{'+source+`
await refresh()
assert.match(root.innerHTML,/Veritabanı/)
await act('join','d1')
await assert.rejects(act('join','d1'),e=>e.code==='23505')
await act('submit','o',{metin:'<script>'})
assert.match(root.innerHTML,/&lt;script&gt;/)
await act('switch','t')
await act('tab','Teslimler')
assert.match(root.innerHTML,/Puanı kaydet/)
await act('grade',subs[0].id,{puan:'0'})
await act('switch','a')
await act('remove','d0:s')
await act('switch','s')
await act('tab','Ödevler')
assert.doesNotMatch(root.innerHTML,/Kütüphane/)
await act('tab','Teslimler')
assert.match(root.innerHTML,/0 \\/ 100/)
console.log('Önizleme akışı başarılı')
})()`) (assert)
