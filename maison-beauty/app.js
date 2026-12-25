
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const app=$('#app'), sheet=$('#sheet'), msg=$('#toast');
const get=k=>{try{return JSON.parse(localStorage.getItem('arai2.'+k))}catch{return null}};
const put=(k,x)=>{try{localStorage.setItem('arai2.'+k,JSON.stringify(x));return true}catch{toast(kk?'Жад толды. Өзгеріс сақталмады':'Хранилище недоступно. Изменение не сохранено');return false}};
let kk=new URLSearchParams(location.search).has('lang')?new URLSearchParams(location.search).get('lang')==='kk':get('kk')||false;
const L=(a,b)=>kk?b:a, l=str=>String(str||'').split('|')[+kk]||String(str||'').split('|')[0];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fmt=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₸';
const icons={
 search:'<circle cx="10.7" cy="10.7" r="7.7"/><path d="m16.5 16.5 5 5"/>',
 heart:'<path d="M12 21S2 14.6 2 8.5A5.5 5.5 0 0 1 12 5.4a5.5 5.5 0 0 1 10 3.1C22 14.6 12 21 12 21Z"/>',
 bag:'<path d="M4.5 7.5h15l1.1 13.7H3.4L4.5 7.5Z"/><path d="M8.5 9V6a3.5 3.5 0 1 1 7 0v3"/>',
 arr:'<path d="M3 12h18m-7-7 7 7-7 7"/>',back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
 menu:'<path d="M2 5h20M2 12h20M2 19h14"/>',plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 gift:'<path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C-2 8 7-5 12 8c5-13 14 0 0 0Z"/>',
 spark:'<path d="M10 3C9.3 9.8 8.4 11 2 12c6.4 1 7.3 2.2 8 10 .8-7.8 1.7-9 8-10-6.3-1-7.2-2.2-8-9ZM19 1v6m-3-3h6"/>',
 check:'<path d="m3 13 6 6L21 6"/>',tune:'<path d="M3 7h4m4 0h10M3 17h11m4 0h3"/><circle cx="9" cy="7" r="2.2"/><circle cx="16" cy="17" r="2.2"/>',
 pen:'<path d="m4 16 13-13 4 4-13 13-5 1 1-5Zm10-10 4 4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>',
 truck:'<path d="M2 17V5h13v12H9m6-9h4l3 5v4h-1.5m-5.5 0h1.5M2 17h3"/><circle cx="7" cy="17" r="2"/><circle cx="18.5" cy="17" r="2"/>'
};
const I=(name,n=22)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const ico=(a,icon,label,cl='',plus='')=>`<button class="ico ${cl}" data-a="${a}" aria-label="${esc(label)}" title="${esc(label)}">${I(icon)}${plus}</button>`;
const logo=()=>`<a href="#home" class="logo"><img src="lotus.svg" alt=""><span>MAISON BEAUTY<small>BY ARAI</small></span></a>`;
const btn=(a,label,cl='primary',icon='')=>`<button type="button" data-a="${a}" class="btn ${cl}">${label}${icon?I(icon,19):''}</button>`;
const cta=(href,label,cl='primary',icon='arr')=>`<a class="btn ${cl}" href="#${href}">${label}${icon?I(icon,19):''}</a>`;
const title=(a,b='')=>`<div class="sectionTitle"><h2>${a}</h2>${b}</div>`;
let overrides=get('edits')||{}, full=[], fav=get('fav')||[], cart=get('cart')||[], stats=get('stats')||{seen:0,picked:0,checks:0};
const price=p=>Math.round(p.price*(100-p.discount)/100), product=id=>full.find(p=>p.id===id);
function refresh(){full=base.map(p=>({...p,...overrides[p.id]})).concat(Object.values(overrides).filter(p=>p.custom)).filter(p=>!p.hidden);cart=cart.filter(c=>product(c.id));fav=fav.filter(id=>product(id))}
refresh();
function track(key){stats[key]++;put('stats',stats)}
const img=(p,v=-1)=>p.photo||`assets/${p.id}${v>=0&&shades[p.id]?'-'+shades[p.id][v][0]:''}.webp`;
const size=p=>p.size==='1'?L('1 шт.','1 дана'):p.size==='18g'?'18 г':p.size?p.size+' мл':'';
const amount=()=>cart.reduce((a,c)=>a+c.qty,0), count=id=>cart.reduce((a,c)=>a+(c.id===id?c.qty:0),0);
const sum=()=>cart.reduce((a,c)=>a+price(product(c.id))*c.qty,0);
const cash=p=>`<div class="cash">${fmt(price(p))}${p.discount?` <del>${fmt(p.price)}</del>`:''}</div>`;
let timer;function toast(txt){msg.textContent=txt;msg.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>msg.classList.remove('show'),3000)}
function openSheet(head,body,kind=''){
 sheet.className=kind;sheet.innerHTML=`<div class="bar"><h2 id="dialogTitle">${head}</h2>${ico('close','close',L('Закрыть','Жабу'))}</div><div class="inside">${body}</div>`;
 sheet.setAttribute('aria-labelledby','dialogTitle');if(!sheet.open)sheet.showModal();sheet.scrollTop=0;document.body.classList.add('locked');
}
sheet.onclose=()=>{if(!sheet.open)document.body.classList.remove('locked')};
sheet.onclick=e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()}};
let page='home',param='',slide=0,variant=0,qty=1,returnPage='home',adminQ='',adminGroup='all';
const tab=(href,txt)=>`<a href="#${href}" class="${page===href?'active':''}">${txt}</a>`;
const links=()=>[tab('catalog',L('Каталог','Каталог')),tab('quiz',L('Подбор ухода','Күтім таңдау')),tab('gift',L('Подарки','Сыйлықтар')),tab('brands',L('Бренды','Брендтер')),tab('about',L('О магазине','Дүкен туралы'))].join('');
const lng=()=>`<button data-a="lang" class="lng" aria-label="Русский / Қазақша">${kk?'KZ':'RU'} ${I('down',14)}</button>`;
function header(){return `<div class="strip"><div class="wrap">${lng()}${tab('about',I('pin',15)+L('Хромтау, Абая 4','Хромтау, Абай 4'))}<span>${I('truck',17)} ${L('Доставка по всему Казахстану','Қазақстан бойынша жеткізу')}</span><button data-a="demo">${'Демо'}</button></div></div>
<header><div class="wrap row"><div class="mobile tools">${ico('menu','menu',L('Меню','Мәзір'))}${ico('search','search',L('Поиск','Іздеу'))}</div>${logo()}<nav>${links()}</nav><div class="tools"><div class="desk">${lng()}</div>${ico('search','search',L('Поиск','Іздеу'),'desk')}<a class="ico" href="#fav" aria-label="${L('Избранное','Таңдаулы')}">${I('heart')}<i class="cnt favcnt">${fav.length||''}</i></a><a class="ico" href="#cart" aria-label="${L('Корзина','Себет')}">${I('bag')}<i class="cnt bagcnt">${amount()||''}</i></a></div></div></header>`}
function footer(){return `<footer><div class="wrap"><div class="foot">${logo()}<div>${links()}</div><div>${tab('about',L('Хромтау, Абая 4','Хромтау, Абай 4'))}<a href="https://www.instagram.com/arai_maison_beauty/" target="_blank" rel="noopener">Instagram ↗</a>${lng()}</div></div>
<div class="legal"><button data-a="demo">CIDZO · ${L('Демоверсия. Цены и наличие условные','Демо. Бағалар мен қор саны шартты')}</button>${tab('admin',I('tune',16)+L('Панель управления','Басқару панелі'))}</div></div></footer>`}
function menu(){openSheet(L('Меню','Мәзір'),`<div class="listLinks">${links()}${tab('fav',L('Избранное','Таңдаулы'))}${tab('cart',L('Корзина','Себет'))}${tab('admin',L('Панель управления','Басқару панелі'))}</div>${lng()}`,'left')}
function badge(p){return !p.stock?L('Нет в наличии','Қоймада жоқ'):p.discount?'−'+p.discount+'%':p.id==='a103'||p.id==='b34'?L('Хит','Хит'):['t106','s89','a54'].includes(p.id)?L('Новинка','Жаңа'):''}
function heart(p){return ico('heart:'+p.id,'heart',fav.includes(p.id)?L('Убрать из избранного','Таңдаулыдан алу'):L('В избранное','Таңдаулыға қосу'),'love '+(fav.includes(p.id)?'liked':''))}
function card(p){return `<article class="card"><div class="tile tone${p.cat} ${p.id[0]==='b'?'cream':''}"><a class="prodLink" href="#p/${p.id}"><img alt="${esc(p.name)}" src="${img(p)}" loading="lazy" class="photo ${p.id[0]==='s'?'skin':''}"></a>${badge(p)?`<span class="badge ${p.discount?'sale':''}">${badge(p)}</span>`:''}${heart(p)}</div><div class="ctext"><small>${esc(p.brand)}</small><h3><a href="#p/${p.id}">${esc(p.name)}</a></h3><p>${esc(l(p.desc))}${p.size?' · '+size(p):''}</p><div class="buy">${cash(p)}${p.stock?ico(shades[p.id]?'detail:'+p.id:'add:'+p.id,'plus',L('Добавить в корзину','Себетке салу')+' · '+p.name,'smallAdd'):''}</div></div></article>`}
const grid=arr=>`<div class="grid">${arr.map(card).join('')}</div>`;
const empty=(txt,action=cta('catalog',L('Перейти в каталог','Каталогқа өту')))=>`<div class="empty"><img src="lotus.svg" alt=""><h2>${txt}</h2>${action}</div>`;
function hero(){
 const a=[
  [L('Корейская косметика','Корея косметикасы'),L('Красота начинается','Теріңізге арналған'),L('с заботы о себе','жеке күтім'),L('Подберём уход бесплатно с учётом вашего типа кожи, пожеланий и бюджета.','Тері түріңізге, қалауыңызға және бюджетіңізге сай күтімді тегін таңдаймыз.'),'quiz',L('Подобрать уход','Күтім таңдау')],
  [L('Подарки от Maison Beauty','Maison Beauty сыйлықтары'),L('Забота, которую','Қуаныш'),L('можно подарить','сыйлаңыз'),L('Соберите свой бьюти-бокс. Учтём ваш бюджет и вкусы близкого человека.','Жақын адамыңыздың талғамы мен бюджетіңізге сай сыйлық жинаңыз.'),'gift',L('Собрать подарок','Сыйлық жинау')],
  ['SKIN1004 · Madagascar',L('Знакомство','Центелламен'),L('с центеллой','танысу'),L('Откройте коллекцию SKIN1004 с центеллой из Мадагаскара.','Мадагаскар центелласы бар SKIN1004 топтамасымен танысыңыз.'),'catalog/SKIN1004',L('Смотреть коллекцию','Топтаманы көру')]
 ][slide];
 return `<section class="hero h${slide}"><div class="herophoto"><img src="assets/hero${slide}.webp" alt="${['Anua Peach','Maison Beauty','SKIN1004'][slide]}" fetchpriority="high"></div><div class="wrap"><div class="copyIn"><div class="eyebrow">${a[0]}</div><h1>${a[1]}<em>${a[2]}</em></h1><p>${a[3]}</p><div class="actions">${cta(a[4],a[5])}${cta('catalog',L('В каталог','Каталогқа'),'text','')}</div></div><div class="pager">${ico('prev','back',L('Предыдущий слайд','Алдыңғы слайд'))}<div>${[0,1,2].map(i=>`<button data-a="show:${i}" aria-label="${i+1}" class="${i===slide?'on':''}"></button>`).join('')}</div>${ico('next','arr',L('Следующий слайд','Келесі слайд'))}</div></div></section>`
}
function home(){
 let picked=full.filter(p=>p.featured&&p.stock).sort((a,b)=>(!!overrides[b.id]?.featured)-(!!overrides[a.id]?.featured));if(!picked.length)picked=full.filter(p=>p.stock).slice(0,4);
 return `<div id="stage">${hero()}</div><section class="wrap collection">${title(L('Бестселлеры','Хит өнімдер'),cta('catalog',L('Все товары','Барлық тауарлар'),'more'))}${grid(picked.slice(0,8))}</section>
 <section class="wrap features">${[['gift',1,L('Соберите подарок','Сыйлық жинаңыз'),L('Подобрать набор','Жинақ таңдау')],['catalog/SKIN1004',2,L('Уход с центеллой','Центелламен күтім'),L('Коллекция SKIN1004','SKIN1004 топтамасы')]].map(([to,i,t,c])=>`<a href="#${to}"><img loading="lazy" src="assets/hero${i}.webp" alt=""><div><h2>${t}</h2><span>${c} ${I('arr',17)}</span></div></a>`).join('')}</section><div class="wrap logos">${Object.values(brands).map(b=>`<a href="#catalog/${encodeURIComponent(b)}">${b}</a>`).join('')}</div>`
}


const defaults=()=>({brand:'',cat:'',q:'',sort:'',max:'',skin:'',available:false});
let filter=defaults(),lastCat='',seek='';
const homePath=()=>`<a class="crumb" href="#home">${I('back',16)} ${L('На главную','Басты бетке')}</a>`;
const wrap=(heading,body,cl='')=>`<section class="wrap page ${cl}">${homePath()}<h1>${heading}</h1>${body}</section>`;
const brandList=()=>[...new Set(full.map(p=>p.brand))].sort();
function options(arr,chosen,prompt='',byIndex=true){return (prompt?`<option value="">${prompt}</option>`:'')+arr.map((v,i)=>`<option value="${esc(byIndex?i:v)}" ${String(chosen)===String(byIndex?i:v)?'selected':''}>${esc(l(v))}</option>`).join('')}
function find(p,q){return q.toLowerCase().trim().split(/\s+/).every(w=>[p.name,p.brand,p.desc,p.detail,cats[p.cat]].join(' ').toLowerCase().includes(w))}
function filtered(){
 const f=filter,arr=full.filter(p=>(!f.brand||p.brand===f.brand)&&(f.cat===''||p.cat==f.cat)&&(!f.max||price(p)<=Number(f.max))&&(!f.skin||p.skin.includes(f.skin))&&(!f.available||p.stock)&&find(p,f.q));
 if(f.sort==='1')arr.sort((a,b)=>price(a)-price(b));else if(f.sort==='2')arr.sort((a,b)=>price(b)-price(a));else if(f.sort==='3')arr.sort((a,b)=>b.discount-a.discount);
 return arr
}
const searchBox=(id,val,ph)=>`<label class="searchBox">${I('search',20)}<input type="search" autocapitalize="off" autocomplete="off" id="${id}" value="${esc(val)}" placeholder="${ph}" aria-label="${ph}"></label>`;
const catResults=()=>{let ar=filtered();return `<div class="resultCount">${L('Найдено','Табылды')} · ${ar.length}</div>${ar.length?grid(ar):empty(L('Попробуйте другие фильтры','Басқа сүзгілерді қолданып көріңіз'),btn('resetFilters',L('Сбросить','Тазарту')))}`};
function catalog(){
 return wrap(L('Каталог','Каталог'),`<div class="chips">${['Все|Барлығы',...cats].map((s,i)=>`<button class="${filter.cat===(i?String(i-1):'')?'selected':''}" data-a="cat:${i}">${l(s)}</button>`).join('')}</div>
 <div class="filters">${searchBox('catSearch',filter.q,L('Название или бренд','Атауы немесе бренд'))}<select aria-label="${L('Сортировка','Сұрыптау')}" id="sort">${options(['По популярности|Танымалдары','Сначала дешевле|Алдымен арзан','Сначала дороже|Алдымен қымбат','По скидке|Жеңілдікпен'],filter.sort)}</select>${btn('filters',I('tune',18)+L('Фильтры','Сүзгілер')+(filter.skin||filter.available||filter.max||filter.brand?' •':''),'outline')}</div>
 <div class="chips extra">${filter.brand?`<button data-a="clearBrand">${esc(filter.brand)} ×</button>`:''}${filter.brand||filter.max||filter.skin||filter.available?`<button data-a="resetFilters">${L('Сбросить всё','Бәрін тазарту')} ×</button>`:''}</div>
 <div id="found">${catResults()}</div>`)}
function filters(){openSheet(L('Фильтры','Сүзгілер'),`<form id="filterForm" class="form"><label>${L('Бренд','Бренд')}<select name="brand">${options(brandList(),filter.brand,L('Все бренды','Барлық брендтер'),false)}</select></label><label>${L('Тип кожи','Тері түрі')}<select name="skin">${options(types,filter.skin,L('Все типы','Барлық түрі'))}</select></label><label>${L('Цена до, ₸','Шекті баға, ₸')}<input type="number" inputmode="numeric" name="max" min="1" value="${esc(filter.max)}" placeholder="15 000"></label><label class="check"><input type="checkbox" name="available" ${filter.available?'checked':''}>${L('Только в наличии','Тек бар тауарлар')}</label><button class="btn primary">${L('Применить','Қолдану')}</button>${btn('resetFilters',L('Сбросить','Тазарту'),'outline')}</form>`)}
function mini(p,tail='',v=-1){return `<div class="mini"><a href="#p/${p.id}"><img src="${img(p,v)}" alt=""></a><div class="miniBody"><small>${esc(p.brand)}</small><a href="#p/${p.id}">${esc(p.name)}</a>${v>=0&&shades[p.id]?`<small>${shades[p.id][v]?.[1]||L('выберите цвет','түсті таңдаңыз')}</small>`:''}${cash(p)}</div>${tail}</div>`}
function searchResults(){const ar=full.filter(p=>find(p,seek));return ar.length?ar.map(p=>mini(p,I('arr',16))).join(''):empty(L('Ничего не нашли','Ештеңе табылмады'))}
function search(){seek='';openSheet(L('Поиск','Іздеу'),`${searchBox('lookup','',L('Название, бренд или категория','Атау, бренд немесе санат'))}<div id="hits">${searchResults()}</div>`);$('#lookup').focus()}
const counter=(base,n,max)=>`<div class="counter">${ico(base+':-1','minus',L('Уменьшить','Азайту'),n<=1?'dim':'')}<span>${n}</span>${ico(base+':1','plus',L('Увеличить','Көбейту'),n>=max?'dim':'')}</div>`;
const variants=(p,v,action)=>shades[p.id]?`<div class="swatches"><p>${L('Оттенок','Реңк')} · ${shades[p.id][v]?.[1]||L('выберите цвет','түсті таңдаңыз')}</p>${shades[p.id].map((x,i)=>`<button title="${x[1]}" aria-label="${x[1]}" data-a="${action}:${i}" style="--c:${x[2]}" aria-pressed="${i===v}"></button>`).join('')}</div>`:'';
function detail(){
 let p=product(param);if(!p)return empty(L('Товар недоступен','Тауар қолжетімсіз'));
 return `<div class="wrap page"><button class="crumb" data-a="return">${I('back',16)} ${L('Назад','Артқа')}</button>
 <div class="detail"><div class="tile tone${p.cat} ${p.id[0]==='b'?'cream':''}"><img class="photo" src="${img(p,variant)}" alt="${esc(p.name)}">${heart(p)}</div>
 <div class="info"><a class="eyebrow" href="#catalog/${encodeURIComponent(p.brand)}">${esc(p.brand)}</a><h1>${esc(p.name)}</h1><p>${esc(l(p.desc))} ${size(p)?' · '+size(p):''}</p>
 ${cash(p)}${variants(p,variant,'shade')}<p class="hint">${p.stock?L('В наличии','Қоймада бар'):L('Нет в наличии','Қоймада жоқ')}</p>
 <div class="actions purchase">${p.stock?counter('qty',qty,p.stock)+btn('buy',L('В корзину','Себетке салу'),'primary','bag'):''}</div>
 <details open><summary>${L('О продукте','Өнім жайлы')}</summary><p>${esc(l(p.detail))}</p>${p.cat!==6?`<p>${L('Тип кожи','Тері түрі')} · ${types.filter((_,i)=>p.skin.includes(i)).map(x=>l(x).toLowerCase()).join(', ')}</p>`:''}<p class="hint">${L('Полный состав смотрите на упаковке.','Толық құрамы қаптамада көрсетілген.')}</p></details>
 <details><summary>${L('Как использовать','Қолдану тәсілі')}</summary><p>${l(usage[p.cat])}</p></details>
 <details><summary>${L('Доставка и самовывоз','Жеткізу және алып кету')}</summary><p>${deliveryText()}</p></details></div></div>
 ${title(L('Вам также может понравиться','Сізге ұнауы мүмкін'))}${grid(full.filter(x=>x.id!==p.id&&x.stock).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)).slice(0,4))}</div>`
}
function deliveryText(){return L('Самовывоз в Хромтау, Абая 4. Для доставки по Казахстану укажите город. Стоимость и срок подтвердит консультант.','Хромтау, Абай көшесі, 4 мекенжайынан алып кетуге болады. Қазақстан бойынша жеткізу үшін қаланы көрсетіңіз. Құны мен мерзімін кеңесші нақтылайды.')}
function about(){return wrap(L('Дом корейской косметики','Корея косметикасының үйі'),`<div class="pair"><img src="assets/hero0.webp" alt="Anua"><div><div class="eyebrow">Maison Beauty by Arai</div><h2>${L('В гостях у Arai','Arai дүкенінде')}</h2><p>${L('В нашем магазине в Хромтау собраны уходовая и декоративная косметика из Кореи. Помогаем бесплатно подобрать средства под ваш запрос и бюджет.','Хромтаудағы дүкенімізде Кореяның күтім және сәндік косметикасы бар. Қалауыңыз бен бюджетіңізге сай өнімдерді тегін таңдауға көмектесеміз.')}</p><p>${deliveryText()}</p><p><a class="underline" href="https://yandex.kz/maps/?text=${encodeURIComponent('Хромтау Абая 4')}" target="_blank" rel="noopener">${L('Показать на карте','Картадан көру')} ↗</a>　<a class="underline" href="https://www.instagram.com/arai_maison_beauty/" target="_blank" rel="noopener">Instagram ↗</a></p>${cta('quiz',L('Подобрать уход','Күтім таңдау'))}</div></div>`)}
function add(lines){
 const next=cart.map(c=>({...c}));
 for (let {id,v=0,qty=1} of lines){
  let p=product(id), c=next.find(x=>x.id===id&&x.v===v);
  if(!p||next.reduce((n,x)=>n+(x.id===id?x.qty:0),0)+qty>p.stock){toast(L('Недостаточно товара с учётом корзины','Себетті ескергенде тауар жеткіліксіз'));return}
  if(c)c.qty+=qty;else next.push({id,v,qty})
 }
 cart=next;put('cart',cart);updateBadges();
 openSheet(L('Добавлено в корзину','Себетке қосылды'),lines.map(x=>mini(product(x.id),'× '+(x.qty||1),x.v||0)).join('')+`<div class="stack">${cta('cart',L('В корзину','Себетке')+' · '+fmt(sum()))}${btn('close',L('Продолжить покупки','Сауданы жалғастыру'),'outline')}</div>`)
}
function updateBadges(){$$('.bagcnt').forEach(el=>el.textContent=amount()||'');$$('.favcnt').forEach(el=>el.textContent=fav.length||'')}
function validCart(){return cart.length&&cart.every(c=>product(c.id)&&count(c.id)<=product(c.id).stock)}
let delivery='pickup',checkout={city:'',comment:''};
function basket(){
 if(!cart.length)return wrap(L('Корзина','Себет'),empty(L('В корзине пока пусто','Себет әзірге бос')));
 return wrap(L('Корзина','Себет'),`<div class="checkout"><div>${cart.map((c,i)=>{let p=product(c.id);return `<div class="cartRow">${mini(p,ico('remove:'+i,'close',L('Удалить','Жою')),c.v)}<div class="row">${counter('units:'+i,c.qty,p.stock)}<strong>${fmt(price(p)*c.qty)}</strong></div>${count(p.id)>p.stock?`<p class="warning">${L('В наличии','Қоймада')} · ${p.stock}</p>`:''}</div>`}).join('')}${cta('catalog',L('Продолжить покупки','Сауданы жалғастыру'),'more')}</div>
 <form id="checkout" class="summary form"><h2>${L('Оформление','Рәсімдеу')}</h2><div class="split">${['pickup','ship'].map((d,i)=>btn('delivery:'+d,i?L('Доставка','Жеткізу'):L('Самовывоз','Алып кету'),delivery===d?'primary':'outline')).join('')}</div>
 ${delivery==='pickup'?`<p>${I('pin',16)} ${L('Хромтау, Абая 4','Хромтау, Абай 4')}</p>`:`<label>${L('Город доставки','Жеткізу қаласы')}<input name="city" maxlength="60" pattern=".*\\S.*" required value="${esc(checkout.city)}" placeholder="${L('Например, Алматы','Мысалы, Алматы')}"></label><small>${L('Стоимость доставки уточнит консультант.','Жеткізу құнын кеңесші нақтылайды.')}</small>`}
 <label>${L('Комментарий','Түсініктеме')}<textarea name="comment" maxlength="300" placeholder="${L('Пожелания к заказу','Тапсырысқа тілектер')}">${esc(checkout.comment)}</textarea></label>
 <div class="row"><b>${L('За товары','Тауарлар сомасы')}</b><h3>${fmt(sum())}</h3></div>
 <button class="btn primary" ${validCart()?'':'disabled'}>${L('Посмотреть заказ','Тапсырысты көру')}${I('arr',19)}</button>
 <small>${L('Демо без оплаты. Проверьте текст до перехода в WhatsApp.','Төлемсіз демо. WhatsApp-қа өтпес бұрын мәтінді тексеріңіз.')}</small></form></div>`)}
function showText(txt){
 openSheet(L('Сообщение для WhatsApp','WhatsApp хабарламасы'),`<p class="hint">${L('Демо. Заказ не отправлен. Можно скопировать текст или выбрать чат в WhatsApp самостоятельно.','Демо. Тапсырыс жіберілген жоқ. Мәтінді көшіріңіз немесе WhatsApp чатын өзіңіз таңдаңыз.')}</p><pre id="orderText">${esc(txt)}</pre><div class="stack"><a target="_blank" rel="noopener noreferrer" class="btn primary" href="https://wa.me/?text=${encodeURIComponent(txt)}">${L('Открыть WhatsApp','WhatsApp ашу')}${I('arr',18)}</a>${btn('copy',L('Скопировать','Көшіру'),'outline')}</div>`)
}
function order(){
 if(!validCart()){render();return}
 track('checks');
 showText([L('Здравствуйте! Тестовый заказ · Maison Beauty','Сәлеметсіз бе! Сынақ тапсырысы · Maison Beauty'),'',...cart.map(c=>{let p=product(c.id);return `${p.brand} ${p.name} ${size(p)}${shades[p.id]?' · '+shades[p.id][c.v][1]:''} × ${c.qty} — ${fmt(price(p)*c.qty)}`}),'',L('За товары','Тауарлар сомасы')+' — '+fmt(sum()),delivery==='ship'?L('Доставка в г. ','Жеткізу қаласы · ')+checkout.city:L('Самовывоз · Хромтау, Абая 4','Алып кету · Хромтау, Абай 4'),checkout.comment].join('\n').trim())
}


const survey=[
 ['Какая у вас кожа?|Теріңіздің түрі қандай?',types],
 ['Что беспокоит больше всего?|Сізді не көбірек мазалайды?',['Стянутость|Терінің тартылуы','Тусклый тон|Өңнің солғындығы','Дискомфорт|Жайсыздық','Жирный блеск|Майлы жылтыр','Ничего из этого|Ешқайсысы']],
 ['Чего хочется от ухода?|Күтімнен не күтесіз?',wishes],
 ['Какие средства уже есть?|Қандай өнімдеріңіз бар?',cats.slice(0,5)],
 ['Ваш бюджет на весь набор?|Жинаққа қанша жұмсағыңыз келеді?']
];
const giftQuestions=[
 ['Кому выбираете подарок?|Сыйлық кімге арналған?',['Подруге|Құрбыма','Маме|Анама','Сестре|Әпкеме не сіңліме','Себе|Өзіме']],
 ['Что положим в бокс?|Қорапқа не саламыз?',['Уход за кожей|Тері күтімі','Макияж|Макияж','Понемногу всего|Аралас жинақ']],
 ['Бюджет на подарок?|Сыйлыққа қанша жұмсайсыз?']
];
const goalsNames=['Очищение|Тазарту','Тонизирование|Тонер','Сыворотка|Сарысу','Увлажнение|Ылғалдандыру','Защита от солнца|Күннен қорғау'];
let quizStep=0,answers=[],bundle=get('bundle'),occasion=false;
const querySet=()=>occasion?giftQuestions:survey;
function startQuiz(){quizStep=0;answers=[];render()}
function quiz(){
 const q=querySet(),[label,choices]=q[quizStep],sel=answers[quizStep],multi=!occasion&&quizStep===3;
 const selected=n=>multi?(sel||[]).includes(n):sel===n;
 return `<section class="wrap page quiz"><div class="pair"><div class="qpic"><img src="assets/hero${occasion?1:0}.webp" alt=""></div><div class="qbody">
 <div class="row"><button class="crumb" data-a="qback">${I('back',16)} ${L('Назад','Артқа')}</button><small>${quizStep+1} / ${q.length}</small></div>
 <div class="progress"><i style="width:${(quizStep+1)*100/q.length}%"></i></div>
 <div class="eyebrow">${occasion?L('Соберите подарок','Сыйлық жинаңыз'):L('Бесплатный подбор ухода','Тегін күтім таңдау')}</div>
 <h1>${l(label)}</h1>
 ${multi?`<p>${L('Отметьте всё, что не нужно покупать. Можно пропустить.','Сатып алудың қажеті жоқ өнімдерді белгілеңіз. Өткізіп жіберуге болады.')}</p>`:''}
 ${choices?`<div class="choices">${choices.map((s,i)=>`<button data-a="pick:${i}" aria-pressed="${selected(i)}"><span>${l(s)}</span>${I(selected(i)?'check':multi?'plus':'arr',19)}</button>`).join('')}</div>${multi?btn('qnext',sel?.length?L('Продолжить','Жалғастыру'):L('Пропустить','Өткізіп жіберу'),'primary','arr'):''}`:`<form id="budget" class="form"><label>${L('Сумма в тенге','Теңгедегі сома')}<input type="number" inputmode="numeric" required min="1" max="9999999" name="limit" id="limit" value="${sel||25000}"></label><div class="chips">${[10000,15000,25000,35000].map(n=>`<button type="button" data-a="limit:${n}">${fmt(n)}</button>`).join('')}</div><button class="btn primary">${L('Показать подборку','Жинақты көру')} ${I('arr',19)}</button></form>`}
 ${bundle&&bundle.gift===occasion&&quizStep===0?cta('result',L('Мой прошлый набор','Алдыңғы жинағым'),'more'):''}
 </div></div></section>`
}
// Explore compatible combinations. Prioritize essential steps. Price is a limit, not a target.
function recommend(gift,ans,limit){
 const have=ans[3]||[];
 const order=gift?[[3,2,5,1],[6,6,6],[6,3,5,2]][ans[1]]:[0,3,4,2,1].filter(i=>!have.includes(i));
 const ranked=order.map((cat,i)=>full.filter(p=>p.stock&&p.cat===cat&&p.price>0&&(gift||p.skin.includes(ans[0]))).map(p=>{
  let score=gift?(p.featured?5:1)+((p.id.charCodeAt(1)+ans[0]*3+i)%7):
    (p.skin.includes(ans[0])?6:0)+(p.goals.includes(ans[2])?7:0)+(p.goals.includes(ans[1])?3:0);
  if(gift&&ans[1]===1&&((i===0&&p.id==='t106')||(i===1&&p.id==='t94')))score+=5;
  return {p,score:100+6*(order.length-i)+score}
 }));
 let best=[],high=-1,spent=Infinity;
 function pick(index,set,cost,score){
  if(index===ranked.length){if(score>high||(score===high&&cost<spent)){best=[...set];high=score;spent=cost}return}
  for(const o of ranked[index])if(cost+price(o.p)<=limit&&!set.includes(o.p.id))pick(index+1,[...set,o.p.id],cost+price(o.p),score+o.score);
  pick(index+1,set,cost,score)
 }
 pick(0,[],0,0);if(!gift)best.sort((a,b)=>product(a).cat-product(b).cat);
 return {gift,ans,limit,expect:order.length,items:best.map(id=>({id,v:0}))}
}
function buildSet(n){
 bundle=recommend(occasion,answers,n);put('bundle',bundle);track('picked');go('result')
}
const setCost=()=>bundle.items.reduce((a,c)=>a+(product(c.id)?price(product(c.id)):0),0);
const setDesc=()=>bundle.gift?[giftQuestions[0][1][bundle.ans[0]],giftQuestions[1][1][bundle.ans[1]]].map(l).join(' · '):[types[bundle.ans[0]],wishes[bundle.ans[2]]].map(l).join(' · ');
function result(){
 if(!bundle)return empty(L('Здесь появится ваш набор','Жинағыңыз осында шығады'),cta('quiz',L('Подобрать уход','Күтім таңдау')));
 const {gift,limit,items,expect}=bundle, total=setCost(),back=()=>btn('restart',L('Пройти заново','Қайта бастау'),'outline');
 if(!items.length)return wrap(L('Ваша подборка','Сіздің жинағыңыз'),empty(!expect?L('Все этапы уже есть в вашем уходе','Күтімнің барлық кезеңі сізде бар'):L('Не нашли подходящих товаров в бюджете','Бұл сомаға сәйкес тауар табылмады'),back()));
 const invalid=items.some(x=>!product(x.id)?.stock),over=total>limit;
 const steps=items.map(x=>product(x.id)?.cat).filter(i=>i!=null);
 return wrap(gift?L('Ваш подарочный бокс','Сыйлық жинағыңыз'):L('Ваш ежедневный уход','Күнделікті күтіміңіз'),`
 <div class="checkout"><div><p class="tagline">${setDesc()}</p>
 ${items.map(({id,v},i)=>{const p=product(id);return p?`<div class="routine"><div class="row"><b>0${i+1}　${l((gift?cats:goalsNames)[p.cat])}</b>${alternatives(p).length?`<button class="under" data-a="swap:${i}">${L('Заменить','Ауыстыру')}</button>`:''}</div>${mini(p,'',v)}${variants(p,v,'tone:'+i)}${!p.stock?`<p class="warning">${L('Нет в наличии','Қоймада жоқ')}</p>`:''}</div>`:`<p>${L('Товар убран с витрины','Тауар алынды')}</p>`}).join('')}
 ${gift?'':`<div class="ritual">${[0,1].map(i=>`<div><strong>${I(i?'moon':'sun',18)} ${i?L('Вечер','Кеш'):L('Утро','Таң')}</strong><p>${steps.filter(c=>!i||c!==4).map(c=>l(goalsNames[c])).join(' → ')||'—'}</p></div>`).join('')}</div><p class="hint">${L('Здесь только выбранные средства. Проверьте состав и инструкции на упаковке перед применением.','Мұнда тек таңдаған өнімдер бар. Қолданар алдында қаптамадағы құрамы мен нұсқаулығын тексеріңіз.')}</p>`}</div>
 <aside class="summary stack"><div class="row"><span>${L('Бюджет','Бюджет')}</span>${fmt(limit)}</div>
 <div class="row"><b>${L('Ваш набор','Жинағыңыз')}</b><h3>${fmt(total)}</h3></div>
 ${invalid||over?`<p class="warning">${L('Цена или наличие изменились. Обновите подборку.','Баға немесе қолжетімділік өзгерді. Жинақты жаңартыңыз.')}</p>${btn('rebuild',L('Обновить','Жаңарту'))}`:`<small>${L('Остаток бюджета','Бюджет қалдығы')} · ${fmt(limit-total)}</small>
 ${items.length<expect?`<p class="hint">${L('В пределах бюджета и наличия подобрано','Бюджет пен қолда бар тауардан таңдалды')} ${items.length} ${L('из','/')} ${expect}.${gift?'':` ${L('Без средств для этапов','Жиынтыққа кірмеген кезеңдер')} — ${[0,1,2,3,4].filter(i=>!steps.includes(i)&&!(bundle.ans[3]||[]).includes(i)).map(i=>l(goalsNames[i])).join(', ')}.`}</p>`:''}
 ${btn('setCart',L('Весь набор в корзину','Жинақты себетке салу'),'primary','bag')}${btn('ask',L('Уточнить у консультанта','Кеңесшіден сұрау'),'outline')}`}
 ${back()}</aside></div>`)
}
function alternatives(p){
 return full.filter(x=>x.cat===p.cat&&x.stock&&(bundle.gift||x.skin.includes(bundle.ans[0]))&&!bundle.items.some(c=>c.id===x.id)).sort((a,b)=>price(a)-price(b))
}
function swap(i){
 let p=product(bundle.items[i].id),other=setCost()-price(p),ar=alternatives(p);
 openSheet(L('Заменить средство','Өнімді ауыстыру'),`<p class="hint">${L('Доступно для замены','Ауыстыру үшін қолжетімді')} · ${fmt(bundle.limit-other)}</p>${ar.length?ar.map(x=>mini(x,price(x)+other<=bundle.limit?btn('change:'+i+':'+x.id,L('Выбрать','Таңдау'),'outline compact'):`<small>${L('Сверх бюджета','Бюджеттен артық')}</small>`)).join(''):L('Нет других средств этой категории','Бұл санатта басқа өнім жоқ')}`)
}


const demoNote=()=>L('Демонстрационные данные. Изменения видны только в этом браузере.','Демо деректер. Өзгерістер тек осы браузерде көрінеді.');
function adminRows(){
 const rows=full.filter(p=>find(p,adminQ)&&(adminGroup==='all'||(adminGroup==='low'&&p.stock<5)||(adminGroup==='featured'&&p.featured)));
 return `<div class="resultCount">${L('Товары','Тауарлар')} · ${rows.length}</div>${rows.map(p=>`<div class="adminRow"><a href="#p/${p.id}"><img src="${img(p)}" alt=""></a><div class="aTitle"><small>${esc(p.brand)}</small><a href="#p/${p.id}">${esc(p.name)}</a><small>${p.stock?L('В наличии','Қоймада')+' · '+p.stock:L('Нет в наличии','Қоймада жоқ')}${p.discount?' · −'+p.discount+'%':''}</small></div><button data-a="price:${p.id}" class="quick" aria-label="${L('Изменить цену','Бағаны өзгерту')} ${esc(p.name)}">${fmt(price(p))}${I('pen',15)}</button>${btn('edit:'+p.id,L('Изменить','Өзгерту'),'outline compact')}</div>`).join('')||`<p>${L('Нет товаров по запросу','Тауар табылмады')}</p>`}`
}
function admin(){
 return `<section class="wrap page admin"><div class="row"><a class="crumb" href="#home">${I('back',17)} ${L('На витрину','Дүкенге')}</a>${lng()}</div><div class="row admTitle"><h1>${L('Управление магазином','Дүкенді басқару')}</h1>${btn('edit:new',L('Добавить товар','Тауар қосу'),'primary','plus')}</div><p class="hint">${demoNote()} ${L('Нажмите на цену, чтобы изменить её.','Бағаны өзгерту үшін оны басыңыз.')}</p>
 <div class="stats">${[[L('Товаров','Тауар'),full.length],[L('Просмотры товаров','Тауар қаралымдары'),stats.seen],[L('Подборки','Жинақтар'),stats.picked],[L('Просмотры заказа','Тапсырыс қаралымдары'),stats.checks]].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
 <div class="filters">${searchBox('adminQ',adminQ,L('Найти товар','Тауарды табу'))}<select aria-label="${L('Группа','Топ')}" id="adminGroup">${['all','low','featured'].map((val,i)=>`<option value="${val}" ${val===adminGroup?'selected':''}>${[L('Все товары','Барлық тауарлар'),L('Осталось меньше 5','5-тен аз қалды'),L('Бестселлеры','Хит өнімдер')][i]}</option>`).join('')}</select></div>
 <div id="adminRows">${adminRows()}</div><div class="actions">${btn('askReset',L('Вернуть исходные данные','Бастапқы деректерді қайтару'),'outline')}${cta('home',L('На витрину','Дүкенге'),'more')}</div></section>`
}
let tmpPhoto=null,loadingPhoto=false,editId='';
const field=(key,label,value,extra='')=>`<label>${label}<input name="${key}" value="${esc(value)}" ${extra}></label>`;
const num=(key,label,value,min,max)=>field(key,label,value,`type="number" inputmode="numeric" required min="${min}" max="${max}"`);
const check=(key,text,on)=>`<label class="check"><input type="checkbox" name="${key}" ${on?'checked':''}>${text}</label>`;
function editor(id,quick=false){
 editId=id;tmpPhoto=null;loadingPhoto=false;
 let p=product(id)||{name:'',desc:'',detail:'',brand:'',cat:0,stock:1,size:'',price:'',discount:0,goals:'0123',skin:'0123'};
 openSheet(quick?L('Изменить цену','Бағаны өзгерту'):id==='new'?L('Новый товар','Жаңа тауар'):L('Изменить товар','Тауарды өзгерту'),`<form class="form" id="${quick?'priceForm':'productForm'}">${quick?mini(p):`
 <div class="row">${p.id?`<img id="imgPreview" src="${img(p)}" alt="">`:`<img id="imgPreview" hidden alt="">`}<label>${L('Фотография','Фотосурет')}<input type="file" id="upload" accept="image/png,image/jpeg,image/webp" ${!p.id?'required':''}></label></div>
 ${field('name',L('Название','Атауы'),p.name,'required maxlength="90" pattern=".*\\\\S.*"').replace('\\\\S','\\S')}
 <div class="split">${field('brand',L('Бренд','Бренд'),p.brand,'required maxlength="48"')}${num('stock',L('Остаток, шт.','Қалдық, дана'),p.stock,0,10000)}</div>
 <label>${L('Категория','Санат')}<select name="cat">${options(cats,p.cat)}</select></label>`}
 <div class="split">${num('price',L('Цена, ₸','Баға, ₸'),p.price,10,9999999)}${num('discount',L('Скидка, %','Жеңілдік, %'),p.discount,0,90)}</div>
 <small id="finalPrice"></small>
 ${quick?'':`${field('desc',L('Краткое описание · RU','Қысқа сипаттама · RU'),p.desc.split('|')[0],'maxlength="120"')}${field('descK',L('Краткое описание · KZ','Қысқа сипаттама · KZ'),p.desc.split('|')[1]||'','maxlength="120"')}
 ${field('detail',L('Особенности состава · RU','Құрамы · RU'),p.detail.split('|')[0],'maxlength="320"')}${field('detailK',L('Особенности состава · KZ','Құрамы · KZ'),p.detail.split('|')[1]||'','maxlength="320"')}
 ${check('featured',L('Показывать в бестселлерах','Хит өнімдерге қосу'),p.featured)}
 <fieldset><legend>${L('Кому рекомендовать','Кімге ұсыну керек')}</legend>${types.map((v,i)=>check('s'+i,l(v),p.skin.includes(i))).join('')}</fieldset>
 <fieldset><legend>${L('Цель ухода','Күтім мақсаты')}</legend>${wishes.map((v,i)=>check('w'+i,l(v),p.goals.includes(i))).join('')}</fieldset>`}
 <button class="btn primary" id="saveProduct">${L('Сохранить','Сақтау')} ${I('check',18)}</button>${!quick&&id!=='new'?btn('delProduct',L('Убрать с витрины','Дүкеннен алып тастау'),'outline'):''}</form>`);
 finalPrice();if(quick){let el=sheet.querySelector('[name=price]');el.focus();el.select()}
}
function finalPrice(){const el=$('#finalPrice');if(el){const f=el.closest('form');el.textContent=L('Цена на витрине','Дүкендегі баға')+' · '+fmt(Math.round(f.price.value*(1-f.discount.value/100)))}}
async function usePhoto(el){
 let file=el.files?.[0];if(!file)return;
 const save=$('#saveProduct');loadingPhoto=save.disabled=true;
 try{
  if(file.size>12000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement('canvas'),scale=Math.min(1,720/Math.max(bitmap.width,bitmap.height));
  canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  if(!el.isConnected)return;
  tmpPhoto=canvas.toDataURL('image/webp',.84);$('#imgPreview').src=tmpPhoto;$('#imgPreview').hidden=false;
 }catch{el.value='';el.setCustomValidity(L('Выберите JPG, PNG или WebP до 12 МБ','12 МБ дейінгі JPG, PNG немесе WebP таңдаңыз'));el.reportValidity()}
 finally{loadingPhoto=save.disabled=false}
}
function saveEdit(id,obj,remove=false){
 const data={...overrides,[id]:{...overrides[id],...obj,id}};
 if(!put('edits',data))return;
 overrides=data;refresh();put('cart',cart);put('fav',fav);sheet.close();render();
 toast(remove?L('Товар убран','Тауар алынды'):L('Сохранено. Витрина обновлена','Сақталды. Дүкен жаңартылды'))
}
function saveProduct(f){
 if(loadingPhoto)return;
 const d=Object.fromEntries(new FormData(f)),id=editId==='new'?'u'+Date.now():editId;
 const o={price:+d.price,discount:+d.discount};
 if(f.id==='productForm'){
  if(!d.name.trim()||!d.brand.trim()){toast(L('Укажите название и бренд','Атауы мен брендін көрсетіңіз'));return}
  const pair=k=>[d[k].trim().replaceAll('|',' '),d[k+'K'].trim().replaceAll('|',' ')].join('|');
  const tags=k=>[0,1,2,3].filter(i=>d[k+i]).join('');
  Object.assign(o,{name:d.name.trim(),brand:d.brand.trim(),cat:+d.cat,stock:+d.stock,featured:!!d.featured,desc:pair('desc'),detail:pair('detail'),skin:tags('s'),goals:tags('w')});
  if(editId==='new'){o.custom=true;o.size='';adminQ='';adminGroup='all'}
  if(tmpPhoto)o.photo=tmpPhoto;
 }
 saveEdit(id,o)
}


const pages={
 home,catalog,cart:basket,p:detail,about,admin,quiz,gift:quiz,result,
 fav:()=>wrap(L('Избранное','Таңдаулы'),fav.length?grid(fav.map(product)):empty(L('Сохраняйте любимые средства','Ұнаған өнімдерді сақтаңыз'))),
 brands:()=>wrap(L('Бренды','Брендтер'),`<div class="listLinks brandLinks">${brandList().map(b=>`<a href="#catalog/${encodeURIComponent(b)}">${esc(b)}${I('arr')}</a>`).join('')}</div>`)
};
function render(){
 document.documentElement.lang=kk?'kk':'ru';
 document.title=page==='admin'?L('Панель · Maison Beauty','Басқару · Maison Beauty'):page==='p'&&product(param)?product(param).name+' · Maison Beauty':'Maison Beauty by Arai · '+'Демо';
 app.innerHTML=page==='admin'?admin():header()+`<main>${pages[page]()}</main>`+footer();
}
function go(h){if(location.hash==='#'+h)route();else location.hash=h}
let prevHash='',prevY=0;
function route(){
 sheet.close();
 const hash=location.hash.slice(1)||'home';let [newPage,arg]=hash.split('/');
 try{param=decodeURIComponent(arg||'')}catch{param=''}
 if(newPage==='p'){if(page!=='p'){returnPage=prevHash||'home';prevY=scrollY}variant=shades[param]?-1:0;qty=1;if(product(param))track('seen')}
 if(newPage==='catalog'&&(param!==lastCat||!['p','catalog'].includes(page))){filter=defaults();filter.brand=brandList().includes(param)?param:'';lastCat=param}
 if(newPage==='quiz'||newPage==='gift'){occasion=newPage==='gift';quizStep=0;answers=[]}
 const shouldRestore=page==='p'&&hash===returnPage;
 page=Object.hasOwn(pages,newPage)?newPage:'home';prevHash=hash;render();window.scrollTo(0,shouldRestore?prevY:0)
}
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{
 if(!(e.key||'').startsWith('arai2.'))return;
 overrides=get('edits')||{};fav=get('fav')||[];cart=get('cart')||[];stats=get('stats')||stats;bundle=get('bundle');refresh();
 if(e.key==='arai2.stats'&&page!=='admin')return;
 if(sheet.open&&sheet.querySelector('form')){if(e.key==='arai2.edits'){sheet.close();render();toast(L('Товары изменены в другой вкладке','Тауар басқа бетте өзгертілді'))}return}
 if(!['INPUT','TEXTAREA'].includes(document.activeElement.tagName))render()
});
function changeSlide(index){slide=(index+3)%3;$('#stage').innerHTML=hero()}
function resetFilters(){filter=defaults();sheet.close();if(param)go('catalog');else render()}
function action(key,el){
 const [act,a,b]=key.split(':'),p=product(a);
 switch(act){
 case 'demo':openSheet('Maison Beauty · CIDZO',`<div class="stack"><p>${L('Демо интернет-магазина. Товары, цены и остатки приведены для примера. Настоящий заказ и оплата не оформляются.','Дүкеннің демо нұсқасы. Тауар, баға және қалдық үлгі ретінде берілген. Нақты тапсырыс пен төлем жасалмайды.')}</p><p>${demoNote()}</p>${cta('admin',L('Панель управления','Басқару панелі'))}${cta('quiz',L('Подобрать уход','Күтім таңдау'),'outline')}</div>`);break;
 case 'menu':menu();break;
 case 'close':sheet.close();break;
 case 'lang':kk=!kk;put('kk',kk);sheet.close();render();break;
 case 'search':search();break;
 case 'show':changeSlide(+a);break;
 case 'prev':changeSlide(slide-1);break;
 case 'next':changeSlide(slide+1);break;
 case 'heart':
  if(!p)return;
  fav=fav.includes(a)?fav.filter(x=>x!==a):[a,...fav];put('fav',fav);
  if(page==='fav')render();else{el.outerHTML=heart(p);updateBadges()}
  toast(fav.includes(a)?L('В избранном','Таңдаулыға қосылды'):L('Убрано из избранного','Таңдаулыдан алынды'));break;
 case 'filters':filters();break;
 case 'resetFilters':resetFilters();break;
 case 'clearBrand':filter.brand='';if(param){lastCat='';go('catalog')}else render();break;
 case 'cat':filter.cat=+a?String(a-1):'';$$('.chips [data-a^="cat:"]').forEach(x=>x.classList.toggle('selected',x===el));$('#found').innerHTML=catResults();break;
 case 'detail':go('p/'+a);break;
 case 'shade':variant=+a;render();break;
 case 'qty':qty=Math.max(1,Math.min(product(param).stock,qty+Number(a)));render();break;
 case 'return':go(returnPage);break;
 case 'add':add([{id:a}]);break;
 case 'buy':if(variant<0){toast(L('Выберите оттенок','Реңкті таңдаңыз'));$('.swatches button')?.focus();break}add([{id:param,v:variant,qty}]);break;
 case 'remove':cart.splice(+a,1);put('cart',cart);render();break;
 case 'units':{let c=cart[+a];if(+b>0&&count(c.id)>=product(c.id).stock){toast(L('Достигнут остаток товара','Барлық қолжетімді тауар таңдалды'));break}
 c.qty=Math.max(1,c.qty+Number(b));put('cart',cart);render();break}
 case 'delivery':delivery=a;render();break;
 case 'copy':{let box=$('#orderText'),success=()=>{el.textContent=L('Скопировано','Көшірілді')},fallback=()=>{let r=document.createRange();r.selectNodeContents(box);getSelection().removeAllRanges();getSelection().addRange(r);if(document.execCommand('copy'))success();else el.textContent=L('Скопируйте выделенный текст','Белгіленген мәтінді көшіріңіз')};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(box.textContent).then(success,fallback);else fallback();break}
 case 'pick':if(!occasion&&quizStep===3){let set=answers[3]||[];answers[3]=set.includes(+a)?set.filter(i=>i!==+a):[...set,+a];render();break}
  answers[quizStep]=+a;quizStep++;render();break;
 case 'qback':if(quizStep>0){quizStep--;render()}else go('home');break;
 case 'qnext':quizStep++;render();break;
 case 'limit':$('#limit').value=a;break;
 case 'swap':swap(+a);break;
 case 'change':bundle.items[+a]={id:b,v:0};put('bundle',bundle);sheet.close();render();break;
 case 'tone':bundle.items[+a].v=+b;put('bundle',bundle);render();break;
 case 'rebuild':bundle=recommend(bundle.gift,bundle.ans,bundle.limit);put('bundle',bundle);render();break;
 case 'setCart':add(bundle.items);break;
 case 'restart':go(bundle.gift?'gift':'quiz');break;
 case 'ask':showText([L('Здравствуйте! Хочу уточнить подборку Maison Beauty (демо).','Сәлеметсіз бе! Maison Beauty жинағы бойынша сұрағым бар (демо).'),setDesc()+' · '+fmt(bundle.limit),...bundle.items.map(({id,v})=>{let x=product(id);return x.brand+' '+x.name+(shades[id]?' · '+shades[id][v][1]:'')+' — '+fmt(price(x))}),L('Сумма','Сома')+' · '+fmt(setCost())].join('\n'));break;
 case 'edit':editor(a);break;
 case 'price':editor(a,true);break;
 case 'delProduct':openSheet(L('Убрать товар?','Тауарды алып тастау керек пе?'),`<div class="stack"><p>${esc(product(editId).name)}</p>${btn('confirmDel',L('Убрать с витрины','Дүкеннен алып тастау'))}${btn('close',L('Отмена','Бас тарту'),'outline')}</div>`);break;
 case 'confirmDel':saveEdit(editId,{hidden:true},true);break;
 case 'askReset':openSheet(L('Вернуть демо к началу?','Демоны қалпына келтіру керек пе?'),`<div class="stack"><p>${L('Изменения товаров, подборки, статистика, избранное и корзина в этом браузере будут очищены.','Осы браузерде тауар өзгерістері, жинақтар, статистика, таңдаулы тізім мен себет тазартылады.')}</p>${btn('reset',L('Восстановить демо','Қалпына келтіру'))}${btn('close',L('Отмена','Бас тарту'),'outline')}</div>`);break;
 case 'reset':overrides={};cart=[];fav=[];bundle=null;adminQ='';adminGroup='all';stats={seen:0,picked:0,checks:0};
 for(let k of ['edits','cart','fav','bundle','stats'])put(k,null);refresh();sheet.close();render();break;
 }}
document.addEventListener('click',e=>{
 let a=e.target.closest('a[href^="#"]');
 if(a&&!e.ctrlKey&&!e.metaKey){sheet.close();if(a.hash===location.hash){e.preventDefault();if(a.hash==='#catalog')filter=defaults();route()}return}
 let b=e.target.closest('button[data-a]');if(!b)return;e.preventDefault();action(b.dataset.a,b)
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 switch(f.id){
 case 'priceForm':case 'productForm':saveProduct(f);break;
 case 'checkout':checkout={...checkout,...Object.fromEntries(new FormData(f))};order();break;
 case 'budget':answers[quizStep]=+$('#limit').value;buildSet(+$('#limit').value);break;
 case 'filterForm':Object.assign(filter,{available:false},Object.fromEntries(new FormData(f)));sheet.close();render();break
 }
});
document.addEventListener('input',e=>{
 let t=e.target;
 if(t.id==='catSearch'){filter.q=t.value;$('#found').innerHTML=catResults()}
 if(t.id==='adminQ'){adminQ=t.value;$('#adminRows').innerHTML=adminRows()}
 if(t.id==='lookup'){seek=t.value;$('#hits').innerHTML=searchResults()}
 if(['price','discount'].includes(t.name))finalPrice();
 if(['city','comment'].includes(t.name))checkout[t.name]=t.value
});
document.addEventListener('change',e=>{
 let t=e.target;
 if(t.id==='sort'){filter.sort=t.value;$('#found').innerHTML=catResults()}
 if(t.id==='adminGroup'){adminGroup=t.value;$('#adminRows').innerHTML=adminRows()}
 if(t.id==='upload'){t.setCustomValidity('');usePhoto(t)}
});
let touch=null;
app.addEventListener('touchstart',e=>{touch=e.target.closest('#stage')?e.touches[0]:null},{passive:true});
app.addEventListener('touchend',e=>{if(!touch||!$('#stage'))return;let t=e.changedTouches[0],dx=t.clientX-touch.clientX;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(t.clientY-touch.clientY)*1.6)changeSlide(slide+(dx<0?1:-1));touch=null},{passive:true});
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(location.pathname.endsWith('/admin.html')&&!location.hash)location.hash='admin';
route()

