'use strict';
const $ = (query, root=document) => root.querySelector(query);
const P = JSON.parse($('#profile').textContent);
const {id, items, cats, mode} = P, keys = Object.keys(items), hero = keys[0];
const root = document.documentElement;
const money = n => Math.round(n).toLocaleString('ru')+' ₸';
const params = new URLSearchParams(location.search);
let kk = params.get('lang')==='kk', slide=0, filter='all', cart=[];
const tr = s => String(s).split('/')[Number(kk)] ?? String(s).split('/')[0];
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pic = (k,big=false) => '../assets/showcase/food/'+items[k][0]+(big?'b':'')+'.webp';
const title = k=>tr(items[k][2]);
const group = k=>items[k][1];
const price = k=>items[k][4];
const portion = k => tr(items[k][3])+(/^\d+$/.test(items[k][3])?tr(' шт./ дана'):'');
const of = (...groups)=>keys.filter(k=>groups.includes(group(k)));
const family = (...modes)=>modes.includes(mode);
const marks={
 bag:'M4 7h16l1 14H3L4 7zM8 9V6a4 4 0 0 1 8 0v3',
 menu:'M2 7h20M7 16h15',close:'M4 4l16 16M20 4L4 20',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 arrow:'M3 12h18m-8-8 8 8-8 8',left:'M21 12H3m8-8-8 8 8 8',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',tick:'M3 12l6 6L21 5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2'
};
const icon = mark=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${marks[mark]}"/></svg>`;
function decoration(){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const paths={
  smile:'<circle cx="60" cy="60" r="53"/><path d="M26 65Q60 122 94 65M44 34v14M76 34v14" stroke-width="8"/>',
  petals:repeat(8,i=>`<ellipse rx="12" ry="26" cx="60" cy="32" transform="rotate(${45*i} 60 60)"/>`),
  rays:repeat(13,i=>`<path d="M60 9v29" stroke-width="6" transform="rotate(${i*360/13} 60 60)"/>`),
  sun:'<circle cx="60" cy="60" r="48" fill="currentColor" stroke="none"/>',
  wave:repeat(5,i=>`<path d="M6 ${28+i*15}q12 -14 27 0t27 0 27 0 27 0" />`),
  ink:'<path stroke-width="10" d="M99 87C46 155 -33 35 55 14C107 2 129 100 61 97C20 95 10 33 70 21"/>',
  heat:repeat(3,i=>`<path d="M${26+i*32} 100q-17 -26 0 -44t0 -40" stroke-width="6"/>`),
  peaks:'<path d="M6 90L41 30 76 90H6ZM54 51l18-32 42 71H76L54 51"/>',
  rings:repeat(5,i=>`<circle cx="60" cy="60" r="${17+9*i}"/>`),
  lines:repeat(5,i=>`<path d="M${6+i*15} 100l45 -80" stroke-width="7"/>`),
  grain:'<path d="M60 113V30M60 81Q20 81 20 46Q60 46 60 81M60 99Q100 99 100 64Q60 64 60 99M60 52Q33 32 60 7Q87 32 60 52"/>'
 };
 return `<svg class="motif" viewBox="0 0 120 120" aria-hidden="true" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none">${paths[P.motif]}</svg>`;
}
const inKZ=()=>new Date(Date.now()+18000000);
function day(delta=0){return new Date(+inKZ()+delta*86400000).toISOString().slice(0,10)}
const minutes=t=>Number(t.split(':')[0])*60+Number(t.split(':')[1]);
function openAt(hour,hours){
 if(!hours.includes('–'))return true;
 const [a,b]=hours.split('–').map(minutes),t=minutes(hour);
 return a<b?t>=a&&t<b:t>=a||t<b;
}
const when=()=>inKZ().toISOString().slice(11,16);
const shift=(t,d)=>new Date((minutes(t)+d)*60000).toISOString().slice(11,16);
const sunday=t=>new Date(t+'T12:00:00Z').getUTCDay()===0;
const nextValid=t=>mode==='box'&&sunday(t)?new Date(+new Date(t)+86400000).toISOString().slice(0,10):t;
const takeOnly=family('box','branch'), shipOnly=mode==='tomorrow';
const delay=mode==='express'?75:mode==='bento'?30:45;
const lead=family('event','guests','cake','banquet')?2:0;
function schedule(ahead=0){
 const now=when(), next=shift(now,delay), hours=work();
 let plus=ahead||Number(next<now);
 if(!ahead&&!openAt(next,hours)){
  const start=hours.slice(0,5);
  if(next>start)plus++;
  return {date:nextValid(day(plus)),time:shift(start,30)};
 }
 return {date:nextValid(day(plus)),time:ahead?(hours.includes('–')?shift(hours.slice(0,5),120):'12:00'):next};
}
const zones= id===19?[['Тобыл',0],['Мичурина/Мичурин',800],['Заречный',500],['Костанай/Қостанай',1000]]:
 id===3?[['Есик/Есік',500],['Турген/Түрген',1200],['Шелек',2500]]:[['Центр/Орталық',500],['Окраина/Шет аймақ',700]];
const branches=['1-й мкр. · 09:00–00:00/1-шағынаудан · 09:00–00:00','3-й мкр. · 09:00–23:00/3-шағынаудан · 09:00–23:00'];
const work=()=>mode==='branch'&&S.branch?'09:00–23:00':P.hours;
const limited=k=>mode==='branch'&&((S.branch===0&&k==='red')||(S.branch===1&&k==='summer'));
const threshold=({4:5000,10:4000,25:4000,32:3000,35:3000,36:10000})[id];
const newState=()=>({
 branch:0,zone:0,method:takeOnly||family('pickup','map','barista','cake','cafe','metro','event','guests','bento','berries','banquet','stay')?'take':'ship',
 tab:0, people:4, size:1, milk:0, hot:0, sauce:0, extra:false, bday:false, count:1,
 note:'', occasion:0, filling:0,weight:1, budget:12000,address:'',door:'',bell:'',request:'',showName:'',
 start:day(1),end:day(2),...schedule(mode==='tomorrow'?1:lead)
});
let S={branch:0};
S=newState();
if(mode==='cake')Object.assign(S,schedule());
const subTotal=()=>cart.reduce((t,c)=>t+c.price*c.qty,0);
function total(amount){
 const pickup=S.method==='take', discount=Math.round(amount*((mode==='pickup'&&pickup)||(mode==='birthday'&&S.bday)?.10:0));
 const night=mode==='night'&&(S.time>='23:00'||S.time<'04:00');
 const free=threshold&&!night&&amount>=threshold;
 const fee=pickup||free?0:mode==='zone'?zones[S.zone][1]:night?1000:600;
 return {discount,fee,night,all:amount-discount+fee};
}
function hoursText(){
 return work()==='-'?tr('По договорённости/Келісім бойынша'):work()==='24'?'24/7':(mode==='box'?tr('Пн–сб · /Дс–сб · '):'')+work();
}
const caption=()=>tr('Фото для примера, в рабочей версии будут ваши/Сурет үлгі ретінде берілген, дайын сайтта өз суреттеріңіз болады');
function image(k,large=false){
 const responsive=large&&P.large.includes(items[k][0])?`srcset="${pic(k)} 840w, ${pic(k,true)} 1600w" sizes="(max-width:760px) 100vw, ${root.classList.contains('bleed')?100:55}vw"`:'';
 return `<img src="${pic(k)}" alt="${esc(title(k))}" ${responsive} ${large?'fetchpriority="high"':'loading="lazy"'}>`;
}
function wordmark(){
 return tr(P.title).split('~').map(s=>`<span class="line">${s.split('*').map((w,i)=>i%2?'<em>'+esc(w)+'</em>':'<span>'+esc(w)+'</span>').join('')}</span>`).join('');
}
function fit(){
 const h=$('h1');
 h.style.removeProperty('font-size');
 const max=Math.max(...Array.from(h.children).map(el=>el.getBoundingClientRect().width));
 if(max>h.clientWidth*.975)h.style.fontSize=(parseFloat(getComputedStyle(h).fontSize)*h.clientWidth*.97/max)+'px';
}
function brand(){
 return `<a class="logo" href="#top"><img src="${P.logo}" alt=""><strong>${esc(tr(P.name))}<small>${tr(P.city)}</small></strong></a>`;
}
function nav(){
 return `<a href="#menu">${tr('Меню/Мәзір')}</a><a href="#special">${tr(P.cta)}</a><a href="#contacts">${tr('Контакты/Байланыс')}</a>`;
}
const mapLink=()=>P.place?`<a class="map" href="https://2gis.kz/search/${encodeURIComponent(tr(P.city)+' '+tr(P.place).split(' · ')[0])}" rel="noopener noreferrer" target="_blank">${icon('pin')}${tr(P.place)} ↗</a>`:'';
const label=(action,name,body)=>`<button type="button" aria-label="${tr(name)}" data-do="${action}">${body}</button>`;
function heroPhoto(){
 const k=keys[slide];
 $('#photo').innerHTML=image(k,true);
 $('#slideName').innerHTML=`<span>0${slide+1} / 03</span><strong>${title(k)}</strong>`;
}
function render(){
 root.lang=kk?'kk':'ru';
 document.body.innerHTML=`<div id="top" class="top">
 <div class="demo">${tr('Демо-сайт CIDZO · не официальный сайт кафе/CIDZO демосайты · дәмхананың ресми сайты емес')}</div>
 <header class="wrap">${brand()}<nav>${nav()}</nav>
 <div class="tools"><button class="lang" data-do="lang">${kk?'РУС':'ҚАЗ'}</button>
 ${label('cart','Корзина/Себет',icon('bag')+'<b data-count>0</b>')}
 <span class="mobile">${label('nav','Навигация/Навигация',icon('menu'))}</span></div>
 <div class="links" hidden>${nav()}</div></header>
 <main class="hero wrap">
 <div class="copy">
 <div class="kicker"><i></i>${tr(P.category)} · ${tr(P.city)}</div>
 <h1>${wordmark()}</h1><p>${tr(P.intro)}</p>
 </div>
 <div class="actions"><a class="button" href="#menu">${tr('Смотреть меню/Мәзірді ашу')}${icon('arrow')}</a>
 <a class="secondary" href="#special">${tr(P.cta)}</a></div>
 <div class="art"><div class="photo" id="photo"></div>${decoration()}</div>
 <div class="slides"><div id="slideName" aria-live="polite"></div><div class="arrows">${label('prev','Назад/Артқа',icon('left'))}${label('next','Далее/Келесі',icon('arrow'))}</div></div>
 <div class="detail"><span>${icon('clock')}<b id="hours">${hoursText()}</b></span><span>${icon('pin')}${tr(P.place||P.city)}</span></div>
 <small class="caption">${caption()}</small>
 </main></div>
 <section id="special" class="wrap section"><div class="studio"><div class="still"></div>
 <div class="builder"><div class="kicker"><i></i>${tr(P.name)}</div><h2>${tr(P.cta)}</h2>
 <small class="terms">${tr('Цены и условия для примера/Бағалар мен шарттар үлгі ретінде берілген')}</small><div id="choices"></div><div id="result" aria-live="polite"></div></div></div></section>
 <section id="menu" class="wrap section"><div class="head"><h2>${tr('Меню/Мәзір')}</h2><p>${tr('Пример меню. Цены, часы работы и условия для демонстрации./Мәзір, бағалар, жұмыс уақыты мен шарттар үлгі ретінде берілген.')}</p></div>
 <div class="filters"></div><div class="grid"></div></section>
 <footer id="contacts"><div class="wrap">${brand()}<div class="facts"><b>${tr(P.city)}</b><span id="work">${hoursText()}</span>${mapLink()}</div>
 <a class="secondary" href="${P.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
 <p>${tr('Демонстрационный сайт CIDZO. Заказы и оплату не принимаем. Информацию уточняйте в профиле заведения./CIDZO демосайты. Тапсырыс пен төлем қабылданбайды. Ақпаратты мекеменің парақшасынан нақтылаңыз.')} <a href="../assets/showcase/sources.md">${tr('Источники/Дереккөздер')}</a></p></div></footer>
 <button class="button floating" data-do="cart" hidden></button>
 <dialog aria-labelledby="cartTitle"><div class="sheet"></div></dialog>`;
 heroPhoto();fit();build();menu();updateCart();
}

function control(key,name,body,wide=false){
 return `<label class="${wide?'wide':''}"><span>${tr(name)}</span>${body}</label>`;
}
function select(key,name,options,wide=false){
 return control(key,name,`<select data-field="${key}">${options.map((op,i)=>{
 const [v,t]=Array.isArray(op)?op:[i,op];
 return `<option value="${v}" ${String(S[key])===String(v)?'selected':''}>${esc(tr(t))}</option>`;
 }).join('')}</select>`,wide);
}
function field(key,name,type='text',attrs=''){
 return control(key,name,`<input type="${type}" data-field="${key}" value="${esc(S[key])}" ${attrs}>`,type==='text');
}
const num=(key,name,limit=20,min=1)=>field(key,name,'number',`min="${min}" max="${limit}" step="1"`);
const check=(key,name)=>`<label class="wide check"><input type="checkbox" data-field="${key}" ${S[key]?'checked':''}>${tr(name)}</label>`;
const note=(s)=>`<p class="hint wide">${tr(s)}</p>`;
const people=(min=1,max=60)=>num('people','Гостей/Қонақ саны',max,min);
const personal=()=>field('note','Надпись до 36 символов/Жазу, 36 таңбаға дейін','text','maxlength="36"');
const birthday=()=>check('bday','Праздную день рождения/Туған күнімді тойлаймын');
function method(){
 if(shipOnly||takeOnly)return note(shipOnly?'Только доставка/Тек жеткізу':'Самовывоз/Алып кету');
 return select('method','Как получить/Алу жолы',[['ship','Доставка/Жеткізу'],['take','Самовывоз/Алып кету']],true);
}
const chooseZone=()=>select('zone','Куда привезти/Қайда жеткіземіз',zones.map(([n,c])=>tr(n)+' · '+money(c)),true);
const chooseBranch=()=>select('branch','Кондитерская/Кондитерлік дүкен',branches,true);
const today=()=>nextValid(day(0));
const dates=(min=today())=>field('date','Дата/Күні','date',`min="${min}"`)+field('time','К какому часу/Қай уақытқа','time','required');
const details=()=>field('door','Подъезд/Кіреберіс','text','maxlength="8"')+field('bell','Домофон','text','maxlength="16"');
const kit=(key,n=1,info='',cost=price(key),minDay='')=>({key,qty:n,info,price:cost,minDay});
const itemName=k=>title(k)+' · '+portion(k);
function configure(){
 let html='',lines=[],explanation='',action='',featured=hero;
 const hint=s=>explanation+=note(s);
 function pick(key,label,arr,wide=true){
  arr=arr.filter(k=>k in items&&!limited(k));
  if(!arr.includes(S[key])) S[key]=arr[0];
  html+=select(key,label,arr.map(k=>[k,itemName(k)]),wide);
  return S[key];
 }
 function addGroup(key,groups,qty=1){
  const k=pick(key,cats[groups[0]],of(...groups));lines.push(kit(k,qty));return k;
 }
 const tabs=options=>html+=`<div class="switch wide">${options.map((o,i)=>`<button data-do="tab" data-v="${i}" aria-pressed="${i===S.tab}">${tr(o)}</button>`).join('')}</div>`;
 const customCake=()=>{
  const k=pick('cake','Оформление/Безендіру',of('cakes'));
  const min=nextValid(day(id===18?1:2));
  if(S.date<min)S.date=min;
  const filling=['Шоколад','Ваниль','Ягоды/Жидек'],occ=['День рождения/Туған күн','Свадьба/Үйлену тойы','Семейный ужин/Отбасылық кеш'];
  if(mode==='event')html+=select('occasion','Повод/Себеп',occ,true);
  const kg=k==='bento'?.45:Math.max(parseFloat(items[k][3]),family('guests','banquet')?Math.ceil(S.people*.15*2)/2:S.weight);
  if(mode==='guests'||id===2)html+=people(1,100);
  if(k!=='bento'&&!family('guests','banquet')){
   const lo=parseFloat(items[k][3]);S.weight=Math.max(S.weight,lo);
   html+=select('weight','Вес, кг/Салмағы, кг',Array.from({length:11-lo},(_,i)=>[i+lo,String(i+lo)]));
  }
  html+=select('filling','Начинка/Салмасы',filling)+personal()+dates(min);
  hint(kg+' '+tr('кг · около /кг · шамамен ')+Math.floor(kg/.15)+tr(' порций/ порция'));
  const info=[mode==='event'?tr(occ[S.occasion]):'',id===2?S.people+tr(' чел./ адам'):'',tr(filling[S.filling]),kg+' кг',S.note].filter(Boolean).join(' · ');
  lines.push(kit(k,1,info,k==='bento'?price(k):kg*price(k)/parseFloat(items[k][3]),min));
 };
 switch(mode){
 case 'cafe':case 'cake':case 'metro':case 'event':case 'guests':case 'banquet':
  if(mode==='banquet') html+=people(1,100);
  if(!family('event','guests'))tabs([mode==='banquet'?'Мини-десерты/Шағын десерттер':'С витрины/Витринадан','Торт на заказ/Тапсырысқа торт']);
  if(S.tab||family('event','guests'))customCake();
  else {
   const k=pick('dessert','Десерт',of('sweet','bakery'));
   const qty=mode==='banquet'?Math.ceil(2*S.people/(Number(items[k][3])||1)):1;
   lines.push(kit(k,qty));
   if(mode==='cafe')addGroup('cuppa',['coffee']);
   if(mode==='banquet')html+=dates();
   if(mode==='banquet')hint(tr('По 2 десерта на гостя. Порций в заказе — /Әр қонаққа 2 десерт. Тапсырыстағы порция саны — ')+qty);
   if(mode==='metro')hint(P.place);
  }break;
 case 'compare':case 'company':case 'weight':case 'pieces':case 'party':{
  if(mode!=='pieces')html+=people(1,20);
  if(mode==='compare')html+=select('budget','Бюджет/Бюджет',[5000,8000,12000,20000,50000].map(n=>[n,money(n)]));
  let sets=of('sets').sort((a,b)=>price(a)-price(b));
  const suits=sets.filter(k=>price(k)<=S.budget);
  if(mode==='compare'&&suits.length)sets=suits;
  if(mode==='compare'&&!suits.length)hint('В этом бюджете сетов нет. Ближайшие варианты ниже./Бұл сомаға сет жоқ. Жақын нұсқалар төменде.');
  if(mode==='company'&&!S.set)S.set=sets.find(k=>Number(items[k][3])>=S.people*6)||sets.at(-1);
  const k=pick('set','Выберите сет/Сет таңдаңыз',sets), count=Number(items[k][3]);
  lines=[kit(k)];
  if(family('party','company','pieces'))html+=dates();
  if(mode==='compare')hint(tr(items[k][5]));
  if(mode==='pieces'){
   const parts={mix:[6,6,6],big:[12,12,8],friends:[16,16,8],duo:[6,6,4],party:[8,8,4]}[k];
   hint(tr('Маки · /Маки · ')+parts[0]+'     +     '+tr('роллы · /ролдар · ')+parts[1]+'     +     '+tr('нигири · /нигири · ')+parts[2]+' = '+portion(k));
  }else{
   hint((mode==='weight'?count*32+' г · ':'')+tr('На человека ≈ /Бір адамға ≈ ')+(count/S.people).toFixed(1)+' '+tr('шт. · /дана · ')+money(price(k)/S.people));
   if(family('compare','weight'))html+=`<div class="compare wide">${sets.map(v=>`<button data-do="set" data-v="${v}" aria-pressed="${v===k}"><b>${title(v)}</b><small>${portion(v)} · ${mode==='weight'?Number(items[v][3])*32+' г':money(price(v))}</small><strong>${money(price(v)/S.people)} ${tr('на чел./адамға')}</strong></button>`).join('')}</div>`;
  }break;
 }
 case 'size':{
  const k=pick('pie','Пицца',of('pizza'));const cm=[25,30,35][S.size];
  html+=select('size','Диаметр/Диаметрі',['25 см','30 см','35 см'],true);
  hint('Белое тесто/Ақ қамыр');lines=[kit(k,1,cm+' см',Math.round(price(k)*cm/parseInt(items[k][3])/50)*50)];break;
 }
 case 'barista':{
  const k=pick('cuppa','Кофе',of('coffee'));
  const sizes=['250 мл','300 мл','400 мл'],milks=['Обычное/Кәдімгі','Овсяное +300 ₸/Сұлы +300 ₸','Кокосовое +400 ₸/Кокос +400 ₸'];
  html+=select('size','Объём/Көлемі',sizes)+select('milk','Молоко/Сүт',milks)+check('extra','Добавить круассан/Круассан қосу')+dates();
  lines=[kit(k,1,sizes[S.size]+' · '+tr(milks[S.milk]),price(k)+(parseInt(sizes[S.size])-parseInt(items[k][3]))*3+[0,300,400][S.milk])];
  if(S.extra)lines.push(kit('croiss'));
  if(id===43)html+=method();break;
 }
 case 'doner':{
  const k=pick('main','Донер',of('doner'));
  const sauces=['Чесночный/Сарымсақ','Сырный/Ірімшік','Томатный/Қызанақ'],heat=['Не острый/Ащы емес','Средний/Орташа','Острый/Ащы'];
  html+=select('sauce','Соус/Тұздық',sauces)+select('hot','Острота/Ащылығы',heat)+check('extra','Добавить сыр +250 ₸/Ірімшік қосу +250 ₸');
  lines=[kit(k,1,tr(sauces[S.sauce])+', '+tr(heat[S.hot])+(S.extra?tr(', сыр/, ірімшік'):''),price(k)+(S.extra?250:0))];
  if(id===41){lines.push(kit('fries'));addGroup('bev',['drinks']);html+=mapLink();}
  else html+=dates();break;
 }
 case 'stay':{
  tabs(['Номер/Бөлме','Обеды/Түскі ас']);
  if(!S.tab){
   S.people=Math.max(2,Math.min(4,S.people));
   S.start=S.start>=day()?S.start:day();
   const after=new Date(+new Date(S.start)+86400000).toISOString().slice(0,10);
   if(S.end<after)S.end=after;
   html+=people(2,4)+field('start','Заезд/Келу','date',`min="${day()}"`)+field('end','Выезд/Кету','date',`min="${after}"`);
   lines=[kit(S.people>2?'rooms':'room',Math.round((Date.parse(S.end)-Date.parse(S.start))/86400000),S.start+' — '+S.end+' · '+S.people+tr(' чел./ адам'))];
   hint('Свободные места нужно уточнить/Бос орынды нақтылау керек');
  }else{
   html+=num('count','Порций/Порция',100);
   addGroup('lunch',['main'],S.count);html+=dates();
  }break;
 }
 case 'bento':case 'berries':
  lines=[kit(mode==='berries'?pick('gift','Подарок/Сыйлық',['straw','bento','box']):'bento',1,S.note)];
  html+=personal();
  if(mode==='bento'){html+=check('extra','Добавить латте/Латте қосу');if(S.extra)lines.push(kit('latte'));}html+=dates();break;
 case 'box':{
  const k=pick('pack','Наполнение/Қорап құрамы',of('sweet','bakery'));
  html+=num('count','Порций/Порция',50)+dates();
  lines=[kit(k,S.count)];hint('По воскресеньям выходной/Жексенбі — демалыс');break;
 }
 case 'branch':
  html+=chooseBranch();addGroup('counter',['sweet','cakes']);html+=dates();break;
 case 'groups':
  html+=`<div class="wide groupLinks">${['pizza','rolls','burger','sides'].map(g=>`<a data-group="${g}" href="#menu">${g==='sides'?'Чикен':tr(cats[g])} ↗</a>`).join('')}</div>`;
  featured=hero;break;
 case 'pair':case 'combo':case 'family':case 'trio':case 'breakfast':case 'mix':{
  const list={pair:['rolls','pizza'],combo:['sides','pizza'],family:['pizza','sides','sets'],trio:['rolls','pizza','main'],breakfast:['breakfast','coffee'],mix:['sweet','pizza']}[mode];
  if(mode==='family')html+=people();
  list.forEach(g=>addGroup('mix'+g,mode==='mix'&&g==='pizza'?[g,'bakery']:[g]));
  if(mode==='family')hint(money(lines.reduce((a,l)=>a+l.price,0)/S.people)+tr(' на человека/ бір адамға'));
  if(mode==='trio')html+=mapLink();break;
 }


 default:{
  if(mode==='zone')html+=chooseZone();
  const k=pick('main','Выбор блюда/Тағам таңдау',keys);
  lines=[kit(k)];
  if(mode==='birthday')html+=people();
  if(mode==='pickup')html+=method();
  if(family('map','late','tomorrow','night','prepay'))html+=dates();
  if(mode==='map')html+=mapLink();
  if(mode==='late')hint('После полуночи укажите дату следующего дня/Түн ортасынан кейін келесі күнді таңдаңыз');
  if(mode==='door')html+=details();
  if(family('birthday','roll'))html+=birthday();
  if(mode==='express')hint(tr('Если заказать сейчас, ориентир — /Қазір тапсырыс берсеңіз, шамамен ')+shift(when(),40)+'–'+shift(when(),75));
  if(mode==='tomorrow')hint('Только доставка · приём до 23:30/Тек жеткізу · 23:30-ға дейін');
  if(shipMinimum())hint(tr('Пример минимального заказа — /Ең аз тапсырыс үлгісі — ')+money(shipMinimum()));
  if(mode==='pickup')hint(tr('Самовывоз /Алып кету ')+money(.9*price(k))+tr(' · с доставкой / · жеткізумен ')+money(price(k)+600));
  if(mode==='free'){
   const rest=threshold-price(k)-subTotal();
   const match=keys.filter(v=>price(v)>=rest).sort((a,b)=>price(a)-price(b))[0];
   if(rest>0&&match)html+=check('extra',tr('До бесплатной доставки добавьте /Тегін жеткізу үшін қосыңыз ')+title(match)+' +'+money(price(match)));
   if(rest>0&&match&&S.extra)lines.push(kit(match));
  }
 }}
 const amount=lines.reduce((t,l)=>t+l.price*l.qty,0);
 const quote=total(amount);
 if(lines.length){
  featured=lines[0].key;
  {
   if(S.method==='ship')hint(tr('Доставка /Жеткізу ')+money(quote.fee));
   if(quote.discount)hint(tr('Скидка /Жеңілдік ')+money(quote.discount));
  }
  if(threshold||family('gift','roll'))explanation+=benefits(amount,lines);
  const shown=quote.all;
  if(S.method==="ship"||quote.discount)hint(tr("Стоимость блюд — /Тағам құны — ")+money(amount));
  action=`<button class="button addKit" data-do="kit">${icon('plus')}${tr('В корзину/Себетке')}<b>${money(shown)}</b></button>`;
 }
 return {html,lines,featured,result:explanation+action};
}
function benefits(amount,lines){
 const {night}=total(amount);
 let text='';
 if(S.method==='ship'){
  if(night)text+=note('После 23:00 действует ночной тариф/23:00-ден кейін түнгі тариф');
  else if(threshold)text+=note(amount>=threshold?'Бесплатная доставка/Жеткізу тегін':tr('До бесплатной доставки ещё /Тегін жеткізуге дейін ')+money(threshold-amount));
  if(mode==='prepay'&&(S.time>='22:00'||S.time<'02:00'))text+=note('После 22:00 нужна предоплата. В демо платежей нет./22:00-ден кейін алдын ала төлеу керек. Демода төлем жоқ.');
 }
 const gifts=lines.filter(l=>group(l.key)==='pizza').reduce((t,l)=>t+l.qty,0);
 if(mode==='gift'&&gifts)text+=note('Pepsi × '+gifts+tr(' в подарок/ сыйлыққа'));
 if(mode==='roll'&&S.bday)text+=note('Ролл в подарок имениннику/Туған күнге сыйлық ролл');
 if(S.bday)text+=note('Условия акции уточняются/Акция шарттарын нақтылау қажет');
 return text;
}
function build(){
 const {html,featured,result}=configure();
 $('#choices').innerHTML=html;$('#result').innerHTML=result;
 const still=$('.still');
 if(still.dataset.pic!==featured){
  still.innerHTML=image(featured)+`<div><b>${title(featured)}</b><small>${caption()}</small></div>`;
  still.dataset.pic=featured;
 }
 $('#hours').textContent=$('#work').textContent=hoursText();
}
function menu(){
 $('.filters').innerHTML=Object.entries({all:'Всё/Барлығы',...cats}).map(([k,v])=>`<button data-do="filter" data-v="${k}" aria-pressed="${filter===k}">${tr(v)}</button>`).join('');
 $('.grid').innerHTML=keys.filter(k=>filter==='all'||group(k)===filter).map(k=>`<article>
 <div class="food">${image(k)}<span>${portion(k)}</span></div>
 <small>${caption()}</small><h3>${title(k)}</h3><p>${tr(items[k][5])}</p>
 <div class="buy"><b>${money(price(k))}</b>${limited(k)?'<small>'+tr('Нет в этой точке/Мұнда жоқ')+'</small>':`<button data-do="add" data-v="${k}" aria-label="${tr('Добавить/Қосу')} ${title(k)}">${icon('plus')}</button>`}</div></article>`).join('');
}
let roomCart=[],lunchCart=[];
function changeType(rooms){
 if(mode!=='stay')return;
 if(rooms){
  if(cart.length&&group(cart[0].key)!=='rooms'){lunchCart=cart;cart=roomCart;}
  else if(!cart.length)cart=roomCart;
 }else{
  if(cart.length&&group(cart[0].key)==='rooms'){roomCart=cart;cart=lunchCart;}
  else if(!cart.length)cart=lunchCart;
 }
 S.tab=rooms?0:1;S.method=rooms?'take':'ship';
}
function add(lines){
 changeType(group(lines[0].key)==='rooms');
 for(const l of lines){
  const existing=cart.find(c=>c.key===l.key&&c.info===l.info&&c.price===l.price);
  if(existing)existing.qty+=l.qty;else cart.push(l);
 }
 updateCart();
}
function updateCart(){
 const count=cart.reduce((t,c)=>t+c.qty,0);
 $('[data-count]').textContent=count;
 const float=$('.floating');
 float.hidden=!count;
 float.innerHTML=icon('bag')+tr('Корзина/Себет')+' · '+count+'<b>'+money(total(subTotal()).all)+'</b>';
}
const closeBtn=()=>label('close','Закрыть/Жабу',icon('close'));
function row(label,val){return `<div class="row"><span>${tr(label)}</span><b>${val}</b></div>`}
function cartContent(){
 const subtotal=subTotal(),{fee,discount,all}=total(subtotal);
 const ship=S.method==='ship', lodging=cart.length&&cart.every(l=>group(l.key)==='rooms');
 const min=cart.map(c=>c.minDay).concat(today()).sort().at(-1);
 if(S.date<min)S.date=min;
 let options=lodging?'':method();
 if(mode==='branch')options+=chooseBranch();
 if(!ship&&!lodging&&P.place)options+=mapLink();
 if(mode==='express')options+=note('Ориентир по доставке — 40–75 минут/Жеткізу уақыты шамамен 40–75 минут');
 if(mode==='free'&&ship&&subtotal<threshold){
  const match=keys.filter(k=>price(k)>=threshold-subtotal).sort((a,b)=>price(a)-price(b))[0];
  if(match)options+='<button class="wide secondary" type="button" data-do="suggest" data-v="'+match+'">'+tr('До бесплатной доставки добавьте /Тегін жеткізу үшін қосыңыз ')+title(match)+' +'+money(price(match))+'</button>';
 }
 if(ship&&!lodging){
  if(mode==='zone')options+=chooseZone();
  options+=field('address','Адрес для примера/Мысал мекенжай','text','maxlength="100"');
  if(mode==='door')options+=details();
 }
 if(family('birthday','roll'))options+=birthday();
 if(family('party','company','family','compare','banquet','guests','birthday'))options+=people(1,100);
 if(!lodging)options+=dates(min);
 options+=field('request','Пожелания/Қосымша тілек','text','maxlength="120"');
 options+=field('showName','Имя (необязательно)/Аты (міндетті емес)','text','maxlength="35"');
 const lines=cart.map((c,i)=>`<div class="cartItem">${image(c.key)}
 <div><strong>${title(c.key)}</strong><small>${esc(c.info||portion(c.key))}</small>
 <div class="qty"><button data-do="minus" data-v="${i}" aria-label="${tr('Убавить/Азайту')}">${icon('minus')}</button>${c.qty}<button data-do="plus" data-v="${i}" aria-label="${tr('Добавить/Қосу')}">${icon('plus')}</button></div></div><b>${money(c.price*c.qty)}</b></div>`).join('');
 $('.sheet').innerHTML=`<div class="head"><h2 id="cartTitle">${tr('Корзина/Себет')}</h2>${closeBtn()}</div>
 ${cart.length?`${lines}<form id="checkout"><div class="fields">${options}</div>
 ${benefits(subtotal,cart)}${row('Сумма/Сомасы',money(subtotal))}${discount?row('Скидка/Жеңілдік','−'+money(discount)):''}${ship&&!lodging?row('Доставка/Жеткізу',money(fee)):''}
 ${row('Итого/Барлығы',money(lodging?subtotal:all))}
 <p id="error" role="alert"></p><button class="button">${tr('Показать заказ/Тапсырысты көру')}${icon('arrow')}</button></form>`:`<p>${tr('Здесь появится ваш заказ./Тапсырысыңыз осында көрінеді.')}</p><a href="#menu" data-do="close" class="button">${tr('К меню/Мәзірге')}</a>`}
 <small>${tr('Демо. Данные остаются на устройстве. Заказ никуда не отправляется./Демо. Деректер құрылғыда қалады. Тапсырыс ешқайда жіберілмейді.')}</small>`;
}
function showCart(){
 cartContent();const modal=$('dialog');if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function shipMinimum(){return id===3&&S.method==='ship'?[0,3000,5000][S.zone]:0;}
function checkout(){
 const lodging=cart.every(l=>group(l.key)==='rooms');
 const error=s=>$('#error').textContent=tr(s);
 if(cart.some(c=>limited(c.key)))return error('Одна из позиций недоступна. Выберите другой филиал или удалите её./Тауарлардың бірі жоқ. Басқа филиал таңдаңыз немесе тауарды өшіріңіз.');
 if(!lodging){
  if(shipMinimum()>subTotal())return error(tr('Минимальная сумма для этого села — /Бұл елді мекен үшін ең төменгі сома — ')+money(shipMinimum()));
  if(!S.date||!S.time||S.date<day()||(S.date===day()&&S.time<=when()))return error('Укажите будущую дату и время/Алдағы күн мен уақытты таңдаңыз');
  if(mode==='box'&&sunday(S.date))return error('Воскресенье — выходной/Жексенбі — демалыс');
  if(!openAt(S.time,work()))return error(tr('Выберите время в интервале /Осы аралықта уақытты таңдаңыз ')+hoursText());
 }
 const ship=S.method==='ship',subtotal=subTotal(),q=total(subtotal);
 const summary=[tr(P.name)+' · '+tr(P.city),S.showName,
 ...cart.map(c=>title(c.key)+' × '+c.qty+' — '+money(c.price*c.qty)+'\n'+(c.info||portion(c.key))),
 !lodging&&S.date+' · '+S.time,
 !lodging&&(ship?tr('Доставка/Жеткізу')+' · '+money(q.fee):tr('Самовывоз/Алып кету')),
 !lodging&&ship&&mode==='zone'&&tr(zones[S.zone][0]),
 !lodging&&ship&&[S.address,S.door&&tr('Подъезд /Кіреберіс ')+S.door,S.bell&&'Домофон '+S.bell].filter(Boolean).join(', '),
 mode==='branch'&&tr(branches[S.branch]),
 family('party','company','family','compare','banquet','guests','birthday')&&tr('Гостей — /Қонақ саны — ')+S.people,
 q.discount&&tr('Скидка /Жеңілдік ')+money(q.discount),
 S.request,tr('Итого /Барлығы ')+money(lodging?subtotal:q.all)].filter(Boolean).join('\n');
 $('.sheet').innerHTML=`<div class="head"><h2 id="cartTitle">${tr('Ваш заказ/Тапсырысыңыз')}</h2>${closeBtn()}</div>
 <pre>${esc(summary)}</pre>${benefits(subtotal,cart)}
 <p>${tr('Это пример. Заказ не отправлен, оплата не требуется./Бұл үлгі. Тапсырыс жіберілген жоқ, төлем қажет емес.')}</p>
 <button class="button" data-do="cart">${tr('Изменить/Өзгерту')}</button><button class="secondary" data-do="reset">${tr('Начать заново/Қайта бастау')}</button>`;
 $('dialog').scrollTop=0;
}
function toggle(open){
 $('.links').hidden=!open;
 const btn=$('[data-do="nav"]');btn.innerHTML=icon(open?'close':'menu');btn.setAttribute('aria-expanded',String(open));
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]'),action=el?.dataset.do,v=el?.dataset.v;
 if(action!=='nav'&&!$('.links').hidden)toggle(false);
 if(e.target===$('dialog')&&e.target.open){
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
 }
 if(e.target.closest('[data-group]')){filter=e.target.closest('[data-group]').dataset.group;menu();}
 switch(action){
 case 'nav':toggle($('.links').hidden);break;
 case 'lang':{
  kk=!kk;
  const url=new URL(location.href);url.searchParams.set('lang',kk?'kk':'ru');
  history.replaceState(null,'',url);render();break;
 }
 case 'prev':case 'next':slide=(slide+(action==='prev'?2:1))%3;heroPhoto();break;
 case 'filter':{
  const x=$('.filters').scrollLeft;filter=v;menu();$('.filters').scrollLeft=x;
  if($('.filters').getBoundingClientRect().top<2)$('#menu').scrollIntoView();
  break;
 }
 case 'tab':S.tab=+v;
 if(mode==='stay'){changeType(!S.tab);updateCart();}
 if(family('cake','cafe','metro'))Object.assign(S,schedule(S.tab?2:0));
 build();break;
 case 'set':S.set=v;build();break;
 case 'kit':{
  const lines=configure().lines;
  if(lines.every(l=>group(l.key)==='rooms'))S.method='take';
  add(lines);S.extra=false;build();showCart();break;
 }
 case 'suggest':add([kit(v)]);cartContent();build();break;
 case 'add':
  if(group(v)==='rooms'){changeType(true);S.people=v==='room'?2:4;build();updateCart();$('#special').scrollIntoView();break;}
  if(group(v)==='cakes'&&family('cake','guests','event','banquet','cafe','metro')){
   S.cake=v;S.tab=1;build();$('#special').scrollIntoView();break;
  }
  add([kit(v)]);build();el.innerHTML=icon('tick');setTimeout(()=>el.innerHTML=icon('plus'),620);break;
 case 'plus':case 'minus':
  cart[v].qty+=action==='plus'?1:-1;
  cart=cart.filter(c=>c.qty>0);if(mode==='stay'){if(S.tab)lunchCart=cart;else roomCart=cart;}updateCart();cartContent();build();break;
 case 'cart':showCart();break;
 case 'close':$('dialog').close();break;
 case 'reset':cart=[];roomCart=[];lunchCart=[];S=newState();$('dialog').close();build();menu();updateCart();break;
 }
});
document.addEventListener('submit',e=>{e.preventDefault();checkout();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false);});
document.addEventListener('input',e=>{
 const el=e.target;if(el.type==='text'&&el.dataset.field)S[el.dataset.field]=el.value;
});
document.addEventListener('change',e=>{
 const el=e.target,key=el.dataset.field;
 if(!key||el.type==='text')return;
 if(el.type==='number')el.value=String(Math.max(+el.min,Math.min(+el.max,Math.round(+el.value))));
 S[key]=el.type==='checkbox'?el.checked:typeof S[key]==='number'?Number(el.value):el.value;
 if(key==='people'&&mode==='company')S.set='';
 if(key==='branch')menu();
 if(key==='zone')S.method='ship';
 if(key==='date'&&mode==='box'&&S.date)S.date=nextValid(S.date);
 if(key==='date'||key==='time'){
  if(!S[key])return;
  if(el.closest('dialog')&&!family('prepay','night'))return;
 }
 build();updateCart();
 if($('dialog').open)cartContent();
});
render();
window.addEventListener('resize',fit,{passive:true});
document.fonts.ready.then(fit);
