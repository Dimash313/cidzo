'use strict'
document.addEventListener('click',async e=>{
 if(e.target.closest('#modal a'))modal.close()
 const b=e.target.closest('[data-a]')
 if(!b||busy)return
 const [a,k,v]=b.dataset.a.split(':')
 try{
  if(a==='close')modal.close()
  else if(a==='lang'){
   kk=!kk;put('kk',kk);document.documentElement.lang=t('ru','kk')
   modal.close();if(staff)renderTeam();else renderGuest(true)
  }else if(a==='reload')location.reload()
  else if(a==='cancel')show(t('Отменить заказ №','Тапсырыстан бас тарту №')+k+'?',`<div class="flex">${btn('void:'+k+':'+(v||0),t('Отменить заказ','Бас тарту'),'red')}${btn('close',t('Назад','Артқа'),'light')}</div>`)
  else if(a==='advance'||a==='void'){
   await command({type:a==='void'?'cancel':'advance',number:+k,stage:+v})
   modal.close();render()
  }else if(staff)await teamAction(a,k,v)
  else await guestAction(a,k,v)
 }catch(err){report(err);refresh()}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(busy)return
 const f=e.target
 try{await (staff?teamForm:guestForm)(f,Object.fromEntries(new FormData(f)))}
 catch(err){report(err);refresh()}
})
modal.addEventListener('click',e=>{
 const box=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<box.x||e.clientX>box.right||e.clientY<box.y||e.clientY>box.bottom))modal.close()
})
function syncLocal(){
 if(staff)return
 favs=get('favs',[]);basket=get('basket',[])
 if(!query.has('table'))tableNo=get('table',0)
}
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith(prefix))return
 if(e.key===prefix+'data')refresh()
 else if(!staff&&e.key!==prefix+'kk'){syncLocal();renderGuest()}
})
window.addEventListener('pageshow',e=>{if(e.persisted){syncLocal();refresh(true)}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!locked)refresh()})
if(!demo)setInterval(()=>{if((!document.hidden||staff&&enabledSound)&&!locked)refresh()},staff||['orders','table','cart'].includes(page)?3000:7500)
refresh(true)
