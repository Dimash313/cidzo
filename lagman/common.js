'use strict'
const $=x=>document.querySelector(x),$$=x=>Array.from(document.querySelectorAll(x))
const main=$('main'),modal=$('#modal'),page=document.body.dataset.page
const staff=['admin','waiter','kitchen'].includes(page),role=staff?page:'guest'
const demo=$('[name=app-mode]').content==='demo',prefix='lc.1.'+(demo?'d':'s')+'.'
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??d}catch{return d}}
const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v))
const uuid=()=>crypto.randomUUID()
const templateKey='lc-demo-guest'
kk=get('kk',false)
let me=demo?(sessionStorage.getItem(templateKey)||get('id','')||uuid()):'',state=D.init(),locked=staff&&!demo,busy=false,ticket=0,timer
if(demo&&!staff){if(!get('id'))put('id',me);sessionStorage.setItem(templateKey,me)}
const errors={
 unpaid:['Сначала примите оплату за все заказы стола.','Алдымен үстелдің барлық тапсырыстарының төлемін қабылдаңыз.'],
 visit:['Стол изменился. Выберите стол заново.','Үстел өзгерді. Үстелді қайта таңдаңыз.'],
 settled:['Заказ уже оплачен или отменён.','Тапсырыс төленген немесе тоқтатылған.'],
 short:['Недостаточно наличных','Қолма-қол ақша жеткіліксіз'],
 session:['Стол закрыт. Откройте новый QR-код.','Үстел жабық. Жаңа QR-кодты ашыңыз.'],
 stock:['Блюдо закончилось. Проверьте корзину.','Тағам таусылды. Себетті тексеріңіз.'],
 changed:['Состав или статус уже изменился. Проверьте ещё раз.','Құрамы немесе күйі өзгерді. Қайта тексеріңіз.'],
 refresh:['Меню обновилось. Проверьте состав и сумму.','Мәзір жаңарды. Құрамы мен сомасын тексеріңіз.'],
 occupied:['Стол уже открыт','Үстел ашық'],full:['За столом нет мест','Бос орын жоқ'],taken:['Имя занято. Добавьте инициал.','Бұл есім бар. Тегіңіздің бірінші әрпін қосыңыз.'],
 slot:['Выберите доступное время','Бос уақытты таңдаңыз'],phone:['Введите номер Казахстана в формате +7 7XX XXX XX XX','Қазақстан нөмірін +7 7XX XXX XX XX форматында енгізіңіз'],
 address:['Укажите улицу и дом','Көше мен үй нөмірін жазыңыз'],paused:['Приём заказов приостановлен','Тапсырыс қабылдау тоқтатылды'],
 access:['Действие недоступно','Бұл әрекет қолжетімсіз'],empty:['Выберите от 1 до 60 позиций','1-ден 60-қа дейін тағам таңдаңыз'],
 busy:['Завершите заказы и очистите корзину стола','Тапсырыстарды аяқтап, үстел себетін босатыңыз'],
 called:['Официант уже получил вызов','Даяшы шақырылды'],auth:['Проверьте пароль','Құпиясөзді тексеріңіз'],
 input:['Проверьте введённые данные','Деректерді тексеріңіз'],offline:['Нет связи с сервером','Сервермен байланыс жоқ']
}
const field=(name,label,v='',attrs='',cls='')=>`<label class="field ${cls}">${label}<input name="${name}" value="${esc(v)}" ${attrs}></label>`
const options=(items,val)=>items.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')
const select=(name,label,items,val,cls='')=>`<label class="field ${cls}">${label}<select name="${name}">${options(items,val)}</select></label>`
const check=(name,label,on=false)=>`<label class="check"><input name="${name}" type="checkbox" ${on?'checked':''}>${label}</label>`
const labelTable=n=>t('Стол '+n,n+'-үстел')
const heading=(h,a='')=>`<div class="row pagehead"><h1>${h}</h1>${a}</div>`
const toMenu=()=>`<a class="red" href="./#menu">${t('К меню','Мәзірге')} ${icon('right',18)}</a>`
const empty=(ic,l,sub='',action='')=>`<div class="panel empty"><i>${icon(ic,32)}</i><h3>${l}</h3>${sub?'<p>'+sub+'</p>':''}${action}</div>`
const date=(n,day=false)=>new Date(n).toLocaleTimeString(t('ru-RU','kk-KZ'),{timeZone:'Asia/Almaty',...(day?{day:'numeric',month:'short'}:{}),hour:'2-digit',minute:'2-digit'})
const details=i=>[i.big?t('Большая порция','Үлкен үлес'):'',i.cat<5?t(['Без острого','Умеренно','Остро'][i.heat],['Ащы емес','Орташа','Ащы'][i.heat]):'',i.add&&D.extra(i)?loc(D.extra(i)[0]):'',i.share?t('На всех','Барлығына'):'',i.comment].filter(Boolean).join(' · ')
const stamp=o=>`<span class="pill phase${o.stage}">${loc(D.stages[o.stage])}</span>`
function lines(o){
 return `<div class="receipt">${o.lines.map(l=>`<div><div class="row"><b>${l.qty} × ${esc(loc(l.name))}</b>${role==='kitchen'?'':'<b>'+money(l.cost)+'</b>'}</div>
 <small>${o.n?esc(l.owner)+' · ':''}${esc(details(l))}</small></div>`).join('')}
 ${o.note?'<p class="notice">'+esc(o.note)+'</p>':''}</div>`
}
const billLines=o=>`<div class="stack totals">${o.mode===1?`<div class="row"><span>${t('Доставка','Жеткізу')}</span><b>${o.fee?money(o.fee):t('Бесплатно','Тегін')}</b></div>`:''}<div class="row total"><b>${t('Итого','Барлығы')}</b><b>${money(o.total)}</b></div></div>`
const shares=(users,items,equal)=>D.split(users,items,equal).map(u=>`<div class="row"><span>${esc(u.name)}${u.id===me?t(' (вы)',' (сіз)'):''}</span><b>${money(u.total)}</b></div>`).join('')
function show(title,body,c=''){
 modal.className=c
 modal.innerHTML=`<div class="row modhead"><h2 id="modalTitle">${esc(title)}</h2>${btn('close',icon('close'),'round',t('Закрыть','Жабу'))}</div>${body}<div class="alert" role="alert" hidden></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function toast(msg,buy=false){
 const el=$('#toast');clearTimeout(timer)
 el.innerHTML=`${icon('check',19)}<span>${esc(msg)}</span>${buy?'<a href="cart.html">'+t('В корзину','Себетке')+' →</a>':''}`
 el.classList.add('show');timer=setTimeout(()=>el.classList.remove('show'),3400)
}
function report(e){
 const msg=errors[e.message]?loc(errors[e.message]):e.message
 if(modal.open){const v=$('.alert');v.hidden=false;v.textContent=msg}
 else toast(msg)
}
async function api(a){
 let res
 try{res=await fetch('/api/'+(a?'action':'state')+'?role='+role,{cache:'no-store',...(a?{method:'POST',headers:{'Content-Type':'application/json','X-Lagman':'1'},body:JSON.stringify(a)}:{})})}catch{throw Error('offline')}
 const obj=await res.json()
 if(obj.locked){locked=true;modal.close();render();return obj}
 if(!res.ok)throw Error(obj.error||'input')
 return obj
}
const render=()=>staff?renderTeam():renderGuest()
async function command(a){
 if(busy)throw Error('changed')
 busy=true;ticket++
 try{
  if(demo){
   const save=()=>{
    const s=get('data',D.init())
    D.apply(s,a,{role,id:me,demo:true},uuid())
    put('data',s);state=s
   }
   if(navigator.locks)await navigator.locks.request(prefix+'data',save);else save()
  }else{
   const result=await api(a)
   if(result.locked){if(a.type!=='logout')throw Error('access');return}
   locked=false;state=result;me=result.me||me
  }
 }finally{busy=false}
}
async function refresh(force=false){
 if(busy)return
 const current=++ticket
 try{
  const result=demo?get('data',D.init()):await api()
  if(ticket!==current||result.locked)return
  const changed=force||JSON.stringify(state)!==JSON.stringify(result)
  locked=false;state=result;me=result.me||me
  if(changed)render()
  document.body.classList.remove('offline')
 }catch(e){
  document.body.classList.add('offline')
  if(force)main.innerHTML=empty('bell',loc(errors.offline),'',btn('reload',t('Повторить','Қайталау'),'black'))
  console.error(e)
 }
}
