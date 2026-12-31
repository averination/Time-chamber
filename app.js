{
const $=i=>document.getElementById(i),S=STATIONS,N=S.length,HOME=S.findIndex(s=>s.id==='you');
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,smooth=t=>t*t*(3-2*t);
const stage=$('stage'),info=$('info'),act=$('act'),pop=$('pop');
let W=0,H=0,p=HOME,near=-1,go=null,drag=null,mx=0,my=0,tx=0,ty=0,dirty=true,flip=null,fly=0,story=-1;
let stamps=new Set(store.get('stamps',[]).filter(i=>S.some(s=>s.id===i)));

// ── сцены: небо, год, передний план
const sc=S.map(()=>null);S.forEach(s=>s.c=PAL[s.id][2]);
function make(k){
 if(sc[k])return sc[k];const s=S[k];
 const dk=s.id==='you',[pa,nk,ac]=PAL[s.id],e=el(`<div class="sc" style="z-index:${k};--pa:${pa};--nk:${nk};--ac:${ac};background:${dk?nk:pa};color:${dk?pa:ac}"><div class="yr"></div><img alt="" draggable="false"><div class="base"></div><div class="sh"></div><div class="pts"></div></div>`);
 const [yr,fg,base,,pts]=e.children,o=sc[k]={e,yr,fg,base,pts,s};
 fg.src=`img/${s.id}.webp`;
 fg.onload=()=>dirty=true;setYear(o,s.y);
 s.pts.forEach(([x,y,t],i)=>{const b=el(`<button class="pt off" aria-expanded="false" aria-label="Что это?"></button>`);b.onclick=ev=>{ev.stopPropagation();openPop(o,i,b)};pts.append(b)});
 $('scenes').append(e);place(o);return o}
function setYear(o,y,y2){const a=digits(y,1);if(y2==null){o.yr.innerHTML=a;return}
 o.yr.innerHTML=a;const s=o.yr.firstChild,v=s.viewBox.baseVal,b=box(String(y2)),t=s.firstChild,n=t.cloneNode();n.textContent=y2;n.setAttribute('x',b.x+(v.width-b.w)/2);n.setAttribute('y',+t.getAttribute('y')-v.height*1.06);s.append(n);return s}
function place(o){
 const s=o.s,port=W/H<.95,c=port?s.P:s.L,h=port?H*(H<700?.78:.82):0,k=port?Math.max(h/s.ih,W/s.iw):Math.max(W/s.iw,H/s.ih),iw=s.iw*k,ih=s.ih*k;
 const x=port?clamp(W/2-c.fx*iw,W-iw,0):(W-iw)/2,y=port?0:(H-ih)*c.oy;
 o.g={x,y,iw,ih,port};
 o.fg.style.width=iw+'px';o.fg.style.height=ih+'px';o.base.style.top=(port?ih-8:H)+'px'
 const b=box(String(s.y)),rt=b.w/b.h,top=port?86:H*.105,hp=clamp(W*.066,46,100),tw=(()=>{const q=document.createElement('canvas').getContext('2d');q.font=(s.id==='you'?clamp(W*.05,40,76):hp)+'px Lebowski';return q.measureText(s.id==='you'?'Ну, это смотря где':s.n).width+W*.05})(),cl=x+c.cx*iw-Math.min(W*.94,c.mw*iw)/2,lim=H-98-(hp*(s.id==='you'?1.6:1)+160)-H*.02,it=H-250-51*(/hijri|hebrew/.test(s.id)?2:s.id==='you'?1.6:1)-(s.id==='taiwan'?27:0),bot=port?Math.min(y+c.yb*ih,it-16):cl<tw?Math.min(y+c.yb*ih,lim):y+c.yb*ih,ah=Math.max(60,bot-top),mw=port?W*(.92-(c.l||0)):Math.min(W*.94,c.mw*iw);
 const[w,hh]=fitY(mw,ah,rt);
 const cx=port?W/2*(1+(c.l||0)):clamp(x+c.cx*iw,w/2+W*.02,W-w/2-W*.02);
 o.yb={x:cx-w/2,y:bot-hh,w,h:hh};o.yr.style.width=w+'px';o.yr.style.height=hh+'px';
 [...o.pts.children].forEach((q,i)=>{const X=x+s.pts[i][0]*iw,Y=y+s.pts[i][1]*ih;q.style.left=X+'px';q.style.top=Y+'px';q.hide=X<30||X>W-30||Y<70||Y>(port?it-34:H*.74)||(!port&&X<W*.5&&Y>H*.62)})}
function draw(){
 const f=Math.floor(p),t=p-f,vw=W/100;
 S.forEach((s,k)=>{const d=k-p,o=sc[k];if(Math.abs(d)>=1){if(o)o.e.style.visibility='hidden';return}
  const q=make(k),a=Math.abs(d),g=q.g,z=fly;q.e.style.visibility='visible';q.e.style.opacity=k===f?1:smooth(clamp(t*1.25-.1));
  const bs=1.05+.05*a+z*.22,fs=1.03+.4*a+z*1.15,ox=W/2,oy=H*.62;
  const T=(sx,sy,s)=>`translate3d(${(ox+(g.x-ox)*s+sx).toFixed(2)}px,${(oy+(g.y-oy)*s+sy).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
  const lift=g.y>=0?0:0;
  q.fg.style.transform=`translate3d(${(ox+(g.x-ox)*fs+d*17*vw-mx*13).toFixed(2)}px,${((g.port?g.ih:H)+(g.y-(g.port?g.ih:H))*fs-my*5+z*H*.1+6).toFixed(2)}px,0) scale(${fs.toFixed(4)})`;
  const yb=q.yb,ys=1+z*.35;q.yr.style.transform=`translate3d(${(yb.x-yb.w*(ys-1)/2+d*62*vw-mx*3).toFixed(2)}px,${(yb.y-yb.h*(ys-1)-z*H*.05).toFixed(2)}px,0) scale(${ys})`;
  q.yr.style.opacity=clamp(1.5-z*1.9);
  q.pts.style.transform=`translate3d(${(-mx*13).toFixed(2)}px,${(-my*5).toFixed(2)}px,0)`;
  const vis=a<.02&&z<.06;[...q.pts.children].forEach(b=>b.classList.toggle('off',!vis||b.hide));if(!vis)closePop()});
 $('dark').style.opacity=smooth(clamp((fly-.35)/.6));$('ui').style.opacity=$('tape').style.opacity=clamp(1-fly*5);$('ui').style.visibility=$('tape').style.visibility=fly>.2?'hidden':'visible';
 const k=clamp(Math.round(p),0,N-1);if(k!==near)settle(k)}

// ── подписи станции
function settle(k){const first=near<0;near=k;const s=S[k];{const R=document.documentElement.style,q=PAL[s.id];R.setProperty('--paper',q[0]);R.setProperty('--ink',q[1]);R.setProperty('--acc',q[2]);R.setProperty('--accd',q[3])};$('co').textContent=LOC[s.id][1];$('lc').textContent=LOC[s.id][0];$('lc').style.fontFamily=LOC[s.id][2];$('hm').classList.toggle('dk',s.id==='you');document.body.classList.toggle('rock',/iran|nepal|thailand/.test(s.id));if(scrollY<H*.4)$('top').dataset.t=s.id==='you'?'ink':'paper';$('stn').textContent=`${String(k+1).padStart(2,'0')} / 10`;
 [...$('tape').children].forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-current',i===k)});
 const b=$('tape').children[k];$('tape').scrollTo({left:b.offsetLeft-W/2+b.offsetWidth/2,behavior:first||calm?'auto':'smooth'});
 const set=()=>{info.classList.toggle('long',s.id==='you');info.querySelector('h1').innerHTML=s.n.replace('! ','!<br>')+(s.id==='you'?'<span class="sr">, 2027</span>':`<span class="sr">, ${s.y} год</span>`);info.querySelector('p').innerHTML=nb(dot(s.say));$('cta').textContent=s.cta;left();stage.style.setProperty('--it',(info.getBoundingClientRect().top-stage.getBoundingClientRect().top)/H*100+'%');info.classList.remove('x');act.classList.remove('x')};
 clearTimeout(settle.t);if(first)set();else{info.classList.add('x');act.classList.add('x');settle.t=setTimeout(set,200);mood(s.id)}
 for(const j of[k-1,k+1])if(S[j])setTimeout(()=>make(j),first?900:60);
 clearTimeout(settle.b);settle.b=setTimeout(()=>build(k),first?0:420)}
function left(){const s=S[Math.max(0,near)],m=leftMs(s);$('left').textContent=m<=0?`${s.y}-й уже наступил`:`${s.until} ${leftText(s)}`}
setInterval(left,1000);

function openPop(o,i,b){const was=b.getAttribute('aria-expanded')==='true';closePop();if(was)return;b.setAttribute('aria-expanded',true);pop.textContent=dot(o.s.pts[i][2]);
 const r=b.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;pop.style.left=clamp(r.x+24-w/2,18,W-w-18)+'px';pop.style.top=(r.y-h-10>64?r.y-h-10:r.y+58)+'px';pop.classList.add('on');blip(740)}
function closePop(){if(!pop.classList.contains('on'))return;pop.classList.remove('on');document.querySelectorAll('.pt[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded',false))}

// ── движение
function run(a,b,d,end){go={a,b,d:calm?1:d,s:performance.now(),end}}
function to(k,end){k=clamp(k,0,N-1);const n=Math.abs(k-p);if(n<.001){end?.();return}
 if(n>1.6&&!calm){const from=p;make(k);run(from,from+Math.sign(k-p)*.5,240,()=>{p=k-Math.sign(k-from)*.5;run(p,k,620,()=>{mark();end?.()})});$('veil').classList.add('on');setTimeout(()=>$('veil').classList.remove('on'),260)}
 else run(p,k,560+260*n,()=>{mark();end?.()})}
function mark(){try{history.replaceState(null,'','#'+S[Math.round(p)].id)}catch{}}
function tick(now){
 if(go){const g=go,q=clamp((now-g.s)/g.d);p=g.a+(g.b-g.a)*(g.out?1-Math.pow(1-q,3):ease(q));if(q>=1){go=null;p=g.b;g.end?.()}dirty=true}
 if(!calm&&(Math.abs(tx-mx)+Math.abs(ty-my)>.002)){mx+=(tx-mx)*.07;my+=(ty-my)*.07;dirty=true}
 if(dirty&&scrollY<H*1.05){dirty=false;draw()}
 requestAnimationFrame(tick)}

$('cta').onclick=()=>chap(0);

// ── история
let mod=null;
function build(k){
 if(story===k)return;story=k;const s=S[k],r=$('story');r.replaceChildren();const w=el('<div class="tale"></div>');r.append(w);mod=mountStory(w,s,{tone:()=>{}});
 const n=(k+1)%N,x=S[n],q=PAL[x.id],dk=x.id==='you',f=el(`<section id="fin" class="s" data-t="ink"><div class="fst"><div class="slot"></div><div><h2></h2><p></p><button class="btn"></button></div></div><button id="nx" style="--paper:${q[0]};--ink:${q[1]};--acc:${q[2]};background:${dk?q[1]:q[0]};color:${dk?q[0]:q[2]}"><span class="nt">${nb(x.tease)}</span><span class="ny">${digits(x.y,1)}</span><img src="img/${x.id}.webp" alt=""><span class="btn">В следующий зал</span></button></section>`);
 f.querySelector('#nx').onclick=()=>ride(n);
 const paint=()=>{const ok=stamps.has(s.id),m=stamps.size,sl=f.querySelector('.slot');f.querySelector('.fst h2').textContent=ok?m===N?'Все десять!':'Есть штамп':'Отметься';f.querySelector('.fst p').textContent=ok?m===N?'Паспорт полный. Забирай лист со всеми Новыми годами':`${m} из ${N}. ${s.id==='you'?'Марка уже на общем листе':'Открытка этого зала открыта'}`:s.id==='you'?'Штамп добавит марку на лист со всеми Новыми годами':'Штамп откроет открытку этого зала';f.querySelector('.fst .btn').classList.toggle('go',ok);f.querySelector('.fst .btn').textContent=ok?'Открыть паспорт':'Поставить штамп';if(ok&&!sl.firstChild)sl.append(stamp(s))};
 f.querySelector('.fst .btn').onclick=()=>{if(stamps.has(s.id)){passport();return}stamps.add(s.id);store.set('stamps',[...stamps]);count();paint();f.querySelector('.slot').classList.add('hit');f.classList.add('shk');setTimeout(()=>thud(1.2),190);try{navigator.vibrate?.(40)}catch{}};
 paint();r.append(f);fitNx();
 $('snav').replaceChildren(...mod.names.map((c,i)=>{const b=el(`<button><span>${c}</span></button>`);b.setAttribute('aria-label',c);b.onclick=()=>chap(i);return b}));mod.frame()}
// финал повторяет кадр следующей заставки: год стоит за тем же горизонтом
function fitNx(){const n=document.getElementById('nx');if(!n||story<0)return;const s=S[(story+1)%N],port=W/H<.95,c=port?s.P:s.L,hn=n.clientHeight,st=n.querySelector('.nt').offsetHeight+(port?26:30),nh=hn*(port?.4:.42),k=port?Math.max(H*.78/s.ih,W/s.iw):W/s.iw,iw=s.iw*k,ih=s.ih*k;
 const b=box(String(s.y)),rt=b.w/b.h,mw=port?W*.9:Math.min(W*.94,c.mw*iw);const[w,hh]=fitY(mw,nh,rt);
 const x=port?clamp(W/2-c.fx*iw,W-iw,0):(W-iw)/2,bot=st+hh,y=bot-c.yb*ih,cx=port?W/2*(1+(c.l||0)*.5):clamp(x+c.cx*iw,w/2+W*.02,W-w/2-W*.02),i=n.querySelector('img'),q=n.querySelector('.ny').style;
 q.cssText=`left:${cx-w/2}px;top:${bot-hh}px;width:${w}px;height:${hh}px`;i.style.cssText=`left:${x}px;top:${y}px;width:${iw}px;height:${ih}px`;n.style.setProperty('--nb',y+ih-2+'px')}
function chap(i){build(Math.round(p));mod.secs[i].scrollIntoView({behavior:calm?'auto':'smooth'})}
function ride(k){const v=$('veil');v.classList.add('on');setTimeout(()=>{scrollTo(0,0);fly=0;p=k===0?0:k-.45;near=-1;make(k);place(sc[k]);draw();story=-1;settle(k);build(k);run(p,k,900,mark);barUp();v.classList.remove('on');stage.focus?.()},320)}
function onScroll(){
 fly=calm?0:clamp(scrollY/(H*.9));dirty=true;const ch=mod?mod.secs:[],inS=scrollY>H*.8&&ch.length;let cur=0;const f=$('fin'),end=f&&f.getBoundingClientRect().top<H*.6;
 $('snav').classList.toggle('on',!!inS&&!end);
 ch.forEach((e,i)=>{const r=e.getBoundingClientRect(),q=clamp((H*.6-r.top)/r.height);if(r.top<H*.5)cur=i;$('snav').children[i]?.style.setProperty('--f',q.toFixed(3))});
 [...$('snav').children].forEach((b,i)=>b.classList.toggle('on',i===cur));mod?.frame();
 const at=y=>{const e=document.elementsFromPoint(W/2,y).find(z=>z.matches?.('.s,#nx'));return e?e.id==='nx'?(e.style.background.includes('17, 16')?'ink':'paper'):e.dataset.t:'ink'},T=$('top'),tn=inS?at(60):S[Math.max(0,near)].id==='you'?'ink':'paper';T.classList.toggle('bar',!!inS);T.dataset.t=scrollY>H*.45&&!inS?'ink':tn;if(inS)$('snav').dataset.t=at(H-50);
 $('brand').textContent=inS?`↑ ${S[near].id==='you'?'2027':S[near].t}`:'Кабинет времени'}
addEventListener('scroll',onScroll,{passive:true});
$('brand').onclick=()=>scrollTo({top:0,behavior:calm?'auto':'smooth'});

// ── управление лентой
$('tape').append(...S.map((s,k)=>{const b=el(`<button><b>${s.y}</b>${s.t}</button>`);b.onclick=()=>to(k);return b}));
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||/INPUT/.test(e.target.tagName))return;const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||scrollY>H*.3)return;e.preventDefault();to((go?near:Math.round(p))+d)});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/W*2-1;ty=e.clientY/H*2-1}
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.on){if(Math.abs(dx)<8||Math.abs(dy)>Math.abs(dx))return;drag.on=1;go=null;stage.classList.add('drag');try{stage.setPointerCapture(e.pointerId)}catch{}}
 drag.v=.6*drag.v+.4*(e.clientX-drag.l);drag.l=e.clientX;p=clamp(drag.p-dx/(W*.8),0,N-1);dirty=true;hint(0)});
// наклон телефона вместо мыши. Ноль плавно подстраивается под то, как держат телефон
if(!calm&&matchMedia('(pointer:coarse)').matches&&'DeviceOrientationEvent' in window){let b0=null,g0=0;
 const tilt=e=>{if(e.beta==null||e.gamma==null)return;const an=(screen.orientation?.angle??window.orientation??0)*Math.PI/180,b=e.beta,g=e.gamma;
  if(b0==null||Math.abs(b-b0)>45||Math.abs(g-g0)>45){b0=b;g0=g}b0+=(b-b0)*.008;g0+=(g-g0)*.008;if(scrollY>H)return;
  const u=(g-g0)/16,v=(b-b0)/16;tx=clamp(u*Math.cos(an)+v*Math.sin(an),-1,1);ty=clamp(v*Math.cos(an)-u*Math.sin(an),-1,1)};
 const on=()=>addEventListener('deviceorientation',tilt,{passive:true}),ask=DeviceOrientationEvent.requestPermission;
 // айфон пускает к датчику только после системного вопроса по нажатию, поэтому спрашиваем вместе с включением звука
 const req=()=>ask.call(DeviceOrientationEvent).then(r=>r==='granted'&&on());
 if(typeof ask==='function')req().catch(()=>$('bSnd').addEventListener('click',()=>req().catch(()=>{}),{once:true}));else on()}
stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button,#tape')||scrollY>H*.3)return;closePop();drag={x:e.clientX,y:e.clientY,l:e.clientX,p,v:0,id:e.pointerId}});
const drop=()=>{if(!drag)return;const g=drag;drag=null;stage.classList.remove('drag');if(!g.on)return;const b=Math.round(g.p),k=clamp(Math.abs(g.v)>2?(g.v<0?Math.floor(p)+1:Math.ceil(p)-1):Math.abs(p-b)>.28?b+Math.sign(p-b):b,0,N-1);run(p,k,520,mark);go.out=1};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
let wl=0,wa=0;stage.addEventListener('wheel',e=>{const dx=e.shiftKey?e.deltaY||e.deltaX:e.deltaX;if(Math.abs(dx)<=Math.abs(e.shiftKey?0:e.deltaY))return;e.preventDefault();const n=performance.now();if(n-wl>200)wa=0;wl=n;if(go)return;wa+=dx;if(Math.abs(wa)>40){hint(0);to(Math.round(p)+Math.sign(wa));wa=-1e9}},{passive:false});
function hint(on){$('hint').classList.toggle('on',!!on);if(!on)clearTimeout(hint.t)}

// ── окна
document.querySelectorAll('dialog .x').forEach(b=>b.onclick=()=>b.parentNode.close());
// ── залы: карточки на барабане. q это позиция в карточках, кольцо замкнуто
const drum=(()=>{const D=$('drum'),A=22*Math.PI/180;let q=0,v=null,g=null,raf=0,on=-1,wt=0,moved=0;
 const C=S.map((s,k)=>{const[pa,nk,ac]=PAL[s.id],dk=s.id==='you',c=el(`<button class="dc" tabindex="-1" aria-label="${s.t}, ${s.y}" style="--pa:${dk?nk:pa};--nk:${nk};--yc:${dk?pa:ac}"><i></i><img alt="" draggable="false"></button>`);
  c.onclick=()=>{if(moved>6)return;const d=dist(k);Math.abs(d)<.5?enter():go2(Math.round(q+d))};D.append(c);return c});
 const dist=k=>{let d=(k-q)%N;if(d>N/2)d-=N;if(d<-N/2)d+=N;return d},cur=()=>((Math.round(q)%N)+N)%N;
 const enter=()=>{const k=cur();$('dAll').close();if(scrollY>10)ride(k);else to(k)};
 function fit(){const cw=C[0].clientWidth,ch=C[0].clientHeight;S.forEach((s,k)=>{const z=Math.max(ch*1.02/s.ih,cw/s.iw),iw=s.iw*z,ih=s.ih*z,ox=clamp(cw/2-s.P.fx*iw,cw-iw,0),b=box(String(s.y)),rt=b.w/b.h,bot=s.P.yb*ih,top=ch*.05,ah=bot-top;const[yw,yh]=fitY(cw*.88,ah,rt);
  C[k].querySelector('img').style.cssText=`left:${ox}px;top:0;width:${iw}px;height:${ih}px`;C[k].firstChild.innerHTML=digits(s.y,1);C[k].firstChild.style.cssText=`left:${(cw-yw)/2}px;top:${bot-yh}px;width:${yw}px;height:${yh}px`})}
 function paint(){const R=C[0].offsetWidth*1.1/Math.sin(A);C.forEach((c,k)=>{const d=dist(k),a=d*A,n=Math.abs(d),o=clamp(1-n*1.9);c.style.visibility=n>3.9?'hidden':'';c.style.transform=`translate3d(${(R*Math.sin(a)).toFixed(1)}px,0,${(R*(Math.cos(a)-1)).toFixed(1)}px) rotateY(${(a*57.296).toFixed(2)}deg) scale(${(1+.06*o).toFixed(3)})`;c.style.zIndex=100-Math.round(n*10);c.style.setProperty('--o',o.toFixed(3));c.style.setProperty('--sh',clamp((n-.4)*.22,0,.55).toFixed(3))});
  const k=cur();if(k!==on){const f=on<0;on=k;const s=S[k];$('dAll').style.setProperty('--db',PAL[s.id][1]);$('dN').textContent=s.id==='you'?'Григорианский календарь':s.n;$('dD').innerHTML=nb(s.d);$('dS').textContent=stamps.has(s.id)?'Штамп есть':k===Math.max(0,near)?'Ты тут':'';C.forEach((c,j)=>{c.setAttribute('aria-current',j===k);c.tabIndex=j===k?0:-1});
   if(!f&&!calm){$('dN').parentElement.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,1,.3,1)'});blip(360+k*30)}}}
 function step(){raf=0;if(v==null)return;const d=v-q;if(calm||Math.abs(d)<.0015){q=v;v=null}else q+=d*.13;paint();if(v!=null)raf=requestAnimationFrame(step)}
 const go2=x=>{v=x;raf||=requestAnimationFrame(step)};
 D.onpointerdown=e=>{if(e.button)return;moved=0;g={x:e.clientX,q,t:e.timeStamp,s:0,l:e.clientX};v=null};
 D.onpointermove=e=>{if(!g)return;const w=C[0].offsetWidth*1.1,dx=e.clientX-g.x;moved=Math.max(moved,Math.abs(dx));if(moved>6&&!D.classList.contains('g')){D.classList.add('g');D.setPointerCapture(e.pointerId)}const dt=Math.max(1,e.timeStamp-g.t);g.s=g.s*.6+(e.clientX-g.l)/dt*.4;g.l=e.clientX;g.t=e.timeStamp;q=g.q-dx/w;paint()};
 const up=()=>{if(!g)return;const w=C[0].offsetWidth*1.1;D.classList.remove('g');const x=q-clamp(g.s*220/w,-2,2);g=null;if(moved>6)go2(Math.round(x));else go2(Math.round(q))};D.onpointerup=D.onpointercancel=up;
 $('dAll').addEventListener('wheel',e=>{e.preventDefault();const d=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?30:1);v=clamp((v??q)+clamp(d,-120,120)/260,q-2.5,q+2.5);raf||=requestAnimationFrame(step);clearTimeout(wt);const dir=Math.sign(d);wt=setTimeout(()=>{const x=v??q,r=Math.round(x);go2(r===Math.round(on0)&&Math.abs(x-on0)>.18?r+dir:r);on0=v??q},140)},{passive:false});let on0=0;
 $('dAll').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();go2(Math.round(v??q)+d)}});
 $('dGo').onclick=enter;addEventListener('resize',()=>{if($('dAll').open){fit();paint()}});
 return{open(){$('dAll').showModal();C.forEach((c,k)=>{const m=c.querySelector('img');if(!m.src)m.src=`img/t_${S[k].id}.webp`});on=-1;const k=Math.max(0,near);v=null;q=calm?k:k-1.6;on0=k;fit();paint();go2(k);$('dGo').focus({preventScroll:true})}}})();
$('bAll').onclick=()=>drum.open();
$('bPas').onclick=()=>passport();
$('bSnd').onclick=()=>{audio(!sound);$('bSnd').setAttribute('aria-pressed',sound);if(sound)mood(S[near].id)};
function count(){$('cnt').hidden=!stamps.size;$('cnt').textContent=stamps.size;$('bPas').setAttribute('aria-label',`Паспорт, штампов: ${stamps.size}`)}
let sid=0;
function stamp(s){const b=box(String(s.y)),[w,h]=fitY(136,62,b.w/b.h),i='sp'+sid++,sx=w/b.w,sy=h/b.h;
 return el(`<svg class="stamp" viewBox="0 0 240 240" style="--k:${s.c}" role="img" aria-label="Штамп: ${s.t}"><defs><path id="${i}" d="M120 120m-89 0a89 89 0 1 1 178 0a89 89 0 1 1 -178 0"/><path id="${i}b" d="M120 120m-102 0a102 102 0 0 0 204 0"/></defs><g fill="none" stroke="currentColor"><circle cx="120" cy="120" r="115" stroke-width="5"/><circle cx="120" cy="120" r="78" stroke-width="2.5"/></g><text class="l"><textPath href="#${i}" startOffset="25%" text-anchor="middle">${s.t.toUpperCase()}</textPath></text><text class="l"><textPath href="#${i}b" startOffset="50%" text-anchor="middle">КАБИНЕТ ВРЕМЕНИ</textPath></text><g transform="translate(${120-w/2} ${120-h/2}) scale(${sx} ${sy})"><text x="${b.x}" y="${b.y}" font-size="200">${s.y}</text></g></svg>`)}

// ── паспорт и открытка
let pick=null,cardT=0;
const ALL='all',open_=k=>k===ALL?stamps.size===N:S[k].id==='you'||stamps.has(S[k].id);
function passport(){const m=stamps.size;const nxt=S.map((_,j)=>(Math.max(0,near)+j)%N).find(j=>!stamps.has(S[j].id));$('pT').textContent=m===N?'Все десять собраны':m?`${m} из ${N} штампов`:'Собери десять штампов';$('pX').textContent=m===N?'Ты обошёл весь кабинет. Лист со всеми Новыми годами твой':'Штамп зала открывает его открытку и добавляет марку на общий лист. За все десять можно забрать лист целиком';$('pGo').hidden=m===N;if(m<N){$('pGo').textContent=(m?'Дальше: ':'Начать: ')+S[nxt].t;$('pGo').onclick=()=>{$('dPas').close();ride(nxt)}}
 $('sts').replaceChildren(...S.map((s,k)=>{const ok=stamps.has(s.id),b=el(`<button class="${ok?'ok':''}" aria-label="${s.t}${ok?', штамп есть':', штампа нет'}">${ok?'':s.y}</button>`);if(ok)b.append(stamp(s));b.onclick=()=>{$('dPas').close();ride(k)};return b}));
 const c=Math.max(0,near);pick=m===N?ALL:open_(c)?c:HOME;
 const opt=(k,t,n)=>{const o=open_(k),b=el(`<button aria-pressed="${k===pick}" class="${k===pick?'on':''}${o?'':' lk'}" aria-label="${n}${o?'':', закрыто'}">${t}</button>`);b.onclick=()=>{pick=k;[...$('pick').children].forEach(x=>{const q=x===b;x.classList.toggle('on',q);x.setAttribute('aria-pressed',q)});card()};return b};
 $('pick').replaceChildren(opt(ALL,'Все десять','Лист из десяти марок'),...S.map((s,k)=>opt(k,s.y,`${s.t}, ${s.y}`)));
 if(!$('dPas').open){$('dPas').showModal();$('dPas').scrollTop=0}card()}
const load=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
// подпись и кнопки рядом с открыткой
function side(){const o=open_(pick),all=pick===ALL,left=N-stamps.size,nx=all?S.findIndex(s=>!stamps.has(s.id)):pick;$('card').classList.toggle('lk',!o);
 $('cT').textContent=all?'Лист на все Новые годы':'Открытка для сторис';
 $('cP').textContent=!o?all?`Ещё ${left} ${pl(left,'штамп','штампа','штампов')}, и лист можно забрать`:'Закрыта. Поставь штамп в этом зале, и она твоя':$('cSave').hidden?'Чтобы сохранить, зажми картинку':'Скачивай и отправляй друзьям';
 if(o)return;$('cGo').textContent='В зал: '+S[nx].t;$('cGo').onclick=()=>{$('dPas').close();ride(nx)}}
// лист марок: 2027 во всю ширину, под ним девять соседей
async function sheet(my){const w=1080,h=1920,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),bg='#15110F',pp='#F2ECDF',ink='#17110F',M=30,X=54,Y=262,cw=324,rh=[420,366,366,366];
 const im=await Promise.all(S.map(s=>stamps.has(s.id)?load(`img/t_${s.id}.webp`).catch(()=>null):null));if(my!==cardT)return;
 x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=pp;x.fillRect(M,M,w-2*M,h-2*M);x.fillStyle=ink;x.textBaseline='alphabetic';
 x.font='150px Lebowski';x.fontKerning='none';{const t='С НОВЫМИ ГОДАМИ',q=972/x.measureText(t).width;x.font=150*q+'px Lebowski';x.fillText(t,X,196)}x.fontKerning='auto';
 const cell=(s,i,a,b,W,H)=>{const g=16,[pa,nk,ac]=PAL[s.id],dk=s.id==='you',f=im[i],bw=W-2*g,bh=H-2*g,bb=box(String(s.y)),rt=bb.w/bb.h;x.save();x.translate(a+g,b+g);
  const yr=(cx,bot,mw,mh,col)=>{const[yw,yh]=fitY(mw,mh,rt);x.save();x.translate(cx-yw/2,bot-yh);x.scale(yw/bb.w,yh/bb.h);x.fillStyle=col;x.font='200px Lebowski';x.fillText(s.y,bb.x,bb.y);x.restore()};
  if(!f){x.globalAlpha=.16;x.strokeStyle=ink;x.lineWidth=3;x.setLineDash([10,9]);x.strokeRect(2,2,bw-4,bh-4);yr(bw/2,bh/2+(dk?bh*.3:44),bw*.72,dk?bh*.6:88,ink);x.restore();return}
  x.beginPath();x.rect(0,0,bw,bh);x.clip();x.fillStyle=dk?nk:pa;x.fillRect(0,0,bw,bh);
  const q=dk?s.L:s.P,k=dk?bw/s.iw:Math.max(bh*.94/s.ih,bw/s.iw),iw=s.iw*k,ih=s.ih*k,ox=dk?0:clamp(bw/2-q.fx*iw,bw-iw,0),oy=dk?(bh-ih)*.62:0,bot=dk?bh*.8:q.yb*ih;
  const ir=s.id==='iran';yr(dk?bw/2:ir?bw*.592:bw/2*(1+(q.l||0)),bot,bw*(dk?.84:ir?.55:.9-(q.l||0)),bot-(dk?26:16),dk?pa:ac);x.drawImage(f,ox,oy,iw,ih);
  if(!dk){x.fillStyle=nk;x.fillRect(0,ih-2,bw,bh);const G=x.createLinearGradient(0,bh*.56,0,bh*.86);G.addColorStop(0,nk+'00');G.addColorStop(1,nk);x.fillStyle=G;x.fillRect(0,bh*.56,bw,bh)}
  x.fillStyle=pa;x.font=(dk?34:32)+'px Lebowski';x.fillText(s.t,16,bh-18);x.restore()};
 const P=[[HOME,X,Y,972,rh[0]]];S.map((_,i)=>i).filter(i=>i!==HOME).forEach((i,j)=>P.push([i,X+j%3*cw,Y+rh[0]+Math.floor(j/3)*rh[1],cw,rh[1]]));
 P.forEach(([i,...v])=>cell(S[i],i,...v));
 // перфорация
 x.fillStyle=bg;const dot=(a,b)=>{x.beginPath();x.arc(a,b,5.2,0,7);x.fill()},hl=(a,b,y)=>{const n=Math.round((b-a)/18);for(let i=0;i<=n;i++)dot(a+(b-a)*i/n,y)},vl=(a,b,X)=>{const n=Math.round((b-a)/18);for(let i=0;i<=n;i++)dot(X,a+(b-a)*i/n)},y1=Y+rh[0],y2=y1+3*rh[1];
 [Y,y1,y1+rh[1],y1+2*rh[1],y2].forEach(y=>hl(X,X+972,y));[[Y,y1],[y1,y1+rh[1]],[y1+rh[1],y1+2*rh[1]],[y1+2*rh[1],y2]].forEach(([a,b],i)=>(i?[0,1,2,3]:[0,3]).forEach(k=>vl(a,b,X+k*cw)));
 // гашение: круглый штамп с датой на стыке марок
 const D=new Date(),dt=[D.getDate(),D.getMonth()+1,D.getFullYear()%100].map(v=>String(v).padStart(2,'0')).join('.');
 const pm=(a,b,r,t,col)=>{x.save();x.translate(a,b);x.rotate(t);x.globalAlpha=.9;x.strokeStyle=x.fillStyle=col;x.lineWidth=3.5;[r,r*.64].forEach(z=>{x.beginPath();x.arc(0,0,z,0,7);x.stroke()});x.textAlign='center';x.font=r*.36+'px Lebowski';x.fillText(dt,0,r*.13);x.font='500 '+r*.2+'px Mono';const T='КАБИНЕТ ВРЕМЕНИ · ';for(let i=0;i<T.length;i++){x.save();x.rotate(i/T.length*Math.PI*2);x.fillText(T[i],0,-r*.75);x.restore()}x.restore()};
 P.forEach(([i,a,b,W,H],j)=>{if(im[i])j?pm(a+W-62,b+H-66,46,(j%3-1)*.35-.2,PAL[S[i].id][0]):pm(a+W-112,b+H-108,78,-.22,PAL.you[0])});
 x.fillStyle=ink;x.font='26px Mono';x.fillText('Кабинет времени',X,1862);x.textAlign='right';x.fillText(`${stamps.size} из ${N}`,w-X,1862);x.textAlign='left';
 try{$('cImg').src=c.toDataURL('image/jpeg',.92)}catch{return}card.c=c;$('cImg').alt=`Лист марок с Новыми годами: ${stamps.size} из ${N}`}
async function card(){const my=++cardT;side();if(pick===ALL)return sheet(my);const s=S[pick],[pa,nk,ac]=PAL[s.id],dk=s.id==='you';
 let fg;try{fg=await load(`img/${s.id}.webp`)}catch{return}if(my!==cardT)return;
 const w=1080,h=1920,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=dk?nk:pa;x.fillRect(0,0,w,h);
 const ph=1340,k=Math.max(ph/s.ih,w/s.iw),iw=s.iw*k,ih=s.ih*k,ox=clamp(w/2-s.P.fx*iw,w-iw,0);
 const b=box(String(s.y)),rt=b.w/b.h,bot=s.P.yb*ih,ah=bot-130;const[yw,yh]=fitY(w*(.9-(s.P.l||0)),ah,rt);
 x.save();x.translate(w/2*(1+(s.P.l||0))-yw/2,bot-yh);x.scale(yw/b.w,yh/b.h);x.fillStyle=dk?pa:ac;x.font='200px Lebowski';x.fillText(s.y,b.x,b.y);x.restore();
 x.drawImage(fg,ox,0,iw,ih);x.fillStyle=nk;x.fillRect(0,ih-6,w,h);const g=x.createLinearGradient(0,820,0,1180);g.addColorStop(0,nk+'00');g.addColorStop(1,nk);x.fillStyle=g;x.fillRect(0,820,w,h);
 const tag=(t,f,X,Y,r)=>{x.font=f;const m=x.measureText(t).width;x.fillStyle=dk?nk:pa;x.fillRect(r?X-m-14:X-14,38,m+28,56);x.fillStyle=dk?pa:nk;x.textAlign=r?'right':'left';x.fillText(t,X,Y);x.textAlign='left'};tag(LOC[s.id][1],'26px Mono',60,74);tag(LOC[s.id][0],`34px ${LOC[s.id][2]}`,w-60,77,1);
 x.fillStyle=pa;x.font='188px Lebowski';x.letterSpacing='0px';x.fontKerning='none';['С НОВЫМ',`${s.y}-М ГОДОМ!`].forEach((t,i)=>{const q=Math.min(1,960/x.measureText(t).width);x.save();x.translate(58,1300+i*176);x.scale(q,1);x.fillText(t,0,0);x.restore()});
 x.fontKerning='auto';x.font='600 42px Text';x.fillText(s.id==='you'?'Ну, это смотря где':s.n+(s.no?', тут он уже идёт':''),62,1552);
 const got=S.filter(q=>stamps.has(q.id)),r=got.length>5?84:96;got.forEach((q,i)=>{const cx=60+r/2+i*(r+13);x.save();x.translate(cx,1690);x.rotate((i%3-1)*.16);x.strokeStyle=x.fillStyle=pa;x.lineWidth=4;x.beginPath();x.arc(0,0,r/2-3,0,7);x.stroke();const bb=box(String(q.y)),[ww,hh]=fitY(r*.7,r*.36,bb.w/bb.h);x.scale(ww/bb.w,hh/bb.h);x.font='200px Lebowski';x.fillText(q.y,-bb.w/2+bb.x,bb.y-bb.h/2);x.restore()});
 x.fillStyle=pa;x.font='26px Mono';x.fillText('Кабинет времени',62,1840);if(got.length){x.textAlign='right';x.fillText(`${got.length} из ${N}`,w-62,1840);x.textAlign='left'}

 if(!open_(pick)){ // закрытую рисуем сразу размытой, чтобы её нельзя было сохранить в обход
  const t=document.createElement('canvas');t.width=36;t.height=64;const q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,36,64);x.imageSmoothingQuality='high';x.drawImage(t,0,0,w,h);x.fillStyle=nk+'66';x.fillRect(0,0,w,h);
  x.fillStyle=x.strokeStyle=pa;x.lineWidth=18;x.beginPath();x.arc(540,850,62,Math.PI,0);x.lineTo(602,900);x.moveTo(478,850);x.lineTo(478,900);x.stroke();x.fillRect(440,895,200,160)}
 try{$('cImg').src=c.toDataURL('image/jpeg',.92)}catch{return}card.c=c;$('cImg').alt=`Открытка: с Новым ${s.y}-м годом`}
const blob=()=>new Promise(r=>card.c.toBlob(r,'image/jpeg',.92)),fn=()=>pick===ALL?'s-novymi-godami.jpg':`s-novym-${S[pick].y}.jpg`;
(async()=>{let dl=null;const btn=$('cSave');try{dl=window.claude?.use?await window.claude.use('downloads'):null}catch{}
 const alone=(()=>{try{return self===top}catch{return false}})();if(!dl&&!alone)return;btn.hidden=false;if(pick!=null)side();
 btn.onclick=async()=>{if(!card.c||!open_(pick))return;const b=await blob();try{if(dl){await dl.save({filename:fn(),data:b});return}
  const f=new File([b],fn(),{type:'image/jpeg'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn();a.click()}catch{btn.textContent='Не вышло. Зажми картинку'}}})();
$('cr').innerHTML=`<p>Всё с Wikimedia Commons. Мы кадрировали, вырезали и перевели в гравюру.</p><ul>${CREDITS.map(c=>`<li>${c[0]}: ${c[1]}, ${c[2]}</li>`).join('')}</ul><p>Годы посчитаны на 1 января 2027-го. Даты лунных календарей примерные: в жизни их уточняют по небу</p>`;
$('bCr').onclick=()=>{$('dCr').showModal();$('dCr').scrollTop=0};

// ── своя полоса прокрутки: родная спрятана, колесо и клавиши работают как обычно
function bar(host,box){const b=el('<div class="sb" aria-hidden="true"><i></i></div>'),t=b.firstChild;host.append(b);let g=null;
 const m=()=>{const v=box.clientHeight,f=box.scrollHeight,h=Math.max(48,v*v/f);return{v,f,h,r:(v-h)/Math.max(1,f-v)}};
 const up=()=>{const{v,f,h,r}=m();b.hidden=f<=v+2;t.style.height=h+'px';t.style.transform=`translateY(${box.scrollTop*r}px)`;if(host===document.body)b.dataset.t=$('top').dataset.t;else b.dataset.t='ink'};
 b.onpointerdown=e=>{const{h,r}=m(),y=t.getBoundingClientRect().top;if(e.clientY<y||e.clientY>y+h)box.scrollTo({top:(e.clientY-h/2)/r,behavior:'instant'});g={y:e.clientY,s:box.scrollTop};b.setPointerCapture(e.pointerId);b.classList.add('on');e.preventDefault()};
 b.onpointermove=e=>{if(g)box.scrollTo({top:g.s+(e.clientY-g.y)/m().r,behavior:'instant'})};b.onpointerup=b.onpointercancel=()=>{g=null;b.classList.remove('on')};
 (host===document.body?window:box).addEventListener('scroll',up,{passive:true});new ResizeObserver(up).observe(host===document.body?host:box.querySelector('.in'));addEventListener('resize',up);up();return up}
const barUp=bar(document.body,document.documentElement);['dPas','dCr'].forEach(d=>bar($(d),$(d)));

// ── старт
function size(){W=stage.clientWidth;H=stage.clientHeight;sc.forEach(o=>o&&place(o));mod?.resize();fitNx();dirty=true}
const fromHash=()=>S.findIndex(s=>'#'+s.id===location.hash);
addEventListener('hashchange',()=>{const k=fromHash();if(k>=0&&k!==Math.round(p))scrollY>10?ride(k):to(k)});
let lw=0;addEventListener('resize',()=>{size();onScroll();lw=innerWidth});
try{history.scrollRestoration='manual'}catch{}
const h0=fromHash();if(h0>=0)p=h0;
count();size();
Promise.all([document.fonts.load('200px Lebowski','2027'),document.fonts.load('40px Lebowski','Год'),document.fonts.load('26px Mono','Год'),document.fonts.load('40px Loc','२'),document.fonts.load('40px Yuji','令'),0,document.fonts.load('500 17px Text','Год')]).catch(()=>{}).then(()=>{
 sc.forEach((o,k)=>o&&setYear(o,S[k].y));make(Math.round(p));size();draw();requestAnimationFrame(tick);
 if(Math.round(p)===HOME&&!calm){hint.t=setTimeout(()=>{if(near===HOME&&scrollY<5&&!go&&!drag){hint(1);const a=p;go={a,b:a+.14,d:500,s:performance.now(),end(){run(a+.14,a,500)}};setTimeout(()=>hint(0),3200)}},3400)}});
}
