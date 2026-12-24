import subprocess,json,os
from playwright.sync_api import sync_playwright
if os.path.exists('fit.json'):os.remove('fit.json')
subprocess.run(['node','build.js'],check=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1600,'height':900});g.goto('file:///home/claude/w2/print.html');g.evaluate('document.fonts.ready')
    r=g.evaluate('''()=>[...document.querySelectorAll('.qb')].map(e=>{let f=31;const lim=968;const bad=()=>{const x=e.getBoundingClientRect().left+932;return e.offsetHeight>385||[...e.querySelectorAll('*')].some(z=>!z.closest('svg')&&z.getBoundingClientRect().right>x+2)};do{f--;e.style.setProperty('--f',f+'px')}while(bad()&&f>25);return[f,e.offsetHeight,bad()]})''')
    for i,x in enumerate(r):print(i+1,x)
    json.dump([x[0] for x in r[::2]],open('fit.json','w'));subprocess.run(['node','build.js'],check=True)
    g.goto('file:///home/claude/w2/print.html');g.evaluate('document.fonts.ready');0 and g.pdf(path='Full_Syllabus_Test_Board.pdf',prefer_css_page_size=True,print_background=True)
