'use strict'
const {esc,icon,btn,image,logo}=UI, {money}=J
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const page=document.body.dataset.page, staff=['admin','kitchen'].includes(page),role=staff?page:'guest'
const demo=$('meta[name="app-mode"]').content==='demo', prefix='jango.3.'+(demo?'demo.':'live.')
const main=$('main'), modal=$('#modal')
const storeValue=(k,value)=>localStorage.setItem(prefix+k,JSON.stringify(value))
function readValue(k,fallback){
 try{return JSON.parse(localStorage.getItem(prefix+k))??fallback}catch{return fallback}
}
let state=J.init(),locked=!demo&&staff,working=false,generation=0,toastTimer
const timeLabel=(stamp,date=true)=>new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Almaty',...(date?{day:'numeric',month:'short'}:{}),hour:'2-digit',minute:'2-digit'}).format(stamp)
const dayKey=stamp=>new Date(stamp+18000000).toISOString().slice(0,10)
const uuid=()=>crypto.randomUUID()
const titlebar=(title,extra='')=>`<div class="row heading"><h1>${title}</h1>${extra}</div>`
const linkMenu=`<a class="dark" href="./#menu">В меню ${icon('arrow',18)}</a>`
const modeLabel=o=>J.modes[o.mode]+(o.table?' · Стол '+o.table:'')
const stamp=o=>`<span class="chip phase${o.stage}">${J.status(o)}</span>`
const empty=(symbol,name,sub,extra='')=>`<div class="empty panel"><i>${icon(symbol,36)}</i><h3>${name}</h3><p class="muted">${sub}</p>${extra}</div>`
const field=(name,label,value='',attrs='',cls='')=>`<label class="field ${cls}">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
const options=(a,value)=>a.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(l)}</option>`).join('')
const choose=(name,label,a,value,cls='')=>`<label class="field ${cls}">${label}<select name="${name}">${options(a,value)}</select></label>`
const checkBox=(name,label,on)=>`<label class="check"><input type="checkbox" name="${name}" ${on?'checked':''}>${label}</label>`
const noteDemo=demo?'<div class="notice">Демо · В кафе ничего не отправляется. Используйте вымышленные данные.</div>':''
function show(title,body,cls=''){
 modal.className=cls
 modal.innerHTML=`<div class="row modalhead"><h2 id="dialogTitle">${esc(title)}</h2>${btn('close',icon('close'),'circle','Закрыть')}</div>${body}<div class="alert" role="alert" hidden></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function toast(msg,buy=false){
 const el=$('#toast')
 clearTimeout(toastTimer)
 el.innerHTML=`${icon(buy?'check':'star',18)}<span>${esc(msg)}</span>${buy?'<a href="cart.html">В корзину →</a>':''}`
 el.classList.add('visible')
 toastTimer=setTimeout(()=>el.classList.remove('visible'),3500)
}
function report(e){
 if(modal.open&&$('#modal .alert')){
  const t=$('#modal .alert')
  t.hidden=false;t.textContent=e.message
 }else toast(e.message)
}
function orderList(o){
 return `<div class="orderlines">${o.items.map(i=>`<div><div class="row"><b>${i.qty} × ${esc(i.name)}</b>${role!=='kitchen'?'<strong>'+money(i.cost)+'</strong>':''}</div>
 ${i.details.length?'<small>'+esc(i.details.join(' • '))+'</small>':''}${i.remark?'<p class="attention">'+esc(i.remark)+'</p>':''}</div>`).join('')}
 ${o.note?'<p class="attention">'+esc(o.note)+'</p>':''}</div>`
}
function summaryRows(b){
 return `<div class="totals"><div class="row"><span>Блюда</span>${money(b.sum)}</div>
 ${b.discount?`<div class="row good"><span>Скидка · ${esc(b.code)}</span>−${money(b.discount)}</div>`:''}
 ${b.used?`<div class="row good"><span>Бонусы</span>−${money(b.used)}</div>`:''}
 ${b.mode===0?`<div class="row"><span>Доставка</span>${b.fee?money(b.fee):'Бесплатно'}</div>`:''}
 <div class="row grand"><span>${b.payment||b.paid?'Оплачено':b.stage===-1?'Итого':'К оплате'}</span>${money(b.total)}</div></div>`
}
async function api(action){
 const res=await fetch('/api/'+(action?'action':'state')+'?role='+role,{method:action?'POST':'GET',cache:'no-store',...(action?{headers:{'Content-Type':'application/json','X-Jango':'1'},body:JSON.stringify(action)}:{})})
 if(res.status===401){locked=true;state=J.init();modal.close();render();throw Error('Войдите в рабочий кабинет')}
 const json=await res.json()
 if(!res.ok)throw Error(json.error||'Не удалось обновить данные')
 return json
}
function localAction(a){
 const s=readValue('data',J.init())
 if(a.type==='order'){
  if(!s.orders.some(o=>o.request===a.request)){
   const o=J.newOrder(s,a,(s.seq||1000)+1)
   s.balance-=o.used;s.seq=o.id;s.orders.unshift({...o,request:a.request})
  }
 }else if(a.type==='counter'){
  J.check(role==='admin')
  if(!s.orders.some(o=>o.counter&&o.request===a.request)){
   const o=J.counterOrder(s,a,(s.seq||1000)+1)
   s.seq=o.id;s.orders.unshift({...o,request:a.request})
  }
 }else if(a.type==='pay'){
  s.balance+=J.pay(s.orders.find(x=>x.id===a.id),a,role)
 }else if(a.type==='next'||a.type==='cancel'){
  const o=s.orders.find(x=>x.id===a.id)
  J.check(o,'Заказ не найден')
  s.balance+=J.advance(o,a.type,a.stage,role)
 }else{
  J.check(role==='admin')
  J.update(s,a)
 }
 storeValue('data',s)
 return s
}
async function command(a){
 if(working)throw Error('Дождитесь обновления')
 working=true;generation++
 try{
  state=demo?(navigator.locks?await navigator.locks.request(prefix+'data',()=>localAction(a)):localAction(a)):await api(a)
  locked=!!state.locked
 }finally{working=false}
}
function render(){
 if(staff)renderStaff()
 else renderShop()
}
async function refresh(force=false){
 if(working)return
 const ticket=++generation
 try{
  const s=demo?readValue('data',J.init()):await api()
  if(ticket!==generation)return
  const changed=force||JSON.stringify(state)!==JSON.stringify(s)
  state=s;locked=!!state.locked
  if(changed)render()
  document.body.classList.remove('offline')
 }catch(e){
  if(!locked){
   document.body.classList.add('offline')
   if(force)main.innerHTML=empty('clock','Нет соединения','Проверьте доступ к серверу',btn('reload','Повторить','dark'))
  }
 }
}
