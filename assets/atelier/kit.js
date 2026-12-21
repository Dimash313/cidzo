'use strict';
const S=JSON.parse(document.getElementById('data').textContent);
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
let kk=new URLSearchParams(location.search).get('lang')==='kk', selected=0, frame=0;
const v=Object.create(null), m=S.mode, n=S.n, P=S.prices;
const t=a=>String(a).split('~')[+kk] || String(a).split('~')[0];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const money=p=>Math.round(p).toLocaleString('ru-RU')+' ₸';
const byDay=['stay','rent'].includes(m), multi=['clean','carpet','doors','supply','ceiling','floor'].includes(m);
const dayAt=(days=0)=>new Date(Date.now()+18e6+864e5*days).toISOString().slice(0,10);
const shiftDay=(d,amount=1)=>new Date(+new Date(d)+amount*864e5).toISOString().slice(0,10);
const action=()=>t(({stay:'Выбрать даты~Күндерді таңдау',rent:'Рассчитать аренду~Жалдауды есептеу',kitchen:'Рассчитать кухню~Асүйді есептеу',gym:'К расписанию~Кестені көру',learn:'Подобрать группу~Топ таңдау',bloom:'Собрать букет~Гүл таңдау',wash:'Выбрать услугу~Қызмет таңдау',dent:'Записаться~Жазылу',drive:'Выбрать курс~Курс таңдау',repair:'Оставить заявку~Өтінім беру',tire:'Рассчитать работы~Бағасын есептеу',align:'Выбрать время~Уақыт таңдау',pet:'Выбрать товары~Тауар таңдау',shoot:'Рассчитать съёмку~Түсірілім құны',studio:'Спланировать съёмку~Түсірілімді жоспарлау',supply:'Собрать список~Тізім жасау',carpet:'Рассчитать чистку~Тазалауды есептеу',floor:'Подобрать комплект~Жиынтық таңдау',photo:'Рассчитать печать~Басып шығару құны',motor:'Записаться~Жазылу'})[m]||'Рассчитать стоимость~Құнын есептеу');
function unit(i){
 const units={kitchen:'пог. м~қума м',measure:'пог. м~қума м',vanity:i===1?'шт.~дана':'пог. м~қума м',stay:'ночь~түн',rent:'сутки~тәулік',gym:'месяц~ай',learn:'месяц~ай',studio:'час~сағ',shoot:'кадр',photo:'фото',print:'шт.~дана',album:'альбом',windows:'м²',glass:'м²',carpet:'м²',ceiling:'м²',tire:'колесо~дөңгелек',doors:'м²'};
 return money(P[i])+(units[m]?' / '+t(units[m]):'');
}
function compute(){
 let markup='',list=[],amt=P[selected],note='',error='',breakdown='',i=selected;
 const warn=z=>{if(!error)error=t(z)};
 const help=z=>markup+='<div class="span helper">'+esc(t(z))+'</div>';
 const remember=(k,label,val,html,wide=false)=>{
  markup+='<label class="'+(wide?'span':'')+'"><span>'+esc(t(label))+'</span>'+html+'</label>';
  if(String(val).trim())list.push([t(label),String(val).trim()]);
 };
 const num=(k,label,def,min=1,max=99,step=1)=>{
  const raw=v[k]??def,d=+raw;
  if(raw===''||!Number.isFinite(d)||d<min||d>max||Math.abs((d-min)/step-Math.round((d-min)/step))>1e-6)warn(t(label)+' · '+min+' – '+max);
  remember(k,label,raw,'<input type="number" required inputmode="'+(step<1?'decimal':'numeric')+'" data-k="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(raw)+'">');
  return Math.min(max,Math.max(min,d||0));
 };
 const text=(k,label,placeholder,wide=false)=>{
  const s=v[k]||'';
  remember(k,label,s,'<input type="text" data-k="'+k+'" value="'+esc(s)+'" maxlength="90" placeholder="'+esc(t(placeholder))+'">',wide);
 };
 const choose=(k,label,options,wide=false,def=0)=>{
  const arr=Array.isArray(options)?options:options.split('|');
  const a=arr[v[k]??def]!==undefined?+(v[k]??def):0;
  remember(k,label,t(arr[a]),'<select data-k="'+k+'">'+arr.map((z,b)=>'<option value="'+b+'" '+(a===b?'selected':'')+'>'+esc(t(z))+'</option>').join('')+'</select>',wide);
  return a
 };
 const date=(k='date',label='Дата~Күні',min=dayAt(),def=dayAt(1))=>{
  const s=v[k]??def;
  if(!s||s<min||s>dayAt(730))warn('Проверьте даты заявки~Күндерді тексеріңіз');
  remember(k,label,s.split('-').reverse().join('.'),'<input required type="date" min="'+min+'" max="'+dayAt(730)+'" data-k="'+k+'" value="'+esc(s)+'">');
  return s||def
 };
 const time=(k='time',label='Удобное время~Ыңғайлы уақыт',opts='10:00|12:00|14:00|16:00|18:00')=>choose(k,label,opts);
 const when=()=>{date();time()};
 const fit=(k='size',label='Размер~Өлшем')=>choose(k,label,'S|M|L');
 const car=()=>{const c=choose('type','Класс авто~Көлік түрі','Седан|Кроссовер|Внедорожник~Жол талғамайтын');text('auto','Марка и модель~Маркасы мен моделі','Toyota Camry');return [1,1.2,1.4][c]};
 const pieces=(label='Количество~Саны',def=1)=>num('qty',label,def,1,500);
 const spec=(z)=>breakdown=t(z);
 const rows=(fn)=>{
  let sum=0;
  (v.rows||[i]).forEach((type,j)=>{
   markup+='<div class="line span"><select aria-label="'+t('Позиция~Таңдау')+' '+(j+1)+'" data-row="'+j+'">'+S.goods.map((z,h)=>'<option value="'+h+'" '+(h===type?'selected':'')+'>'+esc(t(z))+'</option>').join('')+'</select>' +(v.rows.length>1?'<button type="button" data-del="'+j+'">'+t('Убрать~Алу')+'</button>':'')+'</div>';
   list.push([String(j+1),t(S.goods[type])]);const sub=fn(type,j);sum+=sub;
   markup+='<div class="subtotal span">'+money(sub)+'</div>';
   list.push([t('Сумма~Сома'),money(sub)]);
  });
  if(v.rows.length<8)markup+='<button class="append span" data-add type="button">＋ '+t('Добавить ещё~Тағы қосу')+' · '+esc(t(S.goods[i]))+'</button>';
  return sum
 };
 if(multi && !v.rows)v.rows=[i];
 const len=(k,label,a=2.5)=>num(k,label,a,.1,30,.01);
 const dims=()=>len('w','Ширина, м~Ені, м',1.5)*len('h','Высота, м~Биіктігі, м',1.4);
 switch(m){
 case 'kitchen':case 'vanity':case 'measure':{
  const bath=m==='vanity'&&i===1;
  const shape=bath?0:choose('plan','Форма~Пішін','Прямая~Тік|Угловая~Бұрышты|П-образная~П-тәрізді');
  const material=choose('mat','Фасады~Қасбет','ЛДСП|МДФ +15%|Эмаль +30%');
  let length=len('len'+bath,bath?'Ширина тумбы, м~Тумба ені, м':'Длина, м~Ұзындығы, м',bath?.8:3);
  if(shape>0)length+=len('len2','Вторая стена, м~Екінші қабырға, м',1.8);
  if(shape===2)length+=len('len3','Третья стена, м~Үшінші қабырға, м',1.6);
  if(bath)choose('sink','Раковина~Қолжуғыш','Слева~Сол жақта|По центру~Ортасында|Справа~Оң жақта');
  if(m==='measure')num('height','Высота, см~Биіктік, см',220,25,420);
  amt=amt*(bath?1:length)*[1,1.15,1.3][material];
  if(n===1){
   amt+=[0,42000,96000][choose('top','Столешница~Үстел беті','Стандарт|Влагостойкая~Суға төзімді|Камень~Тас')];
   amt+=choose('sink','Мойка~Раковина','Без мойки~Раковинасыз|Добавить +35 000 ₸~Қосу +35 000 ₸')*35000;
  }
  if(!bath)spec(+length.toFixed(2)+' '+t('пог. м~қума м'));
  if(!bath){
   const points=['M20 60V15H94V60','M20 60V15H94','M20 15H94'];
   const figure=points[2-shape];
   const priceLabel=t('Длина по стенам~Қабырға бойы');
   markup='<div class="plan span"><svg viewBox="0 0 114 76" aria-hidden="true"><path d="'+figure+'" style="stroke-width:12;opacity:.18"/><path d="'+figure+'" style="stroke-width:1.7"/><path d="M14 4H100M14 1V7M100 1V7"/></svg><div><small>'+priceLabel+'</small><strong>'+length.toFixed(2)+' '+t('м · эскиз~м · сызба')+'</strong></div></div>'+markup
  }
  date('date','Желаемый замер~Өлшеу күні');break
 }
 case 'rent':case 'stay':{
  const stay=m==='stay';
  const start=date('from',stay?'Заезд~Келу':'Получение~Алу');
  const end=date('to',stay?'Выезд~Кету':'Возврат~Қайтару',shiftDay(start),shiftDay(start,stay?2:1));
  const days=Math.round((Date.parse(end)-Date.parse(start))/864e5);
  if(!(days>0))warn('Дата окончания должна быть позже начала~Соңғы күн кейін болуы керек');
  let q=1;
  if(stay){
   const g=num('guests','Гостей~Қонақ саны',2,1,6);
   if(g>2*(i+1))warn('Выберите вариант большей вместимости~Сыйымдылығы көбірек нұсқаны таңдаңыз');
   if(n===4)choose('pet','Питомец~Үй жануары','Нет~Жоқ|С собакой~Итпен|С кошкой~Мысықпен');
   if(n===17)choose('docs','Документы~Құжаттар','Не нужны~Қажет емес|Для командировки~Іссапарға');
   if(n===23)choose('transfer','Трансфер','Не нужен~Қажет емес|Уточнить цену~Бағасын сұрау');
   if(n===36)help('В зоне отдыха есть общая кухня и Wi-Fi.~Ортақ асүй мен Wi-Fi бар.');
   if(n===44)choose('family','Состав~Қонақтар','Взрослые~Ересектер|С детьми~Балалармен');
   if(n===28)help('Ссылка на маршрут есть в разделе контактов.~Бағыт сілтемесі байланыс бөлімінде.');
  }else{
   q=pieces('Инструментов~Құрал саны');time('get','Время выдачи~Алу уақыты');
   help('Расчёт за полные сутки. Время возврата совпадает со временем выдачи.~Толық тәулікке есептеледі. Қайтару уақыты алу уақытымен бірдей.');
  }
  amt*=days*q;spec(t(stay?'Ночей~Түн саны':'Суток~Тәулік')+' · '+days+' × '+money(P[i])+(q>1?' × '+q:''));break
 }
 case 'supply':{
  amt=P.reduce((a,p,j)=>a+p*num('sup'+j,S.goods[j],j===i?1:0,0,500),0);
  if(!amt)warn('Укажите количество материалов~Материал санын енгізіңіз');
  choose('method','Получение~Алу','Самовывоз~Өзім аламын|Уточнить доставку~Жеткізуді сұрау');break
 }
 case 'carpet':case 'clean':case 'doors':case 'ceiling':{
  let area=0;
  amt=rows((k,j)=>{
   const a='row'+j+'-';
   if(m==='doors')return len(a+'w','Ширина, м~Ені, м',.9)*len(a+'h','Высота, м~Биіктігі, м',2)*P[k];
   if(m==='ceiling'){
    const sq=num(a+'m','Площадь, м²~Аудан, м²',16,1,500,.1);area+=sq;
    return sq*P[k]+Math.max(0,num(a+'c','Углов~Бұрыш',4,3,30)-4)*700+num(a+'l','Светильников~Шам саны',4,0,80)*1300;
   }
   if(m==='carpet'||(n===35&&k<2)){
    let sq=len(a+'w','Ширина, м~Ені, м',2)*len(a+'l','Длина, м~Ұзындығы, м',3);area+=sq;return P[k]*sq
   }
   return P[k]*num(a+'qty',k===0?'Мест~Орын саны':'Количество~Саны',k===0?3:1,1,50)
  });
  if(area)spec(+area.toFixed(2)+' м²');
  if(n===3){amt+=num('pram','Коляски · 4 000 ₸~Арба · 4 000 ₸',0,0,8)*4000;text('district','Район выезда~Аудан','Район~Аудан')}
  if(n===14||n===35)choose('delivery','Как передать~Қалай тапсыру','Нужен вывоз~Алып кету керек|Привезу сам~Өзім әкелемін');
  if(m==='ceiling')help('Светильник +1 300 ₸, каждый угол сверх четырёх +700 ₸.~Шам +1 300 ₸, төрттен артық әр бұрыш +700 ₸.');
  date('date',['doors','ceiling'].includes(m)?'Дата замера~Өлшеу күні':'Дата~Күні');break
 }
 case 'floor':{
  let q=num('count','Двери, шт.~Есіктер, дана',1,0,99),area=num('area','Пол, м²~Еден, м²',16,0,900,.1);
  let packs=Math.ceil(area*(1+choose('reserve','Запас~Қор','0%|5%|10%',false,2)*.05)/2.2-1e-9);
  amt=q*P[i]+packs*12900;
  if(!amt)warn('Укажите двери или площадь~Есік саны не ауданды енгізіңіз');
  spec(t('Упаковок ламината~Ламинат қаптамасы')+' · '+packs+' × 12 900 ₸');help('В упаковке 2,2 м². Цена на карточке указана за дверь.~Қаптамада 2,2 м². Карточкада есік бағасы берілген.');break
 }
 case 'kit':{
  amt+=[0,6500,9800][choose('handle','Ручки~Тұтқалар','Не нужны~Қажет емес|Хром|Латунь~Жез')]+[0,3600,5100][choose('hinge','Петли~Топсалар','Не нужны~Қажет емес|2 шт.~2 дана|3 шт.~3 дана')];
  amt*=pieces('Комплектов~Жиынтық');choose('delivery','Получение~Алу','Самовывоз~Өзім аламын|Доставка~Жеткізу');break
 }
 case 'windows':case 'glass':{
  let sq=dims();
  if(m==='glass'&&i===2)sq+=len('wall2','Вторая сторона, м~Екінші жақ, м',1.2)*Number(v.h??1.4);
  if(m==='glass'&&i===0)amt*=[1,1.1,1.2][choose('flaps','Створки~Жақтаулар','1|2|3')];
  const panes=m==='windows'?i+1:i===0?+(v.flaps||0)+1:i+2;
  const panels=Array.from({length:panes},(_,j)=>'<rect x="'+(8+j*84/panes)+'" y="9" width="'+(84/panes-3)+'" height="57" rx="1"/>').join('');
  markup='<div class="plan span"><svg viewBox="0 0 100 76" style="stroke-linejoin:miter" aria-hidden="true"><rect x="4" y="5" width="89" height="65" opacity=".5"/>'+panels+'</svg><div><small>'+t('Площадь конструкции~Құрылым ауданы')+'</small><strong>'+sq.toFixed(2)+' м²</strong></div></div>'+markup;
  amt*=sq*pieces('Конструкций~Құрылым саны');spec(+sq.toFixed(2)+' м² × '+(v.qty||1));date('date','Замер~Өлшеу');break
 }
 case 'pet':{
  const z=choose('goods'+i,'Вариант~Нұсқа',['Лежанка~Төсек|Переноска~Тасымалдаушы|Домик~Үйшік','20 л|40 л|80 л','30 см|45 см|60 см'][i]);
  amt*=[1,1.5,2.25][z];amt+=choose('extra'+i,'Дополнить~Қосымша',['Без дополнений~Қоспау|Игрушка~Ойыншық','Без дополнений~Қоспау|Фильтр~Сүзгі','Без дополнений~Қоспау|Лампа~Шам'][i])*[1800,6500,5500][i];amt*=pieces();break
 }
 case 'shoot':case 'studio':case 'photo':case 'album':case 'print':{
  if(m==='shoot'){
   let photos=num('sku','Товаров~Тауар саны',5,1,500)*num('angles','Ракурсов~Ракурс саны',3,1,12);
   const ret=num('ret','Кадров с ретушью~Ретушь саны',0,0,6000);
   if(ret>photos)warn('Ретушь не может превышать число кадров~Ретушь саны кадрдан аспауы тиіс');
   amt=amt*photos+ret*850;spec(photos+' '+t('кадр. · ретушь +850 ₸ за кадр~кадр · ретушь +850 ₸'));
  }else if(m==='album'){
   let cost=amt+(num('leaf','Разворотов~Айқарма бет',6,4,30)-4)*1100;
   amt=cost*pieces('Альбомов~Альбом саны',20);spec(money(cost)+' / '+t('экземпляр~дана'));
  }else if(m==='studio'){
   amt=amt*num('hrs','Часов~Сағат',1,1,10)+num('shots','Кадров с ретушью~Ретушь саны',5,0,100)*900;
   if(i===2)text('place','Место выезда~Түсірілім орны','Район~Аудан');time()
  }else{
   amt*=num('copies','Тираж~Таралым',m==='print'?100:10,1,10000);
   amt*=choose('speed','Срок~Мерзім','Обычный~Қалыпты|Срочно +30%~Жедел +30%')?1.3:1;
   if(m==='photo')time('get','Выдача~Алу');
   else help('Пример требований к макету · PDF, CMYK, 300 dpi, вылеты по 3 мм.~Макетке талап үлгісі · PDF, CMYK, 300 dpi, 3 мм жиек.');
  }
  date();break
 }
 case 'bloom':{
  const z=choose('bouquet','Размер~Көлемі','S|M +30%|L +60%');
  amt*=1+z*.3;
  const bud=num('budget','Бюджет, ₸~Бюджет, ₸',35000,1000,1000000);
  if(amt>bud)warn('Выберите букет под бюджет или измените сумму~Бюджетке сай гүл таңдаңыз немесе соманы өзгертіңіз');
  if(n===30)choose('swap','Замена цветов~Гүлді ауыстыру','Согласовать~Келісу|Разрешаю~Рұқсат етемін|Без замены~Ауыстырмай');
  text('card','Текст открытки~Ашықхат мәтіні','По желанию~Қалауыңызша',true);
  const delivery=choose('get','Получение~Алу','Курьер~Курьер|Самовывоз~Өзім аламын')===0;
  if(delivery){text('district','Район~Аудан','Район доставки~Жеткізу ауданы');help(n===21?'Бесплатная доставка указана на Картах. Условия по адресу уточняет флорист.~Картада тегін жеткізу көрсетілген. Шартын флорист нақтылайды.':'Стоимость доставки уточняется отдельно.~Жеткізу бағасы бөлек нақтыланады.')}
  date('date','Дата~Күні',dayAt(),dayAt());time();break
 }
 case 'drive':{
  choose('transmission','Коробка~Беріліс қорабы','Механика|Автомат');choose('lesson','Теория~Теория','Утро · 09:00~Таң · 09:00|Вечер · 18:30~Кеш · 18:30|Суббота · 11:00~Сенбі · 11:00');
  choose('start','Старт~Басталуы','Ближайшая группа~Жақын топ|Следующий месяц~Келесі ай',true);
  help((n===16?['8 недель · 10 выездов~8 апта · 10 шығу','10 недель · 16 выездов~10 апта · 16 шығу','4 недели · 6 выездов~4 апта · 6 шығу']:['10 недель · 12 выездов~10 апта · 12 шығу','6 недель · 12 выездов~6 апта · 12 шығу','8 недель · 16 выездов~8 апта · 16 шығу'])[i]);
  help('Перед записью уточните список документов в школе. Для примера — удостоверение, фото и медицинская справка. Не присылайте их в демо.~Құжаттар тізімін мектептен нақтылаңыз. Мысалы, куәлік, фото және медициналық анықтама. Демоға жібермеңіз.');break
 }
 case 'learn':case 'gym':{
  if(m==='gym')amt*=[1,2.7,5][choose('pass','Абонемент~Абонемент','1 мес.~1 ай|3 мес. −10%~3 ай −10%|6 мес. −1 мес.~6 ай −1 ай')];
  else {
   choose('age','Возраст~Жас',n===18||n===50?'5–7|8–10|11–13':'7–11|12–17|18+');
   if(n===10||n===43){
    choose('level','Уровень~Деңгей','A1|A2|B1|B2|Определить~Анықтау',false,4);
    if(n===10)choose('form','Формат','Очно~Офлайн|Онлайн');
    if(n===43)help(['Разговорные ситуации и диалоги~Сөйлесу және диалог','Чтение и аудирование~Оқу және тыңдалым','Пробные задания на время~Уақытқа сынақ тапсырмалары'][i])
   }
  }
  const slots=['Пн, Ср · 09:00~Дс, Ср · 09:00','Вт, Чт · 16:00~Сс, Бс · 16:00','Пн, Пт · 18:30~Дс, Жм · 18:30','Сб · 11:00~Сб · 11:00'];
  const schedule=[slots[i],slots[(i+2)%4],slots[(i+1)%4]];
  let chosen=choose('slot'+i,'Расписание~Кесте',schedule,true);
  if(n===10||n===43||n===50||n===18)help(t('Пример занятия~Сабақ үлгісі')+' · '+t(schedule[chosen])+' · '+(n===18||n===50?'45':'60')+' '+t('минут~минут'));
  if(n===50)choose('second'+i+chosen,'Запасной вариант~Балама уақыт',schedule.filter((x,k)=>k!==chosen),true);
  help('В заявке попросим подтвердить первое занятие. Расписание и цены для примера.~Алғашқы сабақты растауды сұраймыз. Кесте мен баға үлгі ретінде берілген.');break
 }
 case 'dent':{
  if(n===48)choose('language','Язык звонка~Қоңырау тілі','Қазақша|Русский',true,+!kk);
  if(n===38)choose('shift','Смена врача~Дәрігер ауысымы','Утро · 09–13~Таң · 09–13|День · 14–18~Күндіз · 14–18',true);
  date();time('time'+(v.shift||0),n===48?'Время звонка~Қоңырау уақыты':'Время приёма~Қабылдау уақыты',n===38?(+v.shift?'14:30|15:30|17:00':'09:30|10:30|12:00'):'09:30|11:30|14:30|16:00');
  help('Не указывайте диагноз или медицинские сведения. Это пример запроса, время подтверждает клиника.~Медициналық деректерді жазбаңыз. Бұл үлгі, уақытты клиника растайды.');break
 }
 case 'repair':{
  text('brand','Марка~Маркасы',n===39?'Apple':'Bosch');text('model','Модель~Моделі',n===39?'iPhone 13':'Модель~Моделі');
  if(n===31){help('Маркировка обычно находится на рамке дверцы или задней панели. Цена ниже за диагностику.~Модель әдетте есік жақтауында не артқы жағында болады. Төменде тексеру құны көрсетілген.');text('problem','Что случилось~Ақау','Например, не включается~Мысалы, қосылмайды',true)}
  else help('Мастер уточнит наличие запчасти и стоимость по модели телефона.~Шебер бөлшектің бар-жоғын және бағасын нақтылайды.');
  break
 }
 case 'deliver':{
  text('district','Район~Аудан','Ваш район~Аудан');num('floor','Этаж~Қабат',1,1,50);choose('lift','Лифт','Нет~Жоқ|Есть~Бар|Грузовой~Жүк лифті');amt*=pieces();help('Подъём и доставка рассчитываются отдельно.~Көтеру мен жеткізу бөлек есептеледі.');break
 }
 case 'tire':amt*=[1,1.15,1.25,1.45,1.7][choose('radius','Диаметр~Диаметр','R14|R15|R16|R17|R18')]*num('tyres','Колёс~Дөңгелек саны',4,1,8);when();break;
 default:{
  amt*=car();
  if(m==='motor')text('motor','Двигатель~Қозғалтқыш','2.0 л',true);
  when();
  if(m==='align')help('Маршрут к боксу открывается в разделе контактов.~Шеберхана бағыты байланыс бөлімінде.');
 }
 }
 if(n!==38&&n!==19&&n!==48)text('comment','Дополнительно~Қосымша','По желанию~Қалауыңызша',true);
 if(!Number.isFinite(amt)||amt<=0)warn('Проверьте параметры~Мәндерді тексеріңіз');
 if(m==='rent' && v.from&&v.to&&v.to<=v.from)warn('Проверьте даты~Күндерді тексеріңіз');
 const main=multi&&m!=='floor'?[]:[[t('Выбор~Таңдау'),t(S.goods[i])]];
 if(breakdown)list.push([t('Расчёт~Есеп'),breakdown]);
 return {markup,amt:Math.round(amt),breakdown,items:[...main,...list],error};
}
