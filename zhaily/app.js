'use strict'
let timeout, transition=0
function notify(message){
 const node=panel.open?(panel.querySelector('.toast')||panel.appendChild(document.createElement('div'))):$('#notice')
 node.className='toast visible'
 node.setAttribute('role','status')
 node.textContent=message
 clearTimeout(timeout)
 timeout=setTimeout(()=>node.classList.remove('visible'),2700)
}
function goTo(id){
 if(panel.open)closeBox()
 $('#'+id).scrollIntoView({block:'start'})
}
function changeSlide(n){
 const scene=++transition
 const picture=new Image()
 const parent=$('.scenes')
 slide=(n+3)%3
 $('.position b').textContent='0'+(slide+1)
 $('.position i').style.width=(slide+1)*100/3+'%'
 picture.className='scene'
 picture.alt=''
 picture.onload=()=>{
   if(scene!==transition)return
   parent.appendChild(picture)
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(scene!==transition)return
     picture.classList.add('active')
     const older=[...parent.children].filter(v=>v!==picture)
     setTimeout(()=>older.forEach(i=>i.remove()),1000)
   }))
 }
 picture.src='assets/'+slides()[slide]+'.webp'
}
function changeSeason(v){
 if(winter===v)return
 winter=v
 document.documentElement.classList.toggle('winter',winter)
 $('#season').innerHTML=season()
 $('#play').innerHTML=playSection()
 $('#stay').innerHTML=catalog()
 changeSlide(0)
}
function toggleLang(open){
 $('#languages').hidden=!open
 $('.lang').setAttribute('aria-expanded',open)
}
function searchNow(){
 filtered=true
 if(trip.from)week=Math.min(trip.from,S.limit-7)
 refresh()
 goTo('stay')
}
function saveAdmin(){
 if(!readPrice())return
 config=S.setup(admin)
 let saved=true
 try{localStorage.setItem(key,JSON.stringify(config))}catch{saved=false}
 closeBox();refresh();notify(t(saved?'savedAdmin':'memory'))
}
async function copyQuote(){
 const raw=quoteText(S.quote(config,roomId,trip))
 try{
  await navigator.clipboard.writeText(raw)
  notify(t('copied'))
 }catch{
   const field=document.createElement('textarea')
   field.value=raw
   field.readOnly=true
   field.setAttribute('aria-label',t('estimate'))
   $('.bill').appendChild(field)
   field.focus()
   field.select()
 }
}
function clickAction(a,x,y){
 const i=Number(x)
 switch(a){
  case 'close':return closeBox()
  case 'lang':return toggleLang($('#languages').hidden)
  case 'setLang':lang=i;return render()
  case 'menu':return openBox('menu',t('menu'),nav()+`<a class="primary" href="tel:+77052301273">${icon('phone')} +7 705 230 12 73</a>`,'smallbox navbox')
  case 'season':return changeSeason(!!i)
  case 'slide':return changeSlide(slide+i)
  case 'start':return beginDate(null,'filter',null,false)
  case 'end':return beginDate(null,'filter',null,true)
  case 'guests':return openGuests()
  case 'adjustRoom':return openGuests('room',roomId)
  case 'step':counts[x]+=+y;return drawGuests()
  case 'guestsReset':Object.assign(counts,{kids:0,adults:2,budget:0});return drawGuests()
  case 'guestsApply':{
    const fromRoom=backTo==='room'
    trip=counts
    closeBox()
    refresh()
    if(fromRoom)return details(roomId)
    if(filtered)searchNow()
    else if(trip.from&&!S.matches(config,trip).length)notify(t('unavailable'))
    return
  }
  case 'search':return trip.from?searchNow():beginDate(null,'search')
  case 'reset':trip=empty();filtered=false;week=S.start;return refresh()
  case 'adjust':return goTo('top')
  case 'week':week=Math.max(S.start,Math.min(S.limit-7,week+i));$('#week').innerHTML=weekView();return
  case 'room':return details(i)
  case 'photo':photo=(photo+i+S.rooms[roomId].photos.length)%S.rooms[roomId].photos.length;return details(roomId,true)
  case 'compare':return compare()
  case 'activity':activeId=i;return activity(i)
  case 'add':trip.extras[i]=!trip.extras[i];return activity(activeId)
  case 'activityStay':closeBox();return trip.from?searchNow():beginDate(null,'search')
  case 'pick':return beginDate(roomId,'room')
  case 'night':return beginDate(i,'night',+y)
  case 'calendar':return beginDate(x===undefined?null:i,'search')
  case 'month':
    if(overlay==='admin'&&!readPrice())return
    currentMonth=S.month(currentMonth,i)
    return overlay==='admin'?drawAdmin():drawCalendar()
  case 'calRoom':return pickCalendarRoom(i)
  case 'plan':roomId=i;return quote()
  case 'day':return chooseDay(i)
  case 'newStart':case 'calClear':cal.from=cal.to=null;return drawCalendar()
  case 'newEnd':cal.to=null;return drawCalendar()
  case 'confirmDates':
    if(!cal.from||!cal.to||!S.matches(config,cal).some(r=>roomId===null||r.id===roomId))return
    trip=cal
    week=Math.min(S.limit-7,trip.from)
    refresh()
    if(roomId!==null)return quote()
    if(backTo==='search'||filtered)return searchNow()
    return closeBox()
  case 'quote':return quote()
  case 'quoteDates':return beginDate(roomId,'quote',null,true)
  case 'extra':trip.extras[i]=!trip.extras[i];return quote(true)
  case 'copy':return copyQuote()
  case 'toggle':
    if(!readPrice())return
    admin.blocks[activeId][i]=!S.busy(admin,activeId,i)
    return drawAdmin()
  case 'save':return saveAdmin()
  case 'restore':
    if(confirm(t('sure'))){admin=S.setup();drawAdmin()}
    return
 }
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.languages'))toggleLang(false)
 const node=e.target.closest('button[data-a]')
 if(node&&!node.disabled)clickAction(...node.dataset.a.split(':'))
 else if(e.target.closest('a[href^="#"]')&&panel.open)closeBox()
 else if(e.target===panel){
   const {top,bottom,left,right}=panel.getBoundingClientRect()
   if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)closeBox()
 }
})
panel.addEventListener('cancel',e=>{e.preventDefault();closeBox()})
panel.addEventListener('change',e=>{
 if(e.target.id==='budget')counts.budget=+e.target.value
 if(e.target.id==='adminRoom'){
   if(!readPrice()){e.target.value=activeId;return}
   activeId=+e.target.value
   drawAdmin()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggleLang(false)
 if(overlay==='room'&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))clickAction('photo',e.key==='ArrowRight'?1:-1)
})
let swipe
document.addEventListener('touchstart',e=>{
 swipe=e.target.closest('.hero,.detail-photo')&&!e.target.closest('button,a')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!swipe)return
 const dx=e.changedTouches[0].clientX-swipe.clientX, dy=e.changedTouches[0].clientY-swipe.clientY
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)clickAction(overlay==='room'?'photo':'slide',dx>0?-1:1)
 swipe=null
},{passive:true})
function hashChanged(){
 if(location.hash==='#admin'){openAdmin();return}
 if(overlay==='admin')closeBox()
}
window.addEventListener('hashchange',hashChanged)
narrow.addEventListener('change',()=>{if(overlay==='calendar')drawCalendar()})
render()
hashChanged()
