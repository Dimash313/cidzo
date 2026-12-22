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
const admin=role==='admin',cook=role==='kitchen'
const labels=()=>({admin:t('Управление','Басқару'),cashier:t('Касса','Касса'),kitchen:t('Кухня','Асүй')})
const tabs=()=>({orders:t('Заказы','Тапсырыстар'),stock:t('Меню и остатки','Мәзір мен қалдық'),pos:t('Касса','Касса'),stats:t('Аналитика','Талдау'),settings:t('Настройки','Баптаулар')})
const when=o=>dayName(o.date)+' · '+(o.when?hh(o.when):t('Сразу','Бірден'))
const clock=n=>dayName(D.day(n))+' · '+hh(n)
let editRev,stockDay=D.day(),tab='',filterStage=0,period='all',audioCtx,sound=false,lastSeen
const register=createRegister({
 tr:t,number:o=>o.number,stampTime:clock,day:D.day,mode:modeLabel,
 valid:o=>o.stage!==5,product:p=>loc(p.name),source:o=>o.lines,image:p=>'s'+p.img,available:p=>D.remaining(state,p,D.day()),
 select,tableLabel:n=>t('Стол ','Үстел ')+n,categories:()=>D.cats.map(loc),limit:30,maxLines:80,maxTable:50,
 primary:'red',light:'light',dark:'dark',lines,summary,
 calculate:x=>D.line(state,x,D.day()),noteOf:x=>x.note,lineInfo:x=>x.note,
 optionForm:()=>'',optionsOf:(p,f)=>({note:f.get('posRemark')}),afterSend(){filterStage=0}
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
 const items=new Map()
 for(const o of pending)for(const l of o.lines)for(const part of l.parts){
  const name=loc(part.name)
  items.set(name,(items.get(name)||0)+l.qty)
 }
 return `<details class="panel prep"><summary>${t('Сколько готовить','Қанша дайындау керек')} · ${[...items.values()].reduce((a,b)=>a+b,0)}</summary>
 <div>${[...items].sort((a,b)=>b[1]-a[1]).map(([name,n])=>'<div class="row"><span>'+esc(name)+'</span><b>× '+n+'</b></div>').join('')}</div></details>`
}
function ticket(o){
 const s=o.stage,n=o.number
 const next=[t('Начать готовить','Дайындауды бастау'),t('Готово к выдаче','Беруге дайын'),o.mode===1?t('Передать курьеру','Курьерге беру'):t('Выдать','Беру'),t('Доставлено','Жеткізілді')][s]
 const canAdvance=s<4&&(admin||cook||s>=2)
 return `<article class="panel stack ticket stage${s}" id="order${n}">
 <div class="row"><h3>№${n}</h3>${stamp(o)}</div>
 <div class="timing">${icon('clock',18)} ${when(o)} · ${modeLabel(o)}</div>
 ${!cook?'<div><b>'+esc(o.name)+'</b>'+(o.phone?' · <a href="tel:+'+esc(o.phone)+'">+'+esc(o.phone)+'</a>':'')+(o.address?'<p>'+esc(o.address)+'</p>':'')+(o.group?'<small>'+esc(o.group)+'</small>':'')+'</div>':''}
 ${lines(o)}
 ${cook?'':summary(o)+register.paymentTag(o)}
 ${s<4&&o.lines.some(l=>l.person)?btn('pack:'+n,icon('box',17)+t('Упаковать по именам','Аты бойынша қаптау'),'light'):''}
 ${canAdvance?btn('advance:'+n+':'+s,next+icon('right',18),s===0?'red':'dark'):''}
 ${!cook&&s<4&&!o.payment?btn('cancel:'+n+':'+s,t('Отменить','Тоқтату'),'text'):''}
 </article>`
}
function board(){
 const pool=state.orders.filter(o=>period==='all'||o.date===period)
 const labels=[t('В работе','Белсенді'),...D.stages.slice(0,cook?2:4).map(loc),...(cook?[]:[t('Архив','Мұрағат')])]
 const matches=(o,i)=>i===0?o.stage<4:i===5?o.stage>=4:o.stage===i-1
 const list=pool.filter(o=>matches(o,filterStage))
 if(cook)list.sort((a,b)=>(a.when||a.at)-(b.when||b.at))
 return `<div class="stack">
 <div class="row flex"><div class="subtabs">${labels.map((l,i)=>btn('filter:'+i,l+' · '+pool.filter(o=>matches(o,i)).length,'smallBtn','',pressed(filterStage===i))).join('')}</div>
 ${select('period',t('День получения','Алатын күн'),[['all',t('Все даты','Барлық күндер')],...D.dates().map(d=>[d,labelDay(d)])],period)}</div>
 ${prepare(pool)}
 <div class="tickets">${list.map(ticket).join('')||empty('order',t('Здесь пока нет заказов','Мұнда тапсырыс жоқ'),t('Заказы обновляются автоматически','Тапсырыстар автоматты түрде жаңартылады'))}</div></div>`
}
function products(){
 const list=state.menu
 return `<div class="row flex shelf">${select('stockDay',t('Меню на дату','Күн мәзірі'),D.dates().map(d=>[d,labelDay(d)]),stockDay)}
 ${btn('edit:'+list.length,icon('plus',18)+t('Новое блюдо','Жаңа тағам'),'dark')}</div>
 <div class="inventory">${list.map(p=>{
  const n=D.remaining(state,p,stockDay)
  const visible=p.active&&D.limit(state,p,stockDay)>0
  return `<div class="panel stockItem"><img width="84" height="84" src="assets/s${p.img}.webp" alt=""><div><strong>${esc(loc(p.name))}</strong><small>${money(p.price)} · ${weight(p)}</small>
  <b class="${n?'green':'text'}">${!p.active?t('Скрыто','Жасырын'):!visible?t('Вне меню','Мәзірден тыс'):t('Осталось ','Қалды ')+n}</b></div>
  <div class="tools">${btn('edit:'+p.id,icon('edit',16)+t('Изменить','Өзгерту'),'smallBtn')}
  ${btn('stock:'+p.id,t('Порции','Үлес'),'smallBtn','',p.active?'':'disabled')}
  ${n?btn('stop:'+p.id,t('Стоп','Тоқтату'),'smallBtn text'):''}</div></div>`
 }).join('')}</div>`
}
const num=(key,title,value,min,max)=>field(key,title,value,'type="number" inputmode="numeric" min="'+min+'" max="'+max+'" required')
const submit=()=>'<button class="red">'+t('Сохранить','Сақтау')+'</button>'
function edit(id){
 editRev=state.rev
 const p=state.menu[id]||{id,img:0,name:['',''],desc:['',''],cat:1,weight:200,price:1000,limit:20,days:'1111111',active:true}
 const days=kk?['Дс','Сс','Ср','Бс','Жм','Сб','Жс']:['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
 show(t('Карточка блюда','Тағам картасы'),`<form class="stack" id="edit" data-id="${id}"><div class="fields">
 ${field('ru','Название',p.name[0],'required maxlength="60"')+field('kk','Атауы',p.name[1],'required maxlength="60"')}
 ${field('desc','Состав',p.desc[0],'required maxlength="250"')+field('kz','Құрамы',p.desc[1],'required maxlength="250"')}
 ${select('cat',t('Раздел','Санат'),D.cats.slice(1).map((l,i)=>[i+1,loc(l)]),p.cat)}
 ${num('weight',t('Вес, г или мл','Салмағы, г немесе мл'),p.weight,1,9999)+num('price',t('Цена, ₸','Бағасы, ₸'),p.price,50,500000)+num('limit',t('Порций в день','Күндік үлес'),p.limit,1,999)}
 </div>
 <div class="thumbs">${D.menu.map(m=>'<label><input type="radio" name="img" value="'+m.img+'" '+(m.img===p.img?'checked':'')+'><img src="assets/s'+m.img+'.webp" alt="'+esc(loc(m.name))+'"></label>').join('')}</div>
 <div class="tools">${days.map((day,i)=>check('d'+i,day,p.days[i]==='1')).join('')}</div>
 ${check('active',t('Показывать блюдо','Тағамды көрсету'),p.active)}${submit()}</form>`,'editor')
}
function settings(){
 const s=state.settings
 return `<div class="columns equal"><form class="panel stack" id="settings" data-rev="${state.rev}">
 <h3>${tabs().settings}</h3>${check('enabled',t('Принимать заказы на сайте','Сайтта тапсырыс қабылдау'),s.enabled)}
 ${num('fee',t('Доставка, ₸','Жеткізу, ₸'),s.fee,0,50000)+num('free',t('Бесплатно от, ₸','Тегін жеткізу, ₸'),s.free,0,500000)+num('discount',t('Скидка на обед, %','Түскі ас жеңілдігі, %'),s.discount,0,50)+num('cash',t('Возврат бонусами, %','Бонус қайтарымы, %'),s.cash,0,30)}${submit()}</form>
 <aside class="panel stack"><h3>${t('Меню для гостей','Қонақтарға арналған мәзір')}</h3><p>${t('Распечатайте QR и поставьте у кассы. Гости смогут заранее выбрать блюда.','QR кодты басып шығарып, кассаға қойыңыз. Қонақтар тағамдарды алдын ала таңдай алады.')}</p>${btn('qr',icon('qr')+t('Получить QR','QR алу'),'dark')}${noteDemo()}</aside></div>`
}
function stats(){
 const paid=register.paid(true),n=paid.length,left=state.orders.filter(o=>o.stage!==5&&!o.payment)
 const total=register.sum(paid)
 const list=Object.entries(D.quantities(paid.flatMap(o=>o.lines))).sort((a,b)=>b[1]-a[1])
 return `<div class="posStats">${[[t('Оплачено','Төленді'),money(total)],[t('Средний чек','Орташа чек'),money(n?Math.round(total/n):0)],[t('Ждут оплаты','Төлем күтілуде'),money(register.sum(left))],[t('Выдано бонусов','Берілген бонус'),paid.reduce((v,o)=>v+(o.rewarded?o.earn:0),0)]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+v+'</strong></div>').join('')}</div>
 <div class="columns equal"><div class="panel stack"><h3>${t('Популярные блюда','Танымал тағамдар')}</h3>
 <small>${t('За всё время, включая блюда в наборах','Барлық уақыт, жиынтықтағы тағамдармен бірге')}</small>
 ${list.slice(0,12).map(([id,v])=>'<div class="stack rank"><div class="row"><b>'+esc(loc(state.menu[id].name))+'</b><b>× '+v+'</b></div><progress max="'+list[0][1]+'" value="'+v+'"></progress></div>').join('')}</div>
 <div class="panel stack"><h3>${t('Оплаты за 7 дней','7 күндегі төлемдер')}</h3>
 ${D.dates(Date.now()-6*864e5).reverse().map(d=>priceRow(labelDay(d),register.sum(paid.filter(o=>D.day(o.payment.at)===d)))).join('')}
 ${btn('csv',t('Скачать отчёт CSV','CSV есебін жүктеу'),'dark')}</div></div>`
}
function exportPayments(){
 const rows=register.paid(true).map(o=>[o.number,D.day(o.payment.at),hh(o.payment.at),o.mode,o.payment.method,o.subtotal,o.fee,o.used,o.total])
 const csv=['Number,Day,Time,Mode,Method,Subtotal,Fee,Bonus,Total',...rows.map(x=>x.join(','))].join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Kompot-'+D.day()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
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
 if(!D.dates().includes(stockDay))stockDay=D.day()
 const actions=(tab==='orders'?btn('sound',icon('bell',18)+t('Звук','Дыбыс')+(sound?' ✓':''),'light','',pressed(sound)):'')+(cook?'':btn('qr',icon('qr',21),'round','QR')+register.newButton())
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
 if(e.target.name==='stockDay'){stockDay=e.target.value;render()}
})
async function action(a,k,v){
 if(a.startsWith('pos'))return register.action(a,k,v)
 if(a==='pack')return pack(+k)
 if(a==='print')return window.print()
 if(a==='csv')return exportPayments()
 if(a==='edit')return edit(+k)
 if(a==='qr'){
  const url=new URL('./',location.href).href
  show(t('Меню по QR','QR мәзірі'),`<div class="stack"><img id="qr" width="180" height="180" alt="QR"><a class="red" id="download">${t('Скачать QR','QR жүктеу')} ↓</a>${menuLink()}${noteDemo()}</div>`)
  return shareQr(url,'Kompot-menu')
 }
 if(a==='stock'||a==='stop'){
  editRev=state.rev
  const p=state.menu[+k],n=D.remaining(state,p,stockDay)
  const label=t('Осталось порций','Қалған үлес')
  show(loc(p.name),`<form class="stack" id="stock" data-id="${p.id}" data-date="${stockDay}" data-was="${n}"><b>${labelDay(stockDay)}</b>
  ${num('left',label,a==='stop'?0:n,0,999)}
  <small>${t('Меняется остаток только на выбранную дату. Уже принятые заказы сохранятся.','Тек таңдалған күннің қалдығы өзгереді. Алынған тапсырыстар сақталады.')}</small>${submit()}</form>`)
  return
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
  const value={id,cat:+v.cat,name:[v.ru,v.kk],desc:[v.desc,v.kz],price:+v.price,weight:+v.weight,img:+v.img,limit:+v.limit,active:!!v.active,days:Array.from({length:7},(_,i)=>v['d'+i]?'1':'0').join('')}
  await command({type:'save',rev:editRev,value})
 }
 if(f.id==='stock')await command({type:'stock',rev:editRev,date:f.dataset.date,left:+v.left,was:+f.dataset.was,id})
 if(f.id==='settings'){
  try{await command({type:'settings',rev:+f.dataset.rev,fee:+v.fee,free:+v.free,discount:+v.discount,cash:+v.cash,enabled:!!v.enabled})}
  finally{delete f.dataset.changed}
 }
 modal.close();render();toast(t('Сохранено','Сақталды'))
}

function pack(number){
 const o=state.orders.find(o=>o.number===number)
 if(!o)return
 const people=[...new Set(o.lines.map(l=>l.person))]
 const packs=people.map(name=>`<section class="packing"><small>Компот · №${o.number} · ${when(o)}</small>
 <h3>${esc(name||modeLabel(o))}</h3>
 ${o.lines.filter(l=>l.person===name).map(l=>'<div><b>'+l.qty+' × '+esc(loc(l.name))+'</b>'+(l.parts.length>1?'<p>'+l.parts.map(i=>esc(loc(i.name))).join(' · ')+'</p>':'')+(l.note?'<p>'+esc(l.note)+'</p>':'')+'</div>').join('')}</section>`).join('')
 show(t('Упаковка заказа','Тапсырысты қаптау'),`<div class="stack">${btn('print',t('Печать этикеток','Жапсырманы басып шығару'),'dark')}${o.note?'<p class="notice">'+esc(o.note)+'</p>':''}${packs}</div>`,'printable')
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
