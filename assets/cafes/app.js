// Static demos. User input and the cart live only in this tab's memory.
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icon = name => $('#icons').content.querySelector('[data-icon="'+name+'"]').innerHTML;
const site = document.body.className;
const cafe = $('.brand span').textContent;
const hours = document.body.dataset;
const canBook = ['safar','doma'].includes(site);
const dialog = $('dialog');
const panel = $('.sheet-body');
const money = value => value.toLocaleString('ru-RU') + ' ₸';
const items = all('.dish').map(card => ({
  card, name:card.querySelector('h3').textContent, price:Number(card.dataset.price),
  minutes:Number(card.dataset.minutes), count:0
}));
const bag = () => items.filter(item => item.count);
const count = () => items.reduce((sum,item) => sum + item.count, 0);
const subtotal = () => items.reduce((sum,item) => sum + item.count * item.price, 0);
const shipping = () => order.mode === 'Доставка' && count() ? 500 : 0;
const total = () => subtotal() + shipping();
const lead = () => Math.max(10, ...bag().map(item => item.minutes)) + (shipping() ? 30 : 0);
const fee = () => shipping() ? 'Доставка 500 ₸' : 'Без доставки';
const initial = () => ({mode:'С собой', name:'', address:'', comment:'', date:'', time:'',
  editedTime:false, booking:false, hall:'', guests:'2', iftar:false, exact:false});
let order = initial();
let screen = '';
let slide = 0;
let preview = '';

// All six locations use Kazakhstan time, regardless of the visitor’s time zone.
const localFormatter = new Intl.DateTimeFormat('sv-SE',{
  timeZone:'Asia/Almaty',year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
const localNow = () => {
  const [date,time] = localFormatter.format(new Date()).split(' ');
  return {date,time};
};
const minutes = value => Number(value.slice(0,2))*60 + Number(value.slice(3,5));
const pad = n => String(n).padStart(2,'0');
const clock = n => pad(Math.floor(n/60))+':'+pad(n%60);
function earliest() {
  const now = localNow();
  const start = minutes(hours.open)+lead();
  const soon = Math.max(start,Math.ceil((minutes(now.time)+lead())/5)*5);
  if (soon < minutes(hours.close)) return {date:now.date,time:clock(soon)};
  const next = new Date(now.date+'T00:00:00Z');
  next.setUTCDate(next.getUTCDate()+1);
  return {date:next.toISOString().slice(0,10),time:clock(start)};
}
function updateHours() {
  const {time} = localNow();
  const open = time >= hours.open && time < hours.close;
  all('.status').forEach(node => {
    node.classList.toggle('off',!open);
    node.textContent = open ? 'Открыто до '+hours.close : 'Закрыто до '+hours.open;
    node.title = 'По графику кафе, время Казахстана';
  });
}
const dateText = date => date.split('-').reverse().join('.');
const scheduleText = ({date,time}) => (date === localNow().date ? 'сегодня' : dateText(date))+' в '+time;
function updateTime() {
  updateHours();
  if (dialog.open && screen==='cart' && count()) updateBill();
}
updateHours();
setInterval(updateTime,30000);

function stepper(item) {
  const i = item.card.dataset.id;
  const key = (label,op,body) => '<button type="button" data-id="'+i+'" data-action="'+op+'" aria-label="'+label+' · '+item.name+'">'+body+'</button>';
  if (!item.count) return '<button type="button" class="add" data-id="'+i+'" data-action="add" aria-label="В корзину · '+item.name+'">В корзину '+icon('plus')+'</button>';
  return key('Убрать','subtract',icon('minus'))+'<output>'+item.count+'</output>'+key('Добавить','add',icon('plus'));
}
function refresh() {
  const n = count();
  items.forEach(item => item.card.querySelector('.quantity').innerHTML = stepper(item));
  document.body.classList.toggle('has-cart',!!n);
  $('.bar').hidden = !n;
  $('.bar b').textContent = $('.bag b').textContent = n;
  $('.bar strong').textContent = '≈ '+money(total());
  $('.bag').setAttribute('aria-label','Открыть корзину, позиций '+n);
}
function change(id,delta,origin) {
  const item = items[id];
  item.count = Math.max(0,item.count+delta);
  const inSheet = dialog.contains(origin);
  const scroll = dialog.scrollTop;
  refresh();
  if (inSheet) {
    cart();
    dialog.scrollTop = scroll;
  }
  const next = (inSheet ? panel : item.card).querySelector('[data-id="'+id+'"][data-action="'+origin.dataset.action+'"]');
  (next || (inSheet ? panel : item.card).querySelector('button'))?.focus({preventScroll:true});
}
function show(title,html,back='') {
  $('#dialog-title').textContent = title;
  const prev = $('.sheet-head [data-action=back]');
  prev.hidden = !back;
  prev.dataset.to = back;
  panel.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.sheet-head [data-action=close]').focus({preventScroll:true});
}
function button(action,title,type='primary') {
  return '<button type="button" class="btn '+type+'" data-action="'+action+'">'+title+'</button>';
}
function choices(name,label,options,selected) {
  return '<fieldset><legend>'+label+'</legend><div>'+options.map(option =>
    '<label><input type="radio" name="'+name+'" value="'+option+'" '+(option===selected?'checked':'')+'>'+option+'</label>'
  ).join('')+'</div></fieldset>';
}
function modes() {
  return choices('mode','Как получить',['Доставка','С собой','В зале'],order.mode);
}
function updateBill() {
  const ready = earliest();
  const bill = $('.bill');
  if (!bill) return;
  bill.innerHTML = '<div class="line">Блюда <b>'+money(subtotal())+'</b></div>'+
    '<div class="line">Упаковка <b>Включена</b></div>'+
    (shipping() ? '<div class="line">Доставка <b>'+money(shipping())+'</b></div>' : '')+
    '<div class="line total">Итого <span>≈ '+money(total())+'</span></div>'+
    '<small>Цены примерные · '+(shipping()?'Доставим':'Готовность')+' ориентировочно '+scheduleText(ready)+'.</small>';
}
function cart() {
  screen='cart';
  if (!count()) {
    show('Корзина','<p>Здесь появятся выбранные блюда.</p>'+button('menu','Посмотреть меню')+(canBook?button('book','Забронировать стол','border'):''));
    return;
  }
  const rows = bag().map(item => '<div class="row"><div><b>'+item.name+'</b><small>'+money(item.price*item.count)+'</small></div><div class="quantity">'+stepper(item)+'</div></div>').join('');
  const tied = order.booking && order.mode==='В зале';
  show('Корзина',rows+modes()+
    (tied ? '<div class="note">Стол к приходу · '+order.hall+'</div>' : '')+
    (order.iftar?'<div class="note">Предзаказ на ифтар</div>':'')+
    '<div class="bill"></div>'+button('checkout',tied?'К бронированию':'Оформить заказ')+
    (canBook && !tied?button('book','Добавить бронь стола','border'):'')+
    (tied || order.iftar?button('untie',tied?'Убрать бронь':'Убрать пометку об ифтаре','text'):'')+
    button('menu','Добавить блюда','text'));
  updateBill();
}
function book(index) {
  order.booking = true;
  order.mode='В зале';
  order.exact=true;
  order.hall = index === undefined && order.hall ? order.hall : halls()[index||0];
  refresh();
  checkout();
}
function halls() {
  return site==='safar' ? ['Основной зал','Камерный зал'] : ['В общем зале','Рядом с детской зоной'];
}
function checkout() {
  screen='checkout';
  const ready = earliest();
  const tied = order.booking;
  const custom = tied || order.iftar;
  if (custom) order.exact = true;
  if (!order.date || order.date<ready.date || (!order.editedTime && order.date===ready.date && order.time<ready.time)) {
    order.date = ready.date;
    order.time = order.iftar && ready.time<'18:00' ? '18:00' : ready.time;
  }
  const seats = tied ? '<div class="pair"><label>Где сесть<select name="hall">'+halls().map(h=>'<option>'+h+'</option>').join('')+'</select></label><label>Гостей<input type="number" inputmode="numeric" name="guests" required min="1" max="24"></label></div>' : '';
  const note = tied && !count() ? button('menu','Добавить блюда к приходу','border') : '';
  show(tied?'Бронь стола':order.iftar?'Заказ на ифтар':'Оформление',
    '<small>Демо · ничего не отправляем. Укажите вымышленные данные.</small>'+
    '<form method="dialog" autocomplete="off">'+
    (tied ? seats : modes())+
    '<label class="address">Адрес доставки<input name="address" maxlength="180" placeholder="Улица, дом, квартира"></label>'+
    (custom ? '' : choices('when','Когда',['Ближайшее','Ко времени'],order.exact?'Ко времени':'Ближайшее'))+
    '<div class="pair schedule"><label>Дата<input type="date" name="date"></label><label>Время<input type="time" name="time"></label></div>'+
    '<small class="hours"></small>'+
    '<label>Имя<input name="name" maxlength="50" required placeholder="Как к вам обращаться?"></label>'+
    '<label>Комментарий '+(tied && !count()?'к брони':'к заказу')+'<textarea name="comment" maxlength="300" placeholder="'+(site==='light'?'Например, добавьте сыр в бургер':'Пожелания, если есть')+'"></textarea></label>'+
    (count()?'<div class="bill"></div>':'')+note+
    '<button class="btn primary" type="submit">Проверить '+(tied?'бронь':'заказ')+' '+icon('right')+'</button></form>',count()?'cart':'');
  const form = panel.querySelector('form');
  for (const name of ['name','address','comment','date','time','guests','hall']) {
    if (form.elements[name]) form.elements[name].value=order[name];
  }
  syncForm();
}
function syncForm() {
  const fields = $('dialog form').elements;
  const ready = earliest();
  $('.address').hidden = !shipping();
  fields.address.required = !!shipping();
  fields.address.disabled = !shipping();
  $('.schedule').hidden = !order.exact;
  fields.date.min = ready.date;
  fields.date.required = fields.time.required = order.exact;
  fields.date.disabled = fields.time.disabled = !order.exact;
  const min = order.date===ready.date ? ready.time : clock(minutes(hours.open)+lead());
  fields.time.min = min;
  fields.time.max = clock(minutes(hours.close)-1);
  $('.hours').textContent = order.exact ?
    'Местное время с '+min+' до '+fields.time.max+' с учётом подготовки.' :
    'Ориентировочно '+scheduleText(ready)+' по местному времени.';
  updateBill();
}
function record(field) {
  const key = field.name;
  field.setCustomValidity('');
  if (key==='time') order.editedTime=true;
  if (key==='when') order.exact = field.value==='Ко времени';
  else if (Object.hasOwn(order,key)) order[key]=field.value;
  if (key==='mode') {
    if (order.mode!=='В зале') order.booking=false;
    if (screen==='cart') {
      const top = dialog.scrollTop;
      cart();
      dialog.scrollTop=top;
      $('dialog input:checked').focus({preventScroll:true});
    }
    refresh();
  }
  if (['when','date','time','mode'].includes(key) && screen==='checkout') syncForm();
}
panel.addEventListener('input',e => record(e.target));
panel.addEventListener('submit',e => {
  e.preventDefault();
  syncForm();
  const fields = e.target.elements;
  for (const field of [fields.name,fields.address]) {
    if (field.required && !field.value.trim()) field.setCustomValidity('Заполните поле');
  }
  if (!e.target.reportValidity()) return;
  const slot = order.exact ? order : earliest();
  const lines = ['ДЕМО · '+cafe,order.booking?'Бронь стола':order.iftar?'Заказ на ифтар':'Заказ',
    dateText(slot.date)+' в '+slot.time+' · '+order.mode];
  if (order.booking) lines.push(order.hall+' · гостей: '+order.guests);
  if (shipping()) lines.push('Адрес: '+order.address.trim());
  if (count()) {
    lines.push('',...bag().map(i => i.name+' × '+i.count+' — '+money(i.count*i.price)));
    lines.push('Упаковка включена',fee(),'Итого ≈ '+money(total())+' · цены примерные');
  }
  lines.push('','Имя: '+order.name.trim());
  if (order.comment.trim()) lines.push('Пожелания: '+order.comment.trim());
  lines.push('Подтвердите, пожалуйста, время'+(count()?' и сумму.':'.'));
  preview=lines.join('\n');
  message();
});
function message() {
  screen='message';
  show('Сообщение в WhatsApp','<small>Так выглядит запрос в кафе. Это предпросмотр без отправки.</small><div class="summary"></div>'+
    button('done','Завершить демо')+button('checkout','Изменить','text'),'checkout');
  $('.summary').textContent=preview;
}
function done() {
  const title = order.booking ? 'Бронь' : 'Заказ';
  screen='done';
  show('Демо завершено','<span class="success">'+icon('check')+'</span><p>'+title+' остал'+(order.booking?'ась':'ся')+' в демо. В кафе ничего не отправлено. В рабочей версии кафе сможет подтвердить запрос в WhatsApp.</p>'+button('close','Вернуться на сайт'));
  order=initial();
  preview='';
  for (const item of items) item.count=0;
  refresh();
}
function moveSlide(step) {
  slide=(slide+step+3)%3;
  const image = items[slide].card.querySelector('img').cloneNode();
  image.loading='eager';
  $('.frame').replaceChildren(image);
  all('[data-slide]').forEach((el,i) => el.hidden = i!==slide);
  if ($('.stamp')) $('.stamp').innerHTML='<b>'+items[slide].card.querySelector('small').firstChild.textContent+'</b>'+items[slide].name;
}
function filter(category) {
  all('.filters button').forEach(btn => btn.setAttribute('aria-pressed',btn.textContent===category));
  for (const item of items) item.card.hidden=category!=='Все' && item.card.dataset.group!==category;
  if ($('.filters').getBoundingClientRect().top<=1) $('.grid').scrollIntoView({block:'start'});
}
function menu(category='Все') {
  dialog.close();
  filter(category);
  $('.filters').scrollLeft=0;
  $('#menu').scrollIntoView();
}
function toggleNav(open) {
  $('nav').classList.toggle('open',open);
  $('.toggle').setAttribute('aria-expanded',open);
  if (!$('.toggle').dataset.icon) $('.toggle').dataset.icon=$('.toggle').innerHTML;
  $('.toggle').innerHTML=open ? icon('close') : $('.toggle').dataset.icon;
}
const actions = {
  cart,checkout,done,book:()=>book(),menu:()=>menu(),close:()=>dialog.close(),
  hall0:()=>book(0),hall1:()=>book(1),kids:()=>book(1),
  story:()=>$('#feature').scrollIntoView(),prev:()=>moveSlide(-1),next:()=>moveSlide(1),
  filter:()=>menu(site==='light'?'Завтраки':'Лимонады'),
  add:btn=>change(btn.dataset.id,1,btn),subtract:btn=>change(btn.dataset.id,-1,btn),
  back:btn=>actions[btn.dataset.to](),
  untie:()=>{order.iftar=false;order.booking=false;order.exact=false;cart();},
  delivery:()=>{
    order.mode='Доставка';
    refresh();
    count()?cart():menu();
  },
  iftar:()=>{
    order.iftar=true;
    order.exact=true;
    order.mode='В зале';
    refresh();
    order.date='';
    if (count()) cart();
    else show('К ифтару','<p>Добавьте блюда в корзину, затем укажите день и время ифтара. Пометку о предзаказе добавим к сообщению.</p>'+button('menu','Выбрать блюда'));
  },
  chat:()=>{
    show('WhatsApp · демо','<p>В рабочей версии здесь откроется чат с кафе. В демо можно собрать заказ и увидеть текст сообщения без отправки.</p>'+
      button(count()?'cart':'menu',count()?'К заказу':'Выбрать блюда'));
  }
};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if (btn?.matches('.toggle')) return toggleNav(!$('nav').classList.contains('open'));
  if ($('nav').classList.contains('open')) toggleNav(false);
  if (e.target===dialog && e.clientY<dialog.getBoundingClientRect().top) dialog.close();
  if (btn?.matches('.filters button')) filter(btn.textContent);
  if (btn?.dataset.action) actions[btn.dataset.action](btn);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('nav').classList.contains('open')) {
    toggleNav(false);
    $('.toggle').focus();
  }
});
refresh();
