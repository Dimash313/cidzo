'use strict'
const $=s=>document.querySelector(s), page=$('#page'), panel=$('#panel'), S=Stay
const locales=['ru-RU','kk-KZ','en-GB'],codes=['RU','ҚАЗ','EN'], key='zhaily.local.v1'
const maps='https://2gis.kz/kokshetau/firm/70000001056401238', wa='https://wa.me/77052301273'
let config
try{config=S.setup(JSON.parse(localStorage.getItem(key)))}catch{config=S.setup()}
let lang=0, winter=false, slide=0, week=S.start, filtered=false, overlay=null, roomId=null, photo=0
const empty=()=>({from:null,to:null,adults:2,kids:0,budget:0,extras:[false,false,false]})
let trip=empty()
const t=k=>copy[k][lang], roomName=id=>t('room'+id)
const price=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₸'
const fmt=(day,opts={})=>new Intl.DateTimeFormat(locales[lang],{timeZone:'UTC',...opts}).format(S.date(day)).replace(/\.$/,'')
const short=d=>fmt(d,{day:'numeric',month:'short'}), long=d=>fmt(d,{day:'numeric',month:'long'})
const range=(s=trip)=>short(s.from)+' – '+short(s.to)
function noun(n,ru,kk,en){
  let i=n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2
  return n+' '+[ru[i],kk,en[n===1?0:1]][lang]
}
const guests=n=>noun(n,['гость','гостя','гостей'],'қонақ',['guest','guests'])
const nights=n=>noun(n,['ночь','ночи','ночей'],'түн',['night','nights'])
const cap=n=>['до '+n+' гостей',n+' қонаққа дейін','up to '+n+' guests'][lang]
const icons={
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/>',
  down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',left:'<path d="M20 12H4m7 7-7-7 7-7"/>',external:'<path d="M5 19 19 5M6 5h13v13"/>',
  phone:'<path d="M7.8 2.8 10 7.5a1.5 1.5 0 0 1-.4 1.8l-1.7 1.5a15 15 0 0 0 5.4 5.4l1.5-1.8a1.5 1.5 0 0 1 1.8-.3l4.6 2.1a1.5 1.5 0 0 1 .7 1.8l-.6 2.4a2 2 0 0 1-2.1 1.5A19 19 0 0 1 2.1 4.8a2 2 0 0 1 1.5-2.1L6 2.1a1.5 1.5 0 0 1 1.8.7Z"/>',
  sun:'<circle cx="12" cy="12" r="4.4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20M4 20l2.2-2.2M17.8 6.2 20 4"/>',
  snow:'<path d="M12 1v22M8.5 3.5 12 7l3.5-3.5M8.5 20.5 12 17l3.5 3.5M2.5 6.5l19 11m-18-7 4.2-1 .2-4.3m8.2 13.6.2-4.3 4.2-1m-18 4 19-11m-18 7 4.2 1 .2 4.3m8.2-13.6.2 4.3 4.2 1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2.6"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  people:'<circle cx="9" cy="8" r="3.6"/><path d="M2 20v-1c0-3.4 2.6-5 7-5s7 1.6 7 5v1m0-15a3.5 3.5 0 0 1 0 6.6M18 14c3 1 4 2.5 4 5v1"/>',
  search:'<circle cx="10" cy="10" r="7.3"/><path d="m15.5 15.5 5.5 5.5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',x:'<path d="M5 5l14 14M5 19 19 5"/>',
  home:'<path d="M2 12 12 3l10 9M5 10v11h5v-7h4v7h5V10"/>',
  scale:'<path d="M14 6H3m0 0 4-4M3 6l4 4M10 18h11m0 0-4 4m4-4-4-4M4 13v5h3M20 11V6h-3"/>',
  ruler:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 16l8-8"/>',
  compare:'<rect x="2" y="4" width="8" height="16" rx="2"/><rect x="14" y="4" width="8" height="16" rx="2"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',ok:'<path d="m4 12 5 5 11-11"/>',
  layers:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  waves:'<path d="M2 6q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0"/>',
  tree:'<path d="M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4"/>',
  check:'<path d="M5 12l4 4 10-10"/>'
}
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
const btn=(action,body,cls='',label='',attrs='')=>`<button type="button" class="${cls}" data-a="${action}" ${label?'aria-label="'+label+'"':''} ${attrs}>${body}</button>`
const img=(slug,alt='',cls='')=>`<img loading="lazy" class="${cls}" src="assets/${slug}.webp" alt="${alt}">`
const arrow=(a,back=false,disabled=false)=>btn(a,icon(back?'left':'right',22),'round',t(back?'prev':'next'),disabled?'disabled':'')
const tag=label=>`<div class="eyebrow">${label}</div>`
const sections=['stay','map','play','contacts']
const nav=()=>`<nav>${sections.map(k=>`<a href="#${k}">${t(k)}</a>`).join('')}</nav>`
function logo(){return `<a href="#top" class="logo" aria-label="Zhaily Borovoe"><img src="assets/mark.svg" width="66" height="52" alt=""><span>Zhaily<small>BOROVOE</small></span></a>`}
function search(){
 return `<div class="searchbox">
 ${['arrival','departure','guests'].map((k,i)=>btn(i===2?'guests':i?'end':'start',icon(i===2?'people':'calendar',25)+'<span><small>'+t(k)+'</small><b>'+(i===2?guests(S.count(trip)):trip.from?long(i?trip.to:trip.from):t('when'))+'</b></span>'+icon('down',16),'field')).join('')}
 ${btn('search',icon('search',23)+t('find'),'primary searchbtn')}</div>`
}
const slides=()=>winter?['winter','trip1','room0']:['summer','trip0','room0']
function season(){
 return `<div class="season">${['summer','winter'].map((s,i)=>btn('season:'+i,icon(i?'snow':'sun',18)+t(s),'','','aria-pressed="'+(+winter===i)+'"')).join('')}</div>`
}
function hero(){
 return `<section class="hero" id="top">
  <div class="scenes" aria-hidden="true"><img class="scene active" fetchpriority="high" src="assets/${slides()[slide]}.webp" alt=""></div>
  <div class="container">
    <header>${logo()}${nav()}<div class="actions">
     <div class="languages">${btn('lang',icon('globe',19)+codes[lang]+icon('down',14),'lang',t('language'),'aria-expanded="false"')}<div id="languages" hidden>${['Русский','Қазақша','English'].map((s,i)=>btn('setLang:'+i,s+(lang===i?icon('ok',16):''))).join('')}</div></div>
     <a href="tel:+77052301273" aria-label="${t('call')}" class="phone">${icon('phone',17)}<span>+7 705 230 12 73</span></a>${btn('menu',icon('menu',24),'mobile',t('menu'))}
    </div></header>
    <div class="intro">
     <a class="location" href="#contacts">${icon('pin',18)}${t('pin')}</a>
     <h1>${t('h1')}<br><i>${t('h2')}</i></h1>
     <p>${t('sub')}</p>
    </div>
    <div class="slidebar"><div id="season">${season()}</div><div class="switcher">
     <div class="position" aria-live="polite"><b>0${slide+1}</b><span><i style="width:${(slide+1)*100/3}%"></i></span>03</div>
     ${arrow('slide:-1',true)}${arrow('slide:1')}</div></div>
    <div id="search">${search()}</div>
  </div></section>`
}
function roomPic(id){
  return id===0&&winter?'winter':S.rooms[id].photos[0]
}
function card(r){
 const id=r.id,q=S.quote(config,id,trip)
 return `<article class="card">
   ${btn('room:'+id,img(roomPic(id),roomName(id)),'visual r'+id)}
   <div class="cardtext"><div class="flex"><h3>${roomName(id)}</h3>${btn('room:'+id,icon('external',22),'round',t('details')+' · '+roomName(id))}</div>
   <div class="features">${icon('people',18)}${cap(r.cap)}<span></span>${icon('ruler',17)}${r.area} ${t('area')}</div>
   <div class="flex cardfoot"><span><strong>${price(q?q.base:config.prices[id])}</strong> <small>/ ${q?nights(q.nights):t('per')}</small></span>${btn(q?'plan:'+id:'calendar:'+id,icon('calendar',18)+t(q?'plan':'dates'),'under')}</div></div></article>`
}
function catalog(){
 const options=filtered?S.matches(config,trip):S.rooms
 return `<div class="sectionhead"><div>${tag(t('stay'))}<h2>${t('roomTitle')}</h2></div>
  <div class="tools">${btn('calendar',icon('calendar',18)+t('seeDates'),'outline')}${btn('compare',icon('compare',18)+t('compare'),'outline')}</div></div>
  ${filtered?`<div class="summary"><span>${t('results')} · ${options.length} &nbsp; | &nbsp; ${trip.from?range()+' · ':''}${guests(S.count(trip))} ${trip.budget?' · ≤ '+price(trip.budget):''}</span><div>${btn('adjust',t('adjust'),'under')}${btn('reset',t('reset'),'under')}</div></div>`:''}
  ${options.length?`<div class="grid">${options.map(card).join('')}</div>`:`<div class="empty"><h3>${t('unavailable')}</h3><p>${t('hint')}</p>${btn('adjust',t('adjust'),'primary')}</div>`}
  <p class="note">${t('demo')}</p>
  <div id="week">${weekView()}</div>`
}
function weekView(){
 const days=Array.from({length:7},(_,i)=>week+i)
 return `<div class="flex weekTitle"><h3>${t('seeDates')}</h3><div class="tools">${arrow('week:-7',true,week===S.start)}<b>${short(week)} – ${short(week+6)}</b>${arrow('week:7',false,week+7===S.limit)}</div></div>
 <div class="week"><div></div>${days.map(d=>`<div><small>${fmt(d,{weekday:'short'})}</small>${S.date(d).getUTCDate()}</div>`).join('')}
 ${S.rooms.map(({id})=>btn('room:'+id,roomName(id),'rowname')+days.map(d=>{
   const b=S.busy(config,id,d)
   return btn('night:'+id+':'+d,icon(b?'minus':'check',17),b?'busy':(trip.from<=d&&trip.to>d?'sel':'free'),roomName(id)+' · '+long(d)+' · '+t(b?'blocked':'open'),b?'disabled':'')
 }).join('')).join('')}</div>
 <div class="legend">${legend()}<small>${t('calendarNote')}</small></div>`
}
function legend(full=false,owner=false){return `<span><i></i>${t('open')}</span><span><i></i>${t('blocked')}</span>${(!owner&&(full||trip.from))?`<span><i></i>${t('chosen')}</span>`:''}`}
function mapSection(){
 return `<section id="map" class="container block">
 <div class="sectionhead"><div>${tag(t('map'))}<h2>${t('territory')}</h2></div><p>${t('mapNote')}</p></div>
 <div class="mapframe">${img('map',t('mapDemo'))}
 ${[...S.rooms.map(r=>roomName(r.id)),t('kidZone'),t('shore')].map((s,i)=>btn(i<3?'room:'+i:'activity:'+(i===3?3:1),icon(i<3?'home':i===3?'tree':'waves',18)+'<span>'+s+'</span>','hotspot p'+i,s)).join('')}
 <small>${t('mapDemo')}</small></div></section>`
}
const activities=()=>[[2,'morning','extra0','morningText'],[winter?1:0,'noon',winter?'snow':'shore',winter?'winterText':'noonText'],[3,'evening','wood','eveningText'],[0,'map','kidZone','kidText']]
function playSection(){
 return `<div class="sectionhead"><div>${tag(t('play'))}<h2>${t('moment')}</h2></div>${season()}</div>
 <div class="grid">${activities().slice(0,3).map(([p,k,title],i)=>btn('activity:'+i,img('trip'+p)+'<span><small>'+t(k)+'</small><strong>'+t(title)+'</strong></span><i class="round">'+icon('external')+'</i>','experience')).join('')}</div>`
}
function footer(){
 return `<footer id="contacts"><div class="container">
  <div class="footgrid"><div><a href="https://www.instagram.com/zhaily_borovoe/" target="_blank" rel="noopener"><img src="assets/zhaily.jpg" alt="Zhaily Borovoe" class="original"></a></div>
  <div><h3>${t('contacts')}</h3><a href="tel:+77052301273">+7 705 230 12 73</a><div class="tools"><a href="${wa}" target="_blank" rel="noopener">WhatsApp ${icon('external',14)}</a><a href="https://www.instagram.com/zhaily_borovoe/" target="_blank" rel="noopener">Instagram ${icon('external',14)}</a></div></div>
  <div><h3>${t('location')}</h3><p>${t('address')}</p><a href="${maps}" target="_blank" rel="noopener">${t('go')} ${icon('external',16)}</a></div></div>
  <div class="end"><span>Zhaily Borovoe · Demo by CIDZO</span><a href="#admin">${t('admin')}</a><a href="#top">${t('up')} ↑</a></div>
 </div></footer>`
}
function render(){
 document.documentElement.lang=['ru','kk','en'][lang]
 document.documentElement.classList.toggle('winter',winter)
 document.title='Zhaily Borovoe — '+t('brand')+' · Demo'
 page.innerHTML=hero()+'<section class="container block" id="stay">'+catalog()+'</section>'+mapSection()+'<section class="container block" id="play">'+playSection()+'</section>'+footer()
}
function refresh(){
 $('#search').innerHTML=search()
 $('#stay').innerHTML=catalog()
}
