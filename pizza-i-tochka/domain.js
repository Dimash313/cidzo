const Pizza=(()=>{
const names=['Маргарита','Пепперони','Жульен','Сицилия','Четыре сезона','Двойной пепперони','Мексиканская острая','Болоньезе','Техасская среднеострая','Чесночный','Сырный','Фирменный','Барбекю']
const descr=['Моцарелла, томаты, базилик и томатный соус','Пепперони, моцарелла и томатный соус','Курица, шампиньоны, сыр и сливочный соус','Курица, маслины, томаты, перец и красный лук','Пепперони, курица, грибы, томаты и маслины','Двойная порция пепперони, моцарелла и томатный соус','Говядина, халапеньо, кукуруза, чили и моцарелла','Мясное рагу из говядины, томаты и сыр','Говядина, халапеньо, лук, чеддер и соус барбекю','Чесночный соус','Сырный соус','Фирменный соус','Соус барбекю']
const costs=[2900,3500,3500,3500,3500,3900,3900,3900,3900,150,150,150,150]
const mat=['Основа 42 см','Сыр','Томатный соус','Пепперони','Томаты','Шампиньоны','Курица','Сливочный соус','Маслины','Перец','Лук','Говядина','Халапеньо','Кукуруза','Барбекю для пиццы','Базилик','Чили','Коробка 42 см',...names.slice(9).map(n=>n+' · порции')]
const unit=i=>i==0||i>=17?'шт':'г'
const base={0:1,1:210,2:100,17:1}
const recipes=[{4:130,15:6},{3:130},{2:0,5:140,6:130,7:100},{6:90,8:40,4:60,9:50,10:25},{3:50,6:60,5:60,4:60,8:35},{3:260},{11:130,12:40,13:60,16:6},{11:210,4:90},{11:140,12:25,10:45,14:50,1:230}]
const stages={wait:'Ждём оплату',check:'Проверка чека',queue:'На кухне',oven:'В печи',ready:'Готово',road:'У курьера',done:'Завершён',cancel:'Отменён'}
function fresh(){
 return {rev:0,seq:100,orders:[],log:[],settings:{mode:'both',delivery:0,open:true},stock:mat.map((n,i)=>i===0?45:i>=17?50:[15,16].includes(i)?200:i===1?12000:3000),
 items:names.map((name,i)=>({id:i,name,desc:descr[i],price:costs[i],show:true,recipe:i<9?{...base,...recipes[i]}:{[18+i-9]:1}}))}
}
const insist=(ok,msg='Проверьте данные')=>{if(!ok)throw Error(msg)}
function integer(n,min=0,max=1000000){insist(Number.isSafeInteger(n)&&n>=min&&n<=max);return n}
function str(s,len=120,min=0){insist(typeof s==='string'&&s.trim().length>=min&&s.length<=len);return s.trim()}
const opt=(v,options)=>{insist(options.includes(v));return v}
function need(lines){
 const amounts=mat.map(()=>0)
 for(const item of lines)for(const [id,amount] of Object.entries(item.recipe))amounts[id]+=amount*item.qty
 return amounts
}
function available(s){
 const v=s.stock.slice()
 for(const o of s.orders)if(['wait','check'].includes(o.stage))o.need.forEach((n,i)=>v[i]-=n)
 return v
}
function capacity(item,v){
 if(!item.show)return 0
 return Math.min(99,...Object.entries(item.recipe).filter(([,val])=>val>0).map(([id,n])=>Math.floor(v[id]/n)))
}
function quote(s,cart,mode){
 opt(mode,['pickup','delivery'])
 insist(s.settings.open,'Приём заказов приостановлен')
 insist(cart&&typeof cart==='object'&&Object.keys(cart).length,'Корзина пуста')
 const lines=Object.entries(cart).map(([id,q])=>{
  insist(String(Number(id))===id)
  const it=s.items[integer(+id,0,12)]
  insist(it.show,it.name+' сейчас недоступно')
  return {...it,qty:integer(q,1,99)}
 })
 const counts=need(lines),free=available(s)
 insist(counts.every((n,i)=>n<=free[i]),'Не хватает ингредиентов. Уменьшите количество или обновите корзину.')
 const fee=mode==='delivery'?s.settings.delivery:0
 return {lines:lines.map(({id,name,price,qty})=>({id,name,price,qty})),need:counts,fee,total:lines.reduce((a,l)=>a+l.price*l.qty,fee)}
}
function move(s,diff,reason,stamp){
 diff.forEach((x,i)=>s.stock[i]+=x)
 s.log.unshift({reason,stamp,diff})
}
function update(s,p,{now=Date.now(),live=false}={}){
 if(p.type==='new'){
  insist(s.settings.mode!=='wa','Доступен заказ в WhatsApp')
  const bill=quote(s,p.cart,p.mode)
  insist(p.total===bill.total,'Цена изменилась. Проверьте итог заново.')
  let who=str(p.who,52,1),phone=str(p.phone,25,10),address=p.mode==='delivery'?str(p.address,180,5):''
  insist(/^[78]7\d{9}$/.test(phone.replace(/\D/g,'')),'Укажите телефон Казахстана с +7')
  const o={...bill,id:++s.seq,stamp:now,history:[['wait',now]],who,phone,address,mode:p.mode,when:str(p.when,60,1),note:str(p.note,240),pay:opt(p.pay,['card','manual']),stage:'wait',paid:false,proof:'',code:''}
  s.orders.unshift(o);return o.id
 }
 if(p.type==='settings'){
  s.settings={mode:opt(p.mode,['wa','both','system']),delivery:integer(p.delivery,0,30000),open:!!p.open};return
 }
 if(p.type==='edit'){
  const item=s.items[integer(p.id,0,12)]
  const recipe={}
  for(const [key,v] of Object.entries(p.recipe||item.recipe)){
   integer(+key,0,mat.length-1);insist(String(+key)===key)
   if(v)recipe[key]=integer(v,1,50000)
  }
  insist(Object.keys(recipe).length,'Укажите расход хотя бы одного ингредиента')
  Object.assign(item,{price:integer(p.price,1,500000),name:str(p.name,60,1),desc:str(p.desc,220),show:!!p.show,recipe});return
 }
 if(p.type==='stock'){
  const i=integer(p.id,0,mat.length-1),v=integer(p.delta,-100000,100000)
  insist(v&&available(s)[i]+v>=0,'Нельзя списать больше свободного остатка')
  move(s,mat.map((_,x)=>x===i?v:0),str(p.reason,80,1),now);return
 }
 const o=s.orders.find(v=>v.id===p.id)
 insist(o,'Заказ не найден')
 const was=o.stage
 function set(next){o.stage=next;o.history.push([next,now])}
 if(p.type==='bank'&&!o.paid&&o.pay==='card'&&was==='wait'){
  insist(!live||p.verified===true,'Платёж пока не подтверждён')
  o.proof=str(p.code,100,2);o.paid=true;o.paidAt=now;set('check')
 }else if(p.type==='proof'&&o.pay==='manual'&&was==='wait'){
  o.proof=str(p.code,100,2);set('check')
 }else if(p.type==='reject'&&was==='check'&&!o.paid){
  o.proof='';set('wait')
 }else if(p.type==='cancel'&&['wait','check'].includes(was)&&!o.paid&&!o.invoice){
  set('cancel')
 }else if(p.type==='accept'&&was==='check'){
  insist(o.proof&&(o.pay==='manual'||o.paid),'Платёж ещё не подтверждён')
  o.paid=true;o.paidAt=o.paidAt||now
  move(s,o.need.map(n=>-n),'Заказ №'+o.id,now);set('queue')
 }else if(p.type==='advance'&&was===p.from&&o.paid){
  const next={queue:'oven',oven:'ready',ready:o.mode==='pickup'?'done':'road',road:'done'}[was]
  insist(next,'Этап уже завершён');set(next)
 }else throw Error('Этот шаг недоступен. Проверьте статус заказа.')
 return o.id
}
function apply(input,p,opts){
 const s=structuredClone(input)
 const id=update(s,p,opts);s.rev++
 return {state:s,id}
}
return {fresh,apply,mat,unit,stages,capacity,available,quote,insist}
})()
if(typeof module!=='undefined')module.exports=Pizza
