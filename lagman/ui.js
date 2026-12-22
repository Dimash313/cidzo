'use strict'
let kk=false
const t=(r,k)=>kk?k:r, loc=pair=>pair[kk?1:0],fmt=new Intl.NumberFormat('ru-RU')
const money=n=>fmt.format(n)+' ₸'
const esc=x=>String(x??'').replace(/["'&<>]/g,m=>({'"':'&quot;',"'":'&#39;','<':'&lt;','>':'&gt;','&':'&amp;'}[m]))
const paths={
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 bag:'M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4',
 heart:'M12 21 4 13Q-2 6 5 3.5q4-1.6 7 3 3-4.6 7-3Q26 6 20 13Z',right:'M5 12h14m-6-6 6 6-6 6',next:'M9 5l7 7-7 7',prev:'m15 5-7 7 7 7',down:'m6 9 6 6 6-6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-20 0h20M12 2C6 7 6 17 12 22c6-5 6-15 0-20Z',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.3 5.5L22 22',close:'M5 5l14 14M19 5 5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',menu:'M2 6h20M2 12h20M2 18h20',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 noodles:'M2 12h20q-2 8-10 8T2 12ZM8 22h8M6 12V6l16-4M6 8l16-3M9 8v4m3-5v5m3-5v5',
 hot:'M2 17h20M4 14a8 8 0 0 1 16 0zM12 6V3h1m-9 17h16',
 grill:'M3 21 21 3M3 14l4-4 7 7-4 4zM10 7l4-4 7 7-4 4zm-2 3L4 6m10 7 3 3',
 soup:'M2 12h20q-1 8-10 8T2 12ZM8 22h8M7 9c3-3-3-4 0-6m5 6c3-3-3-4 0-6m5 6c3-3-3-4 0-6',
 salad:'M2 12h20q-2 9-10 9T2 12Zm2 0C0 4 8 4 10 10 9 2 16 0 16 6q8-2 4 6m-10 0L7 8m7 4 3-4',
 bread:'M4 18C-3 11 13-1 19 5s-8 20-15 13Zm2-9 4 3m0-6 4 3M4 13l3 3',
 drink:'M3 8h15v5q0 6-7 6H9q-6 0-6-6Zm15 1h2q5 3-2 6M2 22h18M7 5V2m4 3V2',
 filters:'M3 6h4m5 0h9M3 18h10m5 0h3M12 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm6 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 people:'M15 21v-2a6 6 0 0 0-12 0v2M13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm4-3a4 4 0 0 1 0 7m1 4q4 0 4 7',
 qr:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0v3h3v4m4-7v3m0 4h-.1',
 order:'M5 3l4 2 3-2 3 2 4-2v18l-4-2-3 2-3-2-4 2ZM9 10h6m-6 4h4',
 bell:'M4 16c4-4-1-12 8-12s4 8 8 12v1H4zM10 20q2 3 4 0M12 2v2',
 check:'M4 12l5 5L20 6',edit:'M3 21l1-6L16 3l5 5L9 20zM13 6l5 5',
 car:'M2 5h12v12H8m-4 0H2V5m12 4h5l3 4v4h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',phone:'M7 3H3C1 13 11 23 21 21v-5l-6-2-2 3-6-6 3-2Z'
}
const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const btn=(a,label,c='',title='',attrs='')=>`<button type="button" data-a="${a}" class="${c}" ${title?'aria-label="'+esc(title)+'"':''} ${attrs}>${label}</button>`
const pressed=x=>'aria-pressed="'+!!x+'"'
const logo=`<a class="logo" href="./"><img src="assets/mark.svg" width="52" height="46" alt=""><span>LAGMAN <b>CENTER</b></span></a>`
const nav=()=>`<nav><a href="./#menu">${t('Меню','Мәзір')}</a><a href="table.html">${t('За столом','Үстелде')}</a><a href="delivery.html">${t('Доставка','Жеткізу')}</a><a href="orders.html">${t('Мои заказы','Тапсырыстарым')}</a></nav>`
const langBtn=()=>btn('lang',icon('globe',18)+t('RU','ҚАЗ')+icon('down',14),'language',t('RU · Қазақшаға ауысу','ҚАЗ · Переключить на русский'))
const header=()=>`<header><div class="wrap top">${logo}${btn('place',icon('pin',18)+t('Щучинск','Щучинск')+icon('down',14),'place')}${nav()}<div class="tools">${langBtn()}${btn('favs',icon('heart',22),'round favs',t('Избранное','Таңдаулылар'))}<a class="red basket" href="cart.html">${icon('bag',21)}<span>${t('Корзина','Себет')}</span> <b id="count">0</b></a>${btn('nav',icon('menu',23),'hamb',t('Навигация','Навигация'))}</div></div></header>`
const map='https://2gis.kz/kokshetau/firm/70000001096269332'
const footer=()=>`<footer><div class="wrap"><div class="row">${logo}<a href="${map}">Щучинск · ${t('ул. Мира, 39','Мира көшесі, 39')}</a><a href="tel:+77079179404">+7 707 917 94 04</a><a href="https://www.instagram.com/lagman_center_shchuchinsk/">Instagram</a></div>
 <div class="fine">${t('Демо CIDZO. Иллюстрации, цены, условия и составы для примера. Заявки в кафе не отправляются.','CIDZO демосы. Суреттер, бағалар, шарттар мен құрам үлгі ретінде берілген. Кафеге тапсырыс жіберілмейді.')}</div></div></footer>`
const cats=['grid','noodles','hot','grill','soup','salad','bread','drink']
const categories=cat=>D.cats.map((l,i)=>btn('cat:'+i,icon(cats[i])+loc(l),'cat','',pressed(i===cat))).join('')
function card(p,fav=false){
 const label=p.active?loc(D.labels[p.id]||['','']):t('Закончилось','Таусылды')
 return `<article class="dish ${p.active?'':'sold'}">${btn('fav:'+p.id,icon('heart',20),'heart',t('В избранное','Таңдау')+' · '+loc(p.name),pressed(fav))}
 ${label?'<span class="tag tag'+p.id+'">'+(p.id===0?icon('star',13):'')+esc(label)+'</span>':''}
 ${btn('pick:'+p.id,`<img width="320" height="252" ${p.id>1?'loading="lazy"':''} fetchpriority="low" alt="" src="assets/s${p.img}.webp" srcset="assets/${p.img}.webp 3x"><strong>${esc(loc(p.name))}</strong>`,'preview')}
 <small>${esc(loc(p.desc))}</small><div class="row cost"><span>${money(p.price)} <small>${esc(kk?p.weight.replace('шт.','дана'):p.weight)}</small></span>${btn('pick:'+p.id,icon('plus',21),'red add',t('Выбрать ','Таңдау ')+loc(p.name),p.active?'':'disabled')}</div></article>`
}
const banners=[
 [['Фирменное блюдо','Арнайы тағам'],['Уйгурский лагман','Ұйғыр лағманы'],['Лапша ручной работы, сочная говядина и овощи, обжаренные на сильном огне','Қолмен созылған кеспе, шырынды сиыр еті және қатты отта қуырылған көкөністер']],
 [['Выбор шефа','Аспаз таңдауы'],['Плов по-узбекски','Өзбек палауы'],['Рассыпчатый рис, томлёная баранина и ароматная зира','Үгілмелі күріш, баяу піскен қой еті мен хош иісті зире']],
 [['Домашняя кухня','Үй тағамдары'],['Сочные манты','Шырынды мәнті'],['Рубленая говядина и лук в тонком тесте. Подаём с томатным соусом','Жұқа қамырға оралған сиыр еті мен пияз. Қызанақ тұздығымен беріледі']]
]
function hero(p,n){
 const [txt,name,desc]=banners[n]
 return `<div class="hero slide${n}">
 <picture>${n===0?'<source media="(max-width:740px)" srcset="assets/hero760.webp">':''}<img src="assets/${n?n:'hero1440'}.webp" width="1440" height="720" fetchpriority="high" alt=""></picture>
 <div class="copy"><div class="eyebrow"><i></i>${loc(txt)}</div>
 <h1>${loc(name)}</h1><p>${loc(desc)}</p>
 <div class="flex heroact">${btn('pick:'+n,(p.active?t('В корзину','Себетке'):t('Закончилось','Таусылды'))+icon('plus',20),'red','',p.active?'':'disabled')} <b>${money(p.price)}</b></div></div>
 <div class="dots">${banners.map((_,i)=>btn('slide:'+i,'','dot',t('Слайд ','Слайд ')+(i+1),pressed(n===i))).join('')}</div>
 <div class="arrows">${btn('slide:'+(n+2)%3,icon('prev',18),'round',t('Назад','Артқа'))}${btn('slide:'+(n+1)%3,icon('next',18),'round',t('Вперёд','Алға'))}</div>
 </div>`
}
const home=menu=>`<div class="wrap"><section id="feature" aria-label="${t('Рекомендуем','Ұсынамыз')}">${hero(menu[0],0)}</section>
 <section id="menu"><div class="row heading"><h2>${t('Меню','Мәзір')}</h2><div class="tools"><label class="search">${icon('search',20)}<input type="search" id="query" aria-label="${t('Поиск по меню','Мәзірден іздеу')}" placeholder="${t('Поиск по меню','Мәзірден іздеу')}"></label>${btn('filter',icon('filters',19)+'<span>'+t('Фильтры','Сүзгілер')+'</span>','light filter',t('Фильтры','Сүзгілер'))}</div></div>
 <div id="cats">${categories(0)}</div><div id="grid">${menu.slice(0,4).map(p=>card(p)).join('')}</div></section></div>`
if(typeof module!=='undefined')module.exports={header,home,footer}
