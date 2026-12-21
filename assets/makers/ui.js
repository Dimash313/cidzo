const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),kk=document.documentElement.lang==='kk', bi=(r,k)=>kk?k:r;
const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Almaty',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const form=$('form'), output=$('.receipt'), dialog=$('dialog');
all('input[type=date]').forEach(el=>el.min=now);
const val=id=>{let x=document.getElementById(id);return x?.value.trim()||''};
const choose=(name)=>document.querySelector('[data-key="'+name+'"] [aria-pressed=true]')?.textContent.trim()||'';
const ix=(name)=>Array.from($('[data-key="'+name+'"]').querySelectorAll('button')).findIndex(b=>b.getAttribute('aria-pressed')==='true');
const day=s=>s?s.split('-').reverse().join('.'):'';
const joined=(...arr)=>arr.filter(Boolean).join(' · ');
let updateArt=()=>'', extraCheck=()=>true;
function repaint(){output.textContent=updateArt()}
function init(render){updateArt=render;repaint()}
all('[data-key]').forEach(set=>set.addEventListener('click',e=>{
 const button=e.target.closest('button'); if(!button)return;
 set.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));repaint();
}));
form.addEventListener('input',repaint);form.addEventListener('change',repaint);
form.addEventListener('submit',e=>{
 e.preventDefault();repaint();if(!extraCheck()||!form.reportValidity())return;
 const body=[bi('Здравствуйте! Хочу уточнить детали.','Сәлеметсіз бе! Толығырақ білгім келеді.'),output.textContent,joined(day(val('date')),val('time')),val('note'),bi('Это запрос с демо-сайта.','Бұл сайт үлгісінен жіберілген сұрау.')].filter(Boolean).join('\n');
 $('#preview').value=body;$('#send').href='https://wa.me/'+form.dataset.phone+'?text='+encodeURIComponent(body);$('#copy').textContent=bi('Скопировать','Көшіру');dialog.showModal();
});
$('#x').onclick=()=>dialog.close();$('#copy').onclick=async()=>{const t=$('#preview');try{await navigator.clipboard.writeText(t.value)}catch{t.focus();t.select();if(!document.execCommand('copy')){$('#copy').textContent=bi('Скопируйте выделенный текст','Белгіленген мәтінді көшіріңіз');return}}$('#copy').textContent=bi('Скопировано ✓','Көшірілді ✓')};
