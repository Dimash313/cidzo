'use strict'
// Money and stock are integral. All calendar keys are business days in Kazakhstan.
const D=(()=>{
 const cats=[['Всё меню','Барлығы'],['Горячее','Негізгі ас'],['Супы','Сорпалар'],['Салаты','Салаттар'],['Выпечка','Нан өнімдері'],['Напитки','Сусындар']]
 const modes=[['Самовывоз','Алып кету'],['Доставка','Жеткізу'],['В зале','Залда']]
 const stages=[['Новый','Жаңа'],['Готовится','Дайындалуда'],['Готов','Дайын'],['В пути','Жолда'],['Выдан','Берілді'],['Отменён','Бас тартылды']]
 const combo=[2,1,3,5]
 const rows=[
 [1,1390,350,24,'Котлеты с пюре','Езбе мен котлеттер','Две куриные котлеты, картофельное пюре, томаты, огурцы и укроп','Екі тауық котлеті, картоп езбесі, қызанақ, қияр және аскөк'],
 [1,1590,380,18,'Плов с говядиной','Сиыр еті қосылған палау','Рассыпчатый рис, томлёная говядина, морковь, чеснок и зира','Күріш, бұқтырылған сиыр еті, сәбіз, сарымсақ пен зире'],
 [2,790,350,28,'Домашняя лапша','Үй кеспесі','Куриный бульон, яичная лапша, морковь и зелень','Тауық сорпасы, жұмыртқа кеспесі, сәбіз және көк'],
 [2,890,350,15,'Борщ со сметаной','Қаймақ қосылған борщ','Говядина, свёкла, капуста, картофель, зелень и сметана','Сиыр еті, қызылша, қырыққабат, картоп, көк және қаймақ'],
 [1,1490,340,14,'Гуляш с гречкой','Қарақұмық пен гуляш','Нежная говядина в томатной подливе и гречневая крупа','Қызанақ тұздығында бұқтырылған сиыр еті мен қарақұмық'],
 [1,1690,320,8,'Манты с говядиной','Сиыр етінен жасалған мәнті','Пять мантов с рубленой говядиной и луком, сметана','Туралған сиыр еті мен пияз салынған бес мәнті, қаймақ'],
 [3,590,150,22,'Летний салат','Жазғы салат','Томаты, свежий огурец, красный лук, укроп и масло','Қызанақ, балғын қияр, қызыл пияз, аскөк пен май'],
 [3,650,150,12,'Оливье с курицей','Тауық еті қосылған оливье','Курица, картофель, горошек, морковь, огурец, яйцо и майонез','Тауық еті, картоп, бұршақ, сәбіз, қияр, жұмыртқа және майонез'],
 [3,450,130,26,'Витаминный салат','Дәруменді салат','Хрустящая капуста с морковью, маслом и зеленью','Балғын қырыққабат, сәбіз, май мен көк'],
 [5,350,300,38,'Вишнёвый компот','Шие компоты','Домашний компот из вишни, воды и сахара','Шие, су және қанттан жасалған үй компоты'],
 [5,320,300,32,'Яблочный компот','Алма компоты','Яблоки, вода и сахар, с лёгкой ноткой корицы','Алма, су, қант және аздап даршын'],
 [5,290,250,50,'Чай с лимоном','Лимон қосылған шай','Горячий чёрный чай с долькой лимона','Бір тілім лимон қосылған ыстық қара шай'],
 [4,550,140,20,'Самса с мясом','Ет қосылған самса','Слоёное тесто, говядина, лук и кунжут','Қатпарлы қамыр, сиыр еті, пияз және күнжіт'],
 [4,490,150,15,'Баурсаки','Бауырсақ','Воздушное дрожжевое тесто на молоке, порция к чаю','Сүтке иленген ашытқы қамырынан, шайға арналған үлес'],
 [4,320,90,14,'Пирожок с капустой','Қырыққабат қосылған бәліш','Духовой пирожок с тушёной капустой и луком','Пияз бен бұқтырылған қырыққабат салынған бәліш'],
 [4,650,130,7,'Булочка с корицей','Даршын тоқашы','Сдобное тесто, корица и сливочная глазурь','Майлы қамыр, даршын және кілегейлі глазурь'],
 [4,850,150,6,'Медовик','Бал торты','Тонкие медовые коржи с нежным сметанным кремом','Жұқа бал қабаттары мен қаймақты крем'],
 [4,750,160,10,'Вишнёвый пирог','Шие бәліші','Песочное тесто с сочной вишнёвой начинкой','Үгілмелі қамыр мен шырынды шие салмасы']]
 const menu=rows.map(([cat,price,weight,limit,a,b,c,d],id)=>({id,img:id,cat,price,weight,limit,name:[a,b],desc:[c,d],active:true,
  days:({4:'1010101',5:'0101010',8:'0111111',7:'1110111',14:'1011011',17:'1101101'})[id]||'1111111'}))
 const init=()=>({menu:structuredClone(menu),orders:[],groups:[],limits:{},sold:{},wallet:{},rev:0,seq:1000,settings:{enabled:true,fee:600,free:6000,discount:15,cash:5}})
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
 const ok=(v,code='input')=>{if(!v)throw Error(code)}
 function str(x,n,req=true){ok(typeof x==='string'&&x.length<=n&&(!req||x.trim()));return x.trim()}
 const day=(now=Date.now(),offset=0)=>new Date(now+18e6+864e5*offset).toISOString().slice(0,10)
 const start=date=>Date.parse(date+'T00:00:00+05:00')
 const dates=(now=Date.now())=>Array.from({length:7},(_,i)=>day(now,i))
 const weekday=date=>(new Date(date+'T12:00:00Z').getUTCDay()+6)%7
 function slots(date,mode,now=Date.now()){
  const arr=[]
  for(let t=start(date)+8*36e5;t<start(date)+21*36e5;t+=15*60e3)
   if(t>=now+(mode===1?45:20)*60e3)arr.push(t)
  return arr
 }
 const key=(date,id)=>date+'/'+id
 const limit=(s,p,date)=>s.limits[key(date,p.id)]??(p.days[weekday(date)]==='1'?p.limit:0)
 const remaining=(s,p,date)=>!p.active?0:Math.max(0,limit(s,p,date)-(s.sold[key(date,p.id)]||0))
 const listing=(s,date)=>s.menu.filter(p=>limit(s,p,date)>0&&p.active)
 const sum=lines=>lines.reduce((n,l)=>n+l.cost,0)
 function line(s,item,date){
  ok(int(item.qty,1,30))
  const ids=item.ids||[item.id]
  ok(Array.isArray(ids)&&(ids.length===1||ids.length===4))
  const parts=ids.map((id,i)=>{
   ok(int(id,0,s.menu.length-1))
   const p=s.menu[id]
   ok(ids.length===1||p.cat===combo[i])
   ok(remaining(s,p,date)>=item.qty,'stock')
   return {id,name:p.name,img:p.img,price:p.price}
  })
  const first=parts[0],base=parts.reduce((n,p)=>n+p.price,0)
  const price=base-(parts.length===4?Math.round(base*s.settings.discount/100):0)
  return {id:first.id,ids,parts,img:first.img,qty:item.qty,name:parts.length===4?['Комплексный обед','Кешенді түскі ас']:first.name,
   note:str(item.note||'',120,false),base,price,cost:price*item.qty}
 }
 function quantities(lines){
  const out={}
  for(const l of lines)for(const id of l.ids)out[id]=(out[id]||0)+l.qty
  return out
 }
 function checkStock(s,lines,date){
  for(const [id,num] of Object.entries(quantities(lines)))ok(remaining(s,s.menu[id],date)>=num,'stock')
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
  for(const [id,num] of Object.entries(quantities(o.lines))){
   const k=key(o.date,id);s.sold[k]=(s.sold[k]||0)+num*sign
  }
 }
 const by=(g,id)=>g?.users.find(u=>u.id===id)
 const group=(s,key)=>s.groups.find(g=>g.key===key)
 const active=o=>o.stage<4
 function view(s,who){
  const {role,id}=who
  if(role==='admin'||role==='cashier'){
   const {groups,wallet,...staff}=s
   return {...staff,orders:s.orders.map(({owner,members,...o})=>o)}
  }
  if(role==='kitchen')return {orders:s.orders.filter(o=>o.stage<2).map(({lines,date,when,at,number,n,mode,stage,note})=>({date,when,at,number,n,mode,stage,note,lines:lines.map(({qty,name,note,person,parts})=>({qty,name,note,person,parts:parts.map(({name})=>({name}))}))}))}
  const {menu,settings,rev,limits,sold}=s
  const groups=s.groups.filter(g=>by(g,id)).map(g=>({...g,lines:g.lines.map(l=>{
   let fresh={}
   try{fresh=line(s,l,g.date)}catch{}
   return {...l,...fresh,person:g.users.find(u=>u.uid===l.by).name}
  }),host:g.users[0].id===id,users:g.users.map(({id:owner,...u})=>({...u,mine:owner===id}))}))
  const orders=s.orders.filter(o=>o.owner===id||o.members.includes(id)).map(o=>{
   const {owner,members,payment,request,phone,address,...rest}=o
   return {...rest,paid:!!payment,own:o.owner===id,...(o.owner===id?{phone,address}:{})}
  })
  return {menu,settings,rev,limits,sold,groups,orders,balance:s.wallet[id]||0}
 }
 function apply(s,a,who,token,now=Date.now()){
  const {role,id}=who,admin=role==='admin',staff=admin||role==='cashier',guest=role==='guest'
  const g=group(s,a.key),member=by(g,id)
  const authorized=()=>ok(guest&&member&&g.date>=day(now),'invite')
  const sync=()=>ok(s.rev===a.rev,'changed')
  const person=()=>({id,name:str(a.name,32),uid:token})
  const o=s.orders.find(o=>o.number===a.number)
  switch(a.type){
   case 'group':{
    ok(guest&&dates(now).includes(a.date))
    s.groups=s.groups.filter(x=>x.date>=day(now))
    ok(s.groups.filter(x=>x.users[0].id===id).length<15,'full')
    s.groups.unshift({title:str(a.title,50),date:a.date,key:token,users:[person()],lines:[],version:0});break
   }
   case 'join':{
    ok(guest&&g&&g.date>=day(now),'invite')
    if(member)break
    ok(g.users.length<30,'full')
    const u=person()
    ok(!g.users.some(m=>m.name.toLowerCase()===u.name.toLowerCase()),'name')
    g.users.push(u);g.version++;break
   }
   case 'leave':{
    authorized()
    if(member===g.users[0])s.groups=s.groups.filter(x=>x!==g)
    else{g.users=g.users.filter(u=>u!==member);g.lines=g.lines.filter(l=>l.by!==member.uid);g.version++}
    break
   }
   case 'put':{
    authorized();sync();ok(g.lines.length<80,'full')
    const l=line(s,a.item,g.date)
    checkStock(s,[...g.lines,l],g.date)
    g.lines.push({...l,by:member.uid,uid:token});g.version++;break
   }
   case 'qty':{
    authorized()
    const old=g.lines.find(l=>l.uid===a.uid)
    ok(old&&old.qty===a.was&&int(a.qty,0,30),'changed')
    ok(old.by===member.uid||member===g.users[0]&&a.qty===0,'access')
    if(!a.qty)g.lines=g.lines.filter(l=>l!==old)
    else{
     const l=line(s,{...old,qty:a.qty},g.date)
     checkStock(s,g.lines.map(item=>item===old?l:item),g.date)
     Object.assign(old,l)
    }
    g.version++;break
   }
   case 'counter':case 'order':{
    const manual=a.type==='counter'
    ok(manual?staff:guest,'access')
    ok(typeof a.request==='string'&&/^[a-f0-9-]{36}$/.test(a.request))
    const owner=manual?'counter':id
    if(s.orders.some(x=>x.owner===owner&&x.request===a.request))break
    sync()
    ok(manual||s.settings.enabled,'paused')
    if(!manual&&a.key){authorized();ok(g.users[0]===member,'host');ok(g.version===a.version,'changed')}
    const shared=!manual&&!!a.key
    const date=manual?day(now):shared?g.date:a.date
    ok(dates(now).includes(date),'date')
    if(manual)ok(int(a.n,0,200))
    const mode=manual?(a.n?2:0):a.mode
    ok(manual||int(mode,0,1))
    const items=shared?g.lines:a.items
    const b=bill(s,items,date,mode,s.wallet[owner]||0,!manual&&!!a.spend)
    ok(b.total===a.total,'changed')
    if(manual)b.earn=0
    const name=str(a.name||'',40,!manual)||'№'+(s.seq+1)
    const phone=manual?'':str(a.phone,25).replace(/\D/g,'')
    ok(manual||/^[78]7\d{9}$/.test(phone),'phone')
    const address=mode===1?str(a.address,160):''
    ok(mode!==1||address.length>=5,'address')
    const when=manual?0:a.when
    ok(manual||slots(date,mode,now-30000).includes(when),'time')
    if(shared)b.lines.forEach((l,i)=>{l.person=g.users.find(m=>m.uid===items[i].by).name})
    const order={...b,owner,request:a.request,members:shared?g.users.map(m=>m.id):[],group:shared?g.title:'',date,when,mode,name,phone,address,n:manual?a.n:0,
     note:str(a.note||'',180,false),at:now,number:s.seq+1,counter:manual,stage:0}
    if(shared)s.groups=s.groups.filter(x=>x!==g)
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
    if(a.was!==undefined)ok(remaining(s,s.menu[a.id],a.date)===a.was,"changed")
    const k=key(a.date,a.id)
    s.limits[k]=a.left+(s.sold[k]||0);s.rev++;break
   }
   case 'save':{
    ok(admin,'access');sync()
    const p=a.value
    ok(int(p.id,0,s.menu.length)&&p.id<100&&int(p.img,0,17)&&int(p.price,50,500000)&&int(p.cat,1,5)&&int(p.weight,1,9999)&&int(p.limit,1,999)&&typeof p.days==='string'&&/^[01]{7}$/.test(p.days))
    s.menu[p.id]={id:p.id,img:p.img,cat:p.cat,price:p.price,limit:p.limit,weight:p.weight,days:p.days,active:!!p.active,
     name:[str(p.name[0],60),str(p.name[1],60)],desc:[str(p.desc[0],250),str(p.desc[1],250)]}
    s.rev++;break
   }
   case 'settings':{
    ok(admin,'access');sync()
    const {fee,free,cash,discount,enabled}=a
    ok(int(fee,0,50000)&&int(free,0,500000)&&int(cash,0,30)&&int(discount,0,50))
    s.settings={fee,free,cash,discount,enabled:!!enabled};s.rev++;break
   }
   default:throw Error('access')
  }
 }
 return {init,menu,cats,modes,stages,combo,day,dates,start,slots,weekday,int,ok,sum,limit,remaining,listing,quantities,group,line,bill,checkStock,active,view,apply}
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
const logo='<a class="logo" aria-label="Компот" href="./"><img src="assets/logo.svg" width="154" height="56" alt="Компот"></a>'
const dayName=(date,weekday=false)=>kk?(weekday?['Дс','Сс','Ср','Бс','Жм','Сб','Жс'][D.weekday(date)]+', ':'')+Number(date.slice(-2))+' '+['қаң.','ақп.','нау.','сәу.','мам.','мау.','шіл.','там.','қыр.','қаз.','қар.','жел.'][Number(date.slice(5,7))-1]:new Intl.DateTimeFormat(t('ru-KZ','kk-KZ'),{timeZone:'Asia/Almaty',day:'numeric',month:'short',...(weekday?{weekday:'short'}:{})}).format(D.start(date))
const todayText=d=>d===D.day()?t('Сегодня','Бүгін'):d===D.day(Date.now(),1)?t('Завтра','Ертең'):dayName(d,true)
const hh=n=>new Date(n+18e6).toISOString().slice(11,16)
const weight=p=>p.weight+(p.cat===5?' мл':' г')
const pic=(i,extra='')=>`<img src="assets/${i}.webp" alt="" width="480" height="480" ${extra}>`
const labelDay=d=>D.dates().slice(0,2).includes(d)?todayText(d)+', '+dayName(d):dayName(d,true)
const navItems=()=>[['index','./#menu',t('Меню','Мәзір')],['bakery','bakery.html',t('Выпечка','Нан өнімдері')],['office','office.html',t('В офис','Кеңсеге')],['delivery','delivery.html',t('Доставка','Жеткізу')],['orders','orders.html',t('Мои заказы','Тапсырыстарым')]]
const langBtn=()=>btn('lang',t('RU','ҚАЗ')+icon('down',15),'lang',t('RU · Қазақша','ҚАЗ · Русский'))
function head(page,amount=0,hasFav=false){
 const nav=navItems().map(([id,url,l])=>`<a href="${url}" ${id===page?'aria-current="page"':''}>${l}</a>`).join('')
 return `<div class="wrap bar">${logo}${btn('place',icon('pin',18)+'Щучинск','place')}<nav>${nav}</nav>
 <div class="tools">${langBtn()}${btn('favorites',icon('heart',22),'round love '+(hasFav?'liked':''),t('Избранное','Таңдаулылар'))}
 <a class="red basket" href="cart.html" aria-label="${t('Корзина','Себет')+' '+amount}">${icon('bag',20)}<span>${t('Корзина','Себет')}</span><b>${amount}</b></a>${btn('nav',icon('menu',22),'round burger',t('Навигация','Бөлімдер'))}</div></div>`
}
const demoLine=()=>t('Демо CIDZO · Блюда, цены, фото и остатки для примера. Заказы в кафе не поступают.','CIDZO демосы · Тағамдар, баға, суреттер мен қалдықтар үлгі ретінде берілген. Тапсырыс кафеге жіберілмейді.')
function foot(demo){
 return `<div class="wrap foot"><div class="footrow">${logo}<span>Щучинск · ${t('Боровская, 86','Боровская, 86')}</span><a href="tel:+77474323709">+7 747 432 37 09</a><a href="admin.html">${t('Сотрудникам','Қызметкерлерге')} ${icon('right',16)}</a></div>
 <div class="fine">${demo?demoLine():'Компот · Щучинск'}</div></div>`
}
const heading=(s,extra='')=>`<div class="row heading"><h1>${s}</h1>${extra}</div>`
const menuLink=()=>`<a class="red" href="./#menu">${t('В меню','Мәзірге')} ${icon('right',19)}</a>`
const empty=(ic,title,txt='',extra='')=>`<div class="empty panel"><i>${icon(ic,33)}</i><h3>${title}</h3>${txt?'<p>'+txt+'</p>':''}${extra}</div>`
const field=(name,label,v='',attrs='',cls='')=>`<label class="field ${cls}">${label}<input name="${name}" value="${esc(v)}" ${attrs}></label>`
const options=(items,val)=>items.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')
const select=(name,label,items,val,cls='')=>`<label class="field ${cls}">${label}<select name="${name}">${options(items,val)}</select></label>`
const check=(name,label,on=false)=>`<label class="tick"><input name="${name}" type="checkbox" ${on?'checked':''}>${label}</label>`
const tile=(p,date,s,favorites,n)=>{
 const left=D.remaining(s,p,date),liked=favorites.includes(p.id)
 const tag=left<1?t('Закончилось','Таусылды'):left<=6?t('Осталось ','Қалды ')+left:p.id===0?t('Хит','Танымал'):p.id===12?t('Из печи','Пештен'):p.id===1?t('Выбор шефа','Аспаз таңдауы'):''
 return `<article class="tile ${left?'':'out'}"><div class="food">${btn('pick:'+p.id,pic('s'+p.img,(n>=4?'loading="lazy" ':'')+'fetchpriority="low"'),'photo',loc(p.name))}
 ${tag?'<span class="tag '+(left<=6?'last':'')+'">'+tag+'</span>':''}
 ${btn('fav:'+p.id,icon('heart',19),'heart round '+(liked?'liked':''),t('В избранное ','Таңдаулыға ')+loc(p.name),pressed(liked))}</div>
 <div class="body">${btn('pick:'+p.id,esc(loc(p.name)),'name')}
 <small>${weight(p)} · ${left?t('Порций','Үлес')+' '+left:t('Нет в наличии','Қолда жоқ')}</small>
 <div class="row"><strong>${money(p.price)}</strong>${btn('add:'+p.id,icon('plus',22),'quick',t('Добавить ','Қосу ')+loc(p.name),left?'':'disabled')}</div></div></article>`
}
const hero=s=>`<section class="hero">
 <picture><source media="(max-width:560px)" srcset="assets/mobile.webp"><source media="(max-width:700px)" srcset="assets/lunch940.webp"><img src="assets/lunch1600.webp" fetchpriority="high" alt="" width="1600" height="640"></picture>
 <div class="copy"><div class="kicker"><i></i>${t('Комплексный обед','Кешенді түскі ас')}</div>
 <h1>${t('Обед как<br>дома','Үйдегідей<br>түскі ас')}<svg viewBox="0 0 220 18" fill="none" aria-hidden="true"><path d="M4 14Q108 -3 216 8Q153 9 118 15" stroke="#ffdb71" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></h1>
 <p>${t('Суп, горячее, салат и напиток <br>на ваш выбор','Сорпа, негізгі ас, салат және <br>сусынды өзіңіз таңдаңыз')}</p>
 ${btn('combo',t('Собрать обед','Түскі ас жинау')+icon('right',22),'cream')}</div>
 ${s.settings.discount?'<div class="burst"><b>−'+s.settings.discount+'%</b><span>'+t('на набор','жиынтыққа')+'</span></div>':''}
 </section>`
const catIcons=['grid','hot','soup','salad','bread','drink']
function productList(s,date,filter){
 let list=D.listing(s,date).filter(p=>!filter.cat||p.cat===filter.cat)
 if(filter.bakery)list=list.filter(p=>p.cat===4)
 const q=filter.q.toLowerCase().trim()
 if(q)list=list.filter(p=>[...p.name,...p.desc].join(' ').toLowerCase().includes(q))
 if(filter.only)list=list.filter(p=>D.remaining(s,p,date))
 if(filter.order)list.sort((a,b)=>filter.order===1?a.price-b.price:b.price-a.price)
 else list.sort((a,b)=>(!D.remaining(s,a,date))-(!D.remaining(s,b,date)))
 if(!filter.order&&!filter.bakery&&!filter.cat&&!q){
  const ids=[0,1,2,12,6,5,4,3,9,13,7,8,14,16,11,17,15,10]
  list.sort((a,b)=>(!D.remaining(s,a,date))-(!D.remaining(s,b,date))||ids.indexOf(a.id)-ids.indexOf(b.id))
 }
 return list
}
function cards(s,date,filter,favs,first=false){
 let list=productList(s,date,filter)
 if(first)list=list.slice(0,4)
 return list.map((p,i)=>tile(p,date,s,favs,i)).join('')||empty('search',t('Ничего не нашли','Ештеңе табылмады'),'',btn('reset',t('Сбросить фильтры','Сүзгілерді тазарту'),'light'))
}
const cats=filter=>D.cats.map((pair,i)=>btn('cat:'+i,icon(catIcons[i],19)+loc(pair),'cat','',pressed(i===filter.cat))).join('')
function storefront(s,date,filter,favs,first=false){
 const bakery=filter.bakery
 return (bakery?`<section class="bake"><div><span class="kicker">${t('Из нашей печи','Біздің пештен')}</span><h1>${t('Свежая выпечка','Балғын нан өнімдері')}</h1><p>${t('К чаю дома или на весь офис','Үйдегі шайға немесе бүкіл кеңсеге')}</p></div>${pic(12)}${pic(17)}</section>`:hero(s))+
 `<section id="menu"><div class="menurow"><h2>${bakery?t('Витрина','Сөре'):t('Меню дня','Күн мәзірі')}</h2>
 ${btn('date',icon('calendar',18)+labelDay(date)+icon('down',15),'day')}
 <div class="menutools"><label class="search">${icon('search',20)}<input id="query" type="search" placeholder="${t('Найти блюдо','Тағам іздеу')}" aria-label="${t('Найти блюдо','Тағам іздеу')}" value="${esc(filter.q)}"></label>${btn('filters',icon('filters',20)+'<span>'+t('Фильтры','Сүзгілер')+'</span>','light',t('Фильтры','Сүзгілер'),pressed(filter.order||filter.only))}</div></div>
 ${bakery?'':'<div class="categories">'+cats(filter)+'</div>'}
 <div id="grid" class="grid">${cards(s,date,filter,favs,first)}</div></section>
 <a class="officeStrip" href="office.html">${icon('people',36)}<div><h3>${t('Обед для всей команды','Бүкіл ұжымға түскі ас')}</h3><p>${t('Каждый выбирает своё, а заказ приедет вместе','Әркім өзі таңдайды, тапсырыс бірге жеткізіледі')}</p></div><span class="dark">${t('Собрать заказ','Тапсырыс жинау')} ${icon('right',18)}</span></a>`
}

;
'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const page=document.body.dataset.page,staff=['admin','cashier','kitchen'].includes(page),role=staff?page:'guest'
const demo=$('[name=app-mode]').content==='demo',prefix='kompot.2.'+(demo?'demo.':'live.')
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
 input:['Проверьте введённые данные','Енгізілген деректерді тексеріңіз'],stock:['Порций не хватает. Проверьте остатки и количество.','Үлес жеткіліксіз. Қалдық пен санын тексеріңіз.'],
 changed:['Данные изменились. Проверьте заказ ещё раз.','Деректер өзгерді. Тапсырысты қайта тексеріңіз.'],
 phone:['Введите номер Казахстана, например +7 700 000 00 00','Қазақстан нөмірін енгізіңіз, мысалы +7 700 000 00 00'],
 address:['Уточните улицу и номер дома','Көше мен үй нөмірін көрсетіңіз'],paused:['Приём заказов временно закрыт','Тапсырыс қабылдау уақытша жабық'],
 time:['Выберите доступное время получения','Қолжетімді уақытты таңдаңыз'],date:['Выберите другую дату','Басқа күнді таңдаңыз'],
 invite:['Заказ уже закрыт или ссылка недействительна. В демо откройте ссылку в том же браузере.','Тапсырыс жабық немесе сілтеме жарамсыз. Демо сілтемесін сол браузерде ашыңыз.'],
 name:['Это имя уже занято. Добавьте инициал.','Бұл есім бар. Тегіңіздің бірінші әрпін қосыңыз.'],
 full:['Достигнут лимит. Оформите отдельный заказ.','Шекке жеттіңіз. Бөлек тапсырыс беріңіз.'],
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
 try{r=await fetch('/api/'+(a?'action':'state')+'?role='+role,{cache:'no-store',...(a?{method:'POST',headers:{'Content-Type':'application/json','X-Kompot':'1'},body:JSON.stringify(a)}:{})})}catch{throw Error('offline')}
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
// Sample orders live only in the public demo. Never inserted into SQLite.
function exampleDay(){
 const s=D.init()
 const now=Date.now(),date=D.day(now)
 for(const [i,name,items,stage] of [
  [0,'Арман',[[0],[10]],4],[1,'Айнур',[[1],[9],[12]],4],[2,'Дана',[[0],[6],[11]],2],[3,'Тимур',[[2],[1],[10]],1],
  [4,'Алия',[[2,0,6,9],[2,1,6,11],[12]],0]
 ]){
  const at=now-(5-i)*5*60e3
  const b=D.bill(s,items.map(ids=>({ids,qty:1})),date,0)
  const number=++s.seq,group=i===4?'Обед с коллегами':''
  if(group)b.lines.forEach((l,k)=>{l.person=['Алия','Серик','Серик'][k]})
  if(i===3)b.lines[0].note='Без зелени'
  const when=i<3?0:D.slots(date,0)[i===4?2:0]||D.start(date)+20.75*36e5
  s.orders.unshift({...b,at,date,when,mode:0,name,stage,number,group,members:[],owner:'example',request:uuid(),counter:!when,n:0,note:'',phone:'',address:'',
   ...(i<2?{payment:{method:i?'card':'cash',at,total:b.total,received:b.total,change:0},rewarded:true}:{})})
  for(const [id,qty] of Object.entries(D.quantities(b.lines))){
   const key=date+'/'+id
   s.sold[key]=(s.sold[key]||0)+qty
  }
 }
 return s
}
if(demo&&!get('state'))put('state',exampleDay())

;
'use strict'
const filter={q:'',order:0,cat:0,only:false,bakery:page==='bakery'}
const shop=page==='index'||page==='bakery';let invite=page==='office'?location.hash.slice(1):''
let groupKey=sessionStorage.getItem(prefix+'group')||'',chosen=get('day',D.slots(D.day(),0).length?D.day():D.dates()[1])
const current=()=>D.group(state,groupKey)
const date=()=>current()?.date||chosen
const personal=()=>get('items.'+date(),[])
const cart=()=>current()?.lines||personal()
const clean=l=>({ids:l.ids,qty:l.qty,note:l.note})
let favorites=get('favorites',[]),request=uuid(),picked,mode=get('mode',0),form=demo?{name:'Алия',phone:'+7 700 000 00 00',address:t('Тестовый адрес, 10','Үлгі мекенжай, 10')}:{}
const initials=name=>esc(name.slice(0,1).toUpperCase())
const shareUrl=g=>new URL('office.html#'+g.key,location.href).href
const counts=()=>cart().reduce((n,x)=>n+x.qty,0)
function changeGroup(key){
 groupKey=key;sessionStorage.setItem(prefix+'group',key)
 request=uuid()
}
function address(){
 return `<div class="stack contact"><h3>${t('Щучинск, Боровская, 86','Щучинск, Боровская көшесі, 86')}</h3>
 <p>${t('Каждый день','Күн сайын')} · 08:00–21:00</p>
 <div class="tools"><a class="dark" href="https://2gis.kz/kokshetau/firm/70000001034611286" target="_blank" rel="noopener">${icon('pin',18)} 2ГИС</a>
 <a class="light" href="tel:+77474323709">${icon('phone',17)} +7 747 432 37 09</a></div>
 <div class="tools"><a class="text" href="https://wa.me/77474323709" target="_blank" rel="noopener">WhatsApp ↗</a>
 <a class="text" href="https://www.instagram.com/kompot_akzhelken_/" target="_blank" rel="noopener">Instagram ↗</a></div></div>`
}
function delivery(){
 const s=state.settings
 return heading(t('Доставка и самовывоз','Жеткізу және алып кету'))+`<div class="columns equal"><div class="stack">
 ${[['car',t('Доставка по Щучинску','Щучинск бойынша жеткізу'),s.fee&&s.free?t('По городу — ','Қала ішінде — ')+money(s.fee)+t('. Бесплатно при заказе от ','. Тегін жеткізу үшін ')+money(s.free)+t('.',' тапсырыс беріңіз.'):t('Бесплатная доставка','Тегін жеткізу')],
 ['clock',t('Заказ к нужному времени','Белгілі уақытқа тапсырыс'),t('Выберите день в меню и время в корзине. На самовывоз закладываем от 20 минут, на доставку — от 45 минут. Точное время подтвердит сотрудник.','Мәзірден күнді, себеттен уақытты таңдаңыз. Алып кетуге кемінде 20 минут, жеткізуге 45 минут қажет. Нақты уақытты қызметкер растайды.')],
 ['bag',t('Оплата при получении','Алу кезінде төлеу'),t('На сайте деньги не списываются. При пищевой аллергии уточните состав у сотрудника перед оформлением.','Сайтта ақша алынбайды. Аллергияңыз болса, тапсырыс бермес бұрын құрамын анықтаңыз.')]].map(([ic,title,txt])=>`<section class="panel feature">${icon(ic,25)}<div><h3>${title}</h3><p>${txt}</p></div></section>`).join('')}
 ${menuLink()}</div><div class="panel stack contactCard">${pic(0)}${address()}</div></div>`
}
function savePersonal(lines){
 put('items.'+date(),lines);request=uuid()
}
const detail=l=>[l.parts.length>1?l.parts.map(p=>loc(p.name)).join(' · '):'',l.note].filter(Boolean).join(' · ')
async function add(item){
 const l=D.line(state,item,date())
 const g=current()
 if(g)await command({type:'put',item:clean(l),key:g.key,rev:state.rev})
 else{
  const arr=personal()
  const match=arr.find(i=>i.ids.join()==l.ids.join()&&i.note===l.note&&i.qty+l.qty<=30)
  if(match)match.qty+=l.qty
  else arr.push(clean(l))
  D.bill(state,arr,date(),0)
  savePersonal(arr)
 }
 modal.close();frame()
 toast(t('Добавлено в корзину','Себетке қосылды'),true)
}
function frame(){
 $('header').innerHTML=head(page,counts(),favorites.length)
 const g=current(),mine=g?.users.find(u=>u.mine)
 $('#groupbar').innerHTML=g?`<div class="wrap row groupbar"><a href="office.html">${icon('people',19)} ${esc(g.title)} · ${esc(mine.name)}</a>${btn('pause',t('К личному меню','Жеке мәзірге'),'text')}</div>`:''
 $('#dock').innerHTML=[['./#menu','grid',t('Меню','Мәзір'),page==='index'],['office.html','people',t('В офис','Кеңсеге'),page==='office'],['orders.html','order',t('Заказы','Тапсырыс'),page==='orders'],['cart.html','bag',t('Корзина','Себет'),page==='cart']].map(([url,i,l,active])=>`<a href="${url}" class="${active?'selected':''}">${icon(i,21)}${l}${i==='bag'&&counts()?'<b>'+counts()+'</b>':''}</a>`).join('')
}
function datePicker(){
 if(current()){
  show(t('Групповой заказ','Ортақ тапсырыс'),`<div class="stack"><p>${t('День обеда выбрал организатор. Для смены даты вернитесь к личному меню.','Түскі ас күнін ұйымдастырушы таңдады. Күнін өзгерту үшін жеке мәзірге оралыңыз.')}</p>${btn('pause',t('К личному меню','Жеке мәзірге'),'red')}</div>`);return
 }
 show(t('Выберите день','Күнді таңдаңыз'),`<div class="days">${D.dates().map(d=>btn('day:'+d,'<b>'+labelDay(d)+'</b><small>'+D.listing(state,d).filter(p=>D.remaining(state,p,d)).length+t(' блюд',' тағам')+'</small>','choice','',pressed(date()===d))).join('')}</div>
 <p class="notice">${t('Для каждой даты сохраняется отдельная корзина.','Әр күннің себеті бөлек сақталады.')}</p>`)
}
const step=(qty,code)=>`<div class="step">${btn('qty:'+code+':-1',icon(qty===1&&code!=='pick'?'close':'minus',18),'',t('Уменьшить','Азайту'),code==='pick'&&qty<=1?'disabled':'')}<b>${qty}</b>${btn('qty:'+code+':1',icon('plus',18),'',t('Увеличить','Көбейту'),qty>=30?'disabled':'')}</div>`
function pricePick(){
 $('#step').innerHTML=step(picked.qty,'pick')
 const b=$('#pickSubmit')
 try{
  const total=D.line(state,picked,date()).cost
  b.disabled=false;b.textContent=t('В корзину','Себетке')+' · '+money(total)
 }catch{b.disabled=true;b.textContent=t('Недостаточно порций','Үлес жеткіліксіз')}
}
function pick(id){
 const p=state.menu[id],avail=D.remaining(state,p,date())
 picked={ids:[id],qty:1,note:''}
 show(loc(p.name),`<form id="pick" class="stack">
 ${pic(p.img,'class="fullPhoto"')}<div class="row"><b>${weight(p)}</b><span class="status s${avail?2:5}">${t('Порций','Үлес')} · ${avail}</span></div>
 <p>${esc(loc(p.desc))}</p>${field('note',t('Пожелания повару','Аспазға өтініш'),'','maxlength="120" placeholder="'+t('Например, без лука','Мысалы, пиязсыз')+'"')}
 <div class="row buy"><div id="step"></div><button class="red" id="pickSubmit"></button></div></form>`,'picker')
 pricePick()
}
let choices=[]
function initLunch(){
 choices=D.combo.map(cat=>state.menu.find(p=>p.cat===cat&&D.remaining(state,p,date()))?.id)
}
function lunch(){
 if(!choices.length)initLunch()
 const list=D.combo.map((cat,i)=>`<fieldset class="panel stepGroup"><legend class="sr">${loc(D.cats[cat])}</legend><h3><span>${i+1}</span> ${loc(D.cats[cat])}</h3>
 <div class="options">${D.listing(state,date()).filter(p=>p.cat===cat).map(p=>{
  const n=D.remaining(state,p,date())
  return btn('choice:'+i+':'+p.id,pic('s'+p.img)+'<span><b>'+esc(loc(p.name))+'</b><small>'+weight(p)+' · '+(n?money(p.price):t('Закончилось','Таусылды'))+'</small></span><i>'+icon('check',14)+'</i>','opt','',pressed(choices[i]===p.id)+(n?'':' disabled'))
 }).join('')}</div></fieldset>`).join('')
 return heading(t('Соберите свой обед','Түскі асыңызды жинаңыз'),btn('date',icon('calendar')+labelDay(date()),'day'))+`<div class="columns"><div class="stack">${list}</div>
 <aside class="panel stack sticky" id="lunchSum">${lunchSum()}</aside></div>`
}
function lunchSum(){
 let l
 try{l=D.line(state,{ids:choices,qty:1},date())}catch{}
 if(!l)return empty('soup',t('Не все блюда доступны','Кей тағамдар таусылды'),t('Измените состав или дату','Құрамды немесе күнді өзгертіңіз'),menuLink())
 const discount=state.settings.discount
 return `<h3>${t('Ваш обед','Түскі асыңыз')}</h3>
 <div class="layers">${l.parts.map(p=>pic('s'+p.img)).join('')}</div>
 ${l.parts.map(p=>priceRow(esc(loc(p.name)),p.price)).join('')}
 ${discount?priceRow(t('Скидка за набор','Жиынтық жеңілдігі')+' · '+discount+'%',l.price-l.base,'green'):''}
 ${priceRow(t('Итого','Барлығы'),l.price,'grand')}
 <a class="lunchFloat" href="#lunchSum"><b>${money(l.cost)}</b>${t('К итогу','Қорытынды')}${icon('down',17)}</a>
 ${btn('bundle',icon('bag',18)+t('В корзину','Себетке')+' · '+money(l.cost),'red')}<a class="text center" href="cart.html">${t('Перейти в корзину','Себетке өту')} →</a>`
}
function groups(){
 const g=current(),incoming=invite&&!D.group(state,invite)
 const list=state.groups.filter(group=>group.date>=D.day()&&group.key!==g?.key)
 const other=list.length?`<div class="stack panel"><h3>${t('Мои группы','Топтарым')}</h3>${list.map(gr=>btn('resume:'+gr.key,esc(gr.title)+' · '+dayName(gr.date)+icon('right',17),'choice')).join('')}</div>`:''
 const help=`<div class="panel stack steps"><h3>${t('Как это работает','Қалай жұмыс істейді')}</h3>${[t('Организатор выбирает дату и делится ссылкой.','Ұйымдастырушы күнді таңдап, сілтемені жібереді.'),t('Коллеги добавляют блюда под своими именами.','Әріптестер өз атымен тағам қосады.'),t('Организатор указывает адрес и время. Кухня получает единый заказ с именами.','Ұйымдастырушы мекенжай мен уақытты көрсетеді. Асүйге аты-жөндері бар ортақ тапсырыс түседі.')].map((l,i)=>'<div><b>'+(i+1)+'</b>'+l+'</div>').join('')}</div>`
 const demoHint=demo?'<p class="notice">'+t('Демо работает в одном браузере. Нажмите «Ещё участник», чтобы собрать обед за коллегу. Для разных устройств нужна серверная версия.','Демо бір браузерде жұмыс істейді. Әріптес үшін «Қатысушы қосу» басыңыз. Бөлек құрылғыларға сервер қажет.')+'</p>':''
 const join=`<form class="stack panel" id="join"><h3>${t('Присоединиться к обеду','Түскі асқа қосылу')}</h3>${field('name',t('Ваше имя','Есіміңіз'),'','required maxlength="32"')}<button class="red">${t('Присоединиться','Қосылу')}</button><a class="text" href="office.html">${t('Создать свою группу','Өз тобымды құру')}</a></form>`
 if(!g||incoming)return heading(t('Обед в офис','Кеңсеге түскі ас'))+(incoming?'':demoOffice())+`<div class="columns equal">
 <div class="stack">${incoming?join:`<form id="group" class="panel stack"><h3>${t('Общий заказ','Ортақ тапсырыс')}</h3>${field('title',t('Название группы','Топтың атауы'),t('Обед с коллегами','Әріптестермен түскі ас'),'maxlength="50" required')}
 ${field('name',t('Ваше имя','Есіміңіз'),'','required maxlength="32" autocomplete="given-name"')}
 ${select('date',t('День получения','Алатын күн'),D.dates().filter(d=>D.slots(d,0).length).map(d=>[d,labelDay(d)]),chosen)}
 <button class="red">${icon('people')}${t('Создать группу','Топ құру')}</button></form>`}${other}</div>
 <aside class="stack">${help}${demoHint}</aside></div>`
 const sums=g.users.map(u=>[u,D.sum(g.lines.filter(l=>u.uid===l.by))])
 return heading(esc(g.title),'<span class="day">'+labelDay(g.date)+'</span>')+`<div class="columns"><div class="stack">
 <div class="panel stack"><div class="row"><h3>${t('Участники','Қатысушылар')} · ${g.users.length}</h3>${btn('invite',icon('qr',18)+t('Пригласить','Шақыру'),'light')}</div>
 ${sums.map(([u,total],i)=>`<div class="row person"><span class="avatar">${initials(u.name)}</span><div><b>${esc(u.name)} ${u.mine?'✓':''}</b><small>${i===0?t('Организатор','Ұйымдастырушы'):t('Участник','Қатысушы')}</small></div><b>${money(total)}</b>
 ${demo&&!u.mine?btn('as:'+u.uid,t('Выбрать','Таңдау'),'smallBtn'):''}</div>`).join('')}
 ${demo?btn('person',icon('plus',17)+t('Ещё участник','Қатысушы қосу'),'light'):''}
 ${demoHint}<div class="tools">${menuLink()}<a href="lunch.html" class="light">${t('Собрать обед','Түскі ас жинау')}</a></div></div>
 ${other}</div><aside class="panel stack sticky"><h3>${t('Общая корзина','Ортақ себет')}</h3>${lines(g)}${priceRow(t('За блюда','Тағамдар'),D.sum(g.lines),'grand')}
 <a class="dark" href="cart.html">${t('Посмотреть корзину','Себетті қарау')} ${icon('right',18)}</a>
 ${!g.host?'<small>'+loc(errors.host)+'</small>':''}
 ${btn('pause',t('К личному меню','Жеке мәзірге'),'text')}
 ${btn('leave',g.host?t('Распустить группу','Топты тарату'):t('Покинуть группу','Топтан шығу'),'text')}</aside></div>`
}
function invitation(){
 const g=current()
 const link=shareUrl(g)
 show(t('Пригласить коллег','Әріптестерді шақыру'),`<div class="stack">
 <img width="180" height="180" id="qr" alt="QR">
 ${demo?'<small>'+t('В демо ссылка действует только в этом браузере.','Демода сілтеме тек осы браузерде ашылады.')+'</small>':''}
 ${field('url',t('Ссылка на группу','Топ сілтемесі'),link,'readonly')}
 ${btn('copy',icon('copy',18)+t('Скопировать ссылку','Сілтемені көшіру'),'dark')}<a id="download" class="text center">${t('Скачать QR','QR жүктеу')} ↓</a></div>`)
 return shareQr(link,'Kompot-group')
}
function remember(){
 const f=$('#checkout')
 if(f){Object.assign(form,Object.fromEntries(new FormData(f)));form.spend=!!f.elements.spend?.checked}
}
function basketRow(item,i,g){
 let l
 try{l=D.line(state,item,date())}catch{}
 const p=state.menu[item.ids[0]],u=g?.users.find(u=>u.uid===item.by)
 const key=g?item.uid:i,editable=!g||u?.mine
 return `<div class="cartLine">${pic('s'+(l?.img??p.img))}<div><b>${esc(loc(l?.name||p.name))}</b>
 ${u?'<strong class="green">'+esc(u.name)+'</strong>':''}
 <small>${l?esc(detail(l)):loc(errors.stock)}</small><div class="row">${editable?step(item.qty,key):'<b>× '+item.qty+'</b>'}<b>${l?money(l.cost):''}</b></div></div>
 ${editable||g?.host?btn('remove:'+key,icon('close',17),'round',t('Удалить','Өшіру')):''}</div>`
}
function checkout(){
 const g=current(),arr=cart(),d=date()
 const top=heading(g?esc(g.title):t('Корзина','Себет'),g?'<a href="office.html" class="day">'+labelDay(d)+'</a>':btn('date',icon('calendar',18)+labelDay(d),'day'))
 const others=D.dates().filter(day=>day!==d&&get('items.'+day,[]).length)
 const extra=!g&&others.length?'<div class="notice tools">'+t('Ещё корзины','Басқа себеттер')+others.map(v=>btn('day:'+v,dayName(v),'text')).join('')+'</div>':''
 if(!arr.length)return top+extra+empty('bag',t('В корзине пока пусто','Себет әзірге бос'),t('Выберите блюда из меню или соберите обед.','Мәзірден тағам таңдаңыз немесе түскі ас жинаңыз.'),menuLink())
 let b,error
 try{b=D.bill(state,arr,d,mode,state.balance,form.spend)}catch(e){error=message(e)}
 const slots=D.slots(d,mode),delivery=mode===1,host=!g||g.host
 const list=`<section class="panel"><div class="row"><h3>${t('Ваш выбор','Таңдауыңыз')}</h3><a class="text" href="./#menu">+ ${t('Добавить','Қосу')}</a></div>
 ${arr.map((item,i)=>basketRow(item,i,g)).join('')}</section>`
 const fields=`<section class="panel stack"><h3>${t('Как получить заказ?','Тапсырысты қалай аласыз?')}</h3>
 <div class="seg">${[0,1].map(m=>btn('mode:'+m,loc(D.modes[m]),'','',pressed(mode===m))).join('')}</div>
 ${delivery?'':'<p>Щучинск · '+t('Боровская, 86','Боровская көшесі, 86')+'</p>'}
 <div class="fields">${field('name',t('Имя','Есім'),form.name,'required maxlength="40" autocomplete="given-name"')}
 ${field('phone',t('Телефон','Телефон'),form.phone,'type="tel" required maxlength="25" placeholder="+7 7__ ___ __ __"')}
 ${delivery?field('address',t('Адрес в Щучинске','Щучинскідегі мекенжай'),form.address,'required minlength="5" maxlength="160"','wide'):''}
 ${slots.length?select('when',t('Время получения','Алатын уақыт'),slots.map((v,i)=>[v,hh(v)+(i===0?t(' · ближайшее',' · ең жақын'):'')]),form.when,'wide'):''}
 ${field('note',t('Комментарий к заказу','Тапсырысқа ескерту'),form.note,'maxlength="180"','wide')}</div></section>`
 return top+extra+`<form class="columns" id="checkout"><div class="stack">${list}${host?fields:''}</div>
 <aside class="panel stack sticky"><h3>${host?t('Ваш заказ','Тапсырысыңыз'):t('Общий заказ','Ортақ тапсырыс')}</h3>
 ${noteDemo()}
 ${host&&state.balance?check('spend',t('Списать бонусы до 30% · ','30% дейін бонус жұмсау · ')+money(state.balance),form.spend):''}
 ${b?priceRow(t('Блюда','Тағамдар'),b.subtotal)+summary({...b,mode}):'<p class="notice">'+error+'</p>'}
 ${host?(slots.length? `<button class="red" ${!b||!state.settings.enabled?'disabled':''}>${state.settings.enabled?t('Оформить заказ','Тапсырыс беру'):loc(errors.paused)} ${icon('right',17)}</button>
 ${b?.earn?'<p class="green">+'+b.earn+t(' бонусов после оплаты и выдачи',' бонус төлем мен тапсырысты алғаннан кейін')+'</p>':''}
 <small>${t('Оплата при получении. Время подтвердит сотрудник.','Алу кезінде төлеу. Уақытты қызметкер растайды.')}</small>`:'<p class="notice">'+t('На эту дату нет времени выдачи. Выберите другой день.','Бұл күнге уақыт жоқ. Басқа күнді таңдаңыз.')+'</p>'+(!g?btn('move',t('Перенести на завтра','Ертеңге ауыстыру'),'light'):'')):'<p class="notice">'+loc(errors.host)+'</p>'}
 ${g?'<a class="text" href="office.html">'+t('К участникам','Қатысушыларға')+'</a>':''}</aside></form>`
}
function orders(){
 return heading(t('Мои заказы','Тапсырыстарым'))+`<div class="columns"><div class="stack">${state.orders.map(o=>`<article class="panel stack">
 <div class="row"><h3>№${o.number} · ${modeLabel(o)}</h3>${stamp(o)}</div>
 <b>${dayName(o.date,true)} · ${hh(o.when)} ${o.group?'· '+esc(o.group):''}</b>
 ${o.stage===5?'':'<div class="track">'+[0,1,2,...(o.mode===1?[3]:[]),4].map(i=>'<small class="'+(i<=o.stage?'on':'')+'">'+loc(D.stages[i])+'</small>').join('')+'</div>'}
 ${lines(o)}${summary(o)}${shares(o)}
 ${o.own&&o.stage===0&&!o.paid?btn('cancel:'+o.number+':0',t('Отменить заказ','Тапсырысты тоқтату'),'light'):''}
 ${!o.group&&!current()?btn('again:'+o.number,t('Повторить на ','Қайталау · ')+dayName(date()),'light'):''}</article>`).join('')||empty('order',t('Здесь будут ваши заказы','Тапсырыстарыңыз осы жерде болады'),'',menuLink())}</div>
 <aside class="stack"><div class="panel stack rewards">${icon('gift',33)}<h3>${t('Мои бонусы','Менің бонустарым')}</h3><h2>${money(state.balance)}</h2>
 <p>${t('Возвращаем ','Қайтарым ')+state.settings.cash+t('% от оплаченной стоимости блюд после выдачи. Бонусами можно покрыть до 30% следующего заказа. Они хранятся в этом браузере.','% тапсырыс берілген соң. Келесі тапсырыстың 30%-на дейін төлеңіз. Бонустар осы браузерде сақталады.')}</p></div>
 ${demo?'<a href="admin.html" class="light">'+t('Показать панель кафе','Кафе панелін көрсету')+' →</a>':''}</aside></div>`
}
function syncLocal(){
 favorites=get('favorites',[])
 chosen=get('day',chosen)
 render()
}
let landing=shop
function render(){
 const focus=document.activeElement
 const cursor=focus?.selectionStart
 const id=focus?.name||focus?.id
 const oldGroup=$('#group')
 const pending=oldGroup?Object.fromEntries(new FormData(oldGroup)):null
 if(page==='cart')remember()
 if(!D.dates().includes(chosen)){chosen=D.day();put('day',chosen)}
 if(invite&&D.group(state,invite))activate(invite)
 if(groupKey&&(!current()||current().date<D.day())){
  changeGroup('')
  toast(t('Групповой заказ закрыт','Ортақ тапсырыс жабылды'))
 }
 document.documentElement.lang=kk?'kk':'ru'
 frame()
 $('footer').innerHTML=foot(demo)
 if(landing&&!kk&&state.settings.discount===15&&$('#grid')){
  refreshCards()
  $('[data-a=date]').innerHTML=icon('calendar',18)+labelDay(date())+icon('down',15)
 }else main.innerHTML=shop?storefront(state,date(),filter,favorites):({lunch,delivery,office:groups,orders,cart:checkout})[page]()
 if(pending&&$('#group')){
  const f=$('#group')
  for(const [k,v] of Object.entries(pending))if(k!=='date'||D.slots(v,0).length)f.elements[k].value=v
 }
 landing=false
 if(id&&['title','name','phone','address','note','query'].includes(id)&&!modal.open){
  const el=id==='query'?$('#query'):$('main [name='+id+']')
  el?.focus({preventScroll:true})
  if(cursor!=null)el?.setSelectionRange(cursor,cursor)
 }
}
function activate(key){
 changeGroup(key)
 if(invite){invite='';history.replaceState(null,'','office.html')}
}
function refreshCards(){
 $('#grid').innerHTML=cards(state,date(),filter,favorites)
 $$('.cat').forEach(el=>el.setAttribute('aria-pressed',el.dataset.a==='cat:'+filter.cat))
 $('[data-a=filters]').setAttribute('aria-pressed',!!(filter.order||filter.only))
 $('#query').value=filter.q
}
function favList(){
 const list=state.menu.filter(p=>favorites.includes(p.id))
 show(t('Избранное','Таңдаулылар'),list.length?'<div class="grid">'+list.map((p,n)=>tile(p,date(),state,favorites,n)).join('')+'</div>':empty('heart',t('Пока ничего нет','Әзірге бос'),t('Нажмите сердечко у блюда, чтобы сохранить его.','Сақтау үшін жүрекшені басыңыз.'),menuLink()),'likedGrid')
}
async function editCart(key,delta){
 if(key==='pick'){picked.qty+=delta;pricePick();return}
 const g=current(),items=cart()
 const i=g?items.findIndex(l=>l.uid===key):Number(key)
 const l=items[i]
 if(!l)throw Error('changed')
 const qty=delta?l.qty+delta:0
 if(g)await command({type:'qty',key:g.key,uid:l.uid,was:l.qty,qty})
 else{
  if(qty)l.qty=qty
  else items.splice(i,1)
  if(delta>0)D.bill(state,items,date(),mode)
  savePersonal(items)
 }
 render()
}
async function action(a,k,v){
 const g=current()
 switch(a){
  case 'tryOffice':return tryOffice()
  case 'place':return show(t('Как нас найти','Бізді қалай табуға болады'),address())
  case 'nav':return show('Компот','<nav class="stack">'+navItems().map(([,url,l])=>'<a class="row" href="'+url+'">'+l+icon('right')+'</a>').join('')+'<a href="lunch.html" class="red">'+t('Собрать обед','Түскі ас жинау')+'</a>'+address()+'</nav>')
  case 'favorites':return favList()
  case 'fav':{
   favorites=favorites.includes(+k)?favorites.filter(i=>i!==+k):[+k,...favorites];put('favorites',favorites)
   if(shop)refreshCards()
   if(modal.open)favList()
   frame();return
  }
  case 'date':return datePicker()
  case 'day':chosen=k;put('day',k);choices=[];modal.close();request=uuid();break
  case 'combo':location.href='lunch.html';return
  case 'choice':
   choices[+k]=+v
   $$('[data-a^="choice:'+k+':"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==='choice:'+k+':'+v))
   $('#lunchSum').innerHTML=lunchSum();return
  case 'bundle':return add({ids:choices,qty:1})
  case 'pick':return pick(+k)
  case 'add':return add({ids:[+k],qty:1})
  case 'cat':filter.cat=+k;refreshCards();return
  case 'filters':return show(t('Фильтры','Сүзгілер'),'<form class="stack" id="filters">'+select('order',t('Сортировка','Сұрыптау'),[[0,t('Рекомендуем','Ұсыныстар')],[1,t('Сначала дешевле','Алдымен арзан')],[2,t('Сначала дороже','Алдымен қымбат')]],filter.order)+check('only',t('Только в наличии','Тек қолда бар'),filter.only)+'<button class="red">'+t('Показать блюда','Тағамдарды көрсету')+'</button>'+btn('reset',t('Сбросить','Тазарту'),'light')+'</form>')
  case 'reset':Object.assign(filter,{cat:0,q:'',order:0,only:false});modal.close();refreshCards();return
  case 'mode':mode=+k;put('mode',mode);break
  case 'qty':case 'remove':return editCart(k,a==='qty'?+v:0)
  case 'move':{
   const day=D.dates()[1],items=[...get('items.'+day,[]),...personal()]
   D.bill(state,items,day,mode)
   put('items.'+day,items);savePersonal([]);chosen=day;put('day',day);break
  }
  case 'again':{
   const items=[...personal(),...state.orders.find(o=>o.number===+k).lines.map(clean)]
   D.bill(state,items,date(),mode);savePersonal(items);location.href='cart.html';return
  }
  case 'pause':changeGroup('');if(demo)sessionStorage.removeItem(prefix+'person');location.href='./#menu';return
  case 'resume':activate(k);break
  case 'invite':return invitation()
  case 'copy':{
   const url=$('[name=url]');url.select()
   try{await navigator.clipboard.writeText(url.value);$('[data-a=copy]').textContent=t('Скопировано','Көшірілді')}
   catch{report(Error(t('Скопируйте выделенную ссылку','Белгіленген сілтемені көшіріңіз')))}
   return
  }
  case 'leave':return show(g.host?t('Удалить общую корзину?','Ортақ себетті өшіру керек пе?'):t('Удалить свой выбор и выйти?','Таңдауды жойып, шығу керек пе?'),'<div class="tools">'+btn('confirmLeave',t('Да','Иә'),'red')+btn('close',t('Назад','Артқа'),'light')+'</div>')
  case 'confirmLeave':await command({type:'leave',key:g.key});changeGroup('');modal.close();break
  case 'person':if(demo)return show(t('Ещё участник','Қатысушы қосу'),'<form id="person" class="stack">'+field('name',t('Имя коллеги','Әріптестің аты'),'','required maxlength="32"')+'<button class="red">'+t('Добавить','Қосу')+'</button></form>');return
  case 'as':if(demo){
   me=D.group(get('state'),g.key).users.find(u=>u.uid===k).id
   sessionStorage.setItem(prefix+'person',me);return refresh(true)
  }return
 }
 render()
}
async function submitForm(f,v){
 const g=current()
 if(f.id==='pick')return add({...picked,note:v.note})
 if(f.id==='filters'){filter.order=+v.order;filter.only=!!v.only;modal.close();refreshCards();return}
 if(f.id==='checkout'){
  const items=cart(),d=date()
  const b=D.bill(state,items,d,mode,state.balance,!!v.spend)
  await command({...v,mode,date:d,type:'order',key:g?.key||'',version:g?.version,items:g?[]:items,request,when:Number(v.when),total:b.total,rev:state.rev})
  if(g)changeGroup('')
  else savePersonal([])
  location.replace('orders.html');return
 }
 if(f.id==='group'){
  await command({type:'group',...v});activate(state.groups[0].key)
 }else if(f.id==='join'||demo&&f.id==='person'){
  const actor=f.id==='person'?uuid():me,key=f.id==='person'?g.key:invite
  await command({type:'join',key,name:v.name},actor)
  if(demo){me=actor;sessionStorage.setItem(prefix+'person',me)}
  activate(key);modal.close()
 }
 render()
}
document.addEventListener('input',e=>{if(e.target.id==='query'){filter.q=e.target.value;refreshCards()}})
document.addEventListener('change',e=>{if(e.target.name==='spend')render()})
modal.addEventListener('click',e=>{if(e.target.closest('a[href^="./"]'))modal.close()})

// Demo-only shortcut. Build the same state as three individual guest actions, in one write.
async function tryOffice(){
 if(!demo||current())return
 const populate=()=>{
  const raw=get('state',D.init())
  const day=D.slots(chosen,0).length?chosen:D.dates()[1]
  const key=uuid()
  D.apply(raw,{type:'group',title:t('Обед на троих','Үш адамға түскі ас'),name:'Алия',date:day},{role,id:me},key)
  const menu=D.listing(raw,day)
  const used={}
  const next=(cat,id)=>menu.find(p=>p.id===id&&(used[id]||0)<D.remaining(raw,p,day))||menu.find(p=>p.cat===cat&&(used[p.id]||0)<D.remaining(raw,p,day))
  for(const [user,name,sets] of [[me,'Алия',[[2,0,6,9]]],[uuid(),'Данияр',[[1],[9]]],[uuid(),'Аружан',[[12],[11]]]]){
   if(user!==me)D.apply(raw,{type:'join',name,key},{role,id:user},uuid())
   for(const wanted of sets){
    const ids=wanted.map(i=>next(D.menu[i].cat,i)?.id)
    if(ids.includes(undefined))throw Error('stock')
    ids.forEach(id=>used[id]=(used[id]||0)+1)
    D.apply(raw,{type:'put',rev:raw.rev,item:{ids,qty:1},key},{role,id:user},uuid())
   }
  }
  put('state',raw);activate(key);state=D.view(raw,{role,id:me});render()
 }
 if(navigator.locks)await navigator.locks.request(prefix+'state',populate)
 else populate()
}
function demoOffice(){
 if(!demo)return ''
 return `<section class="officeDemo"><div class="lunchPics">${[1,0,12].map(i=>pic('s'+i)).join('')}</div><div><h3>${t('Один обед на весь офис','Бүкіл кеңсеге бір тапсырыс')}</h3><p>${t('Посмотрите готовую корзину коллег с суммой для каждого.','Әріптестердің дайын себетін және әрқайсысының сомасын көріңіз.')}</p>
 ${btn('tryOffice',t('Пример на троих','Үшеуге арналған үлгі')+icon('right',19),'cream')}</div></section>`
}
function shares(o){
 if(!o.group||o.stage===5)return ''
 const costs=new Map()
 for(const l of o.lines)costs.set(l.person,(costs.get(l.person)||0)+l.cost)
 let counted=0,paid=0
 const rows=[...costs].map(([name,cost])=>{
  counted+=cost
  const next=Math.round(o.total*counted/o.subtotal),value=next-paid
  paid=next
  return priceRow(esc(name),value)
 })
 return `<details class="shares"><summary>${t('Сколько с каждого','Әрқайсысының үлесі')}</summary><div class="stack">${rows.join('')}
 <small>${t('Доставка и бонусы распределены пропорционально стоимости блюд.','Жеткізу ақысы мен бонус тағамдардың құнына сай бөлінді.')}</small></div></details>`
}
function checkFloat(){
 const el=$('.lunchFloat')
 if(el)el.classList.toggle('hide',$('#lunchSum').getBoundingClientRect().top<innerHeight-118)
}
if(page==='lunch'){
 window.addEventListener('scroll',checkFloat,{passive:true})
 window.addEventListener('resize',checkFloat)
 new MutationObserver(checkFloat).observe(main,{childList:true,subtree:true})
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
let localDay=D.day()
setInterval(()=>{
 const rollover=localDay!==D.day();localDay=D.day()
 if(!document.hidden&&!locked&&(!demo||rollover))refresh(rollover)
},staff||['orders','office','cart'].includes(page)?3200:12000)
refresh(true)
