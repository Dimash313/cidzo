




const $=s=>document.querySelector(s),root=$('#root'),m=$('#modal'),key='rdn-light1',money=n=>n.toLocaleString('ru-RU')+' ₸',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const read=()=>JSON.parse(localStorage.getItem(key)||'null')||{cart:[],orders:[],ed:{},stock:[40,25,14,10,40,20],wait:20}
let db=read(),cat=0,slide=0,mode=0,kz=localStorage.rdnLightLang==='kk',search='',last,checkoutData={},tab=0,filter='',timer
const page=document.body.dataset.page
const targets={'start()':'index','go()':'menu','group()':'group','contacts()':'contacts','historyList()':'orders','cart()':'cart'}
function navLink(t,fn,cl=''){
 const target=targets[fn]
 return `<a class="${cl}" href="${target==='index'?'./':target+'.html'}" ${page===target?'aria-current="page"':''}>${t}</a>`
}
function remember(){sessionStorage.setItem('rdn-light-form',JSON.stringify({mode,checkoutData,people,limit}))}
function restore(){
 const saved=JSON.parse(sessionStorage.getItem('rdn-light-form')||'null')
 if(saved)({mode,checkoutData,people,limit}=saved)
}
addEventListener('pagehide',remember)
addEventListener('pageshow',e=>{if(e.persisted){db=read();restore();kz=localStorage.rdnLightLang==='kk';if($('#admin'))staff();else if(last!=='#tv')home()}})

const T=(r,k)=>kz?k:r, item=i=>({...dishes[i],...db.ed[i]}),name=i=>esc(kz?item(i).k:item(i).n),pic=i=>item(i).img, price=i=>{let a=item(i);return a.sale&&Date.parse(a.until)>Date.now()?a.sale:a.p}, available=i=>!item(i).off
const ids=()=>[...catalog.map(d=>d.id),...Object.keys(db.ed).map(Number).filter(i=>!dishes[i]&&db.ed[i].n)]
const extras=()=>ids().filter(j=>item(j).cat===5&&available(j))
const estimate=rows=>rows.some(r=>r.i===24)?T('Предварительно · по весу','Шамамен · салмақ бойынша'):T('Итого','Барлығы')

function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{db=read();toast('Нет места для сохранения. Выберите меньшее фото.');return false}}
function toast(t){let a=$('#toast');(m.open?m:document.body).append(a);a.textContent=t;clearTimeout(timer);timer=setTimeout(()=>a.textContent='',2500)}
const icons={home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',phone:'M5 3H9L11 8L8 11Q10 15 14 16L17 13L22 16L21 20Q20 23 14 20Q5 16 3 7Q2 3 5 3Z',edit:'M4 16L16 4L20 8L8 20H4Z M13 7L17 11',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13 M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',bag:'M4 7h16l1 14H3L4 7 M8 10V6a4 4 0 0 1 8 0v4',plus:'M12 5v14M5 12h14',x:'M5 5l14 14M5 19L19 5',right:'M4 12h16M13 5l7 7-7 7',left:'M20 12H4M11 5l-7 7 7 7',search:'M17 17l5 5M19 11a8 8 0 1 0-16 0 8 8 0 0 0 16 0',team:'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a8 5 0 0 1 16 0v2M18 4q6 4 0 7M20 15q3 1 2 6',tune:'M3 7h7m4 0h7M3 17h11m4 0h3M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',fire:'M13 2C14 9 3 10 5 17c1 6 13 7 14-1 1-4-1-7-2-8l-2 4c1-5-1-8-2-10Z',heart:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z'}
const ic=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${icons[k]}"/></svg>`
const b=(t,fn,cl='btn')=>targets[fn]&&!(page==='cart'&&fn==='cart()'&&m.open)?navLink(t,fn,cl):`<button type="button" class="${cl}" onclick="${fn}">${t}</button>`,icon=(k,fn,label,cl='')=>`<button class="icon ${cl}" type="button" aria-label="${label}" onclick="${fn}">${ic(k)}</button>`
const chips=(ls,s,fn,small=true)=>`<div class="tabs ${small?'sm':''}">${ls.map((l,i)=>b(l,fn+'('+i+')',i===s?'on':'')).join('')}</div>`
function pop(s,keep=false){delete m.dataset.track;let top=keep?m.scrollTop:0;document.body.append($('#toast'));m.innerHTML=icon('x','closeM()',T('Закрыть','Жабу'),'close')+s;if(!m.open){if(!history.state?.dialog)history.pushState({dialog:true},'',location.href);m.showModal()};m.scrollTop=top}
function closeM(){m.close();if(history.state?.dialog)history.replaceState(null,'',location.href)}
m.oncancel=e=>{e.preventDefault();closeM()}
window.addEventListener('popstate',()=>{if(m.open)m.close()})
m.onclick=e=>{let r=m.getBoundingClientRect();if(e.target===m&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeM()}
const title=t=>`<h2>${t}</h2>`,sheet=(t,s,keep=false)=>pop(`<div class="inside stack">${title(t)}${s}</div>`,keep)
const sum=(a,fn)=>a.reduce((s,v)=>s+fn(v),0),unit=r=>price(r.i)+sum(r.extra||[],price),total=(a=db.cart)=>sum(a,r=>unit(r)*r.q),count=()=>sum(db.cart,r=>r.q)
const logo=()=>`<a class="logo" href="./"><img src="a/symbol.png" alt="">Донер<br>на втором</a>`
const menuName=()=>T('Меню','Мәзір'),bagName=()=>T('Корзина','Себет')
function badges(){refreshQuick();document.querySelectorAll('.badge').forEach(x=>x.textContent=count()?(x.closest('nav')?'':' · ')+count():'');if($('#float')){$('#float').innerHTML=ic('bag')+' '+bagName()+' · '+money(total());$('#float').hidden=!count();$('#float').classList.toggle('hide',!count())}}
const suggestions=[
 [[0,1],[37,1]],
 [[4,1],[1,1],[44,1]],
 [[0,2],[11,1],[1,1],[28,1],[44,2]]
]
function bundleRows(j){return suggestions[j].map(([i,q])=>({...standardDish(i),q}))}
function buyBundle(j){
 if(db.paused)return toast(T('Приём приостановлен','Қабылдау тоқтатылды'))
 add(bundleRows(j))
}
function landing(){
 const bundles=suggestions.map((set,j)=>{
  if(!set.every(([i])=>available(i)))return ''
  const label=T(['На одного','На двоих','На четверых'],['Бір адамға','Екі адамға','Төрт адамға'])[j]
  return `<article class="meal"><div class="mealArt">${set.slice(0,3).map(([i])=>imageOf(i)).join('')}</div>
  <h3>${label}</h3><p>${set.map(([i,q])=>(q>1?q+' × ':'')+name(i)).join(' · ')}</p>
  <div class="row"><strong>${money(total(bundleRows(j)))}</strong>${b(ic('plus')+T('В корзину','Себетке'),'buyBundle('+j+')','btn gold')}</div></article>`
 }).join('')
 return `<section class="promo"></section>
 <div class="row homeTitle">${title(bundles?T('Идеи для заказа','Тапсырыс идеялары'):T('Наш выбор','Біздің таңдау'))}<a href="menu.html">${T('Всё меню','Барлық мәзір')} ${ic('right')}</a></div>
 <em id="desk"></em>
 ${bundles?`<div class="mealRail">${bundles}</div><a href="group.html" class="planLink">${ic('team')} ${T('Подобрать набор по бюджету','Бюджетке сай жинақ таңдау')} ${ic('right')}</a>`:''}
 <p class="introNote">${T('Демо · Иллюстрации созданы с помощью ИИ. Подача может отличаться.','Демо · Суреттерді жасанды интеллект жасаған. Тағамның түрі өзгеше болуы мүмкін.')}</p>
 ${bundles?title(T('Наш выбор','Біздің таңдау')):''}
 <div id="items" class="grid"></div>
 <a class="btn gold allLink" href="menu.html">${T('Открыть всё меню','Толық мәзірді ашу')} ${ic('right')}</a>`
}

function home(){document.documentElement.lang=kz?'kk':'ru';
let content=''
if(page==='index'){
 content=landing()
}else if(page==='menu'){
 content=`<section id="menu"><div class="row menu">${title(menuName())}<div class="flex">${b(ic('team')+T('На компанию','Достарға'),'group()','btn desktop')+icon('heart','category(7)','Избранное')}</div></div><div class="lookup">${ic("search")}<input id="search" aria-label="${T('Найти блюдо','Тағам іздеу')}" type="search" placeholder="${T('Найти блюдо','Тағам іздеу')}" oninput="search=this.value;cards()"></div><div class="row news"><select class="sort" aria-label="${T('Сортировка','Сұрыптау')}" onchange="sorting=this.value;cards()"><option value="">${T('Сортировка','Әдепкі')}</option><option value="up">${T('Дешевле','Алдымен арзан')}</option><option value="down">${T('Дороже','Алдымен қымбат')}</option></select><em id="desk"></em></div><p class="photo-note">${T('Часть изображений создана с помощью ИИ. Внешний вид и подача блюд могут отличаться.','Кейбір суреттер жасанды интеллект арқылы жасалған. Тағамның көрінісі мен ұсынылуы өзгеше болуы мүмкін.')}</p><div id="cats"></div><div id="items" class="grid"></div></section>`
}else{

 content=`<main id="view"></main>`
}

root.innerHTML=`<div class="wrap"><header>${logo()}<div class="links">${navLink(T('Главная','Басты'),'start()')}${b(menuName(),'go()','')+b(T('На компанию','Достарға'),'group()','')+b(T('Мои заказы','Тапсырыстарым'),'historyList()','')+b(T('Контакты','Байланыс'),'contacts()','')}</div>
${b(ic('pin')+T('Рудный','Рудный')+', '+T('Корчагина, 150','Корчагин, 150'),'contacts()','address flex')}
<div class="flex">${icon('heart','favorites()',T('Избранное','Таңдаулылар'))}${b(kz?'RU':'ҚАЗ','toggleLang()','btn')+b(ic('bag')+bagName()+'<span class="badge"></span>','cart()','btn gold')}</div></header>
${content}

<footer class="stack"><div class="footlinks">${navLink(ic('home')+T('Главная','Басты'),'start()')}${navLink(menuName(),'go()')}${navLink(T('На компанию','Достарға'),'group()')}${navLink(T('Мои заказы','Тапсырыстарым'),'historyList()')}</div><div class="row">${logo()}${b(T('Как нас найти','Мекенжай'),'contacts()')}<a class="btn" href="admin.html">${T('Панель сотрудников','Қызметкерлерге')} ${ic('right')}</a></div><small>${T('Демо CIDZO • Иллюстрации условные. Часть изображений создана с помощью ИИ. Заказы тестовые, без оплаты и отправки в заведение.','CIDZO демосы • Суреттер үлгі ретінде берілген. Кейбір суреттер жасанды интеллект арқылы жасалған. Тапсырыс жіберілмейді, төлем алынбайды.')}</small></footer></div>
<nav aria-label="${T('Навигация','Навигация')}">${[['home',T('Главная','Басты'),'start()'],['menu',menuName(),'go()'],['team',T('Вместе','Достар'),'group()'],['clock',T('Заказы','Тапсырыс'),'historyList()'],['bag',bagName()+'<span class="badge"></span>','cart()']].map(([i,t,f])=>b(ic(i)+t,f,'')).join('')}</nav>${page==='cart'?'':navLink('','cart()','btn gold float').replace('<a ','<a id="float" ')}`
if(page==='index'){banner(slide);cards()}
else if(page==='menu'){$('.sort').value=sorting;category(cat)}
else ({contacts,group,orders:historyList,cart})[page]()
badges();deskLabel()
}
function toggleLang(){kz=!kz;localStorage.rdnLightLang=kz?'kk':'ru';home()}
let sorting=''
function favorites(){if(!$('#cats')){location.href='menu.html#favorites';return}category(7);$('#menu').scrollIntoView()}
function heart(e,i){e.stopPropagation();flip(db.likes??=[],i);save();cards()}
function banner(n){slide=(n+3)%3
const [tag,t,desc,img,action,fn,i]=[
 [T('Классика','Классика'),T('Донер с курицей','Тауық донері'),T('Курица, овощи и соус в подрумяненном лаваше','Қызарған лаваштағы тауық еті, көкөністер мен тұздық'),'hero',T('Собрать донер','Донер жинау'),'build()',0],
 [T('Вместе','Бірге'),T('На компанию','Достарға'),T('Соберите набор по числу гостей и бюджету','Адам саны мен бюджетке сай таңдаңыз'),'share-meal',T('Подобрать сет','Сет таңдау'),'group()',null],
 [T('Сет','Сет'),'«Дуэт»',T('Куриные ножки и сырные палочки','Тауық сирақтары мен ірімшік таяқшалары'),'duo-meal',T('Выбрать сет','Сет таңдау'),'specials()',28]][slide]
$('.promo').innerHTML=`<picture><source media="(max-width:740px)" srcset="a/${slide?img:'mini'}.webp"><img class="foodHero" src="a/${img}.webp" fetchpriority="high" alt=""></picture>
<div class="caption"><span class="sticker">★ ${tag}</span><h1>${t}</h1><p>${desc}</p>${b(action+ic('right'),fn,'btn ink')}</div>
${i===null?'':`<strong class="burst">${available(i)?money(price(i)):T('Стоп','Жоқ')}</strong>`}
<div class="dots">${[0,1,2].map(j=>`<button aria-label="Слайд ${j+1}" class="${j===slide?'active':''}" onclick="banner(${j})"></button>`).join('')}</div>
<div class="arrows">${icon('left','banner(slide-1)','Назад')+icon('right','banner(slide+1)','Вперёд')}</div>`
let x,y;const promo=$('.promo');promo.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};promo.ontouchend=e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY))banner(slide+Math.sign(dx))}
}
function specials(){build(28)}
const norm=v=>v.toLowerCase().replace(/[\s–-]/g,'').replace(/шаурма|шаверма|денер/g,'донер').replace(/кола/g,'cola').replace(/ё/g,'е')
function found(i,q){let x=item(i);return norm([x.n,x.k,...x.desc||[]].join(' ')).includes(norm(q))}
function photoNote(i){
 const ai=pic(i)&&!pic(i).startsWith('data:')&&!pic(i).startsWith('a/w')
 return '<p class="photo-note">'+(ai?T('Иллюстрация создана с помощью ИИ. ','Сурет жасанды интеллект арқылы жасалған. '):'')+(i===28?T('Подача и количество на фото показаны для примера.','Суреттегі тағамның ұсынылуы мен саны мысал ретінде көрсетілген.'):T('Внешний вид и подача могут отличаться.','Тағамның көрінісі мен ұсынылуы өзгеше болуы мүмкін.'))+'</p>'
}
function imageOf(i,c=''){return pic(i)?`<img class="${c}" src="${pic(i)}" alt="${name(i)}" loading="${c||i<5?'eager':'lazy'}">`:`<span class="placeholder ${c}">${c==='thumb'?'Д':name(i)}</span>`}

function go(){location.href='menu.html'}
function renderPage(t,s){
 const v=$('#view')
 v.innerHTML=`<div class="pageTitle"><h2>${t}</h2>${page==='cart'&&count()?navLink(ic('plus')+menuName(),'go()','more'):''}</div>${s}`
}
const fav=i=>!!db.likes?.includes(i)
function category(i){cat=i;search='';$('#search').value='';$('#cats').innerHTML=chips([T('Всё меню','Барлығы'),T('Донеры','Донерлер'),T('Сеты','Сеттер'),T('Рыба','Балық'),T('Курица и закуски','Тауық пен тіскебасар'),T('Соусы и добавки','Тұздықтар мен қоспалар'),T('Напитки','Сусындар'),T('Избранное','Таңдаулылар')],cat,'category',false);let t=$('#cats .tabs');Array.from(t.children).forEach((el,j)=>{if(j>0&&j<7){const id=[0,0,28,13,19,35,37][j];el.insertAdjacentHTML('afterbegin',`<img alt="" src="${pic(id)}">`)}});t.scrollLeft=Math.max(0,t.children[cat].offsetLeft-innerWidth*.45);cards()}
function cards(){if(!$('#items'))return;let order=page==='index'?[...new Set([0,11,13,28,...ids().filter(i=>item(i).cat<=4)])].filter(available).slice(0,4):ids();if(sorting)order.sort((a,b)=>(price(a)-price(b))*(sorting==='up'?1:-1))
$('#items').innerHTML=[...new Set(order)].filter(i=>(!cat||(cat===7?fav(i):item(i).cat===cat))&&found(i,search)).map(i=>{
let a=item(i),tag=!available(i)?T('Стоп','Жоқ'):price(i)<a.p?T('Акция','Акция'):i===0?T('Хит','Хит'):i===11?T('Новинка','Жаңа'):i===28?T('Дуэт','Дуэт'):''
return `<article class="card ${available(i)?'':'sold'}" onclick="build(${i})"><button aria-label="${name(i)}">${imageOf(i)}</button><button type="button" class="heart ${fav(i)?'liked':''}" aria-pressed="${fav(i)}" aria-label="${T('Избранное','Таңдаулылар')} · ${name(i)}" onclick="heart(event,${i})">${ic('heart')}</button>${tag?`<span class="tag ${i===0?'hit':''}">${tag}</span>`:''}<div class="pad"><h3>${name(i)}</h3>${price(i)<a.p?'<small><s>'+money(a.p)+'</s> '+T('до ','дейін ')+new Date(a.until).toLocaleString('ru',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})+'</small>':''}<div class="row priceRow"><span class="price">${money(price(i))}${a.test?'<small>*</small>':''}</span>${!available(i)?'<small>'+T('Нет','Жоқ')+'</small>':quickControl(i)}</div></div></article>`}).join('')||`<p>${cat===7?T('Нажмите на сердечко у блюда, чтобы сохранить его здесь.','Тағамды сақтау үшін жүрекшені басыңыз.'):T('Не нашли','Табылмады')}</p>${page==='index'?navLink(menuName(),'go()'):b(menuName(),'category(0)')}`}
function contacts(){renderPage(T('Контакты','Байланыс'),`<div class="contactLayout">
<div class="scene addressPic"><span>${ic('pin')} Рудный</span><h2>${T('Корчагина, 150','Корчагин, 150')}</h2></div>
<div class="stack"><div class="panel info">
<div>${ic('pin')}<div><small>${T('Как нас найти','Мекенжай')}</small><strong>${T('ул. Павла Корчагина, 150','Павел Корчагин көшесі, 150')}</strong><small>${T('У магазина «Заман»','«Заман» дүкенінің жанында')}</small></div></div>
<div>${ic('clock')}<div><small>${T('Часы работы','Жұмыс уақыты')}</small><strong>11:00 – 21:00</strong><small>${T('Уточните перед поездкой','Келер алдында нақтылаңыз')}</small></div></div>
<a href="tel:+77753969875">${ic('phone')}<div><small>${T('Позвонить','Қоңырау шалу')}</small><strong>+7 775 396 98 75</strong></div>${ic('right')}</a></div>
<a class="btn gold" target="_blank" rel="noopener" href="https://yandex.kz/maps/org/ekinshide_doner/117704825924/">${ic('pin')} ${T('Открыть карту','Картаны ашу')}</a><a class="btn" href="https://www.instagram.com/doner_na_vtorom_rdn/" target="_blank" rel="noopener">Instagram</a></div></div>`)}

let draft
const mainIds=[0,1,4,11],base=i=>i===2?0:i,opts=()=>T(['По рецепту','Без соуса'],['Рецепт бойынша','Тұздықсыз']),veg=()=>T(['Лук','Огурцы','Помидоры','Морковь','Капуста','Фри'],['Пияз','Қияр','Қызанақ','Сәбіз','Қырыққабат','Фри'])
const details=r=>[r.s!=null?opts()[r.s]:'',r.no?.length?T('Убрать ','Алып тастау ')+r.no.map(j=>veg()[j]).join(', '):'',...(r.extra||[]).map(i=>'+ '+name(i))].filter(Boolean).join(' · ')+(r.who?'<br>'+T('Для: ','Кімге: ')+esc(r.who):'')
const counter=(n,f)=>`<div class="counter">${b('−',f+'-1)','')}<span>${n}</span>${b('+',f+'1)','')}</div>`
let editing=null
function editRow(j){editing=j;draft={extra:[],no:[],...structuredClone(db.cart[j])};showDish()}
function applyDish(){if(editing===null)return add([draft]);if(![draft.i,...draft.extra].every(available))return toast(T('Проверьте наличие','Қолжетімділігін тексеріңіз'));db.cart[editing]=draft;editing=null;save();badges();cart()}

function standardDish(i){return {i,q:1,extra:[],no:[],s:mainIds.includes(base(i))?0:null}}
function build(i=0){editing=null;draft=standardDish(i);showDish()}
function isPlain(r,i){
 return r.i===i&&!r.who&&!r.extra?.length&&!r.no?.length&&(r.s==null||r.s===0)
}
function plainCount(i){return sum(db.cart,r=>isPlain(r,i)?r.q:0)}
function quickControl(i){
 const n=plainCount(i)
 return `<div class="quick" data-quick="${i}" onclick="event.stopPropagation()">
 <button type="button" class="less" aria-label="${T('Убрать одну порцию','Бір порцияны алу')} · ${name(i)}" onclick="quickChange(${i},-1)" ${n?'':'hidden'}>−</button>
 <span role="status">${n||''}</span>
 <button type="button" class="gold quickPlus" aria-label="${T('В корзину','Себетке')} · ${name(i)}" onclick="quickChange(${i},1)"><span ${n?'hidden':''}>${T('В корзину','Себетке')}</span>${ic('plus')}</button></div>`
}
function refreshQuick(){
 document.querySelectorAll('[data-quick]').forEach(box=>{
  const n=plainCount(+box.dataset.quick)
  box.querySelector('.less').hidden=!n
  box.querySelector('[role=status]').textContent=n||''
  box.querySelector('.quickPlus span').hidden=!!n
 })
}
function quickChange(i,delta){
 clearTimeout(timer);$('#toast').textContent=''
 const j=db.cart.findIndex(r=>isPlain(r,i))
 if(delta>0){
  if(!available(i)||db.paused)return toast(T('Заказ недоступен','Тапсырыс қолжетімсіз'))
  if(plainCount(i)>=99)return toast(T('Максимум 99 порций','Ең көбі 99 порция'))
  if(j<0)db.cart.push(standardDish(i))
  else db.cart[j].q++
 }else if(j>=0&&--db.cart[j].q===0)db.cart.splice(j,1)
 save();badges()
}

function taste(j){draft.i=mainIds[j];draft.no=[];showDish(true)}
function size(j){draft.i=base(draft.i)+j*2;showDish(true)}
function sauce(j){draft.s=j;showDish(true)}
function change(n){draft.q=Math.min(99,Math.max(1,draft.q+n));showDish(true)}
function flip(a,v){a.includes(v)?a.splice(a.indexOf(v),1):a.push(v)}
function like(){flip(db.likes??=[],draft.i);save();cards();showDish(true)}
function composition(u,r){
 const v=(u===11?[1,2,4]:u===1?[1,2]:[1,2,3,5]).filter(i=>!r.no.includes(i))
 const pieces=[['#c38948',T('Лаваш','Лаваш')],['#ae5220',u===11?T('Креветки','Асшаян'):u===1?T('Говядина','Сиыр еті'):T('Курица','Тауық')],...v.map(j=>[['','#6b972c','#dd4022','#ef7612','#8b447c','#efa924'][j],veg()[j]]),...(u===4?[['#e89a04',T('Сыр','Ірімшік')]]:[]),...(r.s!==1?[['#ded0a8',opts()[r.s]]]:[]),...r.extra.map(i=>[i===36?'#709634':'#edac10',name(i)])]
 return '<div class="layers">'+pieces.map(([color,t],j)=>'<div style="--c:'+color+';--j:'+j+'">'+t+'</div>').join('')+'</div>'
}
function showDish(keep=false){
let r=draft,i=r.i,u=base(i),custom=mainIds.includes(u),a=item(i)
let choices=custom?`<small>${T('Начинка','Салмасы')}</small>${chips(T(['Курица','Говядина','С сыром','Креветки'],['Тауық','Сиыр еті','Ірімшік','Асшаян']),mainIds.indexOf(u),'taste')}
${u===0?chips([T('Классика','Классика')+' · '+money(price(u)),'2X · '+money(price(u+2))],i===u?0:1,'size'):''}
<small>${T('Соус','Тұздық')}</small>${chips(opts(),r.s,'sauce')}
<div class="flex flexible">${(u===11?[1,2,4]:u===1?[1,2]:[1,2,3,5]).map(j=>`<label class="flex"><input type="checkbox" ${r.no.includes(j)?'checked':''} onchange="flip(draft.no,${j});showDish(true)">${T('Убрать ','Алып тастау ')}${veg()[j].toLowerCase()}</label>`).join('')}</div>
`:''
if(a.cat<=4&&extras().length)choices+=`<small>${T('Соусы и добавки','Тұздықтар мен қоспалар')}</small>${extras().map(j=>`<label class="row">${name(j)} +${money(price(j))}<input type="checkbox" ${r.extra.includes(j)?'checked':''} onchange="flip(draft.extra,${j});showDish(true)"></label>`).join('')}`
let description=a.desc?esc(T(...a.desc)):T('Состав уточняется','Құрамы нақтылануда')
if(a.cat===3)description+=T(' · Вес до или после жарки уточним',' · Салмақтың қай кезде өлшенетінін нақтылаймыз')
pop(`<div class="visual"> ${imageOf(i,'wide')}${custom?composition(u,r):''}</div><div class="inside stack"><div class="row">${title(name(i))}${icon('heart','like()',T('В избранное','Таңдау'),fav(i)?'gold':'')}</div>${photoNote(i)}${description?'<p>'+description+'</p>':''}${choices}<small>${T('Демо. Состав и цены уточняются.','Демо. Құрамы мен бағасын нақтылаңыз.')}</small>
<label>${T("Для кого","Кімге")}<input maxlength="26" placeholder="${T('Для кого? Необязательно','Кімге? Міндетті емес')}" value="${esc(r.who)}" oninput="draft.who=this.value"></label><div class="row dock">${counter(r.q,'change(')}${available(i)?b(ic('bag')+money(unit(r)*r.q),'applyDish()','btn gold grow'):'<p>'+T('Закончилось','Таусылды')+'</p>'}</div></div>`,keep)}
function add(rows){if(!rows.length||rows.some(r=>![r.i,...r.extra||[]].every(available)))return toast(T('Проверьте наличие','Қолжетімділігін тексеріңіз'));for(const r of structuredClone(rows)){
 const prev=isPlain(r,r.i)&&db.cart.find(x=>isPlain(x,r.i))
 if(prev&&prev.q+r.q<=99)prev.q+=r.q
 else db.cart.push(r)
}if(!save())return;closeM();badges();if(page==="cart")cart();if(page==="group"||page==="orders"){location.href="cart.html";return}toast(T('В корзине · ','Себетте · ')+money(total()))}
let pack=[],people=4,limit=12000
function group(){renderPage(T('На компанию','Достарға'),`<div class="planner">
<div class="scene together"><h3>${T('Сколько вас за столом?','Дастарқанда неше адам бар?')}</h3><p>${T('Укажите общий бюджет — подберём варианты на всех.','Жалпы соманы көрсетіңіз, бәріңізге ас мәзірін ұсынамыз.')}</p></div>
<div class="planFields"><div><label for="people">${T('Гостей','Адам саны')}</label><div class="stepper">${b('−','adjustPeople(-1)','')}<input id="people" type="number" inputmode="numeric" min="1" max="30" value="${people}" oninput="suggest()">${b('+','adjustPeople(1)','')}</div></div><label>${T('Общий бюджет, ₸','Жалпы бюджет, ₸')}<input id="limit" inputmode="numeric" type="number" min="1" value="${limit}" oninput="suggest()"></label></div></div>
<div id="pack"></div>`);suggest()}
function adjustPeople(d){$('#people').value=Math.min(30,Math.max(1,people+d));suggest()}
function suggest(){people=+$('#people').value;limit=+$('#limit').value
let seen=new Set();$('#pack').innerHTML='';pack=[]
if(people>0&&Number.isInteger(people)&&people<=30&&limit>0)for(let pool of [null,[0,1,11,4],[11,1,5,0],[4,2,0,1],[0,0]]){
if(!pool&&(!(people===2)||!available(28)||price(28)>limit))continue
let ids=mainIds.filter(available).sort((a,b)=>price(a)-price(b));if(pool&&!ids.length)continue
let left=limit,rows=[]
if(!pool){rows.push({i:28,q:1});left-=price(28)}else for(let j=0;j<people;j++){let i=[pool[j%pool.length],...ids].find(i=>available(i)&&price(i)+(people-j-1)*price(ids[0])<=left);if(i==null)break;left-=price(i);let r=rows.find(r=>r.i===i);r?r.q++:rows.push({i,q:1})}
if(pool&&sum(rows,r=>r.q)!==people)continue
if(available(37)&&left>=people*price(37)){rows.push({i:37,q:people});left-=price(37)}else if(pool)for(let i of [19,29,26])if(available(i)&&left>=price(i)){rows.push({i,q:1});left-=price(i);break}
let k=rows.map(r=>r.i+'-'+r.q).sort().join();if(seen.has(k))continue;seen.add(k)
$('#pack').innerHTML+=`<article class="panel stack"><div class="row"><h3>${money(total(rows))}</h3><small>${money(Math.ceil(total(rows)/people))} ${T('на гостя','адамға')}</small></div>
<div>${rows.map(r=>`<div class="packRow">${imageOf(r.i,'thumb')}<span>${name(r.i)}</span><strong>×${r.q}</strong></div>`).join('')}</div>
${b(ic('bag')+T('Добавить набор','Сетті қосу'),'add(pack['+pack.length+'])','btn gold')}</article>`;pack.push(rows)}
if(!pack.length)$('#pack').textContent=T('Укажите от 1 до 30 гостей и увеличьте бюджет.','1–30 адамды таңдап, бюджетті көбейтіңіз.')}
function qty(i,d){if(!(db.cart[i].q+=d))db.cart.splice(i,1);save();badges();cart(true)}
const types=()=>T(['Самовывоз','Доставка','За столом'],['Алып кету','Жеткізу','Залда'])
function fulfil(j){mode=j;deskLabel();cart(true)}
function cart(keep=false){if(m.open)closeM();let a=db.cart
if(!a.length)return renderPage(bagName(),emptyState('bag',T('Корзина пока пуста','Себет бос'),T('Выберите донер, закуски или напитки.','Донер, тіскебасар немесе сусын таңдаңыз.')))
renderPage(bagName(),`<div class="checkout"><div class="panel basketList">${a.map((r,j)=>`<div class="line flex">${imageOf(r.i,'thumb')}<div class="grow"><button class="editline" onclick="editRow(${j})">${name(r.i)} ${ic("edit")}</button><br><small>${details(r)}</small><div class="warn">${money(unit(r)*r.q)}</div></div>${counter(r.q,'qty('+j+',')}</div>`).join('')}</div>
<section class="panel stack checkoutForm"><h3>${T('Как получить заказ?','Тапсырысты қалай аласыз?')}</h3>${chips(types(),mode,'fulfil')}
<form class="stack" onsubmit="place(event)">
${mode?`<label>${mode===1?T('Адрес','Мекенжай'):T('Стол','Үстел')}<input required ${mode===2?'pattern="[1-9][0-9]{0,2}" inputmode="numeric"':''} maxlength="90" placeholder="${mode===1?T('Условный адрес','Үлгі мекенжай'):T('Стол №','Үстел №')}" value="${esc(checkoutData[mode])}" oninput="checkoutData[mode]=this.value"></label>`:'<div class="pickup">'+ic('pin')+T('Рудный · Корчагина, 150','Рудный · Корчагин, 150')+'</div>'}
<label>${T('Время','Уақыт')}<select onchange="checkoutData.when=this.value">${[T('Как можно скорее','Мүмкіндігінше тез'),'30 мин','60 мин','90 мин'].map(v=>`<option ${v===checkoutData.when?'selected':''}>${v}</option>`).join('')}</select></label>
<label>${T("Комментарий","Ескерту")}<input maxlength="120" placeholder="${T('Комментарий кухне','Асханаға ескерту')}" value="${esc(checkoutData.note)}" oninput="checkoutData.note=this.value"></label>
<div class="row sumbar"><b>${estimate(a)}</b><strong class="big">${money(total())}</strong></div>
<small>${T('Демо без оплаты. Не вводите личные данные.','Төлемсіз демо. Жеке деректерді енгізбеңіз.')} ${mode===1?T('Доставка оплачивается отдельно.','Жеткізу бөлек төленеді.'):''}</small>
<button type="button" class="btn gold" onclick="if(this.form.reportValidity())preview()">${T('Отправить в WhatsApp','WhatsApp арқылы жіберу')}</button><small>${T('Демо · Выберите свой чат. Заведение не получит заказ автоматически.','Демо · Өз чатыңызды таңдаңыз. Тапсырыс автоматты түрде жіберілмейді.')}</small>
<button class="btn simulate" ${db.paused?'disabled':''}>${db.paused?T('Приём приостановлен','Қабылдау тоқтатылды'):T('Оформить тестовый заказ','Сынақ тапсырыс беру')}</button>${b(T('Ссылка на корзину','Себет сілтемесі'),'share()')}</form></section></div>`)}
function copy(t){navigator.clipboard?.writeText(t).then(()=>toast(T('Скопировано','Көшірілді'))).catch(()=>prompt('Копировать',t))||prompt('Копировать',t)}
function orderTime(){let n=parseInt(checkoutData.when);return n?T('к ','')+new Date(Date.now()+60000*n).toLocaleTimeString('ru',{timeZone:'Asia/Almaty',hour:'2-digit',minute:'2-digit'}):T('Как можно скорее','Мүмкіндігінше тез')}
function locationText(o){return [o.mode===2?T('Стол №','Үстел №')+esc(o.info):esc(o.info),esc(o.when)].filter(Boolean).join(' · ')}
function preview(id){
if(!id&&(db.paused||db.cart.some(r=>![r.i,...r.extra||[]].every(available))))return toast(T('Заказ недоступен','Тапсырыс қолжетімсіз'))
if(!id&&mode&&!checkoutData[mode]?.trim())return toast(T('Уточните данные','Нақтылаңыз'))
let o=id?db.orders.find(x=>x.id===id):newOrder()
let text=['ДЕМО №'+o.id+' • '+types()[o.mode],locationText(o),...o.rows.flatMap(r=>[r.q+' × '+name(r.i)+' — '+money(r.q*r.cost),details(r).replaceAll('<br>','\n')]),esc(o.note),estimate(o.rows)+': '+money(o.amount),o.mode===1?T('Без стоимости доставки','Жеткізу ақысы бөлек'):''].filter(Boolean).join('\n')
let t=document.createElement('textarea');t.innerHTML=text

sheet('WhatsApp',`<small>${T('Демо · Выберите собственный чат','Демо · Өз чатыңызды таңдаңыз')}</small><textarea readonly rows="10" id="text">${text}</textarea><a target="_blank" rel="noopener" class="btn gold" href="https://wa.me/?text=${encodeURIComponent(t.value)}">${T('Открыть WhatsApp','WhatsApp ашу')}</a>${b(T('Скопировать','Көшіру'),"copy($('#text').value)")+b(id?T('К заказу','Тапсырысқа'):bagName(),id?'track('+id+')':'closeM()')}`)}
function share(){if(db.cart.some(r=>[r.i,...r.extra||[]].some(i=>db.ed[i])))return toast(T('Локальные изменения доступны только в этом браузере','Өзгерістер тек осы браузерде қолжетімді'));let code=db.cart.map(r=>[r.i,r.q,r.s??'',(r.no||[]).join('.'),(r.extra||[]).join('.')].join('-')).join('_')
copy(new URL('cart.html',location.href).href+'#list='+code);toast(T('Снимок корзины без имён. Изменения не синхронизируются.','Есімсіз себет көшірмесі. Өзгерістер синхрондалмайды.'))}
function imported(){
let rows=location.hash.slice(6).split('_').slice(0,60).filter(s=>/^\d{1,2}-\d{1,2}-[0-1]?-[0-5.]*-[0-9.]*$/.test(s)).map(t=>{let [i,q,s,n,e]=t.split('-');return {i:+i,q:+q,s:s===''?null:+s,no:n.split('.').filter(Boolean).map(Number).filter(x=>x<6),extra:extras().filter(x=>e.split('.').includes(String(x)))}}).filter(r=>dishes[r.i]&&r.q>0)
history.replaceState({},'','#home');if(rows.length)sheet(bagName(),`<p>${rows.map(r=>r.q+' × '+name(r.i)).join(', ')}</p>${b('+ '+money(total(rows)),'add(pack[0])','btn gold')}`);pack=[rows]}
const stages=o=>o.cancelled?[T('Отменён','Бас тартылды')]:T(['Принят','Готовим','Готов',...(o.mode===1?['У курьера']:[]),'Выдан'],['Қабылданды','Дайындалуда','Дайын',...(o.mode===1?['Жолда']:[]),'Берілді'])
function newOrder(){return {id:101+db.orders.length,at:Date.now(),step:0,mode,info:mode?checkoutData[mode]:'',note:checkoutData.note,when:orderTime(),amount:total(),rows:db.cart.map(r=>({...r,cost:unit(r),label:item(r.i).n,kk:item(r.i).k}))}}
function place(e){e.preventDefault();if(!db.cart.length||db.paused)return
if(mode&&!checkoutData[mode]?.trim())return toast(T('Уточните данные','Нақтылаңыз'))
if(db.cart.some(r=>![r.i,...r.extra||[]].every(available)))return toast(T('Позиция закончилась, удалите её из корзины','Тағам таусылды'))
let ord=newOrder()
db.orders.unshift(ord);db.cart=[];checkoutData={};if(!save())return;badges();cart();track(ord.id)}
function lines(o){return o.rows.map(r=>`<div class="line">${r.q} × ${esc(kz?r.kk||item(r.i).k:r.label||item(r.i).n)}<br><small>${details(r)}</small></div>`).join('')}
function track(id){let o=db.orders.find(r=>r.id===id);if(!o)return closeM()
sheet(T('Заказ №','Тапсырыс №')+id,`<small>${T('Демо • заказ сохранён только в этом браузере','Демо • тек осы браузерде сақталған')}</small><div class="flex">${stages(o).map((s,i)=>'<div class="step '+(i<=o.step?'done':'')+'"></div>').join('')}</div><h3><em>${stages(o)[o.step]}</em> · ${types()[o.mode]}</h3><p>${locationText(o)} ${esc(o.note)}</p><div>${lines(o)}</div><strong class="price">${money(o.amount)}</strong>${b(T('Повторить по текущим ценам','Қайта тапсырыс беру'),'repeat('+id+')')}${b('WhatsApp','preview('+id+')')+b(T('Вернуться в меню','Мәзірге оралу'),'go()','btn gold')}`);m.dataset.track=id}
m.onclose=()=>{if(!m.open)delete m.dataset.track}
function repeat(id){add(db.orders.find(o=>o.id===id).rows.map(({cost,label,...v})=>v))}
function emptyState(k,t,h){return `<div class="blank panel"><div class="scene"></div><div class="stack"><div class="roundicon">${ic(k)}</div><h3>${t}</h3><p>${h}</p>${navLink(T('Перейти в меню','Мәзірге өту')+ic('right'),'go()','btn gold')}</div></div>`}
function historyList(){renderPage(T('Мои заказы','Тапсырыстарым'),db.orders.length?`<div class="receipts">${db.orders.map(o=>`<button class="panel stack receipt" onclick="track(${o.id})"><span class="row"><strong>№${o.id}</strong><em>${stages(o)[o.step]}</em></span><small>${new Date(o.at).toLocaleString(kz?'kk-KZ':'ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${types()[o.mode]}</small><span class="flex">${o.rows.slice(0,4).map(r=>imageOf(r.i,'thumb')).join('')}${o.rows.length>4?'+'+(o.rows.length-4):''}</span><span class="row"><strong>${money(o.amount)}</strong>${ic('right')}</span></button>`).join('')}</div>`:emptyState('clock',T('Заказов пока нет','Тапсырыс жоқ'),T('Здесь можно следить за статусом и повторить заказ.','Мұнда тапсырыс күйін көріп, қайта тапсырыс бере аласыз.')))}

const inventory=['Лаваш, шт.','Курица, порции','Говядина, порции','Креветки, порции','Овощи, порции','Сыр, порции']
function recipe(i){return item(i).cat===1?[0,4,i===1?2:i===11?3:1,...(i===4?[5]:[])]:[]}
function advance(id){
let o=db.orders.find(r=>r.id===id);if(!o||o.cancelled||o.step>=stages(o).length-1)return
if(o.step===0){let stock=db.stock.slice()
for(let r of o.rows)for(let j of recipe(r.i))stock[j]-=r.q*(r.i===2?2:1)
if(stock.some(n=>n<0))return toast('Не хватает продуктов. Проверьте склад.')
db.stock=stock}
o.step++;queueFilter=-1;save();staff()
}
let queueFilter=-1,queueSearch='',stockFilter=0
const done=o=>!o.cancelled&&o.step===stages(o).length-1
function filteredOrders(courier){
 return db.orders.filter(o=>!o.cancelled&&!done(o)&&(!courier||o.mode===1&&o.step>=2)&&(queueFilter<0||o.step===queueFilter)&&[o.id,o.info,types()[o.mode],o.note,...o.rows.map(r=>r.label)].join(' ').toLowerCase().includes(queueSearch.toLowerCase().trim())).reverse()
}
function backStep(id){
 const o=db.orders.find(x=>x.id===id)
 if(!o||o.step===0||o.cancelled)return
 if(o.step===1)for(let r of o.rows)for(let j of recipe(r.i))db.stock[j]+=r.q*(r.i===2?2:1)
 o.step--;queueFilter=-1;save();staff()
}
function cancelOrder(id){
 sheet('Отменить №'+id+'?',`<p>Заказ исчезнет из очереди. Если кухня уже начала готовить, списанные продукты останутся в расходе.</p><form class="stack" onsubmit="event.preventDefault();confirmCancel(${id},this.reason.value)"><label>Причина отмены<input required name="reason" maxlength="100"></label><button class="btn red">Отменить заказ</button>${b('Оставить заказ','closeM()')}</form>`)
}
function confirmCancel(id,reason){
 const o=db.orders.find(x=>x.id===id)
 if(!reason.trim())return toast('Укажите причину')
 if(!o||done(o)||o.cancelled)return closeM()
 o.cancelled=reason.trim();o.step=0;save();closeM();staff()
}
function tickets(courier=false){
 const orders=filteredOrders(courier)
 return orders.map(o=>`<article class="panel stack ticket stage${o.step}"><div class="row"><h2>№${o.id}</h2><em>${stages(o)[o.step]}</em></div>
 <small>${new Date(o.at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})} · <span data-time="${o.at}"></span> мин · ${types()[o.mode]}</small>
 <b>${locationText(o)}</b>${o.note?'<strong class="note">'+esc(o.note)+'</strong>':''}<div>${lines(o)}</div>
 <strong class="big">${money(o.amount)}</strong>${b(['Начать готовить','Готово',o.mode===1?'Передать курьеру':'Выдать','Доставлено'][o.step]+ic('right'),'advance('+o.id+')','btn gold')}
 <div class="row">${o.step?b('Шаг назад','backStep('+o.id+')','quiet'):''}${b('Отменить','cancelOrder('+o.id+')','quiet danger')}</div></article>`).join('')||`<div class="nothing">${ic('bag')}<h3>${queueSearch||queueFilter!==-1?'Заказов по фильтру нет':courier?'Пока нет доставок':'Очередь пуста'}</h3>${queueSearch||queueFilter!==-1?b('Сбросить фильтры','switchTab(tab)'):'<a class="btn gold" href="menu.html">Собрать тестовый заказ</a>'}</div>`
}
function kitchen(courier=false){
 const active=db.orders.filter(o=>!o.cancelled&&!done(o)&&(!courier||o.mode===1&&o.step>=2))
 const past=db.orders.filter(o=>(done(o)||o.cancelled)&&(!courier||o.mode===1))
 return `<div class="row flexible"><h2>${courier?'Доставка':'Заказы'} · ${active.length}</h2>${b(db.paused?'Возобновить приём':'Пауза приёма','db.paused=!db.paused;save();staff()','btn '+(db.paused?'gold':''))}</div>
 <div class="metrics">${(courier?[-1,2,3]:[-1,0,1,2,3]).map(i=>`<button class="${queueFilter===i?'chosen':''}" onclick="queueFilter=${i};staff()">${['Все','Новые','Готовим','Готовы','В пути'][i+1]}<strong>${active.filter(o=>i===-1||o.step===i).length}</strong></button>`).join('')}</div>
 <input type="search" placeholder="Номер, блюдо или адрес" value="${esc(queueSearch)}" oninput="queueSearch=this.value;document.querySelector('#tickets').innerHTML=tickets(${courier});tick()">
 <div class="grid" id="tickets">${tickets(courier)}</div>
 <details class="panel"><summary>Завершённые и отменённые · ${past.length}</summary>${past.map(o=>`<div class="line stack"><div class="row flexible"><b>№${o.id} · ${money(o.amount)}</b>${done(o)?b('Вернуть в очередь','backStep('+o.id+')','btn mini'):'Отменён · '+esc(o.cancelled)}</div>${lines(o)}</div>`).join('')}</details>`
}



function switchTab(i){queueFilter=-1;queueSearch="";tab=i;staff()}
function staff(){kz=false;document.documentElement.lang='ru'
root.innerHTML=`<div class="wrap" id="admin"><header>${logo()}<div class="eyebrow">Демо</div><a href="./" class="btn gold">Главная</a></header><div class="ops"><h2>Управление</h2><div class="flex flexible"><span class="state ${db.paused?'closed':''}">${db.paused?'Приём приостановлен':'Приём открыт'}</span><a class="btn ink" href="menu.html">+ Новый заказ</a></div></div>
${chips(['Очередь','Меню','Курьер','Склад','Отчёты','QR и экран'],tab,'switchTab',false)}
<section class="stack">${[()=>kitchen(),editor,()=>kitchen(true),stockView,stats,qrView][tab]()}</section><footer><a class="btn" href="./">${ic("home")} Главная</a><p>Панель для демонстрации. Нет связи с кассой, сервером или реальной кухней. Изменения хранятся в вашем браузере.</p></footer></div>`
if(tab===5)qr();tick()}
function tick(){document.querySelectorAll('[data-time]').forEach(x=>x.textContent=Math.floor((Date.now()-Number(x.dataset.time))/60000))}
setInterval(tick,15000)
function editor(){return `<div class="row flexible"><h2>Меню · ${ids().length}</h2>${b('+ Добавить позицию','edit()','btn gold')}</div><small>Изменения в демо видны только в этом браузере. Позиции из раздела «Соусы и добавки» также появятся в карточках блюд.</small>${chips(['Все','В продаже','Стоп-лист','Акции'],stockFilter,'showState')}<input type="search"  placeholder="Поиск блюда" value="${esc(filter)}" oninput="filter=this.value;renderMenuRows()"><div id="manage">${renderMenuRows(true)}</div>`}
function renderMenuRows(render=false){let s=ids().map(i=>found(i,filter)&&[true,available(i),!available(i),price(i)<item(i).p][stockFilter]?`<div class="flex line">${imageOf(i,'thumb')}<div class="grow">${name(i)}<br><em>${money(price(i))}${item(i).test?'*':''}</em></div>${b(available(i)?'В меню':'Стоп','stopItem('+i+')','btn mini '+(available(i)?'':'gold'))}${icon('tune','edit('+i+')','Изменить '+name(i))}</div>`:'').join('');s||='<p>Нет подходящих позиций</p>';if(render)return s;$('#manage').innerHTML=s}
function showState(i){stockFilter=i;staff()}
function update(i,obj){db.ed[i]={...db.ed[i],...obj};if(save()){closeM();staff();toast('Сохранено')}}
function stopItem(i){update(i,{off:available(i)})}
function edit(i){const fresh=i==null;if(fresh)i=Math.max(99,...ids())+1;let a=item(i);sheet(fresh?'Новая позиция':'Изменить позицию',`<form class="stack" onsubmit="editSave(event,${i})">
<label>Раздел<select name="category" ${dishes[i]?'disabled':''}>${['Донеры','Сеты','Рыба','Курица и закуски','Соусы и добавки','Напитки'].map((v,j)=>`<option value="${j+1}" ${(a.cat||4)===j+1?'selected':''}>${v}</option>`).join('')}</select></label>
<label>Название<input name="ru" value="${esc(a.n)}" required maxlength="56"></label><label>Қазақша<input name="kk" value="${esc(a.k)}" placeholder="Можно заполнить позже" maxlength="56"></label><label>Описание<input name="desc" maxlength="220" value="${esc(a.desc?.[0])}"></label><label>Сипаттама<input name="kdesc" maxlength="220" value="${esc(a.desc?.[1])}"></label>
<label>Цена, ₸<input type="number" min="1" max="999999" name="price" value="${a.p||''}" required></label><label>Цена по акции, ₸<input type="number" min="1" name="sale" value="${a.sale||''}"></label><label>Окончание акции<input type="datetime-local" name="until" value="${esc(a.until)}"></label>
<label>Фото позиции<input type="file" name="file" accept="image/jpeg,image/webp,image/png"></label><button class="btn gold">Сохранить</button>${!dishes[i]?'':b('Восстановить исходные данные','db.ed['+i+']={};update('+i+',{})')}</form>`)}
async function editSave(e,i){e.preventDefault();let f=new FormData(e.target),obj={n:f.get('ru').trim(),k:f.get('kk').trim(),p:+f.get('price'),test:false,sale:+f.get('sale'),until:f.get('until')}
obj.cat=dishes[i]?.cat||Number(f.get('category'))
obj.k ||=obj.n
const ru=f.get('desc').trim(),kk=f.get('kdesc').trim()
obj.desc=ru||kk?[ru||kk,kk||ru]:null
if(!obj.n)return toast('Укажите название');if(obj.sale>=obj.p)return toast('Цена по акции должна быть ниже обычной');if(!dishes[i]){filter='';stockFilter=0}

if(obj.sale&&(!(Date.parse(obj.until)>Date.now())||obj.sale>=obj.p))return toast('Проверьте цену акции и дату окончания')
if(f.get('file').size){try{let bitmap=await createImageBitmap(f.get('file')),c=document.createElement('canvas');c.width=c.height=480;let a=Math.min(bitmap.width,bitmap.height);c.getContext('2d').drawImage(bitmap,(bitmap.width-a)/2,(bitmap.height-a)/2,a,a,0,0,480,480);obj.img=c.toDataURL('image/webp',.78)}catch{return toast('Не удалось прочесть фото')}}
update(i,obj)}
function stockView(){return `<h2>Тестовые остатки</h2><p>Условная карта для донеров. На обычный списываем лаваш, порцию овощей и начинки, на XXL — по две. Для сырного добавляем сыр. Другие блюда не списываются.</p>
<form class="stack panel" onsubmit="event.preventDefault();db.stock=Array.from(this.querySelectorAll('input'),x=>+x.value);save();staff();toast('Склад обновлён')">${inventory.map((n,i)=>`<label class="row">${n} ${db.stock[i]<5?'<em>Мало</em>':''}<input style="max-width:96px" type="number" min="0" max="10000" required value="${db.stock[i]}"></label>`).join('')}<button class="btn gold">Сохранить остатки</button></form>`}
let days=1
function stats(){let start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1)
let a=db.orders.filter(o=>!o.cancelled&&o.at>=start&&o.step===stages(o).length-1),revenue=sum(a,o=>o.amount),sold={},hours={}
for(let o of a){for(let r of o.rows)sold[r.i]=(sold[r.i]||0)+r.q;let h=new Date(o.at).getHours();hours[h]=(hours[h]||0)+1}
return `<h2>Выданные заказы</h2>${chips(['Сегодня','7 дней','30 дней'],[1,7,30].indexOf(days),'period')}
<div class="grid">${[['Сумма заказов',money(revenue)],['Заказы',a.length],['Средний чек',money(Math.round(revenue/(a.length||1)))]].map(([l,n])=>`<div class="panel stack">${l}<strong class="big">${n}</strong></div>`).join('')}</div><p>Только демо. Платежи не проводятся.</p><h3>Выбор гостей</h3>${Object.entries(sold).sort((a,b)=>b[1]-a[1]).map(([i,n])=>`<div>${name(i)} · ${n} шт.<div class="bar" style="width:${n*100/Math.max(...Object.values(sold))}%"></div></div>`).join('')||'<p>Данные появятся после выдачи первого заказа.</p>'}<h3>По часам</h3>${Object.entries(hours).map(([k,n])=>k+':00 — '+n).join(' · ')}`}
function period(i){days=[1,7,30][i];staff()}
function qrView(){return `<h2>Меню по QR</h2><div class="duo"><div class="panel stack"><label>Номер столика<input type="number" min="1" max="999" value="1" id="table" oninput="qr()"></label><canvas id="qr"></canvas><a class="btn" download="table.png" id="down">Скачать QR</a></div><div class="panel stack"><p>Код открывает демо на телефоне гостя. Тестовые заказы остаются на устройстве гостя.</p><a class="btn gold" href="#tv">Экран меню</a></div></div>`}
function qr(){let bad=!$('#table').value||!$('#table').checkValidity();$('#down').hidden=bad;$('#qr').hidden=bad;if(bad)return;makeQR($('#qr'),new URL('menu.html',location.href).href+'#table='+$('#table').value,{width:300}).then(()=>$('#down').href=$('#qr').toDataURL())}
function route(){closeM();last=location.hash;window.scrollTo(0,0);if(last==='#staff'||(page==='admin'&&last!=='#tv'))return staff()
kz=localStorage.rdnLightLang==='kk';cat=0;search=''
if(last==='#tv'){root.innerHTML=`<div class="wrap"><header>${logo()}<a href="#staff">Панель</a></header><div class="grid">${[0,1,11,4,2,5,28,29].filter(available).map(i=>`<div class="card">${imageOf(i)}<div class="pad"><h3>${name(i)}</h3><em class="big">${money(price(i))}</em></div></div>`).join('')}</div><footer>Демо • тестовое меню</footer></div>`;return}
restore();if(/^#table=[1-9][0-9]{0,2}$/.test(last)){mode=2;checkoutData[2]=last.split('=')[1]}
home();if(last.startsWith('#list='))imported();if(last==='#favorites'&&$('#cats'))category(7);if(last==='#duet')specials()}
function deskLabel(){if($('#desk'))$('#desk').textContent=mode===2&&checkoutData[2]?T('Стол №','Үстел №')+checkoutData[2]:''}
onhashchange=route
onstorage=e=>{if(e.key!==key)return;db=read();if(m.open&&m.dataset.track)return track(+m.dataset.track);if($('#admin')&&!m.open)staff();else if(last==='#tv')route();else if($('#view')){if(!m.open)home();else badges()}else if($('#items')){if(page==='index')home();else cards();badges();if(m.open){closeM();toast(T('Меню обновлено','Мәзір жаңартылды'))}}}
route()