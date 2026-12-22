{
// ===== Данные компании: под клиента меняется только этот блок =====
const MODELS=[
{id:'line',t:'Линия',d:'Вертикальные рейки',p:215000,u:['house','flat'],c:'graphite',h:'bar',f:'black'},
{id:'ornament',t:'Мұра',d:'Орнамент «қошқар мүйіз»',p:298000,u:['house'],c:'emerald',h:'lever',f:'brass'},
{id:'light',t:'Жарық',d:'Высокое окно из триплекса',p:276000,u:['house','glass'],c:'umber',h:'bar',f:'steel'},
{id:'classic',t:'Классика',d:'Две объёмные филёнки',p:198000,u:['house','flat'],c:'marine',h:'lever',f:'brass'},
{id:'horizon',t:'Көкжиек',d:'Металлические вставки',p:234000,u:['flat','house'],c:'oxide',h:'bar',f:'brass'},
{id:'forged',t:'Ұста',d:'Ковка и стекло',p:342000,u:['house','glass'],c:'chocolate',h:'lever',f:'black'}];
const COLORS={graphite:['Графит','#2f3437'],oxide:['Красная охра','#6d2a1f'],marine:['Морской','#24435a'],emerald:['Изумруд','#174239'],umber:['Умбра','#5b5147'],chocolate:['Шоколад','#3c261c'],chalk:['Меловой','#d9d5cc']};
const OPT={handle:{bar:['Скоба',18000],lever:['Нажимная',0]},fin:{black:['Чёрная',0],steel:['Сталь',4000],brass:['Латунь',9000]},side:{l:['Слева',0],r:['Справа',0]},lock:{one:['Один замок',0],two:['Два замка',26000]},warm:{std:['Для квартиры',0],pro:['Для улицы',38000]}};
const INSTALL=35000,STATUS=['Новая','Замер назначен','Изготовление','Установлена'],STXT=['Заявка получена','Мастер приедет на замер','Дверь изготавливается','Дверь установлена'];
const USE={all:'Все',house:'Для дома',flat:'Для квартиры',glass:'Со стеклом'};
const LAY=[['Сталь снаружи','2 мм','#8b4a35',26],['Утеплитель','60 мм','#d9b45f',150],['Рёбра жёсткости','4 шт.','#8d9499',34],['Второй контур уплотнения','2 линии','#4b4643',20],['Панель под дуб','10 мм','#c0905a',44]];
// ===== Состояние =====
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>n.toLocaleString('ru-RU')+' ₸',KEY='bosaga-demo-1';
const model=id=>MODELS.find(m=>m.id===id),cfgOf=m=>({style:m.id,color:m.c,handle:m.h,fin:m.f,side:'r',lock:'one',warm:'std',w:96,h:205});
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const seedOrders=()=>[{id:1043,n:'Пример 1',cfg:{...cfgOf(MODELS[1]),lock:'two',warm:'pro'},st:2},{id:1042,n:'Пример 2',cfg:{...cfgOf(MODELS[4]),w:90},st:1},{id:1041,n:'Пример 3',cfg:cfgOf(MODELS[3]),st:3}].map(o=>({...o,sample:true,sum:0}));
let S={cfg:cfgOf(MODELS[0]),price:{},orders:null,mine:null,use:'all',form:{}};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v)S={...S,...v,form:{}}}catch{}
const base=id=>S.price[id]??model(id).p;
const bill=c=>{const m=model(c.style),k=Math.max(1,c.w*c.h/(96*205)),r=[[`${m.t}, ${c.w} × ${c.h} см`,Math.round(base(c.style)*k/1000)*1000]];const a=(x,n)=>{const o=OPT[x][c[x]];if(o[1])r.push([n||o[0],o[1]])};a('handle','Ручка-скоба');a('fin','Фурнитура: '+OPT.fin[c.fin][0].toLowerCase());a('lock','Второй замок');a('warm','Утепление для улицы');r.push(['Установка',INSTALL]);return{r,sum:r.reduce((s,x)=>s+x[1],0)}};
if(!S.orders){S.orders=seedOrders();S.orders.forEach(o=>o.sum=bill(o.cfg).sum)}
const save=()=>{try{const{form,...v}=S;localStorage.setItem(KEY,JSON.stringify(v))}catch{}window.claude?.hot?.snapshot?.(()=>S)};
const d3=c=>({...c,color:COLORS[c.color][1]});
// ===== 3D =====
let hero=null,stage=null;const thumbs={};
const make=(id,o)=>{try{return window.Door3D?Door3D($(id),o):null}catch{return null}};
const heroCfg={...cfgOf(MODELS[1])};
const shots=()=>{ // снимки моделей для каталога делает тот же движок
 let k;try{k=window.Door3D&&Door3D(document.createElement('canvas'),{snap:1,size:[560,700],az:.3})}catch{}
 if(!k)return;const q=MODELS.map(m=>m.id);const next=()=>{const id=q.shift();if(!id){k.kill();return}thumbs[id]=k.snap(d3(cfgOf(model(id))));document.querySelectorAll(`[data-shot="${id}"]`).forEach(e=>{const i=new Image();i.src=thumbs[id];i.alt='';e.replaceWith(i)});setTimeout(next,30)};next()};
const shot=id=>thumbs[id]?`<img src="${thumbs[id]}" alt="">`:`<span class="ph" data-shot="${id}"></span>`;
const oneShot=c=>{try{const k=Door3D(document.createElement('canvas'),{snap:1,size:[480,600],az:.3}),u=k.snap(d3(c));k.kill();return u}catch{return''}};
// ===== Отрисовка =====
const card=m=>`<a class="card" href="#build" data-model="${m.id}">${shot(m.id)}<h3>${m.t}</h3><p>${m.d}</p><b>от ${fmt(base(m.id))}</b></a>`;
const cards=()=>{$('g1').innerHTML=MODELS.slice(0,4).map(card).join('');$('g2').innerHTML=MODELS.filter(m=>S.use==='all'||m.u.includes(S.use)).map(card).join('');$('fil').innerHTML=Object.entries(USE).map(([k,t])=>`<button type="button" class="chip" data-use="${k}" aria-pressed="${S.use===k}">${t}</button>`).join('')};
const chips=(el,key,o)=>$(el).innerHTML=Object.entries(o).map(([k,v])=>`<button type="button" class="chip" data-k="${key}" data-v="${k}" aria-pressed="${S.cfg[key]===k}">${v[0]}</button>`).join('');
const tones=(el,cur,key)=>$(el).innerHTML=Object.entries(COLORS).map(([k,v])=>`<button type="button" class="tone" style="background-color:${v[1]}" data-k="${key}" data-v="${k}" aria-label="${v[0]}" title="${v[0]}" aria-pressed="${cur===k}"></button>`).join('');
const panel=()=>{const c=S.cfg,b=bill(c);$('oStyle').innerHTML=MODELS.map(m=>`<button type="button" data-k="style" data-v="${m.id}" aria-pressed="${c.style===m.id}">${shot(m.id)}${m.t}</button>`).join('');tones('oColor',c.color,'color');chips('oHandle','handle',OPT.handle);chips('oFin','fin',OPT.fin);chips('oSide','side',OPT.side);chips('oLock','lock',OPT.lock);chips('oWarm','warm',OPT.warm);dim();stage?.set(d3(c))};
const dim=()=>{const c=S.cfg,b=bill(c);$('rw').value=c.w;$('rh').value=c.h;$('vw').textContent=c.w+' см';$('vh').textContent=c.h+' см';$('dims').textContent=`${c.w} × ${c.h} см · ${fmt(b.sum)}`;$('bill').innerHTML=b.r.map(x=>`<div><span>${x[0]}</span><span>${fmt(x[1])}</span></div>`).join('')+`<div class="sum"><span>Итого</span><b>${fmt(b.sum)}</b></div>`};
const desc=c=>`${COLORS[c.color][0]}, ${c.w} × ${c.h} см, петли ${OPT.side[c.side][0].toLowerCase()}, ${OPT.lock[c.lock][0].toLowerCase()}`;
const order=()=>{const o=S.orders.find(x=>x.id===S.mine);$('ordBox').innerHTML=o?`<div class="ord"><img src="${oneShot(o.cfg)}" alt="Ваша дверь"><div><h1>Заявка ${o.id}</h1><p class="lead">${model(o.cfg.style).t}. ${desc(o.cfg)}</p><ol class="line">${STXT.map((t,i)=>`<li class="${i<=o.st?'on':''}">${t}${i===1&&o.day?`: ${esc(o.day)}`:''}</li>`).join('')}</ol><p style="font-size:22px"><b>${fmt(o.sum)}</b></p><p class="note" style="margin:6px 0 22px">Точную цену мастер подтвердит после замера.</p><div class="row"><a class="btn" href="#cabinet">Посмотреть глазами владельца</a><a class="btn alt" href="#build">Собрать ещё одну</a></div></div></div>`:`<h1>Заявки пока нет</h1><p class="lead" style="margin-bottom:24px">Соберите дверь и запишитесь на замер. Здесь появится её статус.</p><a class="btn" href="#build">Открыть конструктор</a>`};
const cabinet=()=>{const L=S.orders;$('kpi').innerHTML=[['Новых заявок',L.filter(o=>o.st===0).length],['В работе',L.filter(o=>o.st===1||o.st===2).length],['Сумма всех заявок',fmt(L.reduce((s,o)=>s+o.sum,0))]].map(x=>`<div><b class="num">${x[1]}</b>${x[0]}</div>`).join('');
 $('reqs').innerHTML=L.map(o=>`<div class="req">${shot(o.cfg.style)}<div><b>${o.id}. ${esc(o.n)}</b>${o.phone?`<br>${esc(o.phone)}`:''}<p class="note">${model(o.cfg.style).t}. ${desc(o.cfg)}${o.day?`. Замер: ${esc(o.day)}`:''}</p><b>${fmt(o.sum)}</b></div><select id="st${o.id}" data-st="${o.id}" aria-label="Статус заявки ${o.id}">${STATUS.map((s,i)=>`<option value="${i}" ${i===o.st?'selected':''}>${s}</option>`).join('')}</select></div>`).join('');
 $('prices').innerHTML=MODELS.map(m=>`<label for="p-${m.id}">${m.t}<input id="p-${m.id}" data-price="${m.id}" inputmode="numeric" value="${base(m.id)}"></label>`).join('')};
// разрез полотна
let lay=1;const slice=()=>{$('layers').innerHTML=LAY.map((l,i)=>`<li><button type="button" data-l="${i}" aria-pressed="${i===lay}"><i style="background:${l[2]}"></i><span>${l[0]}</span><span>${l[1]}</span></button></li>`).join('');
 let x=40,s='<defs><pattern id="wo" width="26" height="18" patternUnits="userSpaceOnUse"><path d="M0 5q7-7 13 0t13 0M0 14q7-7 13 0t13 0" fill="none" stroke="#a67f2c" stroke-width="2"/></pattern><linearGradient id="sh" x2="1"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>';
 LAY.forEach((l,i)=>{const w=l[3],y=i===lay?34:74,d=54;s+=`<g opacity="${i===lay?1:.62}"><path d="M${x} ${y+d}l${d} -${d}h${w}l-${d} ${d}z" fill="${l[2]}"/><path d="M${x} ${y+d}l${d} -${d}h${w}l-${d} ${d}z" fill="#fff" opacity=".24"/><path d="M${x+w} ${y+d}l${d} -${d}v350l-${d} ${d}z" fill="${l[2]}"/><path d="M${x+w} ${y+d}l${d} -${d}v350l-${d} ${d}z" fill="#000" opacity=".3"/><rect x="${x}" y="${y+d}" width="${w}" height="350" fill="${l[2]}"/>${i===1?`<rect x="${x}" y="${y+d}" width="${w}" height="350" fill="url(#wo)"/>`:''}${i===2?[60,150,240,320].map(q=>`<rect x="${x-3}" y="${y+d+q-12}" width="${w+6}" height="13" fill="#c5cbcf"/>`).join(''):''}${i===3?[90,250].map(q=>`<circle cx="${x+w/2}" cy="${y+d+q}" r="13" fill="#161413" stroke="#8d8781" stroke-width="3"/>`).join(''):''}<rect x="${x}" y="${y+d}" width="${w}" height="350" fill="url(#sh)"/></g>`;x+=w+36});$('slice').innerHTML=s};
// ===== Переходы =====
const views=['home','models','build','order','cabinet'];
const go=()=>{const v=views.includes(location.hash.slice(1))?location.hash.slice(1):'home';views.forEach(x=>$(x).hidden=x!==v);document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(v==='home'&&!hero){hero=make('c1',{fit:a=>a>1.05?{x:.21,y:0,d:1.02}:{x:0,y:0,d:1}});hero?.set(d3(heroCfg))}
 if(v==='build'){if(!stage)stage=make('c2',{fit:()=>({x:0,y:0,d:1.04})});panel()}
 if(v==='home'||v==='models')cards();if(v==='order')order();if(v==='cabinet')cabinet();hero?.redraw();stage?.redraw();scrollTo(0,0)};
// ===== События =====
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const D=b.dataset;
 if(D.model){const m=model(D.model);S.cfg={...S.cfg,style:m.id,color:m.c,handle:m.h,fin:m.f};save()}
 else if(D.use){S.use=D.use;cards()}
 else if(D.l){lay=+D.l;slice()}
 else if(D.k==='hero'){heroCfg.color=D.v;hero?.set(d3(heroCfg));tones('tones',heroCfg.color,'hero')}
 else if(D.k){S.cfg[D.k]=D.v;const y=[D.k,D.v];panel();save();document.querySelector(`#build [data-k="${y[0]}"][data-v="${y[1]}"]`)?.focus({preventScroll:true})}});
$('knock').onclick=()=>$('knock').textContent=hero?.open()?'Закрыть дверь':'Открыть дверь';
$('swing').onclick=()=>$('swing').textContent=stage?.open()?'Закрыть':'Открыть';
[['rw','w'],['rh','h']].forEach(([i,k])=>$(i).oninput=e=>{S.cfg[k]=+e.target.value;dim();stage?.set(d3(S.cfg));save()});
['fn','fp','fd'].forEach(i=>$(i).oninput=e=>{S.form[i]=e.target.value;save()});
$('form').onsubmit=e=>{e.preventDefault();const n=$('fn').value.trim(),p=$('fp').value.replace(/\D/g,'');const bad=!n?['fn','Напишите имя.']:p.length!==11?['fp','Проверьте телефон: нужно 11 цифр, например +7 701 555 01 23.']:null;$('err').textContent=bad?bad[1]:'';if(bad){$(bad[0]).focus();return}
 const id=Math.max(...S.orders.map(o=>o.id))+1;S.orders.unshift({id,n,phone:$('fp').value.trim(),day:$('fd').value,cfg:{...S.cfg},st:0,sum:bill(S.cfg).sum});S.mine=id;S.form={};$('form').reset();save();location.hash='order'};
$('reqs').onchange=e=>{const id=+e.target.dataset.st;if(id){S.orders.find(o=>o.id===id).st=+e.target.value;save();cabinet();$('st'+id).focus()}};
$('prices').onchange=e=>{const id=e.target.dataset.price,v=parseInt(e.target.value.replace(/\D/g,''),10);if(id){if(v>0)S.price[id]=v;e.target.value=base(id);save()}};
$('reset').onclick=()=>{S.price={};S.orders=seedOrders();S.orders.forEach(o=>o.sum=bill(o.cfg).sum);S.mine=null;save();cabinet()};
// ===== Старт =====
const start=d=>{if(d)S={...S,...d};document.querySelector('nav.m').innerHTML=document.querySelector('.top nav').innerHTML.replace('Кабинет владельца','Кабинет');
 $('fd').innerHTML=[1,2,3,4,5].map(n=>`<option>${day(n).toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</option>`).join('');['fn','fp','fd'].forEach(i=>{if(S.form[i])$(i).value=S.form[i]});
 tones('tones',heroCfg.color,'hero');slice();go();addEventListener('hashchange',go);setTimeout(shots,250)};
const h=window.claude?.hot;h?.ready?h.ready(start):start(h?.data);
}
