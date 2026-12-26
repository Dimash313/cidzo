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
render()

