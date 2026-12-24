const Wd=350,col={b:'#4CC9FF',o:'#FFA94D',p:'#FF8FA3',g:'#3DDC97',y:'#FFE45C',w:'#F3FFF8',s:'#A9CFBF'};
module.exports=(b,f)=>{const [x0,x1,y0,y1]=b,k=Wd/(x1-x0),H=Math.round(k*(y1-y0)),X=x=>+((x-x0)*k).toFixed(1),Y=y=>+((y1-y)*k).toFixed(1),c=z=>col[z]||z;let s='',top='';
const lab=t=>t.replace(/_(\w)/g,'<tspan dy="6" font-size="15">$1</tspan><tspan dy="-6">\u200b</tspan>');
const g={
C(x,y,r,q='b',fill,dash){s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${+(r*k).toFixed(1)}" fill="${fill?c(fill):'none'}" fill-opacity=".2" stroke="${c(q)}" stroke-width="3" ${dash?'stroke-dasharray="7 6"':''}/>`;return g},
L(a,b2,d,e,q='o',dash,w=3){s+=`<line x1="${X(a)}" y1="${Y(b2)}" x2="${X(d)}" y2="${Y(e)}" stroke="${c(q)}" stroke-width="${w}" stroke-linecap="round" ${dash?'stroke-dasharray="7 7"':''}/>`;return g},
G(p,fill='g',st){s+=`<polygon points="${p.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="${c(fill)}" fill-opacity=".25" ${st?`stroke="${c(st)}" stroke-width="3" stroke-linejoin="round"`:''}/>`;return g},
A(x,y,r,a,b2,q='y',w=3){const p=[];for(let i=0;i<=40;i++){const t=(a+(b2-a)*i/40)*Math.PI/180;p.push(X(x+r*Math.cos(t))+','+Y(y+r*Math.sin(t)))}s+=`<polyline points="${p.join(' ')}" fill="none" stroke="${c(q)}" stroke-width="${w}"/>`;return g},
S(x,y,r,a,b2,fill='g',ctr=true){const p=ctr?[[x,y]]:[];for(let i=0;i<=60;i++){const t=(a+(b2-a)*i/60)*Math.PI/180;p.push([x+r*Math.cos(t),y+r*Math.sin(t)])}return g.G(p,fill)},
R(x,y,r1,r2){const e=r=>`M${X(x-r)} ${Y(y)}a${r*k} ${r*k} 0 1 0 ${2*r*k} 0a${r*k} ${r*k} 0 1 0 ${-2*r*k} 0`;s+=`<path fill-rule="evenodd" fill="${col.b}" fill-opacity=".22" d="${e(r1)}${e(r2)}"/>`;return g},
E(x,y,a,b2,deg,q='o'){s+=`<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${a*k}" ry="${b2*k}" transform="rotate(${-deg} ${X(x)} ${Y(y)})" fill="none" stroke="${c(q)}" stroke-width="3"/>`;return g},
// right angle mark at p, along unit dirs u,v
Q(x,y,u,v,z=11){const n=w=>{const h=Math.hypot(...w);return[w[0]/h*z,-w[1]/h*z]},a=n(u),d=n(v),px=X(x),py=Y(y);s+=`<path d="M${px+a[0]} ${py+a[1]}l${d[0]} ${d[1]}L${px+d[0]} ${py+d[1]}" fill="none" stroke="${col.y}" stroke-width="2"/>`;return g},
P(x,y,t,dx=9,dy=-9,q='y',an='start'){top+=`<circle cx="${X(x)}" cy="${Y(y)}" r="5.5" fill="${c(q)}"/>`;return t?g.T(x,y,t,dx,dy,q,an):g},
T(x,y,t,dx=0,dy=0,q='w',an='start'){top+=`<text x="${X(x)+dx}" y="${Y(y)+dy}" fill="${c(q)}" text-anchor="${an}" font-size="20" font-weight="600" font-family="Poppins,sans-serif" stroke="#0E2A22" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${lab(t)}</text>`;return g}};
f(g);const ax=(x,y,X2,Y2)=>`<line x1="${x}" y1="${y}" x2="${X2}" y2="${Y2}" stroke="${col.s}" stroke-width="1.8" marker-end="url(#ar)"/>`;
let a='';if(y0<0&&y1>0)a+=ax(0,Y(0),Wd-3,Y(0));if(x0<0&&x1>0)a+=ax(X(0),H,X(0),3);
return `<svg class="fg" width="${Wd}" height="${H}" viewBox="0 0 ${Wd} ${H}"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${col.s}"/></marker></defs>${a}${s}${top}</svg>`}
