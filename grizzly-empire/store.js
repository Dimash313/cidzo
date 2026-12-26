const brand='Grizzly Empire',mark='<span class="brand"><svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true"><path fill="#ff7136" d="M1 13 12 2h35l-7 10H12v24h24v-8H22v-9h25v18l-10 9H1z"/></svg><span>GRIZZLY<small>EMPIRE</small></span></span>';
const kinds=['Ворота','Навесы','Столы'], seed=[
['Горизонт',0,'Откатные ворота с горизонтальным заполнением. Глухие ламели закрывают двор от взглядов с улицы.','Горизонтальные ламели, стальная рама','400 × 210 см'],
['Контур',1,'Плоский навес с открытыми боковыми сторонами. Тёплое дерево под кровлей смягчает строгую геометрию металла.','Стальной каркас, деревянный подшив','350 × 600 см'],
['Карагач',2,'Обеденный стол с живым краем. Для столешницы можно подобрать слэб, а расстояние между опорами задать под ваши стулья.','Слэб карагача, стальные опоры','200 × 90 см'],
['Дуга',1,'Арочная кровля пропускает рассеянный свет. Высоту и расположение стоек подбирают под проезд автомобиля.','Фермы из стали, поликарбонат','400 × 650 см'],
['Ритм',0,'Чередование металла и деревянных вставок. Калитку можно выполнить в том же рисунке, что и основное полотно.','Сталь, вертикальные рейки','380 × 200 см'],
['Остров',2,'Невысокий стол для гостиной. Плавная кромка сохраняет естественную форму среза дерева.','Массив, стальное основание','120 × 65 см']
].map(([name,k,desc,material,size],img)=>({id:img+1,img,name,k,desc,material,size}))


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


const links='<a href="#portfolio">Проекты</a><a href="#order">Заявка</a><a href="#steps">Как заказать</a><a href="#faq">Вопросы</a>';
let bag=read('list',[]),filter=-1,current=0,editing=-1,client={},draft={};
const heroPics=[['Ворота с навесом','01','main'],['Стол из слэба','02',2],['Арочный навес','03',3]];
const bagCount=()=>bag.length;
const badge=i=>('0'+i).slice(-2)
const locationText='Алмалыбак · Алматинская область';
const labels=['Ширина, см|Высота, см','Ширина, см|Длина, см','Длина, см|Ширина, см']
const extras=[['Автоматика','Калитка','Навес','Монтаж'],['Подсветка','Водосток','Боковая стенка','Монтаж'],['Сохранить живой край','Прямая кромка','Пропитка маслом','Доставка']]
const styles=[['Откатные','Распашные','Нужен совет'],['Прямой','Арочный','Нужен совет'],['Обеденный','Журнальный','По эскизу']]
const fullname=p=>kinds[p.k].slice(0,-(p.k===0?0:1)||undefined)+' «'+p.name+'»'
if(!$('#bar').firstElementChild)$('#bar').innerHTML=`<div class="topbar row between"><span class="row">${icon('pin',14)}${locationText}</span><span>ДЕМО <span class="desktop"> / CIDZO</span></span></div>`
if(!$('header').firstElementChild)$('header').innerHTML=`<a href="#home" title="На главную">${mark}</a><nav>${links}</nav><div class="row">
<a class="ib" href="#saved" aria-label="Избранное">${icon('heart')}${counter('saved',0)}</a>
<a href="#order" class="ib" aria-label="Моя заявка">${icon('bag')}${counter('bag',0)}</a>
<button class="primary desktop" data-act="new">Заявка на расчёт ${icon('up',17)}</button>${ib('menu','Меню','menu','mobile')}</div>`
if(!$('footer').firstElementChild)$('footer').innerHTML=`<div class="row between"><a href="#home">${mark}</a><nav>${links}</nav><button class="primary" data-act="new">Обсудить проект ${icon('up',18)}</button></div><div class="footnote">Концепция сайта от CIDZO · Все изображения и размеры иллюстративные. Это не фотографии работ мастерской. Заявка остаётся у вас до выбора чата.</div>`
function card(p){return `<article class="card"><a href="#project/${p.id}">${art(p)}<div class="meta">${kinds[p.k]} <span>/</span> ${safe(p.size)}</div><div class="row between"><h3>${safe(p.name)}</h3>${icon('up',26)}</div></a>${heart(p)}</article>`}
const gallery=(rows)=>rows.length?rows.map(card).join(''):empty('Пока нет проектов.','portfolio','Все проекты');
function browse(){
return `<section id="portfolio" class="section"><div class="row between sectionhead"><div><div class="kicker">Варианты исполнения</div><h2>Проекты</h2></div><div class="filter">${['Все',...kinds].map((t,i)=>`<button data-act="filter:${i-1}" class="chip ${filter===i-1?'on':''}">${t}</button>`).join('')}</div></div>
<div class="tiles" id="grid">${gallery(available().filter(p=>filter<0||p.k===filter))}</div><p class="sub caption">Визуализации для примера. Размеры, материалы и цвет можно изменить в заявке.</p></section>`}
const stages=`<section id="steps" class="section steps"><div class="kicker">От идеи до расчёта</div><h2>Как заказать</h2><div class="tiles">${[['Выберите проект','Найдите подходящую конструкцию или опишите свою идею. В одну заявку можно добавить несколько изделий.'],['Укажите размеры','Задайте габариты в сантиметрах. Если пока их не знаете, отметьте «Нужен замер».'],['Обсудите детали','Проверьте заявку и выберите чат мастерской в WhatsApp. Мастер уточнит объём работ, цену и сроки.']].map(([a,b],i)=>`<article><span>0${i+1} /</span><h3>${a}</h3><p>${b}</p></article>`).join('')}</div></section>`;
const questions=`<section class="section duo qa" id="faq"><div><div class="kicker">Перед заказом</div><h2>Частые вопросы</h2></div><div>${faq([['Какие размеры указать для ворот?','Укажите ширину проёма и желаемую высоту полотна. Если земля или стойки ещё не готовы, отметьте, что нужен замер.'],['Можно объединить ворота и навес?','Да. В настройках ворот отметьте «Навес» или добавьте в одну заявку две отдельные конструкции со своими размерами.'],['Есть свой эскиз. Как его передать?','Нажмите «Свой проект» и опишите идею. Сам эскиз или фото места можно прикрепить в WhatsApp после выбора чата.'],['Как узнать стоимость?','Цена зависит от размеров, материалов, покрытия и монтажа. В заявке собраны данные для расчёта. Окончательную смету согласуйте с мастером.']])}</div></section>`
function slide(){
 let [title,num,src]=heroPics[current]
 return `<div class="heroimg" data-photo="${current}">${src==='main'?'<img alt="Ворота с навесом в предгорьях" src="assets/main.webp" srcset="assets/phone.webp 990w, assets/main.webp 1672w" sizes="(max-width:650px) 110vw, 100vw" width="1672" height="941" fetchpriority="high">':art(seed[src])}</div>
 <div class="lead"><div class="kicker">Мастерская · Алмалыбак</div><h1>Металл и дерево<br>на заказ<span>.</span></h1><p>Ворота, навесы и столы из слэба<br>по вашим размерам.</p><div class="row"><a class="primary" href="#portfolio">Выбрать проект ${icon('next')}</a><button data-act="new" class="secondary">Свой проект ${icon('ruler',19)}</button></div></div>
 <div class="slidebar row between"><div class="row"><strong>${num}</strong><div class="progress"><div style="width:${(current+1)*100/3}%"></div></div>03</div><div class="row"><span class="projectcap">${title}</span>${ib('slide:-1','Предыдущий слайд','prev')}${ib('slide:1','Следующий слайд','next')}</div></div>`
}
function render(top=true){
 const [route,id]=location.hash.slice(1).split('/');
 if(route==='project'&&byId(id)&&!byId(id).hidden){
 let p=byId(id);update(`<section class="section detail"><a href="#portfolio" class="back">${icon('prev',16)} Проекты</a><div class="duo"><div>${art(p)}<p class="sub caption">Визуализация · Пример для расчёта</p></div><div class="dtext"><div class="row between"><span class="kicker">${kinds[p.k]}</span>${heart(p)}</div><h1>${safe(p.name)}</h1><p>${safe(p.desc)}</p><div class="spec"><span>Материалы</span><strong>${safe(p.material)}</strong></div><div class="spec"><span>Размер на примере</span><strong>${safe(p.size)}</strong></div><button data-act="build:${p.id}" class="primary full">Указать свои размеры ${icon('ruler')}</button><button class="plain full" data-act="measure:${p.id}">Попросить о замере ${icon('next',16)}</button></div></div></section><section class="section"><h2>Другие проекты</h2><div class="tiles spaced">${gallery(available().filter(v=>v.id!==p.id).sort((a,b)=>(b.k===p.k)-(a.k===p.k)).slice(0,3))}</div></section>`,p.name,top)
 }else if(route==='order')order(top)
 else if(route==='saved')update(`<section class="section">${crumb('Избранное')}<div class="tiles spaced">${gallery(available().filter(p=>fav.includes(p.id)))}</div></section>`,'Избранное',top)
 else {
 update(`<section class="hero">${slide()}</section>${browse()}${stages}${questions}`,'Металл и дерево на заказ',top)
 if(top&&['steps','portfolio','faq'].includes(route))document.getElementById(route).scrollIntoView()
 }
}
function options(list,sel){return list.map((x,i)=>`<option value="${i}" ${i===sel?'selected':''}>${x}</option>`).join('')}
function build(){
 let d=draft,k=d.k,p=byId(d.id);let [l,r]=labels[k].split('|')
 show(editing===-1?'Параметры изделия':'Изменить изделие',`<form id="build" class="stack pad">
 ${p?`<div class="cartrow">${art(p)}<div><b>${safe(fullname(p))}</b><p class="sub">${safe(p.material)}</p></div></div>`:`<label>Тип изделия<select id="kind">${options(kinds,k)}</select></label>`}
 <label>Исполнение<select name="style">${options(styles[k],d.style)}</select></label>
 <label class="check"><input type="checkbox" name="measure" ${d.measure?'checked':''}> Нужен замер</label>
 <div class="duo" id="sizes">${[l,r].map((t,i)=>`<label>${t}<input type="number" min="1" max="9999" step=".1" inputmode="decimal" name="d${i}" placeholder="${[[400,210],[350,600],[200,90]][k][i]}" value="${safe(d['d'+i])}" required></label>`).join('')}</div>
 <div class="stack"><b>Дополнительно</b><div class="duo">${extras[k].map((o,i)=>`<label class="check"><input type="checkbox" name="extras" value="${i}" ${d.extra?.includes(o)?'checked':''}>${o}</label>`).join('')}</div></div>
 <label>Пожелания<textarea name="note" maxlength="380" placeholder="Цвет, материалы, особенности участка">${safe(d.note)}</textarea></label><button class="primary" type="submit">${editing<0?'Добавить в заявку':'Сохранить'} ${icon('next')}</button>
 </form>`)
 let f=$('#build')
 function sizes(){$('#sizes').hidden=f.measure.checked;$('#sizes').querySelectorAll('input').forEach(e=>e.disabled=f.measure.checked)}
 sizes();f.measure.onchange=sizes
 if(!p)$('#kind').onchange=e=>{draft={k:+e.target.value,measure:f.measure.checked,note:f.note.value};build()}
 f.onsubmit=e=>{
 e.preventDefault();const extra=new FormData(f).getAll('extras').map(i=>extras[k][i])
 if(k===2&&extra.includes(extras[k][0])&&extra.includes(extras[k][1])){showHint(f,'Выберите только один тип кромки');return}
 let el={...d,name:p?fullname(p):'Свой проект · '+kinds[k],style:+f.elements.namedItem('style').value,measure:f.measure.checked,d0:f.d0.value,d1:f.d1.value,extra,note:f.note.value.trim()}
 if(editing<0)bag.push(el);else bag[editing]=el
 save('list',bag);go('order')
 }
}
function showHint(f,s){let h=f.querySelector('.hint');if(!h){h=document.createElement('div');h.className='hint';f.querySelector('.primary').before(h)}h.textContent=s;h.scrollIntoView({block:'nearest'})}
function describe(b){return [b.name,styles[b.k][b.style],b.measure?'Нужен замер':labels[b.k].split('|').map((t,i)=>t.split(',')[0]+' '+b['d'+i]+' см').join(', '),b.extra.join(', '),b.note].filter(Boolean).join(' · ')}
function order(top){
 update(`<section class="section">${crumb('Моя заявка')}${bag.length?`<div class="duo spaced ordercols"><div>${bag.map((b,i)=>`<div class="cartrow">${art(byId(b.id)||seed[b.k])}<div class="grow"><b>${safe(b.name)}</b><p class="sub">${safe(describe(b).slice(b.name.length+3))}</p><button class="plain" data-act="edit:${i}">${icon('edit',16)} Изменить</button></div>${ib('remove:'+i,'Удалить','trash')}</div>`).join('')}<a href="#portfolio" class="plain spaced">${icon('plus')} Добавить ещё изделие</a></div><form id="client" class="inset stack"><h3>Для расчёта</h3>
 <label>Населённый пункт<input name="town" value="${safe(client.town)}" placeholder="Например, Алмалыбак" required maxlength="90" pattern=".*\\S.*"></label>
 <label>Когда нужен результат?<select name="time">${options(['Срок пока не определён','В ближайший месяц','В течение трёх месяцев','В этом году'],client.time)}</select></label>
 <button class="primary">Проверить заявку ${icon('next')}</button><p class="sub">Цена после согласования с мастером. Автоматической отправки нет.</p></form></div>`:empty('В заявке пока нет изделий.','portfolio','Выбрать проект')}<button class="secondary" data-act="new">Свой проект ${icon('ruler')}</button></section>`,'Заявка',top)
 if($('#client')){
 let f=$('#client');f.oninput=()=>{client={town:f.town.value,time:+f.time.value}}
 f.onsubmit=e=>{e.preventDefault();f.oninput();sharePreview('Здравствуйте, Grizzly Empire! Прошу рассчитать стоимость.\n\n'+bag.map((b,i)=>(i+1)+'. '+describe(b)).join('\n\n')+'\n\nГород / село — '+client.town.trim()+'\n'+f.time.selectedOptions[0].textContent+'\n\nТестовая заявка · CIDZO','close')}
 }
}
function action(a,id,x,el){
 if(a==='slide'){current=(current+Number(id)+3)%3;$('.hero').innerHTML=slide()}
 if(a==='filter'){filter=+id;$$('.filter button').forEach(b=>b.classList.toggle('on',b===el));$('#grid').innerHTML=gallery(available().filter(p=>filter<0||p.k===filter))}
 if(['new','build','measure','edit'].includes(a)){
 editing=a==='edit'?+id:-1
 let p=byId(id)
 draft=editing<0?{k:p?.k??0,id:p?.id,style:p?([0,0,0,1,1,1][p.img]||0):0,measure:a==='measure'}:{...bag[editing]}
 build()
 }
 if(a==='remove'){bag.splice(+id,1);save('list',bag);order(false)}
}
if(location.hash || data!==seed || fav.length)render();else counts()