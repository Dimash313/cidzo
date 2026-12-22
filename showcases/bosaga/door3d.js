// 3D-дверь: геометрия строится из настроек, фотографии не нужны.
(function(){
const T=window.THREE;if(!T)return;
const tex=(draw,rx,ry,s=512)=>{const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const noise=(a,b)=>(g,s)=>{const d=g.createImageData(s,s);for(let i=0;i<d.data.length;i+=4){const v=a+rnd()*b;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)};
const plaster=(g,s)=>{g.fillStyle='#888';g.fillRect(0,0,s,s);for(let i=0;i<2600;i++){g.strokeStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${rnd()*.11})`;g.lineWidth=1+rnd()*7;const x=rnd()*s,y=rnd()*s,a=rnd()*6.3,l=10+rnd()*46;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}};
const wood=(g,s)=>{g.fillStyle='#c29a6b';g.fillRect(0,0,s,s);for(let i=0;i<420;i++){g.strokeStyle=`rgba(${rnd()>.5?'92,56,24':'232,196,150'},${.05+rnd()*.17})`;g.lineWidth=.6+rnd()*2.6;const x=rnd()*s,w=rnd()*9;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+w,s*.3,x-w,s*.7,x,s);g.stroke()}};
const env=r=>{const p=new T.PMREMGenerator(r),s=new T.Scene();s.background=new T.Color('#5d6268');const b=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
b('#fff4e4',5,3,7,-6,3,5);b('#dfe9ff',2.4,5,5,7,4,3);b('#ffffff',1.6,9,3,0,8,1);b('#2b2622',1,14,14,0,-6,0);const t=p.fromScene(s,.03).texture;p.dispose();return t};
const slab=(w,h,d,m,b=.007)=>{const s=new T.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-b),bevelSize:b,bevelThickness:b,bevelSegments:3});const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const cyl=(r,l,m,x=0,y=0,z=0,ax)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,l,28),m);o.position.set(x,y,z);if(ax==='x')o.rotation.z=Math.PI/2;if(ax==='z')o.rotation.x=Math.PI/2;o.castShadow=true;return o};
const tube=(pts,r,m)=>{const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],0))),64,r,8),m);o.castShadow=true;return o};
const FIN={black:['#1b1b1c',.55,.42],steel:['#c9ccce',1,.26],brass:['#b98b45',1,.28]};

window.Door3D=function(canvas,opt={}){
 const r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!opt.snap});
 r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.98;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);sc.environment=env(r);sc.background=new T.Color('#b9ab9b');
 const sun=new T.DirectionalLight('#ffe0b8',1.75);sun.position.set(-3.6,4.9,5.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-3,near:1,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=5;sc.add(sun,sun.target);sun.target.position.set(0,1,0);
 const hall=new T.PointLight('#ffbd73',0,5,1.6);hall.position.set(0,1.75,-1.1);sc.add(hall);
 const M={wall:new T.MeshStandardMaterial({color:'#c3b4a2',roughness:.95,bumpMap:tex(plaster,2,2),bumpScale:.014,envMapIntensity:.55}),floor:new T.MeshStandardMaterial({color:'#8d8478',roughness:.86,bumpMap:tex(noise(90,120),6,6),bumpScale:.004,envMapIntensity:.5}),step:new T.MeshStandardMaterial({color:'#a59b8d',roughness:.8,bumpMap:tex(noise(90,120),4,2),bumpScale:.003,envMapIntensity:.6}),leaf:new T.MeshStandardMaterial({metalness:.32,roughness:.5,bumpMap:tex(noise(110,90),5,5,256),bumpScale:.0011}),frame:new T.MeshStandardMaterial({metalness:.32,roughness:.55}),trim:new T.MeshStandardMaterial(),oak:new T.MeshStandardMaterial({map:tex(wood,1.4,1),roughness:.62}),hall:new T.MeshStandardMaterial({color:'#e9d2b2',roughness:1,side:T.BackSide,envMapIntensity:.25}),steel:new T.MeshStandardMaterial({color:'#d4d6d8',metalness:1,roughness:.25}),seal:new T.MeshStandardMaterial({color:'#131313',roughness:.9}),mat:new T.MeshStandardMaterial({color:'#3a332c',roughness:1,bumpMap:tex(noise(0,255),7,4,256),bumpScale:.012}),glass:new T.MeshStandardMaterial({color:'#2d3a40',metalness:.1,roughness:.08,transparent:true,opacity:.72,envMapIntensity:1.8}),lamp:new T.MeshStandardMaterial({color:'#fff',emissive:'#ffc98a',emissiveIntensity:2.2})};
 M.oak.map.encoding=T.sRGBEncoding;Object.values(M).forEach(m=>m.color.convertSRGBToLinear());M.oak.color.set('#fff');sc.background.convertSRGBToLinear();
 let root,pivot,C,open=0,want=0,az=opt.az||.34,pol=.06,taz=az,tpol=pol,dirty=true,alive=true,W=1,H=2;
 const clear=()=>{if(root){root.traverse(o=>o.geometry&&o.geometry.dispose());sc.remove(root)}};
 function face(g,w,h,st){ // лицевая сторона полотна
  const d=.022,z=.03,G=(a,b,x,y,m=M.leaf,dd=d)=>{const s=slab(a,b,dd,m);s.position.set(x,y,z);g.add(s);return s};
  const strip=(a,b,x,y)=>g.add(box(a,b,.004,M.trim,x,y,z+d+.004));
  const gl=(a,b,x,y)=>{g.add(box(a,b,.012,M.glass,x,y,z+.012));const t=.016;[[a+t*2,t,x,y+b/2+t/2],[a+t*2,t,x,y-b/2-t/2],[t,b,x-a/2-t/2,y],[t,b,x+a/2+t/2,y]].forEach(q=>g.add(box(q[0],q[1],.034,M.trim,q[2],q[3],z+.014)))};
  if(st==='line'){const n=7,gap=.007,s=(w-gap*(n-1))/n;for(let i=0;i<n;i++)G(s,h,-w/2+s/2+i*(s+gap),0)}
  else if(st==='horizon'){const n=5,gap=.008,s=(h-gap*(n-1))/n;for(let i=0;i<n;i++)G(w,s,0,-h/2+s/2+i*(s+gap));for(let i=1;i<n;i++)strip(w-.004,.009,0,-h/2+i*(s+gap)-gap/2)}
  else if(st==='classic'){G(w,h,0,0,M.leaf,.012);const pw=w-.24,add=(ph,y)=>{[[pw+.05,ph+.05,.022],[pw,ph,.014],[pw-.09,ph-.09,.03]].forEach(([a,b,dd],i)=>{const s=slab(a,b,dd,M.leaf,i===2?.02:.009);s.position.set(0,y,z+(i===1?.012:0)+(i===2?.006:0));g.add(s)})};add(h*.5,h*.19);add(h*.27,-h*.3)}
  else if(st==='light'){const a=.17,x=w*.17,L=w/2+x-a/2-.016,R=w/2-x-a/2-.016,b=h-.36;G(L,h,-w/2+L/2,0);G(R,h,w/2-R/2,0);G(a+.03,.17,x,h/2-.085);G(a+.03,.17,x,-h/2+.085);gl(a,b,x,0)}
  else if(st==='forged'){const a=w-.36,b=h*.46,y=h*.17,t=h/2-y-b/2-.016,bt=h/2+y-b/2-.016,sd=(w-a)/2-.016;G(w,t,0,h/2-t/2);G(w,bt,0,-h/2+bt/2);G(sd,b+.032,-w/2+sd/2,y);G(sd,b+.032,w/2-sd/2,y);gl(a,b,0,y);const k=new T.Group();k.position.set(0,y,z+.03);const rr=.0075;[-1,0,1].forEach(i=>k.add(cyl(rr,b,M.trim,i*a*.3,0,0)));
   const sp=(cx,cy,sx,sy,R0)=>{const p=[];for(let i=0;i<=30;i++){const t=i/30*4.6,q=R0*(1-t/5.6);p.push([cx+sx*q*Math.cos(t),cy+sy*q*Math.sin(t)])}k.add(tube(p,rr*.85,M.trim))};
   [-1,1].forEach(sy=>[-1,1].forEach(sx=>{sp(sx*a*.15,sy*b*.13,sx,sy,a*.125);sp(sx*a*.15,sy*b*.36,-sx,-sy,a*.125)}));k.add(box(a,.012,.012,M.trim,0,0,0));g.add(k);
   const s=slab(w-.3,h*.2,.024,M.leaf,.018);s.position.set(0,-h*.33,z+.012);g.add(s)}
  else{G(w,h,0,0,M.leaf,.016);const k=new T.Group();k.position.z=z+.021;const u=w*.3; // орнамент «қошқар мүйіз»
   const horn=(y,f)=>[-1,1].forEach(s=>{const p=[[0,y-f*u*.62]];p.push([s*u*.06,y-f*u*.2],[s*u*.3,y+f*u*.42]);for(let i=0;i<=22;i++){const t=i/22*4.9,q=u*.38*(1-t/6.6);p.push([s*(u*.72-q*Math.cos(t)),y+f*(u*.42+q*Math.sin(t))])}k.add(tube(p,.011,M.trim))});
   [h*.29,0,-h*.29].forEach(y=>{horn(y+u*.34,1);horn(y-u*.34,-1);const b=box(.05,.05,.014,M.trim,0,y,0);b.rotation.z=Math.PI/4;k.add(b)});g.add(k);
   const t=.012,a=w-.09,b=h-.09;[[a,t,0,b/2],[a,t,0,-b/2],[t,b,a/2,0],[t,b,-a/2,0]].forEach(q=>g.add(box(q[0],q[1],.012,M.trim,q[2],q[3],z+.02)))}
 }
 function build(c){C=c;clear();root=new T.Group();sc.add(root);W=c.w/100;H=c.h/100;
  M.leaf.color.set(c.color).convertSRGBToLinear();M.frame.color.copy(M.leaf.color).multiplyScalar(.8);const f=FIN[c.fin];M.trim.color.set(f[0]).convertSRGBToLinear();M.trim.metalness=f[1];M.trim.roughness=f[2];
  const ow=W+.13,oh=H+.075,X=9,Y=5.2;
  const ws=new T.Shape();ws.moveTo(-X,0);ws.lineTo(-ow/2,0);ws.lineTo(-ow/2,oh);ws.lineTo(ow/2,oh);ws.lineTo(ow/2,0);ws.lineTo(X,0);ws.lineTo(X,Y);ws.lineTo(-X,Y);
  const wg=new T.ExtrudeGeometry(ws,{depth:.34,bevelEnabled:false}),uv=wg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.6,uv.getY(i)/2.6);const wl=new T.Mesh(wg,M.wall);wl.position.z=-.34;wl.castShadow=wl.receiveShadow=true;root.add(wl);
  root.add(box(2*X,.1,9,M.floor,0,-.17,4.2),box(2*X,.12,1.25,M.step,0,-.06,.6),box(W*.86,.016,.46,M.mat,0,.008,.44));
  const room=new T.Mesh(new T.BoxGeometry(ow+1.5,2.7,2.6),M.hall);room.position.set(0,1.35,-1.65);root.add(room);root.add(box(ow+1.5,.02,2.6,M.oak,0,.0,-1.65));
  // коробка
  const fz=-.13;[[-1,W/2+.032],[1,W/2+.032]].forEach(([s,x])=>root.add(box(.064,oh,.15,M.frame,s*x,oh/2,fz)));root.add(box(W+.13,.066,.15,M.frame,0,H+.042,fz),box(W+.13,.014,.15,M.steel,0,.007,fz));
  [[-1],[1]].forEach(([s])=>root.add(box(.012,H,.02,M.seal,s*(W/2-.004),H/2,fz-.05)));
  // светильник
  const lx=(c.side==='l'?1:-1)*(W/2+.5);root.add(box(.09,.3,.06,M.trim,lx,1.86,.03),cyl(.034,.2,M.lamp,lx,1.86,.085));
  // полотно
  const s=c.side==='l'?-1:1;pivot=new T.Group();pivot.position.set(s*W/2,.012,-.07);root.add(pivot);const leaf=new T.Group(),w=W-.008,h=H-.012;leaf.position.set(-s*W/2,h/2+.004,-.045);pivot.add(leaf);
  const core=c.style==='light'||c.style==='forged';
  const co=(a,b,x,y)=>leaf.add(box(a,b,.06,M.leaf,x,y,0));
  if(c.style==='light'){const a=.17,x=w*.17,L=w/2+x-a/2,R=w/2-x-a/2;co(L,h,-w/2+L/2,0);co(R,h,w/2-R/2,0);co(a,.18,x,h/2-.09);co(a,.18,x,-h/2+.09)}
  else if(c.style==='forged'){const a=w-.36,b=h*.46,y=h*.17,t=h/2-y-b/2,bt=h/2+y-b/2;co(w,t,0,h/2-t/2);co(w,bt,0,-h/2+bt/2);co(.18,b,-w/2+.09,y);co(.18,b,w/2-.09,y)}
  else co(w,h,0,0);
  face(leaf,w,h,c.style);
  if(!core){const inn=slab(w-.05,h-.05,.014,M.oak,.006);inn.rotation.y=Math.PI;inn.position.z=-.03;leaf.add(inn);[-.25,.25].forEach(k=>{const q=slab(w-.26,h*.4,.012,M.oak,.01);q.rotation.y=Math.PI;q.position.set(0,h*k,-.044);leaf.add(q)})}
  // ручка, замок, ригели
  const hx=-s*(w/2-.075),hz=.06;
  if(c.handle==='bar'){const L=Math.min(1.25,h*.6);leaf.add(cyl(.0155,L,M.trim,hx,0,hz+.05));[-1,1].forEach(k=>leaf.add(cyl(.0095,.05,M.trim,hx,k*(L/2-.12),hz+.025,'z')))}
  else{leaf.add(box(.046,.25,.01,M.trim,hx,-.02,hz-.004),cyl(.011,.05,M.trim,hx,.03,hz+.02,'z'),cyl(.0105,.13,M.trim,hx+s*.058,.03,hz+.044,'x'))}
  [.34,-.28].slice(0,c.lock==='two'?2:1).forEach(y=>{const yy=c.handle==='bar'?y+(y>0?.02:0):y;const xx=c.handle==='bar'?hx+s*.075:hx;leaf.add(cyl(.028,.012,M.trim,xx,yy,hz-.002,'z'),box(.005,.018,.004,M.seal,xx,yy,hz+.005))});
  [.42,.3,-.12,-.24,-.36].forEach(y=>leaf.add(cyl(.0095,.045,M.steel,-s*(w/2+.006),y,0,'x')));
  [.72,0,-.72].forEach(y=>leaf.add(cyl(.011,.11,M.trim,s*(w/2+.002),y,.034)));
  dirty=true}
 function place(){const el=canvas.parentElement,cw=opt.size?opt.size[0]:el.clientWidth,ch=opt.size?opt.size[1]:el.clientHeight;if(!cw||!ch)return;if(canvas._w!==cw||canvas._h!==ch){canvas._w=cw;canvas._h=ch;r.setPixelRatio(opt.size?1:Math.min(devicePixelRatio||1,2));r.setSize(cw,ch,false);cam.aspect=cw/ch;cam.updateProjectionMatrix();dirty=true}}
 function draw(){place();const f=opt.fit?opt.fit(cam.aspect):{x:0,y:0,d:1};const need=Math.max(2.72/(2*Math.tan(.2443)),(1.75/cam.aspect)/(2*Math.tan(.2443)))*(f.d||1);const a=az*(C.side==='l'?-1:1);
  cam.position.set(Math.sin(a)*need,1.12+Math.sin(pol)*need+f.y*0,Math.cos(a)*need);cam.lookAt(0,1.1,0);
  if(f.x||f.y)cam.setViewOffset(canvas._w,canvas._h,-f.x*canvas._w,-f.y*canvas._h,canvas._w,canvas._h);else cam.clearViewOffset();
  pivot.rotation.y=(C.side==='l'?-1:1)*open*1.45;hall.intensity=.4+open*2.6;r.render(sc,cam)}
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let last=0;function loop(now){if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000||.016);last=now;if(!canvas.offsetParent||!pivot)return;place();const k=still?1:1-Math.exp(-dt*3.6),q=still?1:1-Math.exp(-dt*9);
  if(Math.abs(want-open)>.0006){open+=(want-open)*k;dirty=true}else if(open!==want){open=want;dirty=true}
  if(Math.abs(taz-az)+Math.abs(tpol-pol)>.0004){az+=(taz-az)*q;pol+=(tpol-pol)*q;dirty=true}
  if(dirty){dirty=false;draw()}}
 if(!opt.snap){let px,py,on=false;canvas.style.touchAction='pan-y';
  canvas.addEventListener('pointerdown',e=>{on=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!on)return;const m=C.side==='l'?1:-1;taz=Math.max(-.85,Math.min(.85,taz+m*(e.clientX-px)*.006));tpol=Math.max(-.02,Math.min(.34,tpol+(e.clientY-py)*.003));px=e.clientX;py=e.clientY});
  ['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>on=false));requestAnimationFrame(loop)}
 return{set:build,open(v){want=v===undefined?(want?0:1):v;dirty=true;return!!want},isOpen:()=>!!want,redraw(){dirty=true},snap(c){build(c);draw();return canvas.toDataURL('image/jpeg',.86)},kill(){alive=false;clear();r.dispose();r.forceContextLoss()}}
}})();
