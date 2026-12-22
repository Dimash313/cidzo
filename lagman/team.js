'use strict'
const admin=role==='admin',cook=role==='kitchen'
let tab=!cook&&location.hash==='#pos'?5:role==='waiter'?1:0,filterIndex=0,find='',revEdit,activeTable
const register=createRegister({
 tr:t,number:o=>o.number,stampTime:n=>date(n,true),day:D.day,mode:o=>o.n?labelTable(o.n):loc(D.modes[o.mode]),
 valid:o=>o.stage!==5,product:p=>loc(p.name),source:o=>o.lines,image:p=>'s'+p.img,
 select,tableLabel:labelTable,visit:n=>D.table(state,n),categories:()=>D.cats.map(loc),limit:20,maxLines:60,maxTable:16,
 primary:'red',light:'light',dark:'black',lines,summary:billLines,
 calculate:x=>D.line(state,x),noteOf:x=>x.comment,lineInfo:details,
 optionForm(p,l){
  const extra=D.extra(p)
  return select('big',t('Порция','Үлес'),[[0,p.weight],[1,t('Большая','Үлкен')+' +'+money(D.sizePrice(p))]],+l.big)+
   (p.cat<5?select('heat',t('Острота','Ащылығы'),[[0,t('Без острого','Ащы емес')],[1,t('Умеренно','Орташа')],[2,t('Остро','Ащы')]],l.heat):'')+
   (extra?check('add',loc(extra[0])+' +'+money(extra[1]),l.add):'')
 },
 optionsOf:(p,f)=>({big:f.get('big')==='1',heat:+f.get('heat'),add:f.has('add'),comment:f.get('posRemark')}),
 afterSend(){filterIndex=0}
})
const tabs=()=>[[t('Заказы','Тапсырыстар'),'order'],[t('Зал','Зал'),'people'],[t('Меню','Мәзір'),'hot'],[t('Аналитика','Талдау'),'grid'],[t('Настройки','Баптаулар'),'filters'],[t('Касса','Касса'),'bag']]
const roleName=()=>admin?t('Управление','Басқару'):cook?t('Кухня','Асүй'):t('Официант','Даяшы')
let acoustic,enabledSound=false,previousEvents
const soundLabel=()=>enabledSound?t('Звук вкл.','Дыбыс қосулы'):t('Включить звук','Дыбысты қосу')
function chime(){
 if(!enabledSound||!acoustic)return
 const osc=acoustic.createOscillator(),gain=acoustic.createGain(),time=acoustic.currentTime
 osc.connect(gain);gain.connect(acoustic.destination)
 osc.frequency.setValueAtTime(630,time);osc.frequency.setValueAtTime(835,time+.11)
 gain.gain.setValueAtTime(.0001,time)
 gain.gain.exponentialRampToValueAtTime(.12,time+.025)
 gain.gain.exponentialRampToValueAtTime(.0001,time+.49)
 osc.start(time);osc.stop(time+.5)
}
function watchQueue(){
 const currentEvents=state.orders.filter(o=>o.stage===0||(!cook&&o.stage===2)).map(o=>'o'+o.number+'-'+o.stage)
 if(!cook)currentEvents.push(...calls().map(c=>'c'+c.at))
 if(previousEvents&&currentEvents.some(k=>!previousEvents.includes(k)))chime()
 previousEvents=currentEvents
}
const age=at=>Math.max(0,Math.floor((Date.now()-at)/60000))+' '+t('мин','мин')
setInterval(()=>$$('[data-age]').forEach(el=>el.textContent=age(+el.dataset.age)),15000)
const topTeam=()=>`<header><div class="wrap row teamtop">${logo}<div class="tools">${demo?'<span class="pill">'+t('Демо','Демо')+'</span>':''}${langBtn()}${btn('sound',icon('bell',16)+soundLabel(),'light','',pressed(enabledSound))}
 <a href="./" class="light">${t('Сайт','Сайт')}</a>${!admin?'<a class="light" href="admin.html">'+t('Панель','Басқару')+'</a>':''}${!cook?'<a class="black" href="kitchen.html">'+t('Кухня','Асүй')+'</a>':''}${role!=='waiter'?'<a class="light" href="waiter.html">'+t('Официант','Даяшы')+'</a>':''}
 ${demo?'':btn('logout',t('Выйти','Шығу'),'light')}</div></div></header>`
function signin(){
 return `<div class="login"><section class="panel stack"><div class="row">${logo}${langBtn()}</div><h1>${roleName()}</h1>
 <form class="stack" id="login">${field('password',t('Пароль сотрудника','Қызметкер құпиясөзі'),'','type="password" autocomplete="current-password" required')}
 <button class="red">${t('Войти','Кіру')} ${icon('right')}</button></form></section></div>`
}
const count=n=>'<span class="count">'+n+'</span>'
const ordersAt=r=>state.orders.filter(o=>o.room===r.key&&o.stage!==5)
const dueAt=r=>ordersAt(r).filter(o=>!o.payment)
const totalAt=r=>dueAt(r).reduce((a,b)=>a+b.total,0)
const calls=()=>state.rooms.flatMap(r=>r.calls.map(c=>({...c,n:r.n})))
const service=k=>k==='help'?t('Зовут официанта','Даяшыны шақырды'):t('Просят счёт','Шот сұрады')
function notifications(){
 const list=calls()
 return list.length?`<div class="stack calls">${list.map(c=>`<div class="row notice"><b>${icon('bell',18)} ${labelTable(c.n)} · ${service(c.kind)} · ${date(c.at)}</b>${btn('served:'+c.n+':'+c.at,t('Обслужено','Орындалды'),'black')}</div>`).join('')}</div>`:''
}
function floor(){
 return `<div class="row subhead"><h3>${t('Карта зала','Зал картасы')}</h3><small>${t('Свободно','Бос')} · ${16-state.rooms.length} / 16</small></div>
 <div class="floor">${Array.from({length:16},(_,i)=>{
  const n=i+1,r=D.table(state,n)
  const ready=r&&ordersAt(r).some(o=>o.stage===2)
  const call=r?.calls[0]
  const status=call?service(call.kind):ready?t('Готово к подаче','Беруге дайын'):r&&ordersAt(r).length&&!totalAt(r)?t('Оплачено','Төленді'):r?money(totalAt(r)):t('Свободен','Бос')
  return btn('table:'+n,`<span class="row"><strong>${labelTable(n)}</strong>${call?icon('bell',18):'<small>'+icon('people',16)+' '+(r?.users.length||0)+'/'+D.capacity(n)+'</small>'}</span>
   <span class="chairs">${Array.from({length:D.capacity(n)},()=>'<i></i>').join('')}</span><span>${status}</span>`,'seat '+(call?'called':ready?'ready':r?'occupied':''))
 }).join('')}</div>`
}
async function tableDialog(n){
 const r=D.table(state,n)
 activeTable=n
 if(!r){show(labelTable(n),`<div class="stack"><p>${t('Мест за столом','Орын саны')} · ${D.capacity(n)}</p>${register.newButton(n)}${btn('open:'+n,icon('qr')+t('Открыть стол и создать QR','Үстелді ашып, QR жасау'),'red')}</div>`);return}
 const os=ordersAt(r),items=dueAt(r).flatMap(o=>o.lines)
 show(labelTable(n),`<div class="stack">
 ${register.newButton(n)}
 <div class="qr"><img id="qr" alt="${t('QR-код меню','Мәзірдің QR коды')} · ${labelTable(n)}" width="176" height="176"><div class="stack"><b>${t('Вход для гостей','Қонақтар үшін')}</b><small>${demo?t('Демо на этом устройстве.','Демо осы құрылғыда.'):t('Код действует до закрытия стола.','Код үстел жабылғанша жарамды.')}</small><a target="_blank" rel="noopener" class="link" id="visit">${t('Открыть меню','Мәзірді ашу')} →</a>
 <a class="link" id="download">${t('Скачать QR','QR жүктеу')} ↓</a></div></div>
 <h3>${t('Гости','Қонақтар')} · ${r.users.length}</h3>${shares(r.users,items,false)}
 ${os.map(o=>`<div class="row"><b>№${o.number}</b>${o.payment?t('Оплачено','Төленді'):stamp(o)}<b>${money(o.total)}</b></div>`).join('')}
 <div class="row total"><b>${t('К оплате','Төлеуге')}</b><b>${money(totalAt(r))}</b></div>
 ${totalAt(r)?btn('settle:'+n+':'+r.key,t('Принять оплату за стол','Үстел төлемін қабылдау'),'black'):''}
 ${r.items.length?`<div class="stack"><b>${t('В корзине стола','Үстел себетінде')}</b>${r.items.map(l=>`<div class="row"><span>${l.qty} × ${esc(loc(l.name))}</span>${btn('discard:'+n+':'+l.uid,icon('close',16),'round',t('Убрать','Алып тастау'))}</div>`).join('')}</div>`:''}
 ${btn('finish:'+n,t('Закрыть стол','Үстелді жабу'),'light')}
 </div>`)
 const url=new URL('table.html',location.href)
 url.searchParams.set('table',n)
 if(!demo)url.searchParams.set('key',r.key)
 // The QR renderer sets inline pixel dimensions. Keep the print canvas offscreen.
 const preview=$('#qr'),canvas=document.createElement('canvas')
 $('#visit').href=url.href
 await window.makeQR(canvas,url.href,{width:650,margin:4,errorCorrectionLevel:'M'})
 if($('#qr')!==preview)return
 const png=canvas.toDataURL()
 preview.src=png
 $('#download').href=png
 $('#download').download='LC-'+n+'.png'
}
function ticketView(o){
 const action=[t('Начать готовить','Дайындауды бастау'),t('Готово','Дайын'),o.mode===1?t('Передать курьеру','Курьерге беру'):t('Выдать','Беру'),t('Доставлен','Жеткізілді')][o.stage]
 const next=admin||(cook&&o.stage<2)||(!cook&&o.stage>=2)
 const ref=o.number+':'+o.stage
 return `<article class="panel stack ticket">
 <div class="row"><h3>№${o.number}</h3>${D.active(o)?`<small data-age="${o.at}">${age(o.at)}</small>`:''}${stamp(o)}</div>
 <div><b>${o.n?labelTable(o.n):loc(D.modes[o.mode])} · ${date(o.at,true)}</b>${o.when?'<p class="notice">'+t('К ','Дайын болу уақыты ')+date(o.when,true)+'</p>':''}
 ${cook||o.n?'':o.counter?'<p>'+esc(o.name)+'</p>':`<p>${esc(o.name)} · <a class="link" href="tel:${o.phone}">${o.phone}</a></p><p>${esc(o.address)}</p>`}</div>
 ${lines(o)}${cook?'':billLines(o)+register.paymentTag(o)}
 ${D.active(o)?`<div class="tools">${next?btn('advance:'+ref,action+icon('right',17),'black'):''}${admin&&!o.payment?btn('cancel:'+ref,t('Отменить','Бас тарту'),'light'):''}</div>`:''}</article>`
}
const noOrders=()=>empty('order',t('Пока нет заказов','Тапсырыстар жоқ'),t('Новые заказы появятся здесь автоматически.','Жаңа тапсырыстар осында көрсетіледі.'),demo?btn('sample',t('Добавить пример','Мысал қосу'),'black'):'')
function ordersPanel(){
 const groups=[D.active,o=>o.stage===2,o=>!D.active(o),()=>true]
 const orders=state.orders.filter(groups[filterIndex])
 return `<div class="tools tabs">${[t('В работе','Орындалуда'),t('Готовы','Дайын'),t('Архив','Мұрағат'),t('Все','Барлығы')].map((l,i)=>btn('filter:'+i,l+count(state.orders.filter(groups[i]).length),'cat','',pressed(i===filterIndex))).join('')}</div>
 <div class="orders">${orders.length?orders.map(ticketView).join(''):filterIndex===0?noOrders():empty('order',t('Здесь пусто','Мұнда бос'))}</div>`
}
function board(){
 const orders=state.orders.filter(o=>o.stage<=1).reverse()
 return `<div class="board">${[0,1].map(i=>{
  const list=orders.filter(o=>o.stage===i)
  return `<section><div class="row subhead"><h3>${i?t('Готовятся','Дайындалуда'):t('Новые','Жаңа')}</h3>${count(list.length)}</div><div class="orders">${list.length?list.map(ticketView).join(''):i===0?noOrders():'<div class="muted">—</div>'}</div></section>`
 }).join('')}</div>`
}
function stats(all=false){
 const done=register.paid(all),total=register.sum(done)
 const boxes=[[all?t('Выручка за всё время','Барлық түсім'):t('Выручка сегодня','Бүгінгі түсім'),money(total)],[t('Средний заказ','Орташа тапсырыс'),money(done.length?Math.round(total/done.length):0)],[t('В работе сейчас','Қазір орындалуда'),state.orders.filter(D.active).length],[t('Занято столов','Бос емес үстелдер'),state.rooms.length+' / 16']]
 const html=`<div class="stats">${boxes.map(([l,v])=>`<div class="panel"><small>${l}</small><h3>${v}</h3></div>`).join('')}</div>`
 if(!all)return html
 const agg=new Map()
 done.flatMap(o=>o.lines).forEach(l=>{const item=agg.get(l.id)||{name:l.name,num:0,amount:0};item.num+=l.qty;item.amount+=l.cost;agg.set(l.id,item)})
 const top=[...agg.values()].sort((a,b)=>b.num-a.num)
 return html+`<div class="columns"><div class="panel stack"><h3>${t('Популярность блюд','Танымал тағамдар')}</h3>
 ${top.map(x=>`<div><div class="row"><b>${esc(loc(x.name))} × ${x.num}</b><b>${money(x.amount)}</b></div><progress value="${x.num}" max="${top[0].num}"></progress></div>`).join('')||'<p>'+t('Данные появятся после оплаты.','Деректер төлемнен кейін көрсетіледі.')+'</p>'}</div>
 <div class="panel stack"><h3>${t('Оплаченные заказы','Төленген тапсырыстар')}</h3>${D.modes.map((m,i)=>`<div class="row"><span>${loc(m)}</span>${count(done.filter(o=>o.mode===i).length)}</div>`).join('')}
 <small>${t('По отметкам об оплате в кассе.','Кассадағы төлем белгілері бойынша.')}</small></div></div>`
}
function menuRows(){
 return state.menu.filter(p=>p.name.join(' ').toLowerCase().includes(find.toLowerCase().trim())).map(p=>`<div class="foodrow"><img src="assets/s${p.img}.webp" alt=""><div><b>${esc(loc(p.name))}</b><small>${loc(D.cats[p.cat])}</small></div><strong>${money(p.price)}</strong>
 ${btn('toggle:'+p.id,p.active?t('В продаже','Сатылымда'):t('Стоп','Тоқтады'),'pill '+(p.active?'phase2':'phase5'),'',pressed(p.active))}
 ${btn('product:'+p.id,icon('edit',18),'round',t('Изменить ','Өзгерту ')+loc(p.name))}</div>`).join('')||t('Ничего не найдено','Ештеңе табылмады')
}
function editor(){
 return `<div class="row subhead">${field('find',t('Поиск по меню','Мәзірден іздеу'),find,'type="search"')}${btn('product:new',icon('plus')+t('Добавить','Қосу'),'black')}</div>
 <div class="panel"><small>${t('Нажмите на статус, чтобы снять блюдо с продажи или вернуть его в меню.','Тағамды сатылымнан алу не мәзірге қайтару үшін күйін басыңыз.')}</small><div id="rows">${menuRows()}</div></div>`
}
function editDish(k){
 const p=state.menu[+k]||{id:state.menu.length,img:0,cat:1,name:['',''],desc:['',''],active:true}
 revEdit=state.rev
 show(t('Карточка блюда','Тағам туралы'),`<form class="stack" id="edit" data-id="${p.id}"><div class="fields">
 ${field('ru','Название · RU',p.name[0],'required maxlength="60"')}${field('kk','Атауы · ҚАЗ',p.name[1],'required maxlength="60"')}
 ${field('price',t('Цена, ₸','Баға, ₸'),p.price,'type="number" min="50" max="999999" required')}
 ${field('weight',t('Порция','Үлес'),p.weight,'required maxlength="18"')}
 ${select('cat',t('Категория','Санат'),D.cats.slice(1).map((c,i)=>[i+1,loc(c)]),p.cat,'wide')}
 ${['Описание · RU','Сипаттама · ҚАЗ'].map((label,i)=>`<label class="field">${label}<textarea maxlength="230" name="d${i}" required>${esc(p.desc[i])}</textarea></label>`).join('')}</div>
 <div class="gallery">${D.initial.map(i=>`<label class="option"><input type="radio" name="img" aria-label="${esc(loc(i.name))}" value="${i.id}" ${p.img===i.id?'checked':''}><span><img src="assets/s${i.id}.webp" alt=""></span></label>`).join('')}</div>
 ${check('active',t('В продаже','Сатылымда'),p.active)}
 <button class="red">${t('Сохранить','Сақтау')}</button></form>`,'editor')
}
function settings(){
 return `<form id="settings" data-rev="${state.rev}" class="panel stack"><h3>${t('Условия заказа','Тапсырыс шарттары')}</h3>
 <div class="fields">${field('fee',t('Доставка, ₸','Жеткізу, ₸'),state.fee,'type="number" min="0" max="30000" required')}
 ${field('free',t('Бесплатно от, ₸','Тегін жеткізу шегі, ₸'),state.free,'type="number" min="0" max="500000" required')}</div>
 ${check('enabled',t('Принимать заказы с сайта','Сайттан тапсырыс қабылдау'),state.enabled)}
 <button class="black">${t('Сохранить','Сақтау')}</button></form>`
}
function renderTeam(){
 document.documentElement.lang=t('ru','kk')
 if(locked){main.innerHTML=signin();return}
 watchQueue()
 const savedSettings=admin&&tab===4&&$('#settings')&&+$('#settings').dataset.rev===state.rev?Object.fromEntries(new FormData($('#settings'))):null
 const focusSearch=document.activeElement?.name==='find'
 const header=heading(roleName(),!cook?register.newButton():demo&&cook?'<small>'+t('Экран кухни','Асүй экраны')+'</small>':'')
 const options=admin?[0,5,1,2,3,4]:[0,5,1]
 const menu=cook?'':`<div class="tools tabs">${options.map(k=>btn('tab:'+k,icon(tabs()[k][1],18)+tabs()[k][0],'cat','',pressed(k===tab))).join('')}</div>`
 const content=cook?board():notifications()+menu+[()=> (admin?stats():'')+ordersPanel(),floor,editor,()=>stats(true),settings,register.dashboard][tab]()
 main.innerHTML=topTeam()+'<div class="wrap work">'+header+content+'</div>'
 if(savedSettings){
  for(const k of ['fee','free'])$('#settings [name='+k+']').value=savedSettings[k]
  $('#settings [name=enabled]').checked=!!savedSettings.enabled
 }
 if(focusSearch&&$('[name=find]'))$('[name=find]').focus()
}
async function teamAction(a,k,v){
 if(a.startsWith('pos')&&!cook)return register.action(a,k,v)
 const r=D.table(state,+k)
 if(a==='settle'){
  if(!r||r.key!==v)throw Error('visit')
  return register.payment(dueAt(r),r)
 }
 if(a==='sound'){
  if(!acoustic)acoustic=new AudioContext()
  await acoustic.resume();enabledSound=!enabledSound;chime();renderTeam();return
 }
 if(a==='logout'){await command({type:'logout'});renderTeam();return}
 if(a==='tab'){tab=+k;history.replaceState(null,'',location.pathname+(tab===5?'#pos':''));renderTeam();return}
 if(a==='filter'){filterIndex=+k;renderTeam();return}
 if(a==='table')return tableDialog(+k)
 if(a==='product')return editDish(k)
 if(a==='open'){await command({type:'open',n:+k});renderTeam();return tableDialog(+k)}
 if(a==='served'){await command({type:'served',n:+k,key:r.key,at:+v})}
 if(a==='finish'){
  if(!r)throw Error('visit')
  if(totalAt(r))throw Error('unpaid')
  show(t('Закрыть стол?','Үстелді жабасыз ба?'),`<div class="stack"><p>${labelTable(+k)} · ${money(totalAt(r))}</p><p>${t('Убедитесь, что гости рассчитались. QR-код перестанет действовать.','Қонақтардың төлегенін тексеріңіз. QR-код жарамсыз болады.')}</p>${btn('end:'+k+':'+r.key,t('Закрыть стол','Үстелді жабу'),'red')}</div>`)
  return
 }
 if(a==='end'){await command({type:'close',n:+k,key:v});modal.close()}
 if(a==='discard'){
  const l=r.items.find(i=>i.uid===v)
  await command({type:'qty',n:r.n,key:r.key,uid:v,old:l.qty,qty:0});renderTeam();return tableDialog(+k)
 }
 if(a==='toggle'){const p=state.menu[+k];await command({type:'save',value:{...p,active:!p.active},rev:state.rev})}
 if(a==='sample'&&demo){
  const s=get('data',D.init()),items=s.menu.filter(p=>p.active).slice(0,2).map(p=>({id:p.id,heat:0,qty:1}))
  const b=D.bill(s,items,2)
  D.apply(s,{type:'order',mode:2,name:t('Пример','Үлгі'),phone:'77000000000',items,total:b.total,rev:s.rev,request:uuid()},{id:'sample',role:'guest'},uuid())
  put('data',s);state=s
 }
 renderTeam()
}
async function teamForm(f,v){
 if(f.id.startsWith('pos')&&!cook)return register.submit(f,v)
 if(f.id==='login')await command({type:'login',password:v.password})
 if(f.id==='edit'){
  await command({type:'save',rev:revEdit,value:{id:+f.dataset.id,img:+v.img,cat:+v.cat,price:+v.price,weight:v.weight,name:[v.ru,v.kk],desc:[v.d0,v.d1],active:!!v.active}})
  modal.close()
 }
 if(f.id==='settings')await command({type:'settings',fee:+v.fee,free:+v.free,enabled:!!v.enabled,rev:+f.dataset.rev})
 renderTeam();if(f.id!=='login')toast(t('Сохранено','Сақталды'))
}
document.addEventListener('input',e=>{if(e.target.name==='find'){find=e.target.value;$('#rows').innerHTML=menuRows()}})
