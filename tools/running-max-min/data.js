const mx='\\displaystyle\\max_{0\\le t\\le x}',mn='\\displaystyle\\min_{0\\le t\\le x}';
const cs=(...r)=>'\\begin{cases}'+r.join('\\\\[6pt]')+'\\end{cases}';
module.exports=[
{id:'ex',name:'Example',type:'max',f:'t*t*t-6*t*t+9*t-3',a:0,b:3,y:[-3.6,2],
 ex:[{a:3,b:4,f:'4-x',t:'4 − x'}],
 q:`Let $g:[0,4]\\to\\mathbb R$ be defined as $$g(x)=${cs(mx+'\\{t^3-6t^2+9t-3\\},&0\\le x\\le 3','4-x,&3<x\\le 4')}$$ Find the number of points in $(0,4)$ where $g(x)$ is NOT differentiable.`,
 ans:1,stops:[
 {x:1,L:0,R:0,k:'smooth',c:"$f'(1)=0$, isliye bar bina jhatke ke ruka. Dono taraf slope $0$."},
 {x:3,L:0,R:-1,k:'corner',c:"Value judi hui hai $(1=4-3)$, par slope $0$ se seedha $-1$ ho gaya."}],
 end:"Sirf $x=3$ par kona hai. Answer: $\\mathbf{1}$"},
{id:'q1',type:'max',f:'t*t*t-9*t*t+24*t-12',a:0,b:4,y:[-13.5,10.5],
 ex:[{a:4,b:6,f:'16-2*x',t:'16 − 2x'}],
 q:`Let $g:[0,6]\\to\\mathbb R$ be defined as $$g(x)=${cs(mx+'\\{t^3-9t^2+24t-12\\},&0\\le x\\le 4','16-2x,&4<x\\le 6')}$$ The number of points in $(0,6)$ where $g(x)$ is NOT differentiable is`,
 ans:1,stops:[
 {x:2,L:0,R:0,k:'smooth',c:"$f'(2)=0$: chadhna dheere-dheere ruka, isliye smooth."},
 {x:4,L:0,R:-2,k:'corner',c:"$g(4)=8=16-2(4)$, continuous. Par slope $0\\to-2$."}],
 end:"Sirf $x=4$ par. Answer: $\\mathbf{1}$",
 sol:["$f'(t)=3(t-2)(t-4)$, isliye $f$ $[0,2]$ par badhta hai aur $[2,4]$ par ghatta hai. $f(2)=8$.","$g(x)=f(x)$ on $[0,2]$, $\\;g(x)=8$ on $[2,4]$, $\\;g(x)=16-2x$ on $(4,6]$.","$x=2$: LHD $=f'(2)=0$, RHD $=0$. Differentiable.","$x=4$: continuous $(8=8)$, par LHD $=0$, RHD $=-2$. Not differentiable."]},
{id:'q2',type:'min',f:'t*t*t-3*t*t+4',a:0,b:3,y:[-0.7,4.6],
 ex:[{a:3,b:5,f:'(x-3)*(x-3)',t:'(x − 3)²'}],
 q:`Let $g:[0,5]\\to\\mathbb R$ be defined as $$g(x)=${cs(mn+'\\{t^3-3t^2+4\\},&0\\le x\\le 3','(x-3)^2,&3<x\\le 5')}$$ The number of points in $(0,5)$ where $g(x)$ is NOT differentiable is`,
 ans:0,stops:[
 {x:2,L:0,R:0,k:'smooth',c:"$f'(2)=0$: girna dheere-dheere ruka, isliye smooth."},
 {x:3,L:0,R:0,k:'smooth',c:"$(x-3)^2$ bhi $x=3$ par slope $0$ se shuru hota hai. Formula badla, kona nahi bana."}],
 end:"Kahin kona nahi. Answer: $\\mathbf{0}$",
 sol:["$f'(t)=3t(t-2)$, isliye $f$ $[0,2]$ par ghatta hai aur phir badhta hai. $f(2)=0$.","$g(x)=f(x)$ on $[0,2]$, $\\;g(x)=0$ on $[2,3]$, $\\;g(x)=(x-3)^2$ on $(3,5]$.","$x=2$: LHD $=0$, RHD $=0$.","$x=3$: value $0=0$; LHD $=0$, RHD $=2(3-3)=0$. Formula badalne ka matlab hamesha kona nahi hota."]},
{id:'q3',type:'max',f:'t*t*t-6*t*t+9*t+1',a:0,b:4.5,y:[-0.6,11.8],ex:[],
 q:`Let $g(x)=${mx}\\{t^3-6t^2+9t+1\\}$ for $0\\le x\\le \\tfrac92$. If $x=\\alpha$ is the only point in $\\left(0,\\tfrac92\\right)$ where $g$ is NOT differentiable, then $\\alpha+g(\\alpha)$ is equal to`,
 ans:9,stops:[
 {x:1,L:0,R:0,k:'smooth',c:"Local max par record bana: $g=5$. Slope $0$ hi hai, smooth."},
 {x:4,L:0,R:9,k:'corner',c:"$f$ ne purana record $5$ tod diya. Slope $0$ se seedha $f'(4)=9$."}],
 end:"$\\alpha=4,\\;g(\\alpha)=5$. Answer: $\\mathbf{9}$",
 sol:["$f'(t)=3(t-1)(t-3)$. $f(1)=5$ (local max), $f(3)=1$ (local min).","$f$ dobara $5$ kab chhoota hai: $t^3-6t^2+9t-4=(t-1)^2(t-4)=0\\Rightarrow t=4$.","$g=f$ on $[0,1]$, $\\;g=5$ on $[1,4]$, $\\;g=f$ on $\\left[4,\\tfrac92\\right]$.","$x=4$: LHD $=0$, RHD $=f'(4)=9$. So $\\alpha=4$ and $\\alpha+g(\\alpha)=4+5=9$."]},
{id:'q4',type:'max',f:'Math.abs(t*t-4*t+3)',a:0,b:5,y:[-0.7,8.5],ex:[],
 q:`Let $g(x)=${mx}\\,|t^2-4t+3|$ for $0\\le x\\le 5$. The set of all points in $(0,5)$ where $g(x)$ is NOT differentiable is`,
 opts:['$\\{1,3\\}$','$\\{4\\}$','$\\{1,3,4\\}$','$\\{2,4\\}$'],ans:1,stops:[
 {x:1,L:0,R:0,k:'smooth',c:"Kona $f$ ka hai, $g$ ka nahi. $g$ yahan $3$ par constant hai."},
 {x:3,L:0,R:0,k:'smooth',c:"Yahan bhi $f$ ka kona bar ke neeche hai. $g=3$ hi hai."},
 {x:4,L:0,R:4,k:'corner',c:"Ab $f$ ne record $3$ toda. Slope $0$ se $4$."}],
 end:"Sirf $x=4$. Answer: $\\{4\\}$",
 sol:["Shuruaat mein hi $f(0)=3$ record hai. $[0,4]$ par $|t^2-4t+3|\\le 3$.","$t^2-4t+3=3\\Rightarrow t=0,4$. So $g(x)=3$ on $[0,4]$ and $g(x)=x^2-4x+3$ on $[4,5]$.","$x=1,3$ par $f$ ke kone hain, par wahan $g$ constant hai, isliye differentiable.","$x=4$: LHD $=0$, RHD $=2(4)-4=4$. Not differentiable."]},
{id:'q5',type:'max',f:'Math.sin(t)',a:0,b:'2*Math.PI',y:[-1.25,1.45],ex:[],area:1,trig:1,
 q:`Let $g(x)=${mx}\\,\\sin t$ for $0\\le x\\le 2\\pi$. Then $\\displaystyle\\int_0^{2\\pi} g(x)\\,dx$ is equal to`,
 opts:['$0$','$2\\pi$','$1+\\dfrac{\\pi}{2}$','$1+\\dfrac{3\\pi}{2}$'],ans:3,stops:[
 {x:'Math.PI/2',L:0,R:0,k:'smooth',c:"Record $1$ ban gaya. $\\sin t$ isse upar kabhi nahi jaata, to bar hamesha yahin."}],
 end:"Area $=1+1\\cdot\\frac{3\\pi}{2}$. Answer: $\\mathbf{1+\\frac{3\\pi}{2}}$",
 sol:["$g(x)=\\sin x$ on $\\left[0,\\tfrac{\\pi}{2}\\right]$ and $g(x)=1$ on $\\left[\\tfrac{\\pi}{2},2\\pi\\right]$.","$\\displaystyle\\int_0^{\\pi/2}\\sin x\\,dx=1$ and $\\displaystyle\\int_{\\pi/2}^{2\\pi}1\\,dx=\\frac{3\\pi}{2}$.","Total $=1+\\dfrac{3\\pi}{2}$."]},
{id:'q6',type:'max',f:'4*t-t*t',a:0,b:3,y:[-0.7,8.6],
 ex:[{a:3,b:5,f:'x*x-6*x+13',t:'x² + ax + b'}],
 q:`Let $$g(x)=${cs(mx+'\\{4t-t^2\\},&0\\le x\\le 3','x^2+ax+b,&3<x\\le 5')}$$ If $g$ is differentiable on $(0,5)$, then $a+b$ is equal to`,
 opts:['$7$','$10$','$13$','$19$'],ans:0,stops:[
 {x:2,L:0,R:0,k:'smooth',c:"$f(2)=4$ record, $f'(2)=0$. Smooth."},
 {x:3,L:0,R:0,k:'smooth',c:"Jodna $g$ se hai, $f$ se nahi: value $4$, slope $0$."}],
 end:"$a=-6,\\;b=13$. Answer: $\\mathbf{7}$",
 sol:["$f(t)=4t-t^2$ ka maximum $t=2$ par $4$ hai. So $g(x)=4$ on $[2,3]$.","Slope at $x=3$: $2(3)+a=0\\Rightarrow a=-6$.","Value at $x=3$: $9-18+b=4\\Rightarrow b=13$.","$a+b=7$. Aam galti: $g(3)$ ki jagah $f(3)=3,\\;f'(3)=-2$ lagana, jisse $10$ aata hai."]},
{id:'q7',type:'min',f:'t*t-2*t+3',a:0,b:2,y:[-0.5,7],
 ex:[{a:2,b:3,f:'x*x-2*x+3',t:'x² − 2x + 3'},{a:3,b:5,f:'9-x',t:'9 − x'}],
 q:`Let $g:[0,5]\\to\\mathbb R$ be defined as $$g(x)=${cs(mn+'\\{t^2-2t+3\\},&0\\le x\\le 2','x^2-2x+3,&2<x\\le 3','9-x,&3<x\\le 5')}$$ If $g$ is discontinuous at exactly $m$ points and NOT differentiable at exactly $n$ points in $(0,5)$, then $m+n$ is equal to`,
 ans:3,stops:[
 {x:1,L:0,R:0,k:'smooth',c:"Sabse neeche $f(1)=2$, slope $0$. Smooth."},
 {x:2,k:'jump',c:"$g(2)=2$ par right limit $f(2)=3$. Graph toot gaya: discontinuous, isliye non-differentiable bhi."},
 {x:3,L:4,R:-1,k:'corner',c:"Value $6=6$ judi hai, par slope $4$ se $-1$."}],
 end:"$m=1,\\;n=2$. Answer: $\\mathbf{3}$",
 sol:["$f(t)=(t-1)^2+2$ ka minimum $t=1$ par $2$ hai. So $g=f$ on $[0,1]$ and $g=2$ on $[1,2]$.","$x=2$: $g(2)=2$, par right limit $=4-4+3=3$. Discontinuous.","$x=3$: left limit $=6$, right limit $=6$, continuous. LHD $=4$, RHD $=-1$. Not differentiable.","$x=1$ smooth hai. So $m=1,\\;n=2,\\;m+n=3$."]},
{id:'q8',type:'max',f:'t+2*Math.sin(t)',a:0,b:'4*Math.PI',y:[-0.9,13.6],ex:[],trig:1,
 q:`Let $g(x)=${mx}\\{t+2\\sin t\\}$ for $0\\le x\\le 4\\pi$. The number of points in $(0,4\\pi)$ where $g(x)$ is NOT differentiable is`,
 ans:2,stops:[
 {x:'2*Math.PI/3',L:0,R:0,k:'smooth',c:"Pehla record: $f'(t)=1+2\\cos t=0$. Smooth."},
 {x:'AL',L:0,R:'1+2*Math.cos(AL)',k:'corner',c:"$f$ ne pehla record toda. Bar achanak chal pada: kona."},
 {x:'8*Math.PI/3',L:0,R:0,k:'smooth',c:"Doosra record, phir slope $0$. Smooth."},
 {x:'AL+2*Math.PI',L:0,R:'1+2*Math.cos(AL)',k:'corner',c:"Doosra record bhi toota: ek aur kona."}],
 end:"Har cycle mein ek kona, do cycle. Answer: $\\mathbf{2}$",
 sol:["$f'(t)=1+2\\cos t=0\\Rightarrow$ local max at $\\tfrac{2\\pi}{3},\\tfrac{8\\pi}{3}$; local min at $\\tfrac{4\\pi}{3},\\tfrac{10\\pi}{3}$.","Har local max par LHD $=0$ aur RHD $=0$ (plateau), isliye smooth.","$f(2\\pi)=2\\pi>f\\left(\\tfrac{2\\pi}{3}\\right)=\\tfrac{2\\pi}{3}+\\sqrt3$, isliye $\\tfrac{4\\pi}{3}$ aur $2\\pi$ ke beech pehla record tootta hai. Wahan $f'>0$, to kona.","$f(4\\pi)=4\\pi>f\\left(\\tfrac{8\\pi}{3}\\right)$, isliye doosre cycle mein bhi ek kona. Total $=2$. Exact point nikaalne ki zaroorat nahi."]}
];
