'use strict'
// Shared catalogue, pricing and state transitions. Money in whole tenge.
const J = (() => {
 const categories=['Всё меню','Бургеры','Донеры','Комбо','Панини','Закуски','Напитки']
 const pictures=['f0','f1','f2','f3','f4','f5','g0','g1','g2','g3','g4','g5','d0','d1','d2','d3','d4','d5']
 const initial=[
 ['f0',1,'Дабл Чиз',2190,'340 г','Две говяжьи котлеты, чеддер, томат, салат, огурчики и фирменный соус','Хит'],
 ['f1',2,'Донер с курицей',1590,'390 г','Курица гриль, томаты, хрустящий салат и чесночный соус в тонком лаваше',''],
 ['f2',5,'Крылышки BBQ',1790,'6 шт.','Куриные крылья в острой глазури BBQ, кунжут и соус ранч','Острое'],
 ['f3',4,'Панини с курицей',1490,'260 г','Чиабатта на гриле, сочная курица, чеддер, салат и помидоры','Новинка'],
 ['f4',3,'Jango Комбо',2990,'1 сет','Дабл Чиз, картофель фри и напиток на выбор','Хит'],
 ['g0',2,'Донер с говядиной',1890,'410 г','Говядина на гриле, маринованные огурцы, лук, томаты и соус в лаваше',''],
 ['f5',1,'Криспи Чикен',1690,'290 г','Двойное куриное филе в хрустящей панировке, салат и белый соус',''],
 ['g1',1,'Классик Чиз',1490,'240 г','Говяжья котлета, чеддер, красный лук, огурчики, горчица и кетчуп',''],
 ['g2',3,'Донер Комбо',2590,'1 сет','Донер с говядиной, картофель фри и напиток на выбор',''],
 ['d4',3,'Чикен Комбо',2390,'1 сет','Криспи Чикен, картофель фри и напиток на выбор',''],
 ['g5',4,'Панини с говядиной',1790,'280 г','Поджаренная чиабатта, ломтики говядины, моцарелла, томаты и базилик',''],
 ['g3',5,'Картофель фри',690,'140 г','Золотистый картофель с морской солью',''],
 ['g4',5,'Наггетсы',1190,'8 шт.','Нежное куриное филе в золотистой панировке с сырным соусом',''],
 ['d5',5,'Картофельные дольки',790,'160 г','Пряные дольки с паприкой, травами и кетчупом',''],
 ['d0',6,'Кола',490,'0,5 л','Охлаждённая кола со льдом',''],
 ['d1',6,'Цитрус и мята',790,'0,5 л','Лимонад с лимоном, свежей мятой и льдом',''],
 ['d2',6,'Клубничный лимонад',890,'0,5 л','Клубника, лимон, свежая мята и лёд','Новинка'],
 ['d3',6,'Американо',590,'0,3 л','Двойной эспрессо с горячей водой','']
 ]
 const excludes={f0:'Огурцы,Томаты,Салат,Сыр',f4:'Огурцы,Томаты,Салат,Сыр',f1:'Томаты,Салат',g0:'Лук,Огурцы,Томаты',g2:'Лук,Огурцы,Томаты',g1:'Лук,Огурцы,Сыр',f3:'Сыр,Салат,Томаты',f5:'Салат',d4:'Салат',g5:'Базилик,Сыр,Томаты',d0:'Лёд',d1:'Лёд,Мята',d2:'Лёд,Мята',g3:'Соль'}
 const menu=initial.map(([id,cat,name,price,weight,desc,tag])=>({id,cat,name,price,weight,desc,tag,img:id,active:true,exclude:excludes[id]||''}))
 const defaults={code:'JANGO10',percent:10,free:5000,fee:600,cash:5,enabled:true}
 const init=()=>({menu:structuredClone(menu),settings:{...defaults},orders:[],balance:0,rev:0})
 const modes=['Доставка','Самовывоз','В зале']
 const flow=m=>['Новый','Принят','Готовится','Готов',...(m===0?['В пути']:[]),'Выдан']
 const status=o=>o.stage===-1?'Отменён':flow(o.mode)[o.stage]
 const finished=o=>o.stage<0||o.stage===flow(o.mode).length-1
 const currency=new Intl.NumberFormat('ru-RU')
 const money=v=>currency.format(v)+' ₸'
 const list=s=>s.split(',').map(a=>a.trim()).filter(Boolean)
 const sides=[['Фри',0],['Дольки',100]]
 const drinks=[['Кола',0],['Цитрус и мята',300],['Клубничный лимонад',400]]
 const sauces=[['Как в меню',0],['Сырный',0],['Чесночный',0],['Острый',0],['Без соуса',0]]
 function choices(p){
  const meal=p.cat===3, snack=p.cat===5, drink=p.cat===6
  const saucesFor=snack?[['Без добавок',0],['Сырный',200],['Чесночный',200],['Острый',200]]:sauces
  return {
   ...(meal?{side:['Гарнир',sides],drink:['Напиток',drinks]}:{}),
   ...(!meal&&!drink&&!snack?{size:['Размер',[['Стандарт',0],['Большой',500]]]}:{}),
   ...(!drink?{sauce:[snack?'Ещё соус':'Соус',saucesFor]}:{}),
   ...(!drink&&!snack?{add:['Добавить',[['Чеддер',250],['Халапеньо',150],['Мясо',550]],true]}:{}),
   ...(p.exclude?{omit:['Убрать',list(p.exclude).map(x=>[x,0]),true]}:{})
  }
 }
 function check(ok,msg='Проверьте выбранные данные'){if(!ok)throw Error(msg)}
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
 function str(s,n,optional=false){
  check(typeof s==='string'&&s.length<=n&&(optional||s.trim().length))
  return s.trim()
 }
 function line(items,l){
  const p=items.find(e=>e.id===l.id)
  check(p&&p.active,'Блюдо недоступно. Обновите корзину.')
  check(int(l.qty,1,30),'Можно выбрать от 1 до 30 порций')
  let unit=p.price
  const details=[],opts={},groups=choices(p)
  for(const key of Object.keys(l.opts||{}))check(Object.hasOwn(groups,key),'Варианты блюда изменились')
  for(const [key,[title,values,multi]] of Object.entries(groups)){
   const pick=l.opts?.[key]??(multi?[]:0)
   const ids=multi?pick:[pick]
   check(Array.isArray(ids)&&ids.length<=values.length&&new Set(ids).size===ids.length)
   for(const id of ids){
    check(int(id,0,values.length-1))
    unit+=values[id][1]
   }
   opts[key]=pick
   if(ids.length)details.push((multi?title+' · ':key==='sauce'&&pick!==4?title+' · ':'')+ids.map(i=>values[i][0]).join(', '))
  }
  return {id:p.id,qty:l.qty,name:p.name,img:p.img,opts,details,unit,cost:l.qty*unit,remark:str(l.remark||'',100,true)}
 }
 function bill(state,basket,mode=0,promo='',spend=false){
  check(Array.isArray(basket)&&basket.length<=40&&int(mode,0,2))
  const {settings:s}=state
  const items=basket.map(l=>line(state.menu,l))
  const sum=items.reduce((n,p)=>n+p.cost,0)
  const code=str(promo,20,true).toUpperCase()
  if(code)check(s.code&&code===s.code&&s.percent>0,'Промокод недействителен')
  const discount=code?Math.floor(sum*s.percent/100):0
  const fee=mode===0&&sum>0&&sum<s.free?s.fee:0
  const used=spend?Math.min(state.balance,Math.floor((sum-discount)*.3)):0
  const earn=Math.floor((sum-discount-used)*s.cash/100)
  return {items,mode,code,sum,discount,fee,used,earn,total:sum-discount-used+fee}
 }
 function slots(mode,now=Date.now()){
  const min=now+60000*(mode===0?45:20)
  const out=[]
  for(let a=Math.ceil(min/1800000)*1800000;a<min+86400000;a+=1800000){
   const h=new Date(a+18000000).getUTCHours()
   if(h>=11&&h<23)out.push(a)
  }
  return out
 }
 function newOrder(state,payload,id,now=Date.now()){
  const b=bill(state,payload.items,payload.mode,payload.code,payload.spend)
  check(b.items.length&&b.total===payload.total&&state.rev===payload.rev,'Меню или сумма изменились. Проверьте заказ ещё раз.')
  check(state.settings.enabled,'Приём заказов приостановлен')
  const phone=str(payload.phone||'',25,true).replace(/\D/g,'')
  const table=b.mode===2?payload.table:0
  if(table||b.mode===2)check(int(table,1,30),'Укажите номер стола от 1 до 30')
  else check(/^[78]7\d{9}$/.test(phone),'Введите номер телефона Казахстана')
  const slot=payload.slot||0
  check(!slot||slots(b.mode,now-60000).includes(slot),'Выберите доступное время')
  const address=b.mode===0?str(payload.address,180):''
  if(b.mode===0)check(address.length>=5,'Укажите улицу и дом')
  return {...b,id,rewardOnPayment:true,stage:0,created:now,updated:now,slot,table,phone:table?'':phone,address,customer:str(payload.customer,40),note:str(payload.note||'',200,true)}
 }
 function counterOrder(state,payload,id,now=Date.now()){
  check(int(payload.n,0,30),'Проверьте номер стола')
  const b=bill(state,payload.items,payload.n?2:1)
  check(b.items.length&&state.rev===payload.rev&&b.total===payload.total,'Меню изменилось. Проверьте заказ заново.')
  return {...b,id,counter:true,earn:0,stage:0,created:now,updated:now,slot:0,table:payload.n,
   phone:'',address:'',customer:str(payload.name||'',40,true)||'Гость',note:str(payload.note||'',200,true)}
 }
 function pay(o,a,who){
  check(who==='admin','Нет доступа к кассе')
  check(o&&o.stage>=0&&!o.payment,'Заказ отменён или уже оплачен')
  check(a.total===o.total&&['cash','kaspi','card'].includes(a.method),'Проверьте сумму и способ оплаты')
  const received=a.method==='cash'?a.received:o.total
  check(int(received,o.total,Number.MAX_SAFE_INTEGER),'Недостаточно наличных')
  o.payment={method:a.method,at:Date.now(),total:o.total,received,change:received-o.total}
  // Earlier versions already issued bonuses on handover.
  return finished(o)&&o.rewardOnPayment?o.earn:0
 }
 function advance(o,action,stamp,who){
  check(stamp===o.stage&&!finished(o),'Статус уже изменился')
  if(action==='cancel'){
    check(!o.payment,'Оплаченный заказ нельзя отменить без возврата')
    check(who==='admin'||(!o.counter&&who==='guest'&&o.stage===0),'Заказ уже принят. Позвоните в Jango.')
    o.stage=-1
  }else{
    check(action==='next'&&(who==='admin'||(who==='kitchen'&&o.stage<=2)),'Недоступное действие')
    o.stage++
  }
  o.updated=Date.now()
  return o.stage<0?o.used:finished(o)&&o.payment?o.earn:0
 }
 function product(x){
  check(typeof x.id==='string'&&/^[a-z0-9-]{1,42}$/.test(x.id)&&pictures.includes(x.img)&&int(x.cat,1,6)&&int(x.price,50,999999),'Проверьте категорию и цену')
  return {id:x.id,img:x.img,cat:x.cat,price:x.price,name:str(x.name,42),desc:str(x.desc,210),weight:str(x.weight,18),tag:str(x.tag||'',15,true),exclude:str(x.exclude||'',100,true),active:!!x.active}
 }
 function settings(x){
  const {percent,fee,free,cash,enabled}=x
  check(int(percent,0,80)&&int(fee,0,20000)&&int(free,0,500000)&&int(cash,0,30),'Проверьте лимиты и проценты')
  const code=str(x.code,20,true).toUpperCase()
  check(!code||/^[A-Z0-9_-]{2,20}$/.test(code),'Код должен содержать латинские буквы или цифры')
  return {percent,fee,free,cash,enabled:!!enabled,code}
 }
 function update(s,a){
  check(a.rev===s.rev,'Меню уже изменилось. Обновите страницу.')
  if(a.type==='settings')s.settings=settings(a.value)
  else if(a.type==='save'){
   const item=product(a.value),i=s.menu.findIndex(e=>e.id===item.id)
   if(i<0){check(s.menu.length<150);s.menu.push(item)}else s.menu[i]=item
  }else throw Error('Неизвестное действие')
  s.rev++
 }
 return {categories,pictures,menu,init,choices,bill,line,int,money,check,advance,product,settings,update,flow,modes,status,finished,slots,newOrder,counterOrder,pay}
})()
if(typeof module!=='undefined')module.exports=J
