/* CIDZO Lux — микровзаимодействия для демо-меню: тема, отклик, скелетон, анимация суммы. */
(function(){
var d=document,h=d.documentElement;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
h.classList.add('boot');
if(!h.hasAttribute('data-fixed')){try{var th=localStorage.getItem('cidzo-theme');if(th==='dark'||th==='light')h.dataset.theme=th}catch(e){}}
var mem=navigator.deviceMemory,cores=navigator.hardwareConcurrency||8;
if((mem&&mem<=2)||(mem&&mem<=4&&cores<=4))h.classList.add('lite');

function buzz(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
var SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
var MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/></svg>';
function dark(){return h.dataset.theme?h.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches}

function ready(){
  /* переключатель темы рядом с языком */
  var top=d.querySelector('.top');
  if(top&&!d.querySelector('.thm')&&!h.hasAttribute('data-fixed')){
    var grp=d.createElement('div');grp.className='tops';
    var b=d.createElement('button');b.type='button';b.className='thm';
    var lang=top.querySelector('.lang');
    var set=function(){var k=dark();b.innerHTML=k?SUN:MOON;b.setAttribute('aria-label',k?'Светлая тема':'Тёмная тема')};
    set();
    b.addEventListener('click',function(){h.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('cidzo-theme',h.dataset.theme)}catch(e){}set();buzz(8)});
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',set);
    grp.append(b);if(lang)grp.append(lang);top.append(grp);
  }
  /* ссылка на все демо студии */
  var fw=d.querySelector('footer .wrap');
  if(fw&&!d.querySelector('.cz')){var a=d.createElement('a');a.className='cz';a.href='../';a.innerHTML='Все демо студии CIDZO <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';fw.append(a)}

  /* скелетон: держим до загрузки шрифтов, но не дольше 1,2 с */
  var t0=performance.now(),done=false;
  var reveal=function(){if(done)return;done=true;var wait=Math.max(0,420-(performance.now()-t0));setTimeout(function(){h.classList.remove('boot')},RM?0:wait)};
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(reveal);
  setTimeout(reveal,1200);

  /* прогресс прокрутки */
  var raf=0;
  var prog=function(){raf=0;var m=d.documentElement.scrollHeight-innerHeight;h.style.setProperty('--prog',m>0?Math.min(1,scrollY/m).toFixed(4):0)};
  addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(prog)},{passive:true});prog();

  /* плавная смена суммы в корзине */
  var ct=d.getElementById('ctot'),cbar=d.getElementById('cbar');
  if(ct&&!RM){
    var num=function(s){return parseInt(String(s).replace(/\D/g,''),10)||0};
    var fmt=function(v){return v.toLocaleString('ru-RU').replace(/\s/g,'\u202f')+'\u00a0₸'};
    var last=num(ct.textContent),wrote=null,tok=0;
    new MutationObserver(function(){
      var txt=ct.textContent;if(txt===wrote)return;
      var to=num(txt),from=last;last=to;if(!from||from===to)return;
      var my=++tok,s=performance.now();
      var step=function(now){if(my!==tok)return;var p=Math.min(1,(now-s)/480),e=1-Math.pow(1-p,3);wrote=fmt(Math.round(from+(to-from)*e));ct.textContent=wrote;if(p<1)requestAnimationFrame(step)};
      requestAnimationFrame(step);
      if(cbar&&to>from){cbar.classList.remove('shine');void cbar.offsetWidth;cbar.classList.add('shine')}
    }).observe(ct,{childList:true,characterData:true,subtree:true});
  }
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();

/* тактильный отклик, рябь и галочка на кнопке «+» */
function ripple(el,e){
  if(RM)return;var r=el.getBoundingClientRect(),s=Math.max(r.width,r.height)*2;
  var x=(e.clientX||r.left+r.width/2)-r.left-s/2,y=(e.clientY||r.top+r.height/2)-r.top-s/2;
  var i=d.createElement('span');i.className='rip';i.style.cssText='width:'+s+'px;height:'+s+'px;left:'+x+'px;top:'+y+'px';
  el.append(i);setTimeout(function(){i.remove()},650);
}
d.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button,a');if(!b)return;
  if(b.dataset.add){
    buzz(12);
    var u=b.querySelector('use');
    if(u&&!h.hasAttribute('data-noack')){clearTimeout(b._t);b.classList.add('ok');u.setAttribute('href','#i-check');b._t=setTimeout(function(){b.classList.remove('ok');u.setAttribute('href','#i-plus')},900)}
  }else if(b.id==='dadd'||b.id==='send'){buzz([10,50,16])}
  else if(b.matches('.opt,.chk,[data-dq],[data-lq],.cats button,.filt button,.seg button,.up,.lang button')){buzz(7)}
  if(b.matches('.btn,.big,.promo,.up,.opt,.go'))ripple(b,e);
},true);
})();
