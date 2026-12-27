'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const host=$('#app'), modal=$('#modal'), live=!!document.querySelector('meta[name=store-api]')
const WA='77011307222',address='ул. Туркестанская, 2/2',key='pit3:',dbkey=key+'shop'
const nf=new Intl.NumberFormat('ru-RU')
const money=n=>nf.format(n)+' ₸'
const esc=t=>String(t??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
function memory(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
let db=live?null:read(dbkey,Pizza.fresh()),cart=read(key+'cart',{}),faves=read(key+'fav',[]),mode=read(key+'mode','pickup')
let role=live?'guest':'demo',page='menu',sub='',category='pizza',sortBy='normal',draft={},pending=false,focusBefore,notif,dialogProduct=-1,qty=1
const qtySum=(c=cart)=>Object.values(c).reduce((a,n)=>a+n,0)
const sum=()=>Object.entries(cart).reduce((p,[i,n])=>p+db.items[i].price*n,0)
const inventoryCache=new WeakMap()
function rest(){if(db.free)return db.free;if(!inventoryCache.has(db))inventoryCache.set(db,Pizza.available(db));return inventoryCache.get(db)}
const cap=id=>db.items[id].limit??Pizza.capacity(db.items[id],rest())
const df=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Almaty',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
const stamp=t=>df.format(t)
const btn=(action,text,c='',attr='')=>'<button type="button" class="'+c+'" data-do="'+action+'" '+attr+'>'+text+'</button>'
const action=(url,text,c='')=>'<a class="'+c+'" href="#'+url+'">'+text+'</a>'
const notice=s=>'<div class="notice">'+ic('info',18)+'<div>'+s+'</div></div>'
const linkout=(url,text,c='')=>'<a href="'+esc(url)+'" class="'+c+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'
const logo=()=>action('menu','<img src="data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNjQgNjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjMxIiBmaWxsPSIjMDk2MDQ0Ii8+CjxnIHRyYW5zZm9ybT0icm90YXRlKC0xNCAzMiAzMikiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZT0iIzcxMjAxMSIgc3Ryb2tlLXdpZHRoPSIxLjUiPgo8cGF0aCBmaWxsPSIjZmZkZjY0IiBkPSJNMTAgMThRMzIgMyA1NCAxOEwzNCA1NXEtMiA0LTQgMFoiLz4KPHBhdGggZmlsbD0iI2VlOGMyZCIgZD0iTTkgMTVRMzEgMCA1NSAxNWM0IDIgMCAxMS00IDhxLTE5LTEyLTM4IDBjLTUgMy04LTUtNC04WiIvPgo8cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiNmZmRkYTIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIzIiBkPSJNMTMgMTdxMTUtMTAgMjgtNiIvPgo8ZyBmaWxsPSIjZWEzODI0Ij48Y2lyY2xlIGN4PSIyNCIgY3k9IjI2IiByPSI1Ii8+PGNpcmNsZSBjeD0iNDAiIGN5PSIyNSIgcj0iNSIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzkiIHI9IjUiLz48L2c+CjxwYXRoIHN0cm9rZT0iIzE1NzM0NCIgc3Ryb2tlLXdpZHRoPSIzIiBkPSJtMzEgMjEgMi0ybTMgMTQgMy0xbS0xNCAyLTEtMiIvPgo8L2c+PC9zdmc+Cg==" width="52" height="52" alt=""><span><b>pizza</b><strong>i tochka</strong></span>','brand')
const img=(id,cls='')=>'<span aria-hidden="true" class="food '+cls+(id>8?' dip':'')+'" style="background-position:'+(id>8?(id-9)%2*100:id%3*50)+'% '+(id>8?Math.floor((id-9)/2)*100:Math.floor(id/3)*50)+'%"></span>'
const how=()=>'<div class="seg" aria-label="Способ получения">'+['delivery','pickup'].map(k=>btn('mode:'+k,ic(k==='delivery'?'bike':'shop',18)+(k==='delivery'?'Доставка':'Самовывоз'),mode===k?'active':'','aria-pressed="'+(mode===k)+'"')).join('')+'</div>'
function toast(text){const t=$('#toast');if(modal.open)modal.append(t);else document.body.append(t);t.textContent=text;t.classList.add('visible');clearTimeout(notif);notif=setTimeout(()=>t.classList.remove('visible'),3100)}
function dialog(html,cls=''){
 document.body.append($('#toast'))
 focusBefore=modal.open?focusBefore:document.activeElement
 modal.className=cls
 modal.innerHTML=btn('close',ic('x'),'round close','aria-label="Закрыть"')+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;document.body.classList.add('freeze')
}
function shut(){document.body.append($('#toast'));if(modal.open)modal.close();document.body.classList.remove('freeze');dialogProduct=-1}
modal.addEventListener('cancel',ev=>{ev.preventDefault();shut()})
modal.addEventListener('click',e=>{if(e.target!==modal)return;let r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)shut()})
function go(path){if(location.hash!=='#'+path)history.pushState(null,'','#'+path);navigate()}
const priceBtnText=()=>ic('bag',21)+(qtySum()?money(sum()):'Корзина')+'<i>'+qtySum()+'</i>'
function header(){
 return '<header><div class="wrap head">'+logo()+'<span class="divider"></span>'+btn('info',ic('pin',19)+'Шымкент'+ic('down',14),'place')+
 '<nav>'+action('menu','Меню',page==='menu'?'current':'')+btn('info','Доставка и оплата')+action('orders','Мои заказы',page==='orders'?'current':'')+'</nav><div class="rhead">'+
 btn('mobile',ic('menu',25),'mobOnly round','aria-label="Навигация"')+action('cart',priceBtnText(),'basket')+'</div></div></header>'
}
function foot(){
 return '<footer><div class="wrap foot"><div>'+logo()+'<p>Шымкент · '+address+'</p></div><div>'+btn('info','Доставка и оплата')+action('orders','Мои заказы')+linkout('https://www.instagram.com/pizza_i_tochka_/','Instagram ↗')+'</div><div>'+action('team',ic('cook')+' Кабинет команды','pill outline')+(live?'':'<p>Демоверсия · CIDZO</p>')+'</div></div></footer>'
}
function bottom(){
 return '<div class="bnav">'+[['menu','pizza','Меню'],['favorite','heart','Избранное'],['orders','order','Заказы'],['cart','bag','Корзина']].map(([k,g,l])=>action(k,ic(g,22)+(k==='cart'?'<em '+(qtySum()?'':'hidden')+'>'+qtySum()+'</em>':'')+'<span>'+l+'</span>',(page===k||k==='cart'&&page==='checkout'?'on':''))).join('')+'</div>'
}
function info(){
 dialog('<h2 id="diagTitle">Доставка и оплата</h2><h3>Самовывоз</h3><p>Шымкент, '+address+'. Время готовности подтвердит пиццерия.</p>'+linkout('https://2gis.kz/shymkent/search/'+encodeURIComponent('Шымкент Туркестанская 2/2'),'Открыть в 2ГИС ↗','greenlink')+
 '<h3>Доставка</h3><p>'+(db.settings.delivery?money(db.settings.delivery)+' за заказ.':'Стоимость и время доставки уточняйте в пиццерии. В сумму заказа доставка не включена.')+'</p><h3>Подтверждение заказа</h3><p>Заказ принимается только после оплаты и проверки чека. При заказе в WhatsApp дождитесь подтверждения суммы и отправьте чек в чат.</p>'+
 (!live?notice('Демонстрация CIDZO. Платежи и заказы на сайте учебные. Не отправляйте тестовые заказы в пиццерию. Составы и изображения приведены для примера.'):'')+
 '<a class="pill primary full" href="tel:+'+WA+'">'+ic('phone')+'+7 701 130 72 22</a>')
}
function hero(){
 const p=db.items[5]
 if(!p.show||!cap(5))return ''
 let points=Array.from({length:36},(_,i)=>[60+(i%2?52:60)*Math.cos(i*Math.PI/18),60+(i%2?52:60)*Math.sin(i*Math.PI/18)].join(',')).join(' ')
 return '<section class="hero"><img class="heroImg" src="media/hero.webp" fetchpriority="high" alt=""><div class="checker"></div><div class="heroTxt">'+
 '<h1>'+(p.name==='Двойной пепперони'?'Двойной<br>Пепперони':esc(p.name))+'<svg viewBox="0 0 60 52" class="beams" aria-hidden="true"><path d="M5 37Q8 20 19 4 M20 42Q30 30 46 21 M28 51L55 48"/></svg></h1>'+
 '<div class="heroBuy">'+btn('add:5',ic('plus',23)+'В корзину <span>'+money(p.price)+'</span>','pill butter')+
 '<svg class="swirl" viewBox="0 0 144 50" aria-hidden="true"><path d="M3 9 Q16 47 63 33C99 24 76 -2 65 17S96 59 137 7M115 11L139 5 136 27"/></svg></div></div>'+
 '<div class="burst" aria-label="Диаметр 42 см"><svg viewBox="0 0 120 120" aria-hidden="true"><polygon points="'+points+'" fill="currentColor"/></svg><strong>42<span> см</span></strong></div></section>'
}
function heat(id){return id===6||id===8?'<small class="tag spicy">'+ic('chili',16)+(id===6?'Острая':'Среднеострая')+'</small>':''}
function heart(id){return btn('fav:'+id,ic('heart',21),'heart '+(faves.includes(id)?'liked':''),'aria-pressed="'+faves.includes(id)+'" aria-label="В избранное · '+esc(db.items[id].name)+'"')}
function counter(id,n,cls=''){return '<div class="counter '+cls+'">'+btn('less:'+id,ic('minus',18),'','aria-label="Уменьшить"')+'<b>'+n+'</b>'+btn('add:'+id,ic('plus',18),'','aria-label="Увеличить"')+'</div>'}
function quick(id){
 if(!cap(id)) return '<span class="sold">Нет в наличии</span>'
 return cart[id]?counter(id,cart[id]):btn('add:'+id,ic('plus',23),'round add','aria-label="Добавить · '+esc(db.items[id].name)+'"')
}
function product(p){
 return '<article class="product">'+heat(p.id)+heart(p.id)+btn('detail:'+p.id,img(p.id)+'<span class="prodtitle">'+esc(p.name)+'</span><span class="description">'+esc(p.desc)+'</span>','prodinfo')+'<div class="buy"><strong>'+money(p.price)+'</strong><div data-q="'+p.id+'">'+quick(p.id)+'</div></div></article>'
}
function menu(){
 const fav=page==='favorite'
 const items=db.items.filter(p=>p.show&&(fav?faves.includes(p.id):category==='pizza'?p.id<9:p.id>=9))
 if(sortBy==='low')items.sort((a,b)=>a.price-b.price)
 if(sortBy==='high')items.sort((a,b)=>b.price-a.price)
 if(sortBy==='mild')items.sort((a,b)=>+!!heat(a.id)-+!!heat(b.id))
 return (!fav?hero():'')+
 '<div class="bar" id="catalog"><div class="cats">'+[['pizza','Пиццы'],['sauce','Соусы'],['heart','Избранное']].map(([k,label])=>btn('cat:'+k,ic(k,20)+'<span>'+label+'</span>','pill '+((fav?k==='heart':category===k)?'active':''),'aria-label="'+label+'"')).join('')+'</div>'+how()+'</div>'+
 (!db.settings.open?notice('Приём заказов приостановлен. Меню можно посмотреть.'):'')+
 '<div class="sectiontitle"><h2>'+(fav?'Избранное':category==='pizza'?'Пиццы':'Соусы')+'</h2>'+(category==='pizza'&&!fav?'<span class="diam">Все по 42 см</span>':'')+
 '<label class="sort">'+ic('gear',19)+'<span>'+({'normal':'Сортировка','low':'Сначала дешевле','high':'Сначала дороже','mild':'Сначала неострые'})[sortBy]+'</span>'+ic('down',15)+'<select id="sort" aria-label="Сортировка">'+[['normal','По умолчанию'],['low','Сначала дешевле'],['high','Сначала дороже'],['mild','Сначала неострые']].map(([v,label])=>'<option value="'+v+'" '+(v===sortBy?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div>'+
 (items.length?'<div class="grid">'+items.map(product).join('')+'</div>':empty('heart',fav?'Здесь будут любимые блюда':'Пока пусто',fav?'Нажмите на сердечко рядом с пиццей или соусом.':'Выберите другую категорию.'))+
 (!fav&&category==='pizza'&&db.items.slice(9).some(p=>p.show)?'<div class="sectiontitle"><h2>Соусы</h2></div><div class="grid dips">'+db.items.slice(9).filter(p=>p.show).map(product).join('')+'</div>':'')+
 '<div class="disclaimer">'+(!live?'Демо CIDZO · Фотографии и составы примерные. ':'')+'Заказ принимается после оплаты и проверки чека.</div>'
}
function empty(icon,title,subtitle){return '<div class="empty">'+ic(icon,42)+'<h2>'+title+'</h2><p>'+subtitle+'</p>'+action('menu','К меню','pill primary')+'</div>'}
function details(id){
 const p=db.items[id];dialogProduct=id;qty=1
 dialog('<div class="center">'+img(id,'bigfood')+'<h2 id="diagTitle">'+esc(p.name)+'</h2><p>'+(id<9?'42 см · ':'')+esc(p.desc)+'</p></div>'+
 (!live?'<p class="muted small">Изображение и состав для примера. Уточняйте аллергены в пиццерии.</p>':'')+
 (cap(id)?'<div class="line detailbtn">'+counter('modal',1)+btn('take','В корзину · '+money(p.price),'pill primary','id="take"')+'</div>':notice('Сейчас нет в наличии.')),'detail')
}
function cartUpdate(id,n){
 if(n>0&&n>(cart[id]||0)&&n>cap(id))return toast('Недостаточно на складе')
 if(n>0)cart[id]=n;else delete cart[id]
 memory(key+'cart',cart)
 if(page==='cart'){render();return}
 if(!$('.basket'))return
 $('.basket').innerHTML=priceBtnText()
 const badge=$('.bnav em');badge.hidden=!qtySum();badge.textContent=qtySum()
 const area=$('[data-q="'+id+'"]');if(area)area.innerHTML=quick(id)
 if(n&&dialogProduct===-1)toast(db.items[id].name+' · в корзине '+n)
}
function localQuote(){
 const items=Object.keys(cart).map(k=>db.items[k])
 if(!db.settings.open||!items.length||items.some(p=>!p||cart[p.id]>cap(p.id)))return false
 return true
}
function side(){
 let fee=mode==='delivery'?db.settings.delivery:0
 return '<div class="line"><span>Блюда · '+qtySum()+'</span><b>'+money(sum())+'</b></div>'+
 (mode==='delivery'?'<div class="line"><span>Доставка</span><b>'+(fee?money(fee):'Уточняется')+'</b></div>':'')+
 '<div class="line total"><span>'+(mode==='delivery'&&!fee?'Без доставки':'Итого')+'</span><b>'+money(sum()+fee)+'</b></div>'
}
const back=(to,label='Назад')=>action(to,ic('back',17)+label,'back')
function basket(){
 return back('menu','Меню')+'<div class="sectiontitle"><h1>Корзина</h1>'+(qtySum()?btn('clear','Очистить','textbtn'):'')+'</div>'+
 (!qtySum()?empty('bag','Корзина пуста','Добавьте пиццу или соус из меню.'):
 '<div class="twocol"><section><div class="box">'+Object.keys(cart).map(k=>{
 const p=db.items[k];return '<div class="rowitem">'+img(p.id)+'<div><b>'+esc(p.name)+'</b><small>'+(p.id<9?'42 см · ':'')+money(p.price)+' за шт.</small>'+(cap(p.id)<cart[k]?'<small class="warn">Доступно '+cap(p.id)+'</small>':'')+'</div>'+counter(k,cart[k])+'<strong>'+money(cart[k]*p.price)+'</strong>'+btn('remove:'+k,ic('trash',18),'textbtn','aria-label="Убрать"')+'</div>'}).join('')+'</div>'+
 '<h3>Добавить соус</h3><div class="upsell">'+db.items.slice(9).filter(p=>cap(p.id)>0).map(p=>btn('add:'+p.id,img(p.id)+'<span>'+esc(p.name)+'<small>+ '+money(p.price)+'</small></span>'+ic('plus',17),'upsellbtn')).join('')+'</div></section>'+
 '<aside class="box totals">'+how()+side()+notice('Заказ принимается только после оплаты и проверки чека.')+
 (localQuote()?action('checkout','Оформить заказ '+ic('arrow'),'pill primary full'):notice('Проверьте доступность блюд.'))+
 (db.settings.mode==='both'?btn('fastwa',ic('chat')+'Заказать в WhatsApp','pill full outline'):'')+'</aside></div>')
}
const textfield=(label,name,v='',ph='',attr='')=>'<label class="field"><span>'+label+'</span><input name="'+name+'" value="'+esc(v)+'" placeholder="'+esc(ph)+'" '+attr+'></label>'
const radio=(v,g,title,subtitle,pay)=>'<label class="radio"><input type="radio" name="pay" value="'+v+'" '+(pay===v?'checked':'')+'>'+ic(g,23)+'<span><b>'+title+'</b><small>'+subtitle+'</small></span></label>'
const policy=()=>db.settings.mode
function checkout(){
 if(!qtySum())return empty('bag','Корзина пуста','Выберите блюда в меню.')
 if(live&&!db.cards&&draft.pay==='card')draft.pay='manual'
 const pay=policy()==='wa'?'wa':draft.pay&&!(draft.pay==='wa'&&policy()==='system')?draft.pay:live&&!db.cards?'manual':'card'
 return back('cart','Корзина')+'<h1>Оформление</h1><form id="checkout" class="twocol"><section class="box formbox">'+how()+
 (!live?notice('Демо. Используйте вымышленные данные. Карта и чек имитируются. В WhatsApp откроется только черновик.')+btn('autofill','Заполнить тестовыми данными','greenlink'):'')+
 '<div class="fields">'+textfield('Имя','who',draft.who,'Ваше имя','required maxlength="52" autocomplete="off"')+
 textfield('Телефон','phone',draft.phone,'+7 7__ ___ __ __','type="tel" inputmode="tel" required maxlength="25" autocomplete="off"')+'</div>'+
 (mode==='delivery'?textfield('Адрес в Шымкенте','address',draft.address,'Улица, дом, квартира','required minlength="5" maxlength="180"'):'<div class="line address">'+ic('pin')+'Шымкент, '+address+'</div>')+
 '<label class="field"><span>Когда приготовить</span><select name="when">'+['Как можно скорее','Через 30 минут','Через 45 минут','Через 1 час','Через 1,5 часа','Через 2 часа'].map(t=>'<option '+(draft.when===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
 textfield('Комментарий · необязательно','note',draft.note,'Например, позвонить у подъезда','maxlength="240"')+
 '<h3>Способ заказа</h3><div class="radios">'+
 (policy()!=='system'?radio('wa','chat','Через WhatsApp','Готовый текст менеджеру, оплата после согласования',pay):'')+
 (policy()!=='wa'?((!live||db.cards)?radio('card','card',live&&!db.bankTest?'Банковской картой':'Банковской картой · демо',live?'На защищённой странице TipTop Pay':'Тест без номера карты и списаний',pay):'')+radio('manual','order','Перевод и чек','Менеджер сверит поступление оплаты и чек',pay):'')+
 '</div></section><aside class="box totals"><h3>Ваш заказ</h3>'+Object.keys(cart).map(k=>'<div class="line"><span>'+cart[k]+' × '+esc(db.items[k].name)+'</span><b>'+money(cart[k]*db.items[k].price)+'</b></div>').join('')+side()+
 '<div id="payhint"></div>'+notice('Пиццерия примет заказ только после оплаты и проверки чека.')+'<button id="finish" class="pill primary full" type="submit">Продолжить</button></aside></form>'
}
function payLabel(){
 const f=$('#checkout');if(!f)return
 const v=f.elements.pay.value,unknown=mode==='delivery'&&!db.settings.delivery
 $('#finish').innerHTML=v==='wa'?ic('chat')+'Посмотреть текст':v==='card'?'Перейти к оплате':'Создать заявку'
 $('#payhint').innerHTML=unknown?notice('Стоимость доставки согласуется отдельно. В сумму входит только меню.'):''
}
function makeText(data,lines,amount,fee,delivery,id){
 const pre=live?'':'[ДЕМО · НЕ ГОТОВИТЬ]\n'
 return pre+'Здравствуйте, Pizza i Tochka! '+(id?'Заявка №'+id+'.':'Хочу оформить заказ.')+'\n\n'+lines.map(l=>l.name+(l.id<9?' 42 см':'')+' × '+l.qty+' — '+money(l.qty*l.price)).join('\n')+
 '\n\n'+(delivery?'Доставка: '+data.address+'\nСтоимость доставки: '+(fee?money(fee):'уточнить'):'Самовывоз')+'\n'+data.when+'\n'+
 (delivery&&!fee?'Без доставки: ':'Итого: ')+money(amount)+'\n'+data.who+' · '+data.phone+(data.note?'\nКомментарий: '+data.note:'')+'\nПодтвердите, пожалуйста, сумму и способ оплаты.'
}
let waDraft=''
function showWA(text){
 waDraft=text
 dialog('<h2 id="diagTitle">Заказ в WhatsApp</h2><p>Проверьте текст. После оплаты приложите чек в чате.</p><pre>'+esc(text)+'</pre>'+
 (!live?notice('Демо. Откроется чат настоящей пиццерии. Не отправляйте тестовый заказ.'):'')+
 linkout('https://wa.me/'+WA+'?text='+encodeURIComponent(text),ic('chat')+'Открыть WhatsApp','pill full primary')+btn('copy',ic('copy',18)+'Скопировать текст','pill full outline'))
}
function bill(o){
 return '<div class="bill">'+o.lines.map(l=>'<div class="line">'+img(l.id,'tiny')+'<span>'+l.qty+' × '+esc(l.name)+'</span><b>'+money(l.qty*l.price)+'</b></div>').join('')+
 (o.mode==='delivery'?'<div class="line"><span>Доставка</span><b>'+(o.fee?money(o.fee):'Отдельно')+'</b></div>':'')+'<div class="line total"><span>Итого</span><b>'+money(o.total)+'</b></div></div>'
}
const stage=o=>'<span class="status '+o.stage+'">'+Pizza.stages[o.stage]+'</span>'
const method=o=>o.mode==='pickup'?'Самовывоз':'Доставка'
function historyView(){
 return back('menu','Меню')+'<h1>Мои заказы</h1>'+(!db.orders.length?empty('order','Заказов пока нет','Здесь появятся заказы, оформленные на сайте в этом браузере.'):'<div class="list">'+db.orders.map(o=>action('order/'+o.id,'<div><b>№'+o.id+' · '+method(o)+'</b><small>'+stamp(o.stamp)+' · '+money(o.total)+'</small></div>'+stage(o)+ic('next'),'box orderlink')).join('')+'</div>')
}
function detailsOrder(){
 const o=db.orders.find(v=>v.id===+sub);if(!o)return empty('order','Заказ не найден','Проверьте номер и браузер.')
 const seq=['wait','check','queue','oven','ready',...(o.mode==='delivery'?['road']:[]),'done'],i=seq.indexOf(o.stage)
 let controls=''
 if(o.stage==='wait'){
  if(o.pay==='card'){
   controls=live?'<p>Введите данные только на защищённой странице банка. После оплаты мы сверим сумму и статус.</p>'+btn('pay:'+o.id,'Оплатить '+money(o.total),'pill full primary')+btn('verify:'+o.id,'Проверить оплату','pill outline full'):
   '<div class="fakecard"><div class="line"><b>Тестовая карта</b>'+ic('card',30)+'</div><strong>'+money(o.total)+'</strong><span>ДЕМО · БЕЗ СПИСАНИЯ</span></div>'+btn('pay:'+o.id,'Имитировать оплату','pill primary full')+btn('decline','Показать отказ банка','greenlink')+'<p id="decline" class="warn" role="status"></p>'
  }else{
   controls=(o.history.length>1?notice('Чек отклонён. Проверьте данные и отправьте его повторно.'):'')+
   (live?'<p>Согласуйте перевод в WhatsApp и отправьте туда чек. Укажите ниже номер чека для сверки.</p>'+btn('proofchat:'+o.id,ic('chat')+'Написать в WhatsApp','pill outline full')+
   '<form id="proof">'+textfield('Номер отправленного чека','code','','Номер чека','required minlength="2" maxlength="100"')+'<button class="pill primary full">На проверку</button></form>':
   notice('В реальном заказе чек об оплате отправляется в WhatsApp. Здесь можно использовать тестовый чек.')+btn('proof:'+o.id,'Передать тестовый чек','pill primary full'))
  }
  if(!o.invoice)controls+=btn('cancel:'+o.id,'Отменить заявку','textbtn full')
 }else if(o.stage==='check')controls=notice('Заявка на проверке. После подтверждения оплаты и чека кассир передаст заказ на кухню.')
 else if(o.stage==='done'||o.stage==='cancel')controls=btn('repeat:'+o.id,'Повторить заказ','pill primary full')
 const next={check:['cash','Проверить чек на кассе'],queue:['kitchen','Открыть кухню'],oven:['kitchen','Открыть кухню'],ready:o.mode==='delivery'?['courier','Открыть доставку']:['cash','Перейти к выдаче'],road:['courier','Открыть доставку']}
 return back('orders','Мои заказы')+'<h1>Заказ №'+o.id+'</h1><div class="twocol"><section class="box"><div class="line">'+stage(o)+'<span class="muted">'+stamp(o.stamp)+'</span></div>'+controls+
 (!live&&next[o.stage]?'<div class="demoStep">Демо · следующий шаг от лица команды'+action('team/'+next[o.stage][0],next[o.stage][1]+ic('arrow',18),'pill full forest')+'</div>':'')+
 (i<0?'':'<ol class="track">'+seq.map((s,j)=>'<li class="'+(j<i?'done':i===j?'here':'')+'">'+(j<i?ic('check',16):'<i></i>')+(j===0&&i?'Заявка создана':Pizza.stages[s])+'</li>').join('')+'</ol>')+'</section>'+
 '<aside class="box totals"><h3>'+method(o)+'</h3><p>'+esc(o.address||address)+'<br>'+esc(o.when)+'</p>'+bill(o)+'<small>'+(o.pay==='card'?'Карта':'Перевод')+' · '+(o.paid?'Оплачено':'Нет подтверждения')+'</small>'+(o.note?'<p>'+esc(o.note)+'</p>':'')+'</aside></div>'
}
async function api(body){
 const r=await fetch('api/state',{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},cache:'no-store',body:body?JSON.stringify(body):null})
 const d=await r.json()
 if(!r.ok)throw Error(d.error||'Не удалось получить данные')
 return d
}
function receive(d){db=d.state;role=d.role||role}
async function mutate(a){
 if(live){let d=await api(a);receive(d);return d.id}
 const task=()=>{
 const state=read(dbkey,db)
 if(a.type==='new'&&a.rev!==undefined&&state.rev!==a.rev)throw Error('Меню обновилось. Проверьте сумму.')
 const out=Pizza.apply(state,a)
 if(!memory(dbkey,out.state))throw Error('Браузер не сохранил данные. Разрешите хранение данных сайта.')
 db=out.state;return out.id}
 return navigator.locks?await navigator.locks.request(dbkey,task):task()
}
function render(){
 const staffMode=page==='team'
 document.body.classList.toggle('staff',staffMode)
 document.body.classList.toggle('home',page==='menu')
 if(staffMode){host.innerHTML=teamView();const active=$('.teamnav .chosen');if(active&&window.innerWidth<=1010)active.parentElement.scrollLeft=active.offsetLeft-80}
 else{
 const draw={menu,favorite:menu,cart:basket,checkout,orders:historyView,order:detailsOrder}[page]||menu
 const main=$('main.wrap:not(.login)')
 if(main&&$('.head')){
  main.innerHTML=draw()
  $$('header nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+page))
  $('.basket').innerHTML=priceBtnText()
  $('.bnav').outerHTML=bottom()
 }else host.innerHTML=header()+'<main class="wrap">'+draw()+'</main>'+foot()+bottom()
 payLabel()
 }
 document.title=({menu:'Меню',team:'Команда',favorite:'Избранное',order:'Заказ',cart:'Корзина',orders:'Мои заказы',checkout:'Оформление'}[page]||'Пицца 42 см')+' · Pizza i Tochka'
}
function navigate(){
 $('#toast').classList.remove('visible');shut();const path=location.hash.slice(1).split('/')
 page=['menu','favorite','cart','checkout','order','orders','team'].includes(path[0])?path[0]:'menu'
 sub=path[1]||''
 render();window.scrollTo(0,0)
 if(live&&page==='order'&&db.orders.some(o=>o.id===+sub&&o.invoice&&!o.paid))run(()=>checkCard(+sub,true))
}
async function checkCard(id,silent){
 try{await mutate({type:'verify',id});render();toast('Оплата подтверждена банком')}catch(e){if(!silent)throw e}
}
async function run(fn){
 if(pending)return
 try{pending=true;await fn()}catch(err){toast(err.message||'Ошибка. Попробуйте ещё раз.')}
 finally{pending=false}
}
function refreshDraft(){if($('#checkout'))draft=Object.fromEntries(new FormData($('#checkout')))}
async function dispatch(cmd){
 const [act,raw]=cmd.split(':'),id=+raw
 switch(act){
 case 'close':shut();break
 case 'mobile':dialog('<h2 id="diagTitle">Pizza i Tochka</h2><div class="mobilemenu">'+btn('info',ic('pin')+'Шымкент · '+address)+btn('info',ic('bike')+'Доставка и оплата')+action('orders',ic('order')+'Мои заказы')+action('team',ic('cook')+'Кабинет команды')+'</div>');break
 case 'info':info();break
 case 'cat':
  if(raw==='heart')return go('favorite')
  category=raw;if(page!=='menu')return go('menu')
  render()
  if(window.scrollY>$('#catalog').offsetTop-80)$('#catalog').scrollIntoView()
  break
 case 'mode':refreshDraft();mode=raw;memory(key+'mode',mode);render();break
 case 'fav':
  faves=faves.includes(id)?faves.filter(x=>x!==id):[...faves,id]
  memory(key+'fav',faves);if(page==='favorite')render();else $('[data-do="fav:'+id+'"]').outerHTML=heart(id)
  toast(faves.includes(id)?'Добавлено в избранное':'Убрано из избранного');break
 case 'detail':details(id);break
 case 'add':case 'less':{
  const diff=act==='add'?1:-1
  if(raw==='modal'){
   qty=Math.min(99,Math.max(1,qty+diff));$('dialog .counter b').textContent=qty
   $('#take').textContent='В корзину · '+money(qty*db.items[dialogProduct].price)
  }else cartUpdate(id,(cart[id]||0)+diff)
  break}
 case 'take':{const i=dialogProduct;shut();cartUpdate(i,(cart[i]||0)+qty);break}
 case 'remove':cartUpdate(id,0);break
 case 'clear':if(confirm('Очистить корзину?')){cart={};memory(key+'cart',cart);render()}break
 case 'fastwa':draft.pay='wa';go('checkout');break
 case 'autofill':refreshDraft();draft={...draft,who:'Тестовый гость',phone:'+7 700 000 00 00',address:'Учебный адрес, дом 1'};render();break
 case 'pay':
  if(live){const d=await api({type:'pay',id});location.assign(d.url);return}
  await mutate({type:'bank',id,code:'DEMO-'+id});render();break
 case 'decline':$('#decline').textContent='Банк отклонил тестовую оплату. Деньги не списаны. Можно повторить.';break
 case 'proofchat':{const o=db.orders.find(o=>o.id===id);showWA(makeText(o,o.lines,o.total,o.fee,o.mode==='delivery',o.id));break}
 case 'verify':await checkCard(id,false);break
 case 'proof':await mutate({type:'proof',id,code:'TEST-'+id});render();break
 case 'cancel':if(confirm('Отменить заявку?')){await mutate({type:'cancel',id});render()}break
 case 'repeat':{const o=db.orders.find(o=>o.id===id);for(const line of o.lines)if(cap(line.id))cart[line.id]=Math.min((cart[line.id]||0)+line.qty,cap(line.id));memory(key+'cart',cart);go('cart');break}
 case 'copy':try{await navigator.clipboard.writeText(waDraft);toast('Текст скопирован')}catch{const r=document.createRange();r.selectNodeContents($('dialog pre'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Выделено для копирования')}break
 default:await teamAction(act,raw)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b){e.preventDefault();run(()=>dispatch(b.dataset.do));return}
 const a=e.target.closest('a[href^="#"]')
 if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();go(a.hash.slice(1))}
})
document.addEventListener('change',e=>{
 if(e.target.id==='sort'){sortBy=e.target.value;render()}
 if(e.target.name==='pay')payLabel()
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target,d=Object.fromEntries(new FormData(f))
 run(async()=>{
  if(f.getAttribute('id')==='checkout'){
   draft=d
   if(!localQuote())throw Error('Меню обновилось. Проверьте корзину.')
   const fee=mode==='delivery'?db.settings.delivery:0,total=sum()+fee
   if(!/^[78]7\d{9}$/.test(d.phone.replace(/\D/g,'')))throw Error('Введите номер Казахстана с +7')
   if(d.pay==='wa'){
    const lines=Object.entries(cart).map(([k,n])=>({...db.items[k],qty:n}))
    if(!live)Pizza.quote(db,cart,mode)
    showWA(makeText(d,lines,total,fee,mode==='delivery'));return
   }
   const id=await mutate({...d,type:'new',cart,mode,total,rev:db.rev,token:live?crypto.randomUUID():''})
   draft={};cart={};memory(key+'cart',cart);go('order/'+id)
  }else if(f.getAttribute('id')==='proof'){await mutate({type:'proof',id:+sub,code:d.code});render()}
  else await teamSubmit(f,d)
 })
})
async function poll(){
 if(document.hidden||modal.open||pending||!db||page==='checkout'||$('form:focus-within'))return
 try{
 const orig=page; const d=live?await api():{state:read(dbkey,db)}; if(orig!==page||$('form:focus-within'))return
 if(!pending&&!modal.open&&page!=='checkout'&&(db.rev!==d.state.rev||d.role&&role!==d.role)){receive(d);render()}
 }catch{}
}
async function boot(){
 if(live){try{receive(await api())}catch{host.innerHTML='<main class="wrap"><h2>Не удалось загрузить меню</h2><a href="">Обновить</a></main>';return}}
 history.scrollRestoration='manual';window.addEventListener('hashchange',navigate);window.addEventListener('storage',e=>{if(!live&&e.key===dbkey)poll()})
 document.addEventListener('visibilitychange',poll);if(live)setInterval(poll,4500)
 navigate()
}
document.addEventListener('DOMContentLoaded',boot)
