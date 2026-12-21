'use strict';
(()=>{
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const C=JSON.parse($('#data').textContent), {n,files,caps}=C, kk=document.documentElement.lang==='kk';
const tr=s=>s.split('|')[kk?1:0]??s.split('|')[0], list=s=>tr(s).split(',');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=x=>String(x).padStart(2,'0'), img=i=>'../assets/signature/'+files[i]+'s.webp';
const now=new Date(Date.now()+5*3600*1000).toISOString().slice(0,10);
const date=(d,x=0)=>new Date(Date.parse(d+'T12:00:00Z')+864e5*x).toISOString().slice(0,10);
const day=(x)=>date(now,x);
const fmt=(d)=>new Date(d+'T12:00:00Z').toLocaleDateString(kk?'kk-KZ':'ru-RU',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const storageKey='sig01-'+C.phone;
let S={likes:[],frame:0,route:[0,1,2,0,1],scenes:[0,1,2,1],room:0,rooms:[[0,0,1],[1,1,1],null,null],start:day(5),end:day(7),phase:false};
try{const old=JSON.parse(sessionStorage.getItem(storageKey));if(old?.now===now)S=old}catch{}
function store(){S.now=now;try{sessionStorage.setItem(storageKey,JSON.stringify(S))}catch{}}
const box=$('#inputs'), draw=$('#drawing'), note=$('#note');
const meta={};
let form='', lines=[], preview=0;
function field(key,title,initial,options='',type='pick',min=0,max=0,unit='',step=1){
 S[key]??=initial;
 const y=meta[key]={label:tr(title),opts:list(options),type,unit:tr(unit)};
 const val=S[key];
 let h='<div><b>'+y.label+'</b>';
 if(['pick','tone'].includes(type)){
 h+='<div class="'+(type==='tone'?'palette':'chips')+'">'+y.opts.map((v,i)=>{
 const a=v.split('~');
 return '<button data-key="'+key+'" data-v="'+i+'" aria-pressed="'+(i===val)+'">'+(a[1]?'<i style="--tone:'+a[1]+'"></i>':'')+a[0]+'</button>'}).join('')+'</div>';
 }else{
 const r=type==='range',tx=type==='text';
 h='<div><label for="'+key+'">'+(r?'<output id="o'+key+'">'+val+' '+y.unit+'</output>':'')+y.label+'</label>';
 h+='<input type="'+type+'" class="'+(r?'slider':'field')+'" id="'+key+'" value="'+esc(val)+'" '+(tx?'maxlength="'+max+'" placeholder="'+esc(options)+'"':r?'min="'+min+'" max="'+max+'" step="'+step+'"':type==='date'?'min="'+now+'" max="'+day(730)+'"':'')+'>';
 }
 form+=h+'</div>';
}
const range=(k,t,v,min,max,u='',step=1)=>field(k,t,v,'','range',min,max,u,step), when=(k,t,x)=>field(k,t,day(x),'','date'), tone=(k,t,options,v=0)=>field(k,t,v,options,'tone');
const guests=()=>{range('adults','Взрослые|Ересектер',2,1,12);range('kids','Дети|Балалар',0,0,8)};
const label=k=>{const m=meta[k];return m.opts[S[k]].split('~')[0]};
const color=k=>meta[k].opts[S[k]].split('~')[1];
const get=k=>{const m=meta[k];return (m.type==='date'?fmt(S[k]):['tone','pick'].includes(m.type)?label(k):String(S[k]).trim())+(m.unit?' '+m.unit:'')};
const put=(k,v)=>lines.push(tr(k)+' — '+v);
const use=(...keys)=>keys.forEach(k=>{if(get(k)!=='')put(meta[k].label,get(k))});
const points=list('Саты,Кольсай,Каинды,Отдых в отеле|Саты,Көлсай,Қайыңды,Қонақүйде демалу');
const lights=list('Мягкий свет,Контраст,Цвет,Предметы|Жұмсақ жарық,Контраст,Түс,Заттар');
const rooms=list('Гостиная,Спальня,Кабинет,Кухня|Қонақ бөлме,Жатын бөлме,Кабинет,Асүй');
const metal='Золото~#d7a64d,Серебро~#adb7c4,Розовое золото~#dc9072|Алтын~#d7a64d,Күміс~#adb7c4,Қызғылт алтын~#dc9072';
const cloth='Молоко~#efe3cd,Лён~#c1aa92,Мох~#75806b,Терракота~#af5940,Графит~#484649|Сүт~#efe3cd,Зығыр~#c1aa92,Мүк~#75806b,Терракота~#af5940,Графит~#484649';
function fields(){
 form='';
 switch(n){
 case 1:when('arrival','Заезд|Келу күні',7);range('nights','Ночей|Түн саны',2,1,4);guests();field('road','Дорога до Саты|Сатыға дейін',0,'Сами,Нужен совет по трансферу|Өзіміз,Көлік жөнінде кеңес керек');break;
 case 2:field('text','Надпись · до 18 знаков|Жазу · 18 таңбаға дейін','A + M','A + M','text',0,18);tone('metal','Цвет металла|Металл түсі',metal);field('font','Стиль|Стиль',0,'Классика,Курсив,Геометрия|Классика,Көлбеу,Геометрия');range('band','Ширина|Ені',6,3,10,'мм');field('size','Размер кольца|Сақина өлшемі','','17.5','text',0,8);break;
 case 3:range('wall','Свободная стена|Бос қабырға',320,140,600,'см',5);range('width','Ширина дивана|Диванның ені',235,140,400,'см',5);field('side','Форма · вид сверху|Пішін · үстінен',1,'Прямой,Угол слева,Угол справа|Тік,Сол бұрыш,Оң бұрыш');tone('fabric','Обивка|Қаптама','Хвоя~#295849,Песок~#c1a381,Пепел~#89888a,Глина~#bd6953|Қылқан~#295849,Құм~#c1a381,Күл~#89888a,Саз~#bd6953');break;
 case 4:tone('pal','Гамма|Түстер','Пудра~#f3b5c3,Вишня~#8a1831,Солнце~#f19a46,Белая~#fcf9f4|Қызғылт~#f3b5c3,Шие~#8a1831,Күн~#f19a46,Ақ~#fcf9f4');when('first','Первая доставка|Алғашқы жеткізу',3);field('freq','Повторять|Жиілігі',1,'Один раз,Раз в неделю,Раз в две недели|Бір рет,Апта сайын,Екі аптада бір');field('place','Куда|Қайда',0,'Домой,В салон,В офис|Үйге,Салонға,Кеңсеге');break;
 case 5:field('flex','Если эти даты заняты|Орын болмаса',1,'Только эти,± 2 дня,± 5 дней|Тек осы күндер,± 2 күн,± 5 күн');guests();field('wish','Что важно|Не маңызды',0,'Тишина,Рядом друг с другом,Вид на лес|Тыныштық,Жақын орналасу,Орман көрінісі');break;
 case 6:field('line','Силуэт|Сұлба',0,'А-силуэт,По фигуре,Пышное|А пішінді,Қынама,Үлпілдек');field('detail','Деталь|Бөлшек',0,'Гладкий атлас,Кружево,Шлейф|Атлас,Шілтер,Шлейф');field('sleeve','Рукав|Жең',0,'Длинный,Короткий,Без рукава|Ұзын,Қысқа,Жеңсіз');when('fitting','Примерка|Киіп көру',5);when('rent','День аренды|Жалға алу күні',14);break;
 case 7:when('shoot','День съёмки|Түсірілім күні',3);field('hour','Начало|Басталуы','12:00','','time');field('length','Длительность|Ұзақтығы',0,'60 мин,90 мин,120 мин,180 мин');range('count','Образы|Образдар',3,1,4);break;
 case 8:form+='<div><b>'+tr('Комнаты · выберите или добавьте|Бөлме таңдаңыз немесе қосыңыз')+'</b><div class="chips">'+rooms.map((z,i)=>'<button data-room="'+i+'" aria-pressed="'+(S.room===i)+'">'+(S.rooms[i]?'✓ ':'+ ')+z+'</button>').join('')+'</div></div>';
 [S.tint,S.goal,S.windows]=S.rooms[S.room];tone('tint','Ткань|Мата',cloth);field('goal','Свет|Жарық',0,'Рассеять,Затемнить,Сохранить максимум|Жұмсарту,Қараңғылау,Мол жарық');range('windows','Количество окон|Терезе саны',1,1,10);if(S.rooms.filter(Boolean).length>1)form+='<button class="edit" data-remove="1">− '+tr('Убрать комнату|Бөлмені алып тастау')+'</button>';break;
 case 9:field('tiers','Ярусы|Қабаттар',0,'1,2,3');tone('icing','Крем|Крем','Ваниль~#ffefce,Малина~#efafbe,Какао~#a46853,Фисташка~#b8cd96|Ваниль~#ffefce,Таңқурай~#efafbe,Какао~#a46853,Пісте~#b8cd96');field('topping','Декор|Безендіру',0,'Ягоды,Жемчуг,Бант|Жидек,Інжу,Бант');field('extra','К торту|Тортқа қосымша',0,'Только торт,Клубника,Финики,Оба вида|Тек торт,Құлпынай,Құрма,Екеуі де');range('people','Гостей|Қонақ саны',16,2,160);when('cake','К какой дате|Қай күнге',10);break;
 case 10:range('beach','Пляж|Жағажай',4,0,5);range('city','Прогулки по городу|Қалада серуен',2,0,5);range('calm','Тишина|Тыныштық',5,0,5);when('flight','Желаемый вылет|Ұшу күні',20);range('duration','Ночей|Түн саны',7,2,21);guests();field('hotel','Отель|Қонақүй',0,'Рядом с морем,В центре,Семейный|Теңізге жақын,Орталықта,Отбасылық');break;
 }
 box.innerHTML=form;
}
let month=S.start.slice(0,7)+'-01';
function calendar(){
 const dt=new Date(month+'T12:00:00Z'),length=date(month,31).slice(0,7)+'-01';
 let h='<div class="month row"><button aria-label="'+tr('Прошлый месяц|Өткен ай')+'" data-month="-1" '+(month.slice(0,7)<=now.slice(0,7)?'disabled':'')+'>‹</button>'+dt.toLocaleDateString(kk?'kk-KZ':'ru-RU',{month:'long',year:'numeric',timeZone:'UTC'})+'<button aria-label="'+tr('Следующий месяц|Келесі ай')+'" data-month="1" '+(month>=day(690)?'disabled':'')+'>›</button></div><div class="cal">'+list('Пн,Вт,Ср,Чт,Пт,Сб,Вс|Дс,Сс,Ср,Бс,Жм,Сб,Жс').map(d=>'<span>'+d+'</span>').join('')+'<i></i>'.repeat((dt.getUTCDay()+6)%7);
 for(let d=month;d<length;d=date(d,1)){
 const sel=d===S.start||(!S.phase&&d===S.end);
 h+='<button class="'+(sel?'on':d>S.start&&!S.phase&&d<S.end?'in':'')+'" aria-pressed="'+sel+'" data-day="'+d+'" aria-label="'+fmt(d)+'" '+(d<now?'disabled':'')+'>'+Number(d.slice(-2))+'</button>';
 }
 return h+'</div><p class="details">'+fmt(S.start)+' → '+(S.phase?tr('Выберите выезд|Шығу күнін таңдаңыз'):fmt(S.end))+'</p>';
}
const wide=i=>'<img class="wide" src="'+img(i)+'" alt="'+caps[i]+'">';
const pic=(inner,height=320)=>'<svg viewBox="0 0 520 '+height+'" role="img" aria-label="'+esc(C.order)+'" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>';
const card=(name,body,idx,v)=>'<button class="day" data-'+name+'="'+idx+'"><span>'+body+'</span><strong>'+v+' ↻</strong></button>';
const rect=(x,y,w,h,fill,r=8,line='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+line+'"/>';
function render(){
 lines=[];let h='',caption='',warn='';
 preview=0;
 for(const el of $$('.field')){
 if(el.type==='time'&&!el.value || el.type==='date'&&(!el.value||!el.validity.valid))warn=tr('Проверьте дату или время|Күнді немесе уақытты тексеріңіз');
 }
 switch(n){
 case 1:{
 preview=[0,1,2,3][S.route[0]];
 h=wide(preview);use('arrival','nights','adults','kids','road');
 for(let i=0;i<=S.nights;i++){
 let d=fmt(date(S.arrival,i)),v=points[S.route[i]];h+=card('route',d,i,v);put(d,v);
 }
 caption=tr('Выезд|Шығу')+' · '+fmt(date(S.arrival,S.nights));break}
 case 2:{
 const hue=color('metal'),w=25+S.band*4,txt=esc(S.text.trim()),f=['Cormorant','Cormorant','Golos'][S.font],size=Math.min(w*.55,375/(S.text.length*.88||1));
 h=pic(`<defs><linearGradient id="gold"><stop stop-color="#401d08"/><stop offset=".06" stop-color="${hue}"/><stop offset=".19" stop-color="#fffbec"/><stop offset=".33" stop-color="${hue}"/><stop offset=".64" stop-color="${hue}"/><stop offset=".86" stop-color="#fff9e5"/><stop offset=".95" stop-color="${hue}"/><stop offset="1" stop-color="#442918"/></linearGradient><linearGradient id="shadow" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".26" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#391a05" stop-opacity=".4"/></linearGradient><path id="curve" d="M62 ${174+w*.5} Q260 ${268+w*.5} 458 ${174+w*.5}"/></defs>
 <ellipse cx="260" cy="${208+w}" rx="176" ry="10" fill="#2e1e151c"/>
 <ellipse cx="260" cy="140" rx="211" ry="74" fill="url(#gold)"/><ellipse cx="260" cy="142" rx="194" ry="66" fill="#342a27" opacity=".62"/>
 <ellipse cx="260" cy="${135+w}" rx="192" ry="50" fill="#e4dfd5"/>
 <path id="front" d="M49 140 C65 238 455 238 471 140 v${w} C455 ${238+w} 65 ${238+w} 49 ${140+w}Z" fill="url(#gold)" stroke="${hue}" stroke-width="2"/><use href="#front" fill="url(#shadow)" opacity=".18"/>
 <text font-size="${size}" font-weight="600" font-family="${f}" font-style="${S.font===1?'italic':'normal'}" fill="#472a16" text-anchor="middle" letter-spacing="1"><textPath href="#curve" startOffset="50%">${txt}</textPath></text>`);
 caption=label('metal')+' · '+get('band');use('text','metal','font','band','size');break}
 case 3:{
 let ratio=420/Math.max(S.width,S.wall),w=ratio*S.width,wall=ratio*S.wall,x=(520-w)/2,free=S.wall-S.width,ink=free<0?'#b13324':'#213f36';
 h=pic(`<defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path fill="none" stroke="#777" stroke-opacity=".17" d="M0 22V0H22"/></pattern></defs><rect x="4" y="2" width="512" height="328" fill="url(#grid)"/>
 <path d="M${260-wall/2} 250V64 h${wall}v186" stroke="${ink}" stroke-width="5" fill="none"/><text x="260" y="40" text-anchor="middle" fill="${ink}" font-size="22">${S.wall} см</text>`+
 rect(x,80,w,109,color('fabric'),10)+rect(x+7,90,w-14,21,'#ffffff26')+[0,1,2].map(j=>rect(x+12+j*(w-24)/3,116,(w-24)/3-2,69,'#ffffff29',6,'#0002')).join('')+
 (S.side?rect(S.side===1?x:x+w-w*.33,177,w*.33,80,color('fabric')):'')+`<text x="260" y="296" text-anchor="middle" fill="${ink}" font-size="22">${S.width} см</text>`,334);
 caption=(free<0?tr('Не хватает|Жетпейді')+' '+(-free):tr('С каждой стороны|Әр жағынан')+' '+(free/2))+' см';use('wall','width','side','fabric');lines.push(caption);break}
 case 4:{
 preview=[1,0,2,4][S.pal]; h=wide(preview);use('pal','place','freq');
 const days=Array.from({length:S.freq?4:1},(_,i)=>date(S.first,7*S.freq*i));
 h+=days.map((d,i)=>'<div class="row"><b>0'+(i+1)+'</b><span>'+fmt(d)+'</span></div>').join('');
 caption=label('pal')+' · '+days.length+' ×';put('Доставка|Жеткізу',days.map(fmt).join(', '));break}
 case 5:{
 h=calendar();caption=S.phase?tr('Выберите выезд|Шығу күнін таңдаңыз'):tr('Ночей|Түн саны')+' · '+Math.round((Date.parse(S.end)-Date.parse(S.start))/864e5);
 if(S.phase)warn=caption;
 lines.push(fmt(S.start)+' → '+(S.phase?'…':fmt(S.end)));use('flex','adults','kids','wish');break}
 case 6:{
 preview=[3,1,4][S.line];const a=[92,35,150][S.line],b=[100,52,174][S.line];
 h=pic(`<defs><linearGradient id="satin"><stop stop-color="#c2a398"/><stop offset=".2" stop-color="white"/><stop offset=".4" stop-color="#f3dbc9"/><stop offset=".6" stop-color="white"/><stop offset=".78" stop-color="#e7cdbe"/><stop offset="1" stop-color="#fff"/></linearGradient><pattern id="lace" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="5" fill="none" stroke="#aa8776" stroke-opacity=".5"/></pattern></defs><g stroke="#a98779" stroke-width="1.6" fill="url(#satin)">
 ${S.detail===2?'<path d="M252 178Q160 383 40 371Q302 416 464 368Q322 333 268 178Z"/>':''}
 ${S.sleeve===2?'':[1,-1].map(s=>'<path transform="translate(260,0) scale('+s+',1)" d="M46 40Q65 38 68 60L'+(S.sleeve===0?'98 215 78 218':'79 105 57 111')+' 36 76Z"/>').join('')}
 <path id="dress" d="M207 40 236 29Q260 70 284 29L313 40Q303 89 288 129 C${300+a/3} 180 ${260+a} 285 ${260+b} 349 Q260 385 ${260-b} 349 C${260-a} 285 ${220-a/3} 180 232 129Q217 89 207 40Z"/>
 <path d="M232 129H288 M247 129L${260-a*.6} 353 M273 129L${260+a*.6} 353" fill="none" stroke-opacity=".35"/>
 ${S.detail===1?'<rect x="221" y="52" width="78" height="45" fill="url(#lace)" stroke="none"/>':''}</g>`,398);
 h+='<div class="details">'+[label('line'),label('detail'),label('sleeve')].join(' · ')+'</div>';
 caption=fmt(S.fitting);use('line','detail','sleeve','fitting','rent');
 if(S.fitting>S.rent)warn=tr('Примерка должна быть не позже аренды|Киіп көру күні жалға алудан кеш болмауы керек');break}
 case 7:{
 const total=[60,90,120,180][S.length], available=total-S.count*5, minutes=Math.floor(available/S.count);
 const hh=x=>pad(Math.floor(x/60)%24)+':'+pad(x%60);
 const start=Number(S.hour.slice(0,2))*60+Number(S.hour.slice(3));
 if(start+total>1440)warn=tr('Выберите время, чтобы закончить до полуночи|Түн ортасына дейін аяқталатын уақытты таңдаңыз');
 let time=start,bars='',rows='';use('shoot','hour','length');lines.push(tr('Подготовка и смены образов по 5 мин|Дайындық пен киім ауыстыруға 5 минуттан'));
 for(let i=0;i<S.count;i++){
 let span=minutes+(i<available%S.count?1:0);
 bars+='<i class="break" style="flex:5"></i><i style="flex:'+span+'"></i>';
 time+=5;const row=hh(time)+' – '+hh(time+span);time+=span;
 rows+=card('scene',row,i,lights[S.scenes[i]]);lines.push(row+' · '+lights[S.scenes[i]]);
 }
 h='<div class="big">'+hh(start)+' — '+hh(start+total)+'</div><div class="bars">'+bars+'</div>'+rows;
 caption=available+' '+tr('мин в кадре|мин кадрда');break}
 case 8:{
 S.rooms[S.room]=[S.tint,S.goal,S.windows];
 preview=[0,1,2,3,4][S.tint];
 h=wide(preview)+'<div class="pair">';
 let qty=0;
 S.rooms.forEach((r,i)=>{
 if(!r)return;
 qty+=r[2];const col=meta.tint.opts[r[0]].split('~');
 h+='<button class="panel" data-room="'+i+'" aria-pressed="'+(i===S.room)+'"><i class="cloth" style="--tone:'+col[1]+'"></i><span>'+rooms[i]+'</span><b>'+col[0]+'</b></button>';
 put(rooms[i],col[0]+' · '+meta.goal.opts[r[1]]+' · '+meta.windows.label.toLowerCase()+' '+r[2]);});
 h+='</div>';caption=tr('Окон|Терезе')+' · '+qty;break}
 case 9:{
 let items='',hue=color('icing'),top=0;
 for(let i=0;i<=S.tiers;i++){
 const w=370-i*86,x=260-w/2,y=266-i*86;
 top=y;
 items+=`<g transform="translate(${x} ${y})"><path d="M0 0Q${w/2} -37 ${w} 0V81Q${w/2} 120 0 81Z" fill="${hue}"/><path d="M0 0Q${w/2} -37 ${w} 0V81Q${w/2} 120 0 81Z" fill="url(#shade)"/><ellipse cx="${w/2}" cy="0" rx="${w/2}" ry="20" fill="${hue}"/><ellipse cx="${w/2}" cy="-3" rx="${w/2-1}" ry="18" fill="white" opacity=".35"/>`;
 for(let j=0;j<8;j++){const xx=22+j*(w-44)/7;items+='<circle cx="'+xx+'" cy="'+(74+15*Math.sin(j*Math.PI/7))+'" r="5" fill="url(#pearl)"/>'}
 if(S.topping===2)items+='<path d="M0 40Q'+(w/2)+' 74 '+w+' 40v14Q'+(w/2)+' 88 0 54Z" fill="#9d2445"/>';
 items+='</g>';
 }
 const extras=Array.from({length:7},(_,j)=>{
 let x=189+j*23,y=top-4-26*Math.sin(j*Math.PI/6);
 return '<circle cx="'+x+'" cy="'+y+'" r="'+(j%2?13:18)+'" fill="url(#'+(S.topping===0?'berry':'pearl')+')"/>';
 }).join('');
 h=pic(`<defs><linearGradient id="shade"><stop stop-color="#390a11" stop-opacity=".27"/><stop offset=".3" stop-color="#fff" stop-opacity=".15"/><stop offset=".8" stop-color="#753c26" stop-opacity=".16"/><stop offset="1" stop-color="#290413" stop-opacity=".34"/></linearGradient><radialGradient id="berry" cx=".3" cy=".25" r=".8"><stop stop-color="#ff9281"/><stop offset=".35" stop-color="#c72a38"/><stop offset="1" stop-color="#69091a"/></radialGradient><radialGradient id="pearl" cx=".3" cy=".3" r=".8"><stop stop-color="white"/><stop offset="1" stop-color="#d3bca7"/></radialGradient></defs>
 <ellipse cx="260" cy="368" rx="227" ry="25" fill="#6d342734"/><ellipse cx="260" cy="351" rx="222" ry="31" fill="#fffdf8"/>${items}${S.topping<2?extras:'<g transform="translate(260 '+(top-7)+')" fill="#992444"><path d="M0 0C-120 -110 -120 70 0 0C120 -110 120 70 0 0L-55 66 0 26 49 69Z"/><circle r="16" fill="#ca4561"/></g>'}`,405);
 preview=1;caption=label('icing')+' · '+label('topping');use('people','tiers','icing','topping','extra','cake');break}
 case 10:{
 const a=2*S.beach+3*S.calm+S.city,b=S.calm+4*S.city+S.beach;
 const places=list('Тихая бухта,Город у моря|Тыныш шығанақ,Теңіз жағасындағы қала'),cardText=list('Море рядом · Меньше переездов,Прогулки · Пляж за городом|Жақын теңіз · Жол аз,Серуен · Қала сыртындағы жағажай');
 preview=a>=b?3:2;
 h='<div class="pair">'+[3,2].map((p,i)=>'<div class="panel"><img src="'+img(p)+'" alt="'+caps[p]+'"><strong>'+places[i]+'</strong><span>'+cardText[i]+'</span></div>').join('')+'</div>';
 caption=a===b?tr('Оба варианта|Екі нұсқа да'):places[Number(b>a)];
 h+='<p class="details">'+tr('Пляж и тишина склоняют выбор к бухте, прогулки — к городу. Это ориентир для разговора с агентом.|Жағажай мен тыныштықты таңдасаңыз, шығанақ, ал серуенді ұнатсаңыз, қала қолайлы. Бұл агентпен талқылауға арналған ұсыныс.')+'</p>';
 put('Ближе всего|Таңдау',caption);use('flight','duration','adults','kids','hotel');put('Приоритеты из 5|Басымдықтар, 5 ұпайдан',['beach','city','calm'].map(k=>meta[k].label+' '+get(k)).join(', '));break}
 }
 draw.innerHTML=h;note.textContent=caption;
 $$('.heart').forEach((b,i)=>b.setAttribute('aria-pressed',S.likes.includes(i)));
 $$('.count').forEach(el=>el.textContent=S.likes.length);
 $('.likes').classList.toggle('active',S.likes.length>0);
 $('#picked').innerHTML=S.likes.map(i=>'<img alt="'+caps[i]+'" src="'+img(i)+'">').join('');
 if(S.likes.length)put('Фото из демо|Демо суреттері',S.likes.map(i=>'0'+(i+1)+' '+caps[i]).join(', '));
 const text=tr('Здравствуйте! Меня интересует такой вариант для обсуждения.|Сәлеметсіз бе! Осы нұсқаны талқылағым келеді.')+'\n\n'+lines.join('\n')+'\n\n'+tr('Подскажите, возможно ли это и сколько будет стоить?|Осылай жасауға бола ма? Бағасы қанша болады?');
 $('#validation').textContent=warn;$('#receipt').textContent=warn||text;
 if(warn){$('#send').removeAttribute('href');$('#send').setAttribute('aria-disabled','true')}
 else{$('#send').href='https://wa.me/'+C.phone+'?text='+encodeURIComponent(text);$('#send').removeAttribute('aria-disabled')}
 $('#jpg').disabled=$('#copy').disabled=!!warn;
 $('#status').textContent='';store();
}
box.addEventListener('input',e=>{
 const el=e.target,k=el.id;if(!meta[k])return;
 if(el.type==='range'){S[k]=+el.value;$('#o'+k).textContent=get(k)}
 else if(el.checkValidity()&&el.value||el.type==='text')S[k]=el.value;
 render();
});
const zoom=$('#zoom');let active=0;
function openPic(i){
 active=(i+5)%5;
 $('#zoom img').src='../assets/signature/'+files[active]+'.webp';$('#zoom img').alt=caps[active];
 $('#zoom span').textContent='0'+(active+1)+' · '+caps[active];
 $('#love').setAttribute('aria-pressed',S.likes.includes(active));
 if(!zoom.open)zoom.showModal();
}
function like(i){
 S.likes=S.likes.includes(i)?S.likes.filter(x=>x!==i):S.likes.concat(i);render();
 if(zoom.open)$('#love').setAttribute('aria-pressed',S.likes.includes(active));
}
function changeFrame(dir){
 S.frame=(S.frame+dir+5)%5;let el=$('.heroimg'),s='../assets/signature/'+files[S.frame];
 el.srcset=s+'s.webp 760w, '+s+'.webp 1400w';el.src=s+'.webp';el.alt=caps[S.frame];
 $('#frame').innerHTML='0'+(S.frame+1)+' <i>/ 05</i>';store();
}
$('#prev').onclick=()=>changeFrame(-1);$('#next').onclick=()=>changeFrame(1);
$('#left').onclick=()=>openPic(active-1);$('#right').onclick=()=>openPic(active+1);
$('#close').onclick=()=>zoom.close();$('#love').onclick=()=>like(active);
zoom.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')openPic(active-1);if(e.key==='ArrowRight')openPic(active+1)});
for(const el of [zoom,$('.cover')]){
 let xx,yy;
 el.addEventListener('touchstart',e=>{xx=e.touches[0].clientX;yy=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{
 const x=e.changedTouches[0].clientX-xx,y=e.changedTouches[0].clientY-yy;
 if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.7){const d=x<0?1:-1;el===zoom?openPic(active+d):changeFrame(d)}},{passive:true});
}
function menu(open){$('header').classList.toggle('show',open);$('#hamb').setAttribute('aria-expanded',open)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b?.id==='hamb'){menu(!$('header').classList.contains('show'));return}
 menu(false);if(!b)return;
 const D=b.dataset;
 if(b.classList.contains('heart'))return like(+D.i);
 if(b.classList.contains('open'))return openPic(+D.i);
 if(D.key){S[D.key]=+D.v;$$('[data-key="'+D.key+'"]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b))}
 else if(D.route!==undefined){S.route[D.route]=(S.route[D.route]+1)%4}
 else if(D.scene!==undefined){S.scenes[D.scene]=(S.scenes[D.scene]+1)%4}
 else if(D.month){month=date(month,+D.month>0?31:-1).slice(0,7)+'-01'}
 else if(D.day){
 if(!S.phase||D.day<=S.start){S.start=D.day;S.phase=true}else{S.end=D.day;S.phase=false}
 }
 else if(D.room!==undefined||D.remove){
 if(D.remove){S.rooms[S.room]=null;S.room=S.rooms.findIndex(Boolean)}
 else{S.room=+D.room;S.rooms[S.room]??=[0,0,1]}
 fields();
 }else return;
 render();
 if(e.detail===0){const key=Object.keys(D)[0];document.querySelector('[data-'+key+'="'+D[key]+'"]')?.focus({preventScroll:true})}
});
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#receipt').innerText);$('#status').textContent=tr('Текст скопирован|Мәтін көшірілді')}
 catch{const r=document.createRange();r.selectNodeContents($('#receipt'));getSelection().removeAllRanges();getSelection().addRange(r);$('#status').textContent=tr('Выделено. Выберите «Копировать».|Мәтін белгіленді. «Көшіру» түймесін басыңыз.')}}
function loaded(src){const i=new Image();i.src=src;return i.decode().then(()=>i)}
$('#jpg').onclick=async()=>{
 const b=$('#jpg');b.disabled=true;$('#status').textContent=tr('Готовим карточку…|Карточка дайындалуда…');
 try{
 const svg=$('#drawing svg'), value=lines.slice(), legend=note.textContent,likes=S.likes.slice();
 const primary=svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML.replace('<svg ','<svg width="1040" height="780" ')):img(preview);
 const photos=await Promise.all([primary,...likes.map(img)].map(loaded));
 await document.fonts.ready;
 const temp=document.createElement('canvas'),g=temp.getContext('2d');temp.width=1080;
 function textLines(t){g.font='500 35px Golos, sans-serif';const rows=[''];for(let word of t.split(' ')){const s=rows.at(-1)+' '+word;if(g.measureText(s).width>920){rows.push(word)}else rows[rows.length-1]=s.trim()}return rows}
 const parts=value.flatMap(textLines);
 temp.height=930+parts.length*56+(likes.length?192:0);
 const sty=getComputedStyle(document.body),ink=sty.getPropertyValue('--ink'),p=sty.getPropertyValue('--p');
 g.fillStyle=p;g.fillRect(0,0,temp.width,temp.height);
 const line=(v,y,size=35)=>{g.font='500 '+size+'px Golos, sans-serif';g.fillStyle=ink;g.fillText(v,72,y,936)};
 line(C.name+'  /  '+C.city,105,52);
 const cover=(image,x,y,w,h,cover=true)=>{const ratio=(cover?Math.max:Math.min)(w/image.naturalWidth,h/image.naturalHeight);const a=ratio*image.naturalWidth,b=ratio*image.naturalHeight;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(image,x+(w-a)/2,y+(h-b)/2,a,b);g.restore()};
 cover(photos[0],72,160,936,468,!svg);
 line(legend,710,39);let y=795;
 for(const lineText of parts){line(lineText,y);y+=56}
 if(likes.length){photos.slice(1).forEach((p,i)=>cover(p,72+190*i,y,173,173));y+=192}
 line(tr('Демо · Условия нужно уточнить|Демо · Шарттарды нақтылау қажет'),y+55,28);
 const blob=await new Promise(resolve=>temp.toBlob(resolve,'image/jpeg',.91));
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=C.name+'-'+now+'.jpg';a.click();$('#status').textContent=tr('Карточка готова|Карточка дайын');setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch{$('#status').textContent=tr('Не удалось сохранить. Скопируйте текст заявки.|Сақталмады. Өтінім мәтінін көшіріңіз.')}
 finally{b.disabled=false}
};
box.insertAdjacentHTML('afterend','<p id="validation" role="status"></p>');
fields();changeFrame(0);render();
})();
