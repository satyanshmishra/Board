(function(){
const $=s=>document.querySelector(s),W=1600,KEY=BID+'-v1-';
const vp=$('#vp'),st=$('#st'),ov=$('#ov'),base=$('#base'),live=$('#live'),bx=base.getContext('2d'),lx=live.getContext('2d',{desynchronized:true});
const N=DATA.length;let H=900,sc=1,ox=0,oy=0,dpr=1;
const store={get(k,d){try{const v=localStorage.getItem(KEY+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch(e){msg('Writing is not being saved on this device. Do not close this page.');return false}}};
let mt;function msg(t){const m=$('#ms');m.textContent=t;m.hidden=false;clearTimeout(mt);mt=setTimeout(()=>m.hidden=true,4500)}
let extra=store.get('extra',{}),seq=[],cur=0;
function mk(){seq=[{id:'cover'}];for(let i=0;i<N;i++){seq.push({id:'q'+i,q:i,k:0});for(let k=1;k<=(extra[i]||0);k++)seq.push({id:'q'+i+'_'+k,q:i,k});SOL[i].forEach((_,j)=>seq.push({id:'s'+i+'_'+j,q:i,k:0,s:j+1}))}seq.push({id:'key'})}
mk();
const ink={},hist={};let shown={};
const pg=()=>seq[cur],get=id=>ink[id]||(ink[id]=store.get('ink-'+id,[])),H_=id=>hist[id]||(hist[id]={u:[],r:[]});
let tool='pen',col='#FFE45C',wd=4,penSeen=false;

function size(){const w=vp.clientWidth,h=vp.clientHeight;H=Math.max(900,Math.round(W*h/w));sc=Math.min(w/W,h/H);ox=(w-W*sc)/2;oy=(h-H*sc)/2;dpr=Math.min(window.devicePixelRatio||1,2);
 for(const e of[st,ov]){e.style.height=H+'px';e.style.transform=`translate(${ox}px,${oy}px) scale(${sc})`}
 for(const c of[base,live]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}G.size(base.width,base.height);
 render()}
function xf(c){c.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy)}
function clr(c){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,base.width,base.height);xf(c)}
function pw(s,p){return s.w*(.45+1.1*p)}
function seg(c,s,i){const p=s.p,j=i*3;if(i===0){c.beginPath();c.arc(p[0],p[1],pw(s,p[2])/2,0,7);c.fillStyle=s.c;c.fill();return}
 const x1=p[j-3],y1=p[j-2],x2=p[j],y2=p[j+1],mx=(x1+x2)/2,my=(y1+y2)/2;c.lineWidth=pw(s,p[j+2]);c.beginPath();
 if(i===1)c.moveTo(x1,y1);else c.moveTo((p[j-6]+x1)/2,(p[j-5]+y1)/2);c.quadraticCurveTo(x1,y1,mx,my);c.stroke()}
function draw(c,s){const p=s.p,n=p.length/3;c.strokeStyle=s.c;c.lineCap=c.lineJoin='round';c.globalAlpha=1;
 if(s.t==='pen'||s.t==='crv'){for(let i=0;i<n;i++)seg(c,s,i);if(n>1){const j=p.length;c.beginPath();c.moveTo((p[j-6]+p[j-3])/2,(p[j-5]+p[j-2])/2);c.lineTo(p[j-3],p[j-2]);c.stroke()}return}
 c.lineWidth=s.w;
 if(s.t==='hl'){c.globalAlpha=.32;c.lineWidth=s.w*6;c.beginPath();c.moveTo(p[0],p[1]);for(let i=1;i<n;i++)c.lineTo(p[i*3],p[i*3+1]);if(n===1)c.lineTo(p[0]+.1,p[1]);c.stroke();c.globalAlpha=1;return}
 const a=p[0],b=p[1],x=p[p.length-3],y=p[p.length-2];
 const ar=(x0,y0,x1,y1)=>{const t=Math.atan2(y1-y0,x1-x0),l=12+s.w*2.2;c.moveTo(x0,y0);c.lineTo(x1,y1);c.moveTo(x1-l*Math.cos(t-.45),y1-l*Math.sin(t-.45));c.lineTo(x1,y1);c.lineTo(x1-l*Math.cos(t+.45),y1-l*Math.sin(t+.45))};
 if(s.t==='dot'||s.t==='odot'){c.beginPath();c.arc(x,y,5+s.w,0,7);if(s.t==='dot'){c.fillStyle=s.c;c.fill()}else{c.fillStyle='#0E2A22';c.fill();c.lineWidth=3;c.stroke()}return}
 c.beginPath();
 if(s.t==='dash'){c.setLineDash([12,10]);c.lineCap='butt';c.moveTo(a,b);c.lineTo(x,y);c.stroke();c.setLineDash([]);return}
 if(s.t==='line'){c.moveTo(a,b);c.lineTo(x,y)}else if(s.t==='arrow')ar(a,b,x,y);else if(s.t==='rect')c.rect(Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b));
 else if(s.t==='ell')c.ellipse((a+x)/2,(b+y)/2,Math.abs(x-a)/2,Math.abs(y-b)/2,0,0,7);
 else if(s.t==='axes'){const l=Math.min(a,x),r=Math.max(a,x),t=Math.min(b,y),d=Math.max(b,y),cx=(l+r)/2,cy=(t+d)/2;ar(l,cy,r,cy);ar(cx,d,cx,t);c.stroke();c.fillStyle=s.c;c.font='italic 26px Georgia,serif';c.fillText('x',r-14,cy+32);c.fillText('y',cx+14,t+18);c.fillText('O',cx-26,cy+28);return}
 c.stroke()}
function paint(){clr(bx);const B=G.big(),g=G.has()&&G.S().r;for(const z of get(pg().id)){if(B&&!z.g)continue;if(z.v&&g){bx.save();bx.beginPath();bx.rect(...g);bx.clip();draw(bx,z);bx.restore()}else draw(bx,z)}}
function save(){store.set('ink-'+pg().id,get(pg().id))}
function push(){const h=H_(pg().id);h.u.push(get(pg().id).slice());if(h.u.length>80)h.u.shift();h.r=[]}
function undo(a,b){const id=pg().id,h=H_(id);if(!h[a].length)return;h[b].push(get(id).slice());ink[id]=h[a].pop();paint();save();btn()}

function opts(d,i){return d.o?`<div class="op o${d.c||4}">`+d.o.map((t,j)=>`<div class="o${d.a.includes(j)?' ok':''}"><b>(${'abcd'[j]})</b><span>${t}</span></div>`).join('')+'</div>':''}
function slide(p){if(p.id==='cover')return COVER;if(p.id==='key')return KEYS;
 if(p.s)return SOL[p.q][p.s-1];if(p.k)return `<div class="ct"><b>Q${p.q+1}</b> continued</div>`;const d=DATA[p.q];
 return `<div class="qb" style="--f:${d.f}px"><span class="no">${p.q+1}</span>${d.q}${opts(d)}</div>`}
function render(){const p=pg();st.innerHTML=`<div class="slide${shown[p.q]?' show':''}" style="height:${H}px">${slide(p)}</div>`;live.classList.toggle('off',p.id==='cover');clr(lx);G.show();paint();btn()}
function btn(){G.btn();const p=pg(),q=p.q!==undefined;$('#pos').textContent=q?`Q ${p.q+1} / ${N}`+(p.k?` +${p.k}`:'')+(p.s?` · Sol${SOL[p.q].length>1?' '+p.s:''}`:''):p.id==='key'?'Key':'Index';
 $('#prev').disabled=cur===0;$('#all').hidden=p.id!=='cover'||!location.protocol.startsWith('http');$('#next').disabled=cur===seq.length-1;$('#ans').hidden=!q||p.k>0||!!p.s;$('#sol').hidden=!q;$('#add').hidden=!q||!!p.s;$('#del').hidden=!p.k;
 $('#ans').classList.toggle('on',!!shown[p.q]);$('#sol').textContent=p.s?'Question':'Solution';$('#sol').classList.toggle('on',!!p.s);
 const h=H_(p.id);$('#un').disabled=!h.u.length;$('#re').disabled=!h.r.length;
 document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tool));document.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===col));document.querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('on',+b.dataset.w===wd))}
function go(i){finish();G.flush();cur=Math.max(0,Math.min(seq.length-1,i));$('#ix').hidden=$('#ms').hidden=true;store.set('at',pg().id);render()}
const goQ=i=>go(seq.findIndex(s=>s.id===i));

let s=null,pid=null,sw=null,las=[],raf=0,snap=false;
function pt(e){const r=live.getBoundingClientRect();return[(e.clientX-r.left-ox)/sc,(e.clientY-r.top-oy)/sc]}
function add(e){const[x,y]=pt(e),q=e.pointerType==='pen'&&e.pressure?e.pressure:.5,p=s.p,l=p.length;if(l&&Math.hypot(x-p[l-3],y-p[l-2])<1.2)return false;p.push(Math.round(x*10)/10,Math.round(y*10)/10,Math.round(q*100)/100);return true}
function erase(e){const[x,y]=pt(e),a=get(pg().id),k=a.filter(z=>!hit(z,x,y));if(k.length!==a.length){if(!snap){push();snap=true}ink[pg().id]=k;paint()}}
function hit(z,x,y){const p=z.p,R=16+z.w/2;const d=(a,b,c,e)=>{const L=(c-a)**2+(e-b)**2,t=L?Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(e-b))/L)):0;return Math.hypot(x-a-t*(c-a),y-b-t*(e-b))<R};
 if(z.t==='dot'||z.t==='odot'){const j=p.length;return Math.hypot(x-p[j-3],y-p[j-2])<R+6}
 if(z.t==='pen'||z.t==='hl'){if(p.length===3)return d(p[0],p[1],p[0],p[1]);for(let j=3;j<p.length;j+=3)if(d(p[j-3],p[j-2],p[j],p[j+1]))return true;return false}
 const a=p[0],b=p[1],c=p[p.length-3],e=p[p.length-2],l=Math.min(a,c),r=Math.max(a,c),t=Math.min(b,e),m=Math.max(b,e),u=(l+r)/2,v=(t+m)/2;
 if(z.t==='line'||z.t==='arrow'||z.t==='dash')return d(a,b,c,e);if(z.t==='axes')return d(l,v,r,v)||d(u,t,u,m);if(z.t==='rect')return d(l,t,r,t)||d(l,m,r,m)||d(l,t,l,m)||d(r,t,r,m);
 for(let i=0;i<32;i++){const g=i*Math.PI/16,h=g+Math.PI/16,A=(r-l)/2,B=(m-t)/2;if(d(u+A*Math.cos(g),v+B*Math.sin(g),u+A*Math.cos(h),v+B*Math.sin(h)))return true}return false}
function laser(){const n=performance.now();las=las.filter(q=>n-q.t<700);clr(lx);lx.lineCap='round';for(let i=1;i<las.length;i++){const a=las[i-1],b=las[i];if(b.n)continue;lx.globalAlpha=1-(n-b.t)/700;lx.strokeStyle='#FF4D4D';lx.lineWidth=9;lx.beginPath();lx.moveTo(a.x,a.y);lx.lineTo(b.x,b.y);lx.stroke()}
 lx.globalAlpha=1;if(las.length&&pid!==null){const q=las[las.length-1];lx.fillStyle='#FF4D4D';lx.beginPath();lx.arc(q.x,q.y,8,0,7);lx.fill()}raf=las.length?requestAnimationFrame(laser):0}
function finish(){if(s){const z=s;s=null;if(z.t==='crv'){z.t='pen';z.p=smooth(z.p)}if(G.has()&&G.inside(z.p[0],z.p[1]))z.g=1;if(z.p.length>3||/pen|hl|dot/.test(z.t)){push();get(pg().id).push(z);draw(bx,z);save()}clr(lx);btn()}else if(snap){save();btn()}snap=false;pid=null}
live.addEventListener('pointerdown',e=>{e.preventDefault();$('#ix').hidden=true;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(G.down(e))return;
 if(e.pointerType==='pen'&&!penSeen){penSeen=true;if(s){s=null;clr(lx)}pid=null}
 if(e.pointerType==='touch'&&penSeen){sw={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now()};return}
 if(pid!==null||e.button>0||tool==='mv'||G.busy())return;pid=e.pointerId;try{live.setPointerCapture(pid)}catch(_){}
 if(tool==='er'){erase(e);return}if(tool==='las'){const[x,y]=pt(e);las.push({x,y,t:performance.now(),n:1});if(!raf)laser();return}
 s={t:tool,c:col,w:wd,p:[]};add(e);if(tool==='pen'){lx.strokeStyle=col;lx.lineCap=lx.lineJoin='round';seg(lx,s,0)}});
live.addEventListener('pointermove',e=>{if(G.move(e))return;if(e.pointerId!==pid)return;e.preventDefault();let ev=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!ev.length)ev=[e];
 if(tool==='las'){for(const q of ev){const[x,y]=pt(q);las.push({x,y,t:performance.now()})}if(!raf)laser();return}
 if(tool==='er'){ev.forEach(erase);return}if(!s)return;
 for(const q of ev)if(add(q)&&s.t==='pen')seg(lx,s,s.p.length/3-1);
 if(s.t!=='pen'){clr(lx);draw(lx,s)}});
function up(e){if(G.up(e))return;if(sw&&e.pointerId===sw.id){const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(e.type==='pointerup'&&Math.abs(dx)>90&&Math.abs(dx)>2.5*Math.abs(dy)&&Date.now()-sw.t<600&&pid===null)go(cur+(dx<0?1:-1));sw=null;return}if(e.pointerId===pid)finish()}
live.addEventListener('pointerup',up);live.addEventListener('pointercancel',up);
for(const n of['touchstart','touchmove'])live.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());

$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
const ans=()=>{const p=pg();if(p.q===undefined||p.k||p.s)return;shown[p.q]=!shown[p.q];st.firstChild.classList.toggle('show',shown[p.q]);btn()};
const nx=()=>{const p=pg();if(p.q!==undefined)goQ(p.s?'q'+p.q:'s'+p.q+'_0')};
$('#all').onclick=()=>{location.href='../../'};$('#ans').onclick=ans;$('#sol').onclick=nx;
$('#add').onclick=()=>{const p=pg();extra[p.q]=(extra[p.q]||0)+1;store.set('extra',extra);mk();goQ('q'+p.q+'_'+extra[p.q])};
let dl=0,cl=0;
$('#del').onclick=()=>{const p=pg();finish();if(get(p.id).length&&Date.now()-dl>3000){dl=Date.now();msg('This page has writing. Tap again to remove it.');return}
 const L=extra[p.q];for(let k=p.k;k<L;k++){const a='q'+p.q+'_'+k,b='q'+p.q+'_'+(k+1);ink[a]=get(b).slice();store.set('ink-'+a,ink[a]);const g=G.mem[b]||store.get('gr-'+b,null);G.mem[a]=g||undefined;store.set('gr-'+a,g)}G.flush();G.mem['q'+p.q+'_'+L]=undefined;store.set('gr-q'+p.q+'_'+L,null);ink['q'+p.q+'_'+L]=[];store.set('ink-q'+p.q+'_'+L,[]);for(let k=1;k<=L;k++)delete hist['q'+p.q+'_'+k];extra[p.q]--;store.set('extra',extra);const c=cur-1;mk();go(c)};
$('#pos').onclick=()=>{$('#ix').hidden=!$('#ix').hidden};
$('#ix').innerHTML=DATA.map((_,i)=>`<button data-g="q${i}">${i+1}</button>`).join('')+'<button data-g="cover">Index</button><button data-g="key">Key</button>';
document.addEventListener('click',e=>{const g=e.target.closest('[data-g]');if(g){e.preventDefault();goQ(g.dataset.g)}const t=e.target.closest('[data-t],[data-c],[data-w]');if(t){finish();if(t.dataset.t)tool=t.dataset.t;if(t.dataset.c){col=t.dataset.c;if(tool==='er'||tool==='las'||tool==='mv')tool='pen'}if(t.dataset.w)wd=+t.dataset.w;btn()}});
$('#un').onclick=()=>{finish();undo('u','r')};$('#re').onclick=()=>{finish();undo('r','u')};
$('#cl').onclick=()=>{finish();if(get(pg().id).length){push();ink[pg().id]=[];paint();save();btn();msg('Page cleared. Undo brings it back.')}};
$('#fs').onclick=()=>{const d=document,r=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const f=r.requestFullscreen||r.webkitRequestFullscreen;f?f.call(r):msg('Full screen is not available in this browser.')}};
$('#hd').onclick=()=>{$('#tb').hidden=true;$('#op').hidden=false};$('#op').onclick=()=>{$('#tb').hidden=false;$('#op').hidden=true};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key;if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='z'){e.preventDefault();finish();e.shiftKey?undo('r','u'):undo('u','r');return}if(e.ctrlKey||e.metaKey)return;
 if(k==='ArrowRight'||k==='PageDown')go(cur+1);else if(k==='ArrowLeft'||k==='PageUp')go(cur-1);else if(k==='a')ans();else if(k==='s')nx();else if(k==='p'){tool='pen';btn()}else if(k==='e'){tool='er';btn()}else if(k==='h'){tool='hl';btn()}else if(k==='l'){tool='las';btn()}else if(k==='c'){tool='crv';btn()}else if(k==='g'){if(G.can())$('#gb').click()}});
addEventListener('resize',()=>{finish();size()});addEventListener('pagehide',()=>{finish();G.flush()});
//@@GRAPH@@
const at=store.get('at','cover'),ai=seq.findIndex(z=>z.id===at);cur=ai<0?0:ai;size();if(document.fonts)document.fonts.ready.then(render);
})();
