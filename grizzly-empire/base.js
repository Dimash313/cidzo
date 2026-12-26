'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const page=$('#app'),modal=$('dialog'), notice=$('#notice'), key=document.body.dataset.shop, beauty=key==='credo', admin=document.body.hasAttribute('data-admin');
const safe=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const symbols={
 next:'M4 12h16m-7-7 7 7-7 7',prev:'M20 12H4m7 7-7-7 7-7',up:'M5 19 19 5M5 5h14v14', down:'M5 9l7 7 7-7',
 heart:'M12 20.6 3.6 12A5.5 5.5 0 0 1 12 4.9 5.5 5.5 0 0 1 20.4 12Z',
 menu:'M2 6h20M2 12h20M2 18h14',close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 cart:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 1 1 8 0v3',
 search:'M21 21l-6-6M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0Z',
 pin:'M12 22s8-7 8-13a8 8 0 1 0-16 0c0 6 8 13 8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 bag:'M6 4h12v17H4V4h2m2-2h8v4H8zM8 11h6m-6 5h4',
 check:'M4 12l5 5 11-11',copy:'M8 8h13v13H8zM16 5V3H3v13h2',
 gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13m0-13C3 8 4 1 8 3c2 1 4 5 4 5s2-4 4-5c4-2 5 5-4 5Z',
 ruler:'M2 16 16 2l6 6L8 22zM6 12l3 3m0-6 2 2m1-5 3 3',spark:'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9Zm8-2v6m-3-3h6',
 edit:'M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4',trash:'M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 box:'M2 7l10-5 10 5v10l-10 5-10-5zm0 0 10 5 10-5M12 12v10M7 4.5l10 5',
 send:'M21 3 3 10l7 4 4 7zM10 14 21 3',sliders:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zm4 10h4v6h-4z'
}
const icon=(n,w=21)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[n]}"/></svg>`
const ib=(a,t,i,b='')=>`<button type="button" class="ib ${b}" data-act="${a}" aria-label="${safe(t)}" title="${safe(t)}">${icon(i)}</button>`;
const money=n=>Number(n).toLocaleString('ru-RU')+' ₸'
function read(k,f){try{return JSON.parse(localStorage.getItem(key+':'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem(key+':'+k,JSON.stringify(v));return true}catch{toast('Нет места в памяти браузера. Изменения не сохранены');return false}}
let fav=read('saved',[]),data=read('catalog',seed),timer;
const byId=id=>data.find(p=>p.id==id), available=()=>data.filter(p=>!p.hidden);
function toast(t){(modal.open?modal:document.body).append(notice);clearTimeout(timer);notice.textContent=t;notice.classList.add('active');timer=setTimeout(()=>notice.classList.remove('active'),2600)}
function art(p,cls=''){
 const i=+p.img||0,cols=beauty?3:2
 return `<div class="art ${cls}" role="img" aria-label="${safe(p.name)}">${p.photo?`<img alt="" src="${safe(p.photo)}">`:`<div style="--x:${i%cols*100/(cols-1)}%;--y:${Math.floor(i/cols)*50}%"></div>`}</div>`
}
function heart(p){let ok=fav.includes(p.id);return ib('fav:'+p.id,ok?'Убрать из избранного':'В избранное','heart','like '+(ok?'liked':''))}
const counter=(a,n)=>`<span data-count="${a}" ${n?'':'hidden'}>${n}</span>`
function counts(){
 let next={saved:fav.filter(i=>!byId(i)?.hidden&&byId(i)).length,bag:admin?0:bagCount()};
 $$('[data-count]').forEach(e=>{let n=next[e.dataset.count];e.textContent=n;e.hidden=!n})
}
function dismiss(){document.body.append(notice);if(modal.open)modal.close();document.body.classList.remove('lock')}
function show(title,html,cls=''){
 document.body.append(notice);modal.className=cls;modal.innerHTML=`<div class="inside"><div class="dlghead"><h2>${title}</h2>${ib('close','Закрыть','close')}</div>${html}</div>`;modal.setAttribute('aria-label',modal.querySelector('h2').textContent);
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('lock');
 modal.querySelector('.dlghead button').focus({preventScroll:true})
}
modal.addEventListener('cancel',dismiss);modal.addEventListener('click',e=>{if(e.target===modal)dismiss()})
function go(to){dismiss();if(location.hash==='#'+to)render();else location.hash=to}
function crumb(txt){return `<a href="#home" class="back">${icon('prev',17)} На главную</a><h1>${txt}</h1>`}
const sharePreview=(msg,back)=>{show(beauty?'Ваш заказ':'Ваша заявка',`<div class="pad"><p class="sub">Демо · Ничего не отправлено. Можно скопировать текст или выбрать чат в WhatsApp.</p><pre id="result">${safe(msg)}</pre>
<button class="primary full" data-act="copy">${icon('copy')} Скопировать текст</button>
<a href="https://wa.me/?text=${encodeURIComponent(msg)}" rel="noopener noreferrer" target="_blank" class="secondary full">${icon('send')} Выбрать чат в WhatsApp</a>
<button class="plain full" data-act="${back}">${icon('prev',16)} Изменить</button></div>`)}
const faq=list=>list.map(([k,t])=>`<details><summary>${k}${icon('plus')}</summary><p>${t}</p></details>`).join('');
function empty(title,url,link){return `<div class="empty"><p>${title}</p><a class="primary" href="#${url}">${link} ${icon('next')}</a></div>`}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act],a[href^="#"]');if(!el)return;
 if(el.matches('a[href^="#"]')){e.preventDefault();go(el.getAttribute('href').slice(1));return}
 const [a,id,x]=el.dataset.act.split(':');
 if(a==='close')dismiss();
 else if(a==='copy'){
  let t=$('#result')
  try{await navigator.clipboard.writeText(t.textContent);toast('Текст скопирован')}catch{let r=document.createRange();r.selectNodeContents(t);let s=getSelection();s.removeAllRanges();s.addRange(r);toast(document.execCommand('copy')?'Текст скопирован':'Выделенный текст можно скопировать')}
 }else if(a==='fav'){
   let p=byId(id),add=!fav.includes(p.id);fav=add?[...fav,p.id]:fav.filter(f=>f!==p.id);save('saved',fav)
   $$('[data-act="fav:'+id+'"]').forEach(b=>b.outerHTML=heart(p));counts();
   if(location.hash==='#saved'&&!modal.open)render(false)
   toast(add?'Добавлено в избранное':'Убрано из избранного')
 }else if(a==='menu')show('Меню',`<nav class="mobilenav">${links}</nav>`)
 else action(a,id,x,el)
})
window.addEventListener('hashchange',()=>render())
window.addEventListener('storage',e=>{if(e.key===key+':catalog'&&!admin){data=read('catalog',seed);render(false)}})
function update(content,title,top){
 dismiss();page.innerHTML=content;document.title=title+' · '+brand+' — демо';counts()
 if(top){window.scrollTo(0,0);page.focus({preventScroll:true})}
}

