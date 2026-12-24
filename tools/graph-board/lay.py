# python3 lay.py  -> board.html (900) and the iPad PDFs, in $OUT
import subprocess,json,os
from playwright.sync_api import sync_playwright
H0=os.path.dirname(os.path.abspath(__file__));OUT=os.environ.get('OUT',H0)
def B(*a):subprocess.run(['node',H0+'/build.js',*map(str,a)],check=True)
MEAS='''()=>{const pg=[...document.querySelectorAll('.pg')];const sols=pg.filter(p=>p.querySelector('.sb')),qs=pg.filter(p=>p.querySelector('.qg'));
return sols.map((p,i)=>{const e=qs[i].querySelector('.qb');qs[i].querySelector('.sl_').style.display='block';let f=31;const wide=()=>{const x=e.getBoundingClientRect().left+934;return[...e.querySelectorAll('*')].some(z=>!z.closest('svg')&&z.getBoundingClientRect().right>x)};do{f--;e.style.setProperty('--f',f+'px')}while(f>23&&(e.offsetHeight>360||wide()));
const s={};for(const z of[27,26,25,24,23,22]){p.querySelector('.sb').style.setProperty('--sf',z+'px');s[z]=[...p.querySelectorAll('.sp')].map(x=>x.offsetHeight)}const im=p.querySelector('img');
return{qf:f,w:wide(),h:p.querySelector('.qb').offsetHeight+p.querySelector('.sh').offsetHeight+12,s,r:im.naturalWidth/im.naturalHeight}})}'''
OVER="[...document.querySelectorAll('.pg')].map((p,i)=>{const t=p.getBoundingClientRect(),l=[...p.querySelectorAll('.qb *,.sb *,.sh *,.fg *')].filter(z=>!z.closest('svg')).map(z=>z.getBoundingClientRect());return [i+1,Math.round(Math.max(0,...l.map(r=>r.right-t.left))),Math.round(Math.max(0,...l.map(r=>r.bottom-t.top)))]}).filter(x=>x[1]>974||x[2]>LIM)"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1600,'height':900})
    for PH,name in((900,None),(1103,'iPad 11 inch'),(1200,'iPad 13 inch')):
        lf=f'{OUT}/lay-{PH}.json'
        if os.path.exists(lf):os.remove(lf)
        LIM=PH-(86 if PH==900 else 62);B('print',PH)
        def op():
            g.goto(f'file://{OUT}/print.html');g.evaluate('document.fonts.ready');g.wait_for_function("[...document.images].every(i=>i.complete&&i.naturalWidth)")
        op();out=[]
        for i,q in enumerate(g.evaluate(MEAS)):
            room=LIM-26-q['h']-22;cap=lambda h:int(min(h,900/q['r'],430));one=None
            for f in('25','24','23','22'):
                left=room-sum(q['s'][f])
                if left>=290:one=(f,cap(left));break
            if one:P=[dict(s=list(range(len(q['s']['24']))),fig=one[1])];f=one[0]
            else:
                n=len(q['s']['24']);P=None
                for mn,f in[(mn,f) for mn in(300,240) for f in('27','26','25','24','23','22')]:   # graph + first steps, then the rest
                    for k in range(n-1,-1,-1):
                        a=sum(q['s'][f][:k]);r=sum(q['s'][f][k:])
                        if room-a>=mn and r<=room-10:P=[dict(s=list(range(k)),fig=cap(room-a)),dict(s=list(range(k,n)))];break
                    if P:break
            out.append(dict(qf=q['qf'],f=int(f),parts=P))
            if q['w'] or not P:print('!!',i+1,q)
        json.dump(out,open(lf,'w'));print(PH,'pages',2+25+sum(len(o['parts']) for o in out),'question font',[o['qf'] for o in out],'two-part',[i+1 for i,o in enumerate(out) if len(o['parts'])>1])
        B('print',PH);op();print('overflow',g.evaluate(OVER.replace('LIM',str(LIM+4))))
        if name:g.pdf(path=f'{OUT}/Graphical PYQs Teaching Board - {name}.pdf',prefer_css_page_size=True,print_background=True)
        else:B('board',PH)
