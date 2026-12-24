// Safe maths-expression parser (no eval). parse('x^3-3x, x<=1 ; 4-x, x>1') -> {f(x,{a,k}), cuts(params), usesA, usesK}
const Expr=(()=>{
const FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,sec:v=>1/Math.cos(v),cosec:v=>1/Math.sin(v),cot:v=>1/Math.tan(v),asin:Math.asin,acos:Math.acos,atan:Math.atan,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp,sgn:Math.sign,floor:Math.floor,max:Math.max,min:Math.min};
const names=Object.keys(FN).sort((a,b)=>b.length-a.length);
function lex(s){const o=[];let i=0;while(i<s.length){const r=s.slice(i);let m;if(m=r.match(/^\s+/)){i+=m[0].length;continue}
 if(m=r.match(/^(\d+\.?\d*|\.\d+)/)){o.push({n:+m[0]});i+=m[0].length;continue}
 const f=names.find(n=>r.startsWith(n));if(f){o.push({f});i+=f.length;continue}
 if(r.startsWith('pi')){o.push({n:Math.PI});i+=2;continue}
 if(r[0]==='e'){o.push({n:Math.E});i++;continue}
 if('xtak'.includes(r[0])){o.push({v:r[0]==='t'?'x':r[0]});i++;continue}
 if('+-*/^(),[]|'.includes(r[0])){o.push({o:r[0]});i++;continue}
 throw Error('I do not know "'+r[0]+'"')}return o}
const powr=(b,e)=>{if(b<0&&!Number.isInteger(e))for(let q=3;q<16;q+=2){const p=e*q;if(Math.abs(p-Math.round(p))<1e-9)return (Math.round(p)%2?-1:1)*Math.pow(-b,e)}return Math.pow(b,e)};
function tree(T){let i=0;const pk=c=>T[i]&&T[i].o===c,eat=c=>{if(!pk(c))throw Error('Check the brackets');i++};
 const atomStart=()=>T[i]&&(T[i].n!==undefined||T[i].v||T[i].f||T[i].o==='('||T[i].o==='[');
 function sum(){let a=term();while(pk('+')||pk('-')){const m=T[i++].o==='-',l=a,r=term();a=m?(x,p)=>l(x,p)-r(x,p):(x,p)=>l(x,p)+r(x,p)}return a}
 function term(){let a=un();for(;;){if(pk('*')||pk('/')){const d=T[i++].o==='/',l=a,r=un();a=d?(x,p)=>l(x,p)/r(x,p):(x,p)=>l(x,p)*r(x,p)}else if(atomStart()){const l=a,r=pow();a=(x,p)=>l(x,p)*r(x,p)}else return a}}
 function un(){if(pk('-')){i++;const a=un();return(x,p)=>-a(x,p)}if(pk('+')){i++;return un()}return pow()}
 function pow(){const b=atom();if(pk('^')){i++;const e=un();return(x,p)=>powr(b(x,p),e(x,p))}return b}
 function atom(){const t=T[i];if(!t)throw Error('The equation is not complete');
  if(t.n!==undefined){i++;return()=>t.n}if(t.v){i++;return t.v==='x'?x=>x:(x,p)=>p[t.v]}
  if(t.o==='('){i++;const a=sum();eat(')');return a}if(t.o==='['){i++;const a=sum();eat(']');return(x,p)=>Math.floor(a(x,p))}
  if(t.f){i++;const F=FN[t.f];let e=null;if(pk('^')){i++;e=un1()}
   let g;if(pk('(')){i++;const A=[sum()];while(pk(',')){i++;A.push(sum())}eat(')');g=(x,p)=>F(...A.map(q=>q(x,p)))}
   else{let a=pow();while(T[i]&&!T[i].f&&atomStart()){const l=a,r=pow();a=(x,p)=>l(x,p)*r(x,p)}const A=a;g=(x,p)=>F(A(x,p))}
   return e?(x,p)=>powr(g(x,p),e(x,p)):g}
  throw Error('Check near "'+(t.o||'')+'"')}
 function un1(){return pk('-')?un():atom()}
 const r=sum();if(i<T.length)throw Error('Check near "'+(T[i].o||'end')+'"');return r}
function comp(s){const T=lex(s);if(!T.length)throw Error('Type an equation');const B=[];T.forEach((t,i)=>{if(t.o==='|')B.push(i)});if(!B.length)return tree(T);if(B.length%2)throw Error('One | is missing');if(B.length>14)throw Error('Too many | signs');
 let err;const ch={};function go(j,dep){if(j===B.length){if(dep)return null;const O=[];T.forEach((t,i)=>{if(t.o==='|')ch[i]?O.push({f:'abs'},{o:'('}):O.push({o:')'});else O.push(t)});try{return tree(O)}catch(e){err=e;return null}}
  const p=T[B[j]-1],opnd=p&&(p.n!==undefined||p.v||p.o===')'||p.o===']'||(p.o==='|'&&!ch[B[j]-1]));
  if(opnd&&dep){ch[B[j]]=0;const r=go(j+1,dep-1);if(r)return r}ch[B[j]]=1;return go(j+1,dep+1)}
 const r=go(0,0);if(!r)throw err||Error('Check the | signs');return r}
function top(s,c){const o=[];let d=0,u='';for(const h of s){if('(['.includes(h))d++;if(')]'.includes(h))d--;if(h===c&&!d){o.push(u);u=''}else u+=h}o.push(u);return o}
function parse(src){let s=src.replace(/\s+/g,' ').replace(/−|–/g,'-').replace(/×|·/g,'*').replace(/÷/g,'/').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3').replace(/^\s*(y|f\(x\))\s*=/,'').trim();
 const cuts=[];const P=top(s,';').filter(q=>q.trim()).map(q=>{const [e,c,...z]=top(q,',');if(z.length)throw Error('Check the commas');const f=comp(e);if(!c||/else/.test(c))return{f,ok:()=>true};
  const m=c.split(/(<=|>=|<|>|=)/).map(t=>t.trim());const xi=m.findIndex((t,j)=>j%2===0&&/^[xt]$/.test(t));if(xi<0||m.length<3)throw Error('Write the interval like x<=1 or 0<x<4');
  const C=[];for(let j=1;j<m.length;j+=2){let l=m[j-1],o=m[j],r=m[j+1];if(/^[xt]$/.test(r)){[l,r]=[r,l];o=o.replace(/[<>]/,h=>h==='<'?'>':'<')}if(!/^[xt]$/.test(l))throw Error('Write the interval like x<=1 or 0<x<4');const g=comp(r);cuts.push(g);C.push([o,g])}
  return{f,ok:(x,p)=>C.every(([o,g])=>{const v=g(0,p);return o==='<'?x<v:o==='<='?x<=v:o==='>'?x>v:o==='>='?x>=v:x===v})}});
 if(!P.length)throw Error('Type an equation');const L=/(^|[^a-z])a(?![a-z])|xa(?![a-z])/;const bare=s.replace(new RegExp(names.join('|')+'|pi|else','g'),'#');
 return{f:(x,p)=>{for(const q of P)if(q.ok(x,p)){const v=q.f(x,p);return Number.isFinite(v)?v:NaN}return NaN},cuts:p=>[...new Set(cuts.map(g=>g(0,p)))].filter(Number.isFinite),usesA:bare.includes('a'),usesK:bare.includes('k')}}
// Sample on [x0,x1]; tol = height of about 6 px. Gives pieces, extrema, end dots.
function study(E,p,x0,x1,tol,n=930){const f=x=>E.f(x,p),W=x1-x0,cut=E.cuts(p).filter(c=>c>x0&&c<x1),X=[];for(let i=0;i<=n;i++)X.push(x0+W*(i+.013)/(n+.03));
 for(const c of cut){const e=1e-9*(1+Math.abs(c));X.push(c-e,c,c+e)}X.sort((a,b)=>a-b);const Y=X.map(f),pc=[];let q=null;
 const edge=(a,b)=>{const A=Number.isFinite(f(a));for(let i=0;i<50;i++){const m=(a+b)/2;Number.isFinite(f(m))===A?a=m:b=m}return A?a:b};
 const brk=(a,b)=>{let u=f(a),v=f(b);const d0=Math.abs(v-u);for(let i=0;i<60;i++){const m=(a+b)/2,w=f(m);if(m===a||m===b)break;if(!Number.isFinite(w))return[edge(a,m),edge(m,b)];if(Math.abs(w-u)>=Math.abs(v-w)){b=m;v=w}else{a=m;u=w}if(Math.abs(v-u)<.25*d0)return null}return[a,b]};
 for(let i=0;i<X.length;i++){const ok=Number.isFinite(Y[i]);if(i&&ok!==Number.isFinite(Y[i-1])){const c=edge(X[i-1],X[i]);if(ok){q=[[c,f(c)]];pc.push(q)}else{q.push([c,f(c)]);q=null}}
  else if(ok&&i&&Math.abs(Y[i]-Y[i-1])>tol){const b=brk(X[i-1],X[i]);if(b){q.push([b[0],f(b[0])]);q=[[b[1],f(b[1])]];pc.push(q)}}
  if(ok){if(!q)pc.push(q=[]);q.push([X[i],Y[i]])}}
 const ext=[],put=(x,y,t)=>{if(x>x0&&x<x1&&!ext.some(z=>Math.abs(z.x-x)<W*.002))ext.push({x,y,t})};
 for(const c of cut){const v=f(c);if(!Number.isFinite(v))continue;const s=[1e-3,1e-4,1e-5].flatMap(h=>[f(c-h),f(c+h)]);if(s.some(z=>!Number.isFinite(z)))continue;if(s.every(z=>z>v+1e-13))put(c,v,'min');else if(s.every(z=>z<v-1e-13))put(c,v,'max')}
 for(const g of pc){let ls=0,li=0,fl=0;for(let i=1;i<g.length;i++){const d=g[i][1]-g[i-1][1];if(g[i][0]-g[i-1][0]<1e-7*W)continue;const s=Math.abs(d)<1e-11*(1+Math.abs(g[i][1]))?0:Math.sign(d);if(!s){fl++;continue}
   if(ls&&s!==ls&&fl<3){let a=g[Math.max(0,li-1)][0],b=g[i][0];const t=ls>0?1:-1;const R=(Math.sqrt(5)-1)/2;for(let j=0;j<70;j++){const c=b-R*(b-a),d=a+R*(b-a);t*f(c)>t*f(d)?b=d:a=c}let x=(a+b)/2;const r=nice(x,1e-5);if(r!==null&&t*f(r)>=t*f(x)-1e-9*(1+Math.abs(f(x))))x=r;put(x,f(x),t>0?'max':'min')}
   ls=s;li=i;fl=0}}
 const dots=[],nr=(a,b)=>Math.abs(a-b)<1e-5*(1+Math.abs(a));for(const c of E.cuts(p)){const e=1e-9*(1+Math.abs(c)),v=f(c),S=[f(c-e),f(c+e)];for(const s of S)if(Number.isFinite(s)&&!(Number.isFinite(v)&&nr(v,s)))dots.push({x:c,y:s,o:1});if(Number.isFinite(v)&&S.some(s=>!Number.isFinite(s)||!nr(v,s)))dots.push({x:c,y:v})}
 return{pc,ext:ext.sort((a,b)=>a.x-b.x),dots}}
function nice(v,t=1e-6){for(let q=1;q<16;q++){const p=v*q;if(Math.abs(p-Math.round(p))<t*q)return Math.round(p)/q}return null}
function fmt(v,pi){if(Math.abs(v)<5e-7)return'0';const fr=(z,s)=>{for(let q=1;q<16;q++){const p=Math.round(z*q);if(p&&Math.abs(z*q-p)<2e-6*q){const n=Math.abs(p),h=s?(n===1?s:n+s):''+n;return(p<0?'−':'')+h+(q>1?'/'+q:'')}}return null};
 return(pi&&fr(v/Math.PI,'π'))||fr(v,'')||(v<0?'−':'')+Math.abs(v).toFixed(2)}
function cross(S,k){const o=[];const add=(x,y)=>{if(!o.some(z=>Math.abs(z.x-x)<1e-3*S.w))o.push({x,y})};for(const e of S.ext)if(Math.abs(e.y-k)<1e-7*(1+Math.abs(k)))add(e.x,k);
 for(const g of S.pc)for(let i=1;i<g.length;i++){const a=g[i-1],b=g[i],u=a[1]-k,v=b[1]-k;if(u*v<0){let l=a[0],h=b[0];for(let j=0;j<50;j++){const m=(l+h)/2;(S.f(m)-k)*u>0?l=m:h=m}add((l+h)/2,k)}else if(!v&&Math.abs(b[1]-a[1])>0)add(b[0],k)}return o}
return{parse,study,fmt,nice,cross}})();
if(typeof module!=='undefined')module.exports=Expr;
