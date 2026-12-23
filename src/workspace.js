const W = (() => {
 const storageKey='kampus-workspace-v3', demoDataKey='kampus-core-v3'
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
 const put=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
 const id=()=>crypto.randomUUID(), now=()=>new Date().toISOString()
 const topics=[
 [['Veritabanı temelleri','Tablolar, satırlar ve sütunlar ilişkisel veriyi düzenler.'],['Varlık-ilişki modeli','Varlıklar ve ilişkiler ER diyagramı üzerinde gösterilir.'],['Birincil ve yabancı anahtar','Birincil anahtar satırı tanımlar; yabancı anahtar ilişkili tabloya başvurur.'],['SELECT sorguları','SELECT sütunları, WHERE filtreleri belirler.'],['JOIN işlemleri','INNER JOIN eşleşen satırları, LEFT JOIN sol tablonun tüm satırlarını getirir.'],['Gruplama','GROUP BY grupları, HAVING grup koşullarını uygular.'],['Normalizasyon','Tekrarlanan veriyi azaltmak tutarlılığı artırır.'],['Ara sınav tekrar','Sorgular, anahtarlar ve normalizasyon birlikte değerlendirilir.'],['Alt sorgular','Bir sorgunun sonucu başka bir sorguda kullanılabilir.'],['Görünümler','VIEW sorgu sonucunu sanal tablo olarak sunar.'],['İndeksler','İndeks aramayı hızlandırabilir; ek depolama ve yazma maliyeti vardır.'],['Transaction','BEGIN, COMMIT ve ROLLBACK işlemlerin bütünlüğünü sağlar.'],['Yetkilendirme','Kullanıcı yalnızca yetkili olduğu verilere erişmelidir.'],['Final projesi','Tablo tasarımı ve örnek sorguları çalışır bir projede birleştirin.']],
 [['UI/UX temelleri','Kullanılabilirlik, kullanıcıların hedeflerine kolayca ulaşmasını sağlar.'],['Kullanıcı araştırması','Görüşme ve gözlem ihtiyaçları anlamaya yardımcı olur.'],['Wireframe','Düşük ayrıntılı şema sayfanın yapısını gösterir.'],['Figma bileşenleri','Component tekrar kullanılabilir arayüz öğesidir.'],['Renk ve kontrast','Yeterli metin kontrastı okunabilirliği artırır.'],['Tipografi','Yazı boyutu ve hiyerarşi içeriğin anlaşılmasına yardım eder.'],['Auto Layout','Boyut ve boşluklar içeriğe uyum sağlar.'],['Ara sınav tekrar','Wireframe, bileşenler ve tasarım ilkelerini gözden geçirin.'],['Prototipleme','Etkileşimli prototip ekranlar arasındaki akışı gösterir.'],['Duyarlı tasarım','Farklı ekran boyutlarında içerik düzeni değişir.'],['Erişilebilirlik','Klavye kullanımı ve anlamlı etiketler erişimi iyileştirir.'],['Kullanılabilirlik testi','Gerçek görevlerle tasarım sorunları bulunur.'],['Tasarım sistemi','Renk, tipografi ve bileşen kuralları tutarlılık sağlar.'],['Final sunumu','Tasarım kararları ve prototip birlikte sunulur.']],
 [['HTML temelleri','HTML sayfa içeriğinin anlamsal yapısını tanımlar.'],['CSS ile stil','CSS görünümü, yerleşimi ve boşlukları yönetir.'],['Flexbox ve Grid','Flexbox tek boyutlu, Grid iki boyutlu yerleşim sağlar.'],['JavaScript temelleri','Değişkenler, koşullar ve fonksiyonlar davranışı tanımlar.'],['DOM ve olaylar','Olay dinleyicileri kullanıcı etkileşimine yanıt verir.'],['Formlar','Form doğrulaması geçersiz girişleri tespit eder.'],['JSON ve API','JSON istemci ile sunucu arasında veri taşır.'],['Ara sınav tekrar','HTML, CSS ve JavaScript ile küçük bir sayfa oluşturun.'],['Asenkron JavaScript','async/await ile asenkron işlemler okunabilir biçimde yazılır.'],['Supabase ve SQL','İstemci API ile yetkilendirilmiş veritabanı verisini kullanır.'],['Kimlik doğrulama','Oturum kimliği ve rol erişim kontrollerinde kullanılır.'],['Dosya yükleme','Dosya türü, boyut ve erişim yetkisi denetlenir.'],['Test ve hata ayıklama','Beklenen ve gerçek sonuçları karşılaştırarak hatayı bulun.'],['Final projesi','Çalışan web uygulamasını test edip yayınlayın.']]
 ]
 const catalog=topics.map((items,i)=>items.map(([title,summary],n)=>({title,summary,week:n+1})))
 const lesson=(d,w)=>{const n=d.startsWith('20400000-0000-4000-8000-0000000000')?Number(d.slice(-2))-10:Number(d.slice(1));const r=state?.records.find(r=>r.course===d&&r.week===w&&r.type==='material');return catalog[n]?.[w-1]||{title:r?.title||'Haftalık ders içeriği',summary:r?.body||'Öğretmen bu haftanın içeriğini ekleyebilir.'}}
 const initial=()=>{
  const records=[], answers={}
  for(let i=0;i<3;i++){
   const course='d'+i, owner=i===1?'u':'t', items=catalog[i]
   records.push({id:'welcome-'+course,course,owner,type:'announcement',week:1,title:'Ders kanalına hoş geldiniz',body:'Haftalık ders notları, uygulamalar ve quizler burada. Sorularınızı ders sohbetinden paylaşabilirsiniz.',created:day(-2),payload:{}})
   for(let n=0;n<14;n++){
    const t=items[n], week=n+1, options=[t.summary,items[(n+1)%14].summary,items[(n+3)%14].summary]
    const rotation=n%3, rotated=[...options.slice(rotation),...options.slice(0,rotation)]
    const quiz='quiz-'+course+'-'+week
    records.push({id:'slide-'+course+'-'+week,course,owner,type:'material',week,title:t.title+' · ders notu',body:t.summary,created:day(-n),payload:{filename:'Hafta-'+week+'-ders-notu.txt',text:t.title+'\n\n'+t.summary+'\n\nUygulama: Bu konuyu kendi örneğinizle açıklayın.\n\nKontrol: Kavramın kullanım amacını ve bir örneğini yazın.',size:0}})
    records.push({id:quiz,course,owner,type:'quiz',week,title:'Hafta '+week+' · '+t.title,body:'Kısa konu kontrolü',created:day(-n),payload:{questions:[{text:t.title+' ile ilgili doğru açıklama hangisidir?',options:rotated}]}})
    answers[quiz]=[(3-rotation)%3]
   }
   const start=new Date();start.setHours(14+i,0,0,0);start.setDate(start.getDate()+1)
   records.push({id:'meeting-'+course,course,owner,type:'meeting',week:1,title:'Haftalık ders buluşması',body:'Örnek ders odası. Bu oturumda görüntülü görüşme bağlantısı bulunmuyor.',created:day(-1),payload:{start:start.toISOString(),url:''}})
  }
  records.push({id:'msg-sample',course:'d2',owner:'b',type:'message',week:0,title:'',body:'Haftalık dosyaları nereden inceleyebiliriz?',created:day(-1),payload:{}})
  records.push({id:'msg-reply',course:'d2',owner:'t',type:'message',week:0,title:'',body:'Haftalar sekmesinden ders notlarına ve quizlere ulaşabilirsiniz.',created:day(-1),payload:{}})
  return {records,answers,results:[],attendance:[]}
 }
 let state, courseId=null, pane='Akış', week=1, openedQuiz=null, openedMaterial=null, joined=null, error='', profileOpen=false
 const localProfile=()=>get('kampus-local-profile-v1',{ad:'Öğrenci',soyad:'',program:'Web Tasarım ve Kodlama',sinif:'2. sınıf'})
 const showName=u=>demo&&u?.id==='s'?esc([localProfile().ad,localProfile().soyad].filter(Boolean).join(' ')):full(u)
 const display=id=>showName(users.find(u=>u.id===id))
 const initCore=()=>{if(demo){const old=get(demoDataKey,null);if(Array.isArray(old)&&old.length===5&&old[0].some(u=>u.id==='s'))for(let i=0;i<5;i++)data[i]=old[i]}}
 function saveCore(){if(demo){const p=localProfile(),u=data[0].find(u=>u.id==='s');u.ad=p.ad;u.soyad=p.soyad;for(const t of data[4].filter(t=>t.ogrenci==='s'))t.teslim_eden=[p.ad,p.soyad].filter(Boolean).join(' ');put(demoDataKey,data)}}
 const save=()=>{if(!put(storageKey,state)&&typeof localStorage!=='undefined')throw Error('Tarayıcı depolama alanı dolu.')}
 const load=async()=>{
  error=''
  if(demo){state=state||get(storageKey,null)||initial();return}
  try{
   const [p,r,a]=await Promise.all([db.from('kampus_yayinlar').select('*').order('created',{ascending:true}),db.from('kampus_quiz_sonuclari').select('*'),db.from('kampus_katilim').select('*')])
   state={records:unwrap(p),results:unwrap(r),attendance:unwrap(a),answers:{}}
  }catch(e){error='Yeni sınıf özellikleri için veritabanı güncellemesi gerekiyor.';state={records:[],results:[],attendance:[],answers:{}}}
 }
 const own=d=>me.rol==='ogretmen'&&d.ogretmen===uid
 const access=d=>!!d&&(me.rol==='yonetici'||own(d)||regs.some(r=>r.ogrenci===uid&&r.ders===d.id))
 const all=()=>courses.filter(access)
 const rec=(d,type,w)=>state.records.filter(r=>r.course===d.id&&(!type||r.type===type)&&(w===undefined||r.week===w))
 const result=q=>state.results.find(r=>r.quiz===q.id&&r.student===uid)
 const B=(a,l,v='',c='')=>btn('w-'+a,l,v,c)
 const F=(a,i,b,l)=>form('w-'+a,i,b,l)
 const item=(tag,title,sub,end='')=>'<div class="item"><span class="itemicon">'+tag+'</span><div class="itemtext"><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></div>'+end+'</div>'
 const empty=t=>'<div class="empty">'+esc(t)+'</div>'
 const h=(title,sub='')=>'<div class="headline"><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'
 const badges=['DB','UX','WEB','D']
 const ci=d=>Math.max(0,courses.indexOf(d))%4
 const upcoming=()=>all().flatMap(d=>rec(d,'meeting').map(m=>({d,m}))).sort((a,b)=>Date.parse(a.m.payload.start)-Date.parse(b.m.payload.start))
 const safeLink=url=>{try{const u=new URL(url);return u.protocol==='https:'?u.href:''}catch{return ''}}
 const iconNav=[['Dersler','▦','Ana sayfa'],['Katalog','▤','Ders kataloğu'],['Mesajlar','◉','Mesajlar'],['Takvim','▦','Takvim'],['Ödevler','✓','Ödevler'],['Teslimler','◷','Teslimler'],['Quizler','?','Quizler']]
 const shell=content=>'<div class="workspace"><aside class="sidebar"><div class="sidebrand">KAMPÜS <span>WEB 203</span></div><div class="navlist">'+iconNav.map(([t,i,l])=>B('nav','<span>'+i+'</span>'+l,t,tab===t?'selected':'')).join('')+(me.rol==='yonetici'?B('nav','<span>⚙</span>Kullanıcılar','Kullanıcılar',tab==='Kullanıcılar'?'selected':'' ):'')+'</div><div class="sideheading">DERSLERİM</div>'+all().map(d=>B('room','<span class="mini course-'+ci(d)+'">'+badges[ci(d)]+'</span>'+esc(d.ad),d.id,tab==='Sınıf'&&courseId===d.id?'selected':'')).join('')+(demo?'<div class="sidefoot">Örnek ortam · tarayıcıda kayıtlı</div>':'')+'</aside><div class="content">'+content+'</div></div>'
 function profile(){
  const p=localProfile()
  return '<article>'+h('Öğrenci profili','Bu bilgiler yalnızca bu tarayıcıda saklanır.')+F('profile','',field('ad','Ad','text',p.ad)+ '<label>Soyad<input name="soyad" value="'+esc(p.soyad)+'"></label>'+field('program','Bölüm','text',p.program)+field('sinif','Sınıf','text',p.sinif),'Profili kaydet')+'</article>'
 }
 function dashboard(){
  const p=localProfile(), mine=all(), qs=mine.flatMap(d=>rec(d,'quiz')), results=qs.filter(result)
  const upcomingItems=upcoming().slice(0,3).map(({d,m})=>item('◷',m.title,d.ad+' · '+date(m.payload.start),B('meeting','Ders odası',m.id,'compact'))).join('')
  return '<div class="welcome"><div><div class="eyebrow">ÖĞRENME ALANI</div><h1>Merhaba, '+(demo&&uid==='s'?esc(p.ad):esc(me.ad))+'</h1><p>'+(demo&&uid==='s'?esc(p.program)+' · '+esc(p.sinif):roles[me.rol])+'</p></div>'+(demo&&uid==='s'?B('profile-open','Profili düzenle','','light'):'')+'</div>'+ (profileOpen&&demo&&uid==='s'?profile():'')+
   '<div class="metrics"><div><small>Kayıtlı ders</small><strong>'+mine.length+'</strong></div><div><small>Haftalık materyal</small><strong>'+mine.flatMap(d=>rec(d,'material')).length+'</strong></div><div><small>Tamamlanan quiz</small><strong>'+results.length+' / '+qs.length+'</strong></div><div><small>Yaklaşan ders</small><strong>'+upcoming().filter(x=>Date.parse(x.m.payload.start)>=Date.now()).length+'</strong></div></div><div class="dashboard-grid"><div>'+h('Derslerim','Ders kartına tıklayarak sınıfa gir.')+
   '<div class="coursegrid">'+(mine.map(d=>'<article class="coursecard"><div class="courseband course-'+ci(d)+'"><span>'+badges[ci(d)]+'</span><small>14 HAFTA</small></div><div class="coursebody"><small>'+display(d.ogretmen)+'</small><h3>'+esc(d.ad)+'</h3><p>'+esc(d.aciklama)+'</p><div class="row"><span class="pill">'+rec(d,'material').length+' dosya</span>'+B('room','Derse gir',d.id,'primary')+'</div></div></article>').join('')||empty('Ders kataloğundan bir derse kayıt ol.'))+'</div></div><div class="rightcol"><article>'+h('Takvim','Planlanan dersler')+(upcomingItems||empty('Planlanan ders yok.'))+B('nav','Takvime git','Takvim','wide')+'</article><article>'+h('Son duyurular')+(mine.flatMap(d=>rec(d,'announcement').map(r=>({d,r}))).sort((a,b)=>Date.parse(b.r.created)-Date.parse(a.r.created)).slice(0,4).map(({d,r})=>item('!',r.title,d.ad,B('open-pane','Aç',d.id+'|Akış','compact'))).join('')||empty('Duyuru yok.'))+'</article></div></div>'
 }
 function posts(d,kind){
  const teach=own(d), title=kind==='announcement'?'Duyurular':'Ders sohbeti'
  const arr=rec(d,kind).sort((a,b)=>Date.parse(a.created)-Date.parse(b.created))
  const composer=(kind==='message'&&me.rol!=='yonetici'||kind==='announcement'&&teach)?F('post',d.id+'|'+kind,(kind==='announcement'?field('title','Duyuru başlığı'):'')+area('body',kind==='announcement'?'Duyuru metni':'Mesaj yaz'),kind==='announcement'?'Duyuru yayımla':'Mesaj gönder'):''
  return '<article>'+h(title,kind==='announcement'?'Öğretmenden sınıfa duyurular':'Dersle ilgili sorular ve yanıtlar')+'<div class="postlist">'+(arr.map(r=>'<div class="post"><div class="avatar">'+(display(r.owner).slice(0,1)||'?')+'</div><div><div class="postmeta"><strong>'+display(r.owner)+'</strong><small>'+date(r.created)+'</small></div>'+(r.title?'<h3>'+esc(r.title)+'</h3>':'')+'<p>'+esc(r.body)+'</p></div></div>').join('')||empty('Henüz mesaj yok.'))+'</div>'+composer+'</article>'
 }
 function uploadForm(d){
  return fold('＋ Haftaya dosya / slayt yükle',F('upload',d.id,field('title','Dosya başlığı')+'<label>Açıklama<textarea name="body"></textarea></label><label>Dosya (PDF, PPTX, DOCX, TXT, ZIP, görsel · en fazla 20 MB)<input type="file" name="file" required accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.zip,.png,.jpg,.jpeg"></label>','Dosyayı yükle'))
 }
 function quizForm(d){
  let q=''
  for(let i=0;i<3;i++)q+='<div class="question"><h4>Soru '+(i+1)+(i?' (isteğe bağlı)':'')+'</h4>'+['text','a','b','c'].map((k,j)=>'<label>'+['Soru metni','A seçeneği','B seçeneği','C seçeneği'][j]+'<input name="q'+i+k+'" '+(i===0?'required':'')+'></label>').join('')+select('q'+i+'correct','Doğru cevap',[['0','A'],['1','B'],['2','C']],'0')+'</div>'
  return fold('＋ Yeni quiz hazırla',F('makequiz',d.id,field('title','Quiz başlığı')+q,'Quiz yayımla'))
 }
 function quizView(d,q){
  const r=result(q)
  if(me.rol==='ogrenci'){
   if(r)return '<article>'+h(q.title)+'<div class="score">'+r.score+' / 100</div><p>Quiz tamamlandı.</p>'+B('close-quiz','Haftaya dön')+'</article>'
   return '<article>'+h(q.title,'Her soru için tek seçenek işaretle.')+F('answer',q.id,q.payload.questions.map((qu,i)=>'<fieldset class="question"><legend>'+esc((i+1)+'. '+qu.text)+'</legend>'+qu.options.map((a,j)=>'<label class="radio"><input type="radio" name="answer'+i+'" value="'+j+'" required> '+esc(a)+'</label>').join('')+'</fieldset>').join(''),'Quiz teslim et')+B('close-quiz','Vazgeç')+'</article>'
  }
  const rr=state.results.filter(r=>r.quiz===q.id)
  return '<article>'+h(q.title,'Öğrenci sonuçları')+(rr.map(r=>item('✓',display(r.student),date(r.created),'<b>'+r.score+' / 100</b>')).join('')||empty('Henüz quiz çözülmedi.'))+B('close-quiz','Kapat')+'</article>'
 }
 function weeks(d){
  const m=state.records.find(r=>r.id===openedMaterial&&r.course===d.id)
  const q=rec(d,'quiz').find(r=>r.id===openedQuiz)
  if(q)return quizView(d,q)
  const teacher=own(d), t=lesson(d.id,week)
  const mats=rec(d,'material',week), quizzes=rec(d,'quiz',week)
  return '<div class="weeklayout"><div class="weeklist">'+Array.from({length:14},(_,i)=>B('week','<b>Hafta '+(i+1)+'</b><small>'+esc(lesson(d.id,i+1).title)+'</small>',String(i+1),week===i+1?'selected':'')).join('')+'</div><div><article>'+h('Hafta '+week+' · '+t.title,t.summary)+'<h3>Ders materyalleri</h3>'+(mats.map(r=>item('▧',r.title,r.payload.filename||'Ders materyali',(r.payload.text?B('view-material','Oku',r.id,'compact'):'')+B('download','İndir',r.id,'compact'))).join('')||empty('Bu haftaya henüz dosya eklenmedi.'))+(m?'<div class="reading"><h3>'+esc(m.title)+'</h3><p>'+esc(m.payload.text)+'</p>'+B('close-material','Kapat')+'</div>':'')+(teacher?uploadForm(d):'')+'</article><article>'+h('Haftalık quizler')+(quizzes.map(q=>item('?',q.title,q.payload.questions.length+' soru'+(result(q)?' · '+result(q).score+'/100':''),B('quiz',me.rol==='ogrenci'?(result(q)?'Sonuç':'Quiz çöz'):'Sonuçları gör',q.id,'compact primary'))).join('')||empty('Bu haftaya quiz eklenmedi.'))+(teacher?quizForm(d):'')+'</article></div></div>'
 }
 function meetings(d){
  const teach=own(d), entries=rec(d,'meeting')
  return '<article>'+h('Canlı dersler','Öğretmen bir toplantı bağlantısı eklediğinde sınıftan katılabilirsin.')+(entries.map(m=>{
   const a=state.attendance.filter(a=>a.meeting===m.id)
   const link=safeLink(m.payload.url)
   return '<div class="meeting">'+item('◉',m.title,date(m.payload.start),B('meeting','Ders odasına gir',m.id,'primary compact'))+'<p>'+esc(m.body)+'</p>'+(link?'<small>Çevrimiçi toplantı bağlantısı hazır.</small>':'<small>Görüntülü toplantı bağlantısı henüz eklenmedi.</small>')+(teach?fold('Katılım kayıtları ('+a.length+')',a.map(x=>item('◷',display(x.student),'Giriş: '+date(x.entered)+(x.exited?' · Çıkış: '+date(x.exited):' · Odada'))).join('')||'Katılım kaydı yok.'):'')+'</div>'
  }).join('')||empty('Henüz ders planlanmadı.'))+(teach?fold('＋ Canlı ders planla',F('plan',d.id,field('title','Ders başlığı')+field('start','Ders tarihi ve saati','datetime-local')+'<label>Toplantı bağlantısı (HTTPS)<input name="url" type="url" placeholder="https://..."></label><label>Açıklama<textarea name="body"></textarea></label>','Dersi planla')):'')+'</article>'
 }
 function meetingRoom(d,m){
  const link=safeLink(m.payload.url), a=state.attendance.find(a=>a.meeting===m.id&&a.student===uid&&!a.exited)
  return '<article class="live-room">'+h(m.title,d.ad+' · '+date(m.payload.start))+'<div class="videopanel"><div class="large-avatar">'+esc(display(d.ogretmen).slice(0,1))+'</div><h3>'+display(d.ogretmen)+'</h3><p>'+(link?'Toplantıya bağlantı üzerinden katılabilirsin.':'Sınıf odası açık. Görüntülü toplantı bağlantısı eklenmemiş.')+'</p>'+(link?'<a class="primary linkbutton" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Görüntülü toplantıyı aç</a>':'')+'</div><div class="row"><span>'+(a?'Katılım başlangıcı · '+date(a.entered):'Ders odası')+'</span>'+B('leave','Odadan ayrıl','','danger')+'</div>'+posts(d,'message')+'</article>'
 }
 function assignments(d){
 const teach=own(d), student=me.rol==='ogrenci'
 return '<article>'+h('Ders ödevleri','Ödevleri sınıf içinde incele ve teslim et.')+(tasks.filter(o=>o.ders===d.id).map(o=>{
 const rr=subs.filter(t=>t.odev===o.id), my=rr.find(t=>t.ogrenci===uid)
 return '<div class="meeting"><h3>'+esc(o.baslik)+'</h3><p>'+esc(o.aciklama)+'</p><small>Son teslim · '+date(o.son)+'</small>'+
 (student?(my?'<p class="pill">Teslim edildi · '+(my.puan==null?'Puan bekleniyor':my.puan+' / 100')+'</p>':F('roomsubmit',o.id,area('metin','Metin veya bağlantı')+field('file','PDF ekle (isteğe bağlı)','file'),'Teslim et')):
 rr.map(t=>'<div class="reading"><strong>'+esc(t.teslim_eden)+'</strong><p>'+esc(t.metin)+'</p>'+(t.dosya?btn('pdf','Teslim dosyasını indir',t.id,'compact'):'')+(teach?F('roomgrade',t.id,field('puan','Puan','number',t.puan),'Puanı kaydet'):'<b>'+esc(t.puan??'Puan bekleniyor')+'</b>')+'</div>').join(''))+'</div>'
 }).join('')||empty('Bu derste henüz ödev yok.'))+(teach?fold('＋ Ödev oluştur',F('roomtask',d.id,field('baslik','Ödev başlığı')+area('aciklama','Açıklama')+field('son','Son teslim','datetime-local'),'Ödevi yayımla')):'')+'</article>'
 }
 function room(){
  const d=courses.find(d=>d.id===courseId)
  if(!access(d)){tab='Dersler';return dashboard()}
  const m=rec(d,'meeting').find(m=>m.id===joined)
  if(m)return meetingRoom(d,m)
  let body=''
  if(pane==='Akış')body=posts(d,'announcement')+'<article>'+h('Bu sınıfta neler var?')+item('▧','Haftalık içerikler','14 haftalık notlar ve dosyalar',B('pane','Haftaları aç','Haftalar','compact'))+item('?','Quizler','Haftalık kısa sınavlar',B('pane','Quizleri aç','Haftalar','compact'))+item('◷','Canlı dersler','Toplantı planı ve katılım',B('pane','Dersleri aç','Canlı dersler','compact'))+'</article>'
  if(pane==='Haftalar')body=weeks(d)
  if(pane==='Sohbet')body=posts(d,'message')
  if(pane==='Canlı dersler')body=meetings(d)
  if(pane==='Ödevler')body=assignments(d)
  if(pane==='Üyeler')body='<article>'+h('Sınıf üyeleri')+item('★',display(d.ogretmen),'Öğretmen')+regs.filter(r=>r.ders===d.id).map(r=>item('•',display(r.ogrenci),'Öğrenci')).join('')+'</article>'
  return '<div class="classhead"><div class="bandicon course-'+ci(d)+'">'+badges[ci(d)]+'</div><div><small>DERS ALANI</small><h1>'+esc(d.ad)+'</h1><p>'+display(d.ogretmen)+'</p></div></div><div class="classnav">'+['Akış','Haftalar','Sohbet','Ödevler','Canlı dersler','Üyeler'].map(t=>B('pane',t,t,t===pane?'selected':'')).join('')+'</div>'+body
 }
 function summaryView(type){
  if(type==='Takvim')return '<article>'+h('Ders takvimi','Planlanan oturumlar')+(upcoming().map(({d,m})=>item('◷',m.title,d.ad+' · '+date(m.payload.start),B('meeting','Ders odası',m.id,'compact'))).join('')||empty('Henüz toplantı yok.'))+'</article>'
  if(type==='Mesajlar')return '<article>'+h('Mesajlar','Ders sohbetine geç')+(all().map(d=>item('◉',d.ad,rec(d,'message').slice(-1)[0]?.body||'Henüz mesaj yok.',B('open-pane','Sohbete git',d.id+'|Sohbet','compact'))).join('')||empty('Henüz kayıtlı ders yok.'))+'</article>'
  if(type==='Quizler')return '<article>'+h('Quizler','Ders ve haftalara göre kısa sınavlar')+(all().map(d=>'<h3>'+esc(d.ad)+'</h3>'+rec(d,'quiz').map(q=>item('?',q.title,'Hafta '+q.week+(result(q)?' · '+result(q).score+'/100':''),B('quiz',me.rol==='ogrenci'?'Aç':'Sonuç',q.id,'compact'))).join('')).join('')||empty('Henüz quiz yok.'))+'</article>'
 }
 function render(){
  bar.innerHTML='<span class="avatar">'+showName(me).slice(0,1)+'</span><div class="account"><strong>'+showName(me)+'</strong><small>'+roles[me.rol]+'</small></div>'+(demo?'<div class="rolebuttons">'+['s','t','a'].map(x=>btn('switch',roles[users.find(u=>u.id===x).rol],x,x===uid?'selected':'')).join('')+'</div>':btn('out','Çıkış'))
  let content
  if(tab==='Dersler')content=dashboard()
  else if(tab==='Sınıf')content=room()
  else if(['Takvim','Mesajlar','Quizler'].includes(tab))content=summaryView(tab)
  else {
   const old=tab;if(tab==='Katalog')tab='Dersler'
   legacyRender()
   content=root.innerHTML
   tab=old
   bar.innerHTML='<span class="avatar">'+showName(me).slice(0,1)+'</span><div class="account"><strong>'+showName(me)+'</strong><small>'+roles[me.rol]+'</small></div>'+(demo?'<div class="rolebuttons">'+['s','t','a'].map(x=>btn('switch',roles[users.find(u=>u.id===x).rol],x,x===uid?'selected':'')).join('')+'</div>':btn('out','Çıkış'))
  }
  root.innerHTML=shell((error?'<div class="alert">'+esc(error)+'</div>':'')+content)
 }
 async function add(record){
  if(error)throw Error(error)
  record={id:id(),created:now(),owner:uid,week:0,title:'',body:'',payload:{},...record}
  if(demo){state.records.push(record);save()}
  else unwrap(await db.from('kampus_yayinlar').insert(record))
  return record
 }
 const fileDB=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('kampus-files-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})
 async function fileOp(mode,path,blob){
  const dbi=await fileDB()
  try{return await new Promise((resolve,reject)=>{const tx=dbi.transaction('files',mode==='put'?'readwrite':'readonly'),store=tx.objectStore('files'),r=mode==='put'?store.put(blob,path):store.get(path);tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{dbi.close()}
 }
 const saveFile=(path,blob)=>fileOp('put',path,blob),getFile=path=>fileOp('get',path)
 const findRec=x=>state.records.find(r=>r.id===x)
 function requireCourse(x,teacher=false){const d=courses.find(d=>d.id===x);if(!access(d)||teacher&&!own(d))throw Error('Bu işlem için yetkin yok.');return d}
 const reset=()=>{openedQuiz=null;openedMaterial=null;profileOpen=false}
 async function leave(){
  if(!joined)return
  const a=state.attendance.find(x=>x.meeting===joined&&x.student===uid&&!x.exited)
  if(a){if(demo){a.exited=now();save()}else unwrap(await db.from('kampus_katilim').update({exited:now()}).eq('id',a.id))}
  joined=null
 }
 async function action(a,x,v){
  if(a==='nav'){await leave();tab=x;reset()}
  if(a==='room'||a==='open-pane'){await leave();const [d,t]=x.split('|');requireCourse(d);courseId=d;tab='Sınıf';pane=t||'Akış';week=1;reset()}
  if(a==='pane'){pane=x;reset()}
  if(a==='week'){week=Number(x);reset()}
  if(a==='profile-open')profileOpen=!profileOpen
  if(a==='refresh'){await refresh();return}
  if(a==='roomtask'||a==='roomsubmit'||a==='roomgrade'){const old=courseId;requireCourse(old,a!=='roomsubmit');await act(a==='roomtask'?'task':a==='roomsubmit'?'submit':'grade',x,v);courseId=old;tab='Sınıf';pane='Ödevler';await load();render();return}
  if(a==='profile'){if(!demo||uid!=='s')throw Error('Profil düzenlenemiyor.');put('kampus-local-profile-v1',{ad:v.ad.trim(),soyad:v.soyad.trim(),program:v.program.trim(),sinif:v.sinif.trim()});profileOpen=false;saveCore()}
  if(a==='post'){const [d,t]=x.split('|');requireCourse(d,t==='announcement');if(me.rol==='yonetici')throw Error('Yönetici sohbet gönderemez.');await add({course:d,type:t,title:v.title||'',body:v.body.trim(),week:t==='announcement'?week:0})}
  if(a==='view-material'){const r=findRec(x);requireCourse(r.course);openedMaterial=x}
  if(a==='close-material')openedMaterial=null
  if(a==='upload'){
   requireCourse(x,true);const f=v.file
   if(!f?.size||f.size>20*1024*1024||!/\.(pdf|pptx?|docx?|txt|zip|png|jpe?g)$/i.test(f.name))throw Error('Desteklenen türde en fazla 20 MB dosya seç.')
   const path=x+'/'+uid+'/'+id()
   if(demo)await fileOp('put',path,f)
   else unwrap(await db.storage.from('kampus-materyal').upload(path,f,{contentType:'application/octet-stream'}))
   try{await add({course:x,type:'material',week,title:v.title.trim(),body:v.body||'',payload:{filename:f.name,path,size:f.size}})}catch(e){if(!demo)await db.storage.from('kampus-materyal').remove([path]);throw e}
  }
  if(a==='download'){
   const r=findRec(x);requireCourse(r.course)
   const blob=r.payload.text?new Blob([r.payload.text],{type:'text/plain;charset=utf-8'}):demo?await fileOp('get',r.payload.path):unwrap(await db.storage.from('kampus-materyal').download(r.payload.path))
   if(!blob)throw Error('Dosya bulunamadı.');const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=r.payload.filename||'ders-dosyasi';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);return
  }
  if(a==='makequiz'){
   requireCourse(x,true)
   let questions=[],keys=[]
   for(let i=0;i<3;i++){
    const text=v['q'+i+'text']?.trim(),opts=['a','b','c'].map(k=>v['q'+i+k]?.trim())
    if(!text&&!opts.some(Boolean))continue
    if(!text||opts.some(o=>!o)||new Set(opts).size!==3)throw Error('Her soru için üç farklı seçeneği doldur.')
    questions.push({text,options:opts});keys.push(Number(v['q'+i+'correct']))
   }
   if(!questions.length)throw Error('En az bir soru ekle.')
   if(demo){const q=await add({course:x,type:'quiz',week,title:v.title,body:'Haftalık quiz',payload:{questions}});state.answers[q.id]=keys;save()}
   else unwrap(await db.rpc('kampus_quiz_yayinla',{p_course:x,p_week:week,p_title:v.title,p_questions:questions,p_answers:keys}))
  }
  if(a==='quiz'){const q=findRec(x);requireCourse(q.course);courseId=q.course;tab='Sınıf';pane='Haftalar';week=q.week;openedQuiz=x}
  if(a==='close-quiz')openedQuiz=null
  if(a==='answer'){
   const q=findRec(x);requireCourse(q.course);if(me.rol!=='ogrenci'||result(q))throw Error('Quiz zaten tamamlandı veya erişim yok.')
   const answers=q.payload.questions.map((_,i)=>Number(v['answer'+i]))
   if(answers.some((n,i)=>!Number.isInteger(n)||n<0||n>=q.payload.questions[i].options.length))throw Error('Tüm soruları yanıtla.')
   if(demo){const correct=state.answers[q.id];const score=Math.round(100*correct.filter((n,i)=>n===answers[i]).length/correct.length);state.results.push({quiz:x,student:uid,score,created:now()});save()}
   else unwrap(await db.rpc('kampus_quiz_teslim',{p_quiz:x,p_answers:answers}))
  }
  if(a==='plan'){requireCourse(x,true);const url=v.url.trim();if(url&&!safeLink(url))throw Error('Güvenli bir HTTPS bağlantısı gir.');await add({course:x,type:'meeting',title:v.title,body:v.body||'',week,payload:{start:new Date(v.start).toISOString(),url}})}
  if(a==='meeting'){
   const m=findRec(x);requireCourse(m.course);await leave();courseId=m.course;tab='Sınıf';pane='Canlı dersler';joined=x
   if(me.rol==='ogrenci'){
    const old=state.attendance.find(a=>a.meeting===x&&a.student===uid&&!a.exited)
    if(!old){const r={id:id(),meeting:x,student:uid,entered:now(),exited:null};if(demo){state.attendance.push(r);save()}else unwrap(await db.from('kampus_katilim').insert(r))}
   }
  }
  if(a==='leave')await leave()
  await load();render()
 }
 return {load,render,action,initCore,saveCore,leave,reset,showName,access,saveFile,getFile}
})()
