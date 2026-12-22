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
