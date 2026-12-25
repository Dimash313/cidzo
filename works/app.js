const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const projects=[
['maison-beauty','Maison Beauty',1,'#f5d9d6','#d499a6','Магазин косметики с подбором ухода по типу кожи и бюджету. Можно собрать подарок и изменить цены в панели управления.','Тері түрі мен бюджетке қарай күтім құралдарын таңдайтын дүкен. Сыйлық жинағын құрастырып, басқару панелінде бағаны өзгертіп көріңіз.','admin'],
['les-i-zvezdy','Лес и Звёзды',2,'#a5c2d5','#596f90','Глэмпинг у Бурабая. Выберите домик и даты, чтобы рассчитать стоимость отдыха.','Бурабай маңындағы глэмпинг. Үй мен күндерді таңдап, демалыс құнын есептеп көріңіз.'],
['jango','JANGO Street Food',3,'#ffda87','#ec9a49','Конструктор комбо с выбором добавок. Посмотрите, как заказ выглядит на экране кухни.','Комбо құрастырып, қоспаларды таңдаңыз. Тапсырыс асүй экранында қалай көрінетінін қарап көріңіз.','kitchen'],
['zhaily','Zhaily Borovoe',2,'#dce1cb','#96b19c','Семейная база отдыха с картой территории, подбором жилья и календарём поездки.','Отбасылық демалыс орны. Картадан үйді қарап, сапар күндерін таңдаңыз.'],
['foodpoint','Food Point',3,'#ffe2c2','#d77f75','Подбор блюд для компании по бюджету. В панели управления можно менять меню и цены.','Бюджетке қарай бірнеше адамға ас таңдаңыз. Басқару панелінде мәзір мен бағаны өзгертіңіз.','admin'],
['burabyte','Burabyte Fish',3,'#b9cbd9','#6e8d99','Заказ рыбы на вес. Стоимость пересчитывается при выборе порции.','Балыққа салмағына қарай тапсырыс беріңіз. Порция өзгерсе, бағасы бірден есептеледі.'],
['astau','ASTAU',3,'#d5d9ba','#93b398','Соберите дастархан на компанию с учётом числа гостей и бюджета.','Қонақ саны мен бюджетке қарай дастархан мәзірін құрастырыңыз.'],
['badr','BADR',3,'#fff0b2','#f6bc40','Бургерная с выбором филиала, акциями и настройкой состава заказа.','Филиалды таңдап, акцияларды көріңіз және бургер құрамын өзгертіңіз.'],
['balgyntamaq','Balgyntamaq',3,'#ffd8af','#de8f6e','Можно оставить разные пожелания к каждому донеру в одном заказе.','Бір тапсырыстағы әр донерге бөлек тілек жазуға болады.'],
['kompot','Компот',3,'#f3ddc1','#d78883','Меню дня и конструктор комплексного обеда с доставкой в офис.','Күннің мәзірін қарап, кеңсеге жеткізілетін түскі ас жинағын құрастырыңыз.'],
['lagman','Лагман Центр',3,'#ddcaab','#a98662','Онлайн-меню для доставки и общего заказа за одним столом.','Жеткізуге немесе бір үстелге ортақ тапсырыс беруге арналған мәзір.'],
['mantovarka','Mantovarka',3,'#d6ccc0','#a3998e','Выбор порции и совместный заказ блюд для нескольких человек.','Порцияны таңдап, бірнеше адамға ортақ тапсырыс беріңіз.']
];
const copy=[
{title:'Наши работы',lead:'Откройте демосайт и попробуйте сами собрать заказ, подобрать уход или выбрать домик у озера.',studio:'Студия веб-разработки',chat:'Обсудить проект',process:'Как мы работаем',cta:'Какой сайт нужен вам?',top:'Наверх',write:'Написать в WhatsApp',admin:'Панель управления',kitchen:'Экран кухни',filters:['Все','Магазины','Отдых','Еда и доставка'],more:'Показать ещё',hide:'Свернуть',wa:'Здравствуйте, Димаш! Посмотрели портфолио CIDZO. Хотим обсудить сайт для нашего бизнеса.',steps:[['Обсуждаем задачу','Вы рассказываете о бизнесе. Вместе выбираем, что покупатель сможет сделать на сайте.'],['Показываем демо','Подбираем стиль и показываем, как всё работает с телефона. Согласуем функции, цену и сроки до начала разработки.'],['Запускаем сайт','Наполняем сайт вашими материалами и проверяем вместе с вами. Оплата после запуска. Домен и хостинг оплачиваются отдельно.']]},
{title:'Жұмыстарымыз',lead:'Демо сайтты ашып, тапсырыс беріп көріңіз. Күтім құралдарын немесе көл жағасындағы үйді өзіңіз таңдай аласыз.',studio:'Веб-әзірлеу студиясы',chat:'Жобаны талқылау',process:'Қалай жұмыс істейміз?',cta:'Сізге қандай сайт қажет?',top:'Жоғары',write:'WhatsApp-қа жазу',admin:'Басқару панелі',kitchen:'Асүй экраны',filters:['Барлығы','Дүкен','Демалыс','Тағам'],more:'Тағы көрсету',hide:'Жинау',wa:'Сәлеметсіз бе, Димаш! CIDZO жұмыстарын көрдік. Бизнесімізге сайт жасатуды талқылағымыз келеді.',steps:[['Мақсатты анықтаймыз','Сіз бизнесіңіз жайлы айтып бересіз. Клиент сайтта не істей алатынын бірге шешеміз.'],['Үлгісін көрсетеміз','Стиль таңдап, сайттың телефонда қалай жұмыс істейтінін көрсетеміз. Мүмкіндіктерін, бағасын және мерзімін алдын ала келісеміз.'],['Сайтты іске қосамыз','Сайтқа материалдарыңызды жүктеп, бірге тексереміз. Ақысын іске қосқан соң төлейсіз. Домен мен хостинг бөлек төленеді.']]}
];
let kz=+(new URLSearchParams(location.search).get('lang')==='kk'),active=0,all=false;
const useIcon=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>';
function href(item,path=''){return '../'+item+'/'+path+'?lang='+(kz?'kk':'ru')}
function refresh(){
 const L=copy[kz],matches=projects.filter(p=>!active||p[2]===active),shown=matches.slice(0,all?matches.length:6);
 $$('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',active===i));
 $('#projects').innerHTML=shown.map((data,i)=>{
 const [slug,name,,c1,c2,,,extra]=data;
 const t=kz?'Ашу':'Открыть';
 return '<article class="project"><a class="main" href="'+href(slug)+'" target="_blank" rel="noopener" aria-label="'+t+' · '+name+'"><span class="stage" style="--bg1:'+c1+';--bg2:'+c2+'"><span class="monitor"><span class="browser"><i></i><i></i><i></i></span><img alt="" width="1090" style="height:auto" '+(i<2?'loading="eager"':'loading="lazy"')+' src="./img/'+slug+'.webp"></span><span class="handset"><img alt="" width="342" style="height:auto" '+(i<2?'loading="eager"':'loading="lazy"')+' src="./img/'+slug+'-m.webp"></span></span><div><div class="caption"><h3>'+name+'</h3>'+useIcon('arrow')+'</div><p>'+data[5+kz]+'</p></div></a>'+(extra?'<div class="sub"><a class="panel" target="_blank" rel="noopener" href="'+href(slug,extra+'.html')+'">'+useIcon('case')+L[extra]+useIcon('arrow')+'</a></div>':'')+'</article>'
 }).join('');
 $('#more').hidden=matches.length<=6;
 $('#more').textContent=all?L.hide+' ↑':L.more+' ('+(matches.length-6)+') ↓';
}
function draw(){
 const L=copy[kz];document.documentElement.lang=kz?'kk':'ru';
 document.title='CIDZO — '+L.title;
 $$('[data-lang]').forEach(n=>n.textContent=L[n.dataset.lang]);
 $('#lang').textContent=kz?'РУС':'ҚАЗ';$('#lang').setAttribute('aria-label',kz?'Русский':'Қазақша');
 $$('.contact').forEach(n=>{n.href='https://wa.me/77025786477?text='+encodeURIComponent(L.wa);n.setAttribute('aria-label',L.write)});
 $('.steps').innerHTML=L.steps.map(([name,desc],i)=>'<section><h3><b>0'+(i+1)+'</b>'+name+'</h3><p>'+desc+'</p></section>').join('');
 $('.filters').innerHTML=L.filters.map((f,i)=>'<button>'+f+'<small>'+projects.filter(p=>!i||p[2]===i).length+'</small></button>').join('');
 $$('.filters button').forEach((b,i)=>b.onclick=()=>{active=i;all=false;refresh()});
 refresh();
}
$('#more').onclick=()=>{all=!all;refresh();if(!all)$('.toolbar').scrollIntoView();else $$('.project')[6].querySelector('a').focus({preventScroll:true})};
$$('.views button').forEach(b=>b.onclick=()=>{$('#projects').classList.toggle('list',b.dataset.view==='list');$$('.views button').forEach(el=>el.setAttribute('aria-pressed',b===el))});
$('#lang').onclick=()=>{kz=1-kz;const u=new URL(location.href);u.searchParams.set('lang',kz?'kk':'ru');history.replaceState(null,'',u.href);draw()};
draw();
