const paths={
 heart:'M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z',
 left:'m15 5-7 7 7 7', right:'m9 5 7 7-7 7', down:'m6 9 6 6 6-6',
 arrow:'M3 12h18m-7-7 7 7-7 7', ne:'M5 19 19 5M6 5h13v13',
 menu:'M3 6h18M3 12h18M3 18h18',x:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'m4 12 5 5L20 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1M7 17h1m3 0h1',
 people:'M13.5 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-1.5A5 5 0 0 1 7 15h5a5 5 0 0 1 5 4.5V21m0-17a4 4 0 0 1 0 7.4m2 4a5 5 0 0 1 3 4.6v1',
 home:'M2 11 12 2l10 9M4 10v11h16V10M10 21v-7h4v7',tent:'M2 21 12 3l10 18H2Zm5 0 5-9 5 9M12 3v9',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 moon:'M20.7 14a9 9 0 1 1-10.8-10.8A8 8 0 0 0 20.7 14Z',
 photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l6-6 5 5 3-3 4 4M17 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z',
 grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
 compare:'M4 4v16h5V4H4Zm11 0v16h5V4h-5Z',size:'M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7',
 bed:'M2 19V7m20 12v-6H2m3 0V8h5v5m2 0V8h6q4 0 4 5M2 17h20',
 cup:'M3 8h14v5a7 7 0 0 1-14 0Zm14 1h2a3 3 0 1 1-1 6M7 2v2m4-2v2M3 22h16',
 steam:'M4 13q0 8 8 8t8-8H4ZM7 10c3-3-3-4 0-7m5 7c3-3-3-4 0-7m5 7c3-3-3-4 0-7',
 bike:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 16l4-8h7l-5 8H5m6 0L8 5H6m13 11L15 4h3',
 fire:'M12 22C-2 19 11 8 10 2c6 3 7 8 6 10l3-3c3 9-2 13-7 13Zm0 0q-5-3 1-9 5 7-1 9',
 gift:'M2 8h20v4H2zM4 12v9h16v-9M12 8v13m0-13C4 9 3 2 7 2q4 0 5 6c8 1 9-6 5-6q-4 0-5 6Z',
 copy:'M9 8h12v13H9zM5 16H3V3h12v2',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
 phone:'M4 3h4l2 5-2 2q2 4 6 6l2-2 5 2v4C12 24 0 10 4 3Z',
 share:'M12 16V2M7 7l5-5 5 5M4 12v9h16v-9',
 settings:'M3 6h6m4 0h8M3 18h10m4 0h4M9 4v4m8 8v4M3 12h12m4 0h2M15 10v4',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7'
}
function icon(k,size=20,fill=false){
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
}
const emblem=`<svg class="emblem" viewBox="0 0 62 58" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<path d="M10 47 30 15 51 47 31 27 10 47Zm8-1 13-11 12 11-12-5-13 5ZM6 50q24 5 49 0"/>
<path d="m9 24-4 8 4-2-6 10 6-3v8m43-19 4 8-4-2 6 10-6-3v6M9 24l4 8-4-2 3 5m40-9-4 8 4-2-3 5"/>
<path stroke="none" fill="currentColor" d="M30 0q1 6 6 7-5 0-6 6-1-6-6-6 5-1 6-7Zm-12 8q1 4 4 5-3 0-4 4-1-4-4-4 3-1 4-5Zm24 0q1 4 4 5-3 0-4 4-1-4-4-4 3-1 4-5Z"/></svg>`
function t(ru,kk,en){return [ru,kk,en][lang]}
const words={
 dates:()=>t("Выберите даты","Күндерді таңдаңыз","Choose dates"),in:()=>t("Заезд","Келу","Check-in"),out:()=>t("Выезд","Кету","Check-out"),
 guests:()=>t('Гости','Қонақтар','Guests'),houses:()=>t('Домики','Үйлер','Cabins'),type:()=>t('Тип домика','Үй түрі','Cabin type'),
 all:()=>t('Все домики','Барлық үйлер','All cabins'),any:()=>t('Любой','Кез келген','Any type'),
 book:()=>t('Забронировать','Брондау','Book a stay'),find:()=>t('Найти домик','Үй табу','Find a cabin'),
 fav:()=>t('Избранное','Таңдаулылар','Favourites'),compare:()=>t('Сравнить','Салыстыру','Compare'),
 add:()=>t('Добавить','Қосу','Add'),extras:()=>t('Впечатления','Әсерлер','Experiences'),map:()=>t('Территория','Аумақ','Site map'),
 contacts:()=>t('Контакты','Байланыс','Contact'),gallery:()=>t('Галерея','Галерея','Gallery'),
 save:()=>t('Сохранить','Сақтау','Save'),done:()=>t('Готово','Дайын','Done'),clear:()=>t('Сбросить','Тазарту','Clear'),
 total:()=>t('Итого','Барлығы','Total'),close:()=>t('Закрыть','Жабу','Close'),
 admin:()=>t('Кабинет владельца','Иесінің кабинеті','Owner dashboard'),
 from:()=>t('от ','','from '),night:()=>t('за ночь','түнге','per night'),chosen:()=>t('Выбрано','Таңдалды','Selected'),
 yes:()=>t('Да','Иә','Yes'),no:()=>t('Нет','Жоқ','No'),pets:()=>t('С питомцем','Үй жануарымен','With a pet'),
 gift:()=>t('Подарочный сертификат','Сыйлық сертификаты','Gift certificate'),
 demo:()=>t('Демо','Демо','Demo'),wa:()=>t('Перейти в WhatsApp','WhatsApp-қа өту','Open WhatsApp'),
 note:()=>t('Демо · Цены, наличие и иллюстрации условные.','Демо · Бағалар, бос күндер және суреттер үлгі ретінде берілген.','Demo · Prices, availability and imagery are illustrative.'),
 free:()=>t('Свободно','Бос','Available'),busy:()=>t('Занято','Бос емес','Booked'),few:()=>t('Остался один','Біреу қалды','One left')
}
const w=key=>words[key]();
function house(i){
 return [
 [t("А-фрейм","А-фрейм","A-frame"),t("Два этажа, высокие окна и терраса с видом на сосны. Наверху спальня, внизу гостиная с диваном и мини-кухней.","Екі қабат, биік терезелер мен қарағайға қарайтын терраса. Жоғарыда жатын бөлме, төменде диван мен шағын асүй бар.","Two storeys and a pine-facing deck. A loft bedroom above, with a sofa and kitchenette below.")],
 [t("Сфера","Сфера","Dome"),t("Уединённый купол для двоих. Панорамное окно у кровати, мягкое кресло и собственная площадка для завтрака.","Екі адамға арналған күмбез. Төсек жанында үлкен терезе, жайлы орындық пен таңғы асқа арналған алаң бар.","A secluded dome for two, with a picture window by the bed, a reading chair and a private breakfast deck.")],
 [t("Барнхаус","Барнхаус","Barnhouse"),t("Самый просторный дом для семьи или компании. Две спальни, оборудованная кухня и большой общий стол.","Отбасы мен достарға арналған кең үй. Екі жатын бөлме, жабдықталған асүй және үлкен үстел.","Our largest cabin, with two bedrooms, a full kitchen and a large dining table for friends or family.")],
 [t("Тентхаус","Тентхаус","Safari tent"),t("Плотный тент на деревянном настиле. Внутри настоящая кровать и электричество, душ и санузел в отдельном блоке.","Ағаш тұғырдағы шатыр. Ішінде төсек және электр жарығы бар. Душ пен дәретхана бөлек ғимаратта.","A canvas hideaway on a raised wooden deck. Real beds and electricity inside, with showers and toilets in a separate building.")]
 ][i]
}
function options(){return [
 ['cup',t('Завтрак к домику','Үйге таңғы ас','Breakfast delivery'),t('Свежая выпечка, каша и горячий кофе на террасе.','Террасада жаңа піскен нан, ботқа және кофе.','Fresh pastries, porridge and coffee on your terrace.'),3500,t('за гостя в день','әр қонаққа күніне','per guest / day')],
 ['steam',t('Лесная баня','Ормандағы монша','Forest sauna'),t('Два часа в парной для вашей компании.','Топқа арналған екі сағаттық монша.','Two private hours in the steam room.'),18000,t('за 2 часа','2 сағатқа','for 2 hours')],
 ['bike',t('Велопрогулка','Велосеруен','Forest cycling'),t('Прокат велосипедов на два часа, шлемы включены.','Екі сағатқа велосипед пен дулыға жалдау.','Two hours of bike rental with helmets included.'),4000,t('за гостя','әр қонаққа','per guest')],
 ['fire',t('Вечер у гриля','Гриль кеші','BBQ evening'),t('Зона барбекю с углём, решёткой и посудой.','Көмір, тор және ыдыс бар барбекю алаңы.','A private grill spot with charcoal, utensils and tableware.'),7500,t('за вечер','кешке','per evening')]
]}
