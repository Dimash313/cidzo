'use strict'
const query=new URLSearchParams(location.search)
let tableNo=Number(query.get('table'))||get('table',0),key=query.get('key')||''
let basket=get('basket',[]),mode=get('mode',1),favs=get('favs',[]),filter=get('filter',{sort:0,stock:false,cap:''}),cat=0,slide=0,search='',form=demo?{name:t('Гость','Қонақ'),phone:'+7 700 000 00 00',address:'Пример, 39'}:{}
let picked,request=uuid(),editing=-1,itemRev,even=false,visibleMore,confirmOrder
const current=()=>{const r=D.table(state,tableNo);return D.user(r,me)&&(!key||key===r.key)?r:null}
const roomArgs=r=>({key:r.key,n:r.n})
const demoNote=()=>demo?`<div class="notice">${t('Демо. Используйте вымышленные данные. В кафе ничего не отправится.','Демо. Ойдан шығарылған деректерді енгізіңіз. Кафеге ештеңе жіберілмейді.')}</div>`:''
const inDemo=()=>demo?`<div class="notice demoLinks"><p>${t('Демо работает в одном браузере. Откройте рабочие экраны в соседних вкладках.','Демо бір браузерде жұмыс істейді. Қызметкерлер беттерін көрші қойындыларда ашыңыз.')}</p><div class="flex"><a href="waiter.html" target="_blank">${t('Официант','Даяшы')} →</a><a target="_blank" href="kitchen.html">${t('Кухня','Асүй')} →</a><a target="_blank" href="admin.html">${t('Управление','Басқару')} →</a></div></div>`:''
const contact=()=>`<div class="stack"><div><h3>Щучинск · ${t('ул. Мира, 39','Мира көшесі, 39')}</h3><p>${t('Ежедневно','Күн сайын')} 10:00 – 23:00</p></div><p><a class="link" href="tel:+77079179404">${icon('phone',18)} +7 707 917 94 04</a></p><div class="flex"><a href="${map}" class="black" target="_blank" rel="noopener">${icon('pin',18)} 2ГИС</a><a class="light" href="https://wa.me/77079179404">WhatsApp</a></div></div>`
function counts(){
 const r=current(),arr=r?r.items:basket,n=arr.reduce((s,i)=>s+i.qty,0)
 $('#count').textContent=n
 $('.basket').setAttribute('aria-label',t('Корзина ','Себет ')+n)
 $('.favs').classList.toggle('active',!!favs.length)
 $('#dock')?.remove()
 if(page==='index'&&n){
  let sum
  try{sum=money(D.bill(state,arr,r?0:mode).subtotal)}catch{sum=t('Проверить','Тексеру')}
  main.insertAdjacentHTML('afterend',`<a href="cart.html" id="dock" class="red">${icon('bag')} ${r?labelTable(r.n):t('Корзина','Себет')} · ${n} <b>${sum}</b> ${icon('right',18)}</a>`)
 }
}
function save(){put('basket',basket);request=uuid();counts();if(page==='cart')renderGuest()}
function grid(list){return list.length?list.map(p=>card(p,favs.includes(p.id))).join(''):empty('search',t('Ничего не найдено','Ештеңе табылмады'),'',btn('reset',t('Сбросить фильтры','Сүзгілерді тазарту'),'light'))}
function filtered(){
 visibleMore?.disconnect()
 const q=search.toLowerCase().trim()
 const list=state.menu.filter(p=>(!cat||p.cat===cat)&&(!filter.stock||p.active)&&(!filter.cap||p.price<=+filter.cap)&&(p.name.join(' ')+' '+p.desc.join(' ')).toLowerCase().includes(q))
 if(filter.sort===1)list.sort((a,b)=>a.price-b.price)
 if(filter.sort===2)list.sort((a,b)=>b.price-a.price)
 $('.filter').classList.toggle('active',!!(filter.sort||filter.cap||filter.stock))
 $('#grid').innerHTML=grid(list)
 $$('.cat').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===cat)))
}
function more(){
 if($$('#grid article').length!==4)return
 const fill=()=>{if($$('#grid article').length===4)$('#grid').insertAdjacentHTML('beforeend',grid(state.menu.slice(4)))}
 if(!window.IntersectionObserver){fill();return}
 visibleMore?.disconnect()
 visibleMore=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){visibleMore.disconnect();fill()}},{rootMargin:'0px'})
 visibleMore.observe($('#grid article:last-child'))
}
function setSlide(n){
 slide=n;$('#feature').innerHTML=hero(state.menu[n],n)
}
function favorites(){
 const list=state.menu.filter(p=>favs.includes(p.id))
 show(t('Избранное','Таңдаулылар'),list.length?'<div class="tiles">'+grid(list)+'</div>':empty('heart',t('Добавьте любимые блюда','Сүйікті тағамдарды қосыңыз'),t('Нажмите на сердечко рядом с блюдом.','Тағам жанындағы жүрекшені басыңыз.'),toMenu()),'large')
}
function showFilters(){
 show(t('Фильтры','Сүзгілер'),`<form class="stack" id="filters">${select('sort',t('Сортировка','Сұрыптау'),[[0,t('По популярности','Танымалдығы бойынша')],[1,t('Сначала дешевле','Алдымен арзан')],[2,t('Сначала дороже','Алдымен қымбат')]],filter.sort)}
 ${field('cap',t('Цена до, ₸','Шекті баға, ₸'),filter.cap,'type="number" min="1" placeholder="₸"')}
 ${check('stock',t('Только в наличии','Тек қолда бар'),filter.stock)}
 <div class="row">${btn('reset',t('Сбросить','Тазарту'),'light')}<button class="red">${t('Применить','Қолдану')}</button></div></form>`)
}
const step=(num,key)=>`<span class="step">${btn('qty:'+key+':-1',icon('minus',16),'',t('Уменьшить','Азайту'),num<2?'disabled':'')}<b>${num}</b>${btn('qty:'+key+':1',icon('plus',16),'',t('Увеличить','Көбейту'),num>=20?'disabled':'')}</span>`
const radio=(name,label,choices,selected)=>`<fieldset><legend>${label}</legend><div class="flex">${choices.map((l,i)=>`<label class="option"><input type="radio" name="${name}" value="${i}" ${i===selected?'checked':''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`
function pick(id,index=-1){
 const p=D.dish(state,id)
 if(!p?.active){show(loc(p.name),empty('hot',t('Сейчас недоступно','Қазір қолжетімсіз')));return}
 picked=index<0?{id,qty:1,heat:0}:structuredClone(basket[index])
 editing=index;itemRev=state.rev
 const extra=D.extra(p)
 show(loc(p.name),`<form id="item"><div class="duo"><div><img class="shot" src="assets/${p.img}.webp" alt=""><p class="muted">${esc(loc(p.desc))}</p></div>
 <div class="stack">${radio('big',t('Порция','Үлес'),[(kk?p.weight.replace('шт.','дана'):p.weight)+' · '+money(p.price),t('Большая','Үлкен')+' +'+money(D.sizePrice(p))],+!!picked.big)}
 ${p.cat<5?radio('heat',t('Острота','Ащылығы'),[t('Без острого','Ащы емес'),t('Умеренно','Орташа'),t('Остро','Ащы')],picked.heat):''}
 ${extra?check('add',loc(extra[0])+' +'+money(extra[1]),picked.add):''}
 ${current()?check('share',t('Разделить стоимость на всех','Құнын бәріне бөлу'),picked.share):''}
 ${field('comment',t('Пожелания повару','Аспазға өтініш'),picked.comment,'maxlength="100" placeholder="'+t('Например, без лука','Мысалы, пиязсыз')+'"')}
 </div></div><div class="row buy"><div id="portion"></div><button class="red" id="add"></button></div></form>`,'picker')
 price()
}
function price(){
 const v=Object.fromEntries(new FormData($('#item')))
 picked=D.line(state,{...picked,big:v.big==='1',heat:+v.heat||0,add:!!v.add,share:!!v.share,comment:v.comment})
 $('#portion').innerHTML=step(picked.qty,'pick')
 $('#add').textContent=(editing<0?t('Добавить','Қосу'):t('Сохранить','Сақтау'))+' · '+money(picked.cost)
}
function basketLine(item,index,r){
 let l
 try{l=D.line(state,item)}catch{}
 const own=!r||item.by===me,idx=r?item.uid:index
 return `<div class="line"><img src="assets/s${item.img}.webp" width="84" height="75" alt=""><div>
 <div class="row"><b>${esc(loc(l?.name||item.name))}</b>${own?btn('remove:'+idx,icon('close',17),'del',t('Убрать','Алып тастау')):''}</div>
 ${r?'<span class="owner">'+esc(D.user(r,item.by)?.name)+'</span>':''}
 <small>${l?esc(details(l)):loc(errors.stock)}</small>
 ${l?`<div class="row change"><div class="tools">${own?step(l.qty,idx):l.qty+' × '+money(l.price)}${!r?btn('edit:'+idx,icon('edit',17),'round',t('Изменить','Өзгерту')):''}</div><b>${money(l.cost)}</b></div>`:''}
 </div></div>`
}
function splitBlock(users,arr){
 return `<section class="panel stack"><h3>${t('Разделить счёт','Шотты бөлу')}</h3><div class="seg">${[t('По блюдам','Тағам бойынша'),t('Поровну','Тең бөлу')].map((s,i)=>btn('split:'+i,s,'','',pressed(+even===i))).join('')}</div>${shares(users,arr,even)}<small>${t('Общие блюда делятся поровну. Оплата у официанта.','Ортақ тағамдар тең бөлінеді. Төлем даяшыға жасалады.')}</small></section>`
}
function checkout(){
 const r=current(),arr=r?r.items:basket
 const title=r?labelTable(r.n):t('Корзина','Себет')
 const lead=heading(title,r?`<a class="link" href="table.html">${t('Мой стол','Үстелім')} →</a>`:toMenu())
 if(!arr.length)return lead+empty('bag',t('Корзина пуста','Себет бос'),r?t('Участники стола могут добавлять блюда со своих устройств.','Қонақтар өз құрылғыларынан тағам қоса алады.'):'',toMenu())
 let b
 try{b=D.bill(state,arr,r?0:mode)}catch{}
 const delivery=mode===1
 return `${lead}<form id="checkout" class="columns"><div class="stack">
 <div class="panel cartlines">${arr.map((l,i)=>basketLine(l,i,r)).join('')}</div>
 ${r?`<div class="row">${toMenu()}${btn('call:help',icon('bell')+t('Официант','Даяшы'),'light')}</div>`:`<div class="panel stack"><h3>${t('Как получить?','Қалай аласыз?')}</h3>
 <div class="seg">${[1,2,0].map(i=>btn('mode:'+i,loc(D.modes[i]),'','',pressed(i===mode))).join('')}</div>
 ${delivery?'':'<div class="notice">Щучинск · '+t('ул. Мира, 39','Мира көшесі, 39')+'</div>'}
 ${demoNote()}<div class="fields">
 ${field('name',t('Имя','Аты'),form.name,'required maxlength="40"')}
 ${field('phone',t('Телефон','Телефон'),form.phone,'required type="tel" maxlength="25" placeholder="+7 7__ ___ __ __"')}
 ${delivery?field('address',t('Адрес в Щучинске','Щучинскідегі мекенжай'),form.address,'required minlength="5" maxlength="160"','wide'):''}
 ${select('when',t('Время получения','Алу уақыты'),[[0,t('Как можно скорее','Мүмкіндігінше тез')],...D.slots(mode).map(n=>[n,date(n,true)])],form.when,'wide')}
 </div></div>`}</div><aside class="stack sticky">
 <div class="panel stack"><h3>${r?t('Заказ на стол','Үстел тапсырысы'):t('Ваш заказ','Тапсырысыңыз')}</h3>
 ${b?.fee?'<small>'+t('До бесплатной доставки ещё ','Тегін жеткізуге қалды ')+money(state.free-b.subtotal)+'</small>':''}
 ${field('note',t('Комментарий к заказу','Тапсырысқа түсініктеме'),form.note,'maxlength="200"')}
 ${b?billLines({...b,mode:r?0:mode}):'<p>'+loc(errors.stock)+'</p>'}
 <button class="red" ${b&&state.enabled?'':'disabled'}>${state.enabled?(r?t('Общий заказ','Ортақ тапсырыс'):t('Оформить заказ','Тапсырыс беру')):t('Приём закрыт','Қабылдау жабық')} ${icon('right',19)}</button>
 <small>${r?t('На кухню отправятся блюда всех гостей.','Асүйге барлық қонақтың тағамдары жіберіледі.'):t('Оплата при получении. Время подтвердит сотрудник.','Төлем алу кезінде. Уақытты қызметкер растайды.')}</small></div>
 ${r&&b?splitBlock(r.users,b.lines.map((l,i)=>({...l,by:r.items[i].by}))):''}</aside></form>`
}
function remember(){
 if($('#checkout'))Object.assign(form,Object.fromEntries(new FormData($('#checkout'))))
}
async function sendOrder(a){
 await command(a);modal.close()
 if(a.mode!==0)put('basket',[])
 location.assign('orders.html')
}
function joinForm(n=tableNo||7,another=false){
 return `<form class="stack" id="join">
 ${another?'<input type="hidden" name="n" value="'+n+'">':demo?select('n',t('Демо-стол','Демо үстел'),Array.from({length:16},(_,i)=>[i+1,labelTable(i+1)]),n):'<b>'+labelTable(n)+'</b>'}
 ${field('name',t('Ваше имя за столом','Үстелдегі есіміңіз'),'','required maxlength="24" placeholder="'+t('Например, Алия','Мысалы, Әлия')+'"')}
 <button class="red">${t('Присоединиться','Қосылу')} ${icon('right',18)}</button></form>`
}
function tablePage(){
 const r=current()
 if(!r)return heading(t('За столом','Үстелде'))+`<div class="columns"><div class="panel stack"><h3>${t('Один стол, одна корзина','Бір үстел, бір себет')}</h3>
 <p>${t('Каждый гость добавляет блюда со своего телефона. Отправьте общий заказ на кухню и посмотрите долю каждого в счёте.','Әр қонақ өз телефонынан тағам қосады. Ортақ тапсырысты асүйге жіберіп, әркімнің үлесін көріңіз.')}</p>
 ${demo?'<div class="notice">'+t('Для теста выберите стол. Добавить других гостей можно в этом же браузере.','Сынау үшін үстелді таңдаңыз. Басқа қонақтарды осы браузерде қосыңыз.')+'</div>':''}
 ${demo||key&&tableNo?joinForm():empty('qr',t('Сканируйте код стола','Үстел кодын сканерлеңіз'),t('Попросите у официанта QR-код для вашей компании.','Даяшыдан үстелдің QR-кодын сұраңыз.'))}</div>
 <aside class="panel photoCard"><img src="assets/hero760.webp" alt="">${contact()}</aside></div>`
 const used=state.orders.filter(o=>o.room===r.key&&o.stage!==5)
 const items=used.filter(o=>!(o.payment||o.paid)).flatMap(o=>o.lines)
 return heading(labelTable(r.n),btn('leave',t('Выйти из режима стола','Үстел режимінен шығу'),'link'))+`<div class="columns"><div class="stack"><section class="panel stack"><h3>${t('Гости за столом','Үстелдегі қонақтар')} · ${r.users.length}</h3><div class="flex">
 ${r.users.map(u=>demo?btn('who:'+u.id,esc(u.name)+(u.id===me?' ✓':''),'cat','',pressed(u.id===me)):'<span class="pill">'+esc(u.name)+(u.id===me?' ✓':'')+'</span>').join('')}
 ${demo&&r.users.length<D.capacity(r.n)?btn('person',icon('plus',18)+t('Ещё гость','Қонақ қосу'),'light'):''}</div>
 <small>${demo?t('Демо. Нажмите на имя, чтобы выбрать блюда от лица гостя.','Демо. Қонақтың атынан тағам таңдау үшін есімін басыңыз.'):t('Чтобы присоединиться, отсканируйте тот же QR-код у официанта.','Қосылу үшін даяшыдағы сол QR-кодты сканерлеңіз.')}</small>
 <div class="flex">${toMenu()}<a class="light" href="cart.html">${icon('bag')} ${t('Общая корзина','Ортақ себет')} · ${r.items.length}</a></div>
 </section>
 <div class="panel stack"><h3>${t('Обслуживание','Қызмет көрсету')}</h3><div class="flex">${['help','bill'].map((k,i)=>btn('call:'+k,icon(i?'order':'bell')+(i?t('Попросить счёт','Шот сұрау'):t('Позвать официанта','Даяшыны шақыру')),'light','',r.calls.some(c=>c.kind===k)?'disabled':'')).join('')}</div>
 ${r.calls.length?'<div class="notice">'+t('Официант получил вызов','Даяшы шақырылды')+'</div>':''}</div>
 ${inDemo()}</div><aside class="stack"><div class="panel stack"><h3>${t('Счёт стола','Үстел шоты')}</h3>${used.map(o=>`<div class="row"><a href="orders.html" class="link">№${o.number}</a>${o.payment||o.paid?'<span class="pill phase2">'+t('Оплачено','Төленді')+'</span>':stamp(o)} <b>${money(o.total)}</b></div>`).join('')}
 <div class="row total"><b>${t('К оплате','Төлеуге')}</b><b>${money(D.sum(items))}</b></div><small>${t('Только неоплаченные заказы, без корзины.','Тек төленбеген тапсырыстар. Себет есептелмейді.') }</small></div>
 ${items.length?splitBlock(r.users,items,even):''}</aside></div>`
}
function orderPage(){
 const list=state.orders.filter(o=>!demo||o.members.includes(me)||current()?.key===o.room)
 return heading(t('Мои заказы','Тапсырыстарым'))+`<div class="columns"><div class="stack">${list.length?list.map(o=>`<div class="panel stack">
 <div class="row"><h3>№${o.number} · ${o.n?labelTable(o.n):loc(D.modes[o.mode])}</h3>${stamp(o)}</div>
 <small>${date(o.at,true)}${o.when?' · '+t('К ','Уақыты ')+date(o.when,true):''}</small>
 ${o.stage===5?'':`<div class="track">${[0,1,2,...(o.mode===1?[3]:[]),4].map(i=>`<span class="${i<=o.stage?'on':''}">${loc(D.stages[i])}</span>`).join('')}</div>`}
 ${lines(o)}${billLines(o)}${o.payment||o.paid?'<span class="pill phase2">'+t('Оплачено','Төленді')+'</span>':''}
 ${o.n?'<a class="link" href="table.html">'+t('К счёту стола','Үстел шотына')+' →</a>':o.stage===0&&!(o.paid||o.payment)?btn('cancel:'+o.number,t('Отменить заказ','Тапсырыстан бас тарту'),'light'):!D.active(o)?btn('again:'+o.number,t('Повторить','Қайталау'),'light'):''}
 </div>`).join(''):empty('order',t('Заказов пока нет','Әзірге тапсырыс жоқ'),'',toMenu())}</div>
 <aside class="stack">${inDemo()}<div class="panel">${contact()}</div></aside></div>`
}
function deliveryPage(){
 return heading(t('Доставка и контакты','Жеткізу және байланыс'))+`<div class="columns"><div class="stack">${[
 ['car',t('По Щучинску','Щучинск бойынша'),state.fee&&state.free?t('Доставка '+money(state.fee)+'. От '+money(state.free)+' привезём бесплатно.','Жеткізу құны '+money(state.fee)+'. '+money(state.free)+' бастап тегін.'):t('Доставка бесплатна.','Жеткізу тегін.')],
 ['bag',t('Самовывоз','Алып кету'),t('Выберите время. Как только заказ будет готов, статус появится в разделе «Мои заказы».','Уақытты таңдаңыз. Тапсырыс дайын болғанда күйі «Тапсырыстарым» бөлімінде көрсетіледі.')],
 ['qr',t('В кафе','Кафеде'),t('Сканируйте QR-код стола, чтобы собрать заказ вместе и разделить счёт.','Бірге тапсырыс беру және шотты бөлу үшін үстелдің QR-кодын сканерлеңіз.')],
 ['order',t('Оплата при получении','Алу кезінде төлеу'),t('Точное время подтвердит сотрудник кафе. При аллергии уточните состав до заказа.','Нақты уақытты кафе қызметкері растайды. Аллергия болса, құрамын алдын ала сұраңыз.')]
 ].map(([i,h,b])=>`<div class="panel feature"><i>${icon(i,25)}</i><div><h3>${h}</h3><p>${b}</p></div></div>`).join('')}</div>
 <aside class="panel photoCard"><img src="assets/hero760.webp" alt="">${contact()}</aside></div>`
}
let shortNavObserver
function shortNav(){
 if(!window.IntersectionObserver)return
 shortNavObserver?.disconnect()
 $('#quick')?.remove()
 const el=document.createElement('div')
 el.id='quick'
 el.innerHTML=`<a href="./#menu">${icon('grid',19)}${t('Меню','Мәзір')}</a><a href="table.html">${icon('people',20)}${t('За столом','Үстелде')}</a><a href="orders.html">${icon('order',20)}${t('Заказы','Тапсырыстар')}</a><a href="cart.html">${icon('bag',20)}${t('Корзина','Себет')}</a>`
 document.body.append(el)
 shortNavObserver=new IntersectionObserver(([e])=>el.classList.toggle('visible',!e.isIntersecting))
 shortNavObserver.observe($('header'))
}
function renderGuest(force=false){
 const r=current()
 if(force||document.documentElement.lang!==t('ru','kk')){
  document.documentElement.lang=t('ru','kk')
  $('header').outerHTML=header();$('footer').outerHTML=footer()
  if(page==='index')main.innerHTML=home(state.menu)
 }
 if(!demo)$('.fine').textContent='Lagman Center · Щучинск'
 counts()
 if(page==='index'){
  if(!$('#feature'))main.innerHTML=home(state.menu)
  if(matchMedia('(max-width:940px)').matches&&(!$('#quick')||force))shortNav()
  $('#query').value=search
  if(favs.length||state.rev||cat||filter.sort||filter.cap||filter.stock||search){filtered();setSlide(slide)}else more()
  $('#bar')?.remove()
  if(r||!state.enabled)$('#feature').insertAdjacentHTML('beforebegin',`<div id="bar" class="row notice">${!state.enabled?loc(errors.paused):''}${r?`<a class="link" href="table.html">${labelTable(r.n)} · ${esc(D.user(r,me).name)} →</a>${btn('call:help',icon('bell',17)+t('Официант','Даяшы'))}`:''}</div>`)
 }else{
  remember()
  main.innerHTML='<div class="wrap inner">'+({table:tablePage,orders:orderPage,cart:checkout,delivery:deliveryPage}[page])()+'</div>'
 }
}
async function guestAction(a,k,v){
 const r=current()
 switch(a){
  case 'place':show('Lagman Center',contact());break
  case 'nav':show('Lagman Center',nav()+btn('favs',icon('heart')+t('Избранное','Таңдаулылар'),'light')+contact(),'navDialog');break
  case 'slide':setSlide(+k);break
  case 'cat':cat=+k;filtered();break
  case 'filter':showFilters();break
  case 'reset':filter={sort:0,stock:false,cap:''};put('filter',filter);cat=0;search=$('#query').value='';modal.close();filtered();break
  case 'fav':
   favs=favs.includes(+k)?favs.filter(i=>i!==+k):[...favs,+k];put('favs',favs)
   $$('[data-a="fav:'+k+'"]').forEach(b=>b.setAttribute('aria-pressed',String(favs.includes(+k))))
   counts();if(modal.open)favorites();break
  case 'favs':favorites();break
  case 'pick':pick(+k);break
  case 'edit':pick(basket[k].id,+k);break
  case 'qty':case 'remove':{
   if(k==='pick'){picked.qty+=+v;price();break}
   const old=r?r.items.find(i=>i.uid===k):basket[k]
   D.ok(old,'changed')
   const qty=a==='remove'?0:old.qty+Number(v)
   if(r){await command({type:'qty',...roomArgs(r),uid:k,old:old.qty,qty});renderGuest()}
   else{if(qty===0)basket.splice(+k,1);else basket[k]=D.line(state,{...old,qty});save()}
   break
  }
  case 'split':even=!!+k;renderGuest();break
  case 'mode':if(+k===0){location.assign('table.html');break}mode=+k;put('mode',mode);renderGuest();break
  case 'person':show(t('Новый гость','Жаңа қонақ'),joinForm(r.n,true));break
  case 'who':if(demo&&D.user(r,k)){me=k;sessionStorage.setItem(templateKey,k);renderGuest()}break
  case 'leave':put('table',0);location.assign('./');break
  case 'call':await command({type:'call',kind:k,...roomArgs(r)});renderGuest();toast(t('Официант получил вызов','Даяшы шақырылды'));break
  case 'confirm':await sendOrder(confirmOrder);break
  case 'again':{
   D.ok(!r,'access')
   const o=state.orders.find(o=>o.number===+k)
   const lines=D.bill(state,[...basket,...o.lines],mode).lines
   basket=lines;save();location.assign('cart.html');break
  }
 }
}
async function guestForm(f,v){
 const r=current()
 if(f.id==='filters'){
  filter={cap:v.cap,stock:!!v.stock,sort:+v.sort};put('filter',filter);modal.close();filtered()
 }
 if(f.id==='join'){
  const n=demo?+v.n:tableNo,prior=me
  if(demo){
   if(!D.table(state,n))await command({type:'open',n})
   if(D.user(D.table(state,n),me))me=uuid()
  }
  try{await command({type:'join',n,key:demo?D.table(state,n).key:key,name:v.name})}
  catch(e){me=prior;throw e}
  if(demo)sessionStorage.setItem(templateKey,me)
  tableNo=n;put('table',n);key='';history.replaceState({},'',location.pathname);modal.close();renderGuest()
 }
 if(f.id==='item'){
  D.ok(itemRev===state.rev,'refresh');price()
  if(r)await command({type:'put',...roomArgs(r),rev:state.rev,item:picked})
  else{
   if(editing>=0)basket[editing]=picked
   else{D.ok(basket.length<60,'empty');basket.push(picked)}
   save()
  }
  modal.close();counts();toast(t('Сохранено в корзине','Себетке сақталды'),page!=='cart')
 }
 if(f.id==='checkout'){
  const b=D.bill(state,r?r.items:basket,r?0:mode)
  confirmOrder={...v,when:+v.when||0,mode:r?0:mode,items:r?[]:basket,...(r?{...roomArgs(r),version:r.version}:{}),type:'order',rev:state.rev,total:b.total,request}
  if(r)show(t('Отправить на кухню?','Асүйге жіберу керек пе?'),`<div class="stack"><p>${labelTable(r.n)} · ${t('Весь заказ','Барлық тапсырыс')} · ${money(b.total)}</p>${shares(r.users,b.lines.map((l,i)=>({...l,by:r.items[i].by})),even)}${demoNote()}${btn('confirm',t('Отправить общий заказ','Ортақ тапсырысты жіберу'),'red')}</div>`)
  else await sendOrder(confirmOrder)
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='query'){search=e.target.value;filtered()}
 if(e.target.closest('#item')){try{price()}catch(err){report(err)}}
})
let startTouch
document.addEventListener('touchstart',e=>{startTouch=e.target.closest('.hero')?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{
 if(!startTouch)return
 const a=e.changedTouches[0],dx=a.clientX-startTouch.clientX
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(a.clientY-startTouch.clientY))setSlide((slide+(dx>0?2:1))%3)
 startTouch=null
},{passive:true})
