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
const admin=role==='admin',cook=role==='kitchen'
const labels=()=>({admin:t('Управление','Басқару'),cashier:t('Касса','Касса'),kitchen:t('Кухня','Асүй')})
const tabs=()=>({orders:t('Заказы','Тапсырыстар'),stock:t('Меню и стоп-лист','Мәзір мен стоп-тізім'),pos:t('Касса','Касса'),stats:t('Аналитика','Талдау'),settings:t('Настройки','Баптаулар')})
const when=o=>o.counter?t("Сразу","Бірден"):dateTime(o.batch)
const clock=dateTime
let stockDay=0,batchFilter=0,editRev,statsDays=0,tab='',filterStage=0,period='all',audioCtx,sound=false,lastSeen
const register=createRegister({
 tr:t,number:o=>o.number,stampTime:clock,day:D.day,mode:o=>modeLabel(o),
 valid:o=>o.stage!==5,product:p=>loc(p.name),source:o=>o.lines,image:p=>'s'+p.img,available:p=>D.available(state,p,D.day())>0&&(p.cat!==3||((Date.now()-D.start(D.day()))/36e5>=9&&(Date.now()-D.start(D.day()))/36e5<state.settings.breakfast)),
 select,tableLabel:n=>t('Стол ','Үстел ')+n,categories:()=>D.cats.map(loc),limit:50,maxLines:60,maxTable:50,
 primary:'red',light:'light',dark:'dark',lines,summary,
 calculate:x=>D.line(state,x,branch),noteOf:x=>x.note,lineInfo:x=>[detail(x),x.note].filter(Boolean).join(" · "),
 optionForm,optionsOf,afterSend(){filterStage=0}
})
function chime(){
 if(!sound)return
 const gain=audioCtx.createGain(),osc=audioCtx.createOscillator(),time=audioCtx.currentTime
 osc.frequency.setValueAtTime(640,time);osc.frequency.setValueAtTime(850,time+.12)
 gain.gain.setValueAtTime(.06,time);gain.gain.exponentialRampToValueAtTime(.0002,time+.6)
 osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(time+.65)
}
function prepare(all){
 const pending=all.filter(o=>o.stage<2)
 if(!pending.length)return ''
 const ls=pending.flatMap(o=>o.lines)
 const {units,pieces}=D.need(ls)
 const rows=Object.entries(units).filter(([id])=>D.menu[id].cat!==2).map(([id,n])=>{
  const p=ls.find(l=>l.id===+id)||state.menu?.[id]||D.menu[id]
  return [loc(p.name),n,+id]
 }).sort((a,b)=>b[1]-a[1])
 return `<details class="panel prep"><summary>${t('Сколько готовить','Қанша дайындау керек')}${pieces?' · '+t('манты с учётом сетов','сетпен бірге мәнті')+' · '+pieces+' '+piece():''}</summary>
 <div>${rows.map(([name,n,id])=>'<div class="row"><span>'+esc(name)+'</span><b>× '+n+'</b></div>').join('')}</div>
 <small>${t('Состав сетов уже включён. Соусы и пожелания указаны в заказах.','Сеттердің құрамы есептелді. Тұздықтар мен өтініштер тапсырыста көрсетілген.')}</small></details>`
}
function ticket(o){
 const s=o.stage,n=o.number
 const next=[t('Начать готовить','Дайындауды бастау'),t('Готово к выдаче','Беруге дайын'),o.mode===1?t('Передать курьеру','Курьерге беру'):t('Выдать','Беру'),t('Доставлено','Жеткізілді')][s]
 const canAdvance=s<4&&(admin||cook||s>=2)
 return `<article class="panel stack ticket stage${s}" id="order${n}">
 <div class="row"><h3>№${n}</h3>${stamp(o)}</div>
 <div class="timing">${icon('clock',18)} ${when(o)} · ${modeLabel(o)}</div>
 ${!cook?'<div><b>'+esc(o.name)+'</b>'+(o.phone?' · <a href="tel:+'+esc(o.phone)+'">+'+esc(o.phone)+'</a>':'')+(o.address?'<p>'+esc(o.address)+'</p>':'')+(o.group?'<small>'+esc(o.group)+'</small>':'')+'</div>':''}
 ${o.mode===1?'<b class="shopBadge">'+t('Доставить к ','Жеткізу ')+hh(o.when)+'</b>':''}
 ${lines(o)}
 ${cook?'':summary(o)+register.paymentTag(o)}
 ${canAdvance?btn('advance:'+n+':'+s,next+icon('right',18),s===0?'red':'dark'):''}
 ${!cook&&s<4&&!o.payment?btn('cancel:'+n+':'+s,t('Отменить','Тоқтату'),'text'):''}
 </article>`
}
function board(){
 const all=state.orders.filter(o=>period==='all'||D.day(o.batch)===period)
 const pending=all.filter(o=>o.stage<2&&!o.counter)
 const times=[...new Set(pending.map(o=>o.batch))].sort((a,b)=>a-b)
 if(!times.includes(batchFilter))batchFilter=0
 const pool=batchFilter?all.filter(o=>o.batch===batchFilter):all
 const labels=[t('В работе','Белсенді'),...D.stages.slice(0,cook?2:4).map(loc),...(cook?[]:[t('Архив','Мұрағат')])]
 const matches=(o,i)=>i===0?o.stage<4:i===5?o.stage>=4:o.stage===i-1
 const list=pool.filter(o=>matches(o,filterStage))
 if(cook)list.sort((a,b)=>a.batch-b.batch)
 return `<div class="stack">
 <div class="row flex"><div class="subtabs">${labels.map((l,i)=>btn('filter:'+i,l+' · '+pool.filter(o=>matches(o,i)).length,'smallBtn','',pressed(filterStage===i))).join('')}</div>
 ${select('period',t('День получения','Алатын күн'),[['all',t('Все даты','Барлық күндер')],...D.dates().map(d=>[d,dayName(d)])],period)}</div>
 ${cook&&times.length?'<div class="batchList">'+btn('batch:0',t('Вся очередь','Барлығы'),!batchFilter?'dark':'light')+times.map(b=>{
 const ls=pending.filter(o=>o.batch===b).flatMap(o=>o.lines)
 return btn('batch:'+b,dateTime(b)+' · '+D.need(ls).pieces+' / '+state.settings.capacity+' '+piece(),b===batchFilter?'dark':'light')
 }).join('')+'</div>':''}
 ${prepare(pool)}
 <div class="tickets">${list.map(ticket).join('')||empty('order',t('Здесь пока нет заказов','Мұнда тапсырыс жоқ'),t('Заказы обновляются автоматически','Тапсырыстар автоматты түрде жаңартылады'))}</div></div>`
}
const num=(key,title,value,min,max)=>field(key,title,value,'type="number" inputmode="numeric" min="'+min+'" max="'+max+'" required')
const submit=()=>'<button class="red">'+t('Сохранить','Сақтау')+'</button>'
function render(){
 document.documentElement.lang=kk?'kk':'ru'
 const links=Object.entries(labels()).filter(([k])=>k!==role).map(([k,l])=>'<a href="'+k+'.html" class="light">'+l+'</a>').join('')
 $('header').innerHTML=`<div class="wrap bar staffbar">${logo}<div class="tools">${links}${langBtn()}${!locked&&!demo?btn('logout',t('Выйти','Шығу'),'text'):''}</div></div>`
 if(locked){
  main.innerHTML=`<form class="panel stack login" id="login"><h1>${labels()[role]}</h1>
  ${field('password',t('Пароль сотрудника','Қызметкер құпиясөзі'),'','type="password" autocomplete="current-password" required')}
  <button class="red">${t('Войти','Кіру')}</button></form>`
  return
 }
 const latest=state.orders[0]?.number
 if(lastSeen&&latest>lastSeen)chime()
 if(latest)lastSeen=latest
 const jump=location.hash.slice(1)
 tab=cook?'orders':Object.keys(tabs()).includes(jump)&&(admin||['orders','pos'].includes(jump))?jump:admin?'orders':'pos'

 const actions=(tab==='orders'?btn('sound',icon('bell',18)+t('Звук','Дыбыс')+(sound?' ✓':''),'light','',pressed(sound)):'')+(cook||admin&&tab!=='pos'?'':btn('qr',icon('qr',21),'round','QR')+register.newButton())
 const title=heading(labels()[role],'<div class="tools">'+actions+'</div>')
 const bar=cook?'':'<nav class="tabs">'+Object.entries(tabs()).filter(([k])=>admin||['orders','pos'].includes(k)).map(([id,l])=>'<a href="#'+id+'" '+(tab===id?'aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav>'
 const note=demo?'<small class="demo">'+t('Демо · Примеры заказов в этом браузере','Демо · Осы браузердегі тапсырыс үлгілері')+'</small>':''
 const body={pos:register.dashboard,orders:board,settings,stock:products,stats}[tab]()
 const preserve=$('#settings')&&tab==='settings'&&$('#settings').dataset.changed&&document.documentElement.lang===$('#settings').dataset.lang
 if(!preserve)main.innerHTML=title+note+bar+body
}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)})
document.addEventListener('input',e=>{
 if(e.target.form?.id==='settings'){
  e.target.form.dataset.changed='1';e.target.form.dataset.lang=document.documentElement.lang
 }
})
document.addEventListener('change',e=>{
 if(e.target.name==='period'){period=e.target.value;render()}

})
async function action(a,k,v){
 if(a.startsWith('pos'))return register.action(a,k,v)
 if(a==='days'){statsDays=+k;render();return}
 if(a==='stockDay'){stockDay=+k;render();return}
 if(a==='batch'){batchFilter=+k;render();return}
 if(a==='toggle'){
  const p=state.menu[+k],date=D.day(Date.now(),stockDay)
  await command({...p,type:'save',rev:state.rev,date,limit:D.cap(state,p.id,date),open:!p.open})
  render();toast(p.open?t('Продажи остановлены','Сатылым тоқтатылды'):t('В продаже','Сатылымда'));return
 }
 if(a==='csv')return exportPayments()
 if(a==='edit')return edit(+k)
 if(a==='qr'){
  const url=new URL('./',location.href).href
  show(t('Меню по QR','QR мәзірі'),`<div class="stack"><img id="qr" width="180" height="180" alt="QR"><a class="red" id="download">${t('Скачать QR','QR жүктеу')} ↓</a><a class="light" href="${url}">${t('Открыть меню','Мәзірді ашу')}</a>${noteDemo()}</div>`)
  return shareQr(url,'Mantovarka-menu')
 }
 if(a==='sound'){
  if(!audioCtx)audioCtx=new AudioContext()
  await audioCtx.resume();sound=!sound;chime()
 }
 if(a==='logout')await command({type:'logout'})
 if(a==='filter')filterStage=+k
 render()
}
async function submitForm(f,v){
 if(f.id.startsWith('pos'))return register.submit(f,v)
 const id=Number(f.dataset.id)
 if(f.id==='login'){await command({type:'login',password:v.password});render();return}
 if(f.id==='edit'){
  await command({type:'save',id,rev:editRev,name:[v.ru,v.kk],desc:[v.desc,v.kz],price:+v.price,open:!!v.open,date:f.dataset.date,limit:+v.limit})
 }
 if(f.id==='settings'){
  try{await command({type:'settings',rev:+f.dataset.rev,fee:+v.fee,free:+v.free,cash:+v.cash,code:v.code,percent:+v.percent,min:+v.min,online:!!v.online,capacity:+v.capacity,delay:+v.delay,breakfast:+v.breakfast})}
  finally{delete f.dataset.changed}
 }
 modal.close();render();toast(t('Сохранено','Сақталды'))
}

function products(){
 const d=D.day(Date.now(),stockDay)
 return `<div class="stack"><div class="tools">${D.dates().map((d,i)=>btn('stockDay:'+i,dayName(d),i===stockDay?'dark':'light')).join('')}</div>
 <p class="notice">${t('Лимит действует на выбранный день. Цена и стоп-лист общие для всех дат. Сеты также расходуют отдельные начинки.','Шектеу таңдалған күнге қолданылады. Баға мен тоқтату тізімі барлық күнге ортақ. Сетке салмалар да жұмсалады.')}</p>
 <div class="inventory">${state.menu.map(p=>`<article class="panel stockItem">
 ${picture(p.img)}<div><strong>${esc(loc(p.name))}</strong><small>${money(p.price)} · ${t('Доступно','Қолда бар')} ${D.available(state,p,d)} / ${D.cap(state,p.id,d)}</small>
 ${btn('edit:'+p.id,icon('edit',16)+t('Изменить','Өзгерту'),'text')}</div>
 <div class="tools">${btn('toggle:'+p.id,p.open?t('В продаже','Сатылымда'):t('В стоп-листе','Тоқтатылды'),'stockBtn','',pressed(p.open))}</div>
 </article>`).join('')}</div></div>`
}
function edit(id){
 const p=state.menu[id],d=D.day(Date.now(),stockDay)
 editRev=state.rev
 show(t('Карточка блюда','Тағам картасы'),`<form class="stack" id="edit" data-id="${id}" data-date="${d}">
 <div class="fields">${field('ru','Название',p.name[0],'required maxlength="60"')+field('kk','Атауы',p.name[1],'required maxlength="60"')}
 ${field('desc','Состав',p.desc[0],'required maxlength="300"','wide')+field('kz','Құрамы',p.desc[1],'required maxlength="300"','wide')}</div>
 ${num('price',t('Цена, ₸','Бағасы, ₸'),p.price,50,500000)}
 ${num('limit',t('Дневной лимит','Күндік шек')+' · '+dayName(d),D.cap(state,id,d),state.booked.used[d]?.[id]||0,9999)}
 <small>${t('Уже заказано','Тапсырыс берілгені')} · ${state.booked.used[d]?.[id]||0}</small>
 ${check('open',t('В продаже','Сатылымда'),p.open)}
 ${submit()}</form>`,'editor')
}
function settings(){
 const c=state.settings
 return `<form class="stack" id="settings" data-rev="${state.rev}">
 <div class="columns equal"><section class="panel stack"><h3>${t('График кухни','Асүй кестесі')}</h3>
 ${check('online',t('Приём онлайн-заказов','Онлайн тапсырыстарды қабылдау'),c.online)}
 ${num('capacity',t('Мантов в партии, шт.','Партиядағы мәнті саны'),c.capacity,1,500)}
 ${num('breakfast',t('Завтраки до, час','Таңғы ас аяқталатын сағат'),c.breakfast,10,15)}
 ${num('delay',t('Время на готовку, минут','Дайындау уақыты, минут'),c.delay,5,120)}
 <p class="notice">${t('Партии каждые 30 минут. На доставку добавляем ещё 30 минут. Изменения действуют для новых заказов.','Әр 30 минут сайын жаңа партия. Жеткізуге тағы 30 минут қосылады. Өзгерістер жаңа тапсырыстарға қолданылады.')}</p>
 </section><section class="panel stack"><h3>${t('Доставка и акции','Жеткізу және акциялар')}</h3>
 <div class="fields">${num('fee',t('Доставка, ₸','Жеткізу, ₸'),c.fee,0,20000)}
 ${num('free',t('Бесплатно от, ₸','Тегін жеткізу, ₸'),c.free,0,500000)}
 ${field('code',t('Промокод','Промокод'),c.code,'required minlength="3" maxlength="16"')}
 ${num('percent',t('Скидка, %','Жеңілдік, %'),c.percent,0,60)}
 ${num('min',t('Применять от, ₸','Ең аз сома, ₸'),c.min,0,500000)}
 ${num('cash',t('Бонусы, %','Бонустар, %'),c.cash,0,30)}</div>
 <small>${t('0% отключает акцию или бонусы. После первой покупки к ставке бонусов добавляется 3 процентных пункта.','0% акцияны не бонусты өшіреді. Алғашқы сатып алудан кейін бонусқа 3 пайыздық тармақ қосылады.')}</small>
 ${submit()}</section></div></form>`
}

function paid(){
 return state.orders.filter(o=>o.payment&&(statsDays===0||D.day(o.payment.at)>=D.day(Date.now(),1-statsDays)))
}
function stats(){
 const orders=paid(),total=register.sum(orders)
 const gross=orders.reduce((n,o)=>n+o.subtotal,0)
 const lines=orders.flatMap(o=>o.lines)
 const ranks=new Map()
 for(const l of lines)ranks.set(l.id,(ranks.get(l.id)||0)+l.qty)
 const top=[...ranks].sort((a,b)=>b[1]-a[1]).slice(0,6)
 const sum=(os,f)=>os.reduce((n,o)=>n+o[f],0)
 return `<div class="stack"><div class="row flex"><div class="subtabs">${[[1,t('Сегодня','Бүгін')],[7,t('7 дней','7 күн')],[30,t('30 дней','30 күн')],[0,t('Всё время','Барлық уақыт')]].map(([n,l])=>btn('days:'+n,l,'smallBtn','',pressed(statsDays===n))).join('')}</div>
 ${btn('csv',t('Скачать CSV','CSV жүктеу')+icon('arrow',16),'light')}</div>
 <div class="posStats">${[[t('Выручка','Түсім'),money(total)],[t('Оплачено заказов','Төленген тапсырыс'),orders.length],[t('Средний чек','Орташа чек'),money(Math.round(total/(orders.length||1)))],[t('Скидки и бонусы','Жеңілдік пен бонус'),money(sum(orders,'discount')+sum(orders,'used'))]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+v+'</strong></div>').join('')}</div>
 <div class="columns equal">
 <section class="panel stack"><h3>${t('Способы оплаты','Төлем түрлері')}</h3>
 ${['cash','card','kaspi'].map((k,j)=>priceRow([t('Наличные','Қолма-қол'),t('Карта','Карта'),'Kaspi QR'][j],register.sum(orders.filter(o=>o.payment.method===k)))).join('')}
 </section>
 <section class="panel stack"><h3>${t('Каналы продаж','Сату арналары')}</h3>
 ${D.modes.map((name,j)=>priceRow(loc(name),register.sum(orders.filter(o=>o.mode===j)))).join('')}
 <div class="row"><b>${t('Мантов продано, включая сеты','Сатылған мәнті, сетпен бірге')}</b><b>${D.need(lines).pieces} ${piece()}</b></div>
 </section></div>
 <div class="columns equal"><section class="panel stack"><h3>${t('Популярные блюда','Танымал тағамдар')}</h3>
 ${top.map(([i,v])=>'<div class="stack rank"><div class="row">'+esc(loc(state.menu[i].name))+'<b>× '+v+'</b></div><progress value="'+v+'" max="'+top[0][1]+'"></progress></div>').join('')||'<small>'+t('Пока нет оплат','Әзірге төлем жоқ')+'</small>'}</section>
 <section class="panel stack"><h3>${t('Состав выручки','Түсім құрамы')}</h3>
 ${priceRow(t('Блюда','Тағамдар'),gross)+priceRow(t('Промокоды','Промокодтар'),-sum(orders,'discount'))+priceRow(t('Списано бонусов','Жұмсалған бонус'),-sum(orders,'used'))+priceRow(t('Доставка','Жеткізу'),sum(orders,'fee'))+priceRow(t('Итого','Барлығы'),total,'grand')}
 <small>${t('Считаются только подтверждённые оплаты за выбранный период.','Таңдалған кезеңдегі расталған төлемдер ғана есептеледі.')}</small>
 </section></div></div>`
}
function exportPayments(){
 const rows=paid().map(o=>[o.number,D.day(o.payment.at),hh(o.payment.at),D.need(o.lines).pieces,['pickup','delivery','dine-in'][o.mode],o.payment.method,o.subtotal,o.discount,o.fee,o.used,o.total])
 const csv=['Number,Date,Time,Manti,Mode,Method,Subtotal,Discount,Delivery,Bonus,Total',...rows.map(r=>r.join(','))].join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Mantovarka-'+D.day()+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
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
