'use strict'
// Shared catalogue, pricing and state transitions. Money in whole tenge.
const J = (() => {
 const categories=['Всё меню','Бургеры','Донеры','Комбо','Панини','Закуски','Напитки']
 const pictures=['f0','f1','f2','f3','f4','f5','g0','g1','g2','g3','g4','g5','d0','d1','d2','d3','d4','d5']
 const initial=[
 ['f0',1,'Дабл Чиз',2190,'340 г','Две говяжьи котлеты, чеддер, томат, салат, огурчики и фирменный соус','Хит'],
 ['f1',2,'Донер с курицей',1590,'390 г','Курица гриль, томаты, хрустящий салат и чесночный соус в тонком лаваше',''],
 ['f2',5,'Крылышки BBQ',1790,'6 шт.','Куриные крылья в острой глазури BBQ, кунжут и соус ранч','Острое'],
 ['f3',4,'Панини с курицей',1490,'260 г','Чиабатта на гриле, сочная курица, чеддер, салат и помидоры','Новинка'],
 ['f4',3,'Jango Комбо',2990,'1 сет','Дабл Чиз, картофель фри и напиток на выбор','Хит'],
 ['g0',2,'Донер с говядиной',1890,'410 г','Говядина на гриле, маринованные огурцы, лук, томаты и соус в лаваше',''],
 ['f5',1,'Криспи Чикен',1690,'290 г','Двойное куриное филе в хрустящей панировке, салат и белый соус',''],
 ['g1',1,'Классик Чиз',1490,'240 г','Говяжья котлета, чеддер, красный лук, огурчики, горчица и кетчуп',''],
 ['g2',3,'Донер Комбо',2590,'1 сет','Донер с говядиной, картофель фри и напиток на выбор',''],
 ['d4',3,'Чикен Комбо',2390,'1 сет','Криспи Чикен, картофель фри и напиток на выбор',''],
 ['g5',4,'Панини с говядиной',1790,'280 г','Поджаренная чиабатта, ломтики говядины, моцарелла, томаты и базилик',''],
 ['g3',5,'Картофель фри',690,'140 г','Золотистый картофель с морской солью',''],
 ['g4',5,'Наггетсы',1190,'8 шт.','Нежное куриное филе в золотистой панировке с сырным соусом',''],
 ['d5',5,'Картофельные дольки',790,'160 г','Пряные дольки с паприкой, травами и кетчупом',''],
 ['d0',6,'Кола',490,'0,5 л','Охлаждённая кола со льдом',''],
 ['d1',6,'Цитрус и мята',790,'0,5 л','Лимонад с лимоном, свежей мятой и льдом',''],
 ['d2',6,'Клубничный лимонад',890,'0,5 л','Клубника, лимон, свежая мята и лёд','Новинка'],
 ['d3',6,'Американо',590,'0,3 л','Двойной эспрессо с горячей водой','']
 ]
 const excludes={f0:'Огурцы,Томаты,Салат,Сыр',f4:'Огурцы,Томаты,Салат,Сыр',f1:'Томаты,Салат',g0:'Лук,Огурцы,Томаты',g2:'Лук,Огурцы,Томаты',g1:'Лук,Огурцы,Сыр',f3:'Сыр,Салат,Томаты',f5:'Салат',d4:'Салат',g5:'Базилик,Сыр,Томаты',d0:'Лёд',d1:'Лёд,Мята',d2:'Лёд,Мята',g3:'Соль'}
 const menu=initial.map(([id,cat,name,price,weight,desc,tag])=>({id,cat,name,price,weight,desc,tag,img:id,active:true,exclude:excludes[id]||''}))
 const defaults={code:'JANGO10',percent:10,free:5000,fee:600,cash:5,enabled:true}
 const init=()=>({menu:structuredClone(menu),settings:{...defaults},orders:[],balance:0,rev:0})
 const modes=['Доставка','Самовывоз','В зале']
 const flow=m=>['Новый','Принят','Готовится','Готов',...(m===0?['В пути']:[]),'Выдан']
 const status=o=>o.stage===-1?'Отменён':flow(o.mode)[o.stage]
 const finished=o=>o.stage<0||o.stage===flow(o.mode).length-1
 const currency=new Intl.NumberFormat('ru-RU')
 const money=v=>currency.format(v)+' ₸'
 const list=s=>s.split(',').map(a=>a.trim()).filter(Boolean)
 const sides=[['Фри',0],['Дольки',100]]
 const drinks=[['Кола',0],['Цитрус и мята',300],['Клубничный лимонад',400]]
 const sauces=[['Как в меню',0],['Сырный',0],['Чесночный',0],['Острый',0],['Без соуса',0]]
 function choices(p){
  const meal=p.cat===3, snack=p.cat===5, drink=p.cat===6
  const saucesFor=snack?[['Без добавок',0],['Сырный',200],['Чесночный',200],['Острый',200]]:sauces
  return {
   ...(meal?{side:['Гарнир',sides],drink:['Напиток',drinks]}:{}),
   ...(!meal&&!drink&&!snack?{size:['Размер',[['Стандарт',0],['Большой',500]]]}:{}),
   ...(!drink?{sauce:[snack?'Ещё соус':'Соус',saucesFor]}:{}),
   ...(!drink&&!snack?{add:['Добавить',[['Чеддер',250],['Халапеньо',150],['Мясо',550]],true]}:{}),
   ...(p.exclude?{omit:['Убрать',list(p.exclude).map(x=>[x,0]),true]}:{})
  }
 }
 function check(ok,msg='Проверьте выбранные данные'){if(!ok)throw Error(msg)}
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 function str(s,n,optional=false){
  check(typeof s==='string'&&s.length<=n&&(optional||s.trim().length))
  return s.trim()
 }
 function line(items,l){
  const p=items.find(e=>e.id===l.id)
  check(p&&p.active,'Блюдо недоступно. Обновите корзину.')
  check(int(l.qty,1,30),'Можно выбрать от 1 до 30 порций')
  let unit=p.price
  const details=[],opts={},groups=choices(p)
  for(const key of Object.keys(l.opts||{}))check(Object.hasOwn(groups,key),'Варианты блюда изменились')
  for(const [key,[title,values,multi]] of Object.entries(groups)){
   const pick=l.opts?.[key]??(multi?[]:0)
   const ids=multi?pick:[pick]
   check(Array.isArray(ids)&&ids.length<=values.length&&new Set(ids).size===ids.length)
   for(const id of ids){
    check(int(id,0,values.length-1))
    unit+=values[id][1]
   }
   opts[key]=pick
   if(ids.length)details.push((multi?title+' · ':key==='sauce'&&pick!==4?title+' · ':'')+ids.map(i=>values[i][0]).join(', '))
  }
  return {id:p.id,qty:l.qty,name:p.name,img:p.img,opts,details,unit,cost:l.qty*unit,remark:str(l.remark||'',100,true)}
 }
 function bill(state,basket,mode=0,promo='',spend=false){
  check(Array.isArray(basket)&&basket.length<=40&&int(mode,0,2))
  const {settings:s}=state
  const items=basket.map(l=>line(state.menu,l))
  const sum=items.reduce((n,p)=>n+p.cost,0)
  const code=str(promo,20,true).toUpperCase()
  if(code)check(s.code&&code===s.code&&s.percent>0,'Промокод недействителен')
  const discount=code?Math.floor(sum*s.percent/100):0
  const fee=mode===0&&sum>0&&sum<s.free?s.fee:0
  const used=spend?Math.min(state.balance,Math.floor((sum-discount)*.3)):0
  const earn=Math.floor((sum-discount-used)*s.cash/100)
  return {items,mode,code,sum,discount,fee,used,earn,total:sum-discount-used+fee}
 }
 function slots(mode,now=Date.now()){
  const min=now+60000*(mode===0?45:20)
  const out=[]
  for(let a=Math.ceil(min/1800000)*1800000;a<min+86400000;a+=1800000){
   const h=new Date(a+18000000).getUTCHours()
   if(h>=11&&h<23)out.push(a)
  }
  return out
 }
 function newOrder(state,payload,id,now=Date.now()){
  const b=bill(state,payload.items,payload.mode,payload.code,payload.spend)
  check(b.items.length&&b.total===payload.total&&state.rev===payload.rev,'Меню или сумма изменились. Проверьте заказ ещё раз.')
  check(state.settings.enabled,'Приём заказов приостановлен')
  const phone=str(payload.phone||'',25,true).replace(/\D/g,'')
  const table=b.mode===2?payload.table:0
  if(table||b.mode===2)check(int(table,1,30),'Укажите номер стола от 1 до 30')
  else check(/^[78]7\d{9}$/.test(phone),'Введите номер телефона Казахстана')
  const slot=payload.slot||0
  check(!slot||slots(b.mode,now-60000).includes(slot),'Выберите доступное время')
  const address=b.mode===0?str(payload.address,180):''
  if(b.mode===0)check(address.length>=5,'Укажите улицу и дом')
  return {...b,id,rewardOnPayment:true,stage:0,created:now,updated:now,slot,table,phone:table?'':phone,address,customer:str(payload.customer,40),note:str(payload.note||'',200,true)}
 }
 function counterOrder(state,payload,id,now=Date.now()){
  check(int(payload.n,0,30),'Проверьте номер стола')
  const b=bill(state,payload.items,payload.n?2:1)
  check(b.items.length&&state.rev===payload.rev&&b.total===payload.total,'Меню изменилось. Проверьте заказ заново.')
  return {...b,id,counter:true,earn:0,stage:0,created:now,updated:now,slot:0,table:payload.n,
   phone:'',address:'',customer:str(payload.name||'',40,true)||'Гость',note:str(payload.note||'',200,true)}
 }
 function pay(o,a,who){
  check(who==='admin','Нет доступа к кассе')
  check(o&&o.stage>=0&&!o.payment,'Заказ отменён или уже оплачен')
  check(a.total===o.total&&['cash','kaspi','card'].includes(a.method),'Проверьте сумму и способ оплаты')
  const received=a.method==='cash'?a.received:o.total
  check(int(received,o.total,Number.MAX_SAFE_INTEGER),'Недостаточно наличных')
  o.payment={method:a.method,at:Date.now(),total:o.total,received,change:received-o.total}
  // Earlier versions already issued bonuses on handover.
  return finished(o)&&o.rewardOnPayment?o.earn:0
 }
 function advance(o,action,stamp,who){
  check(stamp===o.stage&&!finished(o),'Статус уже изменился')
  if(action==='cancel'){
    check(!o.payment,'Оплаченный заказ нельзя отменить без возврата')
    check(who==='admin'||(!o.counter&&who==='guest'&&o.stage===0),'Заказ уже принят. Позвоните в Jango.')
    o.stage=-1
  }else{
    check(action==='next'&&(who==='admin'||(who==='kitchen'&&o.stage<=2)),'Недоступное действие')
    o.stage++
  }
  o.updated=Date.now()
  return o.stage<0?o.used:finished(o)&&o.payment?o.earn:0
 }
 function product(x){
  check(typeof x.id==='string'&&/^[a-z0-9-]{1,42}$/.test(x.id)&&pictures.includes(x.img)&&int(x.cat,1,6)&&int(x.price,50,999999),'Проверьте категорию и цену')
  return {id:x.id,img:x.img,cat:x.cat,price:x.price,name:str(x.name,42),desc:str(x.desc,210),weight:str(x.weight,18),tag:str(x.tag||'',15,true),exclude:str(x.exclude||'',100,true),active:!!x.active}
 }
 function settings(x){
  const {percent,fee,free,cash,enabled}=x
  check(int(percent,0,80)&&int(fee,0,20000)&&int(free,0,500000)&&int(cash,0,30),'Проверьте лимиты и проценты')
  const code=str(x.code,20,true).toUpperCase()
  check(!code||/^[A-Z0-9_-]{2,20}$/.test(code),'Код должен содержать латинские буквы или цифры')
  return {percent,fee,free,cash,enabled:!!enabled,code}
 }
 function update(s,a){
  check(a.rev===s.rev,'Меню уже изменилось. Обновите страницу.')
  if(a.type==='settings')s.settings=settings(a.value)
  else if(a.type==='save'){
   const item=product(a.value),i=s.menu.findIndex(e=>e.id===item.id)
   if(i<0){check(s.menu.length<150);s.menu.push(item)}else s.menu[i]=item
  }else throw Error('Неизвестное действие')
  s.rev++
 }
 return {categories,pictures,menu,init,choices,bill,line,int,money,check,advance,product,settings,update,flow,modes,status,finished,slots,newOrder,counterOrder,pay}
})()
if(typeof module!=='undefined')module.exports=J

;
'use strict'
const UI=(()=>{
const art={
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 heart:'<path d="M12 21 4.2 13C-2 6.5 6.4-1 12 6.2 17.6-1 26 6.5 19.8 13Z"/>',
 bag:'<path d="M4 7.5h16l1 12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 9V6a4 4 0 0 1 8 0v3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 search:'<circle cx="10.3" cy="10.3" r="7.3"/><path d="m16 16 5.5 5.5"/>',
 next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',check:'<path d="m4 12 5 5L20 6"/>',
 sort:'<path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
 cart:'<path d="M2 3h3l3 13h10l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 edit:'<path d="m3 21 1-5L17 3a2.8 2.8 0 0 1 4 4L8 20zM14 6l4 4"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1.3 7-6.3-3.4L5.7 21 7 14 2 9l7-1Z"/>',
 order:'<path d="M5 2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2-3 2zM9 9h6m-6 4h4"/>',
 tel:'<path d="m8 3 2 5-2.5 2.5a17 17 0 0 0 6 6L16 14l5 2q2 6-3 5C10 20 4 14 3 6q-1-5 5-3Z"/>',
 bike:'<circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M5 17h7l4-9h-5m8 9-4-13h-3M4 9h4m-6 2h7"/>',
 gift:'<path d="M4 12v9h16v-9M2 8h20v4H2zM12 8v13m0-13C4 8 4 2 8 2q3 0 4 6 1-6 4-6c4 0 4 6-4 6Z"/>',
 logo:'<path d="M2 10C2 1 22 1 22 10H2Zm1 7h18q0 4-4 4H7q-4 0-4-4Zm0-3c3-4 5 3 9 0s6 2 9 0M9 7h.1m4-1h.1m3 1h.1"/>',
 combo:'<path d="M2 15c0-6.5 13-6.5 13 0H2zm0 3h13q-.5 3-3 3H5q-2.5 0-3-3ZM11 7h11m-10 0 .2 2m9-2-1.5 14h-2M16 7l1-4 4-1"/>',
 wrap:'<path d="M3 8 6 21h6L21 8l-4-5-4-1zM3 8l9 13m0-10 7-6M7 6l3 2m2-4 2 2M5 16l3-1"/>',
 toast:'<path d="M2 14 11 4q1-1 3 0l7 3q2 1 0 3l-9 9zm0 0 1 4 9 4 9-9v-3M8 8l4 2m-7 1 4 2m2-8 4 2"/>',
 fries:'<path d="M3 10q9 6 18 0l-2 11H5zm3 1-2-7 4-1 2 8m0 1V2h4v10m0-2 3-6 4 1-2 6"/>',
 cup:'<path d="M4 7h16l-2 15H6zm-1 0h18m-9 0 1-4 5-1M6 13c4 3 8-3 13 0"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 home:'<path d="m2 11 10-9 10 9m-17-2v12h14V9M10 21v-7h4v7"/>',qr:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm12 0v3h2v4m4-7v3m0 4h-1"/>',
 flame:'<path fill="currentColor" d="M13 2c2 7-4 7-2 11 2-1 3-2 4-5 7 6 5 14-3 14S1 14 8 8q0 3 1 3c-1-5 4-6 4-9Z"/>'
}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const icon=(k,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[k]}</svg>`
const btn=(act,body,cls='',label='',attrs='')=>`<button type="button" class="${cls}" data-a="${act}" ${label?'aria-label="'+esc(label)+'"':''} ${attrs}>${body}</button>`
const image=(id,cls='',lazy=true)=>`<img src="assets/${id}.webp" alt="" class="${cls}" ${cls==='food'?'srcset="assets/tn-'+id+'.webp 320w, assets/'+id+'.webp 512w" sizes="(max-width:620px) 38vw, 255px" fetchpriority="low"':''} width="512"  height="512" ${lazy?'loading="lazy"':''}>`
const logo=`<a href="./" class="logo" ><img width="60" height="56" src="assets/burger.svg" alt=""><span>JANGO <small>Street Food</small></span></a>`
const links=[['./#menu','Меню'],['offers.html','Акции'],['delivery.html','Доставка'],['orders.html','Мои заказы']]
function nav(){return `<nav>${links.map(([url,t])=>`<a href="${url}">${t}</a>`).join('')}</nav>`}
const brand=`<header><div class="wrap top">${logo}
 ${btn('location',icon('pin')+'<span>Аягоз<small>11:00 – 23:00</small></span>','place')}
 ${nav()}
 <div class="actions">${btn('favorites',icon('heart',23),'hearttop circle','Избранное')}
 <a class="basket" href="cart.html">${icon('bag',22)}<span>Корзина</span> <b id="count">0</b></a>
 ${btn('nav',icon('menu',26),'bars','Открыть меню')}</div></div></header>`
const footer=`<footer><div class="wrap"><div class="footgrid">${logo}<div><b>Аягоз, ул. Ауэзова, 9</b><p>Ежедневно с 11:00 до 23:00</p></div>
 <div><a href="tel:+77759404105">+7 775 940 41 05</a><p><a href="https://www.instagram.com/jango_streetfood_ayagoz/">Instagram</a> · <a href="https://2gis.kz/semey/firm/70000001093945531">2ГИС</a></p></div>
 <a class="cream" href="delivery.html">Как заказать ${icon('arrow',18)}</a></div>
 <div class="fine"><span class="demo-note">Демо CIDZO · Изображения, составы, условия и цены для примера. Заказы не поступают в кафе.</span><a href="#top">Наверх ↑</a></div></div></footer>`
const slides=[['f4','main','JANGO','КОМБО','Двойной чизбургер, картофель фри и напиток на выбор','Собрать комбо','Комбо дня'],['f1','offer0','ДОНЕР','ГРИЛЬ','Сочная курица, свежие овощи и соус в хрустящем лаваше','Собрать донер','На гриле'],['d4','offer1','ЧИКЕН','КОМБО','Криспи Чикен, картофель и напиток на выбор','Собрать комбо','Хрустящий сет']]
function hero(i,menu){
 const [id,pic,a,b,desc,cta,tag]=slides[i],p=menu.find(x=>x.id===id)
 const rays=Array.from({length:40},(_,k)=>{const r=k%2?43:50;return (50+r*Math.cos(k*Math.PI/20))+'% '+(50+r*Math.sin(k*Math.PI/20))+'%'}).join(',')
 return `<div class="hero s${i}">
  <picture>${i===0?'<source media="(max-width:700px)" srcset="assets/mobile.webp">':''}<img class="feast" fetchpriority="high" width="1774" height="887" src="assets/${pic}.webp" alt=""></picture>
  <div class="pitch"><div class="ribbon">${icon('star',16)} ${tag}</div>
   <h1>${a} <em>${b}</em></h1><p>${desc}</p>
   ${btn('item:'+id,(p.active?cta:'Закончилось')+icon('arrow',22),'primary','',''+(p.active?'':'disabled'))}
  </div>
  <div class="burst" style="clip-path:polygon(${rays})"><span>${p.active?J.money(p.price):'Стоп'}</span></div>
  <svg viewBox="0 0 150 76" class="swoosh" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" aria-hidden="true"><path d="M4 35c39 34 82 29 77 8S44 52 75 63c19 8 46-13 62-53m-23 12 24-14 2 24"/></svg>
  <svg viewBox="0 0 60 58" class="strokes" fill="none" stroke-linecap="round" stroke="currentColor" stroke-width="5" aria-hidden="true"><path d="m7 12 28 22M5 39l20 5M37 4l10 20"/></svg>
  <div class="indicators">${slides.map((x,n)=>btn('slide:'+n,'','dot','Слайд '+(n+1),'aria-pressed="'+(n===i)+'"')).join('')}</div>
  <div class="arrows">${btn('slide:'+((i+2)%3),icon('prev',18),'circle','Предыдущий слайд')}${btn('slide:'+((i+1)%3),icon('next',18),'circle','Следующий слайд')}</div>
 </div>`
}
function categories(selected){
 return J.categories.map((k,i)=>btn('cat:'+i,icon(['grid','logo','wrap','combo','toast','fries','cup'][i],20)+k,'category','','aria-pressed="'+(i===selected)+'"')).join('')
}
function cards(products,favorites=[]){
 return products.map((p,index)=>`<article class="product${p.active?'':' sold'}">
  ${btn('fav:'+p.id,icon('heart',22),'heart','В избранное · '+p.name,'aria-pressed="'+favorites.includes(p.id)+'"')}
  ${p.tag||!p.active?`<span class="badge ${p.tag==='Новинка'?'new':''}">${p.active?(p.tag==='Хит'?icon('flame',14):'')+esc(p.tag):'Стоп'}</span>`:''}
  ${btn('item:'+p.id,image(p.img,'food',index>1)+`<span class="productTitle">${esc(p.name)}</span>`,'preview')}
  <p>${esc(p.desc)}</p>
  <div class="row price"><div><strong>${J.money(p.price)}</strong> <small>${esc(p.weight)}</small></div>
  ${btn('item:'+p.id,icon('plus',23),'add','Выбрать '+p.name,p.active?'':'disabled')}</div>
 </article>`).join('')
}
function home(menu){
 return `<div class="wrap"><section id="promo" aria-label="Предложения">${hero(0,menu)}</section>
  <section id="menu" aria-label="Меню">
  <div class="filter"><div id="cats">${categories(0)}</div>
  <label class="search">${icon('search',20)}<input id="query" type="search" placeholder="Поиск по меню" aria-label="Поиск по меню" autocomplete="off"></label></div>
  <div class="row titleline"><h2 id="menuTitle">Наше меню</h2>
   <label class="sort">${icon('sort',18)}<span id="sortName">По популярности</span>${icon('down',16)}<select id="sort" aria-label="Сортировка"><option>По популярности</option><option>Сначала дешевле</option><option>Сначала дороже</option><option>По названию</option></select></label></div>
  <div class="grid" id="products">${cards(menu.slice(0,4))}</div>
 </section></div>`
}
return {esc,icon,btn,image,logo,brand,nav,footer,slides,hero,home,cards,categories}
})()
if(typeof module!=='undefined')module.exports=UI

;
'use strict'
const {esc,icon,btn,image,logo}=UI, {money}=J
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const page=document.body.dataset.page, staff=['admin','kitchen'].includes(page),role=staff?page:'guest'
const demo=$('meta[name="app-mode"]').content==='demo', prefix='jango.3.'+(demo?'demo.':'live.')
const main=$('main'), modal=$('#modal')
const storeValue=(k,value)=>localStorage.setItem(prefix+k,JSON.stringify(value))
function readValue(k,fallback){
 try{return JSON.parse(localStorage.getItem(prefix+k))??fallback}catch{return fallback}
}
let state=J.init(),locked=!demo&&staff,working=false,generation=0,toastTimer
const timeLabel=(stamp,date=true)=>new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Almaty',...(date?{day:'numeric',month:'short'}:{}),hour:'2-digit',minute:'2-digit'}).format(stamp)
const dayKey=stamp=>new Date(stamp+18000000).toISOString().slice(0,10)
const uuid=()=>crypto.randomUUID()
const titlebar=(title,extra='')=>`<div class="row heading"><h1>${title}</h1>${extra}</div>`
const linkMenu=`<a class="dark" href="./#menu">В меню ${icon('arrow',18)}</a>`
const modeLabel=o=>J.modes[o.mode]+(o.table?' · Стол '+o.table:'')
const stamp=o=>`<span class="chip phase${o.stage}">${J.status(o)}</span>`
const empty=(symbol,name,sub,extra='')=>`<div class="empty panel"><i>${icon(symbol,36)}</i><h3>${name}</h3><p class="muted">${sub}</p>${extra}</div>`
const field=(name,label,value='',attrs='',cls='')=>`<label class="field ${cls}">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
const options=(a,value)=>a.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(l)}</option>`).join('')
const choose=(name,label,a,value,cls='')=>`<label class="field ${cls}">${label}<select name="${name}">${options(a,value)}</select></label>`
const checkBox=(name,label,on)=>`<label class="check"><input type="checkbox" name="${name}" ${on?'checked':''}>${label}</label>`
const noteDemo=demo?'<div class="notice">Демо · В кафе ничего не отправляется. Используйте вымышленные данные.</div>':''
function show(title,body,cls=''){
 modal.className=cls
 modal.innerHTML=`<div class="row modalhead"><h2 id="dialogTitle">${esc(title)}</h2>${btn('close',icon('close'),'circle','Закрыть')}</div>${body}<div class="alert" role="alert" hidden></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function toast(msg,buy=false){
 const el=$('#toast')
 clearTimeout(toastTimer)
 el.innerHTML=`${icon(buy?'check':'star',18)}<span>${esc(msg)}</span>${buy?'<a href="cart.html">В корзину →</a>':''}`
 el.classList.add('visible')
 toastTimer=setTimeout(()=>el.classList.remove('visible'),3500)
}
function report(e){
 if(modal.open&&$('#modal .alert')){
  const t=$('#modal .alert')
  t.hidden=false;t.textContent=e.message
 }else toast(e.message)
}
function orderList(o){
 return `<div class="orderlines">${o.items.map(i=>`<div><div class="row"><b>${i.qty} × ${esc(i.name)}</b>${role!=='kitchen'?'<strong>'+money(i.cost)+'</strong>':''}</div>
 ${i.details.length?'<small>'+esc(i.details.join(' • '))+'</small>':''}${i.remark?'<p class="attention">'+esc(i.remark)+'</p>':''}</div>`).join('')}
 ${o.note?'<p class="attention">'+esc(o.note)+'</p>':''}</div>`
}
function summaryRows(b){
 return `<div class="totals"><div class="row"><span>Блюда</span>${money(b.sum)}</div>
 ${b.discount?`<div class="row good"><span>Скидка · ${esc(b.code)}</span>−${money(b.discount)}</div>`:''}
 ${b.used?`<div class="row good"><span>Бонусы</span>−${money(b.used)}</div>`:''}
 ${b.mode===0?`<div class="row"><span>Доставка</span>${b.fee?money(b.fee):'Бесплатно'}</div>`:''}
 <div class="row grand"><span>${b.payment||b.paid?'Оплачено':b.stage===-1?'Итого':'К оплате'}</span>${money(b.total)}</div></div>`
}
async function api(action){
 const res=await fetch('/api/'+(action?'action':'state')+'?role='+role,{method:action?'POST':'GET',cache:'no-store',...(action?{headers:{'Content-Type':'application/json','X-Jango':'1'},body:JSON.stringify(action)}:{})})
 if(res.status===401){locked=true;state=J.init();modal.close();render();throw Error('Войдите в рабочий кабинет')}
 const json=await res.json()
 if(!res.ok)throw Error(json.error||'Не удалось обновить данные')
 return json
}
function localAction(a){
 const s=readValue('data',J.init())
 if(a.type==='order'){
  if(!s.orders.some(o=>o.request===a.request)){
   const o=J.newOrder(s,a,(s.seq||1000)+1)
   s.balance-=o.used;s.seq=o.id;s.orders.unshift({...o,request:a.request})
  }
 }else if(a.type==='counter'){
  J.check(role==='admin')
  if(!s.orders.some(o=>o.counter&&o.request===a.request)){
   const o=J.counterOrder(s,a,(s.seq||1000)+1)
   s.seq=o.id;s.orders.unshift({...o,request:a.request})
  }
 }else if(a.type==='pay'){
  s.balance+=J.pay(s.orders.find(x=>x.id===a.id),a,role)
 }else if(a.type==='next'||a.type==='cancel'){
  const o=s.orders.find(x=>x.id===a.id)
  J.check(o,'Заказ не найден')
  s.balance+=J.advance(o,a.type,a.stage,role)
 }else{
  J.check(role==='admin')
  J.update(s,a)
 }
 storeValue('data',s)
 return s
}
async function command(a){
 if(working)throw Error('Дождитесь обновления')
 working=true;generation++
 try{
  state=demo?(navigator.locks?await navigator.locks.request(prefix+'data',()=>localAction(a)):localAction(a)):await api(a)
  locked=!!state.locked
 }finally{working=false}
}
function render(){
 if(staff)renderStaff()
 else renderShop()
}
async function refresh(force=false){
 if(working)return
 const ticket=++generation
 try{
  const s=demo?readValue('data',J.init()):await api()
  if(ticket!==generation)return
  const changed=force||JSON.stringify(state)!==JSON.stringify(s)
  state=s;locked=!!state.locked
  if(changed)render()
  document.body.classList.remove('offline')
 }catch(e){
  if(!locked){
   document.body.classList.add('offline')
   if(force)main.innerHTML=empty('clock','Нет соединения','Проверьте доступ к серверу',btn('reload','Повторить','dark'))
  }
 }
}

;
'use strict'
let cart=readValue('cart',[]),favs=readValue('favs',[]),category=0,slide=0,editing=-1,picked,chosenRev,request=uuid()
let formData=demo?{customer:'Гость',phone:'+7 700 000 00 00',address:'Пример, дом 9'}:{}
let mode=readValue('mode',0),tableNo=readValue('table',1),promo=readValue('promo',''),spend=false
const tableQuery=Number(new URLSearchParams(location.search).get('table'))
if(J.int(tableQuery,1,30)){
 mode=2;tableNo=tableQuery;storeValue('table',tableNo);storeValue('mode',mode)
}
const staffLinks=demo?`<div class="row notice demoLinks"><span>Демо · Проведите заказ по этапам в этом браузере</span><div class="tools"><a target="_blank" href="admin.html">Управление →</a><a target="_blank" href="kitchen.html">Кухня →</a></div></div>`:''
const contact=`<div class="flow"><div><h3>Аягоз, ул. Ауэзова, 9</h3><p>Ежедневно с 11:00 до 23:00</p></div><div class="tools"><a class="dark" href="https://2gis.kz/semey/firm/70000001093945531" target="_blank" rel="noopener">${icon('pin',18)} На карте</a><a class="outline" href="tel:+77759404105">${icon('tel',18)} Позвонить</a></div><a class="textlink" href="https://wa.me/77759404105">WhatsApp · +7 775 940 41 05 →</a></div>`
function syncShop(){
 cart=readValue('cart',[]);favs=readValue('favs',[]);promo=readValue('promo','')
 if(editing>=0&&$('#pick'))modal.close()
 renderShop()
}
function counts(){
 const n=cart.reduce((s,i)=>s+i.qty,0)
 $('#count').textContent=n
 $('.basket').setAttribute('aria-label','Корзина '+n)
 if(page==='index'){
  $('#dock')?.remove()
  if(n){
   let sum
   try{sum=money(J.bill(state,cart,mode,promo).sum)}catch{sum='Проверить'}
   main.insertAdjacentHTML('afterend','<a class="basket" id="dock" href="cart.html" aria-label="Корзина '+n+' '+sum+'">'+icon('bag',20)+' Корзина <b>'+n+'</b><strong>'+sum+'</strong> '+icon('arrow',18)+'</a>')
  }
 }
 $('.hearttop').classList.toggle('has',!!favs.length)
}
function saveCart(){
 storeValue('cart',cart);request=uuid();counts()
 if(page==='cart')renderShop()
}
function changeSlide(n){
 slide=n;$('#promo').innerHTML=UI.hero(n,state.menu)
}
let more
function moreProducts(){
 more?.disconnect()
 if(!$('#products')||$$('#products .product').length!==4)return
 const load=()=>{if(!category&&!$('#query').value&&!$('#sort').selectedIndex&&$$('#products .product').length===4)$('#products').insertAdjacentHTML('beforeend',UI.cards(state.menu.slice(4),favs))}
 if(!window.IntersectionObserver){load();return}
 more=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){more.disconnect();load()}},{rootMargin:'140px'})
 more.observe($('#products .product:last-child'))
}
function filtered(){
 more?.disconnect()

 const q=$('#query').value.toLocaleLowerCase('ru').trim(),sort=$('#sort')
 $('.search').classList.toggle('filled',!!q)
 $('#sortName').textContent=sort.value
 const items=state.menu.filter(p=>(!category||p.cat===category)&&[p.name,p.desc,p.tag].join(' ').toLowerCase().includes(q))
 const by=[null,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>a.name.localeCompare(b.name,'ru')][sort.selectedIndex]
 if(by)items.sort(by)
 $('#menuTitle').textContent=category?J.categories[category]:'Наше меню'
 $('#products').innerHTML=items.length?UI.cards(items,favs):empty('search','Ничего не нашли','Попробуйте другой запрос или раздел',btn('reset','Сбросить фильтры','outline'))
}
function favorites(){
 const list=state.menu.filter(p=>favs.includes(p.id))
 show('Избранное',list.length?'<div class="grid">'+UI.cards(list,favs)+'</div>':empty('heart','Здесь пока пусто','Нажмите на сердечко рядом с любимым блюдом.',linkMenu),'favorites')
}
function stepper(n,k){
 return `<div class="stepper">${btn('qty:'+k+':-1',icon('minus',17),'','Меньше',n===1?'disabled':'')}<b>${n}</b>${btn('qty:'+k+':1',icon('plus',17),'','Больше',n===30?'disabled':'')}</div>`
}
function productDialog(id,index=-1){
 const p=state.menu.find(p=>p.id===id)
 J.check(p?.active,'Сейчас блюдо недоступно')
 editing=index;chosenRev=state.rev
 picked=J.line(state.menu,index<0?{id,qty:1}:cart[index])
 const fields=Object.entries(J.choices(p)).map(([key,[label,values,multi]])=>`<fieldset><legend>${label}</legend><div class="flex">${values.map(([v,price],i)=>{
  const checked=multi?picked.opts[key].includes(i):picked.opts[key]===i
  return `<label class="option"><input type="${multi?'checkbox':'radio'}" name="${key}" value="${i}" ${checked?'checked':''}><span>${esc(v)}${price?' +'+money(price):''}</span></label>`
 }).join('')}</div></fieldset>`).join('')
 show(p.name,`<form id="pick"><div class="pickBody"><div class="pickPhoto">${image(p.img,'',false)}<div><b>${esc(p.weight)} · ${money(p.price)}</b><p class="muted">${esc(p.desc)}</p></div></div>
 <div class="flow">${fields}${field('remark','Пожелания',picked.remark,'maxlength="100" placeholder="Например, разрезать пополам"')}</div></div>
 <div class="row buy"><div id="step"></div><button class="primary" id="addItem"></button></div></form>`,'picker')
 pricePick()
}
function pricePick(){
 const f=new FormData($('#pick'))
 const p=state.menu.find(v=>v.id===picked.id)
 for(const [key,[,,multi]] of Object.entries(J.choices(p)))picked.opts[key]=multi?f.getAll(key).map(Number):+f.get(key)
 picked.remark=f.get('remark')
 picked=J.line(state.menu,picked)
 $('#step').innerHTML=stepper(picked.qty,'pick')
 $('#addItem').textContent=(editing<0?'В корзину':'Сохранить')+' · '+money(picked.cost)
}
function compact(i){return {id:i.id,opts:i.opts,qty:i.qty,remark:i.remark}}
function addLine(i){
 if(editing>=0)cart[editing]=compact(i)
 else{
  const same=cart.find(a=>a.id===i.id&&JSON.stringify(a.opts)===JSON.stringify(i.opts)&&a.remark===i.remark&&a.qty+i.qty<=30)
  if(same)same.qty+=i.qty
  else {J.check(cart.length<40,'В корзине уже 40 позиций');cart.push(compact(i))}
 }
 modal.close();saveCart();toast(editing>=0?'Изменения сохранены':'Добавлено в корзину',page!=='cart')
}
function cartLine(i,k){
 let line
 const p=state.menu.find(x=>x.id===i.id)
 try{line=J.line(state.menu,i)}catch{}
 return `<div class="cartline">${image(p?.img||'f0')}<div><div class="row"><h3>${esc(p?.name||'Позиция')}</h3>${btn('delete:'+k,icon('trash',18),'delete','Убрать '+(p?.name||''))}</div>
 ${line?`<small>${esc(line.details.join(' • '))}</small>${line.remark?'<p>'+esc(line.remark)+'</p>':''}<div class="row change"><div class="tools">${stepper(line.qty,k)}${btn('edit:'+k,icon('edit',17),'circle','Изменить состав')}</div><b>${money(line.cost)}</b></div>`:'<p class="red">Блюдо изменилось или закончилось. Удалите его из корзины.</p>'}</div></div>`
}
const modeButtons=()=>`<div class="segmented">${J.modes.map((m,i)=>btn('mode:'+i,m,'','','aria-pressed="'+(i===mode)+'"')).join('')}</div>`
function checkout(){
 const s=state.settings
 if(!cart.length)return `<div class="wrap inner">${titlebar('Корзина')}${empty('bag','Пока пусто','Соберите свой первый заказ из меню Jango.',linkMenu)}</div>`
 let b
 try{b=J.bill(state,cart,mode,promo,spend)}catch{
  try{b=J.bill(state,cart,mode,'',spend);promo='';storeValue('promo','');toast('Промокод больше не действует')}catch{}
 }
 const fields=`<div class="flow panel"><h3>Как получить заказ?</h3>${modeButtons()}
 ${mode===1?'<div class="notice">Аягоз, ул. Ауэзова, 9 · 11:00 – 23:00</div>':''}
 <div class="fields">${field('customer','Имя',formData.customer,'required maxlength="40" autocomplete="given-name"')}
 ${mode===2?choose('table','Номер стола',Array.from({length:30},(_,i)=>[i+1,'Стол '+(i+1)]),tableNo):field('phone','Телефон',formData.phone,'required type="tel" maxlength="25" placeholder="+7 (7__) ___ __ __" autocomplete="tel"')}
 ${mode===0?field('address','Адрес в Аягозе',formData.address,'required minlength="5" maxlength="180" placeholder="Улица, дом, квартира, этаж"','wide'):''}
 ${choose('slot','Время получения',[[0,'Как можно скорее'],...J.slots(mode).map(t=>[t,timeLabel(t)])],formData.slot,'wide')}
 ${field('note','Комментарий',formData.note,'maxlength="200" placeholder="Например, нужны приборы"','wide')}</div></div>`
 return `<form class="wrap inner" id="checkout">${titlebar('Корзина','<a class="textlink" href="./#menu">+ В меню</a>')}${noteDemo}
 <div class="columns"><div class="flow"><div class="panel cartlines">${cart.map(cartLine).join('')}</div>${fields}</div>
 <aside class="panel flow sticky"><h3>Ваш заказ</h3>
 ${b&&b.fee?`<div class="meter"><small>До бесплатной доставки ещё <b>${money(s.free-b.sum)}</b></small><progress max="${s.free}" value="${b.sum}"></progress></div>`:''}
 ${promo?`<div class="row notice">${esc(promo)} · −${s.percent}% ${btn('removeCode',icon('close',17),'','Убрать промокод')}</div>`:`<div class="row coupon"><input name="coupon" aria-label="Промокод" maxlength="20" placeholder="Промокод" value="${esc(formData.coupon||'')}">${btn('apply','Применить','outline')}</div>`}
 ${state.balance?checkBox('spend','Списать бонусы (до 30%) · '+money(state.balance),spend):''}
 ${b?summaryRows(b):'<p class="red">Проверьте позиции в корзине</p>'}
 ${b?.earn?`<div class="flex good">${icon('gift',18)} +${b.earn} бонусов после оплаты и выдачи</div>`:''}
 <button class="primary" ${!b||!s.enabled?'disabled':''}>${s.enabled?(demo?'Оформить демо-заказ':'Подтвердить заказ'):'Приём приостановлен'} ${icon('arrow',19)}</button>
 <small>Оплата при получении. Время подтвердит сотрудник.</small></aside></div></form>`
}
function remember(){
 const f=$('#checkout')
 if(!f)return
 Object.assign(formData,Object.fromEntries(new FormData(f)))
 if(mode===2){tableNo=+formData.table;storeValue('table',tableNo)}
}
function tracker(o){
 const flow=J.flow(o.mode)
 return `<article class="panel flow ticket"><div class="row"><h3>Заказ №${o.id}</h3>${stamp(o)}</div>
 <small>${timeLabel(o.created)} · ${modeLabel(o)}${o.slot?' · К '+timeLabel(o.slot):''}</small>
 ${o.stage>=0?`<div class="timeline">${flow.map((l,i)=>`<div class="${o.stage>=i?'reached':''}"><i></i>${l}</div>`).join('')}</div>`:''}
 ${o.address?'<p>'+esc(o.address)+'</p>':''}
 ${orderList(o)}${summaryRows(o)}
 ${o.stage===0&&!(o.payment||o.paid)?btn('cancel:'+o.id+':0','Отменить заказ','outline'):J.finished(o)?btn('again:'+o.id,'Повторить заказ','dark'):'<small>Статус обновляется автоматически</small>'}
 </article>`
}
function ordersPage(){
 const mine=state.orders.filter(o=>!o.counter)
 return `<div class="wrap inner">${titlebar('Мои заказы')}
 ${staffLinks}<div class="columns"><div class="flow">${mine.length?mine.map(tracker).join(''):empty('order','Здесь появятся ваши заказы','После оформления можно следить за приготовлением.',linkMenu)}</div>
 <aside class="panel flow sticky green">${icon('gift',38)}<h3>Мои бонусы</h3><h2>${money(state.balance)}</h2><p>Оплачивайте бонусами до 30% стоимости блюд. История и бонусы доступны в этом браузере.</p><a href="offers.html" class="cream">Все предложения ${icon('arrow',18)}</a></aside></div></div>`
}
function otherPage(){
 const s=state.settings,delivery=page==='delivery'
 const tiles=delivery?[
  ['bike','Доставка по Аягозу',s.fee&&s.free?'Стоимость '+money(s.fee)+'. Бесплатно от '+money(s.free)+' до применения скидок.':'Бесплатно на любую сумму.'],
  ['bag','Самовывоз','Заберите заказ по адресу ул. Ауэзова, 9. Статус появится в разделе «Мои заказы».'],
  ['qr','Заказ в зале','Сканируйте QR-код на столе или укажите номер при оформлении.'],
  ['clock','Время и оплата','Выберите удобное время. Точное время подтвердит сотрудник. Оплата при получении.']
 ]:[
  ...(s.code&&s.percent?[['gift','Скидка '+s.percent+'%','Введите '+esc(s.code)+' в корзине или активируйте скидку здесь. Она действует на стоимость блюд.',btn('activate',promo===s.code?'Промокод активирован':'Применить '+esc(s.code),'primary')]]:[]),
  ['star','Бонусы · '+money(state.balance),`${s.cash?'Возвращаем '+s.cash+'% от суммы за блюда после скидок и списания бонусов. ':''}1 бонус = 1 ₸. Списывайте до 30% в следующем заказе.`,'<a class="outline" href="orders.html">Мои заказы</a>'],
  ['bike','Бесплатная доставка',s.fee&&s.free?'Соберите корзину от '+money(s.free)+' до применения скидок.':'Действует на любой заказ в Аягозе.',linkMenu]
 ]
 return `<div class="wrap inner">${titlebar(delivery?'Доставка и контакты':'Акции и бонусы')}<div class="columns">
 <div class="flow">${tiles.map(([i,h,d,a])=>`<div class="panel feature"><i>${icon(i,27)}</i><div class="flow"><h3>${h}</h3><p>${d}</p>${a||''}</div></div>`).join('')}</div>
 <aside class="panel flow promoCard"><img class="cover" src="assets/${delivery?'offer0':'main'}.webp" alt="">${contact}</aside></div></div>`
}
function renderShop(){
 counts()
 if(page==='index'){
  if(!$('#promo'))main.innerHTML=UI.home(state.menu)
  if(state.rev||favs.length||category||$('#query').value||$('#sort').selectedIndex){filtered();if(state.rev)changeSlide(slide)}else moreProducts()
  $('#visit')?.remove()
  if(mode===2||!state.settings.enabled)$('#promo').insertAdjacentHTML('beforebegin',`<div id="visit" class="notice row">${mode===2?'Стол '+tableNo+' · Заказ в зале':''} ${!state.settings.enabled?'Приём заказов приостановлен':''}${mode===2?btn('exitTable','Выйти','textlink'):''}</div>`)
 }else{
  remember()
  main.innerHTML=page==='cart'?checkout():page==='orders'?ordersPage():otherPage()
 }
 if(!demo)$('.demo-note').textContent='Jango Street Food · Аягоз'
}
async function shopAction(a,k,v){
 switch(a){
  case 'location':show('Jango Street Food',contact);break
  case 'nav':show('Jango',UI.nav()+contact,'navdialog');break
  case 'favorites':favorites();break
  case 'fav':{
   favs=favs.includes(k)?favs.filter(id=>id!==k):[...favs,k]
   storeValue('favs',favs);counts()
   $$('[data-a="fav:'+k+'"]').forEach(b=>b.setAttribute('aria-pressed',String(favs.includes(k))))
   if(modal.open)favorites()
   break
  }
  case 'slide':changeSlide(+k);break
  case 'reset':$('#query').value='';$('#sort').selectedIndex=0;k=0
  case 'cat':category=+k;$$('.category').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===category)));filtered();break
  case 'item':productDialog(k);break
  case 'edit':productDialog(cart[k].id,+k);break
  case 'delete':cart.splice(+k,1);saveCart();break
  case 'qty':
   if(k==='pick'){picked.qty+=+v;pricePick()}
   else{cart[k].qty+=+v;saveCart()}
   break
  case 'mode':
   remember();mode=+k;storeValue('mode',mode);main.innerHTML=checkout();break
  case 'exitTable':mode=1;storeValue('mode',mode);history.replaceState({},'',location.pathname);renderShop();break
  case 'apply':case 'activate':case 'removeCode':{
   const val=a==='removeCode'?'':a==='activate'?state.settings.code:$('[name=coupon]').value.trim().toUpperCase()
   J.check(a==='removeCode'||val,'Введите промокод')
   J.bill(state,cart,mode,val,spend);promo=val;storeValue('promo',promo);renderShop();toast(val?'Скидка активирована':'Промокод убран',page==='offers'&&!!cart.length);break
  }
  case 'again':{
   const orig=state.orders.find(o=>o.id===+k)
   const items=orig.items.map(compact)
   J.bill(state,[...cart,...items],mode)
   cart.push(...items);saveCart();location.href='cart.html';break
  }
 }
}
async function shopSubmit(f,values){
 if(f.id==='pick'){
  J.check(chosenRev===state.rev,'Меню изменилось. Выберите блюдо заново.')
  pricePick();addLine(picked)
 }else if(f.id==='checkout'){
  remember()
  const b=J.bill(state,cart,mode,promo,spend)
  await command({type:'order',items:cart,mode,code:promo,spend,total:b.total,rev:state.rev,slot:+values.slot,phone:values.phone,customer:values.customer,address:values.address,note:values.note,table:tableNo,request})
  cart=[];storeValue('promo','');storeValue('cart',cart)
  location.assign('orders.html')
 }
}
document.addEventListener('input',e=>{
 try{
  if(e.target.id==='query')filtered()
  if(e.target.closest('#pick'))pricePick()
  if(e.target.name==='spend'){spend=e.target.checked;renderShop()}
 }catch(err){report(err)}
})
document.addEventListener('change',e=>{if(e.target.id==='sort')filtered()})
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.name==='coupon'){e.preventDefault();$('[data-a=apply]').click()}
})
let touchStart
document.addEventListener('touchstart',e=>{touchStart=e.target.closest('.hero')?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{
 if(!touchStart)return
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))changeSlide((slide+(dx<0?1:2))%3)
 touchStart=null
},{passive:true})
document.addEventListener('click',e=>{if(e.target.closest('#modal a'))modal.close()})

;
'use strict'
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]')
 if(!b||working)return
 const [a,k,v]=b.dataset.a.split(':')
 try{
  if(a==='close')modal.close()
  else if(a==='reload')location.reload()
  else if(a==='cancel')show('Отменить заказ №'+k+'?',`<p>Потраченные бонусы вернутся на счёт.</p><div class="tools gap">${btn('void:'+k+':'+v,'Отменить заказ','primary')}${btn('close','Назад','outline')}</div>`)
  else if(a==='void'||a==='next'){
   await command({type:a==='void'?'cancel':'next',id:+k,stage:+v})
   modal.close();render()
  }else if(staff)await staffAction(a,k,v)
  else await shopAction(a,k,v)
 }catch(err){report(err);if(!demo)refresh()}
})
modal.addEventListener('click',e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(working)return
 const f=e.target
 try{await (staff?staffSubmit:shopSubmit)(f,Object.fromEntries(new FormData(f)))}
 catch(err){report(err);if(!demo)refresh()}
})
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith(prefix))return
 if(e.key===prefix+'data'){if(demo)refresh()}
 else if(!staff)syncShop()
})
window.addEventListener('pageshow',e=>{if(e.persisted){if(!staff)syncShop();refresh(true)}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!locked)refresh()})
if(!demo)setInterval(()=>{if(!document.hidden&&!locked)refresh()},staff||page==='orders'?4500:20000)
refresh(true)
