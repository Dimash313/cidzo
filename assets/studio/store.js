'use strict';
const cfg=JSON.parse(document.querySelector('#profile').textContent);
const {tag,mode,items}=cfg;
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const modal=$('dialog');
let kk=new URLSearchParams(location.search).get('lang')==='kk';
const tr=str=>str.split('|')[kk?1:0] || str.split('|')[0];
const tenge=n=>n.toLocaleString('ru-RU')+' ₸';
const nameOf=k=>tr(products[k][2]);
const portion=k=>products[k][3]+(/^\d+$/.test(products[k][3])?tr(' шт.| дана'):'');
const price=k=>products[k][4];
const inGroup=g=>items.filter(k=>products[k][1]===g);
const svg={
  arrow:'M4 12h16m-7-7 7 7-7 7',
  down:'M5 5l14 14H6m13 0V6',
  back:'M20 12H4m7-7-7 7 7 7',
  up:'M12 21V3m-7 7 7-7 7 7',
  bag:'M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3',
  close:'M5 5l14 14M5 19 19 5', menu:'M3 8h18M3 16h18',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  check:'m4 12 5 5L20 6',
  out:'M5 19 19 5H6m13 0v13'
};
const icon=k=>`<svg viewBox="0 0 24 24" class="icon" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${svg[k]}"/></svg>`;
const labelMenu=()=>tr('Меню|Мәзір');
const caption=()=>tr('фото для примера, в рабочей версии будут ваши|үлгі фото, сайтта сіздің суреттеріңіз болады');
const foodNote=()=>tr('Демо · цены, порции и состав примерные|Демо · бағасы, порциясы мен құрамы мысал ретінде көрсетілген');
const photosWithSizes=[214,216,282,273,291,262,205,203,221,232,303,184];
function image(n,label,hero=false) {
  const path='../assets/'+(n>=184?'studio/img/':'cafes/images/')+n;
  const small=photosWithSizes.includes(n);
  const img=`<img alt="${label}" src="${path}${small&&!hero?'m':''}.webp" decoding="async" ${hero?'fetchpriority="high"':'loading="lazy"'}>`;
  return small&&hero?`<picture><source media="(max-width:700px)" srcset="${path}m.webp">${img}</picture>`:img;
}
const figure=(n,label)=>`<figure>${image(n,label)}<figcaption>${caption()}</figcaption></figure>`;
const link=(id,title,style='primary')=>`<a href="#${id}" class="btn ${style}">${title}${icon('down')}</a>`;
const btn=(act,label,style='primary',extra='')=>`<button type="button" data-go="${act}" class="btn ${style}" ${extra}>${label}</button>`;
const tool=(act,label,symbol)=>`<button type="button" data-go="${act}" class="tool" aria-label="${tr(label)}">${icon(symbol)}</button>`;
const logo=()=>`<a href="#top" class="logo">${cfg.logo}${cfg.name}</a>`;
const isStay=['hotel','halls','kids'].includes(mode);
const timeFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Almaty',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
const now=()=>timeFormat.format(new Date()).split(' ');
const plusDay=date=>new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10);
const tomorrow=()=>plusDay(now()[0]);
const shortDate=date=>date.split('-').reverse().join('.');
const formats=()=>[tr('Доставка|Жеткізу'),tr('Самовывоз|Алып кету'),tr('В зале|Залда')];
function serviceHours(){
  const h=cfg.hours;
  if(!h)return '';
  const [a,b]=h.split('–');
  const t=now()[1];
  const open=a<b?t>=a&&t<b:t>=a||t<b;
  return `<span class="status ${open?'':'closed'}">${open?tr('Открыто|Ашық'):tr('Закрыто|Жабық')} · ${h}</span>`;
}
function fresh(){
  return {bag:{},method:isStay||mode==='lunch'?2:mode==='pickup'?1:0,zone:0,booking:false,space:0,
    date:'',time:'',until:'',name:'',guests:'2',kids:'5',host:'0',address:'',note:'',scheduled:false};
}
let state=fresh();
let slide=0,editor='bag',filter='all';
const zones=()=>[tr('Шелек|Шелек'),tr('Байсеит|Байсейіт'),tr('Масак|Масақ')];
const keys=()=>Object.keys(state.bag);
const count=()=>Object.values(state.bag).reduce((a,b)=>a+b,0);
const cost=()=>keys().reduce((s,k)=>s+state.bag[k]*price(k),0);
const fee=(amount=cost())=>state.method!==0||!amount?0:mode==='threshold'&&amount>=7000?0:mode==='zone'?[600,1100,1400][state.zone]:cfg.fee;
const total=()=>cost()+fee();
const hasOrder=()=>count()||state.booking;
const venue=()=>mode==='hotel'?[tr('Стандарт|Стандарт'),tr('Комфорт|Комфорт')]:[tr('Банкетный зал|Банкет залы'),tr('VIP-зал|VIP зал')];
const eventName=()=>mode==='kids'?tr('День рождения|Туған күн'):venue()[state.space];
const slides=()=>cfg.photos.map(n=>{
  const item=items.find(k=>products[k][0]===n);
  return item?nameOf(item):tr(({262:'Номер Стандарт|Стандарт бөлмесі',257:'Номер Комфорт|Комфорт бөлмесі',284:'Детская зона|Ойын алаңы',273:'Банкетный зал|Банкет залы',93:'VIP-зал|VIP зал',209:'Роллы|Ролдар'})[n]||cfg.kind);
});
function heroTitle(){
  const names={cho:'Cho Tam<br><em>Sushi</em>',akira:'Akira <em>Sushi</em>',nukas:'Nukas<br><em>Food</em>',king:'Sushi <em>King</em>',tez:'TEZ<em>FOOD</em>',day:'Day<em>Day</em>'};
  return names[tag]||cfg.name;
}
function ornament(){
  const ray='<svg viewBox="0 0 92 92" aria-hidden="true"><path d="M46 0Q47 45 92 46Q47 47 46 92Q44 47 0 46Q44 45 46 0Z" fill="currentColor"/></svg>';
  return `<div class="decor" aria-hidden="true"><i></i><i></i><i></i>${ray}${ray}</div>`;
}
function render(){
 document.documentElement.lang=kk?'kk':'ru';
 document.title=cfg.name+' · '+tr(cfg.city)+tr(' — демо-сайт CIDZO| — CIDZO демосайты');
 const menuFirst=['threshold','fee'].includes(mode);
 const first=tr(cfg.cta);
 const dishes=tr('Открыть меню|Мәзірді ашу');
 const menuLink=mode==='hotel'?tr('Еда к приезду|Келгенде ас ішу'):dishes;
 const feature=tr(cfg.label);
 const where=tr('Контакты|Байланыс');
 $('main').innerHTML=`
 <div id="top" class="ribbon">${tr('Демо-сайт CIDZO · не официальный сайт кафе|CIDZO демосайты · кафенің ресми сайты емес')}</div>
 <section class="hero">
   <div class="wrap cover">
    <header>${logo()}
     <nav id="nav"><a href="#menu">${labelMenu()}</a><a href="#feature">${feature}</a><a href="#contacts">${where}</a></nav>
     <button class="lang" data-go="lang" aria-label="${kk?'На русском':'Қазақша'}">${kk?'РУС':'ҚАЗ'}</button>
     <button data-go="bag" class="bag" aria-label="${tr('Корзина|Себет')}">${icon('bag')}<b class="qty">0</b></button>
     <button class="toggle" data-go="toggle" aria-expanded="false" aria-controls="nav" aria-label="${tr('Навигация|Бөлімдер')}">${icon('menu')}</button>
    </header>
    <div class="stage">
     <div class="lead">
      <div class="kicker">${tr(cfg.kind)} <i></i> ${tr(cfg.city)}</div>
      <h1>${heroTitle()}</h1>
      <p>${tr(cfg.pitch)}</p>
     </div>
     <div class="visual">
      <div class="shot">${image(cfg.photos[slide],slides()[slide],true)}</div>
      ${ornament()}
     </div>
     <div class="actions">${link(menuFirst?'menu':'feature',first)}${link(menuFirst?'feature':'menu',menuFirst?feature:menuLink,'outline')}</div>
    </div>
    <div class="deck">
     <div class="facts"><span>${icon('pin')} ${tr(cfg.city)}${cfg.place?' · '+tr(cfg.place):''}</span>${serviceHours()}</div>
     <div class="switch"><span aria-live="polite">${slides()[slide]}</span>${tool('prev','Назад|Артқа','back')}${tool('next','Далее|Алға','arrow')}</div>
    </div>
    <small class="credit">${caption()}</small>
   </div>
 </section>
 <section id="feature"><div class="wrap special">
  <div class="info"><span class="kicker">${feature}</span><h2>${tr(cfg.title)}</h2><p>${tr(cfg.about)}</p><small>${foodNote()}</small></div>
  <div class="widget"></div>
 </div></section>
 <section id="menu" class="wrap">
  <div class="sectionTitle"><h2>${labelMenu()}</h2><small>${foodNote()}</small></div>
  <div class="filters">${['all',...new Set(items.map(k=>products[k][1]))].map(g=>`<button data-go="filter" data-group="${g}" aria-pressed="${g===filter}">${g==='all'?tr('Всё|Барлығы'):tr(categories[g])}</button>`).join('')}</div>
  <div class="grid">${items.map(card).join('')}</div>
 </section>
 <footer id="contacts"><div class="wrap">
  <div>${logo()}<h2>${tr(cfg.city)}</h2>
   ${cfg.place?`<p>${tr(cfg.place)}</p>`:''}${serviceHours()}
   <a href="${cfg.insta}" target="_blank" rel="noopener noreferrer">Instagram · @${cfg.insta.split('/')[3]} ${icon('out')}</a>
  </div>
  <div class="fine">${tr('Демонстрация CIDZO. Это не официальный сайт заведения. Заказы, брони и данные из форм никуда не отправляются. Цены, фото и условия приведены для примера.|CIDZO демосы. Бұл мекеменің ресми сайты емес. Тапсырыстар, броньдар және формадағы деректер жіберілмейді. Бағалар, фотолар және шарттар үлгі ретінде берілген.')}
   <a href="#top">${tr('Наверх|Жоғары')} ${icon('up')}</a>
  </div>
 </div></footer>
 <div class="dock" hidden><button type="button" data-go="bag"></button></div>`;
 widget();
 refresh();
}
function card(k){
 const [pic,g,,,,line]=products[k];
 return `<article data-item="${k}" data-category="${g}" ${filter!=='all'&&filter!==g?'hidden':''}>
  ${figure(pic,nameOf(k))}<div class="body"><small>${portion(k)}</small><h3>${nameOf(k)}</h3><p>${tr(line)}</p>
  <div class="price"><b>${tenge(price(k))}</b><div class="step" data-step="${k}"></div></div></div>
 </article>`;
}
function stepper(k){
 const action=(sym,label)=>`<button data-go="${sym}" type="button" data-key="${k}" aria-label="${label} · ${nameOf(k)}">${icon(sym)}</button>`;
 return state.bag[k]?action('minus',tr('Убрать|Алу'))+`<output>${state.bag[k]}</output>`+action('plus',tr('Добавить|Қосу')):
 btn('plus',tr('В корзину|Себетке')+icon('plus'),'primary small',`data-key="${k}"`);
}
function meter(){
 let n=Math.max(0,7000-cost());
 return `<div class="meter"><b>${n?tr('До бесплатной доставки |Тегін жеткізуге дейін ')+tenge(n):tr('Бесплатная доставка|Жеткізу тегін')}</b>
  <progress max="7000" value="${Math.min(7000,cost())}"></progress></div>`;
}
function refresh(){
 $('.qty').textContent=count();
 all('[data-step]').forEach(el=>el.innerHTML=stepper(el.dataset.step));
 $('.dock').hidden=!hasOrder();
 $('.dock button').innerHTML=`${icon('bag')}<span>${state.booking?tr('Заявка|Өтінім'):tr('Корзина|Себет')} · ${count()}</span>
 <b>${count()?'≈ '+tenge(total()):eventName()}</b>${icon('arrow')}`;
 if(mode==='threshold')$('.widget .progress').innerHTML=meter();
 if(['fee','zone'].includes(mode)) showSample();
}
function bump(k,delta){
 const n=(state.bag[k]||0)+delta;
 if(n<=0)delete state.bag[k];
 else state.bag[k]=Math.min(99,n);
}
function picks(list,id,optional=false){
 return `<select id="${id}">${optional?`<option value="">${tr('Без добавки|Қоспаймын')}</option>`:''}${list.map(k=>`<option value="${k}">${nameOf(k)} · ${tenge(price(k))}</option>`).join('')}</select>`;
}
function zoneSelect(){
 return `<label>${tr('Населённый пункт|Елді мекен')}<select name="zone">${zones().map((z,i)=>`<option value="${i}" ${state.zone===i?'selected':''}>${z} · ${tenge([600,1100,1400][i])}</option>`).join('')}</select></label>`;
}
function showSample(){
 const food=price($('#sample').value);
 const charge=mode==='zone'?[600,1100,1400][state.zone]:cfg.fee;
 $('.sample').innerHTML=`<div>${tr('Доставка|Жеткізу')}<b>${tenge(charge)}</b></div>
 <div>${tr('Блюдо с доставкой|Жеткізумен бірге')}<b>≈ ${tenge(food+charge)}</b></div>`;
}
function widget(){
 const target=$('.widget');
 const toCart=tr('В корзину|Себетке');
 if(isStay){
  let photos=mode==='hotel'?[262,257]:mode==='kids'?[284,282]:[273,93];
  target.innerHTML=`<div class="spaces">${photos.map((n,i)=>{
   const title=mode==='kids'?[tr('Игровая зона|Ойын алаңы'),tr('Праздничный стол|Мерекелік дастарқан')][i]:venue()[i];
   return `<div>${figure(n,title)}<h3>${title}</h3>${mode==='kids'?'':btn('book',tr('Выбрать|Таңдау')+icon('arrow'),'primary small',`data-choice="${i}"`)}</div>`;
  }).join('')}</div>${mode==='kids'?btn('book',tr('Заявка на праздник|Мерекеге өтінім')+icon('arrow')):''}`;
 }else if(mode==='threshold'){
  target.innerHTML=`<div class="progress"></div>${['tobiko','lemon'].map(k=>`<div class="quick"><span>${nameOf(k)}<small>${tenge(price(k))}</small></span><div data-step="${k}" class="step"></div></div>`).join('')}`;
 }else if(mode==='zone'||mode==='fee'){
  target.innerHTML=`${mode==='zone'?zoneSelect():''}<label>${tr('Выберите блюдо|Тағам таңдаңыз')}${picks(items,'sample')}</label><div class="sample"></div>${btn('sample',toCart+icon('plus'))}`;
 }else if(['combo','mix','lunch'].includes(mode)){
  const groups={combo:['burger','boba'],mix:['sets','pizza'],lunch:['main','salad','bakery','drinks']}[mode];
  target.innerHTML=`<div class="builder">${groups.map((g,i)=>`<label>${tr(categories[g])}${picks(inGroup(g),'pick'+i,mode==='lunch'&&i>0)}</label>`).join('')}</div>${btn('bundle','')}`;
  updateBundle();
 }else if(mode==='compare'){
  target.innerHTML=`<label>${tr('Сортировать|Сұрыптау')}<select id="sort"><option value="price">${tr('По цене|Бағасы бойынша')}</option><option value="pieces">${tr('По количеству|Дана саны бойынша')}</option><option value="unit">${tr('По цене за штуку|Бір дананың бағасы бойынша')}</option></select></label><div class="compare"></div>`;
  compare();
 }else{
  target.innerHTML=`<div class="plan"></div>${btn('plan',mode==='tomorrow'?tr('Назначить время|Уақыт белгілеу'):tr('Способ и время|Алу тәсілі мен уақыт'))}`;
  updatePlan();
 }
}
const picked=()=>all('.builder select').map(s=>s.value).filter(Boolean);
function updateBundle(){
 $('.widget [data-go=bundle]').innerHTML=tr('В корзину|Себетке')+' · '+tenge(picked().reduce((v,k)=>v+price(k),0))+icon('plus');
}
function updatePlan(){
 if(!$('.plan'))return;
 $('.plan').textContent=state.scheduled?formats()[state.method]+' · '+shortDate(state.date)+' · '+state.time:
 mode==='tomorrow'?tr('Завтра|Ертең')+' · '+shortDate(tomorrow()):formats().slice(0,2).join(' / ');
}
function compare(){
 const pcs=k=>Number(products[k][3]);
 const unit=k=>price(k)/pcs(k);
 const get={price,pieces:pcs,unit}[$('#sort').value];
 $('.compare').innerHTML=inGroup('sets').sort((a,b)=>get(a)-get(b)).map(k=>`<div class="quick"><div><strong>${nameOf(k)} · ${portion(k)}</strong><p>${tr(products[k][5])}</p>
 <b>${tenge(price(k))} · ≈ ${tenge(Math.round(unit(k)))}/${tr('шт.|дана')}</b></div><div data-step="${k}" class="step">${stepper(k)}</div></div>`).join('');
}

function sheet(title,html,back=''){
 modal.innerHTML=`<div class="sheetTop">${back?tool(back,'Назад|Артқа','back'):''}<h2 id="sheetTitle">${title}</h2>${tool('close','Закрыть|Жабу','close')}</div><div class="sheet">${html}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('.sheetTop [data-go=close]').focus({preventScroll:true});
}
function methodSelect(plan=false){
 if(state.booking)return '';
 return `<fieldset><legend>${tr('Как получить|Алу тәсілі')}</legend><div class="radios">${formats().slice(0,plan||mode==='pickup'?2:3).map((f,i)=>`<label><input type="radio" name="method" value="${i}" ${state.method===i?'checked':''}>${f}</label>`).join('')}</div></fieldset>
 ${mode==='zone'?`<div class="zone">${zoneSelect()}<small>${tr('Зоны и тарифы примерные|Аймақтар мен тарифтер мысал үшін')}</small></div>`:''}`;
}
function bill(){
 if(!count())return '';
 const delivery=state.method===0;
 return `${mode==='threshold'&&delivery?meter():''}
 <div class="line">${tr('Блюда|Тағамдар')}<b>${tenge(cost())}</b></div>
 ${delivery?`<div class="line">${tr('Доставка|Жеткізу')}${mode==='zone'?' · '+zones()[state.zone]:''}<b>${tenge(fee())}</b></div>`:''}
 <div class="line sum">${state.booking?tr('Еда к приезду|Тағамдар сомасы'):tr('Итого|Барлығы')}<b>≈ ${tenge(total())}</b></div>
 <small>${tr('Цены примерные|Бағалар үлгі ретінде көрсетілген')}</small>`;
}
function syncMethod(){
 if($('.address')){
  $('.address').hidden=state.method!==0;
  $('.address input').disabled=state.method!==0;
 }
 if($('.zone'))$('.zone').hidden=state.method!==0;
 if($('.bill'))$('.bill').innerHTML=bill();
 if($('.pickup'))$('.pickup').hidden=state.method!==1;
 refresh();
 updatePlan();
}
function cart(){
 editor='bag';
 const lines=keys().map(k=>`<div class="quick"><span>${nameOf(k)}<small>${tenge(price(k)*state.bag[k])}</small></span><div class="step" data-step="${k}">${stepper(k)}</div></div>`).join('');
 let drink='';
 if(mode==='combo'&&inGroup('burger').some(k=>state.bag[k])&&!inGroup('boba').some(k=>state.bag[k])){
  drink=`<div class="note">${tr('Добавить к бургеру?|Бургерге қосасыз ба?')}${inGroup('boba').map(k=>btn('plus',nameOf(k)+' + '+tenge(price(k)),'text',`data-key="${k}"`)).join('')}</div>`;
 }
 const booking=state.booking?`<div class="note">${eventName()} ${btn('removeBooking',tr('Убрать бронь|Броньды алып тастау'),'text')}</div>`:'';
 const bookOption=isStay&&!state.booking?btn('feature',tr('Добавить бронь|Бронь қосу'),'outline'):'';
 sheet(tr('Корзина|Себет'),hasOrder()?`${lines}${drink}${booking}
 ${methodSelect()}${state.scheduled?`<p>${shortDate(state.date)} · ${state.time}</p>`:''}
 <div class="bill">${bill()}</div>${btn('checkout',tr('Оформить|Рәсімдеу')+icon('arrow'))}
 ${bookOption}${btn('menu',tr('Добавить блюда|Тағам қосу'),'text')}`:
 `<p>${tr('Выберите блюда в меню.|Мәзірден тағам таңдаңыз.')}</p>${btn('menu',labelMenu())}${bookOption}`);
 syncMethod();
}
function bookingFields(){
 const number=(name,label,min)=>`<label>${tr(label)}<input name="${name}" type="number" min="${min}" max="999" inputmode="numeric" required></label>`;
 const guest=number('guests',mode==='kids'?'Взрослых|Ересектер':'Гостей|Қонақ саны',1);
 if(mode==='kids')return `<div class="pair">${guest}${number('kids','Детей|Балалар',1)}</div><label>${tr('Нужен аниматор?|Аниматор қажет пе?')}<select name="host"><option value="0">${tr('Нет|Жоқ')}</option><option value="1">${tr('Да|Иә')}</option></select></label>`;
 return `<div class="pair"><label>${mode==='hotel'?tr('Номер|Бөлме'):tr('Зал|Зал')}<select name="space">${venue().map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>${guest}</div>`;
}
function timing(){
 const [d,t]=now();
 const [a,b]=cfg.hours?cfg.hours.split('–'):['00:00','00:00'];
 const close=b==='00:00'?'23:59':b;
 const overnight=a>close;
 let first=d;
 if((!overnight && t>=close)||t>='23:59')first=tomorrow();
 if(mode==='tomorrow'&&(editor==='plan'||state.scheduled))first=tomorrow();
 if(!state.date || state.date<first){
  state.date=first;
  state.time='';
 }
 const min=first===d&&state.date===d?t:'00:00';
 const start=overnight?'00:00':a;
 const lower=min>start?min:start;
 const max=overnight?'23:59':close;
 const invalid=time=>time<lower||time>max||(overnight&&time>close&&time<a);
 if(!state.time||invalid(state.time)){
  let hour=Number(lower.slice(0,2))+1;
  let suggestion=(hour>23?'23:59':String(hour).padStart(2,'0')+':00');
  if(state.date>d&&lower<'12:00')suggestion='12:00';
  state.time=invalid(suggestion)?(overnight&&lower<a?a:lower):suggestion;
 }
 return {first,lower,max,invalid};
}
function checkout(plan=false){
 editor=plan?'plan':'checkout';
 const stay=state.booking;
 const room=stay&&mode==='hotel';
 const time=timing();
 const title=plan?tr(cfg.label):stay?tr('Бронирование|Бронь жасау'):tr('Ваш заказ|Тапсырыс');
 const hint=tr('Демо. Введите вымышленные данные. Заявка не отправится.|Демо. Ойдан шығарылған деректерді енгізіңіз. Өтінім жіберілмейді.')+
   (room?tr(' Стоимость номера и наличие подтверждает гостиница.| Бөлменің бағасы мен бос орынды қонақүй растайды.'):'');
 sheet(title,`<form autocomplete="off" method="dialog"><small>${hint}</small>
 ${stay?bookingFields():methodSelect(plan)}
 <div class="pair"><label>${room?tr('Заезд|Келу күні'):tr('Дата|Күні')}<input type="date" name="date" min="${time.first}" required></label>
 <label>${tr('Время|Уақыт')}<input type="time" name="time" min="${time.lower}" max="${time.max}" required></label></div>
 ${room?`<label>${tr('Выезд|Шығу күні')}<input type="date" name="until" required></label>`:''}
 <small>${tr('Местное время|Жергілікті уақыт')}${cfg.hours?' · '+cfg.hours:''}</small>
 ${cfg.place?`<p class="pickup">${tr(cfg.place)}</p>`:''}
 ${plan?'':`<label class="address">${tr('Адрес доставки|Жеткізу мекенжайы')}<input name="address" required pattern=".*\\S.*" maxlength="160"></label>
 <label>${tr('Имя|Атыңыз')}<input name="name" required pattern=".*\\S.*" maxlength="50"></label>
 <label>${tr('Пожелания|Тілектер')}<textarea rows="2" name="note" maxlength="300"></textarea></label>
 <div class="bill">${bill()}</div>
 ${stay?btn('menu',tr('Добавить блюда|Тағам қосу'),'outline'):''}`}
 <button type="submit" class="btn primary">${plan?(count()?tr('К корзине|Себетке'):tr('Выбрать блюда|Тағам таңдау')):tr('Проверить заявку|Өтінімді тексеру')}${icon('arrow')}</button></form>`,plan?'':'bag');
 for(const el of all('form [name]:not([type=radio])'))el.value=state[el.name];
 setDates();
 syncMethod();
}
function setDates(){
 const fields=$('form').elements;
 if(!fields.date.value)return;
 if(fields.until){
  fields.until.min=plusDay(fields.date.value);
  if(!state.until||state.until<fields.until.min)fields.until.value=state.until=fields.until.min;
 }
 const times=timing();
 fields.time.min=times.lower;
 fields.time.max=times.max;
 if(fields.time.value && times.invalid(fields.time.value))fields.time.value=state.time;
 fields.time.setCustomValidity('');
}
function preview(){
 const lines=[tr('ДЕМО · без отправки|ДЕМО · жіберілмейді'),cfg.name+' · '+tr(cfg.city),
 state.booking?eventName():formats()[state.method],shortDate(state.date)+' · '+state.time];
 if(state.booking){
  if(mode==='hotel')lines.push(tr('Выезд|Шығу күні')+' · '+shortDate(state.until));
  lines.push(tr('Гостей|Қонақтар')+' · '+(Number(state.guests)+(mode==='kids'?Number(state.kids):0)));
  if(mode==='kids')lines.push(tr('Детей|Балалар')+' · '+state.kids,tr('Аниматор|Аниматор')+' · '+(state.host==='1'?tr('Да|Иә'):tr('Нет|Жоқ')));
 }
 if(state.method===0)lines.push((mode==='zone'?zones()[state.zone]+', ':'')+state.address.trim());
 lines.push('',...keys().map(k=>nameOf(k)+' × '+state.bag[k]+' — '+tenge(price(k)*state.bag[k])));
 if(count()){
  if(state.method===0)lines.push(tr('Доставка|Жеткізу')+' — '+tenge(fee()));
  lines.push((state.booking?tr('Еда|Тағамдар'):tr('Итого|Барлығы'))+' ≈ '+tenge(total()));
 }
 lines.push('',state.name.trim(),state.note.trim());
 sheet(tr('Предпросмотр|Алдын ала қарау'),`<small>${tr('Пример сообщения в WhatsApp. Никому не отправлено.|WhatsApp хабарламасының үлгісі. Ешкімге жіберілмеді.')}</small>
 <div class="summary"></div>${btn('finish',tr('Завершить демо|Демоны аяқтау')+icon('check'))}${btn('checkout',tr('Изменить|Өзгерту'),'text')}`,'checkout');
 $('.summary').textContent=lines.join('\n');
}
modal.addEventListener('submit',e=>{
 e.preventDefault();
 const f=e.target.elements;
 const time=timing();
 f.date.min=time.first;
 f.time.setCustomValidity(time.invalid(f.time.value)?tr('Укажите время работы кафе|Кафенің жұмыс уақытын таңдаңыз'):'');
 if(!e.target.reportValidity())return;
 state.date=f.date.value;
 state.time=f.time.value;
 state.scheduled=true;
 if(editor==='plan'){
  updatePlan();
  if(count())cart();else navigate('menu');
 }else preview();
});
document.addEventListener('input',e=>{
 const {name,value}=e.target;
 if(!name||!Object.hasOwn(state,name))return;
 state[name]=['zone','space','method'].includes(name)?Number(value):value;
 if(name==='method'||name==='zone'){
  all('[name=zone]').forEach(el=>el.value=state.zone);
  syncMethod();
 }
 if(name==='date'&&value>=e.target.min)setDates();
 if(name==='time')e.target.setCustomValidity('');
});
document.addEventListener('change',e=>{
 if(e.target.closest('.builder'))updateBundle();
 if(e.target.id==='sample')showSample();
 if(e.target.id==='sort')compare();
});

function selectGroup(group,scroll){
 filter=group;
 all('[data-category]').forEach(card=>card.hidden=group!=='all'&&card.dataset.category!==group);
 all('[data-group]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.group===group));
 if(scroll&&$('.filters').getBoundingClientRect().top<=1)$('.grid').scrollIntoView();
}
function navigate(id){
 modal.close();
 if(id==='menu')selectGroup('all',false);
 $('#'+id).scrollIntoView();
}
function nav(open){
 const button=$('.toggle');
 button.setAttribute('aria-expanded',open);
 button.innerHTML=icon(open?'close':'menu');
 $('#nav').classList.toggle('open',open);
}
function change(k,by,button){
 const inCart=modal.contains(button);
 const oldStep=button.parentElement;
 const top=modal.scrollTop;
 bump(k,by);
 refresh();
 if(inCart){
   cart();modal.scrollTop=top;
   modal.querySelector('[data-key="'+k+'"][data-go="'+button.dataset.go+'"]')?.focus({preventScroll:true});
 }else oldStep.querySelector('[data-go="'+button.dataset.go+'"]')?.focus({preventScroll:true});
}
function rotate(by){
 slide=(slide+by+3)%3;
 $('.shot').innerHTML=image(cfg.photos[slide],slides()[slide],true);
 $('.switch span').textContent=slides()[slide];
}
const actions={
 toggle:()=>nav(!$('#nav').classList.contains('open')),
 lang:()=>{
  kk=!kk;
  const url=new URL(location.href);
  if(kk)url.searchParams.set('lang','kk');else url.searchParams.delete('lang');
  history.replaceState(null,'',url);
  render();
 },
 filter:button=>selectGroup(button.dataset.group,true),
 prev:()=>rotate(-1),next:()=>rotate(1),close:()=>modal.close(),
 menu:()=>navigate('menu'),feature:()=>navigate('feature'),bag:cart,
 plus:button=>change(button.dataset.key,1,button),
 minus:button=>change(button.dataset.key,-1,button),
 sample:()=>{state.method=0;bump($('#sample').value,1);refresh();cart()},
 bundle:()=>{picked().forEach(k=>bump(k,1));refresh();cart()},
 checkout:()=>checkout(),
 plan:()=>{
  if(mode==='tomorrow'&&!state.scheduled){state.date=tomorrow();state.time='12:00'}
  if(state.method===2)state.method=1;
  checkout(true);
 },
 book:button=>{
   state.booking=true;state.space=Number(button.dataset.choice||0);state.method=2;
   if(!state.date)state.date=tomorrow();
   checkout();
 },
 removeBooking:()=>{state.booking=false;state.scheduled=false;state.date='';refresh();cart()},
 finish:()=>{
   state=fresh();
   all('[name=zone]').forEach(el=>el.value=0);
   refresh();updatePlan();
   sheet(tr('Готово|Дайын'),`<p>${tr('Это демо. Ничего не отправлено, заказ и данные очищены.|Бұл демо. Ештеңе жіберілген жоқ. Деректер мен тапсырыс өшірілді.')}</p>${btn('close',tr('Вернуться на сайт|Сайтқа оралу'))}`);
 }
};
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-go]');
 if($('#nav').classList.contains('open')&&button?.dataset.go!=='toggle')nav(false);
 if(e.target===modal&&e.clientY<modal.getBoundingClientRect().top)modal.close();
 if(button)actions[button.dataset.go](button);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#nav').classList.contains('open')){
  nav(false);$('.toggle').focus();
 }
});
render();
setInterval(()=>{
 if(cfg.hours)all('.status').forEach(el=>el.outerHTML=serviceHours());
},60000);
