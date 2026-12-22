'use strict'
const D=(()=>{
 const cats=[['Всё меню','Барлығы'],['Манты','Мәнті'],['На компанию','Бірге'],['Завтраки','Таңғы ас'],['Бургеры','Бургерлер'],['К обеду','Түскі ас'],['Напитки','Сусындар']]
 const modes=[['Самовывоз','Алып кету'],['Доставка','Жеткізу'],['В зале','Залда']]
 const stages=[['Новый','Жаңа'],['Готовится','Дайындалуда'],['Готов','Дайын'],['В пути','Жолда'],['Выдан','Берілді'],['Отменён','Бас тартылды']]
 const rows=[
 [1,360,180,'С говядиной','Сиыр етімен','Рубленая говядина, лук и чёрный перец','Туралған сиыр еті, пияз және қара бұрыш'],
 [1,290,100,'С тыквой','Асқабақпен','Сладкая тыква, лук, сливочное масло и зира','Тәтті асқабақ, пияз, сары май және зире'],
 [1,320,120,'С мясом и картофелем','Ет пен картоппен','Говядина, картофель и золотистый лук','Сиыр еті, картоп және қуырылған пияз'],
 [1,310,80,'С курицей','Тауық етімен','Куриное бедро, зелёный лук и специи','Тауық еті, көк пияз және дәмдеуіштер'],
 [1,390,90,'Жареные манты','Қуырылған мәнті','Сочная говядина под хрустящей корочкой','Қытырлақ қамырдағы шырынды сиыр еті'],
 [2,4890,12,'Семейный сет','Отбасылық сет','16 мантов четырёх видов, два соуса на выбор','Төрт түрлі 16 мәнті, таңдауыңызға екі тұздық'],
 [3,1990,20,'Завтрак по-домашнему','Үйдегі таңғы ас','Глазунья, томаты, огурцы, зелень и тосты','Қуырылған жұмыртқа, қызанақ, қияр, көк шөп және тост'],
 [3,1590,20,'Сырники с ягодами','Жидекті сырник','Три сырника, сметана и свежие ягоды','Үш сырник, қаймақ және балғын жидектер'],
 [3,990,25,'Овсяная каша','Сұлы ботқасы','Овсянка, банан, грецкий орех и мёд','Сұлы, банан, жаңғақ және бал'],
 [4,1890,32,'Чизбургер','Чизбургер','Говяжья котлета, чеддер, томаты и салат','Сиыр етінен котлет, чеддер, қызанақ және салат'],
 [4,1690,30,'Чикенбургер','Чикенбургер','Куриное филе в панировке, салат и томаты','Қытырлақ тауық еті, салат және қызанақ'],
 [5,690,35,'Картофель фри','Фри картобы','Золотистый картофель с томатным соусом','Томат тұздығымен қуырылған картоп'],
 [5,790,35,'Ачичук','Ачичук','Свежие томаты, красный лук и базилик','Балғын қызанақ, қызыл пияз және райхан'],
 [5,1190,22,'Домашняя лапша','Үй кеспесі','Куриный бульон с лапшой и зеленью','Кеспе және көк шөп қосылған тауық сорпасы'],
 [5,290,50,'Лепёшка','Тандыр нан','Румяная лепёшка из тандыра','Тандырда пісірілген нан'],
 [6,750,50,'Чай с лимоном','Лимон қосылған шай','Чёрный чай с лимоном, 500 мл','Лимон қосылған қара шай, 500 мл'],
 [6,490,60,'Ягодный морс','Жидек морсы','Морс из клюквы, 300 мл','Мүкжидек морсы, 300 мл'],
 [6,690,60,'Лимонад','Лимонад','Лимон, мята, лёд, 400 мл','Лимон, жалбыз, мұз, 400 мл'],
 [2,2590,22,'Сет на двоих','Екі адамға сет','8 мантов четырёх видов с соусом на выбор','Төрт түрлі 8 мәнті және таңдауыңызға тұздық']]
 const menu=rows.map(([cat,price,limit,r,k,a,b],id)=>({id,img:id===18?5:id,cat,price,limit,name:[r,k],desc:[a,b],open:true}))
 const init=()=>({menu:structuredClone(menu),rev:0,seq:1000,orders:[],wallet:{},groups:{},plans:{},settings:{fee:600,free:6000,cash:5,code:'MANTI10',percent:10,min:3500,online:true,capacity:48,breakfast:12,delay:20}})
 const ok=(c,e='input')=>{if(!c)throw Error(e)}
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
 function str(x,n,req=true){ok(typeof x==='string'&&x.length<=n&&(!req||x.trim()));return x.trim()}
 const day=(now=Date.now(),offset=0)=>new Date(now+18e6+offset*864e5).toISOString().slice(0,10)
 const start=date=>Date.parse(date+'T00:00:00+05:00')
 const dates=(now=Date.now())=>[0,1,2].map(i=>day(now,i))
 const setSize=p=>p.id===5?16:p.id===18?8:0
 const additions=[['Вторая сметана','Қосымша қаймақ',150],['Острый соус','Ащы тұздық',150],['Чеддер','Чеддер',250],['Фри','Фри',590]]
 function custom(p){
  const opts=[],sauces=[['Сметана','Қаймақ',0],['Томатный','Қызанақ',0],['Чесночный','Сарымсақ',0],['Острый','Ащы',0],['Без соуса','Тұздықсыз',0]]
  const group=(key,ru,kz,items)=>opts.push({key,title:[ru,kz],items})
  if([1,2,4].includes(p.cat))group('sauce','Соус','Тұздық',sauces)
  if(p.id===5)group('second','Второй соус','Екінші тұздық',sauces)
  if(p.id===6)group('egg','Яйца','Жұмыртқа',[['Глазунья','Қуырылған',0],['Скрэмбл','Араластырылған',0]])
  if(p.id===8)group('milk','Основа','Негізі',[['На молоке','Сүтпен',0],['На воде','Сумен',0]])
  if(p.cat===6)group('sugar','Сахар','Қант',[['Обычный','Қалыпты',0],['Без сахара','Қантсыз',0]])
  return {opts,extras:p.cat<=2?[0,1]:p.cat===4?[2,3]:[]}
 }
 function line(s,x){
  ok(int(x.id,0,s.menu.length-1)&&int(x.qty,1,50))
  const p=s.menu[x.id],{opts,extras}=custom(p),add=x.add??[],choices={},details=[]
  ok(p.open,'stock')
  ok(Array.isArray(add)&&new Set(add).size===add.length&&add.every(i=>extras.includes(i)))
  for(const {key,items,title} of opts){
   const i=x.choices?.[key]??0
   ok(int(i,0,items.length-1))
   choices[key]=i;details.push([0,1].map(j=>title[j]+' · '+items[i][j]))
  }
  let supplement=0
  for(const n of add){supplement+=additions[n][2];details.push(additions[n].slice(0,2))}
  if(p.cat===2)details.unshift(['По '+setSize(p)/4+' шт. каждого вида','Әр түрінен '+setSize(p)/4+' дана'])
  const price=p.price,cost=price*x.qty+supplement*(p.cat===1?1:x.qty)
  return {id:p.id,qty:x.qty,img:p.img,name:p.name,choices,add,price,cost,note:str(x.note||'',120,false),person:str(x.person||'',30,false),details}
 }
 function need(lines){
  const units={},add=(id,n)=>units[id]=(units[id]||0)+n
  let pieces=0,breakfast=false
  for(const {id,qty} of lines){
   const p=menu[id]
   add(id,qty)
   if(p.cat===1)pieces+=qty
   if(p.cat===2){
    pieces+=setSize(p)*qty
    for(let i=0;i<4;i++)add(i,setSize(p)*qty/4)
   }
   if(p.cat===3)breakfast=true
  }
  return {units,pieces,breakfast}
 }
 function book(s,now=Date.now()){
  const days=dates(now),used={},load={}
  for(const d of days)used[d]={}
  for(const o of s.orders){
   const d=day(o.batch)
   if(o.stage===5||!used[d])continue
   const {units,pieces}=need(o.lines)
   for(const [i,n] of Object.entries(units))used[d][i]=(used[d][i]||0)+n
   if(!o.counter)load[o.batch]=(load[o.batch]||0)+pieces
  }
  return {used,load}
 }
 const cap=(s,i,d)=>s.plans[d]?.[i]??s.menu[i].limit
 const left=(s,i,d,booked=s.booked||book(s))=>Math.max(0,cap(s,i,d)-(booked.used[d]?.[i]||0))
 function available(s,p,d){
  if(!p.open)return 0
  const {units}=need([{id:p.id,qty:1}])
  return Math.min(...Object.entries(units).map(([i,n])=>s.menu[i].open?Math.floor(left(s,i,d)/n):0))
 }
 function slots(s,items=[],mode=0,now=Date.now()){
  const booked=s.booked||book(s,now),{units,pieces,breakfast}=need(items),out=[]
  for(const d of dates(now)){
   if(!Object.entries(units).every(([i,n])=>s.menu[i].open&&left(s,i,d,booked)>=n))continue
   const base=start(d),end=base+(breakfast?s.settings.breakfast:22)*36e5
   for(let batch=base+9*36e5;batch<end;batch+=18e5){
    const when=batch+(mode===1?18e5:0),room=s.settings.capacity-(booked.load[batch]||0)
    if(batch<now+s.settings.delay*60000||when>base+22*36e5||pieces&&pieces>room)continue
    out.push({batch,when,room,d})
   }
  }
  return out
 }
 function bill(s,items,mode=0,code='',balance=0,spend=false,returning=false){
  ok(Array.isArray(items)&&int(items.length,1,60),'empty');ok(int(mode,0,2))
  const lines=items.map(x=>line(s,x)),{settings:c}=s
  const subtotal=lines.reduce((v,l)=>v+l.cost,0)
  code=str(code,20,false).toUpperCase()
  if(code){ok(code===c.code&&c.percent,'promo');ok(subtotal>=c.min,'minimum')}
  const discount=code?Math.round(subtotal*c.percent/100):0
  const used=spend?Math.min(Math.floor((subtotal-discount)*.3),balance):0
  const fee=mode===1&&subtotal<c.free?c.fee:0
  const earn=Math.floor((subtotal-discount-used)*(c.cash+(c.cash&&returning?3:0))/100)
  return {lines,subtotal,fee,discount,code,used,earn,total:subtotal+fee-discount-used}
 }
 const repeat=(s,id)=>s.orders.some(o=>o.owner===id&&o.rewarded)
 function view(s,who,now=Date.now()){
  const {role,id,key}=who,{menu,settings,rev,orders,plans}=s
  if(role==='kitchen')return {settings:{capacity:settings.capacity},menu:menu.map(({name})=>({name})),orders:orders.filter(o=>o.stage<2).map(({number,mode,n,when,batch,note,stage,at,lines,counter})=>({number,mode,n,when,batch,note,stage,at,counter,lines:lines.map(({id,name,qty,details,note,person})=>({id,name,qty,details,note,person}))}))}
  const shared={menu,settings,rev,plans,booked:book(s,now)}
  if(role==='cashier'||role==='admin')return {...shared,orders:orders.map(({owner,...o})=>o)}
  const g=Object.hasOwn(s.groups,key)?s.groups[key]:null
  const group=g&&g.end>now?{host:g.host===id,version:g.version,lines:g.lines.map(({user,...l})=>({...l,mine:user===id}))}:null
  return {...shared,group,returning:repeat(s,id),balance:s.wallet[id]||0,orders:orders.filter(o=>o.owner===id).map(({owner,request,payment,...o})=>({...o,paid:!!payment}))}
 }
 function apply(s,a,who,token,now=Date.now()){
  const {role,id,key}=who,admin=role==='admin',cashier=role==='cashier',staff=admin||cashier,guest=role==='guest'
  const sync=()=>ok(a.rev===s.rev,'changed')
  const valid=k=>typeof k==='string'&&/^[a-f0-9-]{36}$/.test(k)
  for(const [k,g] of Object.entries(s.groups))if(g.end<=now)delete s.groups[k]
  const g=valid(key)?s.groups[key]:null
  switch(a.type){
   case 'create':{
    ok(guest&&valid(key)&&!g,'invite')
    ok(Object.values(s.groups).filter(x=>x.host===id).length<10,'full')
    s.groups[key]={host:id,version:0,lines:[],end:now+864e5};break
   }
   case 'join':case 'remove':case 'closeGroup':{
    ok(guest&&g,'invite')
    if(a.type==='closeGroup'){ok(g.host===id,'host');delete s.groups[key];break}
    if(a.type==='join'){
     ok(valid(a.request));if(g.lines.some(l=>l.request===a.request))break
     sync();ok(g.lines.length<60,'full')
     const l=line(s,a.item);str(l.person,30)
     g.lines.push({...l,user:id,request:a.request})
    }else{
     const i=g.lines.findIndex(l=>l.request===a.request)
     ok(i>=0&&(g.host===id||g.lines[i].user===id),'access')
     g.lines.splice(i,1)
    }
    g.version++;break
   }
   case 'counter':case 'order':{
    const manual=a.type==='counter'
    ok(manual?staff:guest,'access');ok(valid(a.request))
    const owner=manual?'counter':id
    if(s.orders.some(o=>o.owner===owner&&o.request===a.request))break
    sync();ok(manual||s.settings.online,'paused')
    if(manual)ok(int(a.n,0,50))
    const mode=manual?(a.n?2:0):a.mode
    ok(manual||int(mode,0,1))
    if(a.group){ok(!manual&&g&&g.host===id,'host');ok(a.version===g.version,'changed')}
    const items=a.group?g.lines:a.items
    const b=bill(s,items,mode,manual?'':a.code,s.wallet[id]||0,!manual&&a.spend,repeat(s,id))
    ok(a.total===b.total,'changed')
    if(manual)b.earn=0
    const name=str(a.name||'',40,!manual)||'№'+(s.seq+1)
    const phone=manual?'':str(a.phone,25).replace(/\D/g,'').replace(/^8/,'7')
    ok(manual||/^77\d{9}$/.test(phone),'phone')
    const address=mode===1?str(a.address,160):''
    ok(mode!==1||address.length>=5,'address')
    const when=manual?now:a.when
    if(manual){
     const {units,breakfast}=need(b.lines),d=day(now),booked=book(s,now)
     ok(!breakfast||(now-start(d)>=9*36e5&&now-start(d)<s.settings.breakfast*36e5),'time')
     ok(Object.entries(units).every(([i,n])=>s.menu[i].open&&left(s,i,d,booked)>=n),'stock')
    }else ok(slots(s,b.lines,mode,now).some(x=>x.when===when),'time')
    const batch=when-(mode===1?18e5:0)
    const order={...b,owner,request:a.request,number:s.seq+1,mode,branch:0,n:manual?a.n:0,name,phone,address,when,batch,at:now,note:str(a.note||'',180,false),stage:0,counter:manual,shared:!!a.group}
    if(b.used)s.wallet[id]-=b.used
    if(a.group)delete s.groups[key]
    s.seq++;s.orders.unshift(order);break
   }
   case 'cancel':case 'advance':case 'pay':{
    const item=a.type==='pay'?s.orders.find(x=>x.number===a.id):s.orders.find(x=>x.number===a.number)
    ok(item&&item.stage!==5,'changed')
    if(a.type==='pay'){
     ok(staff,'access');ok(!item.payment&&a.total===item.total,'paid')
     ok(['cash','card','kaspi'].includes(a.method))
     const received=a.method==='cash'?a.received:item.total
     ok(int(received,item.total,Number.MAX_SAFE_INTEGER),'cash')
     item.payment={method:a.method,received,total:item.total,at:now,change:received-item.total}
    }else{
     ok(item.stage<4&&a.stage===item.stage,'changed')
     if(a.type==='cancel'){
      ok((staff||guest&&item.owner===id&&item.stage===0)&&!item.payment,'access')
      item.stage=5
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
   case 'save':{
    ok(admin,'access');sync()
    ok(int(a.id,0,s.menu.length-1)&&int(a.price,50,500000)&&dates(now).includes(a.date)&&int(a.limit,0,9999)&&typeof a.open==='boolean')
    const name=[str(a.name[0],60),str(a.name[1],60)],desc=[str(a.desc[0],300),str(a.desc[1],300)]
    ok(a.limit>=(book(s,now).used[a.date]?.[a.id]||0),'reserved')
    Object.assign(s.menu[a.id],{name,desc,price:a.price,open:a.open})
    s.plans[a.date]??={};s.plans[a.date][a.id]=a.limit
    s.rev++;break
   }
   case 'settings':{
    ok(admin,'access');sync()
    const {free,fee,percent,min,cash,online,capacity,breakfast,delay}=a
    const code=str(a.code,16).toUpperCase()
    ok(/^[A-Z0-9-]{3,16}$/.test(code)&&int(free,0,500000)&&int(fee,0,20000)&&int(percent,0,60)&&int(min,0,500000)&&int(cash,0,30))
    ok(typeof online==='boolean'&&int(capacity,1,500)&&int(breakfast,10,15)&&int(delay,5,120))
    s.settings={free,fee,percent,min,cash,online,capacity,breakfast,delay,code};s.rev++;break
   }
   default:throw Error('access')
  }
 }
 return {cats,modes,stages,menu,init,day,start,dates,slots,cap,left,book,need,setSize,available,additions,custom,line,bill,view,apply}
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
const hh=n=>new Date(n+18e6).toISOString().slice(11,16)
const langBtn=()=>btn('lang',t('RU','ҚАЗ')+icon('down',15),'lang',t('RU · Қазақша','ҚАЗ · Русский'))
const heading=(s,extra='')=>`<div class="row heading"><h1>${s}</h1>${extra}</div>`
const empty=(ic,title,txt='',extra='')=>`<div class="empty panel"><i>${icon(ic,33)}</i><h3>${title}</h3>${txt?'<p>'+txt+'</p>':''}${extra}</div>`
const field=(name,label,v='',attrs='',cls='')=>`<label class="field ${cls}">${label}<input name="${name}" value="${esc(v)}" ${attrs}></label>`
const options=(items,val)=>items.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')
const select=(name,label,items,val,cls='')=>`<label class="field ${cls}">${label}<select name="${name}">${options(items,val)}</select></label>`
const check=(name,label,on=false)=>`<label class="tick"><input name="${name}" type="checkbox" ${on?'checked':''}>${label}</label>`
Object.assign(paths,{
 fire:'M13 2c1 6-5 6-4 11-2-1-3-3-3-5-6 9 0 14 6 14s11-6 6-13c0 2-1 3-2 3 2-5-1-8-3-10Z',
 arrow:'M5 19 19 5M6 5h13v13',loc:'M21 3 3 10l8 3 3 8 7-18Z',bag:'M5 7h14l2 14H3L5 7ZM9 10V6a3 3 0 0 1 6 0v4',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 1 1 16 0Z',truck:'M2 5h12v12H8m-4 0H2V5m12 4h5l3 4v4h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z'
})
Object.assign(paths,{
 users:'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17 4a3 3 0 0 1 0 6M17 14q5 1 5 7',
 pot:'M4 12h16l-1 8H5zM2 12h20M3 10q9-7 18 0M10 6a2 2 0 0 1 4 0M1 15h2m18 0h2',
 dumpling:'M3 17c-2-3 1-7 4-8L10 5l3 2 3-2 2 5c5 4 4 7 0 9-5 2-12 1-15-2ZM7 9q4 0 2 7m5-8q3 4 1 8M9 9q4 2 8 0',
 egg:'M12 4c-5-4-10 1-9 7-4 9 6 11 11 9 6 1 10-6 6-10-1-4-3-5-8-6ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 sandwich:'M3 10c0-9 18-9 18 0ZM2 14h5l3 2 4-2h8M3 17q0 4 4 4h10q4 0 4-4M8 7h.3M14 6h.2',
 bowl:'M2 11h20q-1 10-10 10T2 11ZM8 7c-2-3 2-3 0-5m5 5c-2-3 2-3 0-5m5 5c-2-3 2-3 0-5',
 cup:'M3 8h14v5q0 6-7 6t-7-6ZM17 9q5-1 5 2t-5 4M2 22h17M7 5l1-3m4 3 1-3',
 chevron:'m9 5 7 7-7 7',earth:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z'
})
const logo='<a href="./" class="logo" aria-label="Mantovarka"><span><img src="assets/logo.jpg" width="100" height="100" alt=""></span>MANTOVARKA</a>'
const address=()=>t('5-й микрорайон, 20/2','5-шағын аудан, 20/2')
const city=()=>t('Аксай','Ақсай')
const dayName=d=>d===D.day()?t('Сегодня','Бүгін'):d===D.day(Date.now(),1)?t('Завтра','Ертең'):d.slice(5).split('-').reverse().join('.')
const dateTime=n=>dayName(D.day(n))+' · '+hh(n)
const picture=(p,thumb=true,attr='')=>`<img src="assets/${thumb?'s':''}${p}.webp" width="368" height="${thumb?300:368}" alt="" ${attr}>`
const nav=()=>[['index','./#menu',t('Меню','Мәзір'),'grid'],['together','together.html',t('Общий заказ','Ортақ тапсырыс'),'users'],['deals','deals.html',t('Акции','Акциялар'),'gift'],['orders','orders.html',t('Мои заказы','Тапсырыстарым'),'order']]
const menuLink=()=>`<a class="red" href="./#menu">${t('Выбрать блюда','Тағам таңдау')} ${icon('right')}</a>`
const piece=()=>t('шт.','дана')
const unit=p=>p.cat===1?'/ '+piece():p.cat===2?'· '+D.setSize(p)+' '+piece():''
function head(page,branch=0,count=0,saved=false){
 return `<div class="wrap bar">${logo}<a class="location" href="locations.html">${icon('pin',19)}${city()}${icon('down',14)}</a>
 <nav>${nav().map(([p,url,label])=>'<a href="'+url+'" '+(p===page?'aria-current="page"':'')+'>'+label+'</a>').join('')}</nav>
 <div class="tools">${langBtn()}${btn('favs',icon('heart',23),'hearts '+(saved?'liked':''),t('Избранное','Таңдаулылар'))}
 <a class="dark basket" href="cart.html">${icon('bag',19)}<span>${t('Корзина','Себет')}</span><b>${count}</b></a>${btn('nav',icon('menu',24),'burger',t('Разделы','Бөлімдер'))}</div></div>`
}
function foot(demo){
 return `<div class="wrap foot"><div class="row">${logo}<a href="locations.html">${city()} · ${address()}</a>
 <a href="tel:+77029079990">+7 702 907 99 90</a><a href="admin.html">${t('Сотрудникам','Қызметкерлерге')} ${icon('arrow',16)}</a></div>
 <div class="fine">${demo?t('Демо CIDZO · Блюда, цены, фото и время готовности для примера. Заказы в кафе не поступают.','CIDZO демосы · Тағамдар, бағалар, суреттер мен уақыт үлгі ретінде берілген. Тапсырыстар кафеге түспейді.'):'Mantovarka · '+city()}</div></div>`
}
const defaultFilter=()=>({cat:0,q:'',mode:0,sort:0,only:false,batch:0})
function batchList(s,f){
 const all=s.menu.filter(p=>p.cat===1&&p.open).flatMap(p=>D.slots(s,[{id:p.id,qty:1}],f.mode))
 return [...new Map(all.map(o=>[o.batch,o])).values()].sort((a,b)=>a.batch-b.batch)
}
function slotFor(s,f){
 const available=batchList(s,f)
 return available.find(o=>o.batch===f.batch)||available[0]
}
function feature(s,f,slot,first=false){
 const open=s.menu.filter(p=>p.cat===1&&p.open)
 const when=first?'—:—':slot?(slot.d===D.day()?'':dayName(slot.d)+' · ')+hh(slot.batch):t('Пока нет мест','Бос орын жоқ')
 return `<section class="hero"><picture><source media="(max-width:650px)" srcset="assets/mobile0.webp"><img src="assets/hero0.webp" alt="" width="1890" height="675" fetchpriority="high"></picture>
 <div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>
 <div class="heroin"><div class="brow"><i></i>${t('Халяльная кухня','Халал асхана')}<em></em>${city()}</div>
 <h1>${t('Горячие','Ыстық')} <span>${t('манты','мәнті')}<svg width="56" height="65" viewBox="0 0 56 65" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="m5 27 7-21m7 30L43 14M26 49l23-4"/></svg></span></h1>
 <div class="heroAction">${btn('build',t('Собрать порцию','Порция жинау')+icon('right',21),'gold')}${open.length?'<span>'+t('от ','')+money(Math.min(...open.map(p=>p.price)))+t(' / шт.',' / дана')+'</span>':''}</div></div>
 ${btn('times',icon('clock',26)+'<span><small>'+(f.batch&&slot?.batch===f.batch?t('Ваша партия','Сіздің уақытыңыз'):t('Ближайшая партия','Келесі партия'))+'</small><b>'+when+'</b></span>'+icon('chevron',19),'batch')}</section>`
}
const catIcons=['grid','dumpling','users','egg','sandwich','bowl','cup']
const categoryBar=f=>D.cats.map((name,i)=>btn('cat:'+i,icon(catIcons[i],20)+loc(name),'cat','',pressed(f.cat===i))).join('')
const favorite=(id,on)=>btn('fav:'+id,icon('heart',19),'fav',t('В избранное','Таңдаулыларға'),pressed(on))
function card(s,p,f,favs,n){
 const slots=D.slots(s,[{id:p.id,qty:1}],f.mode),out=!slots.length
 const mark=out?t('Стоп-лист','Тоқтатылды'):p.id===0?t('Хит','Танымал'):p.id===1?t('Без мяса','Етсіз'):p.cat===3?t('До '+s.settings.breakfast+':00',s.settings.breakfast+':00 дейін'):p.cat===2?D.setSize(p)+' '+piece():''
 const label=(p.cat===1&&p.id!==4?t('Манты ','Мәнті · '):'')+(p.cat===1&&!kk?loc(p.name).replace(/^С /,'с '):loc(p.name))
 return `<article class="tile ${out?'out':''}">
 <div class="food">${btn('pick:'+p.id,(n>=4?picture(p.img,true,'loading="lazy" fetchpriority="low"').replace(' src=',' data-src='):picture(p.img,true,'fetchpriority="low"')),'photo',label)}
 ${mark?'<span class="tag m'+p.id+'">'+mark+'</span>':''}${favorite(p.id,favs.includes(p.id))}</div>
 <div class="body">${btn('pick:'+p.id,esc(label),'name')}<p>${esc(loc(p.desc))}</p>
 <div class="row"><strong>${money(p.price)} <small>${unit(p)}</small></strong>${btn('pick:'+p.id,icon('plus',22),'quick',t('Выбрать ','Таңдау ')+label,out?'disabled':'')}</div></div></article>`
}
function catalog(s,f){
 const now=Date.now(),breakfast=now-D.start(D.day(now))<s.settings.breakfast*36e5&&now-D.start(D.day(now))>=9*36e5
 const q=f.q.trim().toLowerCase()
 const list=s.menu.filter(p=>(f.cat?p.cat===f.cat:q||p.cat!==3||breakfast)&&[...p.name,...p.desc,...D.cats[p.cat]].join(' ').toLowerCase().includes(q)&&(!f.only||D.slots(s,[{id:p.id,qty:1}],f.mode).length))
 if(f.sort)list.sort((a,b)=>f.sort*(a.price-b.price))
 else if(!f.cat&&breakfast)list.sort((a,b)=>(b.cat===3)-(a.cat===3))
 return list
}
function cards(s,f,favs,first=false){
 const list=catalog(s,f).slice(0,first?4:undefined)
 return list.map((p,i)=>card(s,p,f,favs,i)).join('')||empty('search',t('Ничего не нашлось','Ештеңе табылмады'),'',btn('reset',t('Сбросить фильтры','Сүзгілерді тазалау'),'dark'))
}
function storefront(s,branch=0,f=defaultFilter(),favs=[],first=false){
 const slot=slotFor(s,f)
 return feature(s,f,slot,first)+`<section id="menu">
 <div class="row menutitle"><h2>${t('Меню','Мәзір')}</h2>
 <div class="seg">${[0,1].map(i=>btn('mode:'+i,icon(i?'truck':'bag',18)+loc(D.modes[i]),'','',pressed(f.mode===i))).join('')}</div>
 <div class="searchbar"><label class="search">${icon('search',20)}<input type="search" autocomplete="off" aria-label="${t('Поиск','Іздеу')}" placeholder="${t('Поиск по меню','Мәзірден іздеу')}" id="query" value="${esc(f.q)}"></label>${btn('filters',icon('filters',19),'round',t('Фильтры','Сүзгілер'),pressed(f.sort||f.only))}</div></div>
 <div class="categories">${categoryBar(f)}</div>
 <div id="grid" class="grid">${cards(s,f,favs,first)}</div></section>
 <a class="groupwide" href="together.html">${icon('users',32)}<h3>${t('Собрать общий заказ','Ортақ тапсырыс жасау')}</h3>${icon('right',28)}</a>`
}

function optionForm(p,l){
 const {opts,extras}=D.custom(p)
 return opts.map(({key,title,items})=>select(key,loc(title),items.map((x,i)=>[i,loc(x)+(x[2]?' +'+money(x[2]):'')]),l.choices?.[key]||0)).join('')+
 (extras.length?'<div class="extras wide">'+extras.map(i=>check('add'+i,esc(loc(D.additions[i]))+' +'+money(D.additions[i][2]),l.add?.includes(i))).join('')+'</div>':'')
}
function optionsOf(p,fd){
 const {opts,extras}=D.custom(p)
 return {choices:Object.fromEntries(opts.map(o=>[o.key,Number(fd.get(o.key))])),add:extras.filter(i=>fd.has('add'+i)),note:fd.get('posRemark')||''}
}

;
'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const page=document.body.dataset.page,staff=['admin','cashier','kitchen'].includes(page),role=staff?page:'guest'
const demo=$('[name=app-mode]').content==='demo',prefix='mantovarka.1.'+(demo?'demo.':'live.')
const main=$('main'),modal=$('#modal'),uuid=()=>crypto.randomUUID()
const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??fallback}catch{return fallback}}
const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v))
kk=get('kk',false)
const branch=0
let groupKey=!staff&&['cart','together'].includes(page)&&/^#[a-f0-9-]{36}$/.test(location.hash)?location.hash.slice(1):''
let me=demo?(get('me')||uuid()):''
if(demo&&!get('me'))put('me',me)
let state=D.view(D.init(),{role,id:me,key:groupKey}),busy=false,locked=!demo&&staff,serial=0,toastTimer
const errors={
 reserved:['Часть уже заказана. Проверьте количество.','Бір бөлігіне тапсырыс берілген. Санды тексеріңіз.'],
 promo:['Проверьте промокод','Промокодты тексеріңіз'],minimum:['Сумма заказа меньше минимума для промокода','Промокодқа тапсырыс сомасы жеткіліксіз'],
 input:['Проверьте введённые данные','Енгізілген деректерді тексеріңіз'],stock:['Блюдо недоступно на выбранную дату','Бұл күні тағам жоқ'],
 changed:['Данные изменились. Проверьте заказ ещё раз.','Деректер өзгерді. Тапсырысты қайта тексеріңіз.'],
 phone:['Введите номер Казахстана, например +7 700 000 00 00','Қазақстан нөмірін енгізіңіз, мысалы +7 700 000 00 00'],
 address:['Уточните улицу и номер дома','Көше мен үй нөмірін көрсетіңіз'],paused:['Приём заказов временно закрыт','Тапсырыс қабылдау уақытша жабық'],
 time:['Выберите доступное время получения','Қолжетімді уақытты таңдаңыз'],date:['Выберите другую дату','Басқа күнді таңдаңыз'],
 invite:['Заказ уже закрыт или ссылка недействительна. В демо откройте ссылку в том же браузере.','Тапсырыс жабық немесе сілтеме жарамсыз. Демо сілтемесін сол браузерде ашыңыз.'],
 name:['Это имя уже занято. Добавьте инициал.','Бұл есім бар. Тегіңіздің бірінші әрпін қосыңыз.'],
 full:['Достигнут лимит. Оформите отдельный заказ.','Шекке жеттіңіз. Бөлек тапсырыс беріңіз.'],
 empty:['Выберите от 1 до 60 позиций','1–60 тағам таңдаңыз'],host:['Оформляет организатор','Ұйымдастырушы рәсімдейді'],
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
const detail=l=>l.details.map(loc).join(' · ')
function lines(o){
 return '<div class="lines">'+o.lines.map(l=>`<div><div class="row"><b>${l.person?esc(l.person)+" · ":""}${l.qty} × ${esc(loc(l.name))}</b>${role==='kitchen'?'':'<b>'+money(l.cost)+'</b>'}</div>
 ${l.details.length?'<small>'+esc(detail(l))+'</small>':''}
 ${l.note?'<p class="notice">'+esc(l.note)+'</p>':''}</div>`).join('')+(o.note?'<p class="notice">'+esc(o.note)+'</p>':'')+'</div>'
}
const priceRow=(l,v,c='')=>`<div class="row ${c}"><span>${l}</span><b>${money(v)}</b></div>`
const summary=b=>`<div class="sums">${b.discount?priceRow(esc(b.code),-b.discount,"green"):""}${b.mode===1?priceRow(t('Доставка','Жеткізу'),b.fee):''}${b.used?priceRow(t('Бонусы','Бонустар'),-b.used,'green'):''}${priceRow(b.payment||b.paid?t('Оплачено','Төленді'):t('Итого','Барлығы'),b.total,'grand')}</div>`
async function api(a){
 let r
 try{r=await fetch('/api/'+(a?'action':'state')+'?role='+role+(groupKey?'&group='+groupKey:''),{cache:'no-store',...(a?{method:'POST',headers:{'Content-Type':'application/json','X-Mantovarka':'1'},body:JSON.stringify(a)}:{})})}catch{throw Error('offline')}
 const result=await r.json()
 if(result.locked){locked=true;modal.close();render();return result}
 if(!r.ok)throw Error(result.error||'input')
 return result
}
async function command(a,actor=me){
 if(busy)throw Error('changed')
 if(a.type==='counter')a.branch=branch
 busy=true;serial++
 try{
  if(demo){
   const save=()=>{
    const raw=get('state',D.init())
    D.apply(raw,a,{role,id:actor,key:groupKey},uuid())
    put('state',raw)
    state=D.view(raw,{role,id:actor,key:groupKey})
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
  const next=demo?D.view(get('state',D.init()),{role,id:me,key:groupKey}):await api()
  if(ticket!==serial||next.locked)return
  const changed=force||locked||JSON.stringify(next)!==JSON.stringify(state)
  state=next;me=next.me||me;locked=false
  if(changed)render()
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
 await window.makeQR(canvas,link,{width:720,margin:4,errorCorrectionLevel:'M',color:{dark:'#381a16'}})
 if($('#qr')!==image)return
 image.src=canvas.toDataURL()
 $('#download').href=image.src;$('#download').download=name+'.png'
}

;
if(demo&&!get('state')){
 const s=D.init(),now=Date.now(),slot=D.slots(s)[0]
 for(const [i,[name,ids,stage,method]] of [
  ['Алия',[[5,1],[12,2]],4,'card'],['Дамир',[[0,6],[1,2],[15,1]],4,'cash'],['Мирас',[[2,5],[14,1]],4,'kaspi'],['Сара',[[18,1],[16,2]],4,'kaspi'],
  ['Тимур',[[0,5],[14,2]],2,'card'],['Лейла',[[2,6],[12,1]],1,''],['Самат',[[3,5],[16,2]],0,''],['Асель',[[18,1],[12,2]],0,'']
 ].entries()){
  const at=now-(9-i)*5*60000,number=++s.seq,mode=i%2
  const b=D.bill(s,ids.map(([id,qty])=>({id,qty,note:id===2?'Без зелени':''})),mode)
  const batch=stage===4?at:slot.batch
  s.orders.unshift({...b,owner:'example',request:uuid(),mode,number,at,branch:0,stage,name,phone:'',n:0,address:mode?'Демо, 10':'',batch,when:batch+(mode?18e5:0),note:'',counter:false,...(method?{payment:{method,at,total:b.total,change:0,received:b.total},rewarded:stage===4}:{})})
 }
 put('state',s)
}

;
'use strict'
let mode=get('mode',0),favorites=get('favorites',[]),picking,request=uuid()
const filter={...defaultFilter(),mode,batch:get('batch',0)}
const cart=()=>get('cart',[])
const count=()=>cart().reduce((n,x)=>n+x.qty,0)
let fields=demo?{name:'Алия',phone:'+7 700 000 00 00',address:t('Пример, дом 7','Үлгі, 7 үй')}:{}
let promo=get('promo','')
const together=()=>page==='together'&&state.group
const shared=()=>page==='cart'&&!!groupKey
const chosen=()=>shared()||together()?state.group?.lines||[]:cart()
const gLink=(path='together')=>path+'.html#'+groupKey
function save(items){
 put('cart',items);request=uuid()
 if(!items.length){promo='';put('promo','')}
}
function syncLocal(){
 mode=get('mode',0);favorites=get('favorites',[]);promo=get('promo','')
 filter.mode=mode;filter.batch=get('batch',0);render()
}
function frame(){
 $('header').innerHTML=head(page,0,count(),favorites.length)
 const items=[...nav().filter(i=>i[0]!=='deals'),['cart','cart.html',t('Корзина','Себет'),'bag']]
 $('#dock').innerHTML=items.map(([p,url,l,ic])=>`<a class="${page===p?'selected':''}" href="${url}">${icon(ic,21)}${l}${p==='cart'&&count()?'<b>'+count()+'</b>':''}</a>`).join('')
}
const lazy='IntersectionObserver' in window?new IntersectionObserver(list=>{
 for(const {target:img,isIntersecting} of list)if(isIntersecting){
  img.src=img.dataset.src
  delete img.dataset.src
  lazy.unobserve(img)
 }
},{rootMargin:'350px'}):null
function loadPhotos(root=main){
 for(const img of root.querySelectorAll('img[data-src]')){
  if(lazy)lazy.observe(img)
  else img.src=img.dataset.src
 }
}
function refreshCards(){
 lazy?.disconnect()
 $('#grid').innerHTML=cards(state,filter,favorites)
 loadPhotos()
 $$('.cat').forEach((el,i)=>el.setAttribute('aria-pressed',filter.cat===i))
 $('#query').value=filter.q
 $('[data-a=filters]').setAttribute('aria-pressed',!!(filter.only||filter.sort))
}
function favList(){
 const list=state.menu.filter(p=>favorites.includes(p.id))
 show(t('Избранное','Таңдаулылар'),list.length?'<div class="grid">'+list.map((p,i)=>card(state,p,filter,favorites,i)).join('')+'</div>':empty('heart',t('Сохраните любимые блюда','Сүйікті тағамдарды сақтаңыз'),t('Нажмите сердечко на карточке в меню.','Мәзірдегі жүректі басыңыз.'),menuLink()),'likedGrid')
 loadPhotos(modal)
}
const step=(n,k)=>`<div class="step">${btn('qty:'+k+':-1',icon(n===1&&k!=='item'?'close':'minus',17),'',t('Уменьшить','Азайту'),k==='item'&&n===1?'disabled':'')}<b>${n}</b>${btn('qty:'+k+':1',icon('plus',17),'',t('Увеличить','Көбейту'),n>=50?'disabled':'')}</div>`
const timing=(o,m=mode)=>o?dayName(o.d)+' · '+hh(o.batch)+(m===1?' → '+hh(o.when):''):t('Нет свободного времени','Бос уақыт жоқ')
const noSlot=()=>t('Нет подходящей партии на три дня. Уменьшите количество или измените состав.','Үш күнге бос уақыт жоқ. Санды азайтыңыз немесе құрамын өзгертіңіз.')
const timePick=(slots)=>slots.find(x=>x.batch===filter.batch)||slots[0]
function times(dayIndex=-1){
 const items=cart()
 const list=items.length?D.slots(state,items,mode):batchList(state,filter)
 const ds=D.dates()
 if(dayIndex<0)dayIndex=Math.max(0,ds.indexOf(timePick(list)?.d))
 const entries=list.filter(o=>o.d===ds[dayIndex])
 show(t('Время приготовления','Дайындау уақыты'),`<div class="stack"><div class="subtabs tools">${ds.map((d,i)=>btn('timeDay:'+i,dayName(d),dayIndex===i?'dark':'light')).join('')}</div>
 <small>${mode?t('Готовность → получение. В пути около 30 минут.','Дайындық → алу. Жолға шамамен 30 минут.'):t('Готовность для самовывоза','Алып кетуге дайын уақыт')} ${t('Резервируем только при оформлении.','Тек тапсырыс рәсімделгенде сақтаймыз.')}</small>
 <div class="times">${entries.map(x=>btn('batch:'+x.batch,hh(x.batch)+(mode?' → '+hh(x.when):'')+'<small>'+t('Ещё ','Бос ')+Math.max(0,x.room)+' '+piece()+'</small>','choice','',pressed(filter.batch===x.batch))).join('')||'<p class="notice wide">'+t('В этот день нет подходящей партии','Бұл күні бос уақыт жоқ')+'</p>'}</div></div>`,'timeDialog')
}
function pick(id,i=-1,keep=null){
 const p=state.menu[id],x=keep||cart()[i]||{id,qty:p.cat===1?5:1,note:'',add:[],choices:{}}
 const {opts,extras}=D.custom(p)
 const manti=p.cat===1
 picking={id,i,qty:x.qty,rev:state.rev,request:uuid()}
 if(!p.open)return show(loc(p.name),empty('clock',t('Сейчас нет в меню','Қазір мәзірде жоқ'),''))
 show(manti?t('Собрать порцию','Порция жинау'):loc(p.name),`<form id="pick" class="builder">
 <section>${picture(p.img,false,'class="large"')}<div class="row"><b>${esc(loc(p.name))}</b><b>${money(p.price)} ${unit(p)}</b></div><p>${esc(loc(p.desc))}</p>
 <div class="slotHint" id="eta"></div></section>
 <div class="config stack">
 ${together()?field('person',t('Для кого готовим?','Кімге дайындаймыз?'),x.person||get('nick',''),'required maxlength="30" placeholder="'+t('Например, Алия','Мысалы, Әлия')+'"'):''}
 ${manti?'<fieldset><legend>'+t('Начинка','Салма')+'</legend><div class="flavors">'+state.menu.filter(z=>z.cat===1&&z.open).map(z=>'<label><input type="radio" name="filling" value="'+z.id+'" '+(z.id===p.id?'checked':'')+'><span>'+esc(loc(z.name))+'</span></label>').join('')+'</div></fieldset>':''}
 ${opts.map(({key,title,items})=>`<fieldset><legend>${loc(title)}</legend><div class="flavors">${items.map((opt,j)=>`<label><input type="radio" name="${key}" value="${j}" ${j===(x.choices[key]??0)?'checked':''}><span>${loc(opt)}</span></label>`).join('')}</div></fieldset>`).join('')}
 ${extras.length?'<fieldset><legend>'+t('Добавить','Қосу')+'</legend><div class="extras">'+extras.map(n=>check('add'+n,loc(D.additions[n])+'<b>+'+money(D.additions[n][2])+'</b>',x.add.includes(n))).join('')+'</div></fieldset>':''}
 ${field('posRemark',t('Пожелания кухне','Асүйге өтініш'),x.note,'maxlength="120" placeholder="'+t('Например, без зелени','Мысалы, көк шөпсіз')+'"')}
 </div><div class="buy row"><div id="step"></div><button class="red" id="buy"></button></div></form>`,'product')
 updatePick()
}
function draft(){
 const {id,qty}=picking,fd=new FormData($('#pick'))
 return {id,qty,...optionsOf(state.menu[id],fd),person:fd.get('person')?.trim()||''}
}
function previewItems(x){
 const items=[...chosen()]
 if(picking.i<0)items.push(x)
 else items[picking.i]=x
 return items
}
function updatePick(){
 const x=draft(),l=D.line(state,x),list=D.slots(state,previewItems(x),mode),o=timePick(list)
 $('#step').innerHTML=step(x.qty,'item')
 $('#buy').textContent=(together()?t('Добавить','Қосу'):picking.i>=0?t('Сохранить','Сақтау'):t('В корзину','Себетке'))+' · '+money(l.cost)
 $('#buy').disabled=!o
 $('#eta').innerHTML=o?icon('clock',18)+'<span>'+t('Готовность','Дайын уақыты')+' · '+timing(o,0)+(mode?'<br>'+t('Доставка к ','Жеткізу ')+hh(o.when):'')+'</span>':noSlot()
}
function groupPage(){
 const g=state.group
 const saved=get('myGroup','')
 const top=heading(t('Общий заказ','Ортақ тапсырыс'))
 if(!g)return top+`<div class="columns equal"><section class="panel stack"><h3>${t('За один стол','Бір дастарханға')}</h3>
 ${groupKey?'<p class="notice">'+loc(errors.invite)+'</p>':saved?'<a href="together.html#'+esc(saved)+'" class="light">'+t('Вернуться к заказу','Тапсырысқа оралу')+' →</a>':''}
 <p>${t('Соберите обед для семьи или коллег. Добавляйте порции по именам. Организатор выберет одно время и оформит весь заказ.','Отбасы немесе әріптестер үшін тағам таңдаңыз. Әр порцияға есім жазыңыз. Ұйымдастырушы тапсырысты бір уақытқа рәсімдейді.')}</p>
 ${btn('create',icon('users')+t('Создать общий заказ','Ортақ тапсырыс жасау'),'red')}
 <small>${demo?t('В демо добавьте все имена на этом устройстве.','Демода барлық есімді осы құрылғыда қосыңыз.'):t('Ссылка для приглашения действует 24 часа.','Шақыру сілтемесі 24 сағат жұмыс істейді.')}</small></section>${picture(5,false,'class="fullPhoto"')}</div>`
 const totals=new Map()
 let sum=0
 const chosenLines=g.lines.map(l=>{
  let fresh
  try{fresh=D.line(state,l)}catch{}
  if(fresh){sum+=fresh.cost;totals.set(l.person,(totals.get(l.person)||0)+fresh.cost)}
  return `<div class="cartLine">${picture(l.img)}<div><b>${esc(l.person)} · ${l.qty} × ${esc(loc(state.menu[l.id].name))}</b><small>${esc([detail(l),l.note].filter(Boolean).join(' · '))}</small><strong>${fresh?money(fresh.cost):loc(errors.stock)}</strong></div>
  ${g.host||l.mine?btn('drop:'+l.request,icon('close',16),'round',t('Удалить','Жою')):''}</div>`
 }).join('')
 return top+`<div class="columns"><div class="panel stack"><div class="row flex"><h3>${t('Порции','Порциялар')}</h3>${btn('groupMenu',icon('plus')+t('Добавить блюдо','Тағам қосу'),'red')}</div>
 ${chosenLines||'<p>'+t('Добавьте первое блюдо и укажите, для кого оно.','Алғашқы тағамды қосып, кімге екенін жазыңыз.')+'</p>'}
 ${demo?'<small>'+t('Для показа добавляйте имена в этом браузере.','Көрсету үшін осы браузерде есімдерді қосыңыз.')+'</small>':btn('invite',icon('qr')+t('Пригласить по ссылке','Сілтеме арқылы шақыру'),'light')}</div>
 <aside class="panel stack sticky"><h3>${t('Суммы по гостям','Әр қонақтың сомасы')}</h3>
 ${[...totals].map(([p,v])=>priceRow(esc(p),v)).join('')}
 ${priceRow(t('За блюда','Тағамдар'),sum,'grand')}
 <small>${t('Без учёта доставки, скидок и бонусов. Резерв после оформления.','Жеткізу, жеңілдік және бонус есептелмеген. Рәсімдеген соң сақталады.')}</small>
 ${g.host?(g.lines.length?'<a class="red" href="'+gLink('cart')+'">'+t('Выбрать время','Уақыт таңдау')+' →</a>':'')+btn('end',t('Закрыть общий заказ','Ортақ тапсырысты жабу'),'text'):'<p class="notice">'+loc(errors.host)+'</p>'}</aside></div>`
}
function locations(){
 const c=state.settings
 return heading(t('Доставка и контакты','Жеткізу және байланыс'))+`<div class="columns equal"><section class="panel stack">${icon('pin',31)}<h3>${city()} · ${address()}</h3>
 <p>${t('Ежедневно с 09:00 до 22:00. Доставка с 09:30.','Күн сайын 09:00–22:00. Жеткізу 09:30-дан.')} ${t('Завтраки до ','Таңғы ас ')+c.breakfast+t(':00.',':00-ге дейін.')}</p>
 <a class="red" href="https://2gis.kz/uralsk/firm/70000001089553003" target="_blank" rel="noopener">2ГИС · ${t('Открыть карту','Картаны ашу')} ${icon('arrow')}</a>
 <a class="light" href="tel:+77029079990">${icon('phone')} +7 702 907 99 90</a>
 <div class="tools"><a href="https://wa.me/77029079990" target="_blank" rel="noopener" class="text">WhatsApp ↗</a> <a href="https://instagram.com/mantovarka.aksay" target="_blank" rel="noopener" class="text">Instagram ↗</a></div></section>
 <section class="panel stack">${icon('truck',31)}<h3>${t('По Аксаю','Ақсай бойынша')}</h3>
 <p>${c.fee&&c.free?money(c.fee)+t(' за доставку. Бесплатно от ',' жеткізу ақысы. Тегін жеткізу ')+money(c.free)+'.':t('Доставка по городу бесплатно.','Қалада жеткізу тегін.')}</p>
 <p>${t('Закладываем 30 минут на дорогу после готовности. Адрес и время подтвердит сотрудник. Оплата при получении.','Тағам дайын болғаннан кейін жолға 30 минут бөлеміз. Қызметкер мекенжай мен уақытты растайды. Төлем алу кезінде.')}</p>
 ${menuLink()}${noteDemo()}</section></div>`
}
function deals(){
 const c=state.settings
 return heading(t('Акции и бонусы','Акциялар мен бонустар'))+`<div class="promos">
 ${c.percent?`<section class="coupon"><div><b>−${c.percent}%</b><h3>${t('Промокод','Промокод')} ${esc(c.code)}</h3>
 <p>${t('На блюда при заказе от ','Тапсырыс сомасы ')+money(c.min)+'.'}</p>${btn('coupon',t('Применить код','Кодты қолдану')+icon('right'),'dark')}</div>${picture(5)}</section>`:''}
 <section class="panel stack">${icon('gift',33)}<h3>${state.returning?t('С возвращением!','Қайта оралғаныңызға қуаныштымыз!'):t('Первая покупка','Алғашқы тапсырыс')}</h3><p>${c.cash+(state.returning&&c.cash?3:0)+t('% бонусами после оплаты и выдачи. За следующие покупки вернём ','% бонус төлем мен тапсырысты алғаннан кейін. Келесі сатып алулардан ')+(c.cash?c.cash+3:0)+t('%. Можно списать до 30% стоимости блюд.','%. Тағам бағасының 30%-ына дейін қолдануға болады.')}</p><a href="orders.html" class="light">${t('Мой баланс','Менің балансым')} · ${money(state.balance)}</a></section>
 <section class="panel stack">${icon('users',33)}<h3>${t('Ужин на четверых','Төрт адамға кешкі ас')}</h3><p>${esc(loc(state.menu[5].desc))}</p>${btn('pick:5',t('Собрать сет','Сет жинау')+' · '+money(state.menu[5].price),'dark')}</section></div>`
}

function render(){
 const focus=main.contains(document.activeElement)?document.activeElement:null
 const key=focus?.name||focus?.id,range=key&&focus.tagName==='INPUT'?[focus.selectionStart,focus.selectionEnd]:null
 if(page==='cart')remember()
 document.documentElement.lang=kk?'kk':'ru'
 frame()
 $('footer').innerHTML=foot(demo)
 if(page==='index'){
  const slot=slotFor(state,filter)
  if(!kk&&!filter.batch&&!favorites.length&&!filter.q&&!filter.cat&&!filter.sort&&!filter.only&&mode===0&&state.rev===0&&main.dataset.ready===undefined&&slot){
   $('.batch b').textContent=(slot.d===D.day()?'':dayName(slot.d)+' · ')+hh(slot.batch)
   const list=catalog(state,filter)
   const first=[...document.querySelectorAll('#grid article .photo')].map(x=>x.dataset.a)
   if(first.length===4&&first.every((a,i)=>a==='pick:'+list[i].id)){
    $('#grid').insertAdjacentHTML('beforeend',list.slice(4).map((p,i)=>card(state,p,filter,favorites,i+4)).join(''))
   }else refreshCards()
  }else{
   lazy?.disconnect()
   main.innerHTML=storefront(state,branch,filter,favorites,false)
  }
  main.dataset.ready=1
  loadPhotos()
 }
 else main.innerHTML=({locations,deals,orders,cart:checkout,together:groupPage})[page]()
 if(key&&range&&!modal.open){
  const input=main.querySelector('[name="'+CSS.escape(key)+'"],#'+CSS.escape(key))
  if(input){input.focus({preventScroll:true});if(range[0]!=null)input.setSelectionRange(...range)}
 }
}
function remember(){
 const f=$('#checkout')
 if(f){
  Object.assign(fields,Object.fromEntries(new FormData(f)))
  fields.spend=!!f.elements.spend?.checked
 }
}
const rowFor=(x,i)=>{
 const p=state.menu[x.id]
 let l
 try{l=D.line(state,x)}catch{}
 return `<div class="cartLine">${picture(p.img)}
 <div><b>${esc(loc(p.name))}</b><small>${l?esc([detail(l),l.note].filter(Boolean).join(' · ')):loc(errors.stock)}</small>
 <div class="row">${l?step(l.qty,i)+ '<b>'+money(l.cost)+'</b>':''}</div>
 ${l?btn('edit:'+i,t('Изменить состав','Құрамды өзгерту'),'text'):''}</div>
 ${btn('remove:'+i,icon('close',15),'round',t('Удалить','Өшіру'))}</div>`
}
function progress(b){
 const {free,fee}=state.settings,rest=free-b.subtotal
 if(!free||!fee||mode!==1)return ''
 return `<div class="progress"><div>${icon('truck',18)} <b>${rest>0?t('До бесплатной доставки ещё ','Тегін жеткізуге тағы ')+money(rest):t('Доставим бесплатно','Тегін жеткіземіз')}</b></div><progress max="${free}" value="${Math.min(b.subtotal,free)}"></progress></div>`
}
function checkout(){
 const items=chosen(),c=state.settings,slots=D.slots(state,items,mode),delivery=mode===1
 const isGroup=shared()
 const top=heading(isGroup?t('Общий заказ','Ортақ тапсырыс'):t('Корзина','Себет'),isGroup?'<a class="light" href="'+gLink()+'">'+t('К участникам','Қатысушылар')+'</a>':'')
 if(isGroup&&!state.group?.host)return top+empty('users',loc(errors.invite),'',menuLink())
 const selected=Number(fields.when)||(timePick(slots)?.when||0)
 const stale=!!fields.when&&!slots.some(o=>o.when===selected)
 const shifted=!fields.when&&filter.batch>Date.now()&&slots.length&&!slots.some(o=>o.batch===filter.batch)
 if(!items.length)return top+empty('bag',t('В корзине пока пусто','Себет әзірге бос'),promo?t('Промокод сохранён · ','Промокод сақталды · ')+esc(promo):t('Добавьте любимые блюда из меню','Мәзірден сүйікті тағамдарыңызды қосыңыз'),menuLink())
 let b,error,warning
 try{b=D.bill(state,items,mode,promo,state.balance,fields.spend,state.returning)}
 catch(e){
  if(e.message==='promo'||e.message==='minimum'){
   warning=message(e)+(e.message==='minimum'?' · '+money(c.min):'')
   b=D.bill(state,items,mode,'',state.balance,fields.spend,state.returning)
  }else error=message(e)
 }
 const suggestions=isGroup?[]:[12,16,14,17,11].filter(id=>state.menu[id].open&&!items.some(x=>x.id===id)).slice(0,3)
 return top+`<form class="columns" id="checkout"><div class="stack">
 <section class="panel"><div class="row"><h3>${t('Ваш выбор','Таңдауыңыз')}</h3><a class="text" href="${isGroup?gLink():'./#menu'}">+ ${t('Добавить','Қосу')}</a></div>
 ${isGroup?lines({lines:items.map(x=>{try{return D.line(state,x)}catch{return x}})}):items.map(rowFor).join('')}
 ${b?progress(b):''}</section>
 ${suggestions.length?'<div class="upsell">'+suggestions.map(i=>btn('pick:'+i,picture(i)+'<span>'+esc(loc(state.menu[i].name))+'<small>+ '+money(state.menu[i].price)+'</small></span>')).join('')+'</div>':''}
 <section class="panel stack"><h3>${t('Как получить заказ?','Қалай аласыз?')}</h3>
 <div class="seg">${[1,0].map(i=>btn('mode:'+i,loc(D.modes[i]),'','',pressed(i===mode))).join('')}</div>
 ${delivery?'':'<p>'+city()+' · '+address(branch)+'</p>'}
 ${shifted?'<small class="notice">'+t('Выбранная партия не вмещает этот заказ. Предлагаем ближайшее доступное время.','Таңдалған уақытқа орын жоқ. Ең жақын бос уақытты ұсынамыз.')+'</small>':''}
 <div class="fields">
 ${field('name',t('Имя','Аты'),fields.name,'required maxlength="40" autocomplete="given-name"')}
 ${field('phone',t('Телефон','Телефон'),fields.phone,'type="tel" required maxlength="25" placeholder="+7 7__ ___ __ __"')}
 ${delivery?field('address',t('Адрес в Аксае','Ақсайдағы мекенжай'),fields.address,'required minlength="5" maxlength="160"','wide'):''}
 ${select('when',t('Время получения','Алатын уақыт'),[...(stale||!slots.length?[['',t('Выберите другое время','Басқа уақыт таңдаңыз')]]:[]),...slots.map(o=>[o.when,dateTime(o.when)+(delivery?t(' · партия ',' · дайын ')+hh(o.batch):'')])],stale?'':selected,'wide')}
 ${field('note',t('Комментарий к заказу','Тапсырысқа ескерту'),fields.note,'maxlength="180"','wide')}</div>
 <small>${t('Время и адрес подтвердит сотрудник. Оплата при получении. При аллергии уточните состав до заказа.','Уақыт пен мекенжайды қызметкер растайды. Төлем алған кезде. Аллергия болса, құрамын алдын ала сұраңыз.')}</small></section>
 </div>
 <aside class="stack panel sticky">
 <h3>${t('Ваш заказ','Тапсырысыңыз')}</h3>
 ${noteDemo()}
 <div class="apply">${field('promo',t('Промокод','Промокод'),promo||fields.promo||'','maxlength="20" autocomplete="off" '+(promo?'readonly':''))}${btn(promo?'unpromo':'apply',promo?icon('close'):t('Применить','Қолдану'),'light',promo?t('Удалить код','Кодты жою'):'')}</div>
 ${warning?'<div class="alert" role="alert">'+warning+'. '+t('Удалите код, чтобы продолжить без скидки.','Жеңілдіксіз жалғастыру үшін кодты жойыңыз.')+'</div>':''}
 ${state.balance?check('spend',t('Списать бонусы до 30% · ','30%-ға дейін бонус пайдалану · ')+money(state.balance),fields.spend):''}
 ${b?priceRow(t('Блюда','Тағамдар'),b.subtotal)+summary({...b,mode}):'<p class="alert">'+error+'</p>'}
 ${!slots.length?'<p class="alert">'+noSlot()+'</p>':stale?'<p class="alert">'+loc(errors.time)+'</p>':''}
 <button id="submitOrder" class="red" ${!b||warning||!slots.length||stale||!c.online?'disabled':''}>${c.online?t('Оформить заказ','Тапсырыс беру'):loc(errors.paused)} ${icon('right',19)}</button>
 ${b?.earn?'<small class="green">'+t('Бонусы после оплаты и выдачи','Төлем мен тапсырысты алғаннан кейінгі бонус')+' · +'+b.earn+'</small>':''}</aside></form>`
}
function orders(){
 const list=state.orders.map(o=>`<article class="panel stack">
 <div class="row"><h3>№${o.number} · ${modeLabel(o)}</h3>${stamp(o)}</div>
 <b>${address(o.branch)} · ${dateTime(o.when)}</b>
 ${o.stage===5?'':'<div class="track">'+[0,1,2,...(o.mode===1?[3]:[]),4].map(i=>'<small class="'+(i<=o.stage?'on':'')+'">'+loc(D.stages[i])+'</small>').join('')+'</div>'}
 ${lines(o)}${summary(o)}
 <div class="tools">${btn('again:'+o.number,t('Повторить заказ','Қайталау'),'light')}
 ${o.stage===0&&!o.paid?btn('cancel:'+o.number+':0',t('Отменить','Бас тарту'),'text'):''}
 ${demo?'<a href="kitchen.html" class="light">'+t('Показать кухню','Асүйді көрсету')+' ↗</a>':''}</div>
 </article>`).join('')
 return heading(t('Мои заказы','Тапсырыстарым'))+`<div class="columns"><div class="stack">${list||empty('order',t('Здесь будут ваши заказы','Тапсырыстарыңыз осында болады'),'',menuLink())}</div>
 <aside class="panel stack reward">${icon('gift',32)}<h3>${t('Мои бонусы','Менің бонустарым')}</h3>
 <h2>${money(state.balance)}</h2><p>${(state.settings.cash+(state.returning&&state.settings.cash?3:0))+t('% от стоимости блюд после скидок. Бонусы и заказы привязаны к этому браузеру.','% жеңілдіктен кейінгі тағамдар құнынан. Бонустар мен тапсырыстар браузерге байланысты.')}</p>
 <a class="dark" href="deals.html">${t('Все акции','Акциялар')}</a></aside></div>`
}
async function action(a,k,v){
 switch(a){
  case 'times':return times()
  case 'timeDay':return times(+k)
  case 'batch':
   filter.batch=+k;put('batch',+k);modal.close();render();toast(t('Готовность · ','Дайын уақыты · ')+dateTime(+k));return
  case 'build':{
   const next=slotFor(state,filter)
   const open=state.menu.find(p=>p.cat===1&&D.slots(state,[{id:p.id,qty:1}],mode).some(o=>o.batch===next?.batch))
   if(!open)return toast(loc(errors.stock))
   return pick(open.id)
  }
  case 'create':{
   const prev=groupKey
   groupKey=uuid()
   try{await command({type:'create'})}catch(e){groupKey=prev;throw e}
   put('myGroup',groupKey);history.replaceState(null,'',gLink());render();return
  }
  case 'invite':{
   const url=new URL(gLink(),location.href).href
   show(t('Общий заказ','Ортақ тапсырыс'),`<div class="stack"><img id="qr" width="180" height="180" alt="QR"><small>${t('По ссылке видны имена и блюда. Не указывайте личные данные.','Сілтеме арқылы есімдер мен тағамдар көрінеді. Жеке деректерді жазбаңыз.')}</small>${field('url',t('Ссылка','Сілтеме'),url,'readonly') }${btn('copy',t('Скопировать ссылку','Сілтемені көшіру'),'dark')}<a id="download" class="light">${t('Скачать QR','QR жүктеу')}</a></div>`)
   return shareQr(url,'Mantovarka')
  }
  case 'copy':
   try{await navigator.clipboard.writeText($('[name=url]').value);$('[data-a=copy]').textContent=t('Скопировано','Көшірілді')}catch{$('[name=url]').select()}
   return
  case 'groupMenu':
   return show(t('Добавить блюдо','Тағам қосу'),'<div class="miniList">'+state.menu.filter(p=>p.open).map(p=>btn('pick:'+p.id,picture(p.img)+'<span>'+esc(loc(p.name))+'<small>'+money(p.price)+' '+unit(p)+'</small></span>'+icon('plus',17))).join('')+'</div>')
  case 'end':return show(t('Закрыть заказ для всех?','Тапсырыс жабылсын ба?'),btn('confirmEnd',t('Закрыть заказ','Жабу'),'dark'))
  case 'confirmEnd':
   await command({type:'closeGroup'});put('myGroup','');location.replace('together.html');return
  case 'drop':await command({type:'remove',request:k});render();return
  case 'mode':
   if($('#checkout')){$('#checkout').elements.when.value='';fields.when=''} 
   mode=+k;filter.mode=mode;put('mode',mode);render();return
  case 'favs':return favList()
  case 'nav':return show('Mantovarka','<nav class="stack">'+nav().map(([,url,l,ic])=>'<a href="'+url+'" class="row">'+l+icon(ic)+'</a>').join('')+'<a href="locations.html" class="row">'+t('Доставка и контакты','Жеткізу және байланыс')+icon('pin')+'</a><a class="dark" href="cart.html">'+t('Корзина','Себет')+' · '+count()+'</a></nav>')
  case 'fav':
   favorites=favorites.includes(+k)?favorites.filter(i=>i!==+k):[+k,...favorites]
   put('favorites',favorites);frame()
   if(page==='index')refreshCards()
   if(modal.open)favList()
   return
  case 'pick':return pick(+k)
  case 'edit':return pick(cart()[+k].id,+k)
  case 'cat':filter.cat=+k;refreshCards();return
  case 'filters':return show(t('Фильтры','Сүзгілер'),'<form class="stack" id="filters">'+select('sort',t('Сортировка','Сұрыптау'),[[0,t('Рекомендуем','Ұсыныстар')],[1,t('Сначала дешевле','Алдымен арзан')],[-1,t('Сначала дороже','Алдымен қымбат')]],filter.sort)+check('only',t('Только доступные','Тек бар тағамдар'),filter.only)+'<button class="red">'+t('Применить','Қолдану')+'</button></form>')
  case 'reset':Object.assign(filter,{cat:0,q:'',sort:0,only:false});modal.close();refreshCards();return
  case 'remove':case 'qty':{
   if(k==='item'){picking.qty+=+v;updatePick();return}
   const items=cart(),x=items[+k]
   if(!x)throw Error('changed')
   if(a==='remove'||(x.qty+=+v)===0)items.splice(+k,1)
   save(items);render();return
  }
  case 'apply':case 'unpromo':
   promo=a==='apply'?$('[name=promo]').value.trim().toUpperCase():''
   if(!promo&&a==='apply')return toast(loc(errors.promo))
   $('[name=promo]').value=promo;put('promo',promo);render();return
  case 'coupon':put('promo',state.settings.code);location.href=count()?'cart.html':'./#menu';return
  case 'again':{
   const o=state.orders.find(o=>o.number===+k)
   const items=[...cart(),...o.lines.map(({id,choices,add,note,qty})=>({id,choices,add,note,qty}))]
   D.bill(state,items,mode);save(items);location.href='cart.html';return
  }
 }
}
async function submitForm(f,v){
 if(f.id==='pick'){
  if(picking.rev!==state.rev)throw Error('changed')
  const x=draft(),items=previewItems(x)
  D.line(state,x)
  if(items.length>60)throw Error('full')
  if(!D.slots(state,items,mode).length)throw Error('time')
  if(page==='together'&&!state.group)throw Error('invite')
  if(together()){
   await command({type:'join',item:x,request:picking.request,rev:state.rev});put('nick',x.person)
   modal.close();render();return
  }
  save(items);modal.close();frame()
  if(page==='cart')render()
  toast(picking.i===-1?t('Добавлено в корзину','Себетке қосылды'):t('Сохранено','Сақталды'),page!=='cart')
 }
 if(f.id==='filters'){
  filter.sort=+v.sort;filter.only=!!v.only
  modal.close();refreshCards()
 }
 if(f.id==='checkout'){
  const items=chosen()
  if(!promo&&v.promo.trim()){action('apply');return}
  const b=D.bill(state,items,mode,promo,state.balance,!!v.spend,state.returning)
  await command({...v,type:'order',items:shared()?undefined:items,group:shared(),version:state.group?.version,mode,code:promo,request,rev:state.rev,total:b.total,when:+v.when})
  if(!shared())save([])
  else{put('myGroup','');put('promo','')}
  put('batch',0);location.replace('orders.html')
 }
}
document.addEventListener('input',e=>{if(e.target.id==='query'){filter.q=e.target.value;refreshCards()}})
document.addEventListener('change',e=>{
 if(e.target.form?.id==='pick'&&e.target.name!=='posRemark'&&e.target.name!=='person'){
  if(e.target.name==='filling')pick(+e.target.value,picking.i,draft())
  else updatePick()
 }
 if(e.target.name==='spend'||e.target.name==='when')render()
})
window.addEventListener('hashchange',()=>{if(['cart','together'].includes(page))location.reload()})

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
 }catch(err){report(err);refresh(err.message==='time')}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(busy)return
 try{await submitForm(e.target,Object.fromEntries(new FormData(e.target)))}
 catch(err){report(err);refresh(err.message==='time')}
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
let localDay=Math.floor(Date.now()/60000)
setInterval(()=>{
 const rollover=localDay!==Math.floor(Date.now()/60000);localDay=Math.floor(Date.now()/60000)
 if(!document.hidden&&!locked&&(!demo||rollover))refresh(rollover&&!staff&&['index','cart'].includes(page))
},staff||['orders','together','cart'].includes(page)?3200:12000)
refresh(true)
