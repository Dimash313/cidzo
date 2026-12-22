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
