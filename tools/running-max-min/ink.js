// Drawing layer over both tabs. Animation ink is stored relative to the graph box, practice ink relative to the question column.
const INK=(()=>{
const wr=$('wrap'),B=$('ib'),L=$('il'),bx=B.getContext('2d'),lx=L.getContext('2d',{desynchronized:true}),KEY='rmm-v1-',ink={},hist={};
let tool='mv',col='#FFE45C',wd=4,s=null,pid=null,pen=false,snap=false,las=[],raf=0,mt,dpr=1,two=null;
const get=k=>{if(!ink[k]){let v;try{v=JSON.parse(localStorage.getItem(KEY+k))}catch(e){}ink[k]=v||[]}return ink[k]},key=()=>$('anim').hidden?'q'+qi:'a'+P.indexOf(p),H_=k=>hist[k]||(hist[k]={u:[],r:[]});
function msg(t){const m=$('ms');m.textContent=t;m.hidden=false;clearTimeout(mt);mt=setTimeout(()=>m.hidden=true,3500)}
function save(k=key()){try{localStorage.setItem(KEY+k,JSON.stringify(get(k)))}catch(e){msg('Likha hua is device par save nahi ho raha.')}}
// r: 0 graph (scales with it), 1 side panel, 2 formula line
const side=document.querySelector('aside');
function T(r=0){const w=wr.getBoundingClientRect(),a=!$('anim').hidden,b=(a?[$('cv'),side,$('fn')][r]:$('pq')).getBoundingClientRect();return{x:b.left-w.left,y:b.top-w.top,sx:a&&!r?b.width/1000:1,sy:a&&!r?b.height/600:1}}
function reg(e){if($('anim').hidden)return 0;const i=o=>{const b=o.getBoundingClientRect();return e.clientX>=b.left-8&&e.clientX<=b.right+8&&e.clientY>=b.top-8&&e.clientY<=b.bottom+4};return i(side)?1:i($('fn'))?2:0}
function size(){const w=wr.clientWidth,h=wr.clientHeight;dpr=Math.min(devicePixelRatio||1,2);for(const c of[B,L]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}paint()}
const clr=c=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,B.width,B.height);c.setTransform(dpr,0,0,dpr,0,0)};
const map=z=>{const t=T(z.r),q=[];for(let i=0;i<z.p.length;i+=3)q.push(t.x+z.p[i]*t.sx,t.y+z.p[i+1]*t.sy,z.p[i+2]);return{...z,p:q}};
const pw=(z,q)=>z.w*(.45+1.1*q);
function seg(c,z,i){const p=z.p,j=i*3;c.strokeStyle=z.c;c.lineCap=c.lineJoin='round';if(!i){c.beginPath();c.arc(p[0],p[1],pw(z,p[2])/2,0,7);c.fillStyle=z.c;c.fill();return}
 const a=p[j-3],b=p[j-2];c.lineWidth=pw(z,p[j+2]);c.beginPath();if(i==1)c.moveTo(a,b);else c.moveTo((p[j-6]+a)/2,(p[j-5]+b)/2);c.quadraticCurveTo(a,b,(a+p[j])/2,(b+p[j+1])/2);c.stroke()}
function shape(c,z){const p=z.p,n=p.length/3,e=p.length;c.strokeStyle=z.c;c.lineCap=c.lineJoin='round';
 if(z.t=='pen'){for(let i=0;i<n;i++)seg(c,z,i);if(n>1){c.beginPath();c.moveTo((p[e-6]+p[e-3])/2,(p[e-5]+p[e-2])/2);c.lineTo(p[e-3],p[e-2]);c.stroke()}return}
 if(z.t=='hl'){c.globalAlpha=.32;c.lineWidth=z.w*6;c.beginPath();c.moveTo(p[0],p[1]);for(let i=1;i<n;i++)c.lineTo(p[i*3],p[i*3+1]);if(n==1)c.lineTo(p[0]+.1,p[1]);c.stroke();c.globalAlpha=1;return}
 const a=p[0],b=p[1],x=p[e-3],y=p[e-2];c.lineWidth=z.w;c.beginPath();
 if(z.t=='dash'){c.setLineDash([12,10]);c.lineCap='butt';c.moveTo(a,b);c.lineTo(x,y);c.stroke();c.setLineDash([]);return}
 if(z.t=='rect')c.rect(Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b));else if(z.t=='ell')c.ellipse((a+x)/2,(b+y)/2,Math.abs(x-a)/2,Math.abs(y-b)/2,0,0,7);
 else{c.moveTo(a,b);c.lineTo(x,y);if(z.t=='arrow'){const t=Math.atan2(y-b,x-a),l=12+z.w*2.2;c.moveTo(x-l*Math.cos(t-.45),y-l*Math.sin(t-.45));c.lineTo(x,y);c.lineTo(x-l*Math.cos(t+.45),y-l*Math.sin(t+.45))}}c.stroke()}
function paint(){clr(bx);for(const z of get(key()))shape(bx,map(z))}
function push(){const h=H_(key());h.u.push(get(key()).slice());if(h.u.length>80)h.u.shift();h.r=[]}
function undo(a,b){finish();const k=key(),h=H_(k);if(!h[a].length)return;h[b].push(get(k).slice());ink[k]=h[a].pop();paint();save();btn()}
function btn(){const h=H_(key());$('un').disabled=!h.u.length;$('rd').disabled=!h.r.length;document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==tool));document.querySelectorAll('[data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c==col));document.querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('on',+b.dataset.w==wd));wr.classList.toggle('dr',tool!='mv')}
const loc=e=>{const r=wr.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function add(e){const[x,y]=loc(e),t=s.T,l=s.m.p.length,q=e.pointerType=='pen'&&e.pressure?e.pressure:.5;if(l&&Math.hypot(x-s.m.p[l-3],y-s.m.p[l-2])<1.2)return false;s.m.p.push(x,y,q);s.p.push(Math.round((x-t.x)/t.sx*10)/10,Math.round((y-t.y)/t.sy*10)/10,Math.round(q*100)/100);return true}
function hit(z,x,y){const p=z.p,R=14+z.w/2,d=(a,b,c,e)=>{const l=(c-a)**2+(e-b)**2,t=l?Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(e-b))/l)):0;return Math.hypot(x-a-t*(c-a),y-b-t*(e-b))<R};
 if(z.t=='pen'||z.t=='hl'){if(p.length==3)return d(p[0],p[1],p[0],p[1]);for(let j=3;j<p.length;j+=3)if(d(p[j-3],p[j-2],p[j],p[j+1]))return true;return false}
 const a=p[0],b=p[1],c=p[p.length-3],e=p[p.length-2];if(z.t=='rect')return d(a,b,c,b)||d(a,e,c,e)||d(a,b,a,e)||d(c,b,c,e);
 if(z.t=='ell'){for(let i=0;i<32;i++){const g=i*Math.PI/16,f=o=>[(a+c)/2+(c-a)/2*Math.cos(o),(b+e)/2+(e-b)/2*Math.sin(o)];if(d(...f(g),...f(g+Math.PI/16)))return true}return false}return d(a,b,c,e)}
function erase(e){const[x,y]=loc(e),k=key(),a=get(k),n=a.filter(z=>!hit(map(z),x,y));if(n.length!=a.length){if(!snap){push();snap=true}ink[k]=n;paint()}}
function laser(){const n=performance.now();las=las.filter(q=>n-q.t<700);clr(lx);lx.lineCap='round';lx.strokeStyle=lx.fillStyle='#FF4D4D';lx.lineWidth=8;for(let i=1;i<las.length;i++){const a=las[i-1],b=las[i];if(b.n)continue;lx.globalAlpha=1-(n-b.t)/700;lx.beginPath();lx.moveTo(a.x,a.y);lx.lineTo(b.x,b.y);lx.stroke()}lx.globalAlpha=1;if(las.length&&pid!==null){const q=las[las.length-1];lx.beginPath();lx.arc(q.x,q.y,7,0,7);lx.fill()}raf=las.length?requestAnimationFrame(laser):0}
function finish(){if(s){const z={t:s.t,c:s.c,w:s.w,p:s.p};if(s.r)z.r=s.r;s=null;if(z.p.length>3||/pen|hl/.test(z.t)){push();get(key()).push(z);shape(bx,map(z));save()}clr(lx);btn()}else if(snap){save();btn()}snap=false;pid=null}
const ctl=e=>e.target.closest('button,input');
wr.addEventListener('pointerdown',e=>{if(ctl(e))return;
 if(e.pointerType=='pen'&&!pen){pen=true;s=null;pid=null;clr(lx);if(tool=='mv'){tool='pen';btn()}}
 if(tool=='mv')return;e.stopPropagation();if(e.pointerType=='touch'&&pen)return;if(pid!==null||e.button>0||two)return;e.preventDefault();if(document.activeElement)document.activeElement.blur();
 pid=e.pointerId;try{wr.setPointerCapture(pid)}catch(_){}
 if(tool=='er')return erase(e);if(tool=='las'){const[x,y]=loc(e);las.push({x,y,t:performance.now(),n:1});if(!raf)laser();return}
 s={t:tool,c:col,w:wd,p:[],r:reg(e)};s.T=T(s.r);s.m={t:tool,c:col,w:wd,p:[]};add(e);if(tool=='pen')seg(lx,s.m,0)},true);
wr.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;e.stopPropagation();let v=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!v.length)v=[e];
 if(tool=='las'){for(const q of v){const[x,y]=loc(q);las.push({x,y,t:performance.now()})}if(!raf)laser();return}
 if(tool=='er')return v.forEach(erase);if(!s)return;for(const q of v)if(add(q)&&s.t=='pen')seg(lx,s.m,s.m.p.length/3-1);if(s.t!='pen'){clr(lx);shape(lx,s.m)}},true);
for(const n of['pointerup','pointercancel'])wr.addEventListener(n,e=>{if(e.pointerId===pid)finish()},true);
// fingers write; two fingers scroll the question page. Once a stylus is used, fingers only scroll.
wr.addEventListener('touchstart',e=>{if(tool=='mv'||ctl(e))return;const st=[...e.touches].some(t=>t.touchType=='stylus');if(pen&&!st)return;e.preventDefault();if(!pen&&e.touches.length==2&&!$('prac').hidden){s=null;pid=null;clr(lx);two=e.touches[0].clientY}},{passive:false});
wr.addEventListener('touchmove',e=>{if(two!==null){e.preventDefault();$('prac').scrollTop+=two-e.touches[0].clientY;two=e.touches[0].clientY}else if(pid!==null)e.preventDefault()},{passive:false});
for(const n of['touchend','touchcancel'])wr.addEventListener(n,e=>{if(!e.touches.length)two=null});
$('prac').addEventListener('scroll',()=>{if(s)finish();paint()});
$('tb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.t||d.c||d.w){finish();if(d.t)tool=d.t;if(d.c){col=d.c;if(/mv|er|las/.test(tool))tool='pen'}if(d.w){wd=+d.w;if(/mv|er|las/.test(tool))tool='pen'}btn()}b.blur()});
$('un').onclick=()=>undo('u','r');$('rd').onclick=()=>undo('r','u');
$('cl').onclick=()=>{finish();if(get(key()).length){push();ink[key()]=[];paint();save();btn();msg('Sab mit gaya. Undo se wapas aa jayega.')}};
const full=()=>document.fullscreenElement||document.webkitFullscreenElement;
$('fs').onclick=()=>{const d=document,r=d.documentElement;$('fs').blur();if(full())(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const f=r.requestFullscreen||r.webkitRequestFullscreen;f?f.call(r):msg('Is browser mein full screen nahi hai.')}};
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{{const f=full();$('fs').title=f?'Full screen se bahar':'Full screen';$('fs').setAttribute('aria-label',$('fs').title);$('fs').classList.toggle('on',!!f)}});
$('hd').onclick=()=>{finish();const h=$('tb').hidden=!$('tb').hidden;if(h)tool='mv';$('hd').title=h?'Tools dikhao':'Tools chhupao';$('hd').setAttribute('aria-label',$('hd').title);$('hd').classList.toggle('on',!h);$('hd').blur();btn()};
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'&&e.target.type!='range')return;const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey){if(k=='z'){e.preventDefault();e.shiftKey?undo('r','u'):undo('u','r')}return}
 const t={p:'pen',h:'hl',e:'er',l:'las',m:'mv'}[k];if(t){finish();tool=t;btn()}else if(k=='f')$('fs').click()});
new ResizeObserver(()=>{finish();size()}).observe(wr);new ResizeObserver(()=>{if(!s)paint()}).observe($('cv'));
if(document.fonts)document.fonts.ready.then(paint);$('hd').classList.add('on');btn();
return{before:finish,show(){clr(lx);paint();btn()},busy:()=>s!==null||(pid!==null&&tool!='mv'),n:()=>get(key()).length}})();
