import numpy as np, matplotlib; matplotlib.use('svg')
import matplotlib.pyplot as plt
plt.rcParams.update({'mathtext.fontset':'cm','font.family':'serif','font.size':13.5})
B,R,G,K='#4CC9FF','#FF8080','#3DDC97','#F3FFF8'
plt.rcParams.update({'svg.fonttype':'path','text.color':'#F3FFF8','path.simplify_threshold':.06})
def ax(w,h,xl,yl,lab='',grid=False,sub=None):
    if sub is None: f,a=plt.subplots(figsize=(w,h))
    else: f=None;a=sub
    a.set_xlim(*xl);a.set_ylim(*yl)
    for s in a.spines.values(): s.set_visible(False)
    a.set_xticks([]);a.set_yticks([])
    a.annotate('',(xl[1],0),(xl[0],0),arrowprops=dict(arrowstyle='->',lw=1,color=K))
    a.annotate('',(0,yl[1]),(0,yl[0]),arrowprops=dict(arrowstyle='->',lw=1,color=K))
    a.text(xl[1],0,' $x$',va='center');a.text(0,yl[1],'$y$',ha='center',va='bottom')
    if lab:a.set_title(lab,fontsize=13,pad=14)
    return f,a
def tx(a,x,s=None,up=False,c=K,dx=0):
    r=a.get_ylim();d=(r[1]-r[0])*.03;a.plot([x,x],[-d/2,d/2],c=K,lw=1)
    a.text(x+dx,d if up else -d,s or f'${x}$',ha='center',va='bottom' if up else 'top',fontsize=13,color=c)
def ty(a,y,s=None,ha='right',c=K):
    r=a.get_xlim();d=(r[1]-r[0])*.015;a.plot([-d/2,d/2],[y,y],c=K,lw=1)
    a.text(-d if ha=='right' else d,y,s or f'${y}$',ha=ha,va='center',fontsize=13,color=c)
def dot(a,x,y,c=R,hollow=False): a.plot([x],[y],'o',ms=5.5,mec=c,mfc='#0E2A22' if hollow else c,zorder=5)
def pl(a,f,l,h,c=B,**k): X=np.linspace(l,h,900);a.plot(X,f(X),c=c,lw=1.9,**k)
def sv(f,n): f.savefig(f'figs/{n}.svg',bbox_inches='tight',pad_inches=.04,transparent=True);plt.close(f)
def dv(a,x,y): a.plot([x,x],[0,y],'--',c='#A9CFBF',lw=.9)
def dh(a,y,x0,x1,c=R): a.plot([x0,x1],[y,y],'--',c=c,lw=1.3)
from scipy.optimize import brentq
A=abs
def pts(a,L,f,lab=True,off=.05):
    r=a.get_ylim();d=(r[1]-r[0])*off
    for x,k in L:
        y=float(f(x));c=R if k=='max' else G;dot(a,x,y,c);a.text(x,y+(d if k=='max' else -d),k,color=c,fontsize=13,ha='center',va='bottom' if k=='max' else 'top')
# 1
g=lambda x:5*x**3-15*x
f,a=ax(4.8,2.8,(-2.7,2.9),(-15,15),"$y=5x^3-15x$");pl(a,g,-2.05,2.05);dh(a,10,-2.4,2.4,'#A9CFBF');dh(a,-10,-2.4,2.4,'#A9CFBF');dh(a,4,-2.4,2.4)
for l,u in((-2,-1),(-1,1),(1,2)):dot(a,brentq(lambda x:g(x)-4,l,u),4)
a.text(2.45,10,'$10$',va='center');a.text(2.45,-10,'$-10$',va='center');a.text(2.45,4,'$y=a$',va='center',color=R);tx(a,-1);tx(a,1,up=True);sv(f,'1')
# 2
g=lambda x:np.arcsinh((3*x**4+4*x**3-12*x**2+4)*.7)
f,a=ax(4.8,2.8,(-3.3,2.6),(-5.4,4),"$y=3x^4+4x^3-12x^2+4$ (not to scale)");pl(a,g,-2.85,1.85)
for x,s,h,v in((-2,'$(-2,-28)$',0,-.75),(0,'$(0,4)$',.12,.25),(1,'$(1,-1)$',.05,-.6)):dot(a,x,g(x),R if x==0 else G);a.text(x+h,g(x)+v,s,fontsize=13,ha='left' if x>-1 else 'center')
from numpy import roots
for r in np.roots([3,4,-12,0,4]):dot(a,r.real,0,B)
sv(f,'2')
# 3
fs,axs=plt.subplots(1,4,figsize=(7.6,2.1))
for a,(m,n),t in zip(axs,((3,4),(4,3),(3,5),(4,6)),'abcd'):
    ax(0,0,(1.6,6.3),(-1.4,1.4),sub=a);a.texts[-1].remove();a.texts[0].remove() if 0 else None
    q=lambda x:(x-3)**m*(x-5)**n
    X=np.linspace(3,5,900);M=A(q(X)).max();X=np.linspace(1.9,5.9,3000);Y=q(X)/M;Y[A(Y)>1.35]=np.nan;a.plot(X,Y,c=R if t=='c' else B,lw=1.8);tx(a,3,up=(m%2==0 and n%2==1) or (n%2==1),dx=-.25 if t in'c' else 0);tx(a,5,up=n%2==1,dx=-.2 if t in 'bc' else 0);c0=(5*m+3*n)/(m+n);dot(a,c0,q(c0)/M,R if n%2==0 else G)
    a.set_title(f'({t}) $n_1={m},\\ n_2={n}$',fontsize=13,y=-.2)
fs.tight_layout();sv(fs,'3')
# 4 |  |x+2|-2|x| |
h=lambda x:A(x+2)-2*A(x)
f,a=ax(5,2.6,(-5.5,6),(-4.6,6),"");pl(a,h,-5,5.8,c='#A9CFBF',ls='--');pl(a,lambda x:A(h(x)),-5,5.8,c=R)
pts(a,[(0,'max')],lambda x:A(h(x)));[dot(a,x,0,G) for x in(-2/3,2)]
tx(a,-2);a.text(-.55,-.75,'$-2/3$',fontsize=13,ha='left',va='top',bbox=dict(fc='#0E2A22',ec='none',pad=.3));tx(a,2,dx=-.2);dv(a,-2,4);a.text(-2.2,4.4,'no extremum',ha='right',fontsize=13,color='#A9CFBF') if 0 else None;a.text(4,-3.3,'$|x+2|-2|x|$',fontsize=13,color='#A9CFBF',ha='right');sv(f,'4')
# 5
g=lambda x:A((x-1)*(x*x-2*x-3))+x-3
f,a=ax(4.8,2.8,(-.5,4.6),(-4,5.2),"$y=f(x)$ on $(0,4)$");pl(a,g,0,3.6);x0=1+15**.5/3
pts(a,[(1,'min'),(x0,'max')],g);dot(a,3,0,G);a.text(3.25,-1,'min',color=G,fontsize=13,va='center');tx(a,1,up=True);tx(a,3,up=True,dx=.0) if 0 else a.text(3.12,-.28,'$3$',fontsize=13,va='center') if 0 else a.text(2.78,.9,'$x=3$',fontsize=13,ha='right') if 0 else a.text(3.25,-.35,'$x=3$',fontsize=13,va='center');dv(a,1,-2);tx(a,x0,'$1+\\frac{\\sqrt{15}}{3}$',dx=-.1);sv(f,'5')
# 6 k-2x
f,a=ax(4.6,2.8,(-4.1,2.2),(-1.2,6),"");pl(a,lambda x:2*x+3,-1,1.2)
for k,c,s in((1,'#A9CFBF','$k=1$: not min'),(-1,G,'$k=-1$: min'),(-2,G,'$k=-2$: min')):
    X=np.linspace(-2.6 if k<1 else -2.3,-1,9);a.plot(X,k-2*X,c=c,lw=1.7,ls='--' if k==-1 else '-');dot(a,-1,k+2,c);a.text(X[0]-.05,k-2*X[0]+.05,s,color=c,fontsize=13,ha='right',va='center') if 0 else a.text(-4.0,k-2*X[0]+.12,s.split(':')[0],color=c,fontsize=13,va='center')
a.plot([-1],[1],'o',ms=10,mec=B,mfc='none',mew=1.4,zorder=6);tx(a,-1,dx=-.15);a.text(-.85,.75,'open point $(-1,1)$',fontsize=13,color=B,va='center',bbox=dict(fc='#0E2A22',ec='none',pad=.5));sv(f,'6')
# 7
f,a=ax(4.6,2.9,(-1.2,5),(-6,7.5),"");pl(a,lambda x:x**3-x*x+10*x-7,.12,1);dot(a,1,3,B)
for c0,c,s in((5,G,'$\\log_2(b^2-4)=5$'),(3.4,G,'smaller: fine'),(7.2,'#A9CFBF','larger: not max')):
    X=np.linspace(1,2.6,9);a.plot(X,-2*X+c0,c=c,lw=1.7);a.plot([1],[c0-2],'o',ms=9 if c0==5 else 5.5,mec=c,mfc='none' if c0==5 else '#0E2A22',zorder=4);a.text(2.65,-5.2+c0+(.75 if c0==5 else .15 if c0>5 else -.2),s if c0!=5 else 'equal: fine' if c0==5 else s,color=c,fontsize=13,va='center')
tx(a,1,dx=.12);ty(a,3);a.plot([0,1],[3,3],':',c='#A9CFBF');sv(f,'7')
# 8
q=lambda x:x**3-6*x*x+9*x-3
f,a=ax(4.6,2.8,(-.5,4.7),(-3.6,2.2),"");pl(a,q,0,3,c='#A9CFBF',ls='--');pl(a,q,0,1,c=R);a.plot([1,3,4],[1,1,0],c=R,lw=2)
dot(a,1,1,G);dot(a,3,1,R);tx(a,1);dv(a,1,1);tx(a,3,dx=.15,up=False);dv(a,3,1);tx(a,4);ty(a,1);a.text(1,1.25,'smooth',color=G,ha='center',fontsize=13);a.text(3.05,1.25,'corner',color=R,fontsize=13);a.text(2.2,-2.2,'cubic',color='#A9CFBF',fontsize=13,ha='right');sv(f,'8')
# 9
s=lambda x:A(np.sinc(x/np.pi))
f,a=ax(6,2.5,(-7,7),(-.22,1.15),"$y=\\left|\\frac{\\sin x}{x}\\right|$");pl(a,s,-6.28,6.28)
for x in(0,4.4934,-4.4934):dot(a,x,s(x),R)
for x in(np.pi,-np.pi):dot(a,x,0,G)
for x,t in((-2,'-2\\pi'),(-1,'-\\pi'),(1,'\\pi'),(2,'2\\pi')):tx(a,x*np.pi,f'${t}$')
for z in(-1,1):a.text(4.49*z,.3,'$\\tan x=x$',ha='center',fontsize=13,color=R)
sv(f,'9')
# 10
f,a=ax(4.8,2.8,(-.4,4.6),(-1.6,3),"");pl(a,lambda x:A(np.log(x)),.06,4.3,c=B);pl(a,lambda x:A(x-1),.0,3.7,c=G);pl(a,lambda x:A(np.log(x))-A(x-1),.03,3.6,c=R)
a.text(3.45,2.6,'$|x-1|$',color=G,fontsize=13,ha='right');a.text(4.1,1.6,'$|\\ln x|$',color=B,fontsize=13);a.text(3.65,-1.35,'$f$',color=R);tx(a,1);sv(f,'10')
# 11
f,a=ax(4.8,2.6,(-3.5,2.6),(-.9,2.1),"");pl(a,lambda x:(2+x)**3,-2.95,-1);pl(a,lambda x:np.cbrt(x*x),-1,2)
F=lambda x:(2+x)**3 if x<=-1 else np.cbrt(x*x)
pts(a,[(-1,'max'),(0,'min')],F);tx(a,-1);tx(a,-2,dx=.15);dv(a,-1,1);a.texts[-0-1];sv(f,'11')
# 12
g=lambda x:A(x)+A(x*x-1)
f,a=ax(4.8,2.8,(-2.3,2.4),(-.4,3.4),"$y=|x|+|x^2-1|$");pl(a,g,-1.7,1.7);pts(a,[(-1,'min'),(-.5,'max'),(0,'min'),(.5,'max'),(1,'min')],g);tx(a,-1);tx(a,1);tx(a,-.5,'$-\\frac{1}{2}$');tx(a,.5,'$\\frac{1}{2}$');sv(f,'12')
# 13
g=lambda x:2*np.minimum(2*A(x),A(x+2))
f,a=ax(5,2.8,(-5,4.4),(-1.3,9.5),"");pl(a,lambda x:4*A(x),-2.2,2.25,c='#A9CFBF');pl(a,lambda x:2*A(x+2),-4.7,2.6,c='#A9CFBF');pl(a,g,-4.7,2.6,c=R)
pts(a,[(-2/3,'max')],g,off=.04);dot(a,-2,0,G);dot(a,0,0,G);dot(a,2,8,'#A9CFBF');tx(a,-2,dx=.1);tx(a,-2/3,'$-2/3$');tx(a,2);dv(a,2,8);dv(a,-2/3,8/3);a.text(2.35,9.4,'$2|x+2|$ and $4|x|$ (grey)',fontsize=13,color='#A9CFBF',ha='left',va='bottom') if 0 else (a.text(-2.4,8.6,'$4|x|$',fontsize=13,color='#A9CFBF',ha='right'),a.text(.2,6.9,'$2|x+2|$',fontsize=13,color='#A9CFBF'));sv(f,'13')
# 14
g=lambda x:x**5-5*x
f,a=ax(4.8,2.8,(-2.2,2.5),(-7,7),"$y=x^5-5x$");pl(a,g,-1.63,1.63);dh(a,4,-1.9,1.9,'#A9CFBF');dh(a,-4,-1.9,1.9,'#A9CFBF');dh(a,1.5,-1.9,1.9);dot(a,-1,4);dot(a,1,-4,G)
a.text(1.95,4,'$4$',va='center');a.text(1.95,-4,'$-4$',va='center');a.text(1.95,1.5,'$y=-a$',va='center',color=R);tx(a,-1);tx(a,1,up=True)
sv(f,'14')
# 15
f,(a,b)=plt.subplots(1,2,figsize=(7.2,2.7));ax(0,0,(-.5,6),(-11,9),"$y=f(x)$",sub=a);pl(a,lambda x:(x-1)*(x-2)*(x-5),0,5.6);tx(a,1,dx=.0,up=False);tx(a,2,up=True);tx(a,5,dx=.2)
for x,t in((.45,'$-$'),(1.5,'$+$'),(3.5,'$-$'),(5.6,'$+$')):a.text(x,5,t,color=R,fontsize=14,ha='center')
Fz=lambda x:x**4/4-8*x**3/3+17*x*x/2-10*x
ax(0,0,(-.5,7.6),(-19,8),"$y=F(x)$",sub=b);pl(b,Fz,0,6.75);pts(b,[(1,'min'),(2,'max'),(5,'min')],Fz);sv(f,'15')
def br(a,f,segs,xs=None):
    for l,h,s in segs: pl(a,f,l,h,c=G if s>0 else R)
# 16
g=lambda x:x/3+3/x+3
f,a=ax(4.8,3,(-9.5,10),(-4,10),"");br(a,g,[(-9,-3,1),(-3,-.45,-1),(.45,3,-1),(3,9,1)]);dot(a,-3,1,K);dot(a,3,5,K);a.text(-3,1.5,'$(-3,1)$',ha='center',fontsize=13);a.text(3,4.1,'$(3,5)$',ha='center',fontsize=13);sv(f,'16')
# 17
g=lambda x:x/(x*x-6*x-16)
f,a=ax(5,2.9,(-10,17),(-2,2),"");br(a,g,[(-9.5,-2.12,-1),(-1.88,7.62,-1),(8.45,16,-1)])
for x in(-2,8):a.plot([x,x],[-1.8,1.8],'--',c='#A9CFBF',lw=1)
tx(a,-2,up=True,dx=-1.1);tx(a,8,dx=.6);sv(f,'17')
# 18
g=lambda x:(3*x-7)*np.cbrt(x*x)
f,a=ax(4.8,2.9,(-1.5,3.4),(-7,4.5),"");br(a,g,[(-.82,0,1),(0,14/15,-1),(14/15,2.75,1)]);dot(a,0,0,K);dot(a,14/15,g(14/15),K);tx(a,14/15,'$\\frac{14}{15}$',up=True);dv(a,14/15,g(14/15));tx(a,7/3,'$\\frac{7}{3}$',dx=.15);sv(f,'18')
# 19
g=lambda x:np.where(x>0,-4*x**3/3+2*x*x+3*x,3*x*np.exp(np.minimum(x,0)))
f,a=ax(4.8,2.9,(-4.2,3.4),(-2.2,5.6),"");br(a,g,[(-4,-1,-1),(-1,1.5,1),(1.5,2.55,-1)]);dot(a,-1,g(-1),K);dot(a,1.5,g(1.5),K);tx(a,-1,up=True);dv(a,-1,g(-1));tx(a,1.5,'$\\frac{3}{2}$');dv(a,1.5,g(1.5));sv(f,'19')
# 20
g=lambda x:np.where(x<-5,-55*x,np.where(x<=4,2*x**3-3*x*x-120*x,2*x**3-3*x*x-36*x-336))
f,a=ax(4.8,3,(-8.5,9),(-480,480),"(y-axis compressed)");br(a,g,[(-7.6,-5,-1),(-5,-4,1),(-4,4,-1),(4,8.4,1)])
for x in(-5,-4,4):dot(a,x,g(np.array(float(x))),K);dv(a,x,float(g(np.array(float(x)))))
tx(a,-5,dx=-.35);tx(a,-4,dx=.35);tx(a,4,up=True);sv(f,'20')
# 21
g=lambda x:.75+.25*np.cos(4*x);p=np.pi
f,a=ax(5,2.5,(-.25,2.75),(-.15,1.25),"$y=\\frac{3}{4}+\\frac{1}{4}\\cos 4x$");br(a,g,[(0,p/4,-1),(p/4,p/2,1),(p/2,3*p/4,-1)])
for x,s in((p/4,'\\frac{\\pi}{4}'),(p/2,'\\frac{\\pi}{2}'),(5*p/8,'\\frac{5\\pi}{8}'),(3*p/4,'\\frac{3\\pi}{4}')):tx(a,x,f'${s}$');dv(a,x,g(x))
ty(a,1);sv(f,'21')
# 22
f,(a,b)=plt.subplots(1,2,figsize=(7.2,2.7));ax(0,0,(-2.4,2.6),(-.5,4),"$y=f(u)=e^u-u$",sub=a);br(a,lambda u:np.exp(u)-u,[(-2.2,0,-1),(0,1.6,1)]);dot(a,0,1,K);a.texts[-2].set_text(' $u$');a.text(.2,.72,'$1$',fontsize=13)
ax(0,0,(-1.2,2.3),(-.6,1.8),"$u=g(x)=x^2-x$",sub=b);pl(b,lambda x:x*x-x,-.85,1.85);tx(b,1,dx=.1);tx(b,.5,'$\\frac{1}{2}$',up=True);dot(b,.5,-.25,K);dot(b,0,0,K);dot(b,1,0,K);sv(f,'22')
# 23
f,a=ax(4.8,2.8,(-.6,3.7),(-1.6,2.5),"");pl(a,np.cos,0,p);pl(a,lambda x:x-1,-.3,3.3,c=G);dot(a,1.2834,.2834);tx(a,p/2,'$\\frac{\\pi}{2}$',dx=.12,up=True);tx(a,p,'$\\pi$',up=True);a.text(3.2,-1.25,'$y=\\cos x$',color=B,fontsize=13,ha='left',va='center') if 0 else a.text(2.55,-1.25,'$y=\\cos x$',color=B,fontsize=13,ha='right');a.text(2.55,2,'$y=x-1$',color=G,fontsize=13,ha='right');sv(f,'23')
# 24
f,a=ax(4.4,2.8,(-1.6,1.9),(-6,7),"$y=2x^3+3x$");pl(a,lambda x:2*x**3+3*x,-1.12,1.2);dh(a,2.5,-1.4,1.4);dot(a,brentq(lambda x:2*x**3+3*x-2.5,0,1),2.5);a.text(1.45,2.5,'$y=-k$',color=R,va='center',fontsize=13);tx(a,1);sv(f,'24')
# 25
f,(a,b)=plt.subplots(1,2,figsize=(7.2,2.7));ax(0,0,(-.4,3),(-1.6,2.4),"$u-a=t^2-2t,\\ \\ t=\\tan x$",sub=a);a.texts[-1].set_text('');a.texts[-2].set_text(' $t$')
pl(a,lambda t:t*t-2*t,0,2.75);dot(a,1,-1,K);tx(a,1,up=True);dv(a,1,-1);ty(a,-1)
ax(0,0,(-1.2,4),(-.4,4),"$y=f(u)$",sub=b);b.texts[-1].set_text('');b.texts[-2].set_text(' $u$');pl(b,lambda u:.45*(u-1.2)**2+.6,-.9,1.2,c='#A9CFBF',ls='--');pl(b,lambda u:.45*(u-1.2)**2+.6,1.2,3.8,c=G);dot(b,1.2,.6,K);tx(b,1.2,'$a-1$');dv(b,1.2,.6);sv(f,'25')

import glob
for p in glob.glob('figs/*.svg'):
    import re as _r
    s=open(p).read();n=p.split('/')[-1][:-4];s=s[s.index('<svg'):]
    s=_r.sub(r'<metadata>.*?</metadata>','',s,flags=_r.S);s=_r.sub(r'<!--.*?-->','',s,flags=_r.S)
    s=_r.sub(r'(<path[^>]*? d=")([^"]+)',lambda m:m[1]+_r.sub(r'(-?\d+\.\d\d)\d+',r'\1',m[2]),s)
    open(p,'w').write(_r.sub(r'\n\s*','\n',s))
