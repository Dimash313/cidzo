const brand='Credo Parfum',mark='<span class="brand">CREDO<small>PARFUM</small></span>';
const kinds=['Цветочные','Свежие','Древесные','Восточные','Фруктовые'];
const seed=[
['Dahlia Rouge',0,'Роза, Георгин, Мускус','Терпкие лепестки розы, тёплый цветочный аккорд и мягкое мускусное послевкусие.',950,39500,50,'Вечер'],
['Sole di Capri',1,'Бергамот, Нероли, Белый кедр','Как утренний свет на террасе. Цитрусовая цедра переходит в прозрачный цветочный аромат.',720,32900,50,'На каждый день'],
['Bois Ambré',2,'Кардамон, Сандал, Амбра','Пряное начало, сливочная древесина и тёплая смола для прохладных вечеров.',1100,78000,100,'Вечер'],
['Sel Marin',1,'Морская соль, Шалфей, Ветивер','Прохладный ветер с Каспия. Солоноватая свежесть и мягкий травянистый шлейф.',680,46000,100,'На каждый день'],
['Iris Brume',0,'Фиалка, Ирис, Кашмеран','Нежная пудра с прохладным ирисом и деликатным шлейфом чистой ткани.',850,34800,50,'На каждый день'],
['Vanille Solaire',3,'Груша, Орхидея, Ваниль','Солнечная груша и тёплая ваниль на тонкой цветочной основе.',820,35900,50,'Вечер'],
['Figue Verte',4,'Лист инжира, Инжир, Кедр','Зелень листьев, молочный сок спелого инжира и сухая древесная нота.',780,33500,50,'На каждый день'],
['Cerise Velours',4,'Вишня, Миндаль, Бобы тонка','Яркая кислинка вишни переходит в бархатистый миндаль и тёплую сладость.',990,43500,50,'Вечер'],
['Oud Minéral',2,'Шафран, Уд, Янтарь','Пряности, смолистое дерево и глубокий янтарный шлейф.',1250,56500,50,'Вечер']
].map(([name,k,notes,desc,unit,bottle,ml,mood],img)=>({id:img+1,name,k,notes,desc,unit,bottle,ml,mood,img,sizes:img===8?'':('3='+unit*3+', 5='+unit*5+', 10='+unit*9),custom:img!==4,bottles:img!==6}))


'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const page=$('#app'),modal=$('dialog'), notice=$('#notice'), key=document.body.dataset.shop, beauty=key==='credo', admin=document.body.hasAttribute('data-admin');
const safe=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const symbols={
 next:'M4 12h16m-7-7 7 7-7 7',prev:'M20 12H4m7 7-7-7 7-7',up:'M5 19 19 5M5 5h14v14', down:'M5 9l7 7 7-7',
 heart:'M12 20.6 3.6 12A5.5 5.5 0 0 1 12 4.9 5.5 5.5 0 0 1 20.4 12Z',
 menu:'M2 6h20M2 12h20M2 18h14',close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 cart:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 1 1 8 0v3',
 search:'M21 21l-6-6M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0Z',
 pin:'M12 22s8-7 8-13a8 8 0 1 0-16 0c0 6 8 13 8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 bag:'M6 4h12v17H4V4h2m2-2h8v4H8zM8 11h6m-6 5h4',
 check:'M4 12l5 5 11-11',copy:'M8 8h13v13H8zM16 5V3H3v13h2',
 gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13m0-13C3 8 4 1 8 3c2 1 4 5 4 5s2-4 4-5c4-2 5 5-4 5Z',
 ruler:'M2 16 16 2l6 6L8 22zM6 12l3 3m0-6 2 2m1-5 3 3',spark:'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9Zm8-2v6m-3-3h6',
 edit:'M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4',trash:'M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 box:'M2 7l10-5 10 5v10l-10 5-10-5zm0 0 10 5 10-5M12 12v10M7 4.5l10 5',
 send:'M21 3 3 10l7 4 4 7zM10 14 21 3',sliders:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zm4 10h4v6h-4z'
}
const icon=(n,w=21)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[n]}"/></svg>`
const ib=(a,t,i,b='')=>`<button type="button" class="ib ${b}" data-act="${a}" aria-label="${safe(t)}" title="${safe(t)}">${icon(i)}</button>`;
const money=n=>Number(n).toLocaleString('ru-RU')+' ₸'
function read(k,f){try{return JSON.parse(localStorage.getItem(key+':'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem(key+':'+k,JSON.stringify(v));return true}catch{toast('Нет места в памяти браузера. Изменения не сохранены');return false}}
let fav=read('saved',[]),data=read('catalog',seed),timer;
const byId=id=>data.find(p=>p.id==id), available=()=>data.filter(p=>!p.hidden);
function toast(t){(modal.open?modal:document.body).append(notice);clearTimeout(timer);notice.textContent=t;notice.classList.add('active');timer=setTimeout(()=>notice.classList.remove('active'),2600)}
function art(p,cls=''){
 const i=+p.img||0,cols=beauty?3:2
 return `<div class="art ${cls}" role="img" aria-label="${safe(p.name)}">${p.photo?`<img alt="" src="${safe(p.photo)}">`:`<div style="--x:${i%cols*100/(cols-1)}%;--y:${Math.floor(i/cols)*50}%"></div>`}</div>`
}
function heart(p){let ok=fav.includes(p.id);return ib('fav:'+p.id,ok?'Убрать из избранного':'В избранное','heart','like '+(ok?'liked':''))}
const counter=(a,n)=>`<span data-count="${a}" ${n?'':'hidden'}>${n}</span>`
function counts(){
 let next={saved:fav.filter(i=>!byId(i)?.hidden&&byId(i)).length,bag:admin?0:bagCount()};
 $$('[data-count]').forEach(e=>{let n=next[e.dataset.count];e.textContent=n;e.hidden=!n})
}
function dismiss(){document.body.append(notice);if(modal.open)modal.close();document.body.classList.remove('lock')}
function show(title,html,cls=''){
 document.body.append(notice);modal.className=cls;modal.innerHTML=`<div class="inside"><div class="dlghead"><h2>${title}</h2>${ib('close','Закрыть','close')}</div>${html}</div>`;modal.setAttribute('aria-label',modal.querySelector('h2').textContent);
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('lock');
 modal.querySelector('.dlghead button').focus({preventScroll:true})
}
modal.addEventListener('cancel',dismiss);modal.addEventListener('click',e=>{if(e.target===modal)dismiss()})
function go(to){dismiss();if(location.hash==='#'+to)render();else location.hash=to}
function crumb(txt){return `<a href="#home" class="back">${icon('prev',17)} На главную</a><h1>${txt}</h1>`}
const sharePreview=(msg,back)=>{show(beauty?'Ваш заказ':'Ваша заявка',`<div class="pad"><p class="sub">Демо · Ничего не отправлено. Можно скопировать текст или выбрать чат в WhatsApp.</p><pre id="result">${safe(msg)}</pre>
<button class="primary full" data-act="copy">${icon('copy')} Скопировать текст</button>
<a href="https://wa.me/?text=${encodeURIComponent(msg)}" rel="noopener noreferrer" target="_blank" class="secondary full">${icon('send')} Выбрать чат в WhatsApp</a>
<button class="plain full" data-act="${back}">${icon('prev',16)} Изменить</button></div>`)}
const faq=list=>list.map(([k,t])=>`<details><summary>${k}${icon('plus')}</summary><p>${t}</p></details>`).join('');
function empty(title,url,link){return `<div class="empty"><p>${title}</p><a class="primary" href="#${url}">${link} ${icon('next')}</a></div>`}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act],a[href^="#"]');if(!el)return;
 if(el.matches('a[href^="#"]')){e.preventDefault();go(el.getAttribute('href').slice(1));return}
 const [a,id,x]=el.dataset.act.split(':');
 if(a==='close')dismiss();
 else if(a==='copy'){
  let t=$('#result')
  try{await navigator.clipboard.writeText(t.textContent);toast('Текст скопирован')}catch{let r=document.createRange();r.selectNodeContents(t);let s=getSelection();s.removeAllRanges();s.addRange(r);toast(document.execCommand('copy')?'Текст скопирован':'Выделенный текст можно скопировать')}
 }else if(a==='fav'){
   let p=byId(id),add=!fav.includes(p.id);fav=add?[...fav,p.id]:fav.filter(f=>f!==p.id);save('saved',fav)
   $$('[data-act="fav:'+id+'"]').forEach(b=>b.outerHTML=heart(p));counts();
   if(location.hash==='#saved'&&!modal.open)render(false)
   toast(add?'Добавлено в избранное':'Убрано из избранного')
 }else if(a==='menu')show('Меню',`<nav class="mobilenav">${links}</nav>`)
 else action(a,id,x,el)
})
window.addEventListener('hashchange',()=>render())
window.addEventListener('storage',e=>{if(e.key===key+':catalog'&&!admin){data=read('catalog',seed);render(false)}})
function update(content,title,top){
 dismiss();page.innerHTML=content;document.title=title+' · '+brand+' — демо';counts()
 if(top){window.scrollTo(0,0);page.focus({preventScroll:true})}
}


const links='<a href="#catalog">Каталог</a><a href="#box">Собрать бокс</a><a href="#quiz">Подбор аромата</a><a href="#delivery">Доставка</a>'
const branches=[['18-й микрорайон, 2','82979273236'],['30-й микрорайон, 163','56296581638'],['29А микрорайон, 51','20059214722']]
const stock=()=>available().filter(p=>p.custom||p.sizes||p.bottles)
function fixed(p){return p.sizes.split(',').filter(t=>t.trim()).map(t=>t.split('=').map(Number)).sort((a,b)=>a[0]-b[0])}
const normal=p=>p.custom||!!p.sizes
const defaultStyle=p=>p.bottles&&!normal(p)?'b':p.sizes?'r':'m'
function choice(p,mode='',ml=5){
 if(!mode)mode=defaultStyle(p)
 const sizes=fixed(p);if(mode==='r'&&!sizes.some(s=>s[0]==ml))ml=sizes[0]?.[0]
 return {id:p.id,mode,ml:mode==='b'?p.ml:ml}
}
function cost(v){
 const p=byId(v.id);if(!p||p.hidden)return 0
 return (v.mode==='r'?fixed(p).find(s=>s[0]===v.ml)?.[1]:v.mode==='b'?p.bottles&&p.ml===v.ml&&p.bottle:p.custom&&v.ml>=1&&v.ml<=30&&(fixed(p).find(s=>s[0]===v.ml)?.[1]||v.ml*p.unit))||0
}
function minOffer(p,style='all'){
 let opts=style==='b'?[]:fixed(p)
 if(style!=='b'&&p.custom)opts.push([1,cost({id:p.id,mode:'m',ml:1})])
 if(style!=='r'&&p.bottles)opts.push([p.ml,p.bottle])
 return opts.sort((a,b)=>a[1]-b[1]||b[0]-a[0])[0]
}
const lowest=p=>minOffer(p)[1]
function amount(p,style='all'){
 let [ml,price]=minOffer(p,style)
 return money(price)+'<small class="unit"> / '+ml+' мл</small>'
}
const modeNames={r:'Распив',m:'Свой объём',b:'Флакон'}
const label=v=>modeNames[v.mode]+' · '+v.ml+' мл'
let bag=read('list',[]), kit=read('kit',[]), person={},answers=[],pick,qty=1;
trim()
let family=-1,form='all',sort='',term='',ceiling='',last='catalog'
function trim(){
 bag=bag.filter(i=>i.set?i.set.every(cost):cost(i))
 kit=kit.filter(cost)
}
const bagCount=()=>bag.reduce((n,v)=>n+v.qty,0)
const sum=set=>set.reduce((n,v)=>n+cost(v),0)
const lineCost=i=>i.set?sum(i.set):cost(i)
const total=()=>bag.reduce((n,i)=>n+i.qty*lineCost(i),0)
const groupName=i=>i.set?'Бокс · три аромата':byId(i.id).name
const itemInfo=i=>i.set?i.set.map(x=>byId(x.id).name+' · '+x.ml+' мл').join(', '):label(i)
function writeBag(){save('list',bag);counts()}
function add(v,n=1){
 let f=bag.find(i=>!i.set&&!v.set&&i.id===v.id&&i.mode===v.mode&&i.ml===v.ml)
 if(f)f.qty=Math.min(99,f.qty+n);else bag.push({...v,qty:n})
 writeBag();showCart()
}
if(!$('#bar').firstElementChild)$('#bar').innerHTML=`<div class="topbar row between"><span class="row">${icon('pin',14)} Актау</span><span>Доставка по Казахстану</span><span>Демо <span class="desktop">· тестовые цены</span></span></div>`
if(!$('header').firstElementChild)$('header').innerHTML=`<div class="row mobile">${ib('menu','Меню','menu')}${ib('search','Поиск по каталогу','search')}</div><a href="#home" title="На главную">${mark}</a><nav>${links}</nav><div class="row">${ib('search','Поиск по каталогу','search','desktop')}<a href="#saved" class="ib" aria-label="Избранное">${icon('heart')}${counter('saved',0)}</a><button class="ib" data-act="bag" aria-label="Корзина">${icon('cart')}${counter('bag',0)}</button></div>`
if(!$('footer').firstElementChild)$('footer').innerHTML=`<div class="row between"><a href="#home">${mark}</a><nav>${links}</nav><a class="plain" href="#stores">Магазины ${icon('up',16)}</a></div><div class="footnote">Демонстрационная витрина CIDZO. Ароматы, иллюстрации, наличие и цены приведены для примера. Оплата не принимается.</div>`
const home=()=>`<section class="hero">
<div class="heroart"><img src="assets/main.webp" srcset="assets/phone.webp 990w, assets/main.webp 1672w" sizes="(max-width:650px) 110vw, 100vw" width="1672" height="941" alt="Флакон Credo с бордовым георгином" fetchpriority="high"></div>
<div class="heroInfo"><div class="kicker">Нишевая и люксовая парфюмерия</div><h1>Ваш аромат,<br><em>ваша история</em></h1><p>Выберите целый флакон или попробуйте<br class="desktop"> несколько ароматов на распив.</p>
<div class="row"><a href="#catalog" class="primary">В каталог ${icon('next',20)}</a><a href="#quiz" class="plain">${icon('spark',18)} Подобрать аромат</a></div></div></section>
<section class="section sell"><div class="row between"><h2>Коллекция</h2><a class="plain" href="#catalog">Все ароматы ${icon('next',18)}</a></div>
<div class="products">${cards(stock().slice(0,4))}</div></section>
<section class="gift"><img loading="lazy" fetchpriority="low" width="1254" height="1254" src="assets/box.webp" alt="Набор из трёх пробников в подарочной коробке"><div><div class="kicker">Комбо-бокс</div><h2>Три аромата <em>в одном наборе</em></h2><p>Для первого знакомства или в подарок. Выберите три аромата и объём каждого.</p><a href="#box" class="primary">Собрать бокс ${icon('gift')}</a></div></section>
<section class="section duo topics"><div><div class="kicker">Помощь с выбором</div><h2>Об ароматах</h2></div><div>${faq([['Что такое распив?','Парфюм из большого флакона отливают в небольшой атомайзер. Так можно познакомиться с ароматом или взять его с собой в поездку.'],['Как выбрать объём?','Для первого знакомства можно начать с 2–3 мл. В карточке есть готовые объёмы и возможность выбрать свой, если она доступна для аромата.'],['Как оформить заказ?','Соберите корзину, выберите получение и проверьте текст. В демоверсии вы сами выбираете чат WhatsApp. Магазин не получает ничего автоматически.']])}</div></section>`
function cards(items,box=false){
 if(!items.length)return '<p class="nores">Ничего не нашлось. Попробуйте изменить условия поиска.</p>'
 return items.map(p=>`<article class="card"><a href="#scent/${p.id}">${art(p)}<div class="cardNotes">${safe(p.notes.split(',').slice(0,2).join(' · '))}</div><h3>${safe(p.name)}</h3></a>
 ${heart(p)}<div class="row between price"><b>${amount(p,box?'r':'all')}</b>${box?`<button class="ib" data-act="kitpick:${p.id}" aria-label="Добавить ${safe(p.name)} в бокс">${icon('plus')}</button>`:ib('quick:'+p.id,'Выбрать объём '+p.name,'plus')}</div></article>`).join('')
}
function matchPrice(p){return minOffer(p,form)[1]}
function matching(){
 let res=stock().filter(p=>(family===-1||p.k===family)&&(form==='all'||(form==='r'?normal(p):p.bottles))&&(!ceiling||matchPrice(p)<=+ceiling)&&term.toLowerCase().trim().split(/\s+/).every(t=>[p.name,kinds[p.k],p.notes,p.desc].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(t.normalize('NFD').replace(/[\u0300-\u036f]/g,''))))
 if(sort)res.sort((a,b)=>(sort==='low'?1:-1)*(matchPrice(a)-matchPrice(b)))
 return res
}
function listview(){
 let res=matching();$('#catalog-grid').innerHTML=cards(res)
 if(form!=='all')$$('#catalog-grid article').forEach((a,i)=>a.querySelector('b').innerHTML=amount(res[i],form))
 $('#found').textContent=res.length
}
const reset=()=>{family=-1;term='';sort='';form='all';ceiling=''}
function catalog(top){
 update(`<section class="section">${crumb('Каталог ароматов')}<div class="tools"><label class="finder">${icon('search')}<input id="query" type="search" placeholder="Название или нота" aria-label="Поиск" value="${safe(term)}"></label><select id="format" aria-label="Формат"><option value="all">Все форматы</option><option value="r">На распив</option><option value="b">Целый флакон</option></select>
 <input type="number" min="0" inputmode="numeric" id="ceiling" placeholder="Цена до, ₸" aria-label="Цена до" value="${safe(ceiling)}">
 <select id="sort" aria-label="Сортировка"><option value="">По умолчанию</option><option value="low">Сначала дешевле</option><option value="high">Сначала дороже</option></select></div>
 <div class="filter">${['Все',...kinds].map((name,i)=>`<button class="chip ${family===i-1?'on':''}" data-act="kind:${i-1}">${name}</button>`).join('')}</div><div class="row between sub"><span>Найдено · <b id="found"></b></span><button class="plain" data-act="reset">Сбросить</button></div><div id="catalog-grid" class="products"></div></section>`,'Каталог',top)
 $('#sort').value=sort;$('#format').value=form
 $('#query').oninput=e=>{term=e.target.value;listview()};$('#sort').onchange=e=>{sort=e.target.value;listview()};$('#format').onchange=e=>{form=e.target.value;listview()};$('#ceiling').oninput=e=>{ceiling=e.target.value;listview()};listview()
}
let boxMode=false
function variants(p,inside,style){
 boxMode=inside;let mode=style||((last==='catalog'&&form==='b'&&p.bottles&&!inside)?'b':defaultStyle(p));pick=choice(p,mode,pick?.id===p.id&&pick.mode===mode?pick.ml:5)
 const s=fixed(p)
 $('#formats').innerHTML=`<div class="set">${Object.entries(modeNames).filter(([a])=>a==='r'?s.length:a==='b'?p.bottles&&!inside:p.custom).map(([a,t])=>`<button data-act="mode:${a}" class="${a===mode?'on':''}">${t}</button>`).join('')}</div>
 <div class="sizebar">${mode==='m'?`<label>От 1 до 30 мл · ${money(p.unit)} за мл. Для готовых объёмов действует их цена.<input type="number" id="custom" aria-label="Свой объём в мл" min="1" max="30" step="1" inputmode="numeric" value="${pick.ml}"></label>`:mode==='b'?`<span class="chip on">${p.ml} мл</span>`:s.map(([size])=>`<button data-act="vol:${size}" class="chip ${pick.ml===size?'on':''}">${size} мл</button>`).join('')} </div>
 <div class="row between"><strong id="cost"></strong>${inside?'':stepper(-1,qty)}</div><button class="primary full" id="add" data-act="add">${inside?'Добавить в бокс':'В корзину'} ${icon(inside?'gift':'cart',19)}</button>
 <small>Демонстрационная цена</small>`
 if($('#custom'))$('#custom').oninput=e=>{pick.ml=Number(e.target.value);adjust()}
 adjust()
}
function adjust(){
 const n=cost(pick)*qty,ok=Number.isInteger(pick.ml)&&n>0
 $('#cost').textContent=ok?money(n):'Выберите целое число от 1 до 30';$('#add').disabled=!ok
}
function quick(id,inside=false){
 let p=byId(id);qty=1;pick=null
 show(inside?'В подарочный бокс':'Выберите объём',`<div class="pad"><div class="cartrow compact">${art(p)}<div><h3>${safe(p.name)}</h3><small>${safe(p.notes)}</small></div></div><div id="formats"></div></div>`)
 variants(p,inside)
}
function detail(p,top){
 update(`<section class="section scent"><a href="#${last}" class="back">${icon('prev',16)} ${({box:'К набору',saved:'В избранное',catalog:'В каталог',quiz:'К подбору'})[last]}</a><div class="duo">
 <div class="still">${art(p)}${heart(p)}</div><div class="copy"><div class="kicker">${kinds[p.k]} · ${safe(p.mood)}</div><h1>${safe(p.name)}</h1><p>${safe(p.desc)}</p>
 <div class="pyramid">${p.notes.split(',').map((s,i)=>`<div><small>${['Верхняя нота','Сердце','База'][i]}</small><b>${safe(s.trim())}</b></div>`).join('')}</div>
 <div id="formats"></div></div></div></section><section class="section"><h2>Также в коллекции</h2><div class="products">${cards(stock().filter(x=>x!==p).sort((a,b)=>(b.k===p.k)-(a.k===p.k)).slice(0,4))}</div></section>`,p.name,top)
 qty=1;pick=null;variants(p,last==='box'&&kit.length<3&&normal(p))
}
function stepper(idx,n){return `<div class="row step">${ib('inc:'+idx+':-1','Уменьшить','minus')}<span>${n}</span>${ib('inc:'+idx+':1','Увеличить','plus')}</div>`}
function box(top){
 update(`<section class="section"><a href="#home" class="back">${icon('prev',16)} На главную</a><div class="boxhero"><img src="assets/box.webp" alt="Комбо-бокс"><div><div class="kicker">Комбо-бокс</div><h1>Ваша тройка</h1><p>Выберите три разных аромата внизу. Для каждого можно задать свой объём.</p><div class="slots">
 ${[0,1,2].map((_,i)=>kit[i]?`<div class="row mini">${art(byId(kit[i].id))}<div class="grow">${safe(byId(kit[i].id).name)} · ${kit[i].ml} мл</div><b>${money(cost(kit[i]))}</b>${ib('out:'+i,'Убрать из бокса','close')}</div>`:`<button class="row mini" data-act="picklist">${icon('plus',17)} Аромат № ${i+1}</button>`).join('')}</div>
 <div class="row between"><b>${money(sum(kit))}</b>${kit.length===3?'<button data-act="addkit" class="primary">Бокс в корзину</button>':'<button class="plain" data-act="trio">Готовая тройка · 3 × 5 мл</button>'}</div></div></div>
 <div id="picklist" class="spaced"><h2>${kit.length<3?'Выбрать аромат':'Набор собран'}</h2><div class="products">${kit.length===3?'':cards(stock().filter(p=>normal(p)&&!kit.some(i=>i.id===p.id)),true)}</div></div></section>`,'Собрать бокс',top)
}
function quiz(top){
 const q=[['Что вам ближе?',['Свежесть и цитрусы','Цветы и пудра','Дерево и пряности','Сладкие фрукты']],['Когда хотите носить аромат?',['На каждый день','Вечером','В любое время']],['Сколько готовы потратить?',['До 5 000 ₸','До 15 000 ₸','До 40 000 ₸','Без ограничений']]]
 let i=answers.length,h=''
 if(i<3)h=`<div class="duo quiz"><div>${art(seed[[1,4,5][i]])}</div><div><div class="kicker">Подбор аромата · ${i+1} / 3</div><h1>${q[i][0]}</h1><div class="stack">${q[i][1].map((t,j)=>`<button class="secondary between" data-act="answer:${j}">${t}${icon('next',17)}</button>`).join('')}</div>${i?'<button class="plain spaced" data-act="undo">На шаг назад</button>':''}</div></div>`
 else{
 let max=[5000,15000,40000,Infinity][answers[2]],families=[[1],[0],[2,3],[4,3]][answers[0]],mood=['На каждый день','Вечер',''][answers[1]]
 const score=p=>Number(families.includes(p.k))*5+Number(p.mood===mood)*2
 let matches=stock().filter(p=>lowest(p)<=max).sort((a,b)=>score(b)-score(a)).slice(0,3)
 h=`<h1>Ваши ароматы</h1><p class="sub spaced">${answers.map((v,j)=>q[j][1][v]).join(' · ')}. На карточках указаны объёмы и самые доступные цены.</p><div class="products">${cards(matches)}</div><button class="secondary spaced" data-act="redo">Подобрать заново</button>`
 }
 update('<section class="section">'+h+'</section>','Подбор аромата',top)
}

function showCart(){
 let old=modal.scrollTop
 show('Корзина',`<div class="pad">${bag.length?`${bag.map((v,i)=>`<div class="cartrow">${v.set?'<img src="assets/box.webp" width="70" alt="Бокс">':art(byId(v.id))}<div class="grow"><b>${safe(groupName(v))}</b><p class="sub">${safe(itemInfo(v))}</p><div class="row between">${stepper(i,v.qty)}<b>${money(lineCost(v)*v.qty)}</b></div></div>${ib('remove:'+i,'Удалить из корзины','trash')}</div>`).join('')}
 <div class="itemline spaced"><b>Итого</b><strong>${money(total())}</strong></div><button data-act="checkout" class="primary full">Оформить заказ ${icon('next')}</button><a class="plain full" href="#catalog">Продолжить покупки</a>`:empty('Ваша корзина пока пуста.','catalog','Смотреть каталог')}</div>`)
 if(old>0)modal.scrollTop=old
}
function checkout(){
 show('Оформление заказа',`<form id="checkout" class="pad stack"><label>Ваше имя<input name="who" autocomplete="given-name" placeholder="Как к вам обращаться?" maxlength="65" value="${safe(person.who)}"></label>
 <div class="duo"><label class="check"><input type="radio" name="delivery" value="city" ${person.delivery==='take'?'':'checked'}>Доставка</label><label class="check"><input type="radio" name="delivery" value="take" ${person.delivery==='take'?'checked':''}>Самовывоз</label></div>
 <label id="to">Город доставки<input name="city" required maxlength="65" pattern=".*\\S.*" value="${safe(person.city)}" placeholder="Например, Астана"></label>
 <label id="from">Магазин в Актау<select name="branch">${branches.map(([b],i)=>`<option value="${i}" ${person.branch==i?'selected':''}>${b}</option>`).join('')}</select></label><label>Комментарий<textarea name="comment" maxlength="320" placeholder="Например, упаковать в подарок">${safe(person.comment)}</textarea></label>
 <div class="stack inset">${bag.map(t=>`<div class="itemline"><span>${safe(groupName(t))} × ${t.qty}</span><b>${money(lineCost(t)*t.qty)}</b></div>`).join('')}<div class="rail"></div><div class="itemline"><b>За товары</b><b>${money(total())}</b></div><small id="fee">Стоимость доставки согласуется отдельно.</small></div>
 <button class="primary full">Проверить заказ ${icon('next',18)}</button>
 <button type="button" data-act="bag" class="plain">Вернуться в корзину</button></form>`)
 let f=$('#checkout')
 function sync(){
 const take=f.delivery.value==='take';$('#to').hidden=f.city.disabled=take;$('#fee').hidden=take;$('#from').hidden=!take
 person={who:f.who.value,delivery:f.delivery.value,city:f.city.value,branch:f.branch.value,comment:f.comment.value}
 }
 sync();f.oninput=sync
 f.onsubmit=e=>{
 e.preventDefault();sync();let msg=['Здравствуйте, Credo Parfum! Хочу оформить заказ.',person.who.trim(),'',
 ...bag.map((v,i)=>(i+1)+'. '+groupName(v)+' ('+itemInfo(v)+') × '+v.qty+' — '+money(lineCost(v)*v.qty)),'',
 'За товары — '+money(total()),person.delivery==='take'?'Самовывоз · Актау, '+branches[person.branch][0]:'Доставка в г. '+person.city.trim()+'. Уточните стоимость доставки.',person.comment.trim(),'Тестовый заказ · CIDZO'].join('\n')
 sharePreview(msg,'checkout')
 }
}
function delivery(top,stores){
 update(`<section class="section">${crumb(stores?'Магазины в Актау':'Доставка и самовывоз')}<div class="duo delivery">${stores?'':`<div><h3>Доставка по Казахстану</h3><p>Выберите «Доставка» и укажите город в корзине. Срок, способ и стоимость отправки согласуйте с магазином в WhatsApp.</p></div>`}<div><h3>Самовывоз в Актау</h3><p>Выберите удобный магазин при оформлении заказа. Перед поездкой уточните наличие и часы работы.</p>${branches.map(([a,id])=>`<a class="row" target="_blank" rel="noopener" href="https://yandex.kz/maps/org/credo_parfum/${id}/">${icon('pin',18)} <span class="grow">${a}</span>${icon('up',18)}</a>`).join('')}</div></div><a class="primary spaced" style="width:fit-content" href="#catalog">Перейти в каталог ${icon('next')}</a></section>`,'Получение заказа',top)
}
function render(top=true){
 trim()
 let [route,id]=location.hash.slice(1).split('/')
 if(['box','catalog','saved','quiz'].includes(route))last=route;
 switch(route){
 case 'catalog':catalog(top);break
 case 'quiz':quiz(top);break
 case 'box':box(top);break
 case 'saved':update(`<section class="section">${crumb('Избранное')}${stock().some(p=>fav.includes(p.id))?`<div class="products">${cards(stock().filter(p=>fav.includes(p.id)))}</div>`:empty('Сохраните понравившиеся ароматы, нажав на сердце.','catalog','Выбрать ароматы')}</section>`,'Избранное',top);break
 case 'scent':if(stock().some(p=>p.id==id))detail(byId(id),top);else catalog(top);break
 case 'delivery':case 'stores':delivery(top,route==='stores');break
 default: last='catalog';reset();update(home(),'Ваш аромат, ваша история',top)
 }
}
function action(a,id,val,el){
 switch(a){
 case 'search': reset();go('catalog');requestAnimationFrame(()=>{if($('#query'))$('#query').focus()});break
 case 'kind':family=+id;$$('.filter button').forEach(b=>b.classList.toggle('on',b===el));listview();break
 case 'reset':reset();catalog(false);break
 case 'quick':case 'kitpick':quick(id,a==='kitpick');break
 case 'mode':variants(byId(pick.id),boxMode,id);break
 case 'vol':pick.ml=+id;$$('.sizebar button').forEach(b=>b.classList.toggle('on',b===el));adjust();break
 case 'add':
 if(!cost(pick))return
 if(boxMode){if(kit.some(v=>v.id===pick.id)){toast('Этот аромат уже в боксе');return}
 if(kit.length<3)kit.push({...pick});save('kit',kit);go('box');window.scrollTo(0,0)}
 else add(pick,qty);break
 case 'trio':{
 let list=stock().filter(p=>p.custom||fixed(p).some(([ml])=>ml===5)).slice(0,3)
 if(list.length<3){toast('Недостаточно ароматов по 5 мл');return}
 kit=list.map(p=>choice(p,fixed(p).some(([ml])=>ml===5)?'r':'m',5));save('kit',kit);box(false);break}
 case 'out':kit.splice(+id,1);save('kit',kit);box(false);break
 case 'addkit':if(kit.length===3){let old=kit;kit=[];save('kit',kit);box(false);add({set:old})}break
 case 'picklist':$('#picklist').scrollIntoView();break
 case 'inc':{
 const change=x=>Math.min(99,Math.max(1,x+Number(val)))
 if(+id===-1){qty=change(qty);el.parentNode.querySelector('span').textContent=qty;adjust()}
 else{bag[id].qty=change(bag[id].qty);writeBag();showCart()}break}
 case 'remove':bag.splice(+id,1);writeBag();showCart();break
 case 'bag':showCart();break
 case 'checkout':checkout();break
 case 'answer':answers.push(+id);quiz(true);break
 case 'undo':answers.pop();quiz(true);break
 case 'redo':answers=[];quiz(true);break
 }
}
if(location.hash || data!==seed || fav.length)render();else counts()