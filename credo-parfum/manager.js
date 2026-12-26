const title=beauty?'Каталог ароматов':'Проекты',noun=beauty?'аромат':'проект'
$('header').innerHTML=`<a href="index.html">${mark}</a><a href="index.html" class="primary">Открыть сайт ${icon('up',16)}</a>`
$('footer').innerHTML='<p>Демо управления · CIDZO</p>'
function render(top=true){
 update(`<h1>${title}</h1><p class="inset">Демо управления. Изменения видны только в этом браузере. Откройте сайт здесь же, чтобы увидеть результат.</p>
 <div class="wrap between spaced"><button class="primary" data-act="new">${icon('plus')} Добавить ${noun}</button><button class="plain" data-act="reset">Вернуть исходные данные</button></div>
 ${data.map(p=>`<div class="cartrow">${art(p)}<div class="grow"><b>${safe(p.name)}</b><p class="sub">${safe(kinds[p.k])} · ${p.hidden?'Скрыто':'На сайте'}</p></div><div class="wrap">${ib('edit:'+p.id,'Изменить '+p.name,'edit')}<button class="plain" data-act="toggle:${p.id}">${p.hidden?'Показать':'Скрыть'}</button>${ib('delete:'+p.id,'Удалить '+p.name,'trash')}</div></div>`).join('')}`,'Управление',top)
}
function write(next){
 if(save('catalog',next)){data=next;render(false);toast('Сохранено в этом браузере')}
}
function action(a,id){
 const orig=byId(id)
 if(a==='reset'||a==='delete'){
 show(a==='reset'?'Восстановить каталог?':'Удалить '+noun+'?',`<div class="pad"><p>${a==='reset'?'Изменения каталога в этом браузере будут потеряны.':safe(orig.name)}</p><div class="wrap spaced"><button class="primary" data-act="${a==='reset'?'resetok':'deleteok:'+id}">Подтвердить</button><button class="plain" data-act="close">Отмена</button></div></div>`)
 }else if(a==='resetok')write(seed)
 else if(a==='deleteok')write(data.filter(p=>p!==orig))
 else if(a==='toggle')write(data.map(p=>p===orig?{...p,hidden:!p.hidden}:p))
 else if(a==='edit'||a==='new'){
 let p=orig?{...orig}:{...seed[0],name:'',id:Date.now(),desc:'',notes:'',size:'',material:''},photo=p.photo
 const input=(l,n,h='',type='text',extra='required')=>`<label>${l}<input type="${type}" name="${n}" value="${safe(p[n])}" placeholder="${h}" maxlength="120" ${extra}></label>`
 const enable=(t,n)=>`<label class="check"><input name="${n}" type="checkbox" ${p[n]?'checked':''}>${t}</label>`
 show(orig?'Изменить '+noun:'Новый '+noun,`<form class="pad stack" id="edit">
 ${input('Название','name')}<label>Категория<select name="k">${kinds.map((s,i)=>`<option value="${i}" ${p.k===i?'selected':''}>${s}</option>`).join('')}</select></label>
 <label>Описание<textarea required maxlength="550" name="desc">${safe(p.desc)}</textarea></label>
 ${beauty?`${input('Три ноты через запятую','notes','Бергамот, Роза, Мускус')}<label>Когда носить<select name="mood"><option>На каждый день</option><option ${p.mood==='Вечер'?'selected':''}>Вечер</option></select></label>
 <div class="inset stack"><b>Готовые объёмы на распив</b>${input('мл = цена в ₸, через запятую','sizes','3=2500, 5=4000, 10=7900','text','')}<small>Оставьте пустым, если таких вариантов нет.</small>
 ${enable('Свой объём от 1 до 30 мл','custom')}${input('Цена за 1 мл, ₸','unit','','number','min="1" max="1000000" required')}
 ${enable('Продавать целый флакон','bottles')}<div class="duo">${input('Объём, мл','ml','','number','min="1" max="2000" required')}${input('Цена, ₸','bottle','','number','min="1" max="100000000" required')}</div></div>`:input('Материалы','material')+input('Размеры примера','size','400 × 210 см')}
 <div class="stack flat"><label>Иллюстрация<select name="img">${seed.map(item=>`<option value="${item.img}" ${p.img===item.img?'selected':''}>${item.name}</option>`).join('')}</select></label>
 <div id="thumb">${art(p)}</div><label>Загрузить своё фото<input type="file" accept="image/png,image/jpeg,image/webp" name="file"></label>
 <small>Выберите другую иллюстрацию выше, чтобы убрать своё фото.</small></div>
 ${enable('Скрыть на сайте','hidden')}
 <p id="hint" role="alert" style="color:#9f1a13"></p>
 <button class="primary" type="submit">Сохранить</button></form>`)
 let f=$('#edit'),fields=f.elements
 const error=t=>{$('#hint').textContent=t}
 function sync(){
 if(beauty){fields.unit.disabled=!fields.custom.checked;fields.bottle.disabled=fields.ml.disabled=!fields.bottles.checked}
 }
 sync();f.onchange=sync
 fields.img.onchange=()=>{photo='';fields.file.value='';$('#thumb').innerHTML=art({img:fields.img.value})}
 fields.file.onchange=async()=>{
 let file=fields.file.files[0];if(!file)return
 let submit=f.querySelector('[type=submit]');submit.disabled=true
 try{
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1.5e7)throw Error()
 let img=await createImageBitmap(file),canvas=document.createElement('canvas'),r=Math.min(1,1100/Math.max(img.width,img.height));canvas.width=Math.round(img.width*r);canvas.height=Math.round(img.height*r)
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close();photo=canvas.toDataURL('image/webp',.82);$('#thumb').innerHTML=art({photo});error('')
 }catch{error('Не удалось открыть файл. Выберите JPEG, PNG или WebP до 15 МБ.')}finally{submit.disabled=false}
 }
 f.onsubmit=e=>{
 e.preventDefault()
 let v={...p,photo}
 for(let el of fields){
 if(!el.name||el.type==='file'||el.disabled)continue
 v[el.name]=el.type==='checkbox'?el.checked:['k','img','bottle','unit','ml'].includes(el.name)?Number(el.value):el.value.trim()
 if(el.required&&!v[el.name]){error('Заполните обязательные поля');return}
 }
 if(beauty){
 if(v.notes.split(',').filter(n=>n.trim()).length!==3||v.notes.split(',').length!==3){error('Укажите ровно три ноты через запятую');return}
 if(!v.custom&&!v.bottles&&!v.sizes){error('Нужен хотя бы один формат продажи');return}
 if(v.sizes){
 let list=v.sizes.split(',').map(n=>n.trim()),ml=list.map(n=>Number(n.split('=')[0]))
 if(!list.every(n=>/^[1-9]\d{0,2}\s*=\s*[1-9]\d{0,7}$/.test(n))||new Set(ml).size!==ml.length){error('Проверьте объёмы и цены. Пример — 3=2700, 5=4300');return}
 }
 }
 write(orig?data.map(it=>it===orig?v:it):[v,...data])
 }
 }
}
render()
