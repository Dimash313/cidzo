'use strict'
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]')
 if(!b||working)return
 const [a,k,v]=b.dataset.a.split(':')
 try{
  if(a==='close')modal.close()
  else if(a==='reload')location.reload()
  else if(a==='cancel')show('Отменить заказ №'+k+'?',`<p>Потраченные бонусы вернутся на счёт.</p><div class="tools gap">${btn('void:'+k+':'+v,'Отменить заказ','primary')}${btn('close','Назад','outline')}</div>`)
  else if(a==='void'||a==='next'){
   await command({type:a==='void'?'cancel':'next',id:+k,stage:+v})
   modal.close();render()
  }else if(staff)await staffAction(a,k,v)
  else await shopAction(a,k,v)
 }catch(err){report(err);if(!demo)refresh()}
})
modal.addEventListener('click',e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(working)return
 const f=e.target
 try{await (staff?staffSubmit:shopSubmit)(f,Object.fromEntries(new FormData(f)))}
 catch(err){report(err);if(!demo)refresh()}
})
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith(prefix))return
 if(e.key===prefix+'data'){if(demo)refresh()}
 else if(!staff)syncShop()
})
window.addEventListener('pageshow',e=>{if(e.persisted){if(!staff)syncShop();refresh(true)}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!locked)refresh()})
if(!demo)setInterval(()=>{if(!document.hidden&&!locked)refresh()},staff||page==='orders'?4500:20000)
refresh(true)
