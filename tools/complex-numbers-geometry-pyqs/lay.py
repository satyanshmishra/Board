import subprocess,json,os
from playwright.sync_api import sync_playwright
if os.path.exists('lay.json'):os.remove('lay.json')
B=lambda:subprocess.run(['node','build.js'],check=True)
B();LIM=812
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1600,'height':900})
    def op():g.goto('file:///home/claude/w2/print.html');g.evaluate('document.fonts.ready')
    op();r=g.evaluate("[...document.querySelectorAll('.pg')].filter(p=>p.querySelector('.sb')).map(p=>({h:p.querySelector('.qb').offsetHeight,n:(p.querySelector('.nt')||{offsetHeight:0}).offsetHeight,fh:p.querySelector('.fg').getBoundingClientRect().height,s:Object.fromEntries([28,27,26,25,24,23,22].map(f=>{p.querySelector('.sb').style.setProperty('--sf',f+'px');return[f,[...p.querySelectorAll('.sp')].map(x=>x.offsetHeight)]}))}))")
    out=[]
    for i,q in enumerate(r):
        room=LIM-(26+q['h']+12+56)-q['n'];f=next((f for f in('24','23','22') if sum(q['s'][f])<=room),None)
        if not f:
            def parts(v):
                c=1;u=0
                for h in v:
                    if h>room:return 9
                    if u+h>room:c+=1;u=0
                    u+=h
                return c
            f=next(f for f in('28','27','26','25','24','23','22') if parts(q['s'][f])<=2)
        q['s']=q['s'][f];n=1
        def pack(cap):
            P=[[]];u=0
            for j,h in enumerate(q['s']):
                if u+h>cap and P[-1]:P.append([]);u=0
                P[-1].append(j);u+=h
            return P
        P=pack(room);n=len(P);c=room  # balance the parts
        while len(pack(c-8))==n and max(q['s'])<=c-8:c-=8
        P=pack(c) if n>1 else P
        out.append(dict(f=int(f),h=q['h'],parts=P));print(i+1,'FIG!' if q['fh']>room else '',f,q['h'],room,[sum(q['s'][j] for j in x) for x in P])
    json.dump(out,open('lay.json','w'));B();op()
    print('overflow',g.evaluate("[...document.querySelectorAll('.pg')].map((p,i)=>{const t=p.getBoundingClientRect(),l=[...p.querySelectorAll('.qb *,.sb *,.sh *')].filter(z=>!z.closest('svg')).map(z=>z.getBoundingClientRect());return [i+1,Math.max(0,...l.map(r=>r.right-t.left)),Math.max(0,...l.map(r=>r.bottom-t.top))]}).filter(x=>x[1]>972||x[2]>820)"))
    g.pdf(path='board.pdf',prefer_css_page_size=True,print_background=True)
