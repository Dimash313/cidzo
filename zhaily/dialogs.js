'use strict'
let cal, showPicker, counts, admin, activeId, currentMonth, lastFocus, backTo=null
const narrow=matchMedia('(max-width:740px)')
function openBox(mode,title,body,cls='',back='',keep=false){
  const oldY=keep?panel.scrollTop:0
  const prev=document.activeElement?.dataset?.a
  if(!panel.open)lastFocus=document.activeElement
  overlay=mode
  panel.className=cls
  panel.innerHTML=`<div class="panelhead">${back?btn(back,icon('left'),'round',t('prev')):''}<h3 id="panel-title">${title}</h3>
    ${btn('close',icon('x'),'round',t('close'))}</div><div class="panelbody">${body}</div>`
  if(!panel.open)panel.showModal()
  const after=keep&&prev&&panel.querySelector('[data-a="'+prev+'"]:not(:disabled)')
  ;(after||panel.querySelector('.panelhead button')).focus({preventScroll:true})
  panel.scrollTop=oldY
}
function closeBox(){
  panel.close()
  overlay=null
  if(location.hash==='#admin')history.replaceState(null,'',location.pathname+location.search)
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
}
function openGuests(origin=null,id=null){
  counts={...trip}
  backTo=origin
  roomId=id
  drawGuests()
}
function drawGuests(){
  const n=S.count(counts)
  const counter=(k,min)=>`<div class="row"><b>${t(k)}</b><div class="stepper">
    ${btn('step:'+k+':-1',icon('minus',18),'round','− '+t(k),counts[k]<=min?'disabled':'')}
    <strong>${counts[k]}</strong>${btn('step:'+k+':1',icon('plus',18),'round','+ '+t(k),n===6?'disabled':'')}
    </div></div>`
  openBox('guests',t('guests'),`<p class="help">${t('guestsNote')}</p>
    ${counter('adults',1)}${counter('kids',0)}
    <div class="row"><label for="budget">${t('budget')}</label>
    <select id="budget">${[0,20000,30000,40000,50000,60000,70000,100000,150000].map(b=>`<option value="${b}" ${counts.budget===b?'selected':''}>${b?'≤ '+price(b):t('any')}</option>`).join('')}</select></div>
    ${roomId!==null&&!S.fits(config,roomId,counts)?'<p class="help">'+roomName(roomId)+' · '+cap(S.rooms[roomId].cap)+' · '+price(config.prices[roomId])+'</p>':''}
    <div class="panelactions">${btn('guestsReset',t('reset'),'under')}${btn('guestsApply',t('apply'),'primary')}</div>`,'smallbox',backTo==='room'?'room:'+roomId:'',overlay==='guests')
}
function beginDate(id=null,origin='filter',prefill=null,changeEnd=false){
  roomId=id
  backTo=origin
  showPicker=id===null
  if(id!==null&&!S.fits(config,id,trip))return details(id)
  cal={...trip}
  if(prefill!==null){cal.from=prefill;cal.to=null}
  else if(id!==null&&cal.from&&!S.free(config,id,cal.from,cal.to)){cal.from=null;cal.to=null}
  if(changeEnd)cal.to=null
  if(cal.from&&!S.options(config,cal,roomId).some(r=>S.free(config,r.id,cal.from,cal.to||cal.from+1))){cal.from=cal.to=null}
  currentMonth=S.month(cal.from||S.start)
  drawCalendar()
}
function pickCalendarRoom(id){
  roomId=id===-1?null:id
  if(cal.from&&!S.options(config,cal,roomId).some(r=>S.free(config,r.id,cal.from,cal.to||cal.from+1))){
    cal.from=null
    cal.to=null
  }
  drawCalendar()
}
function calendarFilters(){
  const buttons=[-1,...S.options(config,cal).map(r=>r.id)].map(id=>{
    const selected=id===(roomId??-1)
    return btn('calRoom:'+id,id<0?t('anyRoom'):roomName(id),'','','aria-pressed="'+selected+'"')
  })
  return showPicker&&buttons.length>1?'<div class="calfilters">'+buttons.join('')+'</div>':''
}
function chooseDay(day){
  if(!cal.from||cal.to||day<=cal.from){
    cal.from=day;cal.to=null
  }else cal.to=day
  drawCalendar()
}
function validDay(d,group){
  if(d<S.start||d>S.limit)return false
  if(cal.from&&!cal.to&&d>cal.from)return group.some(({id})=>S.free(config,id,cal.from,d))
  return d<S.limit&&group.some(({id})=>!S.busy(config,id,d))
}
function monthGrid(first,owner=false){
  const group=owner?[]:S.options(config,cal,roomId)
  const cells=Array.from({length:S.month(first,1)-first},(_,i)=>{
    const d=first+i, before=d<S.start||d>(owner?S.limit-1:S.limit)
    const valid=!before&&(owner||validDay(d,group))
    let state=''
    let description=''
    if(!before){
      const busy=owner?S.busy(admin,activeId,d):!group.some(({id})=>d<S.limit&&!S.busy(config,id,d))
      const onlyEnd=!owner&&valid&&busy
      state=onlyEnd?'endOnly':busy?'blocked':valid?'available':'off'
      description=t(onlyEnd?'checkOutOnly':busy?'blocked':'open')
      if(!owner){
        if(d===cal.from||d===cal.to)state+=' selected'
        if(cal.to&&d>cal.from&&d<cal.to)state+=' between'
      }
    }
    const title=long(d)+' '+description
    return btn((owner?'toggle:':'day:')+d,i+1,'date '+state,title,(valid?'':'disabled ')+(i===0?'style="grid-column-start:'+((S.date(d).getUTCDay()+6)%7+1)+'" ':'')+'title="'+title+'"')
  }).join('')
  return `<div class="month"><h4>${fmt(first,{month:'long',year:'numeric'}).replace(/ г$/,'')}</h4>
    <div class="days">${Array.from({length:7},(_,i)=>'<small>'+fmt(4+i,{weekday:'short'})+'</small>').join('')}${cells}</div></div>`
}
function months(owner=false){
  const two=!owner&&!narrow.matches
  const last=S.month(S.limit-(owner?1:0))
  if(two&&currentMonth===last)currentMonth=S.month(last,-1)
  return `<div class="calendar ${two?'double':''}">${arrow('month:-1',true,currentMonth<=S.month(S.start))}${arrow('month:1',false,S.month(currentMonth,two?1:0)>=last)}
   ${monthGrid(currentMonth,owner)}${two?monthGrid(S.month(currentMonth,1)):''}</div>`
}
function drawCalendar(){
  const group=S.options(config,cal,roomId)
  const match=S.matches(config,cal).filter(r=>roomId===null||r.id===roomId)
  const done=!!(cal.to&&match.length)
  const head=roomId===null?t('seeDates'):roomName(roomId)
  const label=!cal.from?t('chooseStart'):!cal.to?t('chooseEnd'):!done?t('checkRange'):nights(cal.to-cal.from)
  const subtotal=done?Math.min(...match.map(r=>config.prices[r.id]))*(cal.to-cal.from):null
  const go=roomId!==null?t('plan'):backTo==='search'?t('find'):t('apply')
  const back=backTo==='room'?'room:'+roomId:backTo==='quote'?'quote':''
  openBox('calendar',head,`${calendarFilters()}<div class="cal-info">${btn('newStart',icon('calendar',18)+(cal.from?short(cal.from):t('arrival')),!cal.from?'focus':'')}${icon('right',17)}
    ${btn('newEnd',(cal.to?short(cal.to):t('departure')),cal.from&&!cal.to?'focus':'')}
    ${btn('calClear',t('reset'),'under')}</div>
    ${months()}<div class="legend">${legend(true)}</div>
    <p class="note">${!group.length?t('mismatch'):roomId===null?t('sameRoom'):t('demo')}</p>
    <div class="panelactions"><div><b>${label}</b>${done?'<small>'+(match.length>1?t('from')+' ':'')+price(subtotal)+'</small>':''}</div>
    ${group.length?btn('confirmDates',go,'primary','',done?'':'disabled'):btn('guests',t('guests'),'primary')}</div>`,'wide dates',back,overlay==='calendar')
}
function details(id,keep=false){
  roomId=id
  const r=S.rooms[id],fit=S.fits(config,id,trip)
  if(!keep)photo=id===0&&winter?2:0
  const q=S.quote(config,id,trip)
  const pictures=r.photos
  const start=S.nextFree(config,id,S.start)
  const note=!fit?t('mismatch'):q?range()+' · '+nights(q.nights):trip.from?t('blocked')+' · '+range():start!==null?t('nextDates')+' · '+short(start):t('noDates')
  const cta=!fit?btn('adjustRoom',t('guests'),'primary'):q?btn('quote',t('plan'),'primary'):btn('pick',t('dates'),'primary')
  openBox('room',roomName(id),`<div class="roomlayout r${id}">
    <div class="detail-photo ${photo===1&&id===0?'inside':''}">${img(pictures[photo],roomName(id))}
     <div class="photonav">${arrow('photo:-1',true)}<span>${photo+1} / ${pictures.length}</span>${arrow('photo:1')}</div>
    </div>
    <div class="facts"><p>${t('desc'+id)}</p>
    <div class="features">${icon('people')} ${cap(r.cap)}<span></span>${icon('ruler')}${r.area} ${t('area')}</div>
    <div class="row">${t('beds')} <b>${t('bed'+id)}</b></div>
    <div class="row">${t('bath')} <b>${t('private')}</b></div>
    <div class="row">${t('terrace')} <b>${id===2?'—':t('private')}</b></div>
    <div class="statusline">${note} ${q?btn('pick',t('change'),'under'):''}</div></div>
    </div><p class="note">${t('demo')}</p>
    <div class="panelactions"><div><strong>${price(q?q.base:config.prices[id])}</strong><small>${q?nights(q.nights):t('per')}</small></div>${cta}</div>`,'wide', '',keep)
}
function compare(){
 const props=[['capacity',r=>cap(r.cap)],['size',r=>r.area+' '+t('area')],['beds',r=>t('bed'+r.id)],['terrace',r=>r.id===2?'—':t('private')],['rate',r=>price(config.prices[r.id])]]
 if(trip.from)props.push([range(),r=>S.free(config,r.id,trip.from,trip.to)?price(config.prices[r.id]*(trip.to-trip.from)):t('blocked')])
 openBox('compare',t('compareTitle'),`<div class="compare">${S.rooms.map(r=>`<div class="r${r.id}">
   ${img(roomPic(r.id),roomName(r.id),'coverA')}<strong>${roomName(r.id)}</strong>
   ${props.map(([k,value])=>'<p><small>'+(k in copy?t(k):k)+'</small>'+value(r)+'</p>').join('')}
   ${btn('room:'+r.id,t('select'),'outline')}</div>`).join('')}</div><p class="note">${t('demo')}</p>`,'wide')
}
function activity(i){
  const [image,k,title,desc]=activities()[i], j=(winter&&i===1)||i===3?null:i
  openBox('activity',t(title),`<div class="activity">${img(i===3?'map':'trip'+image,t(title))}<p>${t(desc)}</p></div>
   ${j!==null?`<div class="row"><div><b>${t('extra'+j)}</b><small>${price(S.extras[j].price)} · ${t('unit'+j)}</small></div>${btn('add:'+j,t(trip.extras[j]?'remove':'add'),'outline')}</div>`:''}
   <p class="note">${t('demo')}</p><div class="panelactions">${btn('activityStay',t('find')+icon('right'),'primary')}</div>`,'smallbox','',overlay==='activity')
}
function quoteText(q){
 const lines=[t('ask'),'',roomName(roomId)+' · '+[trip.from,trip.to].map(d=>fmt(d,{dateStyle:'medium'})).join(' — '),guests(S.count(trip))+' ('+t('adults')+' '+trip.adults+', '+t('kids')+' '+trip.kids+')',t('stayCost')+' · '+nights(q.nights)+' — '+price(q.base)]
 q.costs.forEach((c,i)=>{if(c)lines.push(t('extra'+i)+' — '+price(c))})
 lines.push('',t('demoPrice')+' — '+price(q.total))
 return lines.join('\n')
}
function quote(keep=false){
 const q=S.quote(config,roomId,trip)
 if(!q)return details(roomId)
 const rows=S.extras.map((e,i)=>`<button class="extra ${trip.extras[i]?'checked':''}" data-a="extra:${i}" aria-pressed="${trip.extras[i]}">
   ${img(e.img)}<span><b>${t('extra'+i)}</b><small>${price(e.price)} ${t('unit'+i)}</small></span><span class="tick">${icon(trip.extras[i]?'ok':'plus',17)}</span></button>`).join('')
 const msg=encodeURIComponent(quoteText(q))
 openBox('quote',t('estimate'),`<div class="quotegrid"><div>
   <div class="mini r${roomId}">${img(roomPic(roomId),'','coverA')}<div><h3>${roomName(roomId)}</h3>
   ${btn('quoteDates',range()+' · '+t('change'),'under')}<small>${guests(S.count(trip))} · ${nights(q.nights)}</small></div></div>
   <h4>${t('extras')}</h4>${rows}
   </div><div class="bill"><div class="row"><div>${t('stayCost')}<small>${price(config.prices[roomId])} × ${q.nights}</small></div><b>${price(q.base)}</b></div>
   ${q.costs.map((c,i)=>c?`<div class="row"><div>${t('extra'+i)}${i===0?'<small>'+S.count(trip)+' × '+q.nights+' × '+price(S.extras[0].price)+'</small>':''}</div><b>${price(c)}</b></div>`:'').join('')}
    <div class="row grand"><b>${t('total')}</b><strong>${price(q.total)}</strong></div>
    <small>${t('demoPrice')}</small>
    <a class="primary" href="${wa}?text=${msg}" target="_blank" rel="noopener noreferrer">${t('send')} ${icon('external',18)}</a>
    ${btn('copy',icon('layers',16)+t('copy'),'under')}
    <p class="note">${t('draft')}</p></div></div>`,'wide quote','room:'+roomId,keep)
}
function openAdmin(){
 admin=S.setup(config)
 activeId=0
 currentMonth=S.month(S.start)
 drawAdmin()
}
function drawAdmin(){
 openBox('admin',t('admin'),`<p class="help">${t('adminHint')}</p>
   <div class="adminopts"><select id="adminRoom" aria-label="${t('stay')}">${S.rooms.map(({id})=>`<option value="${id}" ${activeId===id?'selected':''}>${roomName(id)}</option>`).join('')}</select>
   <label>${t('rate')} · ₸<input id="adminPrice" type="number" min="1000" max="999999" step="1" required value="${admin.prices[activeId]}"></label></div>
   ${months(true)}
   <div class="legend">${legend(false,true)}</div>
   <div class="panelactions">${btn('restore',t('restore'),'under')}${btn('save',t('save'),'primary')}</div>`,'owner','',overlay==='admin')
}
function readPrice(){
 const field=$('#adminPrice')
 if(!field.checkValidity()){
   field.focus()
   notify(t('priceRule'))
   return false
 }
 admin.prices[activeId]=field.valueAsNumber
 return true
}
