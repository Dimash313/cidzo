'use strict'
// Shared staff register. The two restaurants supply their own menu and table adapters.
function createRegister(cfg){
 const {tr,number,stampTime,day,mode,valid,product,calculate,optionForm,optionsOf,
  noteOf,lineInfo,source,categories,limit,maxTable,primary,light,dark}=cfg
 const label=method=>({cash:tr('Наличные','Қолма-қол'),kaspi:'Kaspi QR',card:tr('Карта','Карта')})[method]
 const methods=['cash','kaspi','card']
 const sum=list=>list.reduce((a,o)=>a+o.total,0)
 const paid=(all=false)=>state.orders.filter(o=>o.branch===branch&&valid(o)&&o.payment&&(all||day(o.payment.at)===day(Date.now())))
 const due=()=>state.orders.filter(o=>o.branch===branch&&valid(o)&&!o.payment)
 const find=id=>state.orders.find(o=>number(o)===+id)
 const press=v=>'aria-pressed="'+v+'"'
 const payButton=o=>btn('posPay:'+number(o),tr('Принять оплату','Төлем қабылдау'),dark)
 const newButton=(n=0)=>btn('posNew:'+n,icon('plus',18)+tr('Новый заказ','Жаңа тапсырыс'),primary+' posNew')
 const paidLabel=()=>tr('Оплачено','Төленді')
 const unpaidLabel=()=>tr('К оплате','Төлеуге')
 const paymentTag=o=>!valid(o)?'':o.payment?
  '<div class="posPaid">'+icon('check',17)+paidLabel()+' · '+label(o.payment.method)+' · '+stampTime(o.payment.at)+'</div>':
  '<div class="posAction"><small>'+tr('Не оплачено','Төленбеген')+'</small>'+payButton(o)+'</div>'
 let history=false,allTime=false,query='',draft,settlement,selected
 function breakdown(all=false){
  const orders=paid(all)
  return '<div class="posStats">'+[[tr('Выручка','Түсім'),orders],...methods.map(k=>[label(k),orders.filter(o=>o.payment.method===k)])].map(([name,list])=>
   '<div><small>'+name+'</small><strong>'+money(sum(list))+'</strong><small>'+tr('Заказов','Тапсырыстар')+' · '+list.length+'</small></div>').join('')+'</div>'
 }
 function ledger(){
  const list=history?paid(allTime).sort((a,b)=>b.payment.at-a.payment.at):due()
  const rows=list.filter(o=>[number(o),mode(o),o.name||o.customer||'',o.payment?label(o.payment.method):''].join(' ').toLowerCase().includes(query.trim().toLowerCase().replace(/^№/,'')))
  return rows.map(o=>`<div class="posRow">
   <div><b>№${number(o)} · ${esc(mode(o))}</b><small>${stampTime(o.payment?.at||o.at||o.created)} · ${esc((o.name||o.customer)==='№'+number(o)?tr('С кассы','Кассадан'):o.name||o.customer||'')}</small></div>
   <div class="posDesc">${stamp(o)}<small>${esc(source(o).map(l=>l.qty+' × '+product(l)).join(', '))}</small></div>
   <strong>${money(o.total)}</strong>
   ${o.payment?btn('posView:'+number(o),label(o.payment.method)+' ↗',light):payButton(o)}
   </div>`).join('')||`<div class="posEmpty">${icon('order',32)}<b>${query?tr('Ничего не найдено','Ештеңе табылмады'):history?tr('Пока нет оплат','Төлемдер әлі жоқ'):tr('Нет неоплаченных заказов','Төленбеген тапсырыстар жоқ')}</b>
   <small>${query?tr('Попробуйте другой запрос','Басқа сұрауды қолданып көріңіз'):tr('Здесь появятся заказы с сайта и кассы.','Мұнда сайт пен кассадан келген тапсырыстар көрсетіледі.')}</small></div>`
 }
 function dashboard(){
  return `<section class="posDash"><div class="posBar"><h3>${tr('Выручка по оплатам','Төлемдер бойынша түсім')}</h3>
   <div class="posSwitch">${[tr('Сегодня','Бүгін'),tr('Всё время','Барлық уақыт')].map((l,i)=>btn('posPeriod:'+i,l,'','',press(+allTime===i))).join('')}</div></div>
   ${breakdown(allTime)}
   <div class="panel"><div class="posBar"><div class="posSwitch">${[unpaidLabel()+' · '+due().length,paidLabel()+' · '+paid(allTime).length].map((l,i)=>btn('posList:'+i,l,'','',press(i===+history))).join('')}</div>
   ${field('posQuery','',query,'type="search" aria-label="'+tr('Поиск по заказам','Тапсырыстарды іздеу')+'" placeholder="'+tr('Номер, стол или имя','Нөмір, үстел немесе есім')+'"')}</div>
   <p class="posSub">${history?tr('По дате оплаты','Төлем күні бойынша'):tr('Остаток за всё время','Барлық уақыттағы қалдық')+' · '+money(sum(due()))}</p>
   <div id="posLedger">${ledger()}</div></div>
   <small>${tr('Сотрудник отмечает полученные деньги вручную. Касса не списывает средства и не выдаёт фискальные чеки.','Қызметкер түскен ақшаны қолмен белгілейді. Касса ақша шешпейді және фискалдық чек бермейді.')}</small></section>`
 }
 function newOrder(n){
  draft={n,room:cfg.visit?.(n),diner:'',name:'',note:'',lines:[],query:'',category:0,request:uuid(),rev:state.rev}
  cartDialog()
 }
 function catalog(){
  const list=state.menu.filter(p=>cfg.available(p)&&(!draft.category||p.cat===draft.category)&&product(p).toLowerCase().includes(draft.query.trim().toLowerCase()))
  return list.map(p=>btn('posAdd:'+p.id,`<img src="assets/${cfg.image(p)}.webp" alt=""><span><b>${esc(product(p))}</b><strong>${money(p.price)}</strong></span><i>${icon('plus',16)}</i>`,'posFood',tr('Добавить ','Қосу ')+product(p))).join('')||'<small>'+tr('Нет доступных блюд','Қолжетімді тағам жоқ')+'</small>'
 }
 const draftSum=()=>draft.lines.reduce((a,l)=>a+l.cost,0)
 function cartLines(){
  return draft.lines.map((l,i)=>`<div class="posLine">
   ${btn('posEdit:'+i,`<b>${esc(product(l))} ${icon('edit',14)}</b><small>${esc(lineInfo(l))}</small>`,'posTitle',tr('Изменить ','Өзгерту ')+product(l))}
   <div class="posBar"><div class="posStepper">${btn('posQty:'+i+':-1',icon(l.qty===1?'close':'minus',15),'',tr('Уменьшить','Азайту'))}<b>${l.qty}</b>${btn('posQty:'+i+':1',icon('plus',15),'',tr('Увеличить','Көбейту'),l.qty>=limit?'disabled':'')}</div><b>${money(l.cost)}</b></div>
   </div>`).join('')||`<div class="posEmpty">${icon('bag',26)}<b>${tr('Выберите блюда','Тағам таңдаңыз')}</b><small>${tr('Нажмите на название в заказе, чтобы изменить состав.','Құрамын өзгерту үшін тапсырыстағы атауды басыңыз.')}</small></div>`
 }
 function cartInfo(){
  const users=draft.room?.users||[]
  return `<div class="posSwitch">${[tr('Навынос','Алып кету'),tr('В зале','Залда')].map((l,i)=>btn('posMode:'+i,l,'','',press(!!draft.n===!!i))).join('')}</div>
  ${draft.n?cfg.select('posTable',tr('Стол','Үстел'),Array.from({length:maxTable},(_,i)=>[i+1,cfg.tableLabel(i+1)+(cfg.visit?.(i+1)?tr(' · открыт',' · ашық'):'')]),draft.n):''}
  ${users.length?cfg.select('posDiner',tr('Для кого','Кімге'),[['',tr('На всех','Барлығына')],...users.map(u=>[u.id,u.name])],draft.diner):field('posName',tr('Имя, если нужно','Есімі, қажет болса'),draft.name,'maxlength="40" autocomplete="off"')}
  ${draft.n&&cfg.visit&&!users.length?'<small>'+tr('Без QR и регистрации. Если гости присоединятся, блюда будут общими.','QR және тіркелусіз. Қонақтар қосылса, тағамдар ортақ болады.')+'</small>':''}`
 }
 function cartDialog(review=false){
  show(tr('Новый заказ','Жаңа тапсырыс'),`<div class="posCart ${review?'review':''}">
   <section class="posLeft"><div class="posSearch">${field('posSearch','',draft.query,'type="search" aria-label="'+tr('Найти блюдо','Тағам іздеу')+'" placeholder="'+tr('Найти блюдо','Тағам іздеу')+'"')}
   ${cfg.select('posCategory','',categories().map((l,i)=>[i,l]),draft.category)}</div>
   <div id="posCatalog">${catalog()}</div>
   ${btn('posReview','','posMobile '+primary)}</section>
   <section class="posRight">${btn('posBack','← '+tr('К блюдам','Тағамдарға'),'posMobile '+light)}
   <div id="posInfo">${cartInfo()}</div>
   <div id="posLines">${cartLines()}</div>
   ${field('posNote',tr('Комментарий для кухни','Асүйге ескерту'),draft.note,'maxlength="180" placeholder="'+tr('Например, без лука','Мысалы, пиязсыз')+'"')}
   ${btn('posSend','','posSend '+primary)}</section></div>`,'posDialog')
  $('[name=posCategory]').setAttribute('aria-label',tr('Категория','Санат'))
  updateTotals()
 }
 function updateTotals(){
  for(const id of ['posReview','posSend']){
   const b=$('[data-a="'+id+'"]')
   b.disabled=!draft.lines.length
   b.textContent=(id==='posReview'?tr('К заказу','Тапсырысқа'):tr('На кухню','Асүйге'))+' · '+money(draftSum())
  }
 }
 function changeCart(){
  $('#posLines').innerHTML=cartLines()
  updateTotals()
 }
 function configure(i){
  selected=i
  const line=draft.lines[i],p=state.menu.find(p=>p.id===line.id)
  show(product(line),`<form id="posEdit" class="posForm">${optionForm(p,line)}
   ${field('posRemark',tr('Пожелание повару','Аспазға өтініш'),noteOf(line),'maxlength="100"')}
   <button class="${primary}">${tr('Сохранить','Сақтау')} · ${money(line.cost)}</button>
   ${btn('posDiscardEdit',tr('Назад','Артқа'),light)}</form>`)
 }
 function editValue(){
  const f=$('#posEdit'),line=draft.lines[selected],p=state.menu.find(p=>p.id===line.id)
  return calculate({...line,...optionsOf(p,new FormData(f))})
 }
 function setTable(n){
  draft.n=n;draft.room=cfg.visit?.(n);draft.diner='';draft.name=''
  $('#posInfo').innerHTML=cartInfo()
 }
 async function send(){
  if(!draft.lines.length)return
  if(state.rev!==draft.rev){
   const current=[]
   for(const item of draft.lines){
    try{current.push(calculate(item))}catch{}
   }
   const removed=current.length!==draft.lines.length
   draft.lines=current;draft.rev=state.rev;draft.request=uuid()
   cartDialog(true)
   throw Error(removed?tr('Меню изменилось. Недоступные позиции убраны. Проверьте заказ.','Мәзір өзгерді. Қолжетімсіз тағамдар алынды. Тапсырысты тексеріңіз.'):tr('Меню обновилось. Проверьте состав и сумму.','Мәзір жаңарды. Құрамы мен сомасын тексеріңіз.'))
  }
  const {lines,n,note,name,room,request,diner,rev}=draft
  await command({type:'counter',items:lines,n,note,name,diner,key:room?.key||'',request,rev,total:draftSum()})
  const o=state.orders.find(o=>o.counter&&o.request===request)
  if(!o)throw Error(tr('Проверьте список заказов','Тапсырыстар тізімін тексеріңіз'))
  draft=null;history=false;query=''
  cfg.afterSend();render()
  show(tr('Заказ №','Тапсырыс №')+number(o),`<div class="posForm"><div class="posPaid">${icon('check',18)}${tr('Отправлен на кухню','Асүйге жіберілді')}</div>
  <b>${esc(mode(o))}</b>${cfg.lines(o)}${cfg.summary(o)}
  ${paymentTag(o)}${btn('close',o.payment?tr('Готово','Дайын'):tr('Оплатить позже','Кейін төлеу'),light)}</div>`)
 }
 function payment(orders,room){
  if(!orders.length||orders.some(o=>!o||!valid(o)||o.payment))throw Error(tr('Проверьте статус оплаты','Төлем күйін тексеріңіз'))
  const total=sum(orders),ids=orders.map(number)
  settlement={total,ids,key:room?.key||'',n:room?.n||0}
  const notes=[total,...[1000,2000,5000,10000,20000,50000].filter(v=>v>total)].slice(0,4)
  show(tr('Оплата','Төлем')+' · '+(room?cfg.tableLabel(room.n):'№'+ids[0]),`<form id="posPay" class="posForm">
   <div class="posAmount"><small>${room?ids.map(id=>'№'+id).join(', '):esc(mode(orders[0]))}</small><strong>${money(total)}</strong></div>
   <details class="posDetail"><summary>${tr('Состав заказа','Тапсырыс құрамы')}</summary>${orders.map(o=>cfg.lines(o)+cfg.summary(o)).join('')}</details>
   <fieldset class="posPayMethods"><legend>${tr('Способ оплаты','Төлем тәсілі')}</legend><div class="posSwitch">${methods.map(k=>`<label><input type="radio" name="method" value="${k}" ${k==='cash'?'checked':''}><span>${label(k)}</span></label>`).join('')}</div></fieldset>
   <div id="posCash">${field('received',tr('Получено, ₸','Қабылданды, ₸'),'','inputmode="numeric" pattern="[0-9]+" maxlength="15" required autocomplete="off" placeholder="0"')}
    <div class="posQuick">${notes.map((v,i)=>btn('posTender:'+v,i?money(v):tr('Без сдачи','Дәл сома'))).join('')}</div>
    <output id="posChange" aria-live="polite"></output></div>
   <small id="posDisclaimer"></small>
   <button class="${primary}" disabled>${tr('Подтвердить оплату','Төлемді растау')} · ${money(total)}</button></form>`)
  change()
 }
 function change(){
  const form=$('#posPay'),cash=form.elements.method.value==='cash',input=form.elements.received
  input.disabled=!cash;$('#posCash').hidden=!cash
  const rest=Number(input.value)-settlement.total
  const invalid=cash&&!input.validity.valid
  const bad=rest<0||invalid
  $('#posChange').classList.toggle('short',bad&&!!input.value)
  $('#posChange').textContent=!input.value?tr('Сдача','Қайтарым')+'  —':invalid?tr('Введите целую сумму в тенге','Теңгемен бүтін соманы енгізіңіз'):(bad?tr('Не хватает','Жетіспейді'):tr('Сдача','Қайтарым'))+'   '+money(Math.abs(rest))
  $('#posDisclaimer').textContent=cash?tr('Подтвердите после получения денег.','Ақшаны алған соң растаңыз.'):tr('Сначала проверьте поступление в приложении или на терминале. Здесь сохраняется только отметка об оплате.','Алдымен қолданбада немесе терминалда төлемді тексеріңіз. Мұнда тек төлем белгісі сақталады.')
  $('#posPay button:not([type=button])').disabled=cash&&bad
 }
 function receipt(o){
  const p=o.payment,orders=p.ref?state.orders.filter(x=>x.payment?.ref===p.ref):[o]
  const row=(l,v)=>'<div class="posBar"><span>'+l+'</span><b>'+v+'</b></div>'
  show(paidLabel()+' · '+label(p.method),`<div class="posForm">
   <div class="posAmount"><small>${stampTime(p.at)}</small><strong>${money(p.total)}</strong></div>
   ${orders.map(x=>row('№'+number(x)+' · '+esc(mode(x)),money(x.total))).join('')}
   ${p.method==='cash'?row(tr('Получено','Қабылданды'),money(p.received))+'<div class="posPaid">'+row(tr('Сдача','Қайтарым'),money(p.change))+'</div>':''}
   <small>${tr('Внутренняя запись об оплате. Фискальный чек оформляется отдельно.','Төлемнің ішкі жазбасы. Фискалдық чек бөлек беріледі.')}</small>${btn('close',tr('Готово','Дайын'),dark)}</div>`)
 }
 async function submit(form,v){
  if(form.id==='posEdit'){
   draft.lines[selected]=editValue()
   cartDialog(true);return
  }
  if(form.id!=='posPay')return
  await command({type:'pay',...settlement,id:settlement.ids[0],method:v.method,received:Number(v.received||0)})
  const o=find(settlement.ids[0])
  settlement=null
  render();receipt(o)
 }
 async function action(a,k,v){
  if(a==='posNew')return newOrder(+k)
  if(a==='posAdd'){
   const p=state.menu.find(x=>String(x.id)===k)
   if(draft.lines.length>=cfg.maxLines)throw Error(tr('Достигнут лимит позиций','Тағамдар шегіне жеттіңіз'))
   const line=calculate({id:p.id,qty:1,heat:0})
   const at=draft.lines.findIndex(x=>x.id===p.id&&x.qty<limit&&lineInfo(x)===lineInfo(line)&&x.cost===line.cost*x.qty)
   if(at>=0)draft.lines[at]=calculate({...draft.lines[at],qty:draft.lines[at].qty+1})
   else draft.lines.push(line)
   changeCart()
   $('#posLines').children[at>=0?at:draft.lines.length-1].scrollIntoView({block:'nearest'})
   const card=$('[data-a="posAdd:'+k+'"]')
   if(card&&!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{background:'#d6ebdc'},{background:'#fff'}],350)
   return
  }
  if(a==='posQty'){
   const l=draft.lines[+k],qty=l.qty+Number(v)
   if(!qty)draft.lines.splice(+k,1)
   else draft.lines[+k]=calculate({...l,qty})
   changeCart();return
  }
  if(a==='posDiscardEdit')return cartDialog(true)
  if(a==='posEdit')return configure(+k)
  if(a==='posMode'){if(!!+k!==!!draft.n)setTable(+k?1:0);return}
  if(a==='posReview'||a==='posBack'){$('.posCart').classList.toggle('review',a==='posReview');modal.scrollTop=0;return}
  if(a==='posSend')return send()
  if(a==='posPay')return payment([find(k)])
  if(a==='posView')return receipt(find(k))
  if(a==='posTender'){$('[name=received]').value=k;change();return}
  if(a==='posPeriod'){allTime=!!+k;render()}
  if(a==='posList'){history=!!+k;query='';render()}
 }
 document.addEventListener('input',e=>{
  const {name,value}=e.target
  if(name==='posQuery'){query=value;$('#posLedger').innerHTML=ledger()}
  if(name==='posSearch'){draft.query=value;$('#posCatalog').innerHTML=catalog()}
  if(name==='posName')draft.name=value
  if(name==='posNote')draft.note=value
  if(name==='received'){e.target.value=value.replace(/\s/g,'');change()}
 })
 document.addEventListener('change',e=>{
  const {name,value}=e.target
  if(name==='posTable')setTable(+value)
  if(name==='posCategory'){draft.category=+value;$('#posCatalog').innerHTML=catalog();$('#posCatalog').scrollTop=0}
  if(name==='posDiner')draft.diner=value
  if(name==='method')change()
  if(e.target.form?.id==='posEdit'){
   try{$('#posEdit button:not([type=button])').textContent=tr('Сохранить','Сақтау')+' · '+money(editValue().cost)}
   catch(err){report(err)}
  }
 })
 return {action,submit,dashboard,newButton,payment,paymentTag,paid,sum}
}
