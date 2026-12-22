'use strict'
const panels=[['order','Заказы'],['logo','Меню'],['gift','Акции и доставка'],['qr','QR для столов'],['bag','Касса']]
let tab=role==='admin'&&location.hash==='#pos'?4:0,filterIndex=0,searchText='',editRev=0,tableNumber=1
const counter=n=>`<span class="number">${n}</span>`
const isAdmin=role==='admin'
const register=createRegister({
 tr:s=>s,number:o=>o.id,stampTime:timeLabel,day:dayKey,mode:modeLabel,valid:o=>o.stage>=0,
 product:p=>p.name,source:o=>o.items,image:p=>'tn-'+p.img,select:choose,tableLabel:n=>'Стол '+n,
 categories:()=>J.categories,limit:30,maxLines:40,maxTable:30,
 primary:'primary',light:'outline',dark:'dark',lines:orderList,summary:summaryRows,
 calculate:x=>J.line(state.menu,x),noteOf:x=>x.remark,lineInfo:x=>[...x.details,x.remark].filter(Boolean).join(' · '),
 optionForm(p,l){
  return Object.entries(J.choices(p)).map(([key,[label,values,multi]])=>
   '<fieldset><legend>'+label+'</legend><div class="flex">'+values.map(([v,price],i)=>{
    const on=multi?l.opts[key].includes(i):l.opts[key]===i
    return `<label class="option"><input type="${multi?'checkbox':'radio'}" name="${key}" value="${i}" ${on?'checked':''}><span>${esc(v)}${price?' +'+money(price):''}</span></label>`
   }).join('')+'</div></fieldset>').join('')
 },
 optionsOf(p,f){
  const opts={}
  for(const [k,[,,multi]] of Object.entries(J.choices(p)))opts[k]=multi?f.getAll(k).map(Number):+f.get(k)
  return {opts,remark:f.get('posRemark')}
 },
 afterSend(){filterIndex=0}
})
function login(){
 return `<div class="login"><div class="panel flow">${logo}<h1>${isAdmin?'Управление':'Кухня'}</h1>
 <form class="flow" id="login">${field('password','Пароль сотрудника','','type="password" required autocomplete="current-password"')}
 <button class="primary">Войти ${icon('arrow')}</button></form><a href="./" class="textlink">Вернуться на сайт</a></div></div>`
}
function staffHeader(){
 return `<header class="stafftop"><div class="wrap row">${logo}
 <div class="tools">${demo?'<span class="chip">Демо</span>':''}
 <a href="./" class="outline">${icon('home',18)}<span>Сайт</span></a>
 <a href="${isAdmin?'kitchen':'admin'}.html" class="dark">${icon(isAdmin?'flame':'grid',17)} ${isAdmin?'Кухня':'Панель'}</a>
 ${!demo?btn('logout','Выйти','outline'):''}</div></div></header>`
}
function stats(){
 const today=state.orders.filter(o=>dayKey(o.created)===dayKey(Date.now()))
 const done=register.paid()
 const total=done.reduce((sum,o)=>sum+o.total,0)
 return `<div class="stats">${[['Выручка сегодня',money(total)],['Средний чек',money(done.length?Math.round(total/done.length):0)],['Заказов сегодня',today.length],['Сейчас в работе',state.orders.filter(o=>!J.finished(o)).length]].map(([label,value])=>`<div class="panel"><small>${label}</small><h3>${value}</h3></div>`).join('')}</div>`
}
function controls(o){
 const next=['Принять','Начать готовить','Готово',o.mode===0?'Передать курьеру':'Выдать','Доставлен'][o.stage]
 const ref=o.id+':'+o.stage
 return J.finished(o)?'':`<div class="tools">${btn('next:'+ref,next+icon('arrow',17),'dark')}${isAdmin&&!o.payment?btn('cancel:'+ref,'Отменить','outline'):''}</div>`
}
function adminOrder(o){
 return `<article class="panel flow ticket">
 <div class="row"><div class="flex"><h3>№${o.id}</h3>${stamp(o)}</div><small>${timeLabel(o.created)}</small></div>
 <div><b>${modeLabel(o)} · ${o.slot?timeLabel(o.slot):'Как можно скорее'}</b>
 <p>${esc(o.customer)} ${o.phone?'· <a class="textlink" href="tel:'+o.phone+'">'+o.phone+'</a>':''}</p><p>${esc(o.address)}</p></div>
 ${orderList(o)}${summaryRows(o)}${register.paymentTag(o)}${controls(o)}</article>`
}
const noOrders=()=>empty('order','Заказов пока нет','Новые заказы появятся здесь автоматически.',demo?btn('sample','Добавить пример заказа','dark'):'')
function adminOrders(){
 const groups=[o=>!J.finished(o),o=>o.stage===0,o=>o.stage===3,o=>J.finished(o),()=>true]
 const list=state.orders.filter(groups[filterIndex])
 return `${stats()}<div class="row heading"><div class="tools">${['В работе','Новые','Готовы','Архив','Все'].map((n,i)=>btn('filter:'+i,n+' '+counter(state.orders.filter(groups[i]).length),'category','','aria-pressed="'+(i===filterIndex)+'"')).join('')}</div></div>
 <div class="tickets">${list.length?list.map(adminOrder).join(''):filterIndex===0?noOrders():empty('order','Нет заказов в этом разделе','Попробуйте другой фильтр.',btn('filter:4','Все заказы','outline'))}</div>`
}
function menuRows(){
 const list=state.menu.filter(p=>p.name.toLowerCase().includes(searchText.toLowerCase().trim()))
 return list.map(p=>`<div class="foodrow">${image(p.img)}<div><b>${esc(p.name)}</b><small>${J.categories[p.cat]} · ${esc(p.weight)}</small></div><strong>${money(p.price)}</strong>
 ${btn('toggle:'+p.id,p.active?'В продаже':'Стоп','chip '+(p.active?'phase3':'phase-1'),'Продажи · '+p.name,'aria-pressed="'+p.active+'"')}
 ${btn('product:'+p.id,icon('edit',18),'circle','Изменить '+p.name)}</div>`).join('')||'<p>Блюда не найдены</p>'
}
function menuEditor(){
 return `<div class="row heading"><label class="search staffsearch">${icon('search',18)}<input type="search" id="filterMenu" aria-label="Поиск блюда" placeholder="Найти блюдо" value="${esc(searchText)}"></label>${btn('product:new',icon('plus',18)+' Добавить','dark')}</div>
 <div class="panel"><small>Нажмите на статус, чтобы снять блюдо с продажи или вернуть его в меню.</small><div id="menuRows">${menuRows()}</div></div>`
}
function editProduct(id){
 const p=state.menu.find(i=>i.id===id)||{id:'p-'+uuid(),active:true,cat:1,img:'f0'}
 editRev=state.rev
 show(id==='new'?'Новое блюдо':'Карточка блюда',`<form class="flow" id="product" data-id="${p.id}">
 <div class="fields">${field('name','Название',p.name,'required maxlength="42"','wide')}
 ${choose('cat','Категория',J.categories.slice(1).map((l,i)=>[i+1,l]),p.cat)}
 ${field('price','Цена в ₸',p.price,'type="number" min="50" max="999999" required')}
 ${field('weight','Порция',p.weight,'maxlength="18" required')}
 ${field('tag','Метка',p.tag,'maxlength="15" placeholder="Например, Хит"')}
 <label class="field wide">Описание<textarea name="desc" maxlength="210" required>${esc(p.desc)}</textarea></label>
 ${field('exclude','Что можно убрать, через запятую',p.exclude,'maxlength="100"','wide')}</div>
 <fieldset><legend>Фото из галереи</legend><div class="gallery">${J.pictures.map((img,i)=>`<label class="option"><input type="radio" name="img" value="${img}" aria-label="Фото ${i+1}" ${p.img===img?'checked':''}><span>${image(img)}</span></label>`).join('')}</div></fieldset>
 ${checkBox('active','В продаже',p.active)}<button class="primary">Сохранить блюдо</button></form>`,'editor')
}
function settingsForm(){
 const s=state.settings
 const number=(key,label,max)=>field(key,label,s[key],'type="number" min="0" max="'+max+'" required')
 return `<form class="panel flow" id="settings" data-rev="${state.rev}"><h3>Условия заказа</h3>
 <div class="fields">${number('fee','Доставка, ₸',20000)}${number('free','Бесплатно от, ₸',500000)}
 ${field('code','Промокод',s.code,'maxlength="20" placeholder="Латиница и цифры"')}
 ${number('percent','Скидка, %',80)}${number('cash','Начисление бонусов, %',30)}</div>
 ${checkBox('enabled','Принимать заказы с сайта',s.enabled)}
 <small>Пустой код отключает скидку. Изменения действуют только для новых заказов.</small>
 <button class="dark">Сохранить настройки</button></form>`
}
function qrPage(){
 return `<div class="panel columns"><div class="flow"><h3>Заказ со столика</h3><p>Выберите стол и скачайте QR-код. При сканировании откроется меню с номером стола.</p>
 ${demo?'<div class="notice">Для демонстрации. Заказ с другого устройства не появится в этой панели.</div>':''}
 ${choose('qrTable','Номер стола',Array.from({length:30},(_,i)=>[i+1,'Стол '+(i+1)]),tableNumber)}
 <div class="tools"><a class="dark" id="download">Скачать PNG ↓</a><a class="textlink" target="_blank" id="openQR">Открыть меню →</a></div></div>
 <div class="qrTile"><h3 id="qrTitle"></h3><img id="qr" alt="QR-код меню · Стол ${tableNumber}" width="300" height="300"></div></div>`
}
async function makeCode(){
 const url=new URL('./?table='+tableNumber,location.href).href
 $('#openQR').href=url;$('#qrTitle').textContent='JANGO · Стол '+tableNumber
 // Render the print PNG separately so inline canvas dimensions cannot stretch the preview.
 const preview=$('#qr'),canvas=document.createElement('canvas')
 const selected=tableNumber
 $('#download').removeAttribute('href')
 await window.makeQR(canvas,url,{width:620,margin:4,color:{dark:'#10432e'}})
 if($('#qr')!==preview||tableNumber!==selected)return
 const png=canvas.toDataURL()
 preview.alt='QR-код меню · Стол '+selected
 preview.src=png
 $('#download').href=png
 $('#download').download='Jango-'+selected+'.png'
}
function board(){
 const list=state.orders.filter(o=>o.stage>=0&&o.stage<3).reverse()
 return `<div class="wrap inner">${titlebar('Кухня','<span class="chip">'+list.length+' в очереди</span>')}
 <div class="board">${['Новые','Приняты','Готовятся'].map((title,i)=>{
  const orders=list.filter(o=>o.stage===i)
  return `<section><h3 class="row">${title} ${counter(orders.length)}</h3>
  ${orders.map(o=>`<div class="panel flow ticket"><div class="row"><h3>№${o.id}</h3><b>${timeLabel(o.created,false)}</b></div>
  <div><b>${modeLabel(o)}</b> · ${o.slot?timeLabel(o.slot):'Сразу'}</div>${orderList(o)}${controls(o)}</div>`).join('')||(i===0&&!list.length?noOrders():'<div class="waiting">Нет заказов</div>')}</section>`
 }).join('')}</div></div>`
}
function renderStaff(){
 if(locked){main.innerHTML=login();return}
 if(!isAdmin){main.innerHTML=staffHeader()+board();return}
 if(tab===2&&$('#settings')&&+$('#settings').dataset.rev===state.rev)return
 const tabs=[0,4,1,2,3].map(i=>btn('tab:'+i,icon(panels[i][0],19)+panels[i][1],'category','','aria-pressed="'+(i===tab)+'"')).join('')
 main.innerHTML=staffHeader()+`<div class="wrap inner">${titlebar('Управление','<div class="tools"><span class="chip phase'+(state.settings.enabled?3:-1)+'">'+(state.settings.enabled?'Сайт принимает заказы':'Заказы с сайта на паузе')+'</span>'+register.newButton()+'</div>')}<div class="tools tabs">${tabs}</div>${[adminOrders,menuEditor,settingsForm,qrPage,register.dashboard][tab]()}</div>`
 if(tab===3)makeCode().catch(report)
}
async function staffAction(a,k,v){
 if(a.startsWith('pos')&&isAdmin)return register.action(a,k,v)
 if(a==='logout'){await command({type:'logout'});render();return}
 if(a==='tab'){if(tab===+k)return;tab=+k;history.replaceState(null,'',location.pathname+(tab===4?'#pos':''));render()}
 if(a==='filter'){filterIndex=+k;render()}
 if(a==='product')editProduct(k)
 if(a==='toggle'){
  const p=state.menu.find(i=>i.id===k)
  await command({type:'save',rev:state.rev,value:{...p,active:!p.active}})
  render();toast(p.active?'Блюдо снято с продажи':'Блюдо доступно')
 }
 if(a==='sample'&&demo){
  const items=state.menu.filter(p=>p.active).slice(0,2).map(p=>({id:p.id,qty:1}))
  const b=J.bill(state,items,2)
  await command({type:'order',items,mode:2,table:4,total:b.total,customer:'Демо',note:'Пример заказа',request:uuid(),rev:state.rev})
  render()
 }
}
async function staffSubmit(f,v){
 if(f.id.startsWith('pos')&&isAdmin)return register.submit(f,v)
 if(f.id==='login'){
  await command({type:'login',password:v.password})
 }else if(f.id==='product'){
  await command({type:'save',rev:editRev,value:{...v,id:f.dataset.id,cat:+v.cat,price:+v.price,active:!!v.active}});modal.close()
 }else if(f.id==='settings'){
  const value={code:v.code,enabled:!!v.enabled}
  for(const key of ['cash','fee','free','percent'])value[key]=Number(v[key])
  await command({type:'settings',rev:+f.dataset.rev,value})
 }
 render();toast('Сохранено')
}
document.addEventListener('input',e=>{
 if(e.target.id==='filterMenu'){searchText=e.target.value;$('#menuRows').innerHTML=menuRows()}
})
document.addEventListener('change',e=>{
 if(e.target.name==='qrTable'){tableNumber=+e.target.value;makeCode().catch(report)}
})
