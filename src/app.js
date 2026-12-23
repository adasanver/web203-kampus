const $=id=>document.getElementById(id), root=$('app'), bar=$('profile'), msg=$('msg')
const roles={ogrenci:'Öğrenci',ogretmen:'Öğretmen',yonetici:'Yönetici'}
const tables=['kullanicilar','dersler','kayitlar','odevler','teslimler']
const demo=!window.config, files=new Map()
let db,uid='s',tab='Dersler',me,users,courses,regs,tasks,subs
const day=n=>new Date(Date.now()+n*86400000).toISOString()
const data=[
 [{id:'s',ad:'Deniz',soyad:'Aydın',rol:'ogrenci'},{id:'t',ad:'Ece',soyad:'Kaya',rol:'ogretmen'},{id:'a',ad:'Can',soyad:'Ak',rol:'yonetici'},{id:'u',ad:'Ali',soyad:'Yılmaz',rol:'ogretmen'}],
 ['Veritabanı Yönetimi','Arayüz Tasarımı','Web Programlama'].map((ad,i)=>({ad,id:'d'+i,ogretmen:i===1?'u':'t',aciklama:['SQL ve ilişkisel veri modelleme','Figma ile etkileşimli prototipler','JavaScript ile web uygulamaları'][i]})),
 ['s0','s1','s2','b0','b1','c0','c2','e1','e2'].map(([ogrenci,i])=>({ogrenci,ders:'d'+i})),
 [{id:'o',ders:'d0',baslik:'Kütüphane veri modeli',aciklama:'Kitap, üye ve ödünç tablolarını içeren bir ER diyagramı hazırla.',son:new Date(Date.now()+432000000).toISOString()}],[]]
for(const [id,ad,soyad] of [['b','Bora','Demir'],['c','Ceren','Eren'],['e','Elif','Aras']])
 data[0].push({id,ad,soyad,rol:'ogrenci'})
for(const [id,ders,baslik,aciklama,n] of [
 ['q','d0','SQL ile raporlama','Her dersin öğrenci sayısını hesaplayan bir sorgu yaz.',-3],
 ['r','d1','Mobil giriş ekranı','Figma’da giriş ekranını ve hata durumunu tasarla.',2],
 ['v','d1','Renk paleti','Ana renkleri ve kontrast tercihlerini açıkla.',-2],
 ['w','d2','Form doğrulama','E-posta ve parola alanlarının doğrulamasını yap.',1],
 ['z','d2','Duyarlı menü','Mobil menüyü klavyeyle kullanılabilir hâle getir.',7]
])data[3].push({id,ders,baslik,aciklama,son:day(n)})
for(const [odev,ogrenci,metin,n,puan] of [
 ['q','s','SELECT d.id, count(k.ogrenci) FROM dersler d LEFT JOIN kayitlar k ON k.ders=d.id GROUP BY d.id;',-4,95],
 ['w','s','E-posta için type=email, parola için minlength ve required kullandım.',-1,null],
 ['q','c','SELECT ders, count(*) FROM kayitlar GROUP BY ders;',-2,80],
 ['o','b','Ödünç tablosunu kitap ve üye tablolarına iki yabancı anahtarla bağladım.',-1,null],
 ['v','e','Beyaz zemin üzerinde koyu lacivert metin tercih ettim.',-3,90]
])data[4].push({id:odev+ogrenci,odev,ogrenci,metin,tarih:day(n),puan,teslim_eden:fullName(ogrenci)})
function fullName(id){const u=data[0].find(u=>u.id===id);return u.ad+' '+u.soyad}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const full=u=>u?esc(u.ad+' '+u.soyad):'Profil görünmüyor'
const person=id=>full(users.find(u=>u.id===id))
const date=v=>new Date(v).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'})
const btn=(act,label,id='',cls='')=>`<button class="${cls}" type="button" data-act="${act}" data-id="${id}">${label}</button>`
const field=(n,l,type='text',v='')=>`<label>${l}<input name="${n}" type="${type}" value="${esc(v)}" ${type==='file'?'accept="application/pdf"':'required'} ${type==='number'?'min="0" max="100"':''} ${type==='password'?'minlength="6"':''}></label>`
const area=(n,l,v='')=>`<label>${l}<textarea name="${n}" required>${esc(v)}</textarea></label>`
const form=(act,id,body,label)=>`<form data-act="${act}" data-id="${id}">${body}<button>${label}</button></form>`
const fold=(l,v)=>`<details><summary>${l}</summary>${v}</details>`
const select=(n,l,opts,val)=>`<label>${l}<select name="${n}" required>${opts.map(([k,v])=>`<option value="${k}" ${k===val?'selected':''}>${v}</option>`).join('')}</select></label>`
const people=(n,l,val)=>select(n,l,users.filter(u=>u.rol===n).map(u=>[u.id,full(u)]),val)
const unwrap=r=>{if(r.error)throw r.error;return r.data}
function auth(reg=false){
 bar.innerHTML=''
 root.innerHTML='<article class="auth"><h1>'+(reg?'Hesap oluştur':'Oturum aç')+'</h1>'+form(reg?'signup':'login','',(reg?field('ad','Ad')+field('soyad','Soyad'):'')+field('email','E-posta','email')+field('password','Şifre','password'),reg?'Kayıt ol':'Giriş yap')+btn(reg?'in':'up',reg?'Girişe dön':'Yeni hesap oluştur')+'</article>'
}
async function refresh(){
 if(!demo){
 const session=unwrap(await db.auth.getSession()).session
 if(!session)return auth()
 uid=session.user.id
 }
 ;[users,courses,regs,tasks,subs]=demo?data:await Promise.all(tables.map(async t=>{let rows=[];for(let i=0;;i+=500){
 let q=db.from(t).select('*')
 for(const k of t==='kayitlar'?['ders','ogrenci']:['id'])q=q.order(k)
 const batch=unwrap(await q.range(i,i+499));rows.push(...batch);if(batch.length<500)return rows
 }}))
 me=users.find(u=>u.id===uid)
 if(!me)throw Error('Profil bulunamadı. Veritabanı kurulumunu kontrol edin.')
 W.saveCore();await W.load();render()
}
function render(){W.render()}
function legacyRender(){
 const student=me.rol==='ogrenci',admin=me.rol==='yonetici'
 const enrolled=d=>regs.some(r=>r.ders===d&&r.ogrenci===uid)
 const mine=d=>student?enrolled(d.id):admin||d.ogretmen===uid
 const course=id=>courses.find(d=>d.id===id)
 const names=['Dersler',...admin?['Kullanıcılar']:['Derslerim'],'Ödevler','Teslimler']
 if(!names.includes(tab))tab=names[0]
 bar.innerHTML=full(me)+' · '+roles[me.rol]+(demo?'<small>Önizleme</small>'+['s','t','a'].map(id=>btn('switch',roles[users.find(u=>u.id===id).rol],id)).join(''):btn('out','Çıkış'))
 let html=`<section><small>WEB 203 &nbsp; / &nbsp; ${roles[me.rol].toLocaleUpperCase('tr')}</small><h1>Merhaba, ${esc(me.ad)}</h1>${courses.filter(mine).length} ${admin?'ders yönetiliyor':student?'derse kayıtlısın':'ders veriyorsun'}</section><nav>${names.map(n=>btn('tab',n,n,n===tab?'active':'')).join('')}${btn('refresh','↻ Yenile')}</nav>`
 const info=d=>field('ad','Ders adı','text',d?.ad)+area('aciklama','Ders açıklaması',d?.aciklama)
 if(tab.startsWith('Ders')&&!student)html+='<article>'+fold('＋ Ders aç',form('course','',info()+(admin?people('ogretmen','Öğretmen'):''),'Dersi oluştur'))+'</article>'
 let cards=[]
 if(tab==='Kullanıcılar')cards=users.map(u=>'<h3>'+full(u)+'</h3>'+form('role',u.id,select('rol','Rol',Object.entries(roles),u.rol),'Rolü kaydet'))
 if(tab.startsWith('Ders'))cards=courses.filter(d=>tab==='Dersler'||mine(d)).map(d=>{
 let s=`<small>${person(d.ogretmen)}</small><h2>${esc(d.ad)}</h2><p>${esc(d.aciklama)}</p>`
 if(student)return s+(mine(d)?'<b>✓ Kayıtlı</b>':btn('join','Derse kaydol',d.id))
 if(!mine(d))return s
 const roster=regs.filter(r=>r.ders===d.id)
 s+=admin?fold('Öğretmen ata',form('assign',d.id,people('ogretmen','Öğretmen',d.ogretmen),'Ata'))+fold('Öğrenci ekle',form('enrol',d.id,people('ogrenci','Öğrenci'),'Kaydet')):
 fold('Dersi düzenle',form('edit',d.id,info(d),'Güncelle'))+fold('Ödev ekle',form('task',d.id,field('baslik','Başlık')+area('aciklama','Açıklama')+field('son','Son teslim','datetime-local'),'Ödevi oluştur'))
 return s+fold('Öğrenciler ('+roster.length+')',roster.map(r=>'<div class="row">'+person(r.ogrenci)+(admin?btn('remove','Kaydı sil',d.id+':'+r.ogrenci):'')+'</div>').join('')||'Henüz kayıt yok.')
 })
 if(tab==='Ödevler')cards=tasks.filter(o=>course(o.ders)&&mine(course(o.ders))).sort((a,b)=>Date.parse(a.son)-Date.parse(b.son)).map(o=>{
 const done=subs.filter(t=>t.odev===o.id&&(!student||t.ogrenci===uid))
 return `<small>${esc(course(o.ders).ad)}</small><h2>${esc(o.baslik)}</h2><p>${esc(o.aciklama)}</p>Son teslim · ${date(o.son)}<hr>`+(!student?done.length+' teslim':done.length?'<b>Teslim edildi</b>':(Date.now()>Date.parse(o.son)?'Geç teslim kabul edilir.':'')+form('submit',o.id,area('metin','Metin veya bağlantı')+field('file','PDF ekle (isteğe bağlı, en fazla 10 MB)','file'),'Teslim et'))
 })
 if(tab==='Teslimler')cards=subs.filter(t=>student?t.ogrenci===uid:admin||course(tasks.find(o=>o.id===t.odev)?.ders)?.ogretmen===uid).map(t=>{
 const o=tasks.find(o=>o.id===t.odev)
 return `<small>${esc(course(o?.ders)?.ad)} · ${esc(t.teslim_eden)}</small><h3>${esc(o?.baslik)}</h3>${date(t.tarih)} ${o&&Date.parse(t.tarih)>Date.parse(o.son)?'· Geç':''}<p>${esc(t.metin)}</p><b>${t.puan==null?'Puan bekleniyor':t.puan+' / 100'}</b><hr>`+(t.dosya?btn('pdf','PDF indir',t.id)+(student?fold('Yükleme başarısız olduysa tekrar dene',form('retry',t.id,field('file','PDF','file'),'Yükle')):''):'')+(!student&&!admin?form('grade',t.id,field('puan','Puan','number',t.puan),'Puanı kaydet'):'')
 })
 root.innerHTML=html+'<h2>'+tab+'</h2><div class="grid">'+(cards.map(c=>'<article>'+c+'</article>').join('')||'<article>Bu bölümde henüz kayıt yok.</article>')+'</div>'
}
async function change(i,values,where){
 if(demo){
 const rows=data[i]
 if(where){
 const pos=rows.findIndex(r=>Object.keys(where).every(k=>r[k]===where[k]))
 if(values)Object.assign(rows[pos],values)
 else rows.splice(pos,1)
 }else{
 if(i===4&&rows.some(r=>r.odev===values.odev&&r.ogrenci===values.ogrenci))throw {code:'23505'}
 if(i===2&&rows.some(r=>r.ders===values.ders&&r.ogrenci===values.ogrenci))throw {code:'23505'}
 rows.push({...values,id:crypto.randomUUID(),tarih:new Date().toISOString(),teslim_eden:me.ad+' '+me.soyad})
 }
 return
 }
 const q=db.from(tables[i])
 unwrap(await (where?(values?q.update(values):q.delete()).match(where):q.insert(values)).select().single())
}
async function upload(path,file){
 if(!file?.size||file.type!=='application/pdf'||file.size>10485760)throw Error('En fazla 10 MB boyutunda bir PDF seçin.')
 if(demo){await W.saveFile('submission/'+path,file);files.set(path,file)}
 else unwrap(await db.storage.from('web203').upload(path,file))
}
async function act(a,id,v={}){
 msg.textContent=''
 if(a==='in'||a==='up')return auth(a==='up')
 if(a.startsWith('w-'))return W.action(a.slice(2),id,v)
 if(a==='switch'){await W.leave();W.reset();uid=id;tab='Dersler'}
 if(a==='tab'){await W.leave();tab=id==='Dersler'?'Katalog':id;W.reset()}
 if(a==='signup'){
 const {ad,soyad,email,password}=v
 const result=unwrap(await db.auth.signUp({email,password,options:{data:{ad,soyad}}}))
 if(!result.session){auth();msg.textContent='E-postanı doğrulayıp giriş yap.';return}
 }
 if(a==='login')unwrap(await db.auth.signInWithPassword(v))
 if(a==='out'){unwrap(await db.auth.signOut());tab='Dersler'}
 if(a==='course')await change(1,{ogretmen:uid,...v})
 if(a==='edit'||a==='assign')await change(1,v,{id})
 if(a==='role'){
 if(id===uid&&!confirm('Kendi yetkini değiştirmek istediğine emin misin?'))return
 await change(0,v,{id})
 }
 if(a==='join'||a==='enrol')await change(2,{ders:id,ogrenci:v.ogrenci||uid})
 if(a==='remove'){
 if(!confirm('Bu ders kaydı silinsin mi? Teslimler korunur.'))return
 const [ders,ogrenci]=id.split(':');await change(2,null,{ders,ogrenci})
 }
 if(a==='task'){await change(3,{...v,ders:id,son:new Date(v.son).toISOString()});tab='Ödevler'}
 if(a==='grade')await change(4,{puan:Number(v.puan)},{id})
 if(a==='submit'){
 const dosya=v.file?.name?uid+'/'+id+'/ek.pdf':null
 if(dosya&&(!v.file.size||v.file.size>10485760||v.file.type!=='application/pdf'))throw Error('Geçerli bir PDF seçin (en fazla 10 MB).')
 await change(4,{ogrenci:uid,odev:id,metin:v.metin,dosya})
 tab='Teslimler'
 if(dosya)try{await upload(dosya,v.file)}catch{await refresh();throw Error('Metin kaydedildi. PDF yüklenemedi. Teslimler bölümünden tekrar dene.')}
 }
 if(a==='pdf'||a==='retry'){
 const path=subs.find(t=>t.id===id).dosya
 if(a==='retry')await upload(path,v.file)
 else{
 const blob=demo?(files.get(path)||await W.getFile('submission/'+path)):unwrap(await db.storage.from('web203').download(path))
 if(!blob)throw Error('Dosya bulunamadı.');const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='teslim.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);return
 }
 }
 await refresh()
 if(!['tab','out','login','switch','refresh'].includes(a))msg.textContent='İşlem tamamlandı.'
}
async function run(el,v){
 const {act:a,id}=el.dataset
 const button=el.querySelector('button')||el
 button.disabled=true
 try{await act(a,id,v)}
 catch(e){msg.textContent=e.code==='23505'?(a==='submit'?'Bu ödeve zaten teslim yaptın.':'Öğrenci bu derse zaten kayıtlı.'):e.code==='invalid_credentials'?'E-posta veya şifre hatalı.':e.message}
 finally{button.disabled=false;if(msg.textContent)msg.scrollIntoView()}
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b)run(b)})
document.addEventListener('submit',e=>{e.preventDefault();run(e.target,Object.fromEntries(new FormData(e.target)))})
async function start(){
 W.initCore()
 if(!demo){
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2')
 db=createClient(config.url,config.key)
 db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')auth()})
 }
 await refresh()
}
start().catch(e=>{root.textContent='Bağlantı kurulamadı. '+e.message})

