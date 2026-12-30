const $=s=>document.querySelector(s),root=$('#root'),m=$('#modal'),key='rdn-demo5',money=n=>n.toLocaleString('ru-RU')+' ₸',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const read=()=>JSON.parse(localStorage.getItem(key)||'null')||{cart:[],orders:[],ed:{},stock:[40,25,14,10,40,20],wait:20}
let db=read(),cat=0,slide=0,mode=0,kz=localStorage.lang==='kk',search='',last,checkoutData={},tab=0,filter='',timer
const T=(r,k)=>kz?k:r, item=i=>({...dishes[i],...db.ed[i]}),name=i=>esc(kz?item(i).k:item(i).n),pic=i=>item(i).img, price=i=>{let a=item(i);return a.sale&&Date.parse(a.until)>Date.now()?a.sale:a.p}, available=i=>!item(i).off
function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{db=read();toast('Нет места для сохранения. Выберите меньшее фото.');return false}}
function toast(t){let a=$('#toast');(m.open?m:document.body).append(a);a.textContent=t;clearTimeout(timer);timer=setTimeout(()=>a.textContent='',2500)}
const icons={pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13 M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',bag:'M4 7h16l1 14H3L4 7 M8 10V6a4 4 0 0 1 8 0v4',plus:'M12 5v14M5 12h14',x:'M5 5l14 14M5 19L19 5',right:'M4 12h16M13 5l7 7-7 7',left:'M20 12H4M11 5l-7 7 7 7',search:'M17 17l5 5M19 11a8 8 0 1 0-16 0 8 8 0 0 0 16 0',team:'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a8 5 0 0 1 16 0v2M18 4q6 4 0 7M20 15q3 1 2 6',tune:'M3 7h7m4 0h7M3 17h11m4 0h3M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',fire:'M13 2C14 9 3 10 5 17c1 6 13 7 14-1 1-4-1-7-2-8l-2 4c1-5-1-8-2-10Z',heart:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z'}
const ic=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${icons[k]}"/></svg>`
const b=(t,fn,cl='btn')=>`<button type="button" class="${cl}" onclick="${fn}">${t}</button>`,icon=(k,fn,label,cl='')=>`<button class="icon ${cl}" type="button" aria-label="${label}" onclick="${fn}">${ic(k)}</button>`
const chips=(ls,s,fn,small=true)=>`<div class="tabs ${small?'sm':''}">${ls.map((l,i)=>b(l,fn+'('+i+')',i===s?'on':'')).join('')}</div>`
function pop(s,keep=false){delete m.dataset.track;let top=keep?m.scrollTop:0;document.body.append($('#toast'));m.innerHTML=icon('x','closeM()','Закрыть','close')+s;if(!m.open)m.showModal();m.scrollTop=top}
function closeM(){m.close()}
m.onclick=e=>{if(e.target===m&&e.clientX<m.getBoundingClientRect().left)closeM()}
const title=t=>`<h2>${t}</h2>`,sheet=(t,s,keep=false)=>pop(`<div class="inside stack">${title(t)}${s}</div>`,keep)
const sum=(a,fn)=>a.reduce((s,v)=>s+fn(v),0),unit=r=>price(r.i)+sum(r.extra||[],price),total=(a=db.cart)=>sum(a,r=>unit(r)*r.q),count=()=>sum(db.cart,r=>r.q)
const logo=()=>`<a class="logo" href="#home" onclick="window.scrollTo(0,0)"><img src="mark.svg" alt="">Донер<br>на втором</a>`
const menuName=()=>T('Меню','Мәзір'),bagName=()=>T('Корзина','Себет')
function badges(){document.querySelectorAll('.badge').forEach(x=>x.textContent=count()?' · '+count():'');if($('#float')){$('#float').innerHTML=ic('bag')+' '+bagName()+' · '+money(total());$('#float').hidden=!count();$('#float').classList.toggle('hide',!count())}}
function home(){
root.innerHTML=`<div class="wrap"><header>${logo()}<div class="links">${b(menuName(),'go()','')+b(T('На компанию','Достарға'),'group()','')+b(T('Мои заказы','Тапсырыстарым'),'historyList()','')+b(T('Контакты','Байланыс'),'contacts()','')}</div>
${b(ic('pin')+T('Рудный','Рудный')+', '+T('Корчагина, 150','Корчагин, 150'),'contacts()','address flex')}
<div class="flex">${b(kz?'RU':'ҚАЗ','lang()','btn')+b(ic('bag')+bagName()+'<span class="badge"></span>','cart()','btn gold')}</div></header>
<section class="hero"></section>
<section id="menu"><div class="row menu">${title(menuName())}<div class="flex">${b(ic('team')+T('На компанию','Достарға'),'group()','btn desktop')+icon('heart','category(7)','Избранное')+icon('search','toggleSearch()','Поиск')}</div></div><input id="search" class="hide" type="search" placeholder="${T('Найти блюдо','Тағам іздеу')}" oninput="search=this.value;cards()"><div id="cats"></div><div id="items" class="grid"></div></section>
<footer class="stack"><div class="row">${logo()}${b(T('Как нас найти','Мекенжай'),'contacts()')}<a class="btn" href="#staff">${T('Панель сотрудников','Қызметкерлерге')} ${ic('right')}</a></div><small>${T('Демо CIDZO • Иллюстрации условные. Цены со звёздочкой — ориентиры Wolt. Заказы тестовые, без оплаты и отправки в заведение.','CIDZO демосы • Суреттер үлгі ретінде берілген. Жұлдызшалы бағалар Wolt-тан алынған. Тапсырыс жіберілмейді, төлем алынбайды.')}</small></footer></div>
<nav>${[['menu',menuName(),'go()'],['team',T('Компания','Достар'),'group()'],['clock',T('Заказы','Тапсырыс'),'historyList()'],['pin',T('Адрес','Мекенжай'),'contacts()'],['bag','<span>'+bagName()+'<span class="badge"></span></span>','cart()']].map(([i,t,f])=>b(ic(i)+t,f,'')).join('')}</nav>${b('','cart()','btn gold float').replace('<button','<button id="float"')}`
banner(slide);category(cat);badges()
}
function lang(){kz=!kz;localStorage.lang=kz?'kk':'ru';home()}
function banner(n){slide=(n+3)%3
let arr=[[T('Голоден?','Қарның ашты ма?'),T('Мы на Втором.','Біз Екіншіде.'),'grill',T('Собрать донер','Донер жинау'),'build()'],[T('Собери всех','Достармен'),T('за столом.','бірге.'),13,T('Подобрать сет','Сет таңдау'),'group()'],[T('Донер','Қытырлақ'),T('с креветками.','асшаян.'),3,T('Выбрать','Таңдау'),'build(11)']][slide]
$('.hero').innerHTML=`<a class="demo" href="#staff">${T("Демо · Персонал","Демо · Қызметкерлер")} ↗</a><img class="cover" src="a/${arr[2]}.webp" alt="" fetchpriority="high" style="${slide?'width:68%;left:auto;mask-image:linear-gradient(90deg,transparent,black 34%)':''}"><div><div class="eyebrow">${ic('fire')} ${T('Рудный • Тот самый вкус','Рудный • Дәл сол дәм')}</div><h1>${arr[0]}<br><em>${arr[1]}</em></h1><div class="flex flexible">${b(T('Смотреть меню','Мәзір')+ic('right'),'go()','btn gold')+b(ic('tune')+arr[3],arr[4],'btn clear')}</div></div><div class="row"><div class="dots">${[0,1,2].map(i=>`<button aria-label="Слайд ${i+1}" onclick="banner(${i})" class="${slide===i?'active':''}"></button>`).join('')}</div><div class="flex">${icon('left','banner(slide-1)','Назад','clear')+icon('right','banner(slide+1)','Вперёд','clear')}</div></div>`}
function go(){closeM();category(0);$('#menu').scrollIntoView()}
const fav=i=>!!db.likes?.includes(i)
function category(i){cat=i;search='';$('#search').value='';$('#cats').innerHTML=chips([T('Всё меню','Барлығы'),T('Донеры','Донерлер'),T('Сеты и крылья','Сет пен қанат'),T('Рыба','Балық'),T('Закуски','Тіскебасар'),T('Соусы','Тұздықтар'),T('Напитки','Сусындар'),T('Избранное','Таңдаулылар')],cat,'category',false);let t=$('#cats .tabs');t.scrollLeft=Math.max(0,t.children[cat].offsetLeft-innerWidth*.45);cards()}
function toggleSearch(){if($('#search').classList.toggle('hide'))category(0);else{category(0);$('#search').focus()}}
function cards(){if(!$('#items'))return;let order=[0,11,1,28,4,2,3,29,...dishes.map((_,i)=>i)]
$('#items').innerHTML=[...new Set(order)].filter(i=>(!cat||(cat===7?fav(i):item(i).cat===cat))&&name(i).toLowerCase().includes(search.trim().toLowerCase())).map(i=>{
let a=item(i),tag=!available(i)?T('Стоп','Жоқ'):price(i)<a.p?T('Акция','Акция'):i===0?T('Хит','Хит'):i===11?T('Новинка','Жаңа'):i===28?T('На компанию','Достарға'):''
return `<article class="card" onclick="build(${i})"><button aria-label="${name(i)}"><img src="${a.img}" loading="${i<5?'eager':'lazy'}" alt=""></button>${tag?`<span class="tag ${i===0?'hit':''}">${tag}</span>`:''}<div class="pad"><h3>${name(i)}</h3><div class="row"><span class="price">${money(price(i))}${a.test?'<small>*</small>':''}</span>${icon('plus','event.stopPropagation();build('+i+')','Выбрать '+name(i),'gold')}</div></div></article>`}).join('')||`<p>${T('Здесь пока пусто','Әзірге бос')}</p>`}
function contacts(){sheet('Донер на Втором',`<p>${T('Рудный, ул. Павла Корчагина, 150 · у магазина «Заман»','Рудный, Павел Корчагин көшесі, 150 · «Заман» дүкенінің жанында')}</p><p>${T('В Instagram указано 11:00–21:00. Перед поездкой уточните часы работы.','Instagram бойынша 11:00–21:00. Жұмыс уақытын нақтылаңыз.')}</p><a href="tel:+77753969875">+7 775 396 98 75</a><a class="btn gold" target="_blank" rel="noopener" href="https://yandex.kz/maps/org/ekinshide_doner/117704825924/">${ic('pin')} ${T('Открыть карту','Карта')}</a><a class="btn" href="https://www.instagram.com/doner_na_vtorom_rdn/" target="_blank" rel="noopener">Instagram</a><a class="btn" href="#staff" onclick="closeM()">${T('Панель сотрудников','Қызметкерлерге')}</a>`)}

let draft
const mainIds=[0,1,4,11],base=i=>i===2?0:i===3?1:i,opts=()=>T(['Фирменный','Чесночный','Острый','Без соуса'],['Фирмалық','Сарымсақ','Ащы','Тұздықсыз']),veg=()=>T(['Лук','Огурцы','Помидоры','Морковь','Капуста','Фри'],['Пияз','Қияр','Қызанақ','Сәбіз','Қырыққабат','Фри'])
const details=r=>[r.s!=null?opts()[r.s]:'',r.no?.length?T('Убрать ','Алып тастау ')+r.no.map(j=>veg()[j]).join(', '):'',...(r.extra||[]).map(i=>'+ '+name(i)),esc(r.who)].filter(Boolean).join(' · ')
const counter=(n,f)=>`<div class="counter">${b('−',f+'-1)','')}<span>${n}</span>${b('+',f+'1)','')}</div>`
function build(i=0){draft={i,q:1,extra:[],no:[],s:mainIds.includes(base(i))?0:null};showDish()}
function taste(j){draft.i=mainIds[j];draft.no=[];showDish(true)}
function size(j){draft.i=base(draft.i)+j*2;showDish(true)}
function sauce(j){draft.s=j;showDish(true)}
function change(n){draft.q=Math.min(99,Math.max(1,draft.q+n));showDish(true)}
function flip(a,v){a.includes(v)?a.splice(a.indexOf(v),1):a.push(v)}
function like(){flip(db.likes??=[],draft.i);save();cards();showDish(true)}
function composition(u,r){
 const v=(u===11?[1,2,4]:u===1?[1,2]:[1,2,3,5]).filter(i=>!r.no.includes(i))
 const pieces=[['#c38948',T('Лаваш','Лаваш')],['#ae5220',u===11?T('Креветки','Асшаян'):u===1?T('Говядина','Сиыр еті'):T('Курица','Тауық')],...v.map(j=>[['','#6b972c','#dd4022','#ef7612','#8b447c','#efa924'][j],veg()[j]]),...(u===4?[['#e89a04',T('Сыр','Ірімшік')]]:[]),...(r.s!==3?[['#ded0a8',opts()[r.s]]]:[]),...r.extra.map(i=>[i===36?'#709634':'#edac10',name(i)])]
 return '<div class="layers">'+pieces.map(([color,t],j)=>'<div style="--c:'+color+';--j:'+j+'">'+t+'</div>').join('')+'</div>'
}
function showDish(keep=false){
let r=draft,i=r.i,u=base(i),custom=mainIds.includes(u),a=item(i)
let choices=custom?`<small>${T('Начинка','Салмасы')}</small>${chips(T(['Курица','Говядина','С сыром','Креветки'],['Тауық','Сиыр еті','Ірімшік','Асшаян']),mainIds.indexOf(u),'taste')}
${u<2?chips([T('Классика','Классика')+' · '+money(price(u)),'2XL · '+money(price(u+2))],i===u?0:1,'size'):''}
<small>${T('Соус','Тұздық')}</small>${chips(opts(),r.s,'sauce')}
<div class="flex flexible">${(u===11?[1,2,4]:u===1?[1,2]:[1,2,3,5]).map(j=>`<label class="flex"><input type="checkbox" ${r.no.includes(j)?'checked':''} onchange="flip(draft.no,${j});showDish(true)">${T('Убрать ','Алып тастау ')}${veg()[j].toLowerCase()}</label>`).join('')}</div>
${[36,35].filter(available).map(j=>`<label class="row">${name(j)} +${money(price(j))}<input type="checkbox" ${r.extra.includes(j)?'checked':''} onchange="flip(draft.extra,${j});showDish(true)"></label>`).join('')}`:''
let description=({0:T('Курица, фри, огурцы, помидоры, корейская морковь, фирменный соус','Тауық, фри, қияр, қызанақ, корей сәбізі, фирмалық тұздық'),1:T('Говядина, свежие овощи, соус и мягкий лаваш','Сиыр еті, көкөністер, тұздық және лаваш'),11:T('Креветки в панировке, два вида капусты, огурцы, томаты и соус','Қытырлақ асшаян, екі түрлі қырыққабат, қияр, қызанақ пен тұздық'),28:T('Фри, сырные палочки, говяжьи колбаски, мини-чебуреки, стрипсы и два соуса','Фри, ірімшік таяқшалары, шұжықтар, шағын чебуректер, стрипстер мен екі тұздық')})[u]||''
pop(`<div class="visual"><img class="wide" src="${a.img}" alt="">${custom?composition(u,r):''}</div><div class="inside stack"><div class="row">${title(name(i))}${icon('heart','like()',T('В избранное','Таңдау'),fav(i)?'gold':'')}</div>${description&&!r.no.length&&!r.s?'<p>'+description+'</p>':''}${choices}<small>${a.test?T('Ориентир Wolt · ','Wolt бағасы · '):''}${T('Демо. Состав и цены уточняются.','Демо. Құрамы мен бағасын нақтылаңыз.')}</small>
<input maxlength="26" placeholder="${T('Для кого? Необязательно','Кімге? Міндетті емес')}" value="${esc(r.who)}" oninput="draft.who=this.value"><div class="row dock">${counter(r.q,'change(')}${available(i)?b(ic('bag')+money(unit(r)*r.q),'add([draft])','btn gold grow'):'<p>'+T('Закончилось','Таусылды')+'</p>'}</div></div>`,keep)}
function add(rows){if(!rows.length||rows.some(r=>![r.i,...r.extra||[]].every(available)))return toast(T('Проверьте наличие','Қолжетімділігін тексеріңіз'));db.cart.push(...structuredClone(rows));save();closeM();badges();toast(T('В корзине · ','Себетте · ')+money(total()))}
let pack=[],people=4,limit=12000
function group(){sheet(T('На компанию','Достарға'),`<div class="row"><label>${T('Гостей','Адам саны')}<input id="people" type="number" min="1" max="30" value="${people}" oninput="suggest()"></label><label>${T('Бюджет, ₸','Бюджет, ₸')}<input id="limit" type="number" min="1" value="${limit}" oninput="suggest()"></label></div><div id="pack" class="stack"></div>`);suggest()}
function suggest(){people=+$('#people').value;limit=+$('#limit').value
let seen=new Set();$('#pack').innerHTML='';pack=[]
if(people>0&&Number.isInteger(people)&&people<=30&&limit>0)for(let pool of [[0,1,11,4],[11,1,3,0],[4,2,0,1],[0,0]]){
let ids=mainIds.filter(available).sort((a,b)=>price(a)-price(b));if(!ids.length)break
let left=limit,rows=[]
for(let j=0;j<people;j++){let i=[pool[j%pool.length],...ids].find(i=>available(i)&&price(i)+(people-j-1)*price(ids[0])<=left);if(i==null)break;left-=price(i);let r=rows.find(r=>r.i===i);r?r.q++:rows.push({i,q:1})}
if(sum(rows,r=>r.q)!==people)continue
for(let i of [28,29,20,21,33])if(available(i)&&left>=price(i)){rows.push({i,q:1});left-=price(i);break}
let k=rows.map(r=>r.i+'-'+r.q).sort().join();if(seen.has(k))continue;seen.add(k)
$('#pack').innerHTML+=`<div class="panel stack"><h3>${money(total(rows))} · ${money(Math.ceil(total(rows)/people))} ${T('на гостя','адамға')}</h3><p>${rows.map(r=>r.q+' × '+name(r.i)).join(', ')}</p>${b(T('Добавить набор','Сетті қосу'),'add(pack['+pack.length+'])','btn gold')}</div>`;pack.push(rows)}
if(!pack.length)$('#pack').textContent=T('Укажите от 1 до 30 гостей и увеличьте бюджет.','1–30 адамды таңдап, бюджетті көбейтіңіз.')}
function qty(i,d){if(!(db.cart[i].q+=d))db.cart.splice(i,1);save();badges();cart(true)}
const types=()=>T(['Самовывоз','Доставка','За столом'],['Алып кету','Жеткізу','Залда'])
function fulfil(j){mode=j;cart(true)}
function cart(keep=false){let a=db.cart
if(!a.length)return sheet(bagName(),b(T('Выбрать блюда','Тағам таңдау'),'go()','btn gold'))
sheet(bagName(),`<div>${a.map((r,j)=>`<div class="line flex"><img class="thumb" src="${pic(r.i)}" alt=""><div class="grow">${name(r.i)}<br><small>${details(r)}</small><div class="warn">${money(unit(r)*r.q)}</div></div>${counter(r.q,'qty('+j+',')}</div>`).join('')}</div>
${chips(types(),mode,'fulfil')}
<form class="stack" onsubmit="place(event)">
${mode?`<input required maxlength="90" placeholder="${mode===1?T('Условный адрес','Үлгі мекенжай'):T('Стол №','Үстел №')}" value="${esc(checkoutData[mode])}" oninput="checkoutData[mode]=this.value">`:'<p>Рудный · Корчагина, 150</p>'}
<label>${T('Время','Уақыт')}<select onchange="checkoutData.when=this.value">${[T('Как можно скорее','Мүмкіндігінше тез'),'30 мин','60 мин','90 мин'].map(v=>`<option ${v===checkoutData.when?'selected':''}>${v}</option>`).join('')}</select></label>
<input maxlength="120" placeholder="${T('Комментарий кухне','Асханаға ескерту')}" value="${esc(checkoutData.note)}" oninput="checkoutData.note=this.value">
<div class="row"><b>${T('За блюда','Тағамдар')}</b><strong class="big">${money(total())}</strong></div>
<small>${T('Демо без оплаты. Не вводите личные данные. Стоимость доставки уточняется отдельно.','Төлемсіз демо. Жеке деректерді енгізбеңіз. Жеткізу бөлек есептеледі.')}</small>
<button class="btn gold" ${db.paused?'disabled':''}>${db.paused?T('Приём приостановлен','Қабылдау тоқтатылды'):T('Оформить тестовый заказ','Сынақ тапсырыс беру')}</button>
${b(T('Черновик WhatsApp','WhatsApp мәтіні'),'preview()')+b(T('Ссылка на корзину','Себет сілтемесі'),'share()')}</form>`,keep)}
function copy(t){navigator.clipboard?.writeText(t).then(()=>toast(T('Скопировано','Көшірілді'))).catch(()=>prompt('Копировать',t))||prompt('Копировать',t)}
function preview(){let text=['ДЕМО • '+types()[mode],...db.cart.map(r=>r.q+' × '+name(r.i)+' '+details(r)+' — '+money(unit(r)*r.q)),money(total()),mode?esc(checkoutData[mode]):'',esc(checkoutData.when),esc(checkoutData.note)].filter(Boolean).join('\n')
sheet('WhatsApp',`<textarea readonly rows="9" id="text">${text}</textarea>${b(T('Скопировать','Көшіру'),"copy($('#text').value)",'btn gold')+b(bagName(),'cart()')}`)}
function share(){let code=db.cart.map(r=>[r.i,r.q,r.s??'',(r.no||[]).join('.'),(r.extra||[]).join('.')].join('-')).join('_')
copy(location.href.split('#')[0]+'#list='+code);toast(T('Снимок корзины без имён. Изменения не синхронизируются.','Есімсіз себет көшірмесі. Өзгерістер синхрондалмайды.'))}
function imported(){
let rows=location.hash.slice(6).split('_').slice(0,60).filter(s=>/^\d{1,2}-\d{1,2}-[0-3]?-[0-5.]*-[0-9.]*$/.test(s)).map(t=>{let [i,q,s,n,e]=t.split('-');return {i:+i,q:+q,s:s===''?null:+s,no:n.split('.').filter(Boolean).map(Number).filter(x=>x<6),extra:[35,36].filter(x=>e.split('.').includes(String(x)))}}).filter(r=>dishes[r.i]&&r.q>0)
history.replaceState({},'','#home');if(rows.length)sheet(bagName(),`<p>${rows.map(r=>r.q+' × '+name(r.i)).join(', ')}</p>${b('+ '+money(total(rows)),'add(pack[0])','btn gold')}`);pack=[rows]}
const stages=o=>T(['Принят','Готовим','Готов',...(o.mode===1?['У курьера']:[]),'Выдан'],['Қабылданды','Дайындалуда','Дайын',...(o.mode===1?['Жолда']:[]),'Берілді'])
function place(e){e.preventDefault();if(!db.cart.length||db.paused)return
if(mode&&!checkoutData[mode]?.trim())return toast(T('Уточните данные','Нақтылаңыз'))
if(db.cart.some(r=>![r.i,...r.extra||[]].every(available)))return toast(T('Позиция закончилась, удалите её из корзины','Тағам таусылды'))
let ord={id:101+db.orders.length,at:Date.now(),step:0,mode,info:mode?checkoutData[mode]:'',note:checkoutData.note,when:checkoutData.when,amount:total(),rows:db.cart.map(r=>({...r,cost:unit(r),label:item(r.i).n}))}
db.orders.unshift(ord);db.cart=[];checkoutData={};if(!save())return;badges();track(ord.id)}
function lines(o){return o.rows.map(r=>`<div class="line">${r.q} × ${name(r.i)}<br><small>${details(r)}</small></div>`).join('')}
function track(id){let o=db.orders.find(r=>r.id===id);if(!o)return closeM()
sheet(T('Заказ №','Тапсырыс №')+id,`<small>${T('Демо • заказ сохранён только в этом браузере','Демо • тек осы браузерде сақталған')}</small><div class="flex">${stages(o).map((s,i)=>'<div class="step '+(i<=o.step?'done':'')+'"></div>').join('')}</div><h3><em>${stages(o)[o.step]}</em> · ${types()[o.mode]}</h3><p>${esc(o.info)} ${esc(o.when)} ${esc(o.note)}</p><div>${lines(o)}</div><strong class="price">${money(o.amount)}</strong>${b(T('Повторить по текущим ценам','Қайта тапсырыс беру'),'repeat('+id+')')}<a href="#staff" class="btn gold" onclick="closeM()">${T('На экран кухни','Асханаға')} →</a>`);m.dataset.track=id}
m.onclose=()=>{if(!m.open)delete m.dataset.track}
function repeat(id){add(db.orders.find(o=>o.id===id).rows.map(({cost,label,...v})=>v))}
function historyList(){sheet(T('Мои заказы','Тапсырыстарым'),db.orders.map(o=>b('№'+o.id+' · '+stages(o)[o.step]+' · '+money(o.amount),'track('+o.id+')')).join('')||b(menuName(),'go()','btn gold'))}

const inventory=['Лаваш, шт.','Курица, порции','Говядина, порции','Креветки, порции','Овощи, порции','Сыр, порции']
function recipe(i){return item(i).cat===1?[0,4,[1,3,10,12].includes(i)?2:i===11?3:1,...(i===4?[5]:[])]:[]}
function advance(id){
let o=db.orders.find(r=>r.id===id);if(!o||o.step>=stages(o).length-1)return
if(o.step===0){let stock=db.stock.slice()
for(let r of o.rows)for(let j of recipe(r.i))stock[j]-=r.q*([2,3].includes(r.i)?2:1)
if(stock.some(n=>n<0))return toast('Не хватает продуктов. Проверьте склад.')
db.stock=stock}
o.step++;save();staff()
}
function kitchen(courier=false){let orders=db.orders.filter(o=>courier?o.mode===1&&o.step>=2&&o.step<4:o.step<stages(o).length-1)
return `<div class="row flexible"><h2>${courier?'Доставка':'Заказы'} · ${orders.length}</h2>${b(db.paused?'Возобновить приём':'Пауза приёма','db.paused=!db.paused;save();staff()')}</div><p class="mini">Тестовые заявки этого браузера. При переходе к готовке списываются ингредиенты донеров.</p>
<div class="grid">${orders.map(o=>`<div class="panel stack"><div class="row"><h2>№${o.id}</h2><em>${stages(o)[o.step]}</em></div>
<small>${new Date(o.at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})} · <span data-time="${o.at}"></span> мин · ${types()[o.mode]}</small><b>${esc(o.info)} ${esc(o.when)}</b><em>${esc(o.note)}</em><div>${lines(o)}</div><strong class="big">${money(o.amount)}</strong>${b('→ '+stages(o)[o.step+1],'advance('+o.id+')','btn gold')}</div>`).join('')||'<p>Нет заказов на этом этапе.</p>'}</div><a class="btn" href="#home">Сделать тестовый заказ</a><h3>Выданные заказы</h3>${db.orders.filter(o=>o.step===stages(o).length-1&&(!courier||o.mode===1)).map(o=>`<div class="line">№${o.id} · ${money(o.amount)} · ${types()[o.mode]}</div>`).join('')||'<small>Пока пусто</small>'}`}
function switchTab(i){tab=i;staff()}
function staff(){kz=false
root.innerHTML=`<div class="wrap" id="admin"><header>${logo()}<div class="eyebrow">Демо</div><a href="#home" class="btn gold">Витрина →</a></header>
${chips(['Кухня','Меню','Курьер','Склад','Отчёты','QR и экран'],tab,'switchTab',false)}
<section class="stack">${[()=>kitchen(),editor,()=>kitchen(true),stockView,stats,qrView][tab]()}</section><footer><p>Панель для демонстрации. Нет связи с кассой, сервером или реальной кухней. Изменения хранятся в вашем браузере.</p></footer></div>`
if(tab===5)qr();tick()}
function tick(){document.querySelectorAll('[data-time]').forEach(x=>x.textContent=Math.floor((Date.now()-Number(x.dataset.time))/60000))}
setInterval(tick,15000)
function editor(){return `<h2>Меню · 41 позиция</h2><small>Цены со звёздочкой — ориентиры Wolt. Изменения сразу видны на витрине в этом браузере.</small><input type="search" placeholder="Поиск блюда" value="${esc(filter)}" oninput="filter=this.value;matches()"><div id="manage">${matches(true)}</div>`}
function matches(render=false){let s=dishes.map((v,i)=>name(i).toLowerCase().includes(filter.toLowerCase())?`<div class="flex line"><img class="thumb" src="${pic(i)}" alt=""><div class="grow">${name(i)}<br><em>${money(price(i))}${item(i).test?'*':''}</em></div>${b(available(i)?'В меню':'Стоп','stopItem('+i+')','btn mini '+(available(i)?'':'gold'))}${icon('tune','edit('+i+')','Изменить '+name(i))}</div>`:'').join('');if(render)return s;$('#manage').innerHTML=s}
function update(i,obj){db.ed[i]={...db.ed[i],...obj};if(save()){closeM();matches();toast('Сохранено')}}
function stopItem(i){update(i,{off:available(i)})}
function edit(i){let a=item(i);sheet('Изменить блюдо',`<form class="stack" onsubmit="editSave(event,${i})">
<label>Название<input name="ru" value="${esc(a.n)}" required maxlength="56"></label><label>Қазақша<input name="kk" value="${esc(a.k)}" required maxlength="56"></label>
<label>Цена, ₸<input type="number" min="1" max="999999" name="price" value="${a.p}" required></label><label>Цена по акции, ₸<input type="number" min="1" name="sale" value="${a.sale||''}"></label><label>Окончание акции<input type="datetime-local" name="until" value="${esc(a.until)}"></label>
<label>Заменить иллюстрацию<input type="file" name="file" accept="image/jpeg,image/webp,image/png"></label><button class="btn gold">Сохранить</button>${b('Восстановить исходные данные','db.ed['+i+']={};update('+i+',{})')}</form>`)}
async function editSave(e,i){e.preventDefault();let f=new FormData(e.target),obj={n:f.get('ru').trim(),k:f.get('kk').trim(),p:+f.get('price'),test:false,sale:+f.get('sale'),until:f.get('until')}
if(!obj.n||!obj.k)return toast('Заполните оба названия')
if(obj.sale&&(!(Date.parse(obj.until)>Date.now())||obj.sale>=obj.p))return toast('Проверьте цену акции и дату окончания')
if(f.get('file').size){try{let bitmap=await createImageBitmap(f.get('file')),c=document.createElement('canvas');c.width=c.height=480;let a=Math.min(bitmap.width,bitmap.height);c.getContext('2d').drawImage(bitmap,(bitmap.width-a)/2,(bitmap.height-a)/2,a,a,0,0,480,480);obj.img=c.toDataURL('image/webp',.78)}catch{return toast('Не удалось прочесть фото')}}
update(i,obj)}
function stockView(){return `<h2>Тестовые остатки</h2><p>Условная карта для донеров. На обычный списываем лаваш, порцию овощей и начинки, на XXL — по две. Для сырного добавляем сыр. Другие блюда не списываются.</p>
<form class="stack panel" onsubmit="event.preventDefault();db.stock=Array.from(this.querySelectorAll('input'),x=>+x.value);save();staff();toast('Склад обновлён')">${inventory.map((n,i)=>`<label class="row">${n} ${db.stock[i]<5?'<em>Мало</em>':''}<input style="max-width:96px" type="number" min="0" max="10000" required value="${db.stock[i]}"></label>`).join('')}<button class="btn gold">Сохранить остатки</button></form>`}
let days=1
function stats(){let start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1)
let a=db.orders.filter(o=>o.at>=start&&o.step===stages(o).length-1),revenue=sum(a,o=>o.amount),sold={},hours={}
for(let o of a){for(let r of o.rows)sold[r.i]=(sold[r.i]||0)+r.q;let h=new Date(o.at).getHours();hours[h]=(hours[h]||0)+1}
return `<h2>Выданные заказы</h2>${chips(['Сегодня','7 дней','30 дней'],[1,7,30].indexOf(days),'period')}
<div class="grid">${[['Сумма заказов',money(revenue)],['Заказы',a.length],['Средний чек',money(Math.round(revenue/(a.length||1)))]].map(([l,n])=>`<div class="panel stack">${l}<strong class="big">${n}</strong></div>`).join('')}</div><p>Только демо. Платежи не проводятся.</p><h3>Выбор гостей</h3>${Object.entries(sold).sort((a,b)=>b[1]-a[1]).map(([i,n])=>`<div>${name(i)} · ${n} шт.<div class="bar" style="width:${n*100/Math.max(...Object.values(sold))}%"></div></div>`).join('')||'<p>Данные появятся после выдачи первого заказа.</p>'}<h3>По часам</h3>${Object.entries(hours).map(([k,n])=>k+':00 — '+n).join(' · ')}`}
function period(i){days=[1,7,30][i];staff()}
function qrView(){return `<h2>Меню по QR</h2><div class="duo"><div class="panel stack"><label>Номер столика<input type="number" min="1" max="999" value="1" id="table" oninput="qr()"></label><canvas id="qr"></canvas><a class="btn" download="table.png" id="down">Скачать QR</a></div><div class="panel stack"><p>Код открывает демо на телефоне гостя. Тестовые заказы остаются на устройстве гостя.</p><a class="btn gold" href="#tv">Экран меню →</a></div></div>`}
function qr(){let bad=!$('#table').value||!$('#table').checkValidity();$('#down').hidden=bad;$('#qr').hidden=bad;if(bad)return;makeQR($('#qr'),location.href.split('#')[0]+'#table='+$('#table').value,{width:300}).then(()=>$('#down').href=$('#qr').toDataURL())}
function route(){closeM();last=location.hash;window.scrollTo(0,0);if(last==='#staff')return staff()
kz=localStorage.lang==='kk';cat=0;search=''
if(last==='#tv'){root.innerHTML=`<div class="wrap"><header>${logo()}<a href="#staff">← Панель</a></header><div class="grid">${[0,1,11,4,2,3,28,29].filter(available).map(i=>`<div class="card"><img src="${pic(i)}"><div class="pad"><h3>${name(i)}</h3><em class="big">${money(price(i))}</em></div></div>`).join('')}</div><footer>Демо • примерные цены</footer></div>`;return}
home();if(last.startsWith('#list='))imported();if(/^#table=d{1,3}$/.test(last)){mode=2;checkoutData[2]=last.split('=')[1];toast('Стол №'+checkoutData[2])}}
onhashchange=route
onstorage=e=>{if(e.key!==key)return;db=read();if(m.open&&m.dataset.track)return track(+m.dataset.track);if($('#admin')&&!m.open)staff();else if(last==='#tv')route();else if($('#items')){cards();badges();if(m.open){closeM();toast(T('Меню обновлено','Мәзір жаңартылды'))}}}
route()
