'use strict'
const $=s=>document.querySelector(s), app=$('#app'), panel=$('#panel')
const C=Camp, today=C.today(), limit=today+366, key='cidzo.lesizvezdy.demo.v3'
const media=matchMedia('(max-width: 760px)')
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
let db=read(key,null)
if(!db||!db.start||db.start<today-14){
 if(!db?.start) db={...C.seed(today),start:today}
 else {
   const fresh=C.seed(today)
   db.slots=[...db.slots.filter(s=>s.b>today),...fresh.slots.filter(s=>s.a>db.start+392)]
   db.start=today
 }
 write(key,db)
}
let lang=read('cidzo.lesizvezdy.lang',0), fav=read('cidzo.lesizvezdy.fav',[]),nightMode=read('cidzo.lesizvezdy.night',true)
if(![0,1,2].includes(lang))lang=0
const defaults=()=>({a:today+4,b:today+6,id:-1,adults:2,kids:0,pet:false})
let q=defaults(),extras=[],searched=false, modal='', unit=0, draft, cal, calMonth, calBack='', galleryIndex=0, galleryTimer, timer, adminId=0, adminMonth=0, adminStart=null, adminEnd=null, adminMode='blockDate',adminTab=0, mapId=0,weather=null, lastRequest, detailImg=0
const loc=()=>['ru-RU','kk-KZ','en-GB'][lang]
const price=v=>new Intl.NumberFormat('ru-RU').format(v)+' ₸'
const kzMonth='қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан'.split(' ')
function date(n,short=false){
 if(lang===1){const m=kzMonth[C.day(n).getUTCMonth()];return C.day(n).getUTCDate()+' '+(short?m.slice(0,3):m)}
 return C.day(n).toLocaleDateString(loc(),{day:'numeric',month:short?'short':'long',timeZone:'UTC'}).replaceAll('.','')}
function dayName(n){return lang===1?['жс','дс','сс','ср','бс','жм','сб'][C.day(n).getUTCDay()]:C.day(n).toLocaleDateString(loc(),{weekday:'short',timeZone:'UTC'}).replaceAll('.','')}
const span=(obj=q)=>date(obj.a,true)+' — '+date(obj.b,true)
function plural(n,forms,kz,en){return n+' '+t(forms[n%10==1&&n%100!=11?0:n%10>=2&&n%10<=4&&(n%100<10||n%100>20)?1:2],kz,en+(n===1?'':'s'))}
const guests=n=>plural(n,['гость','гостя','гостей'],'қонақ','guest')
const nights=n=>plural(n,['ночь','ночи','ночей'],'түн','night')
const attr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(action,html,cls='',title='',other='')=>`<button type="button" class="${cls}" data-do="${action}" ${title?'aria-label="'+attr(title)+'" title="'+attr(title)+'"':''} ${other}>${html}</button>`
const ib=(a,k,label,cls='circle',sz=20)=>btn(a,icon(k,sz),cls,label)
const ext=(url,text,cls='')=>`<a href="${attr(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${text}</a>`
const addresses={map:'https://yandex.kz/maps/org/les_i_zvezdy/48457746398/',gis:'https://2gis.kz/kokshetau/firm/70000001052498864',route:'https://yandex.kz/maps/?rtext=~52.929723,70.589963&rtt=auto',ig:'https://www.instagram.com/lesizvezdyglamp/'}
const chips=(v,choices,act)=>`<div class="choices">${choices.map(([id,name])=>btn(act+':'+id,name,id===v?'selected':'','','aria-pressed="'+(id===v)+'"')).join('')}</div>`
const brand=()=>`<a href="#top" class="brand" aria-label="Лес и Звёзды">${emblem}<span>Лес и Звёзды<small>GLAMPING</small></span></a>`
const nav=()=>[['cabins',w('houses')],['availability',t('Календарь','Күнтізбе','Calendar')],['experiences',w('extras')],['territory',w('map')],['reviews',t('Отзывы','Пікірлер','Reviews')],['contacts',w('contacts')]].map(([id,s])=>`<a href="#${id}">${s}</a>`).join('')
const img=(name,alt='',cls='')=>`<img src="assets/${name}.webp" alt="${attr(alt)}" class="${cls}" loading="lazy">`
const favBtn=(id,cls='circle')=>btn('fav:'+id,icon('heart',20,fav.includes(id)),cls+(fav.includes(id)?' liked':''),w('fav')+' · '+house(id)[0],`aria-pressed="${fav.includes(id)}"`)
const action=(v)=>icon(v,18)
const scene=()=>`<div class="scene" aria-label="${t('Время суток','Тәулік уақыты','Time of day')}">${[['sun',t('День','Күн','Day')],['moon',t('Ночь','Түн','Night')]].map(([ico,s],j)=>btn('scene:'+j,icon(ico,17)+s,Number(nightMode)===j?'active':'','','aria-pressed="'+(Number(nightMode)===j)+'"')).join('')}</div>`
function render(){
 document.title=t('Лес и Звёзды — глэмпинг в Жукее · Демо','Лес и Звёзды — Жөкейдегі глэмпинг · Демо','Forest & Stars — Zhukey glamping · Demo')
 document.documentElement.lang=['ru','kk','en'][lang]
 app.innerHTML=`<main id="top">
 <section class="hero ${nightMode?'':'day'}">
  <div class="backdrop"><img class="dawn" src="assets/day.webp" alt="" fetchpriority="low"><img class="dusk" src="assets/night.webp" fetchpriority="high" alt=""><div class="stars">${C.range(0,19).map(i=>`<i style="left:${(i*37+19)%87+6}%;top:${(i*17+5)%29+2}%;animation-delay:-${i*.7}s"></i>`).join('')}</div></div>
  <header class="wrap">${brand()}<nav>${nav()}</nav>
   <div class="tools">
   ${btn('language',icon('globe',18)+['RU','KZ','EN'][lang]+icon('down',13),'language')}
   ${btn('favorites',icon('heart',22)+(fav.length?`<b>${fav.length}</b>`:''),'topHeart',w('fav'))}
   ${btn('dates',w('book')+icon('ne',17),'topBook')}
   ${ib('menu','menu',t('Меню','Мәзір','Menu'),'onlyMob',25)}</div>
  </header>
  <div class="heroBody wrap">
   <div class="eyebrow"><i></i>${icon('star',15,true)}${t('Глэмпинг у Бурабая','Бурабай маңындағы глэмпинг','Glamping near Burabay')}</div>
   <h1>${lang===2?'Forest <em>&</em> Stars':lang===1?'Орман <em>мен</em> жұлдыздар':'Лес <em>и</em> Звёзды'}</h1>
   <p>${t('Уютные домики среди сосен и тысячи звёзд<br>над головой. В 23 км от Борового.','Қарағай арасында жайлы үйлер мен жұлдызды аспан.<br>Бурабайдан 23 км жерде.','Cosy cabins under a canopy of pines and stars.<br>Just 23 km from Burabay.')}</p>
   ${btn('tour',`<span>${icon('play',17,true)}</span>${t('Смотреть глэмпинг','Глэмпингті көру','Explore the retreat')}`,'play')}
  </div>
  <div class="heroFoot wrap"><div class="heroLocation">${icon('pin',18)}${t('Жукей, Казахстан','Жөкей, Қазақстан','Zhukey, Kazakhstan')}${btn('about',w('demo'),'introDemo')}</div><div id="scene">${scene()}</div></div>
  <div class="search wrap" id="search">${searchBar()}</div>
 </section>
 <div class="wrap bodyContent">
  <section id="cabins"></section>
  <section id="availability" class="block"></section>
  <section id="experiences" class="block">
    <div class="heading"><h2>${t('Чем заняться','Демалыс түрлері','Make it yours')}</h2>${btn('gift',icon('gift')+w('gift'),'outline')}</div>
    <div id="extras">${extraCards()}</div>
  </section>
  <section id="territory" class="block">
   <div class="heading"><h2>${t('Карта глэмпинга','Глэмпинг картасы','Around the retreat')}</h2><span class="muted">${t('Схема для демо','Демо сызбасы','Illustrative map')}</span></div>
   <div id="mapRoot">${mapView()}</div>
  </section>
  <section id="reviews" class="block">
   <div class="heading"><h2>${t('Галерея и отзывы','Галерея мен пікірлер','Gallery and reviews')}</h2>${btn('gallery',icon('photo')+w('gallery'),'outline')}</div>
   <div class="realShots">${photos.slice(0,4).map((n,i)=>btn('gallery:'+i,img(n), 'shot',w('gallery')+' '+(i+1))).join('')}</div>
   <div class="ratings"><small>${ext(addresses.map+'gallery/',t('Реальные фото на Яндекс Картах ↗','Яндекс Карталардағы нақты фотолар ↗','Real photos on Yandex Maps ↗'))}</small>
   ${ext(addresses.gis+'/tab/reviews','<strong>4,8 ★</strong> '+t('433 оценки в 2ГИС','2GIS-те 433 баға','433 ratings on 2GIS')+icon('ne',17))}
   ${ext(addresses.map+'reviews/','<strong>4,8 ★</strong> '+t('59 оценок на Яндекс Картах','Яндекс Карталарда 59 баға','59 ratings on Yandex Maps')+icon('ne',17))}</div>
  </section>
  <section class="block faq"><h2>${t('Вопросы и ответы','Сұрақтар мен жауаптар','Good to know')}</h2><div>${faq()}</div></section>
 </div>
 </main>
 <footer id="contacts"><div class="wrap">
 <div class="footTop"><div>${brand()}<p>${t('Казахстан, Акмолинская область, село Жукей','Қазақстан, Ақмола облысы, Жөкей ауылы','Zhukey, Akmola Region, Kazakhstan')}<br>${t('ул. Шоссейная, 23а','Шоссейная көшесі, 23а','23A Shosseynaya Street')}</p>
 ${ext(addresses.route,t('Построить маршрут','Бағыт құру','Get directions')+icon('ne',17),'outline')}</div>
 <div class="contact"><a href="tel:+77764579213">+7 776 457 92 13</a>${ext(addresses.ig,'Instagram '+icon('ne',16))}${ext('https://wa.me/77764579213','WhatsApp '+icon('ne',16))}</div>
 <div id="weather"></div>
 </div>
 <div class="footEnd"><span>${w('note')}</span>${btn('about',t('О демо','Демо туралы','About the demo'))}${btn('admin',icon('settings',18)+w('admin'))}</div>
 </div></footer><div id="dock"></div>`
 refresh();renderWeather()
}
function field(act,ico,name,value){
 return btn(act,`${icon(ico,23)}<span><small>${name}</small><b>${value}</b></span>${icon('down',15)}`,'field')
}
function searchBar(){
 const compact=innerWidth<1130&&innerWidth>760||innerWidth<=425
 return field('dates','date',w('in'),date(q.a,compact)+', '+dayName(q.a))+field('departure','date',w('out'),date(q.b,compact)+', '+dayName(q.b))+
 field('guests','people',w('guests'),guests(q.adults+q.kids)+(q.pet?' + 1':''))+
 field('types','home',w('type'),q.id<0?w('any'):house(q.id)[0])+
 btn('find',icon('search',21)+w('find'),'primary searchBtn')
}
function refresh(){
 $('#search').innerHTML=searchBar()
 $('.topHeart').innerHTML=icon('heart',22)+(fav.length?`<b>${fav.length}</b>`:'')
 $('#cabins').innerHTML=catalog();refreshBoard()
 $('#extras').innerHTML=extraCards()
 $('#dock').innerHTML=btn('dates',icon('date',19)+span())+btn('find',w('find')+icon('arrow',17),'primary')
 dock()
}
function card(id){
 const h=C.houses[id],ok=C.available(db,{...q,id}).length>0
 const value=searched&&ok?price(C.quote(db,id,q).base):w('from')+price(db.prices[id])
 return `<article class="card">
  <div class="cardImg">${btn('house:'+id,img('cabin-'+id,house(id)[0]),'enter',house(id)[0])}${favBtn(id)}${!db.enabled[id]?`<small class="badge">${w('busy')}</small>`:searched&&ok?`<small class="badge">${w('free')}</small>`:''}</div>
  <div class="row"><h3>${btn('house:'+id,house(id)[0])}</h3>${ib('house:'+id,'ne',house(id)[0],'',21)}</div>
  <div class="spec">${spec(id)}</div>
  <div class="money"><b>${value}</b> <span>/ ${searched&&ok?nights(q.b-q.a):w('night')}</span></div>
 </article>`
}
function spec(id){
 const h=C.houses[id]
 return `<span>${icon('people',16)}${t('до '+h.cap,h.cap+' адамға дейін','up to '+h.cap)}</span><span>${icon('size',15)}${h.area} ${t('м²','м²','m²')}</span><span>${icon('bed',18)}${h.beds}</span>`
}
function catalog(){
 let ids=searched?C.available(db,q):[0,1,2,3].filter(i=>db.enabled[i])

 const near=searched&&ids.length===0?C.nearest(db,q):null
 return `<div class="heading"><h2>${searched?t('Свободные домики','Бос үйлер','Available cabins'):t('Наши домики','Біздің үйлер','Our cabins')}</h2>
 <div class="tools">${btn('compare',icon('compare',18)+w('compare'),'outline') }${btn('map',icon('map',18)+t('На карте','Картада','Map'),'outline')}</div></div>
 ${searched?`<div class="results">${btn('dates',icon('date',17)+span())}${btn('guests',icon('people',18)+guests(q.adults+q.kids)+(q.pet?' · '+w('pets'):''))}${btn('types',q.id<0?w('all'):house(q.id)[0])}${btn('reset',w('clear')+icon('x',16))}</div>`:''}
 ${ids.length?`<div class="cards">${ids.map(card).join('')}</div>`:`<div class="empty"><h3>${t('Нет подходящих домиков','Қолжетімді үй жоқ','No matching cabins')}</h3><p>${near?t('Ближайшие свободные даты','Жақын бос күндер','Next available dates'):t('Попробуйте изменить условия поиска.','Іздеу шарттарын өзгертіңіз.','Try adjusting your search.')}</p>${near?btn('nearest',span(near)+icon('arrow'),'primary'):btn('reset',w('all'),'primary')}</div>`}
 <div class="caption">${btn('about',icon('info',16)+w('note'))}${btn('dates',w('dates')+icon('arrow',17))}</div>`
}
function extraCards(){
 return `<div class="extras">${options().map(([ico,name,desc,p,per],i)=>btn('extra:'+i,`<div class="row">${icon(ico,28)}<span class="circle">${icon(extras.includes(i)?'check':'plus',18)}</span></div><h3>${name}</h3><p>${desc}</p><b>${price(p)}</b> <small>${per}</small>`,'service '+(extras.includes(i)?'selected':''),name,'aria-pressed="'+extras.includes(i)+'"')).join('')}</div>
 ${extras.length?`<div class="caption"><span>${w('chosen')}: ${extras.length} · ${price(C.quote(db,0,q,extras).total-C.quote(db,0,q).total)}</span>${btn('pick',t('К выбору домика','Үйді таңдау','Choose a cabin')+icon('arrow',18))}</div>`:''}`
}

function faq(){
 const rows=[
  [t('Как узнать, какие даты свободны?','Бос күндерді қалай көремін?','How do I check availability?'),t('Откройте календарь в поиске или в карточке домика. Точка под датой показывает наличие на эту ночь. Дата выезда не оплачивается.','Күнтізбені іздеу бетінде немесе үй карточкасында ашыңыз. Нүкте түннің бос екенін көрсетеді. Шығу күні үшін ақы алынбайды.','Open the search calendar or a cabin. Dots indicate overnight availability. Your check-out day is not charged.')],
  [t('Можно ли с питомцем?','Үй жануарымен келуге бола ма?','May I bring a pet?'),t('В демо доступны А-фрейм и барнхаус. Отметьте питомца в разделе «Гости», чтобы учесть доплату 5 000 ₸ за поездку. Правила уточните у администратора.','Демода А-фрейм және барнхаус қолжетімді. «Қонақтар» бөлімінде белгілеңіз. Қосымша төлем 5 000 ₸. Ережені әкімшіден сұраңыз.','In this demo, the A-frame and barnhouse allow pets. Select a pet under Guests to include the 5,000 ₸ fee per stay. Check the rules with the host.')],
  [t('Что входит в стоимость?','Бағаға не кіреді?','What does the rate include?'),t('В расчёт входят выбранные ночи и отмеченные услуги. Пятница, суббота и праздники могут стоить дороже. Разбивка по ночам видна перед заявкой.','Таңдалған түндер мен қызметтер кіреді. Жұма, сенбі және мереке күндері баға жоғары болуы мүмкін. Әр түннің құнын өтінімге дейін көресіз.','The quote includes your nights and selected extras. Fridays, Saturdays and holidays may cost more. Review each nightly rate before requesting.')],
  [t('Как подтвердить бронь?','Брондау қалай расталады?','How is my stay confirmed?'),t('Здесь можно собрать пример заявки. Открытие WhatsApp не отправляет её автоматически. Реальные цены, время заезда и бронь подтверждает только глэмпинг.','Бұл жерде үлгі өтінім жасалады. WhatsApp ашылғанда хабарлама автоматты түрде жіберілмейді. Бронды, келу уақытын және бағаны глэмпинг растайды.','You can prepare a sample request. Opening WhatsApp does not send it. Only the property can confirm a rate, check-in time or booking.')]
 ]
 return rows.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')
}
function mapView(){
 const points=[[23,28],[68,23],[78,64],[37,73]]
 const trees=C.range(0,150).map(n=>[n*271%701,n*n*457%419,0.5+((n*53)%100)*.009]).sort((a,b)=>a[1]-b[1])
 const svg=`<svg viewBox="0 0 700 420" role="img" aria-label="${w('map')}"><defs>
 <g id="pine"><path d="M0-40-10-20-6-21-14-7Q0-2 14-7L6-21 10-20Z" fill="#849e7d"/><path d="M0-40-10-20-6-21-14-7l14 2Z" fill="#557960"/><path stroke="#6f7455" stroke-width="2" d="M0-16V0"/></g>
 <pattern id="slope" width="140" height="40" patternUnits="userSpaceOnUse"><path d="M0 16Q30-6 70 16T140 16" stroke="#94ad80" opacity=".25" fill="none"/></pattern></defs>
 <path fill="#dce4ca" d="M0 0h700v420H0z"/><path fill="url(#slope)" d="M0 0h700v420H0z"/>
 <path d="M0 240Q100 210 230 216T432 255Q532 290 548 261M165 105Q180 215 270 220T462 90M265 302Q270 212 203 216" fill="none" stroke="#bdac85" stroke-width="19" stroke-linecap="round"/>
 <path d="M0 240Q100 210 230 216T432 255Q532 290 548 261M165 105Q180 215 270 220T462 90M265 302Q270 212 203 216" fill="none" stroke="#fff5d9" stroke-width="15" stroke-linecap="round"/>
 ${trees.filter(([x,y])=>y<185||y>310||x>600).map(([x,y,s])=>`<use href="#pine" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
 <path d="M18 226v-24l-5 8m5-8 5 8" fill="none" stroke="#2a4432" stroke-width="2"/><text font-size="14" x="12" y="197">N</text>
 <text font-size="16" x="26" y="266" fill="#466449">${t('Въезд','Кіру','Entry')}</text>
 </svg>`
 return `<div class="plan">${svg}${points.map(([x,y],i)=>`<div style="left:${x}%;top:${y}%">${btn('mapPoint:'+i,icon(i===3?'tent':'home',17)+house(i)[0],mapId===i?'selected':'')}</div>`).join('')}</div>
 <div class="mapCard">${img('cabin-'+mapId,house(mapId)[0])}<h3>${house(mapId)[0]}</h3><div class="spec">${spec(mapId)}</div>${btn('house:'+mapId,t('О домике','Үй туралы','Cabin details')+icon('arrow'),'outline')}</div>`
}
function renderWeather(){
 const box=$('#weather')
 if(box)box.innerHTML=`<b>${icon(weather?.is_day?'sun':'moon')} ${t('Жукей','Жөкей','Zhukey')} ${weather?Math.round(weather.temperature_2m)+'°C':''}</b><small>${weather?t('Погода сейчас','Қазіргі ауа райы','Current weather'):t('Погода в глэмпинге','Глэмпингтегі ауа райы','Local weather')}</small>${ext('https://open-meteo.com/en/docs?latitude=52.93&longitude=70.59','Open-Meteo '+icon('ne',16))}`
}
function dock(){ $('#dock')?.classList.toggle('show',media.matches&&$('#search').getBoundingClientRect().bottom<0&&!panel.open)}
function jump(id){document.getElementById(id)?.scrollIntoView({block:'start'})}
function warn(text){
 $('#toast').textContent=text;$('#toast').classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),3200)
}


function openPanel(kind,title,html,cls='',preserve=false){
 const old=panel.scrollTop,active=document.activeElement?.dataset?.do
 if(kind!=='gallery') stopSlides()
 modal=kind
 panel.className=cls
 panel.innerHTML=`<div class="dialogHead"><h2 id="panel-title">${title}</h2>${ib('close','x',w('close'))}</div><div class="content">${html}</div><div id="feedback" role="status"></div>`
 if(!panel.open){panel.showModal();document.body.classList.add('locked')}
 panel.scrollTop=preserve?old:0
 if(preserve&&active)panel.querySelector('[data-do="'+active+'"]')?.focus({preventScroll:true})
}
function notice(s){
 if(!panel.open)return warn(s)
 const p=$('#feedback')
 p.textContent=s;p.classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>p.classList.remove('show'),3000)
}
function closePanel(){
 stopSlides();modal='';panel.close();document.body.classList.remove('locked');dock()
}
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
panel.addEventListener('click',e=>{
 if(e.target===panel){
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()
 }
})
function monthStart(offset){
 const d=C.day(today)
 return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset,1)/86400000
}
function offset(n){const d=C.day(n),now=C.day(today);return (d.getUTCFullYear()-now.getUTCFullYear())*12+d.getUTCMonth()-now.getUTCMonth()}
function monthNav(m,admin=false){
 const action=admin?'adminMonth':'month'
 return `<div class="monthNav">${btn(action+':-1',icon('left',16),'circle',t('Предыдущий месяц','Алдыңғы ай','Previous month'),m<=0?'disabled':'')}${btn(action+':1',icon('right',16),'circle',t('Следующий месяц','Келесі ай','Next month'),m>=offset(limit)?'disabled':'')}</div>`
}
function month(m,admin=false){
 const first=monthStart(m),next=monthStart(m+1)
 const label=lang===1?kzMonth[C.day(first).getUTCMonth()]+' '+C.day(first).getUTCFullYear():C.day(first).toLocaleDateString(loc(),{month:'long',year:'numeric',timeZone:'UTC'})
 const heading=C.range(4,11).map(n=>`<small>${dayName(n)}</small>`).join('')
 const pads='<i></i>'.repeat((C.day(first).getUTCDay()+6)%7)
 const a=admin?adminStart:cal.a,b=admin?adminEnd:cal.b
 const cells=C.range(first,next).map(n=>{
   const outside=n<today||n>limit
   const ids=admin?[adminId]:C.available(db,cal,n,n+1)
   const booking=admin&&db.slots.find(s=>s.id===adminId&&s.a<=n&&n<s.b)
   const status=admin?(booking?booking.kind:'free'):!ids.length?'busy':ids.length===1&&cal.id<0?'few':'free'
   const edge=n===a||n===b,inside=a!==null&&b!==null&&n>a&&n<b
   const canLeave=!admin&&a!==null&&b===null&&n>a&&C.available(db,cal,a,n).length
   const disabled=outside||(!admin&&(!ids.length||n===limit)&&!canLeave)
   const klass=[outside?'past':status,edge?'edge':'',inside?'within':'',n===today?'today':'',canLeave?'validEnd':''].join(' ')
   const hint=outside?'':canLeave?w('out'):w(booking?'busy':status)
   const cost=!outside&&ids.length&&!booking&&n<limit?Math.min(...ids.map(i=>C.night(db,i,n))):0
   const tag=cost?price(cost):hint
   return btn((admin?'adminDay:':'day:')+n,`<b>${C.day(n).getUTCDate()}</b><i></i>`,'cell '+klass,date(n)+' · '+hint+(cost?' · '+tag:''),`data-date="${n}" ${disabled?'disabled':''} aria-pressed="${edge||inside}"`)
 }).join('')
 return `<div class="month"><strong>${label}</strong><div class="days">${heading+pads+cells}</div></div>`
}
function startDates(back='',departure=false){
 cal={...q}
 if(back)cal.id=unit
 if(departure&&C.available(db,cal,q.a,q.a+1).length)cal.b=null
 calMonth=Math.min(offset(cal.a),offset(limit));calBack=back
 calendar()
}
function calendar(keep=false){
 const finished=cal.a!==null&&cal.b!==null
 const matches=finished?C.available(db,cal):[]
 const can=matches.length>0
 const prompt=!C.eligible(db,cal).length?t('Измените число гостей или тип домика','Қонақтар санын немесе үй түрін өзгертіңіз','Change the guest count or cabin type'):cal.a===null?w('in'):!finished?w('out'):!can?t('На этот срок нет мест','Бұл мерзімге орын жоқ','Sold out for these dates'):nights(cal.b-cal.a)+' · '+(cal.id<0?w('from'):'')+price(Math.min(...matches.map(i=>C.quote(db,i,cal,extras).total)))
 const select=calBack?`<b>${house(unit)[0]}</b>`:`<select aria-label="${w('type')}" id="calType">${[-1,0,1,2,3].map(i=>`<option value="${i}" ${cal.id===i?'selected':''}>${i===-1?w('all'):house(i)[0]}</option>`).join('')}</select>`
 openPanel('calendar',w('dates'),`<div class="row calTools">${select}${monthNav(calMonth)}</div>
 <div class="months">${month(calMonth)}${calMonth<offset(limit)?month(calMonth+1):''}</div>
 <div class="legend"><span class="free"><i></i>${w('free')}</span>${cal.id<0?`<span class="few"><i></i>${w('few')}</span>`:''}<span class="busy"><i></i>${w('busy')}</span>${btn('clearCal',w('clear'))}</div>
 <div class="row calSummary"><div><strong>${cal.a!==null?date(cal.a,true):w('in')} — ${cal.b!==null?date(cal.b,true):w('out')}</strong><small>${prompt}</small></div>
 ${btn('applyDates',(calBack?w('done'):w('find'))+icon('arrow',18),'primary','',can?'':'disabled')}</div>`,'wide calendar',keep)
}
function chooseDay(n){
 if(cal.a===null||cal.b!==null||n<=cal.a){cal.a=n;cal.b=null}
 else if(C.available(db,cal,cal.a,n).length){cal.b=n}
 else {
  const later=C.nearest(db,{...cal,b:n},cal.a+1)
  if(later){cal.a=later.a;cal.b=later.b;calMonth=offset(cal.a);calendar(true)}
  notice(later?t('Есть занятые ночи. Предложен ближайший свободный период.','Кей түндер бос емес. Ең жақын мерзім ұсынылды.','Some nights are booked. Showing the next available stay.'):t('Выберите более короткий срок','Қысқа мерзімді таңдаңыз','Choose a shorter stay'))
  return
 }
 calendar(true)
}
let guestBack=''
function guestPanel(keep=false){
 const counters=[['adults',t('Взрослые','Ересектер','Adults')],['kids',t('Дети','Балалар','Children')]]
 const max=guestBack&&guestBack!=='weekends'?C.houses[unit].cap:6
 openPanel('guests',w('guests'),counters.map(([k,title])=>`<div class="counter"><b>${title}</b><div>${btn('count:'+k+':-1',icon('minus'),'circle','− '+title,draft[k]<=(k==='kids'?0:1)?'disabled':'')}<b>${draft[k]}</b>${btn('count:'+k+':1',icon('plus'),'circle','+ '+title,draft.adults+draft.kids>=max?'disabled':'')}</div></div>`).join('')+
 `<label class="counter"><span><b>${w('pets')}</b><small>+ 5 000 ₸ · ${house(0)[0]}, ${house(2)[0]}</small></span><input type="checkbox" id="pet" ${draft.pet?'checked':''} ${guestBack&&guestBack!=='weekends'&&!C.houses[unit].pet&&!draft.pet?'disabled':''}></label>
 <p class="hint">${t('Максимум гостей','Ең көп қонақ саны','Guest limit')}: ${max}</p>
 ${btn('applyGuests',w('done'),'primary full')}`,'',keep)
}
function choicesPanel(type){
 if(type==='language')openPanel(type,'Язык / Language',['Русский','Қазақша','English'].map((n,i)=>btn('lang:'+i,n+(lang===i?icon('check'):''),'listRow')).join(''))
 if(type==='types')openPanel(type,w('type'),[-1,0,1,2,3].map(i=>btn('type:'+i,(i>=0?img('cabin-'+i)+house(i)[0]:w('all'))+(q.id===i?icon('check'):''),'listRow')).join(''))
}
function displayResults(){
 closePanel();searched=true;refresh();jump('cabins')
}
function comparison(){
 openPanel('compare',t('Сравнение домиков','Үйлерді салыстыру','Compare cabins'),`<p class="hint">${span()} · ${guests(q.adults+q.kids)} · ${nights(q.b-q.a)}</p>
 <div class="compare">${C.houses.map((h,i)=>`<section>${img('cabin-'+i)}<h3>${house(i)[0]}</h3>
 <p>${icon('people',18)} ${t('до','дейін','up to')} ${h.cap}</p><p>${icon('size',18)} ${h.area} ${t('м²','м²','m²')}</p><p>${icon('bed',18)} ${h.beds}</p>
 <p>${w('pets')} · ${h.pet?w('yes'):w('no')}</p>
 <strong>${C.available(db,{...q,id:i}).length?price(C.quote(db,i,q,extras).total):t('Недоступно','Қолжетімсіз','Unavailable')}</strong>
 ${btn('house:'+i,t('Подробнее','Толығырақ','View')+icon('arrow',16),'outline')}</section>`).join('')}</div>`,'wide')
}
function details(keep=false){
 const h=C.houses[unit],selected={...q,id:unit}
 const ok=C.available(db,selected).length,near=!ok&&C.fits(unit,q)&&db.enabled[unit]?C.nearest(db,selected):null
 openPanel('detail',house(unit)[0],`<div class="detail">
 <div><div class="roomShots">${img((detailImg?'in-':'cabin-')+unit,house(unit)[0])}
 ${favBtn(unit)}${ib('nextPhoto','right',w('gallery'))}
 <small>${detailImg+1} / 2</small></div><p>${house(unit)[1]}</p>
 <div class="spec">${spec(unit)}</div><small>${w('pets')}: ${h.pet?w('yes'):w('no')} · ${w('from')}${price(db.prices[unit])} / ${w('night')}</small></div>
 <div class="choose">
 ${btn('detailDates',icon('date')+span()+icon('down',16),'listRow') }
 ${btn('detailGuests',icon('people')+guests(q.adults+q.kids)+(q.pet?' + 1':'')+icon('down',16),'listRow')}
 ${ok?`<p class="positive">${icon('check',18)} ${w('free')} · ${nights(q.b-q.a)}</p>
 <h3>${price(C.quote(db,unit,q,extras).total)}</h3>${btn('checkout',t('Собрать поездку','Сапарды жоспарлау','Plan your stay')+icon('arrow',19),'primary full')}`:`<p>${!C.fits(unit,q)?t('Домик не подходит для выбранного состава гостей.','Бұл үй қонақтар құрамына сай келмейді.','This cabin does not fit your group.'):w('busy')}</p>
 ${near?btn('useNear',t('Ближайшие даты','Жақын күндер','Next dates')+' · '+span(near),'outline full'):btn('pick',w('all'),'outline full')}`}
 <small>${w('note')}</small></div></div>`,'wide',keep)
}


function checkout(keep=false){
 if(!C.available(db,{...q,id:unit}).length){details();return}
 const v=C.quote(db,unit,q,extras),summary=span()+' · '+nights(q.b-q.a)
 const nightsBill=C.range(q.a,q.b).map(n=>`<div class="line"><span>${date(n,true)} · ${dayName(n)} ${C.tariff(n)==='holiday'?t('Праздник','Мереке','Holiday'):''}</span><b>${price(C.night(db,unit,n))}</b></div>`).join('')
 openPanel('checkout',t('Ваша поездка','Сапарыңыз','Your stay'),`<div class="detail checkout">
 <div><div class="thumb">${img('cabin-'+unit)}<div><h3>${house(unit)[0]}</h3><small>${summary}</small></div></div>
 <div class="row edits">${btn('checkoutDates',icon('date',16)+w('dates'))}${btn('checkoutGuests',icon('people',16)+guests(q.adults+q.kids))}</div>
 <b>${w('extras')}</b>
 ${options().map(([ico,name,desc,c,per],j)=>`<label class="counter option">${icon(ico,20)}<span>${name}<small>${price(c)} ${per}</small></span><input type="checkbox" data-extra="${j}" ${extras.includes(j)?'checked':''}></label>`).join('')}
 </div>
 <div class="choose">
 <details class="receipt"><summary><span>${nights(q.b-q.a)} · ${price(v.base)}</span></summary>${nightsBill}</details>
 ${q.pet?`<div class="line"><span>${w('pets')}</span><b>${price(v.pet)}</b></div>`:''}
 ${extras.map(j=>`<div class="line"><span>${options()[j][1]}</span><b>${price(v.options[j])}</b></div>`).join('')}
 <div class="line sum"><span>${w('total')}</span><strong>${price(v.total)}</strong></div>
 ${location.protocol==='file:'?'':btn('share',icon('share',16)+t('Скопировать ссылку на поездку','Сапар сілтемесін көшіру','Copy trip link'),'share')}
 <label class="notes">${t('Пожелания','Тілектер','Special requests')}<textarea id="note" maxlength="350" rows="2" placeholder="${t('Например, поздний заезд','Мысалы, кеш келу','E.g. late arrival')}">${attr(comment)}</textarea></label>
 ${btn('request',t('Подготовить заявку','Өтінім дайындау','Prepare request')+icon('arrow',18),'primary full')}
 <small>${t('Демо. Заявка останется в этом браузере. Без оплаты и отправки.','Демо. Өтінім браузерде ғана қалады. Төлем және жіберу жоқ.','Demo. Request stays in this browser. No payment or sending.')}</small>
 </div></div>`,'wide',keep)
}
let comment=''
function message(r){
 return [t('Здравствуйте! Хочу уточнить доступность.','Сәлеметсіз бе! Бос күндерді білгім келеді.','Hello, I would like to check availability.'),house(r.id)[0],date(r.a)+' '+C.day(r.a).getUTCFullYear()+' — '+date(r.b)+' '+C.day(r.b).getUTCFullYear(),t('Взрослые','Ересектер','Adults')+': '+r.adults+', '+t('дети','балалар','children')+': '+r.kids,r.pet?w('pets'):'',r.extras.map(j=>options()[j][1]).join(', '),t('Расчёт по демотарифу','Демо есеп','Demo estimate')+' · '+price(r.total),r.comment].filter(Boolean).join('\n')
}
function request(){
 if(!C.available(db,{...q,id:unit}).length){details();return}
 const v=C.quote(db,unit,q,extras)
 lastRequest={...q,id:unit,extras:[...extras],total:v.total,comment,ref:Date.now()}
 db.requests.unshift(lastRequest)
 save()
 reviewRequest(lastRequest)
}
function reviewRequest(r){
 const txt=message(r)
 openPanel('review',t('Заявка готова','Өтінім дайын','Request ready'),`<p class="hint">${t('Только в демо. Домик не забронирован. WhatsApp откроет чат глэмпинга, сообщение отправляете вы.','Демо нұсқасы. Үй брондалмады. WhatsApp чаты ашылады, хабарды өзіңіз жібересіз.','Demo only. The cabin is not booked. WhatsApp opens the property’s chat. You choose whether to send.')}</p>
 <pre>${attr(txt)}</pre>
 ${ext('https://wa.me/77764579213?text='+encodeURIComponent(txt),w('wa')+icon('ne',18),'primary full')}
 ${btn('copy',icon('copy',17)+t('Копировать','Көшіру','Copy'),'outline full')}
 ${btn('adminInbox',w('admin')+icon('arrow',16),'linkBtn full')}`)
}
function favoritePanel(){
 openPanel('favorites',w('fav'),fav.length?fav.map(i=>`<div class="row favorite">${btn('house:'+i,img('cabin-'+i)+house(i)[0],'listRow') }${favBtn(i)}</div>`).join(''):`<div class="empty">${icon('heart',30)}<p>${t('Добавляйте домики с помощью сердечка.','Үйлерді жүрекше арқылы сақтаңыз.','Use the heart to save your favourite cabins.')}</p>${btn('reset',w('all'),'primary')}</div>`)
}
const photos=['in-0','in-1','in-3','in-2','day','cabin-1','cabin-2','cabin-3','night']
let playing=false
function stopSlides(){clearInterval(galleryTimer);playing=false}
function slides(){
 stopSlides();playing=true;galleryTimer=setInterval(()=>{galleryIndex=(galleryIndex+1)%photos.length;gallery()},4200)
}
function gallery(){
 const navbtn=(a,ic,txt)=>ib(a,ic,txt,'circle',19)
 openPanel('gallery',w('gallery')+' · '+w('demo'),`<div class="photoFrame">${img(photos[galleryIndex],w('gallery'))}</div>
 <div class="row slideNav"><span>0${galleryIndex+1} / 0${photos.length}</span>
 <div class="tools">${navbtn('prevSlide','left',t('Назад','Артқа','Back'))}${navbtn('pause',playing?'pause':'play',playing?t('Пауза','Кідірту','Pause'):t('Смотреть','Көру','Play'))}${navbtn('nextSlide','right',t('Далее','Келесі','Next'))}</div>
 ${ext(addresses.map+'gallery/',t('Яндекс Карты','Яндекс Карталар','Yandex Maps')+icon('ne',14))}</div>`,'wide gallery',modal==='gallery')
}
let giftAmount=50000
function gift(){
 openPanel('gift',w('gift'),`<div class="gift">${emblem}<h3>Лес и Звёзды</h3><strong>${price(giftAmount)}</strong><small>${w('demo')}</small></div>
 ${chips(giftAmount,[30000,50000,100000].map(v=>[v,price(v)]),'amount')}
 <label class="notes">${t('Для кого','Кімге','Recipient')}<input id="recipient" maxlength="35" autocomplete="off"></label>
 ${btn('download',t('Скачать образец','Үлгіні жүктеу','Download sample')+icon('down',18),'primary full')}
 <small>${t('Образец не имеет денежной стоимости и не действует для оплаты.','Үлгіні төлем ретінде пайдалануға болмайды.','Sample has no cash value and cannot be redeemed.')}</small>`)
}
function downloadGift(){
 const surface=document.createElement('canvas');surface.width=1440;surface.height=840
 const ctx=surface.getContext('2d')
 ctx.fillStyle='#102f29';ctx.fillRect(0,0,1440,840);ctx.strokeStyle='#d8bb87';ctx.lineWidth=2;ctx.strokeRect(40,40,1360,760)
 ctx.textAlign='center';ctx.fillStyle='#f2d193';ctx.font='600 30px Manrope';ctx.fillText(w('gift').toUpperCase(),720,155)
 ctx.fillStyle='#fff';ctx.font='500 128px Corm';ctx.fillText('Лес и Звёзды',720,332)
 ctx.font='600 56px Manrope';ctx.fillText(price(giftAmount),720,456)
 ctx.font='500 40px Manrope';ctx.fillText($('#recipient').value.trim(),720,587,1180)
 ctx.font='600 28px Manrope';ctx.fillStyle='#e4d2ae';ctx.fillText(t('ДЕМО  ·  НЕДЕЙСТВИТЕЛЬНО ДЛЯ ОПЛАТЫ','ДЕМО  ·  ТӨЛЕМГЕ ЖАРАМСЫЗ','DEMO  ·  NOT VALID FOR PAYMENT'),720,728)
 const a=document.createElement('a');a.href=surface.toDataURL();a.download='forest-gift-demo.png';a.click()
}
function about(){
 openPanel('about',w('demo'),`<div class="thumb"><img alt="Лес и Звёзды" src="assets/mark.svg"><h3>Лес и Звёзды</h3></div>
 <p>${t('Концепция для глэмпинга, подготовленная CIDZO. Это демонстрация, а не официальный сайт. Обложка, виды домиков и интерьеры созданы с помощью ИИ. Цены, удобства, схема и календарь показывают пример работы сервиса.','CIDZO ұсынған жоба. Бұл ресми сайт емес. Мұқаба, үйлер мен интерьерлер жасанды интеллект арқылы жасалған. Баға, қызметтер, сызба және күнтізбе мысал ретінде көрсетілген.','A concept by CIDZO, not an official booking site. Hero imagery, cabin views and interiors were generated with AI. Rates, amenities, map and calendar are examples.')}</p><p>${t('В галерее показаны визуализации. Ссылка на реальные фотографии и контакт WhatsApp взяты из Яндекс Карт. Данные о рейтингах на 21.12.2026. Все изменения сохраняются только в этом браузере.','Галереядағы суреттер үлгі ретінде берілген. Нақты фотосуреттерге сілтеме мен WhatsApp Яндекс Карталардан алынған. Бағалар 21.12.2026 күні тексерілді. Барлық өзгеріс осы браузерде ғана сақталады.','Gallery images are illustrative. Real photos and WhatsApp are linked from Yandex Maps. Ratings checked on 21 Dec 2026. Your changes stay in this browser.')}</p>${ext(addresses.ig,'Instagram '+icon('ne'),'outline full')}${btn('admin',w('admin'),'primary full')}`)
}


function save(){
 const success=write(key,db)
 refresh()
 if(!success)notice(t('Память недоступна, изменения временные.','Жад қолжетімсіз, өзгерістер уақытша.','Storage unavailable. Changes are temporary.'))
}
function admin(keep=false){
 const tabs=chips(adminTab,[[0,t('Календарь','Күнтізбе','Calendar')],[1,t('Тарифы','Тарифтер','Rates')],[2,t('Заявки','Өтінімдер','Requests')+' · '+db.requests.length]],'adminTab')
 let html=''
 if(adminTab===0){
  const busy=db.slots.map((s,i)=>({...s,index:i})).filter(s=>s.id===adminId&&s.a<monthStart(adminMonth+1)&&s.b>monthStart(adminMonth)).sort((a,b)=>a.a-b.a)
  const title=t('Закрыть даты','Күндерді жабу','Block dates'),booking=t('Добавить бронь','Бронь қосу','Add booking')
  const range=adminStart!==null&&adminEnd!==null?{a:adminStart,b:adminEnd}:null
  html=stats()+chips(adminId,C.houses.map((_,i)=>[i,house(i)[0]]),'adminHouse')+
  `<div class="detail owner"><div><div class="row"><b>${house(adminId)[0]}</b>${monthNav(adminMonth,true)}</div>${month(adminMonth,true)}
   <div class="legend"><span class="free"><i></i>${w('free')}</span><span class="booking"><i></i>${t('Бронь','Бронь','Booking')}</span><span class="blockDate"><i></i>${t('Закрыто','Жабық','Closed')}</span></div>
   </div><div class="choose">
   ${chips(adminMode,[['blockDate',title],['booking',booking]],'adminMode')}
   <p>${t('Выберите дату заезда и дату выезда. Ночь выезда останется свободной.','Келу және кету күнін таңдаңыз. Кету түні бос қалады.','Pick check-in and check-out. The departure night stays free.')}</p>
   <b>${adminStart!==null?date(adminStart,true):w('in')} — ${adminEnd!==null?date(adminEnd,true):w('out')}</b>
   ${btn('reserve',w('save'),'primary full','',range?'':'disabled')}
   <b>${t('Записи за месяц','Ай жазбалары','Month overview')}</b>
   <div class="records">${busy.map(s=>`<div class="line"><span>${span(s)}<small>${s.kind==='booking'?t('Бронь','Бронь','Booking'):t('Закрыто','Жабық','Closed')}${s.ref?' · #'+String(s.ref).slice(-5):''}</small></span>${ib('removeSlot:'+s.index,'trash',t('Освободить даты','Күндерді босату','Release dates'),'circle',17)}</div>`).join('')||'—'}</div>
   </div></div>`
 }
 if(adminTab===1){
  const input=(key,v,min,max)=>`<input required id="cost-${key}" type="number" min="${min}" max="${max}" step="1" value="${v}">`
  html=`<form id="rates"><p>${t('Отметьте доступные домики и укажите базовую цену за ночь в тенге.','Қолжетімді үйлерді белгілеп, түнгі бағаны теңгемен енгізіңіз.','Select active cabins and set nightly rates in tenge.')}</p>
  ${db.prices.map((v,i)=>`<div class="line"><label><input type="checkbox" id="enabled-${i}" ${db.enabled[i]?'checked':''}> ${house(i)[0]}</label><label>${input(i,v,1000,10000000)} ₸</label></div>`).join('')}
  <label class="line">${t('Пятница и суббота','Жұма және сенбі','Fridays and Saturdays')}<span>${input('weekend',db.weekend,0,300)} %</span></label>
  <label class="line">${t('Праздничные даты','Мереке күндері','Holidays')}<span>${input('holiday',db.holiday,0,300)} %</span></label>
  <small>${t('Праздничная надбавка заменяет надбавку за выходной.','Мерекелік үстеме демалыс үстемесінің орнына қолданылады.','Holiday surcharge replaces weekend surcharge.')}</small>
  <button class="primary full">${w('save')}</button></form>`
 }
 if(adminTab===2){
  html=db.requests.map((r,k)=>{
   const confirmed=db.slots.some(s=>s.ref===r.ref)
   return `<div class="request"><div class="row"><b>#${String(r.ref).slice(-5)} · ${house(r.id)[0]}</b><strong>${price(r.total)}</strong></div>
   <p>${span(r)} · ${guests(r.adults+r.kids)} ${r.pet?' · '+w('pets'):''}</p>
   <p>${r.extras.map(i=>options()[i][1]).join(' · ')} ${attr(r.comment)}</p>
   <div class="row">${confirmed?`<strong class="positive">${icon('check')} ${w('done')}</strong>`:btn('accept:'+k,t('Подтвердить бронь','Броньды растау','Confirm booking'),'outline')}${ib('removeReq:'+k,'trash',t('Удалить заявку','Өтінімді өшіру','Delete request'))}</div></div>`
  }).join('')||`<div class="empty">${t('Соберите заявку на странице домика. Она появится здесь.','Үй бетінде өтінім жасаңыз. Ол осында көрінеді.','Prepare a request on a cabin page to see it here.')}</div>`
 }
 openPanel('admin',w('admin'),tabs+html+`<div class="caption"><small>${t('Демо · Изменения видны только в этом браузере.','Демо · Өзгерістер тек осы браузерде.','Demo · Changes apply only to this browser.')}</small>${btn('export',t('Выгрузить CSV','CSV жүктеу','Export CSV'))}${btn('resetAdmin',t('Восстановить демо','Демоны қалпына келтіру','Reset demo'))}</div>`,'wide ownerModal',keep)
}
function trySlot(slot){
 if(C.reserve(db,slot,today)){
  adminStart=adminEnd=null;save();admin(true)
  notice(t('Сохранено в демо','Демода сақталды','Saved in demo'))
 }else notice(t('Даты заняты или домик выключен','Күндер бос емес немесе үй өшірулі','Dates conflict or cabin disabled'))
}
panel.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id!=='rates')return
 db.prices=db.prices.map((_,i)=>Number($('#cost-'+i).value))
 db.enabled=db.enabled.map((_,i)=>$('#enabled-'+i).checked)
 db.weekend=Number($('#cost-weekend').value);db.holiday=Number($('#cost-holiday').value)
 save();admin(true);notice(t('Тарифы обновлены','Тарифтер жаңартылды','Rates saved'))
})
window.addEventListener('storage',e=>{
 if(e.key===key&&e.newValue){
  db=JSON.parse(e.newValue);refresh()
  if(modal==='admin')admin(true)
  if(modal==='calendar')calendar(true)
  if(modal==='detail')details(true)
  if(modal==='checkout')checkout(true)
 }
})


function toggle(a,v){return a.includes(v)?a.filter(x=>x!==v):[...a,v]}
function stepSlide(i){stopSlides();galleryIndex=(galleryIndex+photos.length+i)%photos.length;gallery()}
function switchExtra(i){
 extras=toggle(extras,i);$('#extras').innerHTML=extraCards()
 if(modal==='checkout')checkout(true)
}
document.addEventListener('input',e=>{if(e.target.id==='note')comment=e.target.value})
document.addEventListener('change',e=>{
 if(e.target.id==='pet')draft.pet=e.target.checked
 if(e.target.id==='calType'){cal.id=Number(e.target.value);calendar(true)}
 if(e.target.dataset.extra!==undefined)switchExtra(Number(e.target.dataset.extra))
})
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]')
 if(!target){if(e.target.closest('dialog a[href^="#"]'))closePanel();return}
 const [k,v,x]=target.dataset.do.split(':'),i=Number(v)
 switch(k){
 case 'close':closePanel();break
 case 'menu':openPanel('menu',t('Меню','Мәзір','Menu'),`<div class="mobileMenu">${nav()}${btn('gift',w('gift'))}${btn('admin',w('admin'))}${btn('dates',w('book'),'primary')}</div>`);break
 case 'scene':nightMode=!!i;$('.hero').classList.toggle('day',!nightMode);$('#scene').innerHTML=scene();write('cidzo.lesizvezdy.night',nightMode);break
 case 'language':case 'types':guestBack=modal==='weekends'?'weekends':'';choicesPanel(k);break
 case 'lang':lang=i;write('cidzo.lesizvezdy.lang',lang);closePanel();render();break
 case 'type':q.id=i;closePanel();refresh();if(guestBack==='weekends')weekends();break
 case 'favorites':favoritePanel();break
 case 'fav':
  fav=toggle(fav,i);write('cidzo.lesizvezdy.fav',fav);refresh()
  if(modal==='favorites')favoritePanel()
  if(modal==='detail')details(true)
  if(!modal)warn(fav.includes(i)?t('Добавлено в избранное','Таңдаулыларға қосылды','Added to favourites'):t('Удалено из избранного','Таңдаулылардан өшірілді','Removed from favourites'))
  break
 case 'dates':case 'departure':startDates('',k==='departure');break
 case 'detailDates':case 'checkoutDates':startDates(modal);break
 case 'month':calMonth+=i;calendar(true);break
 case 'day':chooseDay(i);break
 case 'clearCal':cal.a=null;cal.b=null;calendar(true);break
 case 'applyDates':
  if(cal.a===null||cal.b===null||!C.available(db,cal).length)break
  q.a=cal.a;q.b=cal.b
  if(!calBack){q.id=cal.id;displayResults()}
  else {refresh();calBack==='detail'?details():checkout()}
  break
 case 'guests':case 'detailGuests':case 'checkoutGuests':
  guestBack=k==='guests'&&modal!=='weekends'?'':modal;draft={...q};guestPanel();break
 case 'count':draft[v]+=Number(x);guestPanel(true);break
 case 'applyGuests':
  if(guestBack&&guestBack!=='weekends'&&!C.fits(unit,draft)){notice(t('Уменьшите число гостей или уберите питомца','Қонақтар санын азайтыңыз немесе үй жануарын алып тастаңыз','Reduce the group size or remove your pet'));break}
  q=draft;refresh()
  if(!guestBack)closePanel()
  else if(guestBack==='weekends')weekends()
  else if(guestBack==='detail')details()
  else checkout()
  break
 case 'find':displayResults();break
 case 'reset':q=defaults();searched=false;closePanel();refresh();jump('cabins');break
 case 'nearest':Object.assign(q,C.nearest(db,q));displayResults();break
 case 'useNear':Object.assign(q,C.nearest(db,{...q,id:unit}));refresh();details();break
 case 'map':jump('territory');break
 case 'mapPoint':mapId=i;$('#mapRoot').innerHTML=mapView();break
 case 'pick':q.id=-1;displayResults();break
 case 'house':unit=i;detailImg=0;details();break
 case 'nextPhoto':detailImg=1-detailImg;details(true);break
 case 'compare':comparison();break
 case 'extra':switchExtra(i);break
 case 'checkout':checkout();break
 case 'request':request();break
 case 'copy':copyText(message(lastRequest));break
 case 'share':copyText(itineraryLink());break
 case 'best':weekends();break
 case 'page':boardStart=i===0?today:Math.max(today,Math.min(limit-pageDays(),boardStart+i*pageDays()));refreshBoard();break
 case 'duration':boardLength=i;refreshBoard();break
 case 'boardPick':case 'weekend':
  unit=i;q.a=Number(x);q.b=q.a+(k==='weekend'?2:boardLength);q.id=-1;detailImg=0;refresh();details();break
 case 'tour':case 'gallery':galleryIndex=i||0;if(k==='tour'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)slides();gallery();break
 case 'nextSlide':case 'prevSlide':stepSlide(k==='prevSlide'?-1:1);break
 case 'pause':playing?stopSlides():slides();gallery();break
 case 'gift':gift();break
 case 'amount':{const who=$('#recipient').value;giftAmount=i;gift();$('#recipient').value=who;break}
 case 'download':downloadGift();break
 case 'about':about();break
 case 'admin':case 'adminInbox':adminTab=k==='adminInbox'?2:0;adminStart=adminEnd=null;adminMonth=0;admin();break
 case 'adminTab':adminTab=i;admin();break
 case 'export':exportBookings();break
 case 'adminHouse':adminId=i;adminStart=adminEnd=null;admin(true);break
 case 'adminMonth':adminMonth+=i;admin(true);break
 case 'adminMode':adminMode=v;admin(true);break
 case 'adminDay':
  if(adminStart===null||adminEnd!==null||i<=adminStart){adminStart=i;adminEnd=null}
  else adminEnd=i
  admin(true);break
 case 'reserve':trySlot({id:adminId,a:adminStart,b:adminEnd,kind:adminMode});break
 case 'removeSlot':
  if(confirm(t('Освободить эти даты в демо?','Бұл күндерді босату керек пе?','Release these dates in the demo?'))){
   db.slots.splice(i,1);save();admin(true)
  }break
 case 'removeReq':
  if(confirm(t('Удалить заявку? Подтверждённая бронь останется в календаре.','Өтінімді жою керек пе? Бронь күнтізбеде қалады.','Delete request? Confirmed bookings remain on the calendar.'))){
   db.requests.splice(i,1);save();admin(true)
  }break
 case 'accept':{
  const {a,b,id,ref}=db.requests[i];adminId=id;adminMonth=offset(a);trySlot({a,b,id,ref,kind:'booking'});break}
 case 'resetAdmin':
  if(confirm(t('Удалить локальные изменения, заявки и восстановить демоданные?','Өзгерістер мен өтінімдерді жойып, демоны қайта бастау керек пе?','Discard local changes and requests to reset demo?'))){
   db={...C.seed(today),start:today};adminStart=adminEnd=null;adminMonth=0;save();admin()
  }break
 }
})
document.addEventListener('keydown',e=>{
 if(modal==='gallery'&&['ArrowLeft','ArrowRight'].includes(e.key))stepSlide(e.key==='ArrowRight'?1:-1)
})
let previousDays=innerWidth
window.addEventListener('resize',()=>{dock();if(previousDays!==innerWidth){previousDays=innerWidth;refreshBoard();$('#search').innerHTML=searchBar()}})


let boardStart=today,boardLength=1
const pageDays=()=>innerWidth<400?4:innerWidth<660?5:innerWidth<930?7:innerWidth<1250?10:14
function availability(){
 const start=boardStart,len=Math.min(pageDays(),limit-start),ns=C.range(start,start+len)
 const count=chips(boardLength,[1,2,3].map(i=>[i,nights(i)]),'duration')
 const days=ns.map(n=>`<div class="colHead ${[0,6].includes(C.day(n).getUTCDay())?'weekend':''}">${dayName(n)}<b>${C.day(n).getUTCDate()}</b></div>`).join('')
 const rows=C.houses.map((houseInfo,id)=>{
   const possible=C.fits(id,q)
   const label=house(id)[0]
   return btn('house:'+id,img('cabin-'+id)+label,'boardName')+ns.map(n=>{
    const end=n+boardLength
    const free=C.free(db,id,n,end)&&end<=limit
    const total=price(C.quote(db,id,{...q,a:n,b:end},extras).total)
    const hint=free?(possible?total:t('Проверьте состав гостей','Қонақ санын тексеріңіз','Check party size')):w('busy')
    return btn('boardPick:'+id+':'+n,free?icon(possible?'check':'people',16):'–','slot '+(free?(possible?'open':'unfit'):'closed'),label+' · '+date(n)+' · '+hint,free?'':'disabled')
   }).join('')
 }).join('')
 return `<div class="heading"><h2>${t('Свободные даты','Бос күндер','Availability')}</h2>${btn('best',icon('star',18)+t('Подобрать выходные','Демалыс күнін таңдау','Find a weekend'),'outline')}</div>
 <div class="board">
 <div class="row boardTop">${count}
 <div class="tools">
 ${btn('page:-1',icon('left',16),'circle',t('Раньше','Ертерек','Earlier'),start===today?'disabled':'')}
 ${btn('page:0',date(start,true)+' — '+date(start+len-1,true),'boardRange',t('К сегодняшней дате','Бүгінге','Jump to today'))}
 ${btn('page:1',icon('right',16),'circle',t('Позже','Кейінірек','Later'),start+len>=limit?'disabled':'')}</div></div>
 <div class="slotGrid" style="--days:${len}"><span class="boardLabel">${w('in')}</span>${days}${rows}</div>
 <div class="legend"><span class="free"><i></i>${w('free')}</span><span class="busy"><i></i>${w('busy')}</span>
 ${C.houses.some((_,i)=>!C.fits(i,q))?`<span class="few"><i></i>${t('Другой состав гостей','Басқа қонақ саны','Different party size')}</span>`:''}
 ${btn('guests',guests(q.adults+q.kids)+(q.pet?' · '+w('pets'):'')+icon('down',14))}</div></div>
 <div class="caption">${t('Выберите день заезда в строке домика. Таблица учитывает все ночи поездки.','Үй жолынан келу күнін таңдаңыз. Кесте сапардың барлық түнін ескереді.','Choose a check-in date in a cabin row. Availability covers the whole stay.')}</div>`
}
function refreshBoard(){$('#availability').innerHTML=availability()}
function weekends(){
 const results=[]
 let day=today
 while(C.day(day).getUTCDay()!==5)day++
 for(let a=day;a<day+56;a+=7){
  const opt={...q,a,b:a+2}
  const list=C.available(db,opt).map(id=>({id,a,total:C.quote(db,id,opt,extras).total})).sort((a,b)=>a.total-b.total)
  if(list.length)results.push(list[0])
 }
 const cheapest=Math.min(...results.map(r=>r.total))
 openPanel('weekends',t('Выходные в лесу','Орманда демалу','Forest weekends'),`<p class="hint">${t('Лучшие цены на ближайшие 8 выходных с пятницы по воскресенье. Учитываем гостей и выбранные услуги.','Алдағы 8 демалысқа жұмадан жексенбіге дейінгі ең жақсы бағалар. Қонақтар мен қызметтер ескерілген.','Best Friday-to-Sunday rates for the next eight weekends including your group and extras.')}</p>
 <div class="row edits">${btn('guests',icon('people',16)+guests(q.adults+q.kids))}${btn('types',q.id<0?w('all'):house(q.id)[0])}</div>
 ${results.length?results.map(({id,a,total})=>btn('weekend:'+id+':'+a,`<span>${date(a,true)} — ${date(a+2,true)}<small>${house(id)[0]}</small></span><b>${total===cheapest?icon('star',16,true):''} ${price(total)}</b>`,'listRow weekendChoice')).join(''):`<p>${t('Нет подходящих вариантов. Измените условия поиска.','Нұсқа жоқ. Іздеу шарттарын өзгертіңіз.','No matches. Try adjusting your search.')}</p>`}`)
}
function itineraryLink(){
 const url=new URL(location.href)
 url.hash='trip='+[unit,q.a,q.b,q.adults,q.kids,Number(q.pet),extras.reduce((mask,j)=>mask|(1<<j),0)].join('.')
 return url.href
}
function fromHash(){
 const hash=location.hash
 if(hash==='#admin'){adminTab=0;admin();return}
 if(hash==='#calendar'){startDates();return}
 if(hash.startsWith('#trip=')){
  const [id,a,b,adults,kids,pet,mask]=hash.slice(6).split('.').map(Number)
  if(![id,a,b,adults,kids,pet,mask].every(Number.isSafeInteger)||id<0||id>=4||a<today||b>limit||b<=a||kids<0||adults<1||kids+adults>6||![0,1].includes(pet)||mask<0||mask>15){
   warn(t('Проверьте даты и состав гостей','Күндер мен қонақ санын тексеріңіз','Check the dates and group size'));return
  }
  q={id,a,b,adults,kids,pet:Boolean(pet)};unit=id
  extras=[0,1,2,3].filter(j=>mask&(1<<j))
  searched=true;refresh();checkout()
 }
}
async function copyText(txt){
 try{await navigator.clipboard.writeText(txt);notice(t('Скопировано','Көшірілді','Copied'))}
 catch{prompt(t('Скопируйте текст','Мәтінді көшіріңіз','Copy the text'),txt)}
}
let startX=0
panel.addEventListener('touchstart',e=>{
 startX=e.target.closest('.roomShots,.photoFrame')?e.touches[0].clientX:null
},{passive:true})
panel.addEventListener('touchend',e=>{
 if(startX===null)return
 const dx=e.changedTouches[0].clientX-startX
 if(Math.abs(dx)>55){
  if(modal==='gallery')stepSlide(dx>0?-1:1)
  if(modal==='detail'){detailImg=1-detailImg;details(true)}
 }
 startX=null
},{passive:true})


function stats(){
 let occupied=0,supply=0
 for(let n=today;n<today+30;n++){
  for(let id=0;id<4;id++){
   if(!db.enabled[id])continue
   const match=db.slots.find(s=>s.id===id&&s.a<=n&&n<s.b)
   if(match?.kind==='booking')occupied++
   if(!match||match.kind==='booking')supply++
  }
 }
 const pending=db.requests.filter(r=>!db.slots.some(s=>s.ref===r.ref)).length
 const values=[[C.houses.filter((_,i)=>C.free(db,i,today,today+1)).length,t('Свободно сегодня','Бүгін бос','Free today')],[supply?Math.round(occupied*100/supply)+'%':'—',t('Загрузка · 30 дней','Жүктеме · 30 күн','Occupancy · 30 days')],[pending,t('Новые заявки','Жаңа өтінімдер','Pending requests')]]
 return `<div class="stats">${values.map(([n,k])=>`<div><b>${n}</b><small>${k}</small></div>`).join('')}</div>`
}
function exportBookings(){
 const iso=n=>C.day(n).toISOString().slice(0,10)
 const csv=[[w('type'),w('in'),w('out'),t('Статус','Мәртебе','Status'),w('total')+' KZT']]
 for(const s of db.slots.slice().sort((a,b)=>a.a-b.a)){
  const req=s.ref&&db.requests.find(r=>r.ref===s.ref)
  csv.push([house(s.id)[0],iso(s.a),iso(s.b),s.kind==='booking'?t('Бронь','Бронь','Booking'):t('Закрыто','Жабық','Closed'),req?.total||''])
 }
 const blob=new Blob(['\ufeff'+csv.map(line=>line.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='forest-bookings-'+iso(today)+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}

