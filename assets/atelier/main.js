'use strict';
const art='../assets/atelier/p/';
const paths={arrow:'M4 12h16m-6-6 6 6-6 6',up:'M5 19 19 5M6 5h13v13',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM9 10a3 3 0 1 1 6 0 3 3 0 1 1-6 0',menu:'M2 8h20M7 16h15',close:'M5 5l14 14M19 5 5 19',check:'m4 12 5 5L20 6',copy:'M9 9h12v12H9zM15 5V3H3v12h2',wa:'M4 17a10 10 0 1 1 3 3l-5 2z M8 7q-3 4 4 9 5 3 6-1l-3-2-1 1q-3-1-4-4l1-1-2-3z'};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const brand=()=>'<a class="brand" href="#top">'+(S.logo?'<img src="mark.webp" width="54" height="54" alt="">':'<b class="monogram">'+esc(t(S.name)[0])+'</b>')+'<span>'+esc(t(S.name))+'</span></a>';
const langLink=()=>'<button class="lang" type="button" data-lang aria-label="'+(kk?'Русский':'Қазақша')+'">'+(kk?'РУС':'ҚАЗ')+'</button>';
const caption=()=>t(({stay:'Проживание~Орналасу',learn:'Программы~Бағдарламалар',gym:'Абонементы~Абонементтер',bloom:'Букеты~Гүл шоқтары',drive:'Курсы~Курстар',dent:'Приём~Қабылдау',rent:'Инструменты~Құралдар',pet:'Каталог',kit:'Коллекция~Топтама',floor:'Коллекция~Топтама',kitchen:'Фасады~Қасбеттер',supply:'Материалы~Материалдар',wash:'Программы~Бағдарламалар',deliver:'Коллекция~Топтама',measure:'Проекты~Жобалар'})[m]||'Варианты~Нұсқалар');
const linkTo=(id,txt,cls='',ic='')=>'<a class="'+cls+'" href="#'+id+'">'+txt+(ic?ico(ic):'')+'</a>';
const waButton=()=>'<button type="button" class="btn ghost" data-review>'+ico('wa')+' WhatsApp</button>';
const ext=(href,label,cls='')=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" class="'+cls+'">'+label+ico('up')+'</a>';
const luminance=x=>[0,2,4].map((d,j)=>[.2126,.7152,.0722][j]*(parseInt(x.slice(d,d+2),16)/255)**2.2).reduce((a,b)=>a+b);
function init(){
 const c=S.brand,l=S.layout,dark=luminance(S.bg)<.18;
 document.documentElement.lang=kk?'kk':'ru';document.documentElement.dataset.view=l;document.documentElement.dataset.font=S.font;
 const ink=dark?'#fff':'#191c1e';
 document.documentElement.style.cssText='--brand:#'+c+';--paper:#'+S.bg+';--ink:'+ink+';--on:'+(luminance(c)>.19?'#121414':'#fff')+';--card:'+(dark?'#292b30':'#fff')+';--headline:'+(S.font==='serif'?'#'+c:ink)+';--nav:'+(dark?'#'+S.bg:'#ffffff')+';';
 const nav=linkTo('collection',caption())+linkTo('order',t('Заявка~Өтінім'))+linkTo('contacts',t('Контакты~Байланыс'));
 $('#app').innerHTML=`
 <div id="top" class="notice">${t('Демо-сайт · фото, цены и условия для примера~Демо-сайт · сурет, баға және шарттар үлгі ретінде')}</div>
 <header><div class="bound bar">${brand()}<nav>${nav}</nav><div class="tools">${langLink()}<button class="wa" type="button" data-review aria-label="WhatsApp">${ico('wa')}<span>WhatsApp</span></button><button class="menu" type="button" aria-label="${t('Меню~Мәзір')}" aria-expanded="false" aria-controls="nav">${ico('menu')}</button></div></div><nav id="nav" hidden>${nav}</nav></header>
 <main>
 <section class="hero"><div class="wrapper">
 <div class="copy"><div class="eyebrow">${ico('pin')}${esc(t(S.city))}<i></i>${esc(t(S.topic))}</div>
 <h1>${esc(t(S.title))}</h1><p>${esc(t(S.desc))}</p><div class="ctas">${linkTo('order',action(),'btn primary','arrow')}${linkTo('collection',caption(),'discover','up')}</div></div>
 <div class="visual">${S.photos.map((id,j)=>'<img class="pic '+(frame===j?'active':'')+'" src="'+art+id+'.webp" fetchpriority="'+(j===0?'high':'low')+'" alt="'+esc(t(S.goods[j]))+'" aria-hidden="'+(frame!==j)+'">').join('')}</div>
 <div class="slides"><div class="number"></div><div class="track"><span></span></div><strong class="current"></strong><div class="arrows"><button class="prev" aria-label="${t('Назад~Артқа')}">${ico('arrow')}</button><button class="next" aria-label="${t('Дальше~Әрі қарай')}">${ico('arrow')}</button></div></div>
 </div></section>
 <section class="bound block" id="collection"><div class="sec"><div><p class="kicker">${esc(t(S.name))}</p><h2>${caption()}</h2></div><span>${t('Цены для примера~Бағалар үлгі ретінде')}</span></div>
 <div class="grid">${S.goods.map((label,j)=>`<button class="tile" type="button" data-pick="${j}"><div class="frame"><img loading="lazy" src="${art+S.photos[j]}.webp" alt=""><b>0${j+1}</b></div><div class="cost"><span><strong>${esc(t(label))}</strong><small>${unit(j)}</small></span>${ico('up')}</div></button>`).join('')}</div>
 </section>
 <section id="order"><div class="bound block"><div class="sec"><div><p class="kicker">${t('Предварительная заявка~Алдын ала өтінім')}</p><h2>${action()}</h2></div><button type="button" data-reset>${t('Сбросить~Тазарту')}</button></div>
 <div class="ordergrid"><div class="work"><div class="variants" role="group" aria-label="${caption()}">${S.goods.map((g,k)=>`<button type="button" data-option="${k}">${esc(t(g))}</button>`).join('')}</div>
 <form id="form" autocomplete="off"></form></div>
 <aside><div class="mini"><img alt=""><div><small>${esc(t(S.city))}</small><b></b></div></div><div class="calc" aria-live="polite"><small>${t('Примерная стоимость~Болжамды құны')}</small><strong class="total"></strong><p class="break"></p></div>
 <button type="button" class="primary btn" data-review>${t('Проверить заявку~Өтінімді тексеру')}${ico('arrow')}</button><p class="hint">${t('Откроется текст для WhatsApp. Цены и свободное время подтверждает компания.~WhatsApp мәтіні ашылады. Баға мен уақытты компания растайды.')}</p></aside></div>
 </div></section>
 <section id="contacts" class="bound block contacts"><div><p class="kicker">${esc(t(S.city))}</p><h2>${t('Контакты~Байланыс')}</h2><p class="address">${esc(S.address)}</p>${waButton()}</div>
 <div class="contactlist"><a href="tel:+${S.phone.replace(/\D/g,'')}">${S.phone}${ico('up')}</a>${ext(S.map,t('Открыть карту~Картадан көру'))}${S.ig?ext(S.ig,'Instagram'):''}</div></section></main>
 <footer><div class="bound">${brand()}<p>${t('Неофициальное демо. Фотографии иллюстративные, расчёт и расписание условные. Бронь и оплата на сайте недоступны.~Бейресми демо. Суреттер, есеп пен кесте үлгі ретінде. Сайтта брондау мен төлем жоқ.')}</p>${linkTo('top',t('Наверх~Жоғары'),'','up')}</div></footer>
 <div id="dock" hidden><div><small>${t('Ориентир~Шамамен')}</small><b id="dockSum"></b></div><button class="primary btn" type="button" data-review>${t('Заявка~Өтінім')}${ico('arrow')}</button></div>
 <dialog aria-labelledby="dialogTitle"><div class="dhead"><b id="dialogTitle">${t('Текст заявки~Өтінім мәтіні')}</b><button class="close" aria-label="${t('Закрыть~Жабу')}">${ico('close')}</button></div><p class="hint">${t('Это демо. Ссылка откроет настоящий чат компании. Ничего не отправится автоматически.~Бұл демо. Сілтеме компанияның нақты чатын ашады. Хабар автоматты түрде жіберілмейді.')}</p><pre></pre><div class="dactions"><a id="send" target="_blank" rel="noopener noreferrer" class="btn primary">${ico('wa')}${t('Открыть WhatsApp~WhatsApp ашу')}</a><button id="copy" class="btn ghost">${t('Скопировать~Көшіру')}</button><button id="edit">${t('Изменить~Өзгерту')}</button></div></dialog>`;
 updateSlide(frame);update(true);bind()
}
function updateSlide(index){
 frame=(index+3)%3;
 $$('.pic').forEach((im,j)=>{im.classList.toggle('active',frame===j);im.setAttribute('aria-hidden',j!==frame)});
 $('.number').textContent='0'+(frame+1)+' / 03';$('.track span').style.transform='translateX('+(100*frame)+'%)';$('.current').textContent=t(S.goods[frame])
}
function update(draw=false){
 const k=compute(),total=k.error?'—':money(k.amt);
 if(draw){
  $('#form').innerHTML=k.markup;
  $$('.variants button').forEach((b,j)=>b.setAttribute('aria-pressed',selected===j));
  $('.mini img').src=art+S.photos[selected]+'.webp';
  $('.mini b').textContent=multi&&m!=='floor'?t(S.topic):t(S.goods[selected]);
 }
 $('.total').textContent=$('#dockSum').textContent=total;
 $('.break').textContent=k.error||k.breakdown;$('.break').classList.toggle('invalid',!!k.error);
 if(!draw){
  if($('.plan strong')){const val=k.markup.match(/<strong>([^<]+)<\/strong>/);if(val)$('.plan strong').textContent=val[1]}
  let amounts=Array.from(k.markup.matchAll(/class="subtotal span">([^<]*)</g));$$('.subtotal').forEach((el,j)=>el.textContent=amounts[j]?.[1]||'')}
 return k
}
function pick(index){
 selected=index;
 if(v.rows && !['supply','floor'].includes(m)){
  if(v.rows.length===1){v.rows[0]=selected;Object.keys(v).filter(a=>a.startsWith('row0-')).forEach(a=>delete v[a])}
 }
 if(m==='supply'){P.forEach((_,i)=>{v['sup'+i]??='0'});v['sup'+index]=+v['sup'+index]||1}
 update(true)
}
function goOrder(){ $('#order').scrollIntoView({block:'start'}) }
function validState(){
 const q=update(),f=$('#form');
 if(!f.checkValidity()||q.error){
  goOrder(); f.reportValidity();
  if(q.error){$('.break').setAttribute('role','alert');if(f.checkValidity())$('.calc').scrollIntoView({block:'center'})}
  return null
 }
 return q
}
function review(){
 const k=validState();if(!k)return;
 const msg=[t('Здравствуйте! Хочу уточнить условия по заявке.~Сәлеметсіз бе! Өтінім шарттарын нақтылағым келеді.'),t(S.name)+' · '+t(S.city),'',...k.items.map(pair=>pair.join(' — ')),'',t('Ориентир в демо~Демодағы болжам')+' — '+money(k.amt),t('Подтвердите, пожалуйста, актуальную стоимость и доступность.~Нақты баға мен қолжетімділікті растай аласыз ба?')].join('\n');
 $('pre').textContent=msg;$('#send').href=S.wa+'?text='+encodeURIComponent(msg);
 $('#copy').textContent=t('Скопировать~Көшіру');$('dialog').showModal();$('dialog').scrollTop=0;
}
function menu(open){$('#nav').hidden=!open;$('.menu').setAttribute('aria-expanded',open);$('.menu').innerHTML=ico(open?'close':'menu')}
let observer;
function bind(){
 $('.menu').onclick=()=>menu($('#nav').hidden);
 document.onkeydown=e=>{if(e.key==='Escape')menu(false)};
 document.onclick=e=>{if(!e.composedPath().includes($('.menu'))&&!$('#nav').hidden)menu(false)};
 $('.prev').onclick=()=>updateSlide(frame-1);$('.next').onclick=()=>updateSlide(frame+1);
 let first;$('.visual').ontouchstart=e=>{first=e.touches[0].clientX};
 $('.visual').ontouchend=e=>{let delta=first-e.changedTouches[0].clientX;if(Math.abs(delta)>55)updateSlide(frame+Math.sign(delta))};
 $('[data-lang]').onclick=()=>{
  kk=!kk;const u=new URL(location.href);if(kk)u.searchParams.set('lang','kk');else u.searchParams.delete('lang');history.replaceState(null,'',u);
  const el=['contacts','order','collection'].find(id=>$('#'+id).getBoundingClientRect().top<=120);
  init();if(el)$('#'+el).scrollIntoView({behavior:'instant'})
 };
 $$('[data-pick]').forEach((a,j)=>a.onclick=()=>{pick(j);goOrder()});
 $$('[data-option]').forEach((a,j)=>a.onclick=()=>pick(j));
 $$('[data-review]').forEach(a=>a.onclick=review);
 $('[data-reset]').onclick=()=>{Object.keys(v).forEach(k=>delete v[k]);selected=0;update(true)};
 const f=$('#form');
 f.onsubmit=e=>{e.preventDefault();review()};
 f.oninput=e=>{let r=e.target;if(!r.dataset.k)return;v[r.dataset.k]=r.value;update()};
 f.onchange=e=>{
  const el=e.target,key=el.dataset.k;
  if(el.dataset.row!==undefined){
   const r=+el.dataset.row;v.rows[r]=+el.value;selected=+el.value;
   for(let j of Object.keys(v))if(j.startsWith('row'+r+'-'))delete v[j];
   update(true);return
  }
  if(!key)return;
  v[key]=el.value;
  if(key==='from'&&el.value&&(!v.to||v.to<=el.value)) v.to=shiftDay(el.value,m==='rent'?1:2);
  if(el.tagName==='SELECT'||el.type==='date'){
    update(true);$('[data-k="'+key+'"]')?.focus({preventScroll:true})
  }else update()
 };
 f.onclick=e=>{
  const target=e.target.closest('button');if(!target)return;
  if(target.hasAttribute('data-add')){v.rows.push(selected);update(true);$$('.line').at(-1).scrollIntoView({block:'center'})}
  if(target.hasAttribute('data-del')){
   let d=+target.dataset.del;
   v.rows.splice(d,1);
   Object.keys(v).filter(k=>k.startsWith('row')).sort().forEach(k=>{
    const j=Number(k.slice(3,4));if(j>=d){if(j>d)v['row'+(j-1)+k.slice(4)]=v[k];delete v[k]}
   });
   selected=v.rows.at(-1);update(true)
  }
 };
 $('.close').onclick=()=>$('dialog').close();
 $('#edit').onclick=()=>{$('dialog').close();goOrder()};
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent=t('Скопировано~Көшірілді')}
  catch{let range=document.createRange();range.selectNodeContents($('pre'));const a=window.getSelection();a.removeAllRanges();a.addRange(range);$('#copy').textContent=t('Текст выделен~Мәтін таңдалды')}
 };
 observer?.disconnect();
 observer=new IntersectionObserver(entries=>{for(const item of entries)item.target.dataset.seen=item.isIntersecting?'yes':'no';$('#dock').hidden=$('.work').dataset.seen!=='yes'||$('aside').dataset.seen==='yes'},{rootMargin:'-70px 0px -70px'});
 observer.observe($('.work'));observer.observe($('aside'));
}
init();
