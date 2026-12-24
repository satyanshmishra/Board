// Graph layer: lives under the ink, on question pages and extra pages. Shares the scope of board.js.
const G=(()=>{
const gc=$('#gr'),gx=gc.getContext('2d'),pn=$('#gp'),C=['#4CC9FF','#FFE45C','#FF8FA3','#FFA94D','#C9A7FF','#FFFFFF'],UP='#3DDC97',DN='#FF6B6B';
const mem={},cache={};let anim=0,kpOpen=false,selErr='';
const st0=()=>({on:false,f:[],rf:false,ex:false,kl:false,tg:false,gd:true,pi:false,big:false,k:1,a:1,t:null,m:null,r:null});
const can=()=>{const p=pg();return p.q!==undefined&&!p.s};
const S=()=>{const id=pg().id;return mem[id]||(mem[id]=Object.assign(st0(),store.get('gr-'+id,{})))};
const pre=()=>GR[pg().q]||{l:[]};
let sv;const keep=()=>{const id=pg().id;clearTimeout(sv);sv=setTimeout(()=>{store.set('gr-'+id,mem[id])},250)};
const flush=()=>{clearTimeout(sv);if(can()&&mem[pg().id])store.set('gr-'+pg().id,mem[pg().id])};
function ex(e){if(cache[e])return cache[e];try{return cache[e]=Expr.parse(e)}catch(x){return null}}
function rect(){const g=S();if(g.big)return[24,20,956,H-104];const q=st.querySelector('.qb'),t=q?Math.ceil((q.getBoundingClientRect().bottom-st.getBoundingClientRect().top)/sc)+16:76;return[24,t,956,Math.max(230,H-84-t)]}
// m = [ox, oy, sx, sy]: page position of the origin and page px per unit
function moveInk(a,b){const id=pg().id,h=H_(id),all=new Set();for(const L of[get(id),...h.u,...h.r])for(const z of L)if(z.g)all.add(z);for(const z of all){z.v=1;for(let i=0;i<z.p.length;i+=3){z.p[i]=b[0]+(z.p[i]-a[0])/a[2]*b[2];z.p[i+1]=b[1]+(z.p[i+1]-a[1])/a[3]*b[3]}}return all.size}
function setM(m){const g=S();m[2]=Math.min(4e4,Math.max(.02,m[2]));m[3]=Math.min(4e4,Math.max(.005,m[3]));if(g.m&&moveInk(g.m,m)){paint();dirty=true}g.m=m;draw1();keep()}
let dirty=false;const inkSave=()=>{if(dirty){dirty=false;save()}};
function fitM(v){const r=rect(),[a,b,c,d]=v||[-r[2]/160,r[2]/160,-r[3]/160,r[3]/160],sx=r[2]/(b-a),sy=r[3]/(d-c);return[r[0]-a*sx,r[1]+d*sy,sx,sy]}
function sync(){const g=S(),r=rect();if(!g.m){g.m=fitM(pre().v);g.r=r}else if(g.r&&g.r.some((z,i)=>Math.abs(z-r[i])>1)){const o=g.r,m=g.m.slice(),w=r[2]/o[2],h=r[3]/o[3];const n=[r[0]+(m[0]-o[0])*w,r[1]+(m[1]-o[1])*h,m[2]*w,m[3]*h];g.r=r;setM(n)}g.r=r}
const step=u=>{const p=10**Math.floor(Math.log10(u));for(const k of[1,2,5,10])if(k*p>=u)return k*p};
const act=()=>S().f.filter(z=>!z.h&&!z.d&&ex(z.e));const main=()=>{const a=act();return a[a.length-1]||S().f.filter(z=>!z.h&&ex(z.e)).pop()};
const par=()=>({a:S().a,k:S().k});
let last={};
function draw1(){gx.setTransform(1,0,0,1,0,0);gx.clearRect(0,0,gc.width,gc.height);last={};if(!can()||!S().on)return;const g=S(),r=g.r||rect(),[X0,Y0,SX,SY]=g.m,[l,t,w,h]=r,c=gx;xf(c);c.save();c.beginPath();c.rect(l,t,w,h);c.clip();
 c.fillStyle=g.big?'#0F2D24':'rgba(8,30,23,.55)';c.fillRect(l,t,w,h);
 const px=x=>X0+x*SX,py=y=>Math.max(-9e4,Math.min(9e4,Y0-y*SY)),x0=(l-X0)/SX,x1=(l+w-X0)/SX,y0=(Y0-t-h)/SY,y1=(Y0-t)/SY;
 const pu=g.pi?Math.PI:1;let ux=step(84/SX/pu)*pu;if(g.pi){ux=[1/12,1/6,1/4,1/2,1,2,4,8].find(z=>z*Math.PI*SX>62)*Math.PI||ux}const uy=step(58/SY);
 c.lineWidth=1;c.strokeStyle='rgba(169,207,191,.2)';c.beginPath();if(g.gd){for(let i=Math.ceil(x0/ux);i*ux<=x1;i++){c.moveTo(px(i*ux),t);c.lineTo(px(i*ux),t+h)}for(let i=Math.ceil(y0/uy);i*uy<=y1;i++){c.moveTo(l,py(i*uy));c.lineTo(l+w,py(i*uy))}}c.stroke();
 c.strokeStyle=c.fillStyle='#F3FFF8';c.lineWidth=2.5;const ah=(x,y,a)=>{c.beginPath();c.moveTo(x-13*Math.cos(a-.45),y-13*Math.sin(a-.45));c.lineTo(x,y);c.lineTo(x-13*Math.cos(a+.45),y-13*Math.sin(a+.45));c.stroke()};
 c.beginPath();c.moveTo(l,Y0);c.lineTo(l+w,Y0);c.moveTo(X0,t);c.lineTo(X0,t+h);c.stroke();ah(l+w-2,Y0,0);ah(X0,t+2,-Math.PI/2);
 c.font='500 19px Poppins,sans-serif';c.fillStyle='#CFE9DD';const ly=Math.max(t+24,Math.min(t+h-8,Y0+23)),lx_=Math.max(l+46,Math.min(l+w-6,X0-9));
 c.textAlign='center';for(let i=Math.ceil(x0/ux);i*ux<=x1;i++)if(i&&px(i*ux)>l+16&&px(i*ux)<l+w-34)c.fillText(Expr.fmt(i*ux,g.pi).replace(/\.?0+$/,s=>s[0]==='.'?'':s),px(i*ux),ly);
 c.textAlign='right';for(let i=Math.ceil(y0/uy);i*uy<=y1;i++)if(i&&py(i*uy)>t+30&&py(i*uy)<t+h-10)c.fillText((i*uy<0?'−':'')+(+Math.abs(i*uy).toPrecision(6)),lx_,py(i*uy)+7);
 c.font='italic 26px Georgia,serif';c.fillStyle='#F3FFF8';if(Y0>t&&Y0<t+h)c.fillText('x',l+w-8,Y0-14);if(X0>l&&X0<l+w){c.textAlign='left';c.fillText('y',X0+16,t+24)}
 if(X0>l+26&&X0<l+w&&Y0>t&&Y0<t+h-24){c.textAlign='right';c.fillText('O',X0-7,Y0+24)}
 const now=performance.now();let more=false;const labels=[],P=par(),lab=(x,y,s,col,up)=>labels.push([x,y,s,col,up]);
 const M=main();
 for(const z of g.f){const E=ex(z.e);if(z.h||!E)continue;const s=Expr.study(E,P,x0,x1,6/SY);s.f=x=>E.f(x,P);s.w=x1-x0;if(z===M)last=s;
  let lim=1e9;if(z._t){const q=(now-z._t)/900;if(q<1){lim=l+w*q;more=true}else delete z._t}
  const curve=(pcs,col,dash,rf,wd)=>{c.setLineDash(dash?[12,9]:[]);c.lineWidth=wd;c.lineCap=dash?'butt':'round';c.lineJoin='round';for(const p of pcs){let cur=null;c.beginPath();for(let i=0;i<p.length;i++){const X=px(p[i][0]);if(X>lim)break;const Y=py(p[i][1]);if(rf&&i){const d=p[i][1]-p[i-1][1],n=Math.abs(d)<1e-11*(1+Math.abs(p[i][1]))?'#FFE45C':d>0?UP:DN;if(n!==cur&&p[i][0]-p[i-1][0]>1e-7*s.w){if(cur){c.stroke();c.beginPath();c.moveTo(px(p[i-1][0]),py(p[i-1][1]))}cur=n;c.strokeStyle=n}}else c.strokeStyle=col;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()}c.setLineDash([])};
  curve(s.pc,z.c,z.d,g.rf&&!z.d,z.d?3:4.5);
  if(z.p){const D={f:(x)=>{const q=1e-5*(1+Math.abs(x)),f0=E.f(x,P),L=(f0-E.f(x-q,P))/q,R=(E.f(x+q,P)-f0)/q;return Math.abs(L-R)>.02*(1+Math.abs(L)+Math.abs(R))?NaN:(L+R)/2},cuts:()=>E.cuts(P).flatMap(v=>[v])};const o=[];let q=null;for(let i=0;i<=930;i++){const x=x0+(x1-x0)*(i+.013)/930.03,y=D.f(x);if(!Number.isFinite(y)||(q&&Math.abs(y-q[q.length-1][1])*SY>h&&y*q[q.length-1][1]<0)){q=null;continue}if(!q)o.push(q=[]);q.push([x,y])}curve(o,'#FF9DF0',true,false,3)}
  if(lim>1e8){for(const d of s.dots){c.beginPath();c.arc(px(d.x),py(d.y),7,0,7);c.fillStyle=d.o?'#0E2A22':z.c;c.fill();c.lineWidth=3;c.strokeStyle=z.c;c.stroke()}
   if(g.ex&&!z.d)for(const e of s.ext){const X=px(e.x),Y=py(e.y),u=e.t==='max';if(Y<t||Y>t+h)continue;c.beginPath();c.arc(X,Y,7,0,7);c.fillStyle=u?DN:UP;c.fill();lab(X,Y,`${e.t} (${Expr.fmt(e.x,g.pi)}, ${Expr.fmt(e.y)})`,u?'#FF9A9A':UP,u)}}}
 const pill=(X,Y,s,bg,fg)=>{c.font='600 21px Poppins,sans-serif';const W=c.measureText(s).width+22;X=Math.max(l+4,Math.min(l+w-W-4,X));Y=Math.max(t+4,Math.min(t+h-38,Y));c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(X,Y,W,34,9):c.rect(X,Y,W,34);c.fill();c.fillStyle=fg;c.textAlign='left';c.fillText(s,X+11,Y+25);return W};
 for(const[X,Y,s,col,u]of labels){c.font='600 20px Poppins,sans-serif';const W=c.measureText(s).width,x=Math.max(l+6,Math.min(l+w-W-6,X-W/2)),y=u?Y-16:Y+32;c.fillStyle='rgba(8,30,23,.8)';c.fillRect(x-5,y-19,W+10,25);c.fillStyle=col;c.textAlign='left';c.fillText(s,x,y)}
 if(g.kl){const Y=py(g.k);c.strokeStyle='#FFA94D';c.lineWidth=3;c.setLineDash([14,8]);c.beginPath();c.moveTo(l,Y);c.lineTo(l+w,Y);c.stroke();c.setLineDash([]);let n=null;if(last.pc){const q=Expr.cross(last,g.k);n=q.length;for(const z of q){c.beginPath();c.arc(px(z.x),Y,8,0,7);c.fillStyle='#FFA94D';c.fill();c.lineWidth=2;c.strokeStyle='#0E2A22';c.stroke()}}
  if(Y>t&&Y<t+h){c.beginPath();c.arc(l+w-26,Y,19,0,7);c.fillStyle='#FFA94D';c.fill();c.strokeStyle='#0E2A22';c.lineWidth=3;c.beginPath();c.moveTo(l+w-32,Y-4);c.lineTo(l+w-26,Y-11);c.lineTo(l+w-20,Y-4);c.moveTo(l+w-32,Y+4);c.lineTo(l+w-26,Y+11);c.lineTo(l+w-20,Y+4);c.stroke()}
  pill(l+8,t+8,`y = ${Expr.fmt(g.k)}`+(n===null?'':` · ${n} point${n===1?'':'s'}`),'#FFA94D','#0E2A22')}
 if(g.tg&&last.pc){if(g.t===null||g.t<x0||g.t>x1)g.t=(x0+x1)/2+.1*(x1-x0);const f=last.f,x=g.t,y=f(x),q=1e-5*(1+Math.abs(x)),L=(y-f(x-q))/q,R=(f(x+q)-y)/q;if(Number.isFinite(y)){const cor=!(Math.abs(L-R)<.02*(1+Math.abs(L)+Math.abs(R))),s=(L+R)/2,z=Math.abs(s)<2e-4*(y1-y0)/(x1-x0)?0:s,col=cor?'#FFE45C':z>0?UP:z<0?DN:'#FFE45C';
   if(!cor){const th=Math.atan2(-s*SY,SX),d=170;c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.moveTo(px(x)-d*Math.cos(th),py(y)-d*Math.sin(th));c.lineTo(px(x)+d*Math.cos(th),py(y)+d*Math.sin(th));c.stroke()}
   c.beginPath();c.arc(px(x),py(y),12,0,7);c.fillStyle=col;c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();pill(l+8,t+(g.kl?48:8),cor?`x = ${Expr.fmt(x,g.pi)} · corner or break`:`x = ${Expr.fmt(x,g.pi)} · slope ${Expr.fmt(z)} · ${z>0?'rising':z<0?'falling':'flat'}`,col,'#0E2A22')}}
 c.restore();c.strokeStyle='rgba(169,207,191,.45)';c.lineWidth=2;c.strokeRect(l,t,w,h);
 if(more&&!anim)anim=requestAnimationFrame(()=>{anim=0;draw1()})}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const pty=s=>esc(s).replace(/\^\(([^()]+)\)|\^(\d+|[a-z])/g,(_,a,b)=>`<sup>${a||b}</sup>`).replace(/pi/g,'π').replace(/\*/g,'·').replace(/-/g,'−').replace(/&lt;=/g,'≤').replace(/&gt;=/g,'≥');
function panel(){const g=S(),L=pre().l;const has=e=>g.f.findIndex(z=>z.e===e);
 $('#gready').innerHTML=L.length?L.map((z,i)=>`<button class="ch${has(z.e)>=0?' on':''}" data-r="${i}">${z.h}</button>`).join(''):'';$('#gready').hidden=!L.length;
 $('#glist').innerHTML=g.f.map((z,i)=>{const p=L.find(q=>q.e===z.e);return`<div class="fr${z.h?' off':''}"><button class="dt" data-f="h" data-i="${i}" style="--c:${z.c}" aria-label="Show or hide"></button><span>${p?p.h:pty(z.e)}</span><button data-f="p" data-i="${i}" class="${z.p?'on':''}" aria-label="Show derivative">f′</button><button data-f="d" data-i="${i}" class="${z.d?'on':''}" aria-label="Dashed">- -</button><button data-f="x" data-i="${i}" aria-label="Remove">×</button></div>`}).join('');
 pn.querySelectorAll('[data-o]').forEach(b=>b.classList.toggle('on',!!g[b.dataset.o]));
 const uA=g.f.some(z=>ex(z.e)&&ex(z.e).usesA),uK=g.kl||g.f.some(z=>ex(z.e)&&ex(z.e).usesK),v=g.m?[(g.r[1]+g.r[3]-g.m[1])/-g.m[3],(g.m[1]-g.r[1])/g.m[3]]:[-5,5];
 $('#sa').hidden=!uA;$('#sk').hidden=!uK;
 const sl=(id,val,lo,hi)=>{const e=$(id+' input');e.min=lo;e.max=hi;e.step=(hi-lo)/400;e.value=val;$(id+' b').textContent=Expr.fmt(val)};
 const A=pre().a||[-10,10];sl('#sa',g.a,A[0],A[1]);const K=pre().kr||(g.kl?[Math.min(v[0],v[1]),Math.max(v[0],v[1])]:[-10,10]);sl('#sk',g.k,K[0],K[1]);
 $('#gerr').textContent=selErr;$('#gerr').hidden=!selErr;$('#kp').hidden=!kpOpen}
const all=()=>{sync();draw1();panel();keep()};
function addF(e,d,c){const g=S();const used=g.f.map(z=>z.c);g.f.push({e,d:!!d,c:c||C.find(q=>!used.includes(q))||C[g.f.length%C.length],_t:performance.now()})}
function open(v){const g=S();pn.hidden=!v;if(v&&!g.on){g.on=true;if(pre().pi)g.pi=true;if(pre().a)g.a=pre().a[2];if(pre().k!==undefined)g.k=pre().k}all();btn()}
function snap(k){const g=S(),near=8/g.m[3];for(const e of last.ext||[])if(Math.abs(e.y-k)<near)return e.y;const n=Expr.nice(Math.round(k*2)/2);if(Math.abs(n-k)<near*.6)return n;return +k.toPrecision(4)}
pn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=S(),D=b.dataset;
 if(D.r!==undefined){const z=pre().l[+D.r],i=g.f.findIndex(q=>q.e===z.e);if(i>=0)g.f.splice(i,1);else addF(z.e,z.d,z.c)}
 else if(D.f){const i=+D.i,z=g.f[i];if(D.f==='x')g.f.splice(i,1);else z[D.f]=!z[D.f]}
 else if(D.o){g[D.o]=!g[D.o]}
 else if(D.z){const r=g.r,cx=r[0]+r[2]/2,cy=r[1]+r[3]/2,m=g.m,k=1.25;const Z=(a,b)=>setM([cx+(m[0]-cx)*a,cy+(m[1]-cy)*b,m[2]*a,m[3]*b]);({in:()=>Z(k,k),out:()=>Z(1/k,1/k),yi:()=>Z(1,k),yo:()=>Z(1,1/k),fit:()=>setM(fitM(pre().v)),eq:()=>Z(1,m[2]/m[3])})[D.z]();inkSave()}
 else if(D.k){const i=$('#ge');const s=i.selectionStart??i.value.length,t=i.selectionEnd??s;let v=i.value,c=s;if(D.k==='del'){const a=s===t?Math.max(0,s-1):s;v=v.slice(0,a)+v.slice(t);c=a}else if(D.k==='left')c=Math.max(0,s-1);else if(D.k==='right')c=Math.min(v.length,s+1);else if(D.k==='clr'){v='';c=0}else{v=v.slice(0,s)+D.k+v.slice(t);c=s+D.k.length-(D.b||0)}i.value=v;i.focus({preventScroll:true});i.setSelectionRange(c,c);return}
 else if(b.id==='gd'){enter();return}else if(b.id==='gx'){open(false);return}else if(b.id==='goff'){g.on=false;pn.hidden=true;flush();draw1();btn();return}else if(b.id==='gcl'){g.f=[];g.kl=g.tg=false}else return;
 all()});
function enter(){const i=$('#ge'),v=i.value.trim();if(!v)return;try{Expr.parse(v);selErr='';const g=S();if(!g.f.length){g.pi=/sin|cos|tan|sec|cot/.test(v);if(g.m)setM(fitM(g.pi?[-7,7,-4,4]:null))}addF(v);i.value='';kpOpen=false;i.blur()}catch(e){selErr=e.message}all()}
$('#ge').addEventListener('focus',()=>{kpOpen=true;$('#kp').hidden=false});$('#ge').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')enter()});
pn.addEventListener('pointerdown',e=>{if(e.target.closest('#kp'))e.preventDefault()});
$('#sa input').oninput=e=>{const g=S(),v=+e.target.value,n=Math.round(v*2)/2;g.a=Math.abs(n-v)<(e.target.max-e.target.min)/120?n:+v.toFixed(3);draw1();$('#sa b').textContent=Expr.fmt(g.a);keep()};
$('#sk input').oninput=e=>{const g=S(),v=+e.target.value,n=Math.round(v*2)/2;g.k=g.kl?snap(v):Math.abs(n-v)<(e.target.max-e.target.min)/120?n:+v.toFixed(3);draw1();$('#sk b').textContent=Expr.fmt(g.k);keep()};
$('#gb').onclick=()=>{finish();open(pn.hidden)};
// pointers on the graph
const T=new Map();let dg=null,penAt=0,gt=null,penDn=false;
const inside=(x,y)=>{if(!can()||!S().on)return false;const r=S().r;return r&&x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]};
function down(e){const[x,y]=pt(e);if(e.pointerType==='pen'){penAt=performance.now();penDn=true;T.clear();gt=null}if(!inside(x,y))return false;const g=S(),m=g.m,R=e.pointerType==='touch'?34:26;const busy=e.pointerType==='touch'&&pid!==null&&!s;
 if(!dg&&!T.size&&pid===null&&g.kl&&Math.abs(y-(m[1]-g.k*m[3]))<R&&x>g.r[0]+g.r[2]-62){dg={id:e.pointerId,t:'k'};cap(e);return true}
 if(!dg&&!T.size&&pid===null&&g.tg&&last.f&&Math.hypot(x-m[0]-g.t*m[2],y-m[1]+last.f(g.t)*m[3])<R+6){dg={id:e.pointerId,t:'t'};cap(e);return true}
 if(e.pointerType==='touch'){if(busy||penDn||performance.now()-penAt<350&&tool!=='mv')return tool==='mv';T.set(e.pointerId,[x,y]);
  if(T.size===2){if(s){s=null;pid=null;clr(lx)}sw=null;gt=1;cap(e);return true}
  if(tool==='mv'){gt=1;cap(e);return true}return false}
 if(tool==='mv'){T.set(e.pointerId,[x,y]);gt=1;cap(e);return true}return false}
const cap=e=>{try{live.setPointerCapture(e.pointerId)}catch(_){}};
function move(e){if(e.pointerType==='pen')penAt=performance.now();if(dg&&dg.id===e.pointerId){const[x,y]=pt(e),g=S();if(dg.t==='k'){g.k=snap((g.m[1]-y)/g.m[3])}else{let v=(x-g.m[0])/g.m[2];const q=(last.ext||[]).find(z=>Math.abs(z.x-v)*g.m[2]<9);g.t=q?q.x:v}draw1();if(!pn.hidden)$('#sk b').textContent=Expr.fmt(g.k);return true}
 const o=T.get(e.pointerId);if(!o)return false;const n=pt(e);if(!gt){T.set(e.pointerId,n);return false}const m=S().m;
 if(T.size===1)setM([m[0]+n[0]-o[0],m[1]+n[1]-o[1],m[2],m[3]]);else if(T.size===2){const q=[...T].find(z=>z[0]!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]),k=a>20&&b>20?b/a:1,A=[(o[0]+q[0])/2,(o[1]+q[1])/2],B=[(n[0]+q[0])/2,(n[1]+q[1])/2];setM([B[0]+(m[0]-A[0])*k,B[1]+(m[1]-A[1])*k,m[2]*k,m[3]*k])}
 T.set(e.pointerId,n);return true}
function up(e){if(e.pointerType==='pen')penDn=false;if(dg&&dg.id===e.pointerId){dg=null;keep();if(!pn.hidden)panel();return true}const w=gt&&T.has(e.pointerId);T.delete(e.pointerId);if(!T.size)gt=null;if(w){inkSave();return true}return false}
live.addEventListener('wheel',e=>{const[x,y]=pt(e);if(!inside(x,y))return;e.preventDefault();const k=Math.exp(-e.deltaY*.0015),m=S().m;setM([x+(m[0]-x)*k,y+(m[1]-y)*k,m[2]*k,m[3]*k]);clearTimeout(wt);wt=setTimeout(inkSave,400)},{passive:false});let wt;
function show(){T.clear();gt=dg=null;selErr='';if(!can()){pn.hidden=true}else if(S().on)sync();draw1();if(can()&&!pn.hidden){if(S().on)panel();else pn.hidden=true}}
return{show,down,move,up,can,flush,inside,S,busy:()=>!!(gt||dg),big:()=>can()&&S().on&&S().big,has:()=>can()&&S().on,mem,size:(w,h)=>{gc.width=w;gc.height=h},btn:()=>{$('#gb').hidden=!can();$('#gb').classList.toggle('on',can()&&S().on)}}})();
// rough pencil curve -> smooth curve
function smooth(p){let P=[];for(let i=0;i<p.length;i+=3)P.push([p[i],p[i+1]]);const rs=(P,d)=>{const o=[P[0]];let r=d;for(let i=1;i<P.length;i++){let a=P[i-1];const b=P[i];let L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(L>=r&&L>0){a=[a[0]+(b[0]-a[0])*r/L,a[1]+(b[1]-a[1])*r/L];o.push(a);L=Math.hypot(b[0]-a[0],b[1]-a[1]);r=d}r-=L}o.push(P[P.length-1]);return o};
 P=rs(P,7);if(P.length<8)return p;for(let k=0;k<26;k++)P=P.map((q,i)=>i&&i<P.length-1?[(P[i-1][0]+2*q[0]+P[i+1][0])/4,(P[i-1][1]+2*q[1]+P[i+1][1])/4]:q);return P.flatMap(q=>[Math.round(q[0]*10)/10,Math.round(q[1]*10)/10,.5])}
