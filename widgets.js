// Счёт лет, большие цифры и штуки для глав
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const pl=(n,a,b,c)=>{const d=n%100,e=n%10;return d>10&&d<20?c:e===1?a:e>1&&e<5?b:c};
const _m=document.createElement('canvas').getContext('2d');
function box(s){_m.font='200px Lebowski';const m=_m.measureText(s),z=_m.measureText('0'),l=m.actualBoundingBoxLeft,w=l+m.actualBoundingBoxRight,h=z.actualBoundingBoxAscent+z.actualBoundingBoxDescent;return{w:w||1,h:h||1,x:l,y:z.actualBoundingBoxAscent}}
// год вписан в рамку без растяжения
const fitY=(mw,ah,rt)=>{const w=Math.min(mw,ah*rt);return[w,w/rt]};
function digits(s,stretch){s=String(s);const b=box(s);return`<svg viewBox="0 0 ${b.w.toFixed(1)} ${b.h.toFixed(1)}" ${stretch?'preserveAspectRatio="xMinYMax meet"':''} aria-hidden="true"><text x="${b.x}" y="${b.y}" font-size="200">${s}</text></svg>`}

// ── календари: год на 1 января, на 31 декабря и когда сменился
const jd=(y,m,d)=>Math.floor(Date.UTC(y,m-1,d)/864e5)+2440588;
const isl0=(y,m,d)=>d+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439;
const islY=j=>{let y=Math.floor((30*(j-1948440)+10646)/10631);while(isl0(y+1,1,1)<=j)y++;while(isl0(y,1,1)>j)y--;return y};
const ERAS=[['Мэйдзи',1868],['Тайсё',1912],['Сёва',1926],['Хэйсэй',1989],['Рэйва',2019]];
const eraOf=y=>{const r=[];ERAS.forEach(([n,s],i)=>{const e=ERAS[i+1]?.[1]??1e9;if(y>=s&&y<=e)r.push([n,y-s+1])});return r};
const CAL={
 japan:y=>{const e=eraOf(y);return e.length>1?{y:[e[0][1],e[1][1]],w:`${e[0][0]}, а потом сразу ${e[1][0]}`}:{y:[e[0][1]],w:'эпоха '+e[0][0]}},
 taiwan:y=>y>1911?{y:[y-1911],w:'год республики'}:{y:[1912-y],w:'лет до республики'},
 iran:y=>({y:[y-622,y-621],w:'сменился в марте, на Новруз'}),
 hijri:y=>{const a=islY(jd(y,1,1)),b=islY(jd(y,12,31)),r=[a];let w='';for(let i=a+1;i<=b;i++){r.push(i);if(!w){const d=new Date((isl0(i,1,1)-2440588)*864e5);w='сменился примерно '+d.getUTCDate()+' '+MON[d.getUTCMonth()]}}return{y:r,w}},
 ethiopia:y=>({y:[y-8,y-7],w:'сменился в сентябре'}),
 you:y=>({y:[y],w:'ну тут без сюрпризов'}),
 nepal:y=>({y:[y+56,y+57],w:'сменился в середине апреля'}),
 thailand:y=>y>1940?{y:[y+543],w:'буддийской эры'}:{y:[y+542,y+543],w:'сменился 1 апреля'},
 hebrew:y=>({y:[y+3760,y+3761],w:'сменился осенью'}),
 rus:y=>({y:[y+5508,y+5509],w:'сменился в сентябре'})};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('pv-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('pv-'+k,JSON.stringify(v))}catch{}}};
let bornYear=store.get('born','');

const mon=(t,d,c,x)=>el(`<div><p class="nyh">${t}</p><div class="feb">${['пн','вт','ср','чт','пт','сб','вс'].map(z=>`<i>${z}</i>`).join('')}${d.map((v,k)=>`<b${k?'':` style="grid-column:${c}"`}${v===x?' class="x"':''}>${v}</b>`).join('')}</div></div>`);
const range=(a,b,v,l)=>`<input type="range" min="${a}" max="${b}" value="${v}" step="1" aria-label="${l}">`;
const pol=(r,a)=>[(200+r*Math.sin(a)).toFixed(1),(200-r*Math.cos(a)).toFixed(1)];
const arc=(r,a,b)=>`M${pol(r,a)}A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${pol(r,b)}`;
const TAU=Math.PI*2;

const W_={
 grid({m}){
  const total=m.reduce((s,x)=>s+(x[2]===2?0:x[1]),0),base=`${m.filter(x=>x[2]!==2).length} ${pl(m.filter(x=>x[2]!==2).length,'месяц','месяца','месяцев')}, ${total} ${pl(total,'день','дня','дней')}`;let d=0;
  const e=el(`<div><div class="months" style="--n:${Math.ceil(m.length/2)}">${m.map(([n,k,f])=>`<button class="mon ${f===1?'hi':f===2?'gh':''}" aria-label="${n}: ${k}">${Array.from({length:k},()=>`<i style="--d:${d++}"></i>`).join('')}</button>`).join('')}</div><p class="cap">${base}</p></div>`);
  const b=e.firstChild,c=e.lastChild,all=[...b.children];
  const say=i=>c.textContent=i<0?base:`${m[i][0]}: ${m[i][1]} ${pl(m[i][1],'день','дня','дней')}`;
  all.forEach((x,i)=>{x.onmouseenter=()=>say(i);x.onclick=()=>{const s=x.classList.contains('cur');all.forEach(z=>z.classList.remove('cur'));b.classList.toggle('sel',!s);if(!s)x.classList.add('cur');say(s?-1:i);blip(300+i*40)}});
  b.onmouseleave=()=>{const i=all.findIndex(z=>z.classList.contains('cur'));say(i)};return e},
 cells({n,a,b,l,r}){const inv=a===0;
  return el(`<div><div class="cells" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i class="${i>=a&&i<b?'hi':''}" style="--d:${i}"></i>`).join('')}</div><div class="leg"><span class="${inv?'c':''}">${l}</span><span class="${inv?'':'c'}">${r}</span></div></div>`)},
 steps({s,b}){let i=0;
  const e=el(`<div><div class="bigy"></div><div class="rowb"><button class="btn">${b}</button><p aria-live="polite"></p></div></div>`),y=e.firstChild,p=e.querySelector('p'),bt=e.querySelector('button');
  const show=(n,dir=1)=>{const old=y.lastElementChild,nw=el(digits(s[n][0]));y.append(nw);
   if(old&&!calm){const o={duration:560,easing:'cubic-bezier(.5,0,.1,1)',fill:'both'};old.animate([{transform:'none'},{transform:`translateY(${-104*dir}%)`}],o).onfinish=()=>old.remove();nw.animate([{transform:`translateY(${104*dir}%)`},{transform:'none'}],o)}else old?.remove();
   p.textContent=s[n][1];bt.textContent=n===s.length-1?'Ещё раз':b};
  show(0);bt.onclick=()=>{const back=i===s.length-1;i=back?0:i+1;show(i,back||+s[i][0]<+s[i-1][0]?-1:1);thud(.4)};return e},
 axis({e,b,v=2027},st){const m=Math.max(v,st.y);
  return el(`<div class="bars${v===2027?'':' same'}"><div class="c"><span><i style="font-style:normal">${e}</i><em style="font-style:normal">${st.y}</em></span><b style="--v:${st.y/m}"></b></div><div><span><i style="font-style:normal">${b||'Рождество, как его посчитал Дионисий'}</i><em style="font-style:normal">${v}</em></span><b style="--v:${v/m}"></b></div></div>`)},
 era(){
  const e=el(`<div><div class="bigy" style="height:clamp(130px,26vh,250px)"></div>${range(1868,2027,2027,'Год по-нашему')}<p class="cap"></p></div>`),i=e.querySelector('input'),y=e.firstChild,p=e.lastChild;let o='';
  i.oninput=()=>{const r=eraOf(+i.value),t=r[r.length-1];y.innerHTML=digits(t[1]);p.textContent=`${i.value}: ${r.map(x=>x[0]+' '+x[1]).join(', потом ')}`;if(o&&o!==t[0])thud(.5);o=t[0]};i.oninput();return e},
 equi(){const D={2022:[20,19,3],2023:[21,0,54],2024:[20,6,36],2025:[20,12,31],2026:[20,18,15],2027:[20,23,54],2028:[20,5,46],2029:[20,11,31],2030:[20,17,21]};
  const an=([,h,m])=>(h+m/60)/24*TAU;
  const e=el(`<div><svg class="ring" viewBox="0 0 400 400" role="img" aria-label="Циферблат на 24 часа с моментами равноденствия"><path d="${arc(160,TAU*.75,TAU*1.25)}" stroke="var(--fg)" stroke-opacity=".3" stroke-width="22" fill="none"/><path d="${arc(160,TAU*.25,TAU*.75)}" stroke="var(--fg)" stroke-width="22" fill="none"/>${Object.values(D).map(v=>`<circle cx="${pol(160,an(v))[0]}" cy="${pol(160,an(v))[1]}" r="5" fill="var(--bg)"/>`).join('')}<circle class="k" cx="200" cy="40" r="17" fill="var(--c)" stroke="var(--bg)" stroke-width="5" style="transform-origin:200px 200px;transition:transform .7s cubic-bezier(.16,1,.3,1)"/><text class="big" x="200" y="222"></text><text x="200" y="256"></text><text x="200" y="76">полночь</text><text x="200" y="336">полдень</text></svg>${range(2022,2030,2027,'Год')}</div>`),i=e.querySelector('input'),t=e.querySelectorAll('text'),k=e.querySelector('.k');let turn=null;
  i.oninput=()=>{const v=D[i.value],a=an(v);let g=a;if(turn!==null){while(g-turn>Math.PI)g-=TAU;while(g-turn<-Math.PI)g+=TAU}turn=g;k.style.transform=`rotate(${g}rad)`;t[0].textContent=i.value;t[1].textContent=`${v[0]} марта, ${v[1]}:${String(v[2]).padStart(2,'0')} в Тегеране`;blip(420+(i.value-2022)*40)};i.oninput();return e},
 drift(){const N=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
  const e=el(`<div><svg class="ring" viewBox="0 0 400 400" role="img" aria-label="Круг года и начало Рамадана">${[['#8fa9b8',-31,59],['#8f9e72',59,151],['#d3b266',151,243],['#b5714a',243,334]].map(([c,a,b])=>`<path d="${arc(160,a/365*TAU,b/365*TAU)}" stroke="${c}" stroke-width="22" fill="none"/>`).join('')}${N.map((n,i)=>{const p=pol(122,(i+.5)/12*TAU);return`<text x="${p[0]}" y="${+p[1]+5}" style="font-size:13px;opacity:.8">${n}</text>`}).join('')}<g></g><text class="big" x="200" y="222"></text></svg>${range(2020,2060,2027,'Год')}<p class="cap"></p></div>`),i=e.querySelector('input'),g=e.querySelector('g'),t=e.querySelector('.big'),c=e.querySelector('.cap');
  i.oninput=()=>{const y=+i.value,r=[];for(let h=islY(jd(y,1,1));h<=islY(jd(y,12,31));h++){const j=isl0(h,9,1);if(j>=jd(y,1,1)&&j<=jd(y,12,31))r.push(j)}
   g.innerHTML=r.map(j=>{const p=pol(160,(j-jd(y,1,1))/365*TAU);return`<circle cx="${p[0]}" cy="${p[1]}" r="17" fill="var(--fg)" stroke="var(--bg)" stroke-width="5"/>`}).join('');t.textContent=y;
   c.textContent='Рамадан начнётся примерно '+r.map(j=>{const d=new Date((j-2440588)*864e5);return d.getUTCDate()+' '+MON[d.getUTCMonth()]}).join(' и ');if(r.length>1)thud(.4)};i.oninput();return e},
 moon(){const S=['Луны ещё не видно, месяц не начался','Вот он, тонкий серп. Месяц начался'];
  const e=el(`<div><svg class="ring" viewBox="70 20 260 260" role="img" aria-label="Фаза Луны"><defs><clipPath id="mph"><path/></clipPath></defs><circle cx="200" cy="150" r="120" fill="var(--fg)" opacity=".1"/><image href="img/c_moon.webp" x="80" y="30" width="240" height="240" clip-path="url(#mph)"/></svg>${range(0,29,0,'Возраст Луны в днях')}<p class="cap"></p></div>`),i=e.querySelector('input'),p=e.querySelector('path'),c=e.querySelector('.cap');
  i.oninput=()=>{const d=+i.value,f=d/29.53*TAU,k=Math.cos(f),r=120,w=d<14.8;p.setAttribute('d',d?`M200 30A${r} ${r} 0 0 ${w?1:0} 200 270A${Math.abs(k)*r} ${r} 0 0 ${(k>0)===w?0:1} 200 30Z`:'');
   c.textContent=d===0?S[0]:d<3?S[1]:d<14?`Луна растёт, ей ${d} ${pl(d,'день','дня','дней')}`:d<17?'Полнолуние. Середина месяца':d<28?'Луна убывает. Скоро опять смотреть на небо':'Почти исчезла. На 29-й вечер ищем новый серп';if(d===1)blip(880)};i.oninput();return e},
 clock(){ // три циферблата: устройство гостя, Аддис-Абеба, счёт от рассвета
  const face=(l,c)=>`<div><span>${l}</span><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="var(--fg)"/>${Array.from({length:12},(_,i)=>`<path d="M100 13V${i%3?20:28}" stroke="var(--bg)" stroke-width="${i%3?2:5}" transform="rotate(${i*30} 100 100)"/>`).join('')}<path class="h" d="M100 112V54" stroke="var(--bg)" stroke-width="9"/><path class="m" d="M100 116V26" stroke="${c?'var(--c)':'var(--bg)'}" stroke-width="5"/></svg><b></b></div>`;
  const e=el(`<div><p class="nyh">Который сейчас час</p><div class="clocks">${face('У тебя')}${face('В Аддис-Абебе')}${face('Как скажет эфиоп',1)}</div><p class="cap"></p></div>`),f=[...e.querySelectorAll('.clocks>div')],c=e.querySelector('.cap');
  const t=()=>{if(!e.isConnected&&t.c)return clearInterval(id);t.c=e.isConnected;const n=new Date(),a=new Date(+n+108e5),h=a.getUTCHours(),m=a.getUTCMinutes(),p=x=>String(x).padStart(2,'0'),T=[[n.getHours(),n.getMinutes()],[h,m],[(h+18)%12||12,m]];
   f.forEach((x,i)=>{const[q,k]=T[i];x.querySelector('.h').setAttribute('transform',`rotate(${(q%12+k/60)*30} 100 100)`);x.querySelector('.m').setAttribute('transform',`rotate(${k*6} 100 100)`);x.querySelector('b').textContent=p(q)+':'+p(k)});
   const d=180+n.getTimezoneOffset(),u=Math.abs(d),w=(u>59?Math.floor(u/60)+' ч':'')+(u%60?' '+u%60+' мин':'');c.textContent=(d?`В Аддис-Абебе на ${w.trim()} ${d<0?'меньше':'больше'}, чем у тебя.`:'У тебя с Аддис-Абебой нет разницы во времени.')+' Но эфиоп назовёт то, что на правых часах'};
  const id=setInterval(t,1000);t();return e},
 gap({m,a,b,x,y,b1}){
  const e=el(`<div><p class="cap" style="margin:0 0 14px">${m}</p><div class="gap">${Array.from({length:b-a+1},(_,i)=>{const d=a+i,c=d>=x&&d<=y;return`<span class="${c?'cut':''}" style="--d:${d-x}">${d}</span>`}).join('')}</div><div class="rowb"><button class="btn">${b1}</button></div></div>`),g=e.querySelector('.gap'),bt=e.querySelector('button');
  bt.onclick=()=>{if(g.className==='gap'){g.classList.add('go');thud(.9);setTimeout(()=>{g.classList.add('end');bt.textContent='Вернуть как было'},calm?0:1300)}else{g.className='gap';bt.textContent=b1}};return e},
 ny(){ // какой день у соседей, когда в Риме 1 января
  const L=[['Англия',1752],['Швеция',1753],['Россия',1918],['Греция',1923]],A=1583,B=1924,J=y=>y<1701?22:y<1801?21:y<1901?20:19,D=(c,y)=>y>c[1]?0:c[0]==='Швеция'&&y>1700&&y<1713?22:J(y),W=a=>a.length>1?a.slice(0,-1).join(', ')+' и '+a[a.length-1]:a[0];
  const e=el(`<div><p class="nyh"></p><div class="ny"><div class="on"><span>Рим</span><b>1 января</b></div>${L.map(c=>`<div><span>${c[0]}</span><b></b></div>`).join('')}</div>${range(A,B,1760,'Год')}<p class="cap"></p></div>`),i=e.querySelector('input'),r=[...e.querySelectorAll('.ny>div')].slice(1),c=e.querySelector('.cap'),h=e.querySelector('.nyh');let on=-1;
  i.oninput=()=>{const v=+i.value,ok=[];L.forEach((x,j)=>{const d=D(x,v);r[j].lastChild.textContent=d?d+' декабря':'1 января';r[j].classList.toggle('on',!d);if(!d)ok.push(x[0])});h.innerHTML=`В Риме наступил ${v}-й. Какое число у остальных?`;
   c.textContent=!ok.length?'Рим празднует один':ok.length===4?'Греция присоединилась последней. Теперь дата у всех одна':`Вместе с Римом ${ok.length>1?'празднуют':'празднует'} ${W(ok)}`;if(on>=0&&ok.length>on)thud(.4);on=ok.length};i.oninput();return e},
 feb(){return mon('Февраль 1712-го, Швеция',Array.from({length:30},(_,k)=>k+1),4,30)},
 okt(){return mon('Октябрь 1582-го, Рим',[1,2,3,4,...Array.from({length:17},(_,k)=>k+15)],1,15)},
 zero(){return el(`<div class="zr"><div class="zl"><span>До нашей эры</span><span>Наша эра</span></div><div class="zn"><b>3</b><b>2</b><b>1</b><b class="x">1</b><b class="x">2</b><b class="x">3</b></div><p class="cap">Здесь, по расчёту Дионисия, случилось Рождество</p></div>`)},
 why(){return el(`<div class="dw">${[['1','Число','Папа Григорий XIII, 1582 год','Убрал лишние дни. Иначе вместо 1 января было бы ещё 19 декабря'],['января','Месяц','Юлий Цезарь, 45 год до нашей эры','Ввёл год из 365 дней, високосные и начало года с января'],['2027','Год','Монах Дионисий, 525 год','Повёл счёт от Рождества, чтобы не поминать тирана']].map(x=>`<div><span class="mono">${x[1]}</span><b>${x[0]}</b><h3>${nb(x[2])}</h3><p>${nb(x[3])}</p></div>`).join('')}</div>`)},
 nyl({l}){return el(`<div class="ny nyl">${l.map(x=>`<div><span>${x[0]}<small>${x[1]}</small></span><b>${x[2]}</b></div>`).join('')}</div>`)},
 yr0(){return el(`<div class="y0">${[['Таиланд',[0,1,2,3]],['Шри-Ланка и Мьянма',[1,2,3,4]]].map(r=>`<p>${r[0]}</p><div class="zn">${r[1].map((v,k)=>`<b${k?'':' class="x"'}>${v}</b>`).join('')}</div>`).join('')}<p class="cap">Цветом отмечен год ухода Будды</p></div>`)},
 gens(){let t=0;const L=[['Адам',130],['Сиф',105],['Енос',90],['Каинан',70],['Малелеил',65],['Иаред',162],['Енох',65],['Мафусал',187],['Ламех',182]];
  return el(`<div class="gn"><p><span>Отец</span><span>Стал им в</span><span>Год от сотворения</span></p>${L.map(([n,a])=>{t+=a;return`<div style="--v:${(t/1056).toFixed(3)}"><span>${n}</span><b>${a}</b><b>${t}</b></div>`}).join('')}<p class="cap">В 1056-м у Ламеха родился Ной</p></div>`)},
 sunset(){
  const e=el(`<div><div class="sky"><u></u><div><span>По-нашему<b></b></span><span class="r">По-еврейски<b></b></span></div></div>${range(720,1800,900,'Время суток')}<p class="cap"></p></div>`),i=e.querySelector('input'),s=e.firstChild,u=e.querySelector('u'),b=e.querySelectorAll('b'),c=e.querySelector('.cap');let nt=null;
  const mix=(a,z,t)=>a.map((v,j)=>Math.round(v+(z[j]-v)*t)),K=[[720,[92,160,220],[190,222,240]],[1000,[96,140,200],[250,200,130]],[1104,[60,60,120],[250,120,70]],[1200,[14,16,42],[40,34,70]],[1800,[10,12,34],[24,26,56]]];
  i.oninput=()=>{const v=+i.value,k=Math.max(0,K.findIndex(x=>x[0]>=v)-1),A=K[k],B=K[k+1],t=clamp((v-A[0])/(B[0]-A[0])),n=v>=1104;s.style.background=`linear-gradient(rgb(${mix(A[1],B[1],t)}),rgb(${mix(A[2],B[2],t)}) 74%)`;u.style.cssText=`left:${22+(v-720)/384*46}%;top:${18+Math.pow(clamp((v-720)/384,0,1.4),1.7)*66}%`;
   b[0].textContent=v>=1440?'2 октября':'1 октября';b[1].textContent=n?'1 тишрея 5788':'29 элула 5787';const hh=Math.floor((v-1104)/60);c.textContent=`${Math.floor(v/60)%24}:${String(v%60).padStart(2,'0')}. ${!n?'Ещё старый год':v<1440?'Солнце село, Новый год уже идёт':v>1790?'Утро. Новому году уже почти 12 часов':`Новому году уже ${hh} ${pl(hh,'час','часа','часов')}, а у нас только сменилось число`}`;if(nt!==null&&n&&!nt)thud(.7);nt=n};i.oninput();return e},
 left(_,st){const e=el(`<div><p class="nyh">${st.until} осталось</p><p class="leftbig"></p></div>`),t=()=>e.lastChild.textContent=leftText(st);t();const id=setInterval(()=>e.isConnected?t():clearInterval(id),1000);return e},
 born(o={},st){const id='by-'+st.id;
  const e=el(`<div class="born${o.eras?' be':''}${o.all?' ba':''}"><label for="${id}">Мой год рождения<input id="${id}" inputmode="numeric" maxlength="4" placeholder="1995" autocomplete="off"></label><output for="${id}"></output></div>`),i=e.querySelector('input'),u=e.querySelector('output');
  const show=()=>{res();align();if(i.value==='1910')u.insertAdjacentHTML('afterbegin',`<div class="naomi"><b>Наоми, это вы?</b><p>${nb('Здравствуйте и с Новым годом! Наоми Уайтхед из США родилась в 1910-м. Ей 116, и с декабря 2026-го она старейший человек на Земле')}</p></div>`)};
  const res=()=>{const y=+i.value;if(!/^\d{4}$/.test(i.value)){u.innerHTML=o.eras?`<p class="say">Впиши год, и мы скажем, какая тогда шла эпоха</p><div class="er5">${ERA.map(x=>`<span><img src="img/${x.im}.webp" alt="">${x.n}</span>`).join('')}</div>`:'<p class="say">Впиши четыре цифры, остальное посчитаем</p>';return}
   if(y<1910||y>2027){u.innerHTML=`<p class="say">${y>2027?'Ого, гость из будущего. Нам бы что-нибудь до 2027-го':'Старейшему человеку на Земле 116. Ты точно не ошибся годом?'}</p>`;return}
   bornYear=i.value;store.set('born',bornYear);
   if(o.all){u.innerHTML=`<ul>${STATIONS.map(s=>{const r=CAL[s.id](y);return`<li><b>${r.y[r.y.length-1]}</b>${s.t}</li>`}).join('')}</ul>`;return}
   if(o.eras){const j=ERA.findLastIndex(x=>x.a<=y),x=ERA[j],p=ERA[j-1],sp=x.a===y&&p,D={1912:['30 июля',0],1926:['25 декабря',0],1989:['8 января',1],2019:['1 мая',1]}[y],m=sp&&!D[1]?p:x,n=y-m.a+1;
    u.innerHTML=`<div class="era"><div><div class="bigy">${digits(n)}</div><h3>Эпоха ${m.n}</h3><p class="say">${nb(sp?`${y}-й поделили две эпохи: сначала шёл ${y-p.a+1}-й год ${p.n}, а с ${D[0]} начался 1-й год ${x.n}`:`В Японии твой год рождения записали бы как ${n}-й год ${m.n}. На троне был император ${m.e}`)}</p></div><figure><img src="img/${m.im}.webp" alt=""><figcaption>${nb(m.f)}</figcaption></figure></div>`;
    u.firstChild.animate?.([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:calm?1:480,easing:'cubic-bezier(.2,1,.3,1)'});return}
   if(o.doc){const k=y-1911,b=1912-y;u.innerHTML=`<div class="bigy" style="height:clamp(110px,22vh,210px)">${digits(k>0?k:b)}</div><p class="say">${nb(k<1?`Республики ещё не было: до её первого года ${b===1?'оставался':'оставалось'} ${b} ${pl(b,'год','года','лет')}`:y<1945?`По этому счёту ты ${k}-го года. Но островом тогда владела Япония, и в документах писали японские годы`:`В тайваньских документах у тебя стоял бы ${k}-й год рождения`)}</p>`;return}
   if(o.eth&&y<2027){u.innerHTML=`<div class="bigy" style="height:clamp(110px,22vh,210px)">${digits(y-7)}</div><p class="say">${nb(`В ${y}-м в Эфиопии шёл ${y-8}-й, а с сентября ${y-7}-й. Но и сейчас там не 2027-й, а 2019-й. Год другой, а возраст тот же`)}</p>`;return}
   const r=CAL[st.id](y),n=2027-y,q=Math.floor(n*12.3683),l=`${Math.floor(q/12)} ${pl(Math.floor(q/12),'год','года','лет')} и ${q%12} ${pl(q%12,'месяц','месяца','месяцев')}`;
   u.innerHTML=`<div class="bigy" style="height:clamp(110px,22vh,210px)">${digits(r.y[r.y.length-1])}</div><p class="say">${r.y.length>1?`А в начале года ещё ${r.y[0]}-й: ${r.w}`:r.w[0].toUpperCase()+r.w.slice(1)}${o.age&&n>0?`. В 2027-м тебе ${n}, а по Луне ${l}`:''}${st.id==='rus'?`. На Руси сказали бы «лето <span style="white-space:nowrap">${r.y[r.y.length-1]}-е</span>»: летом тогда звали год. Отсюда и «сколько тебе лет»`:''}</p>`};
  // низ большой даты справа ставим на низ цифр в поле ввода
  const align=()=>{const g=u.querySelector('.bigy'),v=g?.querySelector('svg');if(!v)return;g.style.removeProperty('margin-top');
   const at=x=>{let l=0,t=0;for(;x&&x!==document.body;x=x.offsetParent){l+=x.offsetLeft;t+=x.offsetTop}return{l,t}},I=at(i),G=at(g);
   if(G.l<I.l+i.offsetWidth-2)return;
   const f=parseFloat(getComputedStyle(i).fontSize),c=document.createElement('canvas').getContext('2d');c.font=f+'px Lebowski';
   const m=c.measureText(i.value||i.placeholder),left=I.t+(i.clientHeight-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent+m.actualBoundingBoxDescent;
   const B=v.viewBox.baseVal,w=v.clientWidth||v.getBoundingClientRect().width,h=v.getBoundingClientRect().height,right=G.t+(h+B.height*Math.min(w/B.width,h/B.height))/2;
   g.style.setProperty('margin-top',(parseFloat(getComputedStyle(g).marginTop)+left-right)+'px','important')};
  new ResizeObserver(()=>requestAnimationFrame(align)).observe(i);document.fonts.ready.then(()=>align());
  i.value=bornYear;i.oninput=()=>{i.value=i.value.replace(/\D/g,'');show();dispatchEvent(new Event('scroll'));if(i.value.length===4){blip(660);if(o.eras&&innerWidth<=820&&u.querySelector('.era')){i.blur();u.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}}};show();return e}
};
function leftMs(st){return(st.at==='local'?+new Date(2027,0,1):Date.parse(st.at))-Date.now()}
function leftText(st){const m=leftMs(st);if(m<=0)return'Уже наступил';const d=Math.floor(m/864e5),h=Math.floor(m/36e5)%24,n=Math.floor(m/6e4)%60,s=Math.floor(m/1e3)%60,z=x=>String(x).padStart(2,'0');return d>=3?`${d} ${pl(d,'день','дня','дней')}`:`${d*24+h}:${z(n)}:${z(s)}`}


const dot=t=>t.replace(/\.$/,'');
const nb=t=>t.replace(/(^|[\s(«])(в|и|с|к|на|не|а|о|у|по|за|до|от|из|их|ни|то)\s(?=\S)/gi,'$1$2\u00a0').replace(/(\d) (?=(январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр|час|дн|день|лет|год|минут|раз))/gi,'$1\u00a0').replace(/([\d\u00a0а-яё]*\d+-[а-я]+)/gi,'<span class="nb">$1</span>');
