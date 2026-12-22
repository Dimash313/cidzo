'use strict'
// Money and stock are integral. All calendar keys are business days in Kazakhstan.
const D=(()=>{
 const cats=[['Всё меню','Барлығы'],['Рыба','Балық'],['Наборы','Жиынтықтар'],['Гарниры','Гарнирлер'],['Соусы','Тұздықтар'],['Напитки','Сусындар']]
 const modes=[['Самовывоз','Алып кету'],['Доставка','Жеткізу'],['В зале','Залда']]
 const stages=[['Новый','Жаңа'],['Готовится','Дайындалуда'],['Готов','Дайын'],['В пути','Жолда'],['Выдан','Берілді'],['Отменён','Бас тартылды']]
 // First two items use integer 100 g units. A platter also reserves its components.
 const rows=[
 [1,620,100,95,'Сазан','Сазан','Жареные стейки с хрустящей корочкой. Подаём с луком, лимоном и соусом. В рыбе есть кости.','Қытырлақ етіп қуырылған балық кесектері. Пияз, лимон және тұздықпен беріледі. Сүйегі бар.'],
 [1,460,100,68,'Карась','Мөңке','Обжариваем целиком до золотистой корочки. С лимоном, луком и соусом. Есть мелкие кости.','Тұтас күйінде қызарғанша қуырамыз. Лимон, пияз және тұздықпен беріледі. Ұсақ сүйектері бар.'],
 [2,5900,1200,8,'Рыбное плато','Балық табағы','На двоих или троих. Сазан и карась по 500 г, картофель фри 150 г, соус 50 г. В рыбе есть кости.','Екі-үш адамға. 500 г сазан, 500 г мөңке, 150 г фри және 50 г тұздық. Сүйегі бар.'],
 [3,850,150,35,'Картофель фри','Фри картобы','Золотистый картофель с солью и томатным соусом.','Тұз бен қызанақ тұздығы қосылған қуырылған картоп.'],
 [3,990,200,18,'Овощной салат','Көкөніс салаты','Свежие огурцы, томаты, красный лук и зелень.','Балғын қияр, қызанақ, қызыл пияз және көк.'],
 [3,350,180,21,'Лепёшка','Тандыр нан','Круглая лепёшка с кунжутом.','Күнжіт қосылған дөңгелек нан.'],
 [4,250,50,48,'Чесночный соус','Сарымсақ тұздығы','Дополнительная порция сливочного соуса с чесноком и укропом.','Сарымсақ пен аскөк қосылған кілегейлі тұздықтың қосымша үлесі.'],
 [5,500,400,38,'Вишнёвый компот','Шие компоты','Домашний компот из спелой вишни со льдом.','Піскен шиеден жасалған мұз қосылған үй компоты.'],
 [5,700,400,28,'Лимонад с мятой','Жалбызды лимонад','Свежий лимон, мята, газированная вода и лёд.','Балғын лимон, жалбыз, газдалған су және мұз.']]
 const weighted=id=>id===0||id===1
 const menu=rows.map(([cat,price,weight,limit,a,b,c,d],id)=>({id,img:id,cat,price,weight,limit,name:[a,b],desc:[c,d],active:true,days:'1111111'}))
 const recipe={0:5,1:5,3:1,6:1}
 const tables=[2,4,4]
 const init=()=>({menu:structuredClone(menu),orders:[],closedTimes:{},limits:{},sold:{},wallet:{},rev:0,seq:3100,settings:{enabled:true,fee:700,free:8500,cash:5,capacity:3}})
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
 const ok=(v,code='input')=>{if(!v)throw Error(code)}
 function str(x,n,req=true){ok(typeof x==='string'&&x.length<=n&&(!req||x.trim()));return x.trim()}
 const day=(now=Date.now(),offset=0)=>new Date(now+18e6+864e5*offset).toISOString().slice(0,10)
 const start=date=>Date.parse(date+'T00:00:00+05:00')
 const dates=(now=Date.now())=>Array.from({length:7},(_,i)=>day(now,i))
 const weekday=date=>(new Date(date+'T12:00:00Z').getUTCDay()+6)%7
 // Use kitchen completion time as the key. Delivery takes a further 15 minutes.
 const readyKey=(when,mode)=>when-(mode===1?15*6e4:0)
 function load(s){
  const used={}
  for(const o of s.orders)if(o.stage!==5&&o.when){
   const k=readyKey(o.when,o.mode)
   used[k]=(used[k]||0)+1
  }
  return used
 }
 function slots(date,mode,now=Date.now(),s){
  const arr=[],used=s?.load||(s?load(s):{})
  const delay=(mode===1?45:30)*6e4
  const begin=start(date)+12*36e5+delay
  for(let t=begin;t<=start(date)+21*36e5;t+=15*6e4){
   if(!s?.closedTimes?.[readyKey(t,mode)]&&t>=now+delay&&(!s||(used[readyKey(t,mode)]||0)<s.settings.capacity))arr.push(t)
  }
  return arr
 }
 const key=(date,id)=>date+'/'+id
 const limit=(s,p,date)=>s.limits[key(date,p.id)]??(p.days[weekday(date)]==='1'?p.limit:0)
 const rawLeft=(s,p,date)=>!p.active?0:Math.max(0,limit(s,p,date)-(s.sold[key(date,p.id)]||0))
 function remaining(s,p,date,reserved={}){
  const left=id=>Math.max(0,rawLeft(s,s.menu[id],date)-(reserved[id]||0))
  if(p.id!==2)return left(p.id)
  return Math.min(left(2),...Object.entries(recipe).map(([id,n])=>Math.floor(left(id)/n)))
 }
 const listing=s=>s.menu.filter(p=>p.active)
 const sum=lines=>lines.reduce((n,l)=>n+l.cost,0)
 function line(s,item,date){
  ok(int(item.qty,1,30))
  const ids=item.ids||[item.id]
  ok(Array.isArray(ids)&&ids.length===1)
  const id=ids[0]
  ok(int(id,0,s.menu.length-1))
  const p=s.menu[id],units=weighted(id)?(item.units??Math.min(5,remaining(s,p,date))):1
  ok(int(units,1,20),'stock')
  ok(remaining(s,p,date)>=item.qty*units,'stock')
  const price=p.price*units
  const name=p.name.map(n=>n+(weighted(id)?' · '+units*100+' г':''))
  return {id,ids,units,parts:[{id,name}],img:p.img,qty:item.qty,name,
   note:str(item.note||'',120,false),price,cost:price*item.qty}
 }
 function quantities(lines,materials=false){
  const out={}
  const plus=(k,v)=>{out[k]=(out[k]||0)+v}
  for(const l of lines){
   const id=l.ids[0]
   plus(id,l.qty*(l.units||1))
   if(materials&&id===2)for(const [k,n] of Object.entries(recipe))plus(k,n*l.qty)
  }
  return out
 }
 function checkStock(s,lines,date){
  for(const [id,num] of Object.entries(quantities(lines,true)))ok(rawLeft(s,s.menu[id],date)>=num,'stock')
 }
 function bill(s,items,date,mode,balance=0,spend=false){
  ok(Array.isArray(items)&&int(items.length,1,80),'empty');ok(int(mode,0,2))
  const lines=items.map(item=>line(s,item,date))
  checkStock(s,lines,date)
  const subtotal=sum(lines),fee=mode===1&&subtotal<s.settings.free?s.settings.fee:0
  const used=spend?Math.min(balance,Math.floor(subtotal*.3)):0
  return {lines,subtotal,fee,used,total:subtotal+fee-used,earn:Math.floor((subtotal-used)*s.settings.cash/100)}
 }
 function adjust(s,o,sign){
  for(const [id,num] of Object.entries(quantities(o.lines,true))){
   const k=key(o.date,id);s.sold[k]=(s.sold[k]||0)+num*sign
  }
 }
 const active=o=>o.stage<4
 function view(s,who){
  const {role,id}=who
  if(role==='admin'||role==='cashier'){
   const {wallet,...staff}=s
   return {...staff,orders:s.orders.map(({owner,members,...o})=>o)}
  }
  if(role==='kitchen')return {orders:s.orders.filter(o=>o.stage<2).map(({lines,date,when,at,number,n,mode,stage,note})=>({date,when,at,number,n,mode,stage,note,lines:lines.map(({qty,name,note,person,parts})=>({qty,name,note,person,parts:parts.map(({name})=>({name}))}))}))}
  const {menu,settings,rev,limits,sold}=s
  const orders=s.orders.filter(o=>o.owner===id||o.members.includes(id)).map(o=>{
   const {owner,members,payment,request,phone,address,...rest}=o
   return {...rest,paid:!!payment,own:o.owner===id,...(o.owner===id?{phone,address}:{})}
  })
  return {menu,settings,rev,limits,sold,load:load(s),closedTimes:s.closedTimes||{},orders,balance:s.wallet[id]||0}
 }
 function apply(s,a,who,token,now=Date.now()){
  const {role,id}=who,admin=role==='admin',staff=admin||role==='cashier',guest=role==='guest'
  const sync=()=>ok(s.rev===a.rev,'changed')
  const o=s.orders.find(o=>o.number===a.number)
  switch(a.type){
   case 'counter':case 'order':{
    const manual=a.type==='counter'
    ok(manual?staff:guest,'access')
    ok(typeof a.request==='string'&&/^[a-f0-9-]{36}$/.test(a.request))
    const owner=manual?'counter':id
    if(s.orders.some(x=>x.owner===owner&&x.request===a.request))break
    sync()
    ok(manual||s.settings.enabled,'paused')
    const date=manual?day(now):a.date
    ok(dates(now).includes(date),'date')
    if(manual)ok(int(a.n,0,tables.length))
    const mode=manual?(a.n?2:0):a.mode
    ok(manual||int(mode,0,2))
    if(mode===2)ok(int(a.n,1,tables.length))
    const items=a.items
    const b=bill(s,items,date,mode,s.wallet[owner]||0,!manual&&!!a.spend)
    ok(b.total===a.total,'changed')
    if(manual)b.earn=0
    const name=str(a.name||'',40,!manual&&mode!==2)||'№'+(s.seq+1)
    const phone=manual||mode===2?'':str(a.phone,25).replace(/\D/g,'')
    ok(manual||mode===2||/^[78]7\d{9}$/.test(phone),'phone')
    const address=mode===1?str(a.address,160):''
    ok(mode!==1||address.length>=5,'address')
    const when=manual||mode===2?0:a.when
    if(!manual&&mode===2)ok(date===day(now)&&now>=start(date)+12*36e5&&now<start(date)+21*36e5,'closed')
    ok(manual||mode===2||slots(date,mode,now-30000,s).includes(when),'time')
    const order={...b,owner,request:a.request,members:[],group:'',date,when,mode,name,phone,address,n:mode===2?a.n:0,
     note:str(a.note||'',180,false),at:now,number:s.seq+1,counter:manual,stage:0}

    if(b.used)s.wallet[id]-=b.used
    adjust(s,order,1);s.seq++;s.orders.unshift(order);break
   }
   case 'cancel':case 'advance':case 'pay':{
    const item=a.type==='pay'?s.orders.find(x=>x.number===a.id):o
    ok(item&&item.stage!==5,'changed')
    if(a.type==='pay'){
     ok(staff,'access');ok(!item.payment&&a.total===item.total,'paid')
     ok(['cash','card','kaspi'].includes(a.method))
     const received=a.method==='cash'?a.received:item.total
     ok(int(received,item.total,Number.MAX_SAFE_INTEGER),'cash')
     item.payment={method:a.method,received,total:item.total,at:now,change:received-item.total}
    }else{
     ok(active(item)&&a.stage===item.stage,'changed')
     if(a.type==='cancel'){
      ok((staff||guest&&item.owner===id&&item.stage===0)&&!item.payment,'access')
      item.stage=5;adjust(s,item,-1)
      if(item.used)s.wallet[item.owner]=(s.wallet[item.owner]||0)+item.used
     }else{
      ok(admin||role==='kitchen'&&item.stage<2||staff&&item.stage>=2,'access')
      item.stage=item.stage===2&&item.mode!==1?4:item.stage+1
     }
    }
    if(item.stage===4&&item.payment&&!item.rewarded){
     if(item.earn)s.wallet[item.owner]=(s.wallet[item.owner]||0)+item.earn
     item.rewarded=true
    }
    item.updated=now;break
   }
   case 'stock':{
    ok(admin,'access');sync()
    ok(dates(now).includes(a.date)&&int(a.id,0,s.menu.length-1)&&int(a.left,0,999))
    if(a.was!==undefined)ok(rawLeft(s,s.menu[a.id],a.date)===a.was,"changed")
    const k=key(a.date,a.id)
    s.limits[k]=a.left+(s.sold[k]||0);s.rev++;break
   }
   case 'save':{
    ok(admin,'access');sync()
    const p=a.value
    ok(int(p.id,0,s.menu.length)&&p.id<100&&int(p.img,0,menu.length-1)&&int(p.price,50,500000)&&int(p.cat,1,5)&&int(p.weight,1,9999)&&int(p.limit,1,999)&&typeof p.days==='string'&&/^[01]{7}$/.test(p.days))
    ok(p.id>=3||(p.cat===menu[p.id].cat&&p.weight===menu[p.id].weight))
    s.menu[p.id]={id:p.id,img:p.img,cat:p.cat,price:p.price,limit:p.limit,weight:p.weight,days:p.days,active:!!p.active,
     name:[str(p.name[0],60),str(p.name[1],60)],desc:[str(p.desc[0],250),str(p.desc[1],250)]}
    s.rev++;break
   }
   case 'window':{
    ok(admin,'access');sync()
    ok(dates(now).includes(a.date)&&slots(a.date,0,0).includes(a.when)&&a.when>now,'time')
    ok(typeof a.closed==='boolean')
    if(!s.closedTimes)s.closedTimes={}
    if(a.closed)s.closedTimes[a.when]=true
    else delete s.closedTimes[a.when]
    s.rev++;break
   }
   case 'settings':{
    ok(admin,'access');sync()
    const {fee,free,cash,enabled,capacity}=a
    ok(int(capacity,1,40)&&int(fee,0,50000)&&int(free,0,500000)&&int(cash,0,30))
    s.settings={capacity,fee,free,cash,enabled:!!enabled};s.rev++;break
   }
   default:throw Error('access')
  }
 }
 return {init,menu,cats,modes,stages,weighted,tables,rawLeft,readyKey,day,dates,start,slots,weekday,int,ok,sum,limit,remaining,listing,quantities,line,bill,checkStock,active,view,apply}
})()
if(typeof module!=='undefined')module.exports=D

;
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
Object.assign(paths,{
 calendar:'M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM8 2v4m8-4v4M3 10h18M8 14h1m4 0h1m-6 3h1',
 clock:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM12 6v6l4 2',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',home:'M3 11 12 3l9 8v10h-7v-7h-4v7H3Z',
 box:'M3 8l9-5 9 5v9l-9 5-9-5V8Zm0 0 9 5 9-5m-9 5v9M7 5.5l10 5',
 back:'M20 12H4m7-7-7 7 7 7',basket:'M3 9h18l-2 11H5ZM7 9l4-6m6 6-4-6M9 13l.5 3M15 13l-.5 3',
 gift:'M2 8h20v4H2zM4 12v9h16v-9m-8-4v13M12 8Q5 8 5 5C5 1 11 2 12 8Q19 8 19 5C19 1 13 2 12 8',
 sort:'M4 7h16M6 12h12M9 17h6',bolt:'M13 2 4 14h7l-1 8 10-13h-8z'
})
Object.assign(paths,{
 fish:'M2 12C8 3 15 7 18 11L22 8V16L18 13C13 19 7 18 2 12ZM8 7Q12 12 8 17M6 12h.1M10 7l3-3 2 4',
 arrowdown:'M12 3v17m-7-7 7 7 7-7',flame:'M12 2c1 6-6 7-3 12 3-1 5-3 6-7 8 9 2 15-3 15-8 0-11-10 0-20Z',
 sauce:'M2 10h20c-1 12-19 12-20 0Zm4 0c1-5 6-2 8-7l3 7',
 scale:'M3 7h18l-2 13H5L3 7zm5 0C9 1 15 1 16 7m-4 4v4l3-1',
 wave:'M2 8q2 2 5 0t5 0 5 0 5 0M2 13q2 2 5 0t5 0 5 0 5 0M2 18q2 2 5 0t5 0 5 0 5 0'
})
const logo='<a class="logo" href="./"><img src="assets/mark.svg" width="42" height="52" alt=""><span>BURABYTE<small>FISH</small></span></a>'
const dayName=(date,weekday=false)=>kk?(weekday?['Дс','Сс','Ср','Бс','Жм','Сб','Жс'][D.weekday(date)]+', ':'')+Number(date.slice(-2))+' '+['қаң.','ақп.','нау.','сәу.','мам.','мау.','шіл.','там.','қыр.','қаз.','қар.','жел.'][Number(date.slice(5,7))-1]:new Intl.DateTimeFormat(t('ru-KZ','kk-KZ'),{timeZone:'Asia/Almaty',day:'numeric',month:'short',...(weekday?{weekday:'short'}:{})}).format(D.start(date))
const todayText=d=>d===D.day()?t('Сегодня','Бүгін'):d===D.day(Date.now(),1)?t('Завтра','Ертең'):dayName(d,true)
const hh=n=>new Date(n+18e6).toISOString().slice(11,16)
const weight=p=>p.weight+(p.cat===5?' мл':' г')
const pic=(i,extra='')=>`<img src="assets/${i}.webp" alt="" width="480" height="480" ${extra}>`
const demoLine=()=>t('Демо CIDZO · Фото, цены, остатки и время показаны для примера. Заказы в кафе не поступают.','CIDZO демосы · Тағамдар, баға, суреттер мен қалдықтар үлгі ретінде берілген. Тапсырыс кафеге жіберілмейді.')
const heading=(s,extra='')=>`<div class="row heading"><h1>${s}</h1>${extra}</div>`
const menuLink=()=>`<a class="red" href="./#menu">${t('В меню','Мәзірге')} ${icon('right',19)}</a>`
const empty=(ic,title,txt='',extra='')=>`<div class="empty panel"><i>${icon(ic,33)}</i><h3>${title}</h3>${txt?'<p>'+txt+'</p>':''}${extra}</div>`
const field=(name,label,v='',attrs='',cls='')=>`<label class="field ${cls}">${label}<input name="${name}" value="${esc(v)}" ${attrs}></label>`
const options=(items,val)=>items.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')
const select=(name,label,items,val,cls='')=>`<label class="field ${cls}">${label}<select name="${name}">${options(items,val)}</select></label>`
const check=(name,label,on=false)=>`<label class="tick"><input name="${name}" type="checkbox" ${on?'checked':''}>${label}</label>`
const labelDay=d=>D.dates().slice(0,2).includes(d)?todayText(d)+', '+dayName(d):dayName(d,true)
const langBtn=()=>btn('lang',t('RU','ҚАЗ')+icon('down',15),'lang',t('RU · Қазақша','ҚАЗ · Русский'))

const navItems=()=>[['index','./#menu',t('Меню','Мәзір'),'grid'],['catch','catch.html',t('В наличии','Қолда бар'),'fish'],['delivery','delivery.html',t('Доставка','Жеткізу'),'car'],['orders','orders.html',t('Мои заказы','Тапсырыстарым'),'order']]
const address=()=>t('Щучинск, Боровская, 105','Щучинск, Боровская көшесі, 105')
const tel='<a class="call" href="tel:+77028213100">'+icon('phone',18)+'<span>+7 702 821 31 00</span></a>'
const staffLink=()=>'<a href="admin.html">'+t('Сотрудникам','Қызметкерлерге')+icon('right',16)+'</a>'
const directions='https://2gis.kz/kokshetau/firm/70000001110409329'
const link=(url,txt,cl='light',ic='right')=>`<a href="${url}" class="${cl}">${txt}${ic?icon(ic):''}</a>`
const leftText=(id,n)=>D.weighted(id)?(n<10?n*100+' г':(n/10).toLocaleString(kk?'kk-KZ':'ru-RU')+' кг'):n+t(' шт.',' дана')
const unit=p=>D.weighted(p.id)?'100 г':weight(p)
const avail=(s,p,d)=>D.remaining(s,p,d)
const nextSlot=(s,d,m=0)=>D.slots(d,m,Date.now(),s)[0]
function head(page,amount=0,hasFav=false){
 return `<div class="wrap bar">${logo}<nav>${navItems().map(([id,url,l])=>`<a href="${url}" ${id===page?'aria-current="page"':''}>${l}</a>`).join('')}</nav>
 <div class="tools">${langBtn()}${btn('favorites',icon('heart',21),'round '+(hasFav?'liked':''),t('Избранное','Таңдаулылар'))}<a class="red basket" href="cart.html" aria-label="${t('Корзина','Себет')} · ${amount}">${icon('bag',19)}<span>${t('Корзина','Себет')}</span>${amount?'<b>'+amount+'</b>':''}</a>${btn('nav',icon('menu',24),'round burger',t('Разделы','Бөлімдер'))}</div></div>`
}
function foot(demo){
 return `<div class="wrap foot"><div class="footrow">${logo}<a href="${directions}">${address()}</a>${tel}<a href="https://www.instagram.com/burabyte_fish/">Instagram ↗</a>${staffLink()}</div><div class="fine">${demo?demoLine():'Burabyte Fish · Щучинск'}</div></div>`
}
function tile(p,d,s,favs,i=0,pre=false){
 const left=avail(s,p,d),liked=favs.includes(p.id),name=esc(loc(p.name))
 const alt=left?t('Осталось ','Қалды ')+leftText(p.id,left):t('Закончилось','Таусылды')
 return `<article class="tile ${!left?'sold':''}">
 <button class="dish" type="button" data-a="pick:${p.id}" aria-label="${name}"><img ${i>2?'data-src':'src'}="assets/${p.img}.webp" width="506"  height="334" alt="" ${i>2?'loading="lazy"':''} decoding="async" fetchpriority="low"></button>
 <div class="chips">${p.id<3||!left?'<span class="stockChip">'+(left?'<i class="dot"></i>':'')+alt+'</span>':''}</div>
 ${btn('fav:'+p.id,icon('heart',21),'love round '+(liked?'liked':''),t('Избранное','Таңдаулылар')+' · '+loc(p.name),pressed(liked))}
 <div class="tileBody">
 <div class="row"><h3><button type="button" data-a="pick:${p.id}">${name}</button></h3><small>${p.id<2?t('на вес','салмақпен'):weight(p)}</small></div>
 <p>${esc(loc(p.desc))}</p>
 <div class="row price"><b>${money(p.price)}${D.weighted(p.id)?'<small> / 100 г</small>':''}</b>
 ${left?btn((p.id<2?'pick:':'add:')+p.id,(p.id<2?t('Выбрать','Таңдау'):'')+icon('plus',19),'quick '+(p.id<2?'choose':''),(p.id<2?t('Выбрать ','Таңдау '):t('Добавить ','Қосу '))+loc(p.name)):btn('watch:'+p.id,icon('bell',17)+t('Сообщить','Хабарлау'),'smallBtn')}</div></div></article>`
}
function cards(s,d,f,favs,pre=false){
 const q=f.q.toLowerCase().trim()
 const list=D.listing(s).filter(p=>(!f.cat||p.cat===f.cat)&&(!f.only||avail(s,p,d))&&[...p.name,...p.desc].join(' ').toLowerCase().includes(q))
 if(f.order)list.sort((a,b)=>(a.price-b.price)*(f.order===1?1:-1))
 return (pre?list.slice(0,3):list).map((p,i)=>tile(p,d,s,favs,i,pre)).join('')||empty('search',t('Таких блюд пока нет','Мұндай тағам әлі жоқ'),'',btn('reset',t('Сбросить фильтры','Сүзгіні тазалау'),'light'))
}
function cats(f){
 return D.cats.map((c,i)=>btn('cat:'+i,icon(['grid','fish','hot','salad','sauce','drink'][i],19)+loc(c),'cat','',pressed(f.cat===i))).join('')
}
const switchDay=d=>btn('date',icon('calendar',17)+'<span class="longDate">'+labelDay(d)+'</span><span class="shortDate" aria-hidden="true">'+(d===D.day()?t('Сегодня','Бүгін'):d.slice(-2)+'.'+d.slice(5,7))+'</span>'+icon('down',14),'day',labelDay(d))
const hero=()=>`<section class="hero">
 <picture><source media="(max-width:720px)" srcset="assets/phone.webp"><img src="assets/hero.webp" width="1460" height="973" fetchpriority="high" alt="${t('Жареный сазан с лимоном, луком и укропом','Лимон, пияз және аскөкпен қуырылған сазан')}"></picture>
 <div class="heroInner">
 <div class="eyebrow">${icon('pin',16)} Щучинск <i></i> ${t('Ежедневно','Күн сайын')} 12:00 – 21:00</div>
 <h1>${t('Жареная','Қуырылған')}<br><em>${t('рыба','балық')}</em></h1>
 <p>${t('Сазан и карась с хрустящей корочкой. Жарим под заказ и доставляем по Щучинску.','Қытырлақ сазан мен мөңке. Тапсырыс бойынша қуырып, Щучинск ішінде жеткіземіз.')}</p>
 <div class="heroActions"><a href="#menu" class="red">${t('Выбрать рыбу','Балық таңдау')}${icon('arrowdown',19)}</a><a class="now" href="catch.html"><i class="dot"></i>${t('Что в наличии','Қолда не бар')}</a></div>
 </div><div class="seal" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="arc" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs><circle cx="60" cy="60" r="58" fill="#101211" fill-opacity=".86" stroke="currentColor"/><circle cx="60" cy="60" r="37" fill="none" stroke="currentColor" opacity=".6"/><text fill="currentColor" font-size="10.8" font-weight="700" letter-spacing="2.2"><textPath href="#arc" textLength="282">BURABYTE FISH • BURABYTE FISH • </textPath></text></svg><img src="assets/mark.svg" width="42" height="54" alt=""></div>
 </section>`
const menuTop=(s,d,f)=>`<div class="menurow" id="menu"><h2>${t('Наше меню','Біздің мәзір')}</h2><div class="menutools">${switchDay(d)}
 ${btn('search',icon('search',21),'round',t('Поиск','Іздеу'),pressed(!!f.q))}
 ${btn('filters',icon('filters',21),'round',t('Фильтры','Сүзгілер'),pressed(!!f.order||f.only))}</div></div>
 <div id="searchBox" ${!f.q?'hidden':''}><label class="search">${icon('search',19)}<input id="query" type="search" value="${esc(f.q)}" placeholder="${t('Искать по названию или составу','Атауы не құрамы бойынша іздеу')}" aria-label="${t('Поиск','Іздеу')}">${btn('erase',icon('close',17),'',t('Закрыть','Жабу'))}</label></div>
 <div class="browse"><div class="categories">${cats(f)}</div><a class="time" id="ready" href="catch.html">${ready(s,d)}</a></div>`
function ready(s,d){
 const at=nextSlot(s,d)
 return icon('clock',17)+(s.settings.enabled?(at?t('Самовывоз с ','Алып кету ')+hh(at):t('Все часы заняты','Бос уақыт жоқ')):t('Приём приостановлен','Уақытша жабық'))
}
function storefront(s,d,f,favs,pre=false){
 return hero()+'<div id="browse">'+menuTop(s,d,f)+'<div class="grid" id="grid">'+cards(s,d,f,favs,pre)+'</div></div>'
}

;
'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const page=document.body.dataset.page,staff=['admin','cashier','kitchen'].includes(page),role=staff?page:'guest'
const demo=$('[name=app-mode]').content==='demo',prefix='burabyte.1.'+(demo?'demo.':'live.')
const main=$('main'),modal=$('#modal'),uuid=()=>crypto.randomUUID()
const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??fallback}catch{return fallback}}
const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v))
kk=get('kk',false)
let me=demo?(sessionStorage.getItem(prefix+'person')||get('me','')||uuid()):''
if(!staff&&demo){
 if(!get('me'))put('me',me)
 sessionStorage.setItem(prefix+'person',me)
}
let state=D.view(D.init(),{role,id:me}),busy=false,locked=!demo&&staff,serial=0,toastTimer
const errors={
 closed:['Заказ в зале доступен с 12:00 до 21:00.','Залда тапсырыс 12:00 мен 21:00 аралығында қолжетімді.'],
 input:['Проверьте введённые данные','Енгізілген деректерді тексеріңіз'],stock:['На выбранную дату не хватает продуктов. Проверьте вес и количество.','Үлес жеткіліксіз. Қалдық пен санын тексеріңіз.'],
 changed:['Данные изменились. Проверьте заказ ещё раз.','Деректер өзгерді. Тапсырысты қайта тексеріңіз.'],
 phone:['Введите номер Казахстана, например +7 700 000 00 00','Қазақстан нөмірін енгізіңіз, мысалы +7 700 000 00 00'],
 address:['Уточните улицу и номер дома','Көше мен үй нөмірін көрсетіңіз'],paused:['Приём заказов временно закрыт','Тапсырыс қабылдау уақытша жабық'],
 time:['Выберите доступное время получения','Қолжетімді уақытты таңдаңыз'],date:['Выберите другую дату','Басқа күнді таңдаңыз'],
 empty:['Выберите от 1 до 80 позиций','1–80 тағам таңдаңыз'],host:['Оформляет организатор','Ұйымдастырушы рәсімдейді'],
 paid:['Проверьте сумму. Заказ мог быть оплачен ранее.','Соманы тексеріңіз. Тапсырыс бұрын төленген болуы мүмкін.'],
 auth:['Проверьте пароль','Құпиясөзді тексеріңіз'],access:['Действие недоступно','Әрекет қолжетімсіз'],
 cash:['Проверьте полученную сумму','Түскен соманы тексеріңіз'],offline:['Нет связи с сервером','Сервермен байланыс жоқ']
}
const message=e=>Object.hasOwn(errors,e.message)?loc(errors[e.message]):e.message
function toast(msg,go=false){
 const el=$('#toast');clearTimeout(toastTimer)
 el.innerHTML=esc(msg)+(go?' <a href="cart.html">'+t('К корзине','Себетке')+' →</a>':'')
 el.classList.add('on');toastTimer=setTimeout(()=>el.classList.remove('on'),3300)
}
function report(e){
 if(modal.open){const box=$('#modal .alert');box.hidden=false;box.textContent=message(e)}
 else toast(message(e))
}
function show(title,body,cls=''){
 modal.className=cls
 modal.innerHTML=`<div class="row modhead"><h2 id="modalTitle">${esc(title)}</h2>${btn('close',icon('close'),'round',t('Закрыть','Жабу'))}</div>${body}<div class="alert" role="alert" hidden></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const noteDemo=()=>demo?'<p class="notice">'+t('Демо на этом устройстве. Используйте вымышленные данные. Заказ не поступит в кафе.','Осы құрылғыдағы демо. Ойдан шығарылған деректерді пайдаланыңыз. Тапсырыс кафеге жіберілмейді.')+'</p>':''
const stamp=o=>`<span class="status s${o.stage}">${loc(D.stages[o.stage])}</span>`
const modeLabel=o=>o.n?t('Стол ','Үстел ')+o.n:loc(D.modes[o.mode])
function lines(o){
 return '<div class="lines">'+o.lines.map(l=>`<div><div class="row"><b>${l.qty} × ${esc(loc(l.name))}</b>${role==='kitchen'?'':'<b>'+money(l.cost)+'</b>'}</div>
 ${l.person?'<strong class="green">'+esc(l.person)+'</strong>':''}
 ${l.parts.length>1?'<small>'+l.parts.map(i=>esc(loc(i.name))).join(' · ')+'</small>':''}
 ${l.note?'<p class="notice">'+esc(l.note)+'</p>':''}</div>`).join('')+(o.note?'<p class="notice">'+esc(o.note)+'</p>':'')+'</div>'
}
const priceRow=(l,v,c='')=>`<div class="row ${c}"><span>${l}</span><b>${money(v)}</b></div>`
const summary=b=>`<div class="sums">${b.mode===1?priceRow(t('Доставка','Жеткізу'),b.fee):''}${b.used?priceRow(t('Бонусы','Бонустар'),-b.used,'green'):''}${priceRow(b.payment||b.paid?t('Оплачено','Төленді'):t('Итого','Барлығы'),b.total,'grand')}</div>`
async function api(a){
 let r
 try{r=await fetch('/api/'+(a?'action':'state')+'?role='+role,{cache:'no-store',...(a?{method:'POST',headers:{'Content-Type':'application/json','X-Burabyte':'1'},body:JSON.stringify(a)}:{})})}catch{throw Error('offline')}
 const result=await r.json()
 if(result.locked){locked=true;modal.close();render();return result}
 if(!r.ok)throw Error(result.error||'input')
 return result
}
async function command(a,actor=me){
 if(busy)throw Error('changed')
 busy=true;serial++
 try{
  if(demo){
   const save=()=>{
    const raw=get('state',D.init())
    D.apply(raw,a,{role,id:actor},uuid())
    put('state',raw)
    state=D.view(raw,{role,id:actor})
   }
   if(navigator.locks)await navigator.locks.request(prefix+'state',save)
   else save()
  }else{
   const data=await api(a)
   if(data.locked){if(a.type!=='logout')throw Error('access');return}
   state=data;locked=false;me=data.me
  }
 }finally{busy=false}
}
async function refresh(force=false){
 if(busy)return
 const ticket=++serial
 try{
  const next=demo?D.view(get('state',D.init()),{role,id:me}):await api()
  if(ticket!==serial||next.locked)return
  const changed=force||locked||JSON.stringify(next)!==JSON.stringify(state)
  state=next;me=next.me||me;locked=false
  if(changed)render()
  if(!staff)notifyStock()
  $('#offline').hidden=true
 }catch(err){
  if(locked&&staff&&!force)return
  $('#offline').hidden=false
  if(force)main.innerHTML=empty('clock',loc(errors.offline),'',btn('retry',t('Повторить','Қайталау'),'red'))
  if(err.message!=='offline')console.error(err)
 }
}
async function shareQr(link,name){
 const image=$('#qr')
 if(!image)return
 const canvas=document.createElement('canvas')
 await window.makeQR(canvas,link,{width:720,margin:4,errorCorrectionLevel:'M',color:{dark:'#101010'}})
 if($('#qr')!==image)return
 image.src=canvas.toDataURL()
 $('#download').href=image.src;$('#download').download=name+'.png'
}

;
// Sample orders live only in the public demo. Never inserted into SQLite.
function exampleDay(){
 const s=D.init()
 const now=Date.now(),date=D.day(now)
 for(const [i,name,items,stage] of [
  [0,'Арман',[[0],[8]],4],[1,'Айнур',[[1],[3],[8]],4],[2,'Дана',[[0],[6],[4]],2],[3,'Тимур',[[2],[8]],1],
  [4,'Алия',[[0],[1],[6],[8]],0]
 ]){
  const at=now-(5-i)*5*60e3
  const b=D.bill(s,items.map(ids=>({ids,qty:1})),date,0)
  const number=++s.seq,group=''
  if(i===3)b.lines[0].note='Без зелени'
  const when=i<3?0:D.slots(date,0)[i===4?2:0]||D.start(date)+20.75*36e5
  s.orders.unshift({...b,at,date,when,mode:0,name,stage,number,group,members:[],owner:'example',request:uuid(),counter:!when,n:0,note:'',phone:'',address:'',
   ...(i<2?{payment:{method:i?'card':'cash',at,total:b.total,received:b.total,change:0},rewarded:true}:{})})
  for(const [id,qty] of Object.entries(D.quantities(b.lines,true))){
   const key=date+'/'+id
   s.sold[key]=(s.sold[key]||0)+qty
  }
 }
 return s
}
if(demo&&!get('state'))put('state',exampleDay())

;
'use strict'
const filter={q:'',order:0,cat:0,only:false}
const defDay=()=>D.slots(D.day(),0).length?D.day():D.day(Date.now(),1)
let date=get('day',defDay()),favorites=get('fav',[]),mode=get('mode',0),n=get('table',1),request=uuid(),picked
const table=Number(new URLSearchParams(location.search).get('table'))
if(D.int(table,1,D.tables.length)){mode=2;n=table;date=D.day();put('mode',2);put('table',n);put('day',date)}
const personal=()=>get('items',[])
let form=demo?{name:'Алия',phone:'+7 700 000 00 00',address:'Пример, дом 7',note:''}:{name:'',phone:'',address:'',note:''}
const slotPref=get('time',null)
if(slotPref&&slotPref.mode===mode&&slotPref.date===date)form.when=slotPref.when
const save=items=>{request=uuid();put('items',items)}
const daySwitch=()=>btn('date',icon('calendar',17)+labelDay(date)+icon('down',15),'day')
const step=(qty,key,max=30,min=0)=>`<div class="step">${btn('qty:'+key+':-1',icon(qty===1&&!min?'close':'minus',17),'',t('Уменьшить','Азайту'),qty<=min?'disabled':'')}<b>${qty}</b>${btn('qty:'+key+':1',icon('plus',17),'',t('Увеличить','Көбейту'),qty>=max?'disabled':'')}</div>`
function frame(){
 const count=personal().reduce((s,l)=>s+l.qty,0)
 $('header').innerHTML=head(page,count,favorites.length)
 $('footer').innerHTML=foot(demo)
 const short=[...navItems(),['cart','cart.html',t('Корзина','Себет'),'bag']]
 $('#dock').innerHTML=short.map(([id,url,l,ic])=>`<a href="${url}" ${id===page?'aria-current="page"':''}>${icon(ic,21)}${id==='cart'&&count?'<b>'+count+'</b>':''}${id==='orders'?t('Заказы','Тапсырыс'):id==='catch'?t('Наличие','Қалдық'):l}</a>`).join('')
 $('#groupbar').innerHTML=mode===2?`<div class="tablebar">${t('Заказ за стол №','Үстелге тапсырыс №')}${n} ${btn('leave',t('Выйти','Шығу')+icon('close',15))}</div>`:''
}
function syncLocal(){
 favorites=get('fav',[]);mode=get('mode',0);n=get('table',1);date=get('day',date);kk=get('kk',kk)
 render()
}
function guestFields(x,required=true,len=180){
 return field('name',t('Ваше имя','Атыңыз'),x.name,'maxlength="40" autocomplete="given-name" '+(required?'required':''))+
 (required?field('phone',t('Номер телефона','Телефон нөмірі'),x.phone,'type="tel" required placeholder="+7 700 000 00 00" maxlength="25" autocomplete="tel"'):'')+
 field('note',t('Пожелания','Тілектер'),x.note,'maxlength="'+len+'"')
}
function delivery(){
 const s=state.settings
 return heading(t('Доставка и самовывоз','Жеткізу және алып кету'))+`<div class="columns equal"><section class="panel stack"><h3>${icon('car',24)} ${t('По Щучинску','Щучинск бойынша')}</h3>
 ${priceRow(t('Доставка','Жеткізу'),s.fee)}${priceRow(t('Бесплатно при заказе от','Тегін жеткізу шегі'),s.free)}
 <p>${t('Выберите время получения на ближайшие семь дней. Расчёт учитывает очередь на кухне и 15 минут на дорогу.','Алдағы жеті күнге алу уақытын таңдаңыз. Асүйдің жүктемесі мен жолға 15 минут ескеріледі.')}</p>
 <h3>${t('Оплата при получении','Алу кезінде төлеу')}</h3><p>${t('Наличными, картой или по QR. Сайт не списывает деньги.','Қолма-қол, картамен немесе QR арқылы. Сайт ақша алмайды.')}</p>
 ${menuLink()}${noteDemo()}</section>
 <section class="panel stack contact">${pic('1','class="fullPhoto"')}<h3>Burabyte Fish</h3><p>${address()}<br>${t('За ТД «Ақ Желкен»','«Ақ Желкен» сауда үйінің артында')}<br>${t('Ежедневно','Күн сайын')} · 12:00 – 21:00</p>
 <div class="tools">${link(directions,t('Открыть 2ГИС','2GIS картасы'),'light','pin')}${tel}</div><small>${t('Контакты настоящие. Тестовые заказы оформляйте только в корзине.','Байланыс деректері шынайы. Сынақ тапсырысын тек себетте жасаңыз.')}</small></section></div>`
}
function catchPage(){
 const slots=D.slots(date,mode===1?1:0,Date.now(),state)
 return heading(t('В наличии','Қолда бар'),daySwitch())+`<div class="columns"><div class="stack">
 ${state.menu.slice(0,3).map(p=>{
 const left=D.remaining(state,p,date),total=D.limit(state,p,date)
 return `<article class="panel supply"><img src="assets/s${p.img}.webp" alt="" width="140" height="140">
 <div class="stockInfo"><div class="row"><h3>${esc(loc(p.name))}</h3><b>${left?leftText(p.id,left):t('Закончилось','Таусылды')}</b></div>
 <progress value="${left}" max="${total||1}"></progress>
 <div class="tools">${left?btn('pick:'+p.id,t('Выбрать','Таңдау')+icon('plus',16),'red'):''}${watchButton(p.id)}</div></div></article>`
 }).join('')}
 <small>${t('Количество меняется при заказе и отмене. Блюда в корзине не резервируются.','Тапсырыс жасалғанда немесе оның күші жойылғанда қалдық өзгереді. Себеттегі тағамдар сақталмайды.')}</small>
 ${alertsList()}</div><aside class="panel stack sticky">
 <h3>${t('Свободное время','Бос уақыт')}</h3>
 <div class="seg">${D.modes.slice(0,2).map((m,i)=>btn('mode:'+i,loc(m),'','',pressed(+(mode===1)===i))).join('')}</div>
 <p>${t('Выберите время получения. Закрепим его после оформления заказа.','Алу уақытын таңдаңыз. Тапсырыстан кейін уақыт бекітіледі.')}</p>
 <div class="times">${state.settings.enabled?slots.map(tm=>btn('slot:'+tm,hh(tm),'choice','',pressed(+form.when===tm))).join('')||'<p>'+t('Выберите другой день','Басқа күн таңдаңыз')+'</p>':loc(errors.paused)}</div>
 ${personal().length?link('cart.html',t('К корзине','Себетке'),'red'):menuLink()}${noteDemo()}</aside></div>`
}
// A watch tracks a chosen date. It survives reloads and detects stock added between visits.
const watches=()=>get('watches',[]).filter(w=>D.dates().includes(w.d)&&state.menu[w.id])
function watchButton(id){
 const on=watches().some(w=>w.d===date&&w.id===id)
 return btn('watch:'+id,icon(on?'check':'bell',17)+(on?t('Слежу','Бақылауда'):t('Сообщить о поступлении','Түскенде хабарлау')),'light','',pressed(on))
}
function alertsList(){
 const list=watches()
 return list.length?`<div class="panel stack"><h3>${t('Мои уведомления','Хабарламаларым')}</h3>${list.map(w=>`<div class="row"><div><b>${esc(loc(state.menu[w.id].name))}</b><small>${labelDay(w.d)} · ${w.fresh?t('Снова в наличии','Қайта бар'):t('Ждём пополнения','Толықтыруды күтеміз')}</small></div>${btn('unwatch:'+w.id+':'+w.d,icon('close',18),'round',t('Отключить','Өшіру'))}</div>`).join('')}<small>${watchInfo()}</small></div>`:''
}
const watchInfo=()=>t('Сообщим здесь, когда остаток увеличится. Следим, пока сайт открыт. При следующем визите проверим снова.','Қалдық артса, осында хабарлаймыз. Сайт ашық кезде және келесі кіргенде тексереміз.')
function notifyStock(){
 let changed=false
 const list=watches()
 for(const w of list){
  const p=state.menu[w.id],left=D.remaining(state,p,w.d)
  if(left>w.left&&left>0){
   const msg=esc(loc(p.name))+' · '+labelDay(w.d)+' · '+t('снова в наличии','қайта бар')+' · '+leftText(w.id,left)
   toast(msg);w.fresh=true
   if(w.system&&'Notification' in window&&Notification.permission==='granted'){
    try{new Notification('Burabyte Fish',{body:msg,tag:'stock-'+w.d+w.id,icon:'assets/logo.jpg'})}catch{}
   }
  }
  if(!left)w.fresh=false
  if(w.left!==left){changed=true;w.left=left}
 }
 if(changed){put('watches',list);if(page==='catch'||page==='orders')render()}
}
async function watch(id){
 if(watches().some(w=>w.d===date&&w.id===id)){unwatch(id,date);return}
 const p=state.menu[id]
 show(t('Узнать о поступлении','Толықтыру туралы білу'),`<form id="watch" class="stack" data-id="${id}" data-day="${date}"><b>${esc(loc(p.name))} · ${labelDay(date)}</b><p>${watchInfo()}</p>
 ${('Notification' in window&&Notification.permission!=='denied')?check('system',t('Также разрешить уведомления браузера','Браузер хабарламаларына рұқсат ету')):''}
 <button class="red">${t('Следить за остатком','Қалдықты бақылау')}</button></form>`)
}
function unwatch(id,d){
 put('watches',watches().filter(w=>w.id!==id||w.d!==d))
 modal.close();render();toast(t('Уведомления отключены','Хабарламалар өшірілді'))
}
function clockTick(){
 if($('#ready'))$('#ready').innerHTML=ready(state,date)
 const key=Math.floor(Date.now()/60000)
 if(key!==lastMinute){lastMinute=key;if(['cart','catch'].includes(page)&&!modal.open&&!$('form :focus'))render()}
}
let lastMinute=Math.floor(Date.now()/60000)
function validItems(items){
 D.bill(state,items,date,0);return items
}
function addLines(lines){
 let items=personal()
 for(const l of lines){
  const v=items.find(x=>x.ids[0]===l.ids[0]&&(l.units||1)===(x.units||1)&&l.note===x.note&&x.qty+l.qty<=30)
  if(v)v.qty+=l.qty
  else items.push(l)
 }
 save(validItems(items))
}
function pick(id){
 const p=state.menu[id],held=D.quantities(personal(),true),left=D.remaining(state,p,date,held)
 const fish=D.weighted(id)
 const total=avail(state,p,date)
 picked={qty:1,units:fish?Math.min(left,5):1,ids:[id],rev:state.rev,left}
 const extras=fish?[3,4,5,6].filter(i=>D.remaining(state,state.menu[i],date,held)>0):[]
 show(loc(p.name),`<form id="pick" class="stack">${pic(p.img,'class="fullPhoto"')}
 <div class="row dishInfo"><b>${money(p.price)} / ${unit(p)}</b><small>${labelDay(date)}<br>${t('Осталось','Қалды')} ${leftText(id,total)}</small></div>
 <p>${esc(loc(p.desc))}</p>
 ${!left?(total?link('cart.html',t('Уже в корзине','Себетте бар')):watchButton(id)):`
 ${fish?`<div class="scale"><div class="row"><b>${t('Вес порции','Үлес салмағы')}</b><b id="grams">${picked.units*100} г</b></div><input aria-label="${t('Вес по 100 г','Салмақ 100 г')}" type="range" name="units" step="1" min="1" max="${Math.min(20,left)}" value="${picked.units}"><div class="tools">${[3,5,8,10,15,20].filter(x=>x<=left).map(x=>btn('grams:'+x,leftText(id,x),'smallBtn','',pressed(x===picked.units))).join('')}</div></div>`:''}
 ${extras.length?`<div class="stack extra"><b>${t('Добавить к заказу','Тапсырысқа қосу')}</b>${extras.map(i=>`<div class="row">${check('extra'+i,esc(loc(state.menu[i].name)))}<span>+${money(state.menu[i].price)}</span></div>`).join('')}</div>`:''}
 ${field('note',t('Пожелания к блюду','Тағамға тілектер'),'','maxlength="120" placeholder="'+t('Например, без лука','Мысалы, пиязсыз')+'"')}
 <div class="row buy"><div id="quantity"></div><button class="red">${t('В корзину','Себетке')} · <span id="amount"></span></button></div>`}
 </form>`,'picker')
 if(left)updatePick()
}
function selection(){
 const data=new FormData($('#pick'))
 const {qty,units,ids}=picked
 return [{qty,units,ids,note:data.get('note')||''},...[3,4,5,6].filter(i=>data.has('extra'+i)).map(id=>({qty:1,units:1,ids:[id],note:''}))]
}
function updatePick(){
 const slider=$('#pick [name=units]')
 if(slider){
  picked.units=Number(slider.value)
  $('#grams').textContent=leftText(picked.ids[0],picked.units)
  $$('[data-a^="grams:"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==='grams:'+picked.units))
 }
 const max=Math.min(30,Math.floor(picked.left/picked.units))
 picked.qty=Math.min(picked.qty,max)
 $('#quantity').innerHTML=step(picked.qty,'pick',max,1)
 $('#amount').textContent=money(D.bill(state,selection(),date,0).total)
}

function checkout(){
 const items=personal()
 if(!items.length)return heading(t('Корзина','Себет'))+empty('bag',t('Корзина пока пуста','Себет әзірге бос'),'',menuLink())
 const slots=D.slots(date,mode,Date.now(),state)
 if(!slots.includes(+form.when)){
  if(form.when&&! (mode===2)){form.lostTime=true;put('time',null)}
  form.when=slots[0]||0
 }
 let b,error
 try{b=D.bill(state,items,date,mode,state.balance,mode!==2&&form.spend)}catch(e){error=message(e)}
 const dine=mode===2
 const closed=dine&&(Date.now()<D.start(date)+12*36e5||Date.now()>=D.start(date)+21*36e5)
 return heading(t('Корзина','Себет'),daySwitch())+
 `<div class="columns"><div class="stack"><div class="panel stack">
 <div class="row">${link('./#menu',t('Добавить блюда','Тағам қосу'),'text','plus')}${btn('clear',t('Очистить','Тазалау'),'text')}</div>
 ${items.map((l,i)=>{const p=state.menu[l.ids[0]],left=D.remaining(state,p,date);return `<div class="basketItem">${pic('s'+p.img)}<div><div class="row"><b>${esc(loc(p.name))}</b>${btn('remove:'+i,icon('close',17),'round',t('Убрать','Өшіру'))}</div>
 <small>${l.note?esc(l.note)+' · ':''}${money(p.price*(l.units||1))} · ${t('Доступно','Қолда')} ${leftText(p.id,left)}</small>
 ${D.weighted(p.id)?select('grams'+i,t('Вес порции','Үлес салмағы'),Array.from({length:20},(_,j)=>[j+1,leftText(p.id,j+1)]),l.units):''}
 <div class="row">${step(l.qty,i,Math.min(30,Math.floor(left/(l.units||1))))}<b>${money(l.qty*p.price*(l.units||1))}</b></div></div></div>`}).join('')}</div>
 <div class="panel stack"><h3>${t('Как получить заказ?','Қалай аласыз?')}</h3>
 <div class="seg">${D.modes.map((l,i)=>btn('mode:'+i,loc(l),'','',pressed(mode===i))).join('')}</div>
 ${dine?select('seatNo',t('Номер стола','Үстел нөмірі'),D.tables.map((_,i)=>[i+1,'№ '+(i+1)]),n):
 mode===0?'<p>'+address()+'</p>':`<p>${t('По городу','Қала бойынша')} · ${money(state.settings.fee)} · ${t('бесплатно от','тегін жеткізу')} ${money(state.settings.free)}</p>`}
 ${!dine&&!slots.length?'<p class="notice">'+t('Нет свободных часов. Выберите другую дату.','Бүгін қабылдау аяқталды. Басқа күнді таңдаңыз.')+'</p>'+daySwitch():''}
 </div></div>
 <form id="checkout" data-rev="${state.rev}" data-total="${b?.total}" class="panel stack sticky">
 <h3>${dine?t('Стол №','Үстел №')+n:labelDay(date)}</h3>${noteDemo()}
 ${dine?'':select('when',t('Время получения','Алу уақыты'),slots.map(x=>[x,hh(x)]),form.when)}
 ${!dine&&form.lostTime&&slots.length?'<label class="notice tick"><input type="checkbox" required name="agreeTime">'+t('Прежнее время недоступно. Подтверждаю новое время получения.','Бұрынғы уақыт бос емес. Жаңа уақытты растаймын.')+'</label>':''}
 ${guestFields(form,!dine)}
 ${mode===1?field('address',t('Адрес в Щучинске','Щучинскідегі мекенжай'),form.address,'required minlength="5" maxlength="160" autocomplete="street-address"'):''}
 ${state.balance&&!dine?check('spend',t('Списать до 30% бонусами','30% дейін бонуспен төлеу')+' · '+state.balance,mode!==2&&form.spend):''}
 ${error?'<p class="notice">'+esc(error)+'</p>':priceRow(t('Блюда','Тағамдар'),b.subtotal)+summary({...b,mode})}
 ${closed?'<p class="notice">'+loc(errors.closed)+'</p>':''}
 ${!state.settings.enabled?'<p class="notice">'+loc(errors.paused)+'</p>':''}
 <button class="red" ${closed||!b||!state.settings.enabled||(!dine&&!slots.length)?'disabled':''}>${t('Оформить заказ','Тапсырыс беру')} ${icon('right')}</button>
 <small>${t('Оплата при получении. Для изменения заказа свяжитесь с кафе.','Төлем алған кезде. Өзгерту үшін кафеге хабарласыңыз.')}</small>
 </form></div>`
}

function orders(){
 
 return heading(t('Мои заказы','Тапсырыстарым'))+`<div class="stack">
 ${alertsList()}
 <div class="columns"><div class="stack">
 ${state.orders.map(o=>`<article class="panel stack"><div class="row"><h3>№${o.number} · ${modeLabel(o)}</h3>${stamp(o)}</div>
 <b>${dayName(o.date)} ${o.when?hh(o.when):''}</b>
 ${o.stage<5?'<div class="track">'+D.stages.slice(0,5).map((l,i)=>i===3&&o.mode!==1?'':'<small class="'+(i<=o.stage?'on':'')+'">'+loc(l)+'</small>').join('')+'</div>':''}
 ${lines(o)}${summary(o)}
 <div class="tools">${o.stage===0&&!o.paid?btn('cancel:'+o.number+':0',t('Отменить заказ','Бас тарту'),'light'):''}
 ${btn('again:'+o.number,t('Повторить заказ','Қайталау'),'light')}</div></article>`).join('')||empty('bag',t('Здесь появятся ваши заказы','Тапсырыстар осында көрсетіледі'),'',menuLink())}
 </div><aside class="stack"><div class="panel stack loyalty">${icon('gift',32)}<h3>${t('Мои бонусы','Бонустарым')} · ${state.balance}</h3><p>${state.settings.cash}% ${t('после оплаты и выдачи. Бонусами можно покрыть до 30% стоимости блюд.','төлем мен тапсырысты алғаннан кейін. Тағам құнының 30%-ын бонуспен төлеуге болады.')}</p></div>
 ${demo?`<div class="panel stack">${noteDemo()}${link('kitchen.html',t('Экран кухни','Асүй экраны'))}${link('admin.html',t('Кабинет','Басқару'))}</div>`:''}
 </aside></div></div>`
}
const photos='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting&&target.dataset.src){
  target.src=target.dataset.src;delete target.dataset.src;photos.unobserve(target)
 }
},{rootMargin:'195px'}):null
function observe(){
 photos?.disconnect()
 for(const img of $$('img[data-src]')){
  if(photos)photos.observe(img)
  else img.src=img.dataset.src
 }
}
function render(){
 document.documentElement.lang=kk?'kk':'ru'
 if(!D.dates().includes(date)){date=defDay();put('day',date)}
 frame()
 if(page==='index'){
  if(!main.querySelector('.hero')||main.dataset.language!==document.documentElement.lang&&!(main.dataset.language===undefined&&!kk))main.innerHTML=storefront(state,date,filter,favorites)
  else{
   const focus=document.activeElement?.id==='query'
   $('#browse').innerHTML=menuTop(state,date,filter)+'<div class="grid" id="grid">'+cards(state,date,filter,favorites)+'</div>'
   if(focus)$('#query').focus({preventScroll:true})
  }
  main.dataset.language=document.documentElement.lang
  observe()
 }else main.innerHTML=({delivery,catch:catchPage,cart:checkout,orders})[page]()
}
function drawGrid(){
 $('#grid').innerHTML=cards(state,date,filter,favorites)
 $('.categories').innerHTML=cats(filter)
 observe()
}
function favList(){
 show(t('Избранное','Таңдаулылар'),`<div class="grid">${favorites.map(id=>state.menu[id]).filter(Boolean).map(p=>tile(p,date,state,favorites,0)).join('')||empty('heart',t('Нажмите сердечко у блюда','Тағамдағы жүрекшені басыңыз'))}</div>`,'likedGrid');observePhotos()
}
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='query'){filter.q=el.value;drawGrid()}
 if(el.form?.id==='checkout'){form[el.name]=el.type==='checkbox'?el.checked:el.value;if(el.name==='when')put('time',{date,mode,when:+el.value})}
 if(el.form?.id==='pick'&&el.name!=='note')updatePick()
})
document.addEventListener('change',e=>{
 if(e.target.name.startsWith('grams')){
  const items=personal();items[+e.target.name.slice(5)].units=+e.target.value;save(items);render();return
 }
 if(e.target.name==='seatNo'){n=+e.target.value;put('table',n);render()}
 if(e.target.name==='spend'){form.spend=e.target.checked;render()}
})
async function action(a,k,v){
 switch(a){
  case 'slot':
   form.when=+k
   if(mode===2){mode=0;put('mode',0)}
   put('time',{date,mode,when:+k})
   toast(t('Получение в ','Алу уақыты ')+hh(+k))
   break
  case 'watch':return watch(+k)
  case 'unwatch':return unwatch(+k,v)
  case 'grams':$('#pick [name=units]').value=k;updatePick();return
  case 'search':$('#searchBox').hidden=false;$('#query').focus();return
  case 'erase':filter.q='';$('#query').value='';$('#searchBox').hidden=true;drawGrid();return
  case 'nav':return show('Burabyte Fish',`<nav class="stack">${navItems().map(([,url,l])=>link(url,l,'row','next')).join('')}${tel}${staffLink()}</nav>`)
  case 'date':return show(t('Дата заказа','Тапсырыс күні'),`<div class="days">${D.dates().map(d=>btn('day:'+d,labelDay(d),'choice','',pressed(date===d))).join('')}</div>`)
  case 'day':form.lostTime=false;form.when=0;put('time',null);date=k;put('day',date);if(mode===2&&date!==D.day()){mode=0;put('mode',0)}modal.close();break
  case 'cat':filter.cat=+k;drawGrid();$('[data-a="cat:'+k+'"]').scrollIntoView({block:'nearest',inline:'nearest'});return
  case 'reset':Object.assign(filter,{q:'',cat:0,order:0,only:false});break
  case 'filters':return show(t('Фильтры','Сүзгілер'),`<form class="stack" id="filters">${select('order',t('Сортировка','Сұрыптау'),[[0,t('По умолчанию','Әдепкі')],[1,t('Сначала дешевле','Арзанырақ')],[2,t('Сначала дороже','Қымбатырақ')]],filter.order)}${check('only',t('Только в наличии','Тек қолда бар'),filter.only)}<button class="red">${t('Показать','Көрсету')}</button></form>`)
  case 'favorites':return favList()
  case 'fav':
   favorites=favorites.includes(+k)?favorites.filter(id=>id!==+k):[...favorites,+k]
   put('fav',favorites);frame();if($('#grid'))drawGrid()
   if(modal.open)favList()
   return
  case 'pick':return pick(+k)
  case 'add':
   addLines([{ids:[+k],qty:1,note:''}]);frame();modal.close();toast(t('Добавлено','Қосылды'),true);return
  case 'qty':
   if(k==='pick'){picked.qty+=+v;updatePick();return}
   {const items=personal();items[k].qty+=+v;if(+v>0)validItems(items);save(items.filter(x=>x.qty))}break
  case 'remove':save(personal().filter((_,i)=>i!==+k));break
  case 'clear':return show(t('Очистить корзину?','Себетті тазалау керек пе?'),btn('empty',t('Да, очистить','Тазалау'),'red'))
  case 'empty':save([]);modal.close();break
  case 'mode':form.lostTime=false;form.when=0;put('time',null);mode=+k;put('mode',mode);if(mode===2){form.spend=false;date=D.day();put('day',date)}break
  case 'leave':mode=0;put('mode',mode);if(table)history.replaceState(null,'','./');break
  case 'again':addLines(state.orders.find(o=>o.number===+k).lines.map(({qty,ids,note,units})=>({qty,ids,note,units})));location.href='cart.html';return
 }
 render()
}
async function submitForm(f,v){
 if(f.id==='filters'){filter.only=!!v.only;filter.order=+v.order;modal.close();render()}
 if(f.id==='watch'){
  const id=+f.dataset.id,d=f.dataset.day
  let system=false
  if(v.system)try{system=await Notification.requestPermission()==='granted'}catch{}
  put('watches',[...watches().filter(w=>w.id!==id||w.d!==d),{id,d,system,left:D.remaining(state,state.menu[id],d)}])
  modal.close();render();toast(t('Отслеживаем · раздел «В наличии»','Бақылауда · «Қолда бар» бөлімі'));return
 }
 if(f.id==='pick'){
  if(picked.rev!==state.rev)throw Error('changed')
  addLines(selection());modal.close();frame();toast(t('Добавлено','Қосылды'),true)
 }
 if(f.id==='checkout'){
  await command({...v,type:'order',request,date,mode,n,items:personal(),when:+v.when,spend:!!v.spend,total:+f.dataset.total,rev:+f.dataset.rev})
  save([]);put('time',null);location.href='orders.html'
 }
}


;
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]')
 if(!b||busy)return
 const [a,k,v]=b.dataset.a.split(':')
 try{
  if(a==='close')modal.close()
  else if(a==='retry')refresh(true)
  else if(a==='lang'){kk=!kk;put('kk',kk);modal.close();render()}
  else if(a==='cancel')show(t('Отменить заказ №','Тапсырысты тоқтату №')+k+'?',`<div class="tools">${btn('void:'+k+':'+v,t('Да, отменить','Иә, тоқтату'),'red')}${btn('close',t('Назад','Артқа'),'light')}</div>`)
  else if(a==='void'||a==='advance'){
   await command({type:a==='void'?'cancel':'advance',number:+k,stage:+v});modal.close();render()
  }else await action(a,k,v)
 }catch(err){report(err);refresh(err.message==='time'||err.message==='taken')}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(busy)return
 try{await submitForm(e.target,Object.fromEntries(new FormData(e.target)))}
 catch(err){report(err);refresh(err.message==='time'||err.message==='taken')}
})
modal.addEventListener('click',e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
})
window.addEventListener('storage',e=>{
 if(e.key===prefix+'state')refresh()
 if(!staff&&e.key?.startsWith(prefix)&&!e.key.endsWith('state'))syncLocal()
})
window.addEventListener('pageshow',e=>{if(e.persisted){if(!staff)syncLocal();refresh(true)}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!locked)refresh()})
let localDay=D.day()
setInterval(()=>{
 const rollover=localDay!==D.day();localDay=D.day()
 if(!document.hidden&&!locked&&(!demo||rollover))refresh(rollover)
 if(!staff&&!document.hidden)clockTick()
},staff||['orders','catch','cart'].includes(page)?3200:12000)
refresh(true)
