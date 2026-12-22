'use strict'
const D=(()=>{
 const stores=[
  {address:['Мира, 71','Бейбітшілік, 71'],lat:50.049593,lon:72.975737,close:60,gis:'70000001066931659'},
  {address:['Республики, 13/1','Республика, 13/1'],lat:50.059738,lon:72.998423,close:90,gis:'70000001120435580'}]
 const cats=[['Все блюда','Барлығы'],['Бургеры','Бургерлер'],['Донеры','Дөнерлер'],['Пицца','Пицца'],['Курица','Тауық'],['Сеты','Сеттер'],['Закуски','Тіскебасар'],['Напитки','Сусындар']]
 const modes=[['Самовывоз','Алып кету'],['Доставка','Жеткізу'],['В зале','Залда']]
 const stages=[['Новый','Жаңа'],['Готовится','Дайындалуда'],['Готов','Дайын'],['В пути','Жолда'],['Выдан','Берілді'],['Отменён','Бас тартылды']]
 const rows=[
 [1,2490,340,'Дабл Смэш','Дабл Смэш','Две говяжьи котлеты, двойной чеддер, огурчики, салат, красный лук и фирменный соус','Екі сиыр еті котлеті, қос чеддер, қияр, салат, қызыл пияз және фирмалық тұздық'],
 [2,1690,390,'Куриный донер','Тауық дөнері','Курица на гриле, фри, томаты, салат и чесночный соус в хрустящем лаваше','Қытырлақ лаваштағы гриль тауығы, фри, қызанақ, салат және сарымсақ тұздығы'],
 [3,2990,30,'Пепперони','Пепперони','Говяжья пепперони, моцарелла и томатный соус на тонком тесте','Жұқа қамыр, сиыр етінен пепперони, моцарелла және қызанақ тұздығы'],
 [4,1990,6,'Крылышки BADR','BADR қанаттары','Куриные крылышки в хрустящей панировке с соусом на выбор','Қытырлақ тауық қанаттары және таңдауыңызға сай тұздық'],
 [1,1790,250,'Чизбургер','Чизбургер','Говяжья котлета, чеддер, томат, салат и маринованные огурцы','Сиыр еті котлеті, чеддер, қызанақ, салат пен маринадталған қияр'],
 [1,1590,260,'Чикен Кранч','Чикен Кранч','Куриное филе в панировке, томаты, салат и нежный сливочный соус','Қытырлақ тауық еті, қызанақ, салат пен кілегей тұздығы'],
 [2,1990,400,'Донер с говядиной','Сиыр етінен дөнер','Тонко нарезанная говядина, томаты, зелень и соус в лаваше','Жұқа туралған сиыр еті, қызанақ, көк пен тұздық қосылған лаваш'],
 [3,3290,30,'Четыре сыра','Төрт ірімшік','Моцарелла, дорблю, чеддер, пармезан, сливочный соус и базилик','Моцарелла, дорблю, чеддер, пармезан, кілегей тұздығы және райхан'],
 [4,1590,5,'Стрипсы','Стрипстер','Полоски сочного куриного филе в панировке и соус','Қытырлақ тауық еті мен тұздық'],
 [6,690,140,'Картофель фри','Фри картобы','Золотистый картофель с солью','Тұз қосылған қытырлақ картоп'],
 [7,790,450,'Лимонад с мятой','Жалбызды лимонад','Свежий лимон, мята, газированная вода и лёд','Лимон, жалбыз, газдалған су және мұз'],
 [7,490,400,'Кола со льдом','Мұз қосылған кола','Холодная кола с кубиками льда','Салқын кола және мұз'],
 [5,2590,1,'Бургер-сет','Бургер сеті','Чизбургер, фри, соус и напиток на выбор','Чизбургер, фри, тұздық және сусын'],
 [5,2490,1,'Донер-сет','Дөнер сеті','Куриный донер, фри, соус и напиток на выбор','Тауық дөнері, фри, тұздық пен сусын'],
 [5,2990,1,'Чикен-сет','Чикен сеті','Шесть крылышек, фри, соус и напиток на выбор','Алты қанат, фри, тұздық пен сусын'],
 [5,4890,2,'Сет на двоих','Екі адамға арналған сет','Два чизбургера, две порции фри, соус и два напитка','Екі чизбургер, екі фри, тұздық пен екі сусын'],
 [5,6190,2,'Большая компания','Үлкен компания','Пепперони 30 см, шесть крылышек, фри, соус и два напитка','Пепперони 30 см, алты қанат, фри, тұздық пен екі сусын'],
 [3,3090,30,'Курица и грибы','Тауық пен саңырауқұлақ','Запечённая курица, шампиньоны, моцарелла и сливочный соус','Піскен тауық еті, қозықұйрық, моцарелла және кілегей тұздығы']]
 const menu=rows.map(([cat,price,weight,r,k,a,b],id)=>({id,img:id,cat,price,weight,name:[r,k],desc:[a,b],open:[true,true]}))
 const init=()=>({menu:structuredClone(menu),rev:0,seq:2000,wallet:{},orders:[],settings:{fee:650,free:6500,cash:5,code:'BADR10',percent:10,min:3000,enabled:[true,true],delay:[20,25]}})
 function distance(lat,lon,i){
  const r=Math.PI/180,p=stores[i],a=Math.sin((lat-p.lat)*r/2)**2+Math.cos(p.lat*r)*Math.cos(lat*r)*Math.sin((lon-p.lon)*r/2)**2
  return 12742*Math.asin(Math.sqrt(Math.min(1,a)))
 }
 const nearest=(lat,lon)=>+(distance(lat,lon,1)<distance(lat,lon,0))
 const ok=(c,e='input')=>{if(!c)throw Error(e)}
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
 function str(x,n,req=true){ok(typeof x==='string'&&x.length<=n&&(!req||x.trim()));return x.trim()}
 const day=(now=Date.now(),offset=0)=>new Date(now+18e6+offset*864e5).toISOString().slice(0,10)
 const start=date=>Date.parse(date+'T00:00:00+05:00')
 function slots(s,branch,mode,now=Date.now()){
  const slots=[],base=start(day(now)),earliest=now+60000*(s.settings.delay[branch]+(mode===1?25:0))
  for(let date=base-864e5;date<=base+864e5;date+=864e5)
   for(let time=date+36e6;time<date+864e5+stores[branch].close*60000;time+=900000)
    if(time>=earliest&&time<now+864e5)slots.push(time)
  return slots
 }
 const additions=[['Чеддер','Чеддер',250],['Халапеньо','Халапеньо',150],['Ещё котлета','Қосымша котлет',690],['Больше мяса','Қосымша ет',490],['Грибы','Саңырауқұлақ',250],['Картофель фри','Фри картобы',590]]
 const choice=(ru,kk,cost=0)=>[ru,kk,cost]
 function custom(p){
  const c=p.cat,sets=c===5?p.weight:1
  const opts=[]
  const group=(key,ru,kz,items)=>opts.push({key,title:[ru,kz],items})
  if(c===2)group('size','Размер','Өлшемі',[choice('Стандарт','Стандарт'),choice('Большой','Үлкен',550)])
  if(c===3)group('size','Диаметр','Диаметр',[choice('30 см','30 см'),choice('35 см','35 см',790)])
  if(c===4)group('size','Порция','Үлес',[choice(p.weight+' шт. ',p.weight+' дана'),choice(p.weight*2+' шт.',p.weight*2+' дана',Math.max(0,p.price-200))])
  if(c===6)group('size','Порция','Үлес',[choice(p.weight+' г',p.weight+' г'),choice('220 г','220 г',310)])
  if(c===5&&[12,13,15].includes(p.id))group('main','Основа сета','Сет негізі',p.id===13?[choice('Курица','Тауық'),choice('Говядина','Сиыр еті',300)]:[choice('Чизбургер','Чизбургер'),choice('Дабл Смэш','Дабл Смэш',700*sets)])
  if([1,2,4,5,6].includes(c))group('sauce','Соус','Тұздық',[choice('Фирменный','Фирмалық'),choice('Чесночный','Сарымсақ'),choice('Сырный','Ірімшік',100),choice('Острый','Ащы'),choice('Без соуса','Тұздықсыз')])
  if(c===5)for(let i=0;i<sets;i++)group('drink'+i,'Напиток'+(sets>1?' '+(i+1):''),'Сусын'+(sets>1?' '+(i+1):''),[choice('Кола','Кола'),choice('Лимонад','Лимонад',300)])
  if(c===7)group('ice','Лёд','Мұз',[choice('Со льдом','Мұзбен'),choice('Без льда','Мұзсыз')])
  const extras=({1:[0,1,2],2:[0,1,3],3:[0,1,4],4:[5],5:[0,1]})[c]||[]
  return {opts,extras}
 }
 function line(s,x,branch){
  ok(int(x.id,0,s.menu.length-1)&&int(x.qty,1,30))
  const p=s.menu[x.id]
  ok(p.open[branch],'stock')
  const {opts,extras}=custom(p),choices={},add=x.add??[]
  ok(Array.isArray(add)&&new Set(add).size===add.length&&add.every(i=>extras.includes(i)))
  let price=p.price
  const details=[]
  for(const {key,items,title} of opts){
   const i=x.choices?.[key]??0
   ok(int(i,0,items.length-1))
   choices[key]=i;price+=items[i][2]
   details.push([0,1].map(j=>(key==='sauce'?title[j]+' · ':'')+items[i][j]))
  }
  for(const n of add){price+=additions[n][2];details.push(additions[n].slice(0,2))}
  return {id:p.id,qty:x.qty,img:p.img,name:p.name,choices,add,price,cost:price*x.qty,note:str(x.note||'',120,false),details}
 }
 function bill(s,items,branch,mode,code='',balance=0,spend=false){
  ok(Array.isArray(items)&&int(items.length,1,60),'empty');ok(int(branch,0,1)&&int(mode,0,2))
  const lines=items.map(x=>line(s,x,branch)),{settings:c}=s
  const subtotal=lines.reduce((v,l)=>v+l.cost,0)
  code=str(code,20,false).toUpperCase()
  if(code){ok(code===c.code&&c.percent,'promo');ok(subtotal>=c.min,'minimum')}
  const discount=code?Math.round(subtotal*c.percent/100):0
  const used=spend?Math.min(Math.floor((subtotal-discount)*.3),balance):0
  const fee=mode===1&&subtotal<c.free?c.fee:0
  const earn=Math.floor((subtotal-discount-used)*c.cash/100)
  return {lines,subtotal,fee,discount,code,used,earn,total:subtotal+fee-discount-used}
 }
 function view(s,who){
  const {role,id,branch}=who
  const {menu,settings,rev,orders}=s
  const staffOrders=orders.filter(o=>role==='admin'||o.branch===branch)
  if(role==='kitchen')return {orders:staffOrders.filter(o=>o.stage<2).map(({number,mode,n,when,note,stage,branch,at,lines})=>({number,mode,n,when,note,stage,branch,at,lines:lines.map(({name,qty,details,note})=>({name,qty,details,note}))}))}
  if(role==='cashier'||role==='admin')return {menu,settings,rev,orders:staffOrders.map(({owner,...o})=>o)}
  return {menu,settings,rev,balance:s.wallet[id]||0,orders:orders.filter(o=>o.owner===id).map(({owner,request,payment,...o})=>({...o,paid:!!payment}))}
 }
 function apply(s,a,who,token,now=Date.now()){
  const {role,id}=who,admin=role==='admin',cashier=role==='cashier',staff=admin||cashier,guest=role==='guest'
  const sync=()=>ok(a.rev===s.rev,'changed')
  const branch=a.branch
  const inBranch=n=>ok(int(n,0,1)&&(guest||admin||who.branch===n),'access')
  switch(a.type){
   case 'counter':case 'order':{
    const manual=a.type==='counter'
    ok(manual?staff:guest,'access');inBranch(branch)
    ok(typeof a.request==='string'&&/^[a-f0-9-]{36}$/.test(a.request))
    const owner=manual?'counter':id
    if(s.orders.some(o=>o.owner===owner&&o.request===a.request))break
    sync()
    ok(manual||s.settings.enabled[branch],'paused')
    if(manual)ok(int(a.n,0,200))
    const mode=manual?(a.n?2:0):a.mode
    ok(manual||int(mode,0,1))
    const b=bill(s,a.items,branch,mode,manual?'':a.code,s.wallet[id]||0,!manual&&a.spend)
    ok(a.total===b.total,'changed')
    if(manual)b.earn=0
    const name=str(a.name||'',40,!manual)||'№'+(s.seq+1)
    const phone=manual?'':str(a.phone,25).replace(/\D/g,'')
    ok(manual||/^[78]7\d{9}$/.test(phone),'phone')
    const address=mode===1?str(a.address,160):''
    ok(mode!==1||address.length>=5,'address')
    const when=manual?now:a.when
    ok(manual||slots(s,branch,mode,now-30000).includes(when),'time')
    const order={...b,owner,request:a.request,number:s.seq+1,mode,branch,n:manual?a.n:0,name,phone,address,when,at:now,note:str(a.note||'',180,false),stage:0,counter:manual}
    if(b.used)s.wallet[id]-=b.used
    s.seq++;s.orders.unshift(order);break
   }
   case 'cancel':case 'advance':case 'pay':{
    const item=a.type==='pay'?s.orders.find(x=>x.number===a.id):s.orders.find(x=>x.number===a.number)
    ok(item&&item.stage!==5,'changed')
    inBranch(item.branch)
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
    const p=s.menu[a.id]
    ok(int(a.id,0,s.menu.length-1)&&int(a.price,50,500000)&&Array.isArray(a.open)&&a.open.length===2)
    const name=[str(a.name[0],60),str(a.name[1],60)],desc=[str(a.desc[0],300),str(a.desc[1],300)]
    Object.assign(p,{name,desc,price:a.price,open:a.open.map(Boolean)})
    s.rev++;break
   }
   case 'settings':{
    ok(admin,'access');sync()
    const {free,fee,percent,min,cash,enabled,delay}=a
    const code=str(a.code,16).toUpperCase()
    ok(/^[A-Z0-9-]{3,16}$/.test(code)&&int(free,0,500000)&&int(fee,0,20000)&&int(percent,0,60)&&int(min,0,500000)&&int(cash,0,30))
    ok(Array.isArray(enabled)&&enabled.length===2&&Array.isArray(delay)&&delay.length===2&&delay.every(i=>int(i,10,120)))
    s.settings={free,fee,percent,min,cash,enabled:enabled.map(Boolean),delay,code};s.rev++;break
   }
   default:throw Error('access')
  }
 }
 return {stores,cats,modes,stages,menu,init,nearest,distance,day,start,slots,additions,custom,line,bill,view,apply}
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
const logo='<a href="./" class="logo"><img src="assets/logo.jpg" width="70" height="70" alt="BADR"></a>'
const address=i=>loc(D.stores[i].address)
const city=()=>t('Темиртау','Теміртау')
const dateTime=n=>(D.day(n)===D.day()?t('Сегодня','Бүгін'):D.day(n)===D.day(Date.now(),1)?t('Завтра','Ертең'):D.day(n).slice(5).split('-').reverse().join('.'))+' · '+hh(n)
const hours=i=>'10:00 – '+(i?'01:30':'01:00')
const picture=(p,thumb=true,attr='')=>`<img src="assets/${thumb?'s':''}${p}.webp" width="300" height="300" alt="" ${attr}>`
const nav=()=>[['index','./#menu',t('Меню','Мәзір'),'grid'],['deals','deals.html',t('Акции','Акциялар'),'gift'],['locations','locations.html',t('Филиалы','Филиалдар'),'pin'],['orders','orders.html',t('Мои заказы','Тапсырыстарым'),'order']]
const menuLink=()=>`<a class="red" href="./#menu">${t('Выбрать блюда','Тағам таңдау')} ${icon('right')}</a>`
const quantity=p=>p.cat===5?p.weight+t(' перс.',' адам'):p.weight+({3:' см',4:t(' шт.',' дана'),7:' мл'}[p.cat]||' г')
function head(page,branch=0,count=0,saved=false){
 return `<div class="wrap bar">${logo}
 ${btn('place',icon('pin',22)+'<span>'+city()+icon('down',15)+'<small>'+address(branch)+'</small></span>','where')}
 <nav>${nav().map(([p,url,label])=>'<a href="'+url+'" '+(p===page?'aria-current="page"':'')+'>'+label+'</a>').join('')}</nav>
 <div class="tools">${langBtn()}${btn('favs',icon('heart',23),'round '+(saved?'liked':''),t('Избранное','Таңдаулылар'))}
 <a class="dark basket" href="cart.html">${icon('bag',20)}<span>${t('Корзина','Себет')}</span><b>${count}</b></a>${btn('nav',icon('menu',22),'round burger',t('Разделы','Бөлімдер'))}</div></div>`
}
function foot(demo){
 return `<div class="wrap foot"><div class="row">${logo}<b>BADR · ${city()}</b><a href="locations.html">${t('Доставка и контакты','Жеткізу және байланыс')}</a>
 <a href="tel:+77479099033">+7 747 909 90 33</a><a href="admin.html">${t('Сотрудникам','Қызметкерлерге')} ${icon('arrow',16)}</a></div>
 <div class="fine">${demo?t('Демо CIDZO · Цены, фото, составы и акции для примера. Заказы в кафе не поступают.','CIDZO демосы · Баға, фото, құрам және акциялар үлгі үшін көрсетілген. Тапсырыстар кафеге түспейді.'):'BADR · '+city()}</div></div>`
}
function feature(s,slide=0,branch=0){
 const p=s.menu[slide]
 const name=slide?t('Куриный<br>донер','Тауық<br>дөнері'):t('Дабл<br>Смэш','Дабл<br>Смэш')
 const caption=slide?t('Курица на гриле, свежие овощи <br>и соус на выбор','Гриль тауығы, балғын көкөністер <br>және таңдауыңызға сай тұздық'):t('Две говяжьи котлеты, чеддер <br>и фирменный соус','Екі сиыр еті котлеті, чеддер <br>мен фирмалық тұздық')
 return `<section class="feature f${slide}" aria-label="${t('Спецпредложения','Арнайы ұсыныстар')}">
 <picture><source media="(max-width:650px)" srcset="assets/mobile${slide}.webp"><img src="assets/hero${slide}.webp" alt="" width="1610" height="568" fetchpriority="high"></picture>
 <div class="headline"><div class="hot">${p.open[branch]?icon('fire',17)+' '+t('Хит продаж','Танымал'):t('Временно нет','Уақытша жоқ')}</div>
 <h1>${name}</h1>
 <p>${caption}</p>
 ${!p.open[branch]?btn('place',t('Сменить точку','Филиалды ауыстыру')+icon('right',22),'heroBtn'):btn('pick:'+p.id,t('Собрать '+(slide?'донер':'бургер'),slide?'Дөнер жинау':'Бургер жинау')+icon('right',22),'heroBtn')}
 </div>
 <div class="priceSticker"><svg class="rays" viewBox="0 0 82 64" aria-hidden="true"><path d="M7 23l30 20M43 6l9 27M75 6l-7 25" stroke="white" stroke-width="8" stroke-linecap="round" fill="none"/></svg>
 <span>${money(p.price)}</span></div>
 <div class="slides">${btn('slide:'+ (1-slide),icon('prev',19),'round',t('Назад','Артқа'))}<span>0${slide+1} / 02</span>${btn('slide:'+(1-slide),icon('next',19),'round',t('Дальше','Әрі қарай'))}</div>
 </section>`
}
const categoryPhotos=[null,4,1,2,3,12,9,10]
const defaultFilter=()=>({cat:0,q:'',only:false,sort:0})
function categoryBar(filter){
 return D.cats.map((c,i)=>btn('cat:'+i,(i?picture(categoryPhotos[i]):icon('grid',18))+loc(c),'cat','',pressed(filter.cat===i))).join('')
}
const favBtn=(p,liked)=>btn('fav:'+p.id,icon('heart',20),'fav round '+(liked?'liked':''),t('В избранное ','Таңдаулыларға ')+loc(p.name),pressed(liked))
function card(p,branch,favs,n){
 const badge=!p.open[branch]?t('Стоп','Тоқтатылды'):p.id===0?t('Хит','Танымал'):p.id===3?t('Острое','Ащы'):p.id===12?t('Выгодно','Тиімді'):''
 return `<article class="tile ${p.open[branch]?'':'out'}">
 <div class="food">${btn('pick:'+p.id,picture(p.img,true,(n>=4?'loading="lazy" ':'')+'fetchpriority="low"'),'photo',loc(p.name))}
 ${badge?'<span class="tag">'+(p.id===3?icon('fire',14):'')+badge+'</span>':''}${favBtn(p,favs.includes(p.id))}</div>
 <div class="body">${btn('pick:'+p.id,esc(loc(p.name)),'name')}<small>${quantity(p)}</small>
 <p>${esc(loc(p.desc))}</p>
 <div class="row"><strong>${money(p.price)}</strong>${btn('pick:'+p.id,icon('plus',23),'quick',t('Собрать ','Жинау ')+loc(p.name),p.open[branch]?'':'disabled')}</div></div></article>`
}
function cards(s,branch,f,favs,first=false){
 const q=f.q.trim().toLowerCase()
 const ids=[0,1,2,3,12,5,6,7,13,4,14,17,8,15,16,9,10,11]
 let list=ids.map(id=>s.menu[id]).filter(p=>(!f.cat||f.cat===p.cat)&&(!f.only||p.open[branch])&&(!q||p.name.concat(p.desc).join(' ').toLowerCase().includes(q)))
 list.sort((x,y)=>y.open[branch]-x.open[branch]||f.sort*(x.price-y.price))
 if(first)list=list.slice(0,4)
 return list.map((p,i)=>card(p,branch,favs,i)).join('')||empty('search',t('Ничего не нашли','Ештеңе табылмады'),'',btn('reset',t('Сбросить фильтры','Сүзгілерді тазарту'),'light'))
}
function storefront(s,branch=0,f=defaultFilter(),favs=[],first=false,slide=0){
 return feature(s,slide,branch)+`<section id="menu">
 <div class="menurow"><h2>${t('Меню','Мәзір')}</h2>
 <div class="seg">${D.modes.slice(0,2).map((m,i)=>btn('mode:'+i,icon(i?'truck':'bag',17)+loc(m),'','',pressed(i===(f.mode??1)))).reverse().join('')}</div>
 <div class="menutools"><label class="search">${icon('search')}<input type="search" id="query" aria-label="${t('Поиск по меню','Мәзірден іздеу')}" placeholder="${t('Поиск по меню','Мәзірден іздеу')}" value="${esc(f.q)}"></label>
 ${btn('filters',icon('filters',21),'round',t('Фильтры','Сүзгілер'),pressed(f.sort||f.only))}</div></div>
 <div class="categories">${categoryBar(f)}</div>
 <div class="grid" id="grid">${cards(s,branch,f,favs,first)}</div></section>
 <a class="dealBar" href="deals.html">${icon('gift',38)}<h3>${t('Акции и бонусы BADR','BADR акциялары мен бонустары')}</h3>${icon('arrow',25)}</a>`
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
const demo=$('[name=app-mode]').content==='demo',prefix='badr.1.'+(demo?'demo.':'live.')
const main=$('main'),modal=$('#modal'),uuid=()=>crypto.randomUUID()
const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??fallback}catch{return fallback}}
const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v))
kk=get('kk',false)
const urlBranch=new URLSearchParams(location.search).get('branch')
let branch=staff?(urlBranch==='1'?1:0):urlBranch==='1'?1:urlBranch==='0'?0:get('branch',0)
if(!staff&&urlBranch!==null)put('branch',branch)
let me=demo?(get('me')||uuid()):''
if(demo&&!get('me'))put('me',me)
let state=D.view(D.init(),{role,id:me,branch}),busy=false,locked=!demo&&staff,serial=0,toastTimer
const errors={
 promo:['Проверьте промокод','Промокодты тексеріңіз'],minimum:['Сумма заказа меньше минимума для промокода','Промокодқа тапсырыс сомасы жеткіліксіз'],
 input:['Проверьте введённые данные','Енгізілген деректерді тексеріңіз'],stock:['Блюдо недоступно в этом филиале','Бұл филиалда тағам жоқ'],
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
 return '<div class="lines">'+o.lines.map(l=>`<div><div class="row"><b>${l.qty} × ${esc(loc(l.name))}</b>${role==='kitchen'?'':'<b>'+money(l.cost)+'</b>'}</div>
 ${l.details.length?'<small>'+esc(detail(l))+'</small>':''}
 ${l.note?'<p class="notice">'+esc(l.note)+'</p>':''}</div>`).join('')+(o.note?'<p class="notice">'+esc(o.note)+'</p>':'')+'</div>'
}
const priceRow=(l,v,c='')=>`<div class="row ${c}"><span>${l}</span><b>${money(v)}</b></div>`
const summary=b=>`<div class="sums">${b.discount?priceRow(esc(b.code),-b.discount,"green"):""}${b.mode===1?priceRow(t('Доставка','Жеткізу'),b.fee):''}${b.used?priceRow(t('Бонусы','Бонустар'),-b.used,'green'):''}${priceRow(b.payment||b.paid?t('Оплачено','Төленді'):t('Итого','Барлығы'),b.total,'grand')}</div>`
async function api(a){
 let r
 try{r=await fetch('/api/'+(a?'action':'state')+'?role='+role+'&branch='+branch,{cache:'no-store',...(a?{method:'POST',headers:{'Content-Type':'application/json','X-BADR':'1'},body:JSON.stringify(a)}:{})})}catch{throw Error('offline')}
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
    D.apply(raw,a,{role,id:actor,branch},uuid())
    put('state',raw)
    state=D.view(raw,{role,id:actor,branch})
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
  const next=demo?D.view(get('state',D.init()),{role,id:me,branch}):await api()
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
// This illustrative shift never reaches the server.
if(demo&&!get('state')){
 const s=D.init(),now=Date.now()
 for(const [i,[name,branch,ids,stage,method]] of [
  ['Елена',1,[3,12],4,'card'],['Тимур',0,[0,1,2],4,'cash'],['Алмас',0,[14,11],4,'kaspi'],['Асель',1,[16,1],4,'kaspi'],
  ['Алия',0,[0,2],2,'card'],['Данияр',1,[13,7],1,''],['Айжан',0,[15],1,''],['Самат',0,[0,9,10],0,''],['Дина',1,[1,3,9],0,'']
 ].entries()){
  const at=now-(9-i)*5*60000,number=++s.seq,mode=i%2
  const b=D.bill(s,ids.map((id,j)=>({id,qty:1,note:j===0&&id===0?'Без лука':''})),branch,mode)
  s.orders.unshift({...b,owner:'example',request:uuid(),mode,number,at,branch,stage,name,phone:'',n:0,address:mode?'Демо, 10':'',when:at+(mode?45:20)*60000,note:'',counter:false,...(method?{payment:{method,at,total:b.total,change:0,received:b.total},rewarded:stage===4}:{})})
 }
 put('state',s)
}

;
'use strict'
let mode=get('mode',1),favorites=get('favorites',[]),slide=0,picking,request=uuid()
const filter={...defaultFilter(),mode}
const cart=()=>get('cart',[])
const count=()=>cart().reduce((n,x)=>n+x.qty,0)
let fields=demo?{name:'Алия',phone:'+7 700 000 00 00',address:t('Пример, дом 7','Үлгі, 7 үй')}:{}
let promo=get('promo','')
function save(items){
 put('cart',items);request=uuid()
 if(!items.length){promo='';put('promo','')}
}
function syncLocal(){
 branch=get('branch',branch);mode=get('mode',mode);favorites=get('favorites',[]);promo=get('promo','')
 filter.mode=mode;render()
}
function frame(){
 $('header').innerHTML=head(page,branch,count(),favorites.length)
 const items=[...nav().filter(i=>i[0]!=='locations'),['cart','cart.html',t('Корзина','Себет'),'bag']]
 $('#dock').innerHTML=items.map(([p,url,l,ic])=>`<a class="${page===p?'selected':''}" href="${url}">${icon(ic,21)}${l}${p==='cart'&&count()?'<b>'+count()+'</b>':''}</a>`).join('')
}
function refreshCards(){
 $('#grid').innerHTML=cards(state,branch,filter,favorites)
 $$('.cat').forEach((el,i)=>el.setAttribute('aria-pressed',filter.cat===i))
 $('#query').value=filter.q
 $('[data-a=filters]').setAttribute('aria-pressed',!!(filter.only||filter.sort))
}
function favList(){
 const list=state.menu.filter(p=>favorites.includes(p.id))
 show(t('Избранное','Таңдаулылар'),list.length?'<div class="grid">'+list.map((p,i)=>card(p,branch,favorites,i)).join('')+'</div>':empty('heart',t('Сохраните любимые блюда','Сүйікті тағамдарды сақтаңыз'),t('Нажмите сердечко на карточке в меню.','Мәзірдегі жүректі басыңыз.'),menuLink()),'likedGrid')
}
const step=(n,k)=>`<div class="step">${btn('qty:'+k+':-1',icon(n===1&&k!=='item'?'close':'minus',17),'',t('Уменьшить','Азайту'),k==='item'&&n===1?'disabled':'')}<b>${n}</b>${btn('qty:'+k+':1',icon('plus',18),'',t('Увеличить','Көбейту'),n>=30?'disabled':'')}</div>`
function pick(id,i=-1){
 const p=state.menu[id]
 const x=cart()[i]||{id,qty:1,note:'',add:[],choices:{}}
 const {opts,extras}=D.custom(p)
 picking={id,i,qty:x.qty,rev:state.rev}
 if(!p.open[branch])return show(loc(p.name),empty('clock',t('Сейчас нет в меню','Қазір мәзірде жоқ'),address(branch),btn('place',t('Сменить филиал','Филиалды ауыстыру'),'light')))
 show(loc(p.name),`<form id="pick" class="builder">
 <section>${picture(p.img,false,'class="large"')}<div class="row"><small>${quantity(p)}</small><b>${money(p.price)}</b></div><p>${esc(loc(p.desc))}</p></section>
 <div class="config stack">
 ${opts.map(({key,title,items})=>`<fieldset><legend>${loc(title)}</legend><div class="flavors">${items.map((opt,j)=>`<label><input type="radio" name="${key}" value="${j}" ${j===(x.choices[key]??0)?'checked':''}><span>${loc(opt)}${opt[2]?' +'+money(opt[2]):''}</span></label>`).join('')}</div></fieldset>`).join('')}
 ${extras.length?'<fieldset><legend>'+t('Добавить','Қосу')+'</legend><div class="extras">'+extras.map(n=>check('add'+n,loc(D.additions[n])+'<b>+'+money(D.additions[n][2])+'</b>',x.add.includes(n))).join('')+'</div></fieldset>':''}
 ${field('posRemark',t('Пожелания кухне','Асүйге өтініш'),x.note,'maxlength="120" placeholder="'+t('Например, без лука','Мысалы, пиязсыз')+'"')}
 </div><div class="buy row"><div id="step"></div><button class="red" id="buy"></button></div></form>`,'product')
 updatePick()
}
function draft(){
 const {id,qty}=picking
 return {id,qty,...optionsOf(state.menu[id],new FormData($('#pick')))}
}
function updatePick(){
 const l=D.line(state,draft(),branch)
 $('#step').innerHTML=step(l.qty,'item')
 $('#buy').textContent=(picking.i===-1?t('В корзину','Себетке'):t('Сохранить','Сақтау'))+' · '+money(l.cost)
}
function placeList(coords){
 return D.stores.map((s,i)=>`<div class="branch panel stack">
 <div class="row"><h3>${address(i)}</h3>${i===branch?'<span class="green">'+icon('check')+'</span>':''}</div>
 <p>${city()} · ${hours(i)}</p>
 ${coords?'<b>'+D.distance(...coords,i).toFixed(1)+' '+t('км по прямой','км тікелей')+'</b>':''}
 ${!state.settings.enabled[i]?'<small>'+loc(errors.paused)+'</small>':''}
 <div class="tools">${btn('branch:'+i,i===branch?t('Выбрано','Таңдалды'):t('Выбрать','Таңдау'),i===branch?'dark':'red')}
 <a href="https://2gis.kz/karaganda/firm/${s.gis}" target="_blank" rel="noopener" class="light">2ГИС ${icon('arrow',16)}</a></div></div>`).join('')
}
function findLocation(){
 return btn('geo',icon('loc',20)+t('Найти ближайший филиал','Ең жақын филиалды табу'),'dark')
}
function place(){
 show(t('Выберите филиал','Филиалды таңдаңыз'),'<div class="stack">'+findLocation()+'<small>'+t('Геопозиция используется только на устройстве.','Геолокация құрылғыда ғана қолданылады.')+'</small><div class="stack" id="places">'+placeList()+'</div></div>')
}
function setBranch(i){
 branch=i;put('branch',i);request=uuid()
 modal.close()
 if(urlBranch!==null)history.replaceState(null,'',location.pathname+location.hash)
 render()
 toast(t('Филиал · ','Филиал · ')+address(i))
}
function geo(){
 if(!modal.open)place()
 const b=$('#modal [data-a=geo]'),box=$('#places')
 const fail=()=>{if(box!==$('#places'))return;b.disabled=false;b.textContent=t('Геопозиция недоступна. Выберите вручную','Орналасқан жер белгісіз. Қолмен таңдаңыз')}
 if(!navigator.geolocation)return fail()
 b.disabled=true;b.textContent=t('Определяем…','Іздеу…')
 navigator.geolocation.getCurrentPosition(pos=>{
  if(!modal.open||box!==$('#places'))return
  const coords=[pos.coords.latitude,pos.coords.longitude]
  const nearest=D.nearest(...coords)
  setBranch(nearest)
  toast(t('Ближе всего · ','Ең жақын · ')+address(nearest)+' · '+D.distance(...coords,nearest).toFixed(1)+' '+t('км по прямой','км тікелей'))
 },fail,{timeout:9000,maximumAge:120000})
}
function locations(){
 const c=state.settings
 return heading(t('Филиалы в Темиртау','Теміртау филиалдары'),findLocation())+`<div class="columns equal">${placeList()}</div>
 <div class="columns equal below"><section class="panel stack"><h3>${t('Доставка и самовывоз','Жеткізу және алып кету')}</h3>
 <p>${c.fee&&c.free?t('По городу — ','Қала ішінде — ')+money(c.fee)+t('. Бесплатно от ','. Тегін жеткізу ')+money(c.free)+'.':t('Доставка по городу бесплатно.','Қалада жеткізу тегін.')}</p>
 <p>${t('Выберите филиал и удобное время в корзине. Доступность доставки по адресу и время подтвердит сотрудник. Оплата при получении.','Себеттен филиал мен уақытты таңдаңыз. Мекенжай мен уақытты қызметкер растайды. Төлем алған кезде.')}</p>
 ${menuLink()}</section><section class="panel stack"><h3>${t('Связаться с BADR','BADR байланысы')}</h3>
 <a class="dark" href="tel:+77479099033">${icon('phone')} +7 747 909 90 33</a>
 <a href="https://wa.me/77479099033" target="_blank" rel="noopener" class="light">WhatsApp · ${address(0)} ↗</a><a href="https://www.instagram.com/badr_temirtau/" class="text" target="_blank" rel="noopener">@badr_temirtau ↗</a></section></div>`
}
function deals(){
 const c=state.settings
 return heading(t('Акции и бонусы','Акциялар мен бонустар'))+`<div class="promos">
 ${c.percent?`<section class="coupon"><div><b>−${c.percent}%</b><h3>${t('Промокод','Промокод')} ${esc(c.code)}</h3>
 <p>${t('На блюда при заказе от ','Тапсырыс сомасы ')+money(c.min)+t('.','.')}</p>${btn('coupon',t('Применить код','Кодты қолдану')+icon('right'),'dark')}</div>${picture(12)}</section>`:''}
 <section class="panel stack reward">${icon('gift',33)}<h3>${c.cash+t('% бонусами','% бонус')}</h3><p>${t('После выдачи и оплаты вернём часть стоимости блюд. Бонусами можно оплатить до 30% следующего заказа.','Төлем мен тапсырысты алғаннан кейін бонустар беріледі. Келесі тапсырыстың 30%-на дейін бонуспен төлеңіз.')}</p><a href="orders.html" class="dark">${t('Мой баланс','Менің балансым')} · ${money(state.balance)}</a></section>
 <section class="panel stack">${icon('truck',33)}<h3>${t('Бесплатная доставка','Тегін жеткізу')}</h3><p>${t('Считаем от суммы блюд до скидок и бонусов. Порог — ','Жеңілдіктер мен бонустарға дейінгі тағамдар сомасы. Шегі — ')+money(c.free)}</p>${menuLink()}</section></div>`
}
function render(){
 if(page==='cart')remember()
 document.documentElement.lang=kk?'kk':'ru'
 frame()
 $('footer').innerHTML=foot(demo)
 if(page==='index')main.innerHTML=storefront(state,branch,filter,favorites,false,slide)
 else main.innerHTML=({locations,deals,orders,cart:checkout})[page]()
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
 try{l=D.line(state,x,branch)}catch{}
 return `<div class="cartLine">${picture(p.img)}
 <div><b>${esc(loc(p.name))}</b><small>${l?esc([detail(l),l.note].filter(Boolean).join(' · ')):loc(errors.stock)}</small>
 <div class="row">${l?step(l.qty,i)+ '<b>'+money(l.cost)+'</b>':btn('place',t('Сменить филиал','Филиалды ауыстыру'),'text')}</div>
 ${l?btn('edit:'+i,t('Изменить состав','Құрамды өзгерту'),'text'):''}</div>
 ${btn('remove:'+i,icon('close',15),'round',t('Удалить','Өшіру'))}</div>`
}
function progress(b){
 const {free,fee}=state.settings,rest=free-b.subtotal
 if(!free||!fee||mode!==1)return ''
 return `<div class="progress"><div>${icon('truck',18)} <b>${rest>0?t('До бесплатной доставки ещё ','Тегін жеткізуге тағы ')+money(rest):t('Доставим бесплатно','Тегін жеткіземіз')}</b></div><progress max="${free}" value="${Math.min(b.subtotal,free)}"></progress></div>`
}
function checkout(){
 const items=cart(),c=state.settings,slots=D.slots(state,branch,mode),delivery=mode===1
 const top=heading(t('Корзина','Себет'),btn('place',icon('pin',19)+address(branch)+icon('down',16),'light'))
 if(!items.length)return top+empty('bag',t('В корзине пока пусто','Себет әзірге бос'),promo?t('Промокод сохранён · ','Промокод сақталды · ')+esc(promo):t('Добавьте любимые блюда из меню','Мәзірден сүйікті тағамдарыңызды қосыңыз'),menuLink())
 let b,error,warning
 try{b=D.bill(state,items,branch,mode,promo,state.balance,fields.spend)}
 catch(e){
  if(e.message==='promo'||e.message==='minimum'){
   warning=message(e)+(e.message==='minimum'?' · '+money(c.min):'')
   b=D.bill(state,items,branch,mode,'',state.balance,fields.spend)
  }else error=message(e)
 }
 const suggestions=[9,10,3,11,4].filter(id=>state.menu[id].open[branch]&&!items.some(x=>x.id===id)).slice(0,3)
 return top+`<form class="columns" id="checkout"><div class="stack">
 <section class="panel"><div class="row"><h3>${t('Ваш выбор','Таңдауыңыз')}</h3><a class="text" href="./#menu">+ ${t('Добавить','Қосу')}</a></div>
 ${items.map(rowFor).join('')}
 ${b?progress(b):''}</section>
 ${suggestions.length?'<div class="upsell">'+suggestions.map(i=>btn('pick:'+i,picture(i)+'<span>'+esc(loc(state.menu[i].name))+'<small>+ '+money(state.menu[i].price)+'</small></span>')).join('')+'</div>':''}
 <section class="panel stack"><h3>${t('Как получить заказ?','Қалай аласыз?')}</h3>
 <div class="seg">${[1,0].map(i=>btn('mode:'+i,loc(D.modes[i]),'','',pressed(i===mode))).join('')}</div>
 ${delivery?'':'<p>'+city()+' · '+address(branch)+'</p>'}
 <div class="fields">
 ${field('name',t('Имя','Аты'),fields.name,'required maxlength="40" autocomplete="given-name"')}
 ${field('phone',t('Телефон','Телефон'),fields.phone,'type="tel" required maxlength="25" placeholder="+7 7__ ___ __ __"')}
 ${delivery?field('address',t('Адрес в Темиртау','Теміртаудағы мекенжай'),fields.address,'required minlength="5" maxlength="160"','wide'):''}
 ${select('when',t('Время получения','Алатын уақыт'),slots.map((n,i)=>[n,dateTime(n)+(i?'':t(' · ближайшее',' · ең жақын'))]),fields.when,'wide')}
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
 ${!c.enabled[branch]?btn('place',t('Выбрать другую точку','Басқа нүктені таңдау'),'light'):''}
 <button id="submitOrder" class="red" ${!b||warning||!c.enabled[branch]?'disabled':''}>${c.enabled[branch]?t('Оформить заказ','Тапсырыс беру'):loc(errors.paused)} ${icon('right',19)}</button>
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
 ${demo?'<a href="kitchen.html?branch='+o.branch+'" class="light">'+t('Показать кухню','Асүйді көрсету')+' ↗</a>':''}</div>
 </article>`).join('')
 return heading(t('Мои заказы','Тапсырыстарым'))+`<div class="columns"><div class="stack">${list||empty('order',t('Здесь будут ваши заказы','Тапсырыстарыңыз осында болады'),'',menuLink())}</div>
 <aside class="panel stack reward">${icon('gift',32)}<h3>${t('Мои бонусы','Менің бонустарым')}</h3>
 <h2>${money(state.balance)}</h2><p>${state.settings.cash+t('% от стоимости блюд после скидок. Бонусы и заказы привязаны к этому браузеру. Баланс общий для двух филиалов.','% жеңілдіктен кейінгі тағамдар құнынан. Бонустар мен тапсырыстар браузерге байланысты. Баланс екі филиалға ортақ.')}</p>
 <a class="dark" href="deals.html">${t('Все акции','Акциялар')}</a></aside></div>`
}
function switchSlide(){
 const el=$('.feature')
 if(!el)return
 slide=1-slide
 el.outerHTML=feature(state,slide,branch)
}
async function action(a,k,v){
 switch(a){
  case 'place':return place()
  case 'geo':return geo()
  case 'branch':return setBranch(+k)
  case 'mode':mode=+k;filter.mode=mode;put('mode',mode);render();return
  case 'slide':return switchSlide()
  case 'favs':return favList()
  case 'nav':return show('BADR','<nav class="stack">'+nav().map(([,url,l,ic])=>'<a href="'+url+'" class="row">'+l+icon(ic)+'</a>').join('')+btn('place',icon('pin')+address(branch),'light')+'<a class="dark" href="cart.html">'+t('Корзина','Себет')+' · '+count()+'</a></nav>')
  case 'fav':
   favorites=favorites.includes(+k)?favorites.filter(i=>i!==+k):[+k,...favorites]
   put('favorites',favorites);frame()
   if(page==='index')refreshCards()
   if(modal.open)favList()
   return
  case 'pick':return pick(+k)
  case 'edit':return pick(cart()[+k].id,+k)
  case 'cat':filter.cat=+k;refreshCards();return
  case 'filters':return show(t('Фильтры','Сүзгілер'),'<form class="stack" id="filters">'+select('sort',t('Сортировка','Сұрыптау'),[[0,t('Рекомендуем','Ұсыныстар')],[1,t('Сначала дешевле','Алдымен арзан')],[-1,t('Сначала дороже','Алдымен қымбат')]],filter.sort)+check('only',t('Только в наличии','Тек қолда бар'),filter.only)+'<button class="red">'+t('Показать блюда','Тағамдарды көрсету')+'</button>'+btn('reset',t('Сбросить','Тазарту'),'light')+'</form>')
  case 'reset':Object.assign(filter,defaultFilter());modal.close();refreshCards();return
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
   D.bill(state,items,branch,mode);save(items);location.href='cart.html';return
  }
 }
}
async function submitForm(f,v){
 if(f.id==='pick'){
  if(picking.rev!==state.rev)throw Error('changed')
  const x=draft(),items=cart()
  D.line(state,x,branch)
  if(picking.i===-1){
   if(items.length>=60)throw Error('full')
   items.push(x)
  }else items[picking.i]=x
  save(items);modal.close();frame()
  if(page==='cart')render()
  toast(picking.i===-1?t('Добавлено в корзину','Себетке қосылды'):t('Сохранено','Сақталды'),page!=='cart')
 }
 if(f.id==='filters'){
  filter.sort=+v.sort;filter.only=!!v.only
  modal.close();refreshCards()
 }
 if(f.id==='checkout'){
  const items=cart()
  if(!promo&&v.promo.trim()){action('apply');return}
  const code=promo
  const b=D.bill(state,items,branch,mode,code,state.balance,!!v.spend)
  await command({...v,type:'order',items,mode,branch,code,request,rev:state.rev,total:b.total,when:+v.when})
  save([]);location.replace('orders.html')
 }
}
document.addEventListener('input',e=>{if(e.target.id==='query'){filter.q=e.target.value;refreshCards()}})
document.addEventListener('change',e=>{
 if(e.target.form?.id==='pick')updatePick()
 if(e.target.name==='spend')render()
})
modal.addEventListener('click',e=>{if(e.target.closest('a[href^="./"]'))modal.close()})
let startX
main.addEventListener('touchstart',e=>{startX=e.target.closest('.feature')?e.touches[0].clientX:null},{passive:true})
main.addEventListener('touchend',e=>{if(startX!=null&&Math.abs(e.changedTouches[0].clientX-startX)>58)switchSlide();startX=null},{passive:true})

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
let localDay=D.day()
setInterval(()=>{
 const rollover=localDay!==D.day();localDay=D.day()
 if(!document.hidden&&!locked&&(!demo||rollover))refresh(rollover)
},staff||['orders','office','cart'].includes(page)?3200:12000)
refresh(true)
