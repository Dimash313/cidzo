'use strict'
const D=(()=>{
 const cats=[['Всё меню','Барлық ас'],['Лагман','Лағман'],['Горячее','Ыстық ас'],['Шашлык','Кәуап'],['Супы','Сорпалар'],['Салаты','Салаттар'],['Выпечка','Нан өнімдері'],['Напитки','Сусындар']]
 const modes=[['В зале','Залда'],['Доставка','Жеткізу'],['Самовывоз','Алып кету']]
 const stages=[['Новый','Жаңа'],['Готовится','Дайындалуда'],['Готов','Дайын'],['В пути','Жолда'],['Выдан','Берілді'],['Отменён','Бас тартылды']]
 const labels=[['Хит','Танымал'],['Выбор шефа','Аспаз таңдауы'],['',''],['На углях','Шоқта']]
 const data=[
 [1,2290,'450 г','Уйгурский лагман','Ұйғыр лағманы','Тянутая лапша, говядина, сладкий перец, стручковая фасоль и зелень','Созба кеспе, сиыр еті, тәтті бұрыш, үрме бұршақ пен көк'],
 [2,2490,'400 г','Плов по-узбекски','Өзбек палауы','Рис, баранина, морковь, нут, зира и печёный чеснок','Күріш, қой еті, сәбіз, ноқат, зире және сарымсақ'],
 [2,1890,'5 шт.','Манты с говядиной','Сиыр еті қосылған мәнті','Сочное рубленое мясо с луком в тонком тесте, томатный соус','Жұқа қамырға оралған туралған ет пен пияз, қызанақ тұздығы'],
 [3,2790,'280 г','Шашлык из говядины','Сиыр етінен кәуап','Говядина на углях, маринованный лук, зелень и лаваш','Шоқта піскен сиыр еті, маринадталған пияз, көк пен лаваш'],
 [1,2390,'420 г','Гуйру цомян','Гүйру цомян','Обжаренная лапша с говядиной, фасолью и болгарским перцем','Сиыр еті, үрме бұршақ және тәтті бұрыш қосылған қуырылған кеспе'],
 [4,1990,'400 г','Шурпа','Шорпа','Наваристый бульон с бараниной, картофелем, морковью и зеленью','Қой еті, картоп, сәбіз және көк қосылған қою сорпа'],
 [1,2350,'430 г','Лагман дин-дин','Дин-дин лағманы','Кусочки теста, говядина и перец, обжаренные в воке','Қазанда қуырылған қамыр, сиыр еті және бұрыш'],
 [1,2090,'430 г','Лагман с курицей','Тауық лағманы','Куриное филе, домашняя лапша и овощи в пряном соусе','Тауықтың төс еті, үй кеспесі, көкөніс пен дәмді тұздық'],
 [4,1750,'350 г','Чучвара','Тұшпара','Маленькие домашние пельмени с говядиной в бульоне с укропом','Сиыр етінен жасалған үй тұшпарасы, аскөк пен сорпа'],
 [3,1990,'260 г','Шашлык из курицы','Тауық кәуабы','Нежное куриное бедро, красный лук и лаваш','Тауықтың сан еті, қызыл пияз және лаваш'],
 [6,1290,'3 шт.','Самса из тандыра','Тандыр самсасы','Слоёное тесто с начинкой из говядины и лука, кунжут','Қатпарлы қамыр, сиыр еті, пияз бен күнжіт'],
 [5,1190,'220 г','Ачичук','Ачичук','Спелые томаты, красный лук и свежий базилик','Піскен қызанақ, қызыл пияз және балғын райхан'],
 [5,1690,'250 г','Хрустящие баклажаны','Қытырлақ баялды','Баклажаны с томатами, кинзой, кунжутом и кисло-сладким соусом','Баялды, қызанақ, күнзе, күнжіт, қышқыл-тәтті тұздық'],
 [3,2390,'270 г','Люля-кебаб','Люля-кебаб','Рубленая баранина со специями, лаваш и салат из лука','Дәмдеуіштер қосылған қой еті, лаваш және пияз салаты'],
 [6,890,'200 г','Баурсаки','Бауырсақ','Румяные баурсаки из дрожжевого теста','Ашытқы қамырдан пісірілген бауырсақ'],
 [7,550,'300 мл','Домашний компот','Үй компоты','Вишня, яблоко, курага и чернослив','Шие, алма, өрік пен қара өрік'],
 [7,990,'700 мл','Чай в пиале','Кесемен шай','Чёрный листовой чай в чайнике на двоих','Екі кісіге арналған шәйнектегі қара шай'],
 [7,950,'400 мл','Лимонад с мятой','Жалбыз лимонады','Лимон, свежая мята, сироп и лёд','Лимон, жалбыз, шәрбат және мұз']
 ]
 const initial=data.map(([cat,price,weight,r,k,dr,dk],id)=>({id,img:id,cat,price,weight,name:[r,k],desc:[dr,dk],active:true}))
 const init=()=>({menu:structuredClone(initial),fee:600,free:6000,enabled:true,rev:0,seq:1000,rooms:[],orders:[]})
 const capacity=n=>n<9?4:6
 const valid=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h
 function ok(v,error='input'){if(!v)throw Error(error)}
 const str=(s,len,required=true)=>{ok(typeof s==='string'&&s.length<=len&&(!required||s.trim()));return s.trim()}
 const user=(r,id)=>r?.users.find(u=>u.id===id)
 const dish=(s,id)=>s.menu.find(p=>p.id===id)
 const sum=arr=>arr.reduce((a,b)=>a+b.cost,0)
 const sizePrice=p=>p.cat===7?250:p.cat===5||p.cat===6?350:650
 const extra=p=>p.cat===1||p.cat===3||p.cat===2?[['Ещё мясо','Қосымша ет'],600]:p.cat===4?[['Лепёшка','Таба нан'],250]:null
 function line(s,l){
  const p=dish(s,l.id)
  ok(p?.active,'stock');ok(valid(l.qty,1,20)&&valid(l.heat,0,p.cat<5?2:0))
  const opt=extra(p)
  ok(!l.add||opt)
  const price=p.price+(l.big?sizePrice(p):0)+(l.add?opt[1]:0)
  return {id:p.id,qty:l.qty,big:!!l.big,add:!!l.add,heat:l.heat,comment:str(l.comment||'',100,false),share:!!l.share,name:p.name,img:p.img,cat:p.cat,price,cost:price*l.qty}
 }
 function bill(s,items,mode){
  ok(Array.isArray(items)&&items.length>0&&items.length<=60&&valid(mode,0,2),'empty')
  const lines=items.map(x=>line(s,x)),subtotal=sum(lines)
  const fee=mode===1&&subtotal<s.free?s.fee:0
  return {lines,subtotal,fee,total:subtotal+fee}
 }
 function split(users,lines,equal=false){
  if(!users.length)return []
  const common=sum(lines.filter(l=>equal||l.share))
  return users.map((u,i)=>({...u,total:Math.floor(common/users.length)+(i<common%users.length?1:0)+(equal?0:sum(lines.filter(l=>!l.share&&l.by===u.id)))}))
 }
 const active=o=>o.stage<4
 const day=t=>new Date(t+18000000).toISOString().slice(0,10)
 function slots(mode,now=Date.now()){
  const first=now+(mode===1?45:20)*60000,arr=[]
  for(let t=Math.ceil(first/1800000)*1800000;t<=first+86400000;t+=1800000){
   const h=new Date(t+18000000).getUTCHours()
   if(h>=10&&h<23)arr.push(t)
  }
  return arr
 }
 function table(s,n){return s.rooms.find(r=>r.n===n)}
 function view(s,who){
  const {role,id}=who
  if(role==='admin'||role==='waiter')return s
  if(role==='kitchen')return {orders:s.orders.filter(o=>o.stage<2).map(({number,mode,n,lines,note,when,at,stage})=>({number,mode,n,lines,note,when,at,stage}))}
  const rooms=s.rooms.filter(r=>user(r,id))
  const orders=s.orders.filter(o=>o.members.includes(id)||rooms.some(r=>r.key===o.room)).map(({request,members,room,payment,...order})=>({...order,paid:!!payment,room:rooms.some(r=>r.key===room)?room:''}))
  return {menu:s.menu,fee:s.fee,free:s.free,enabled:s.enabled,rev:s.rev,rooms,orders}
 }
 function apply(s,a,who,fresh){
  const {role,id}=who,fl=role==='waiter'||role==='admin',guest=role==='guest',admin=role==='admin'
  const room=table(s,a.n)
  const validate=()=>ok(room&&room.key===a.key&&(fl||guest&&user(room,id)),'session')
  const rev=()=>ok(a.rev===s.rev,'refresh')
  const now=Date.now()
  switch(a.type){
   case 'open':
    ok((fl||who.demo)&&valid(a.n,1,16)&&!room,'occupied')
    s.rooms.push({n:a.n,key:fresh,items:[],users:[],calls:[],version:0});break
   case 'join':{
    ok(guest&&room&&a.key===room.key,'session')
    if(user(room,id))break
    ok(room.users.length<capacity(room.n),'full')
    const name=str(a.name,24)
    ok(!room.users.some(u=>u.name.toLowerCase()===name.toLowerCase()),'taken')
    room.users.push({id,name});room.version++;break
   }
   case 'call':
    validate();ok(guest&&['help','bill'].includes(a.kind));ok(!room.calls.some(c=>c.kind===a.kind),'called')
    room.calls.push({kind:a.kind,at:now});break
   case 'served':
    validate();ok(fl)
    room.calls=room.calls.filter(c=>c.at!==a.at);break
   case 'close':
    validate();ok(fl)
    ok(!room.items.length&&!s.orders.some(o=>o.room===room.key&&active(o)),'busy')
    ok(!s.orders.some(o=>o.room===room.key&&o.stage!==5&&!o.payment),'unpaid')
    s.rooms=s.rooms.filter(r=>r!==room);break
   case 'put':
    validate();rev();ok(guest&&room.items.length<60)
    room.items.push({...line(s,a.item),by:id,uid:fresh});room.version++;break
   case 'qty':{
    validate()
    const item=room.items.find(l=>l.uid===a.uid)
    ok(item&&(fl||item.by===id)&&valid(a.qty,0,20)&&a.old===item.qty,'changed')
    if(a.qty===0)room.items=room.items.filter(l=>l!==item)
    else{item.qty=a.qty;item.cost=item.price*a.qty}
    room.version++;break
   }
   case 'counter':{
    ok(fl,'access')
    ok(typeof a.request==='string'&&/^[a-f0-9-]{36}$/.test(a.request))
    if(s.orders.some(o=>o.counter&&o.request===a.request))break
    rev()
    ok(valid(a.n,0,16))
    const mode=a.n?0:2,b=bill(s,a.items,mode)
    ok(b.total===a.total,'refresh')
    // A free table is opened only after a valid ticket is submitted.
    // Existing visits must match the one selected by the waiter.
    ok((room?.key||'')===a.key,'visit')
    const diner=a.diner?user(room,a.diner):null
    ok(!a.diner||diner,'visit')
    const note=str(a.note||'',200,false)
    const name=diner?.name||str(a.name||'',40,false)||'№'+(s.seq+1)
    const current=room||(a.n?{n:a.n,key:fresh,items:[],users:[],calls:[],version:0}:null)
    const users=current?.users.map(u=>({...u}))||[]
    for(const line of b.lines){
     line.owner=name;line.by=diner?.id||'';line.share=!!current&&!diner
    }
    if(!room&&current)s.rooms.push(current)
    s.orders.unshift({...b,request:a.request,counter:true,mode,n:a.n,room:current?.key||'',
     members:users.map(u=>u.id),users,phone:'',name,address:'',when:0,note,number:++s.seq,at:now,stage:0})
    break
   }
   case 'pay':{
    ok(fl,'access')
    ok(Array.isArray(a.ids)&&a.ids.length&&new Set(a.ids).size===a.ids.length)
    const group=a.ids.map(num=>s.orders.find(o=>o.number===num))
    ok(group.every(o=>o&&o.stage!==5&&!o.payment),'settled')
    if(a.key){
     validate()
     const due=s.orders.filter(o=>o.room===room.key&&o.stage!==5&&!o.payment)
     ok(group.length===due.length&&group.every(o=>due.includes(o)),'changed')
    }else ok(group.length===1)
    const total=group.reduce((v,o)=>v+o.total,0)
    ok(total===a.total,'changed')
    ok(['cash','kaspi','card'].includes(a.method))
    const received=a.method==='cash'?a.received:total
    ok(valid(received,total,Number.MAX_SAFE_INTEGER),'short')
    const payment={ref:fresh,method:a.method,at:now,total,received,change:received-total,role}
    for(const o of group)o.payment=payment
    break
   }
   case 'order':{
    ok(guest&&valid(a.mode,0,2)&&typeof a.request==='string'&&/^[a-f0-9-]{36}$/.test(a.request))
    if(s.orders.some(o=>o.members.includes(id)&&o.request===a.request))break
    ok(s.enabled,'paused');rev()
    const here=a.mode===0
    if(here){validate();ok(room.version===a.version,'changed')}
    const b=bill(s,here?room.items:a.items,a.mode)
    ok(b.total===a.total,'refresh')
    const when=here?0:a.when||0
    ok(!when||slots(a.mode,now-30000).includes(when),'slot')
    const phone=here?'':str(a.phone,25).replace(/\D/g,'')
    if(!here)ok(/^[78]7\d{9}$/.test(phone),'phone')
    const address=a.mode===1?str(a.address,160):''
    if(a.mode===1)ok(address.length>=5,'address')
    const name=here?user(room,id).name:str(a.name,40)
    const users=here?room.users.map(u=>({...u})):[{id,name}]
    b.lines.forEach((l,i)=>{l.by=here?room.items[i].by:id;l.owner=users.find(u=>u.id===l.by).name;if(!here)l.share=false})
    const o={...b,request:a.request,mode:a.mode,n:here?a.n:0,room:here?room.key:'',members:users.map(u=>u.id),users,phone,name,address,when,note:str(a.note||'',200,false),number:++s.seq,at:now,stage:0}
    s.orders.unshift(o)
    if(here){room.items=[];room.version++}
    break
   }
   case 'cancel':case 'advance':{
    const o=s.orders.find(o=>o.number===a.number)
    ok(o&&active(o)&&o.stage===a.stage,'changed')
    if(a.type==='cancel'){ok(!o.payment,'settled');ok(admin||guest&&!o.counter&&o.mode!==0&&o.stage===0&&o.members.includes(id),'access');o.stage=5}
    else{
     ok(admin||(role==='kitchen'&&o.stage<2)||(role==='waiter'&&o.stage>=2),'access')
     o.stage=o.stage===2&&o.mode!==1?4:o.stage+1
    }
    o.updated=now;break
   }
   case 'save':{
    ok(admin,'access');rev()
    const p=a.value
    ok(valid(p.id,0,s.menu.length)&&p.id<120&&valid(p.cat,1,7)&&valid(p.img,0,17)&&valid(p.price,50,999999))
    s.menu[p.id]={id:p.id,cat:p.cat,img:p.img,price:p.price,name:[str(p.name[0],60),str(p.name[1],60)],desc:[str(p.desc[0],230),str(p.desc[1],230)],weight:str(p.weight,18),active:!!p.active}
    s.rev++;break
   }
   case 'settings':
    ok(admin,'access');rev();ok(valid(a.free,0,500000)&&valid(a.fee,0,30000))
    s.fee=a.fee;s.free=a.free;s.enabled=!!a.enabled;s.rev++;break
   default:throw Error('access')
  }
 }
 return {cats,modes,stages,labels,init,initial,capacity,line,bill,sum,split,extra,sizePrice,user,dish,table,day,slots,active,apply,view,ok}
})()
if(typeof module!=='undefined')module.exports=D
