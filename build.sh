set -e
cd "$(dirname "$0")"
npx esbuild src/app.js --bundle --minify --format=iife --target=chrome105,safari16 --charset=utf8 --define:process.env.NODE_ENV='"production"' --define:import.meta.url='"about:blank"' --outfile=app.min.js --log-level=warning
python3 - <<'P'
import base64
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
h=open('src/index.html').read(); d='node_modules/pdfjs-dist/legacy/build/'
f="@font-face{font-family:'STIX Two Math';src:url(data:font/woff2;base64,"+b('node_modules/@fontsource/stix-two-math/files/stix-two-math-latin-400-normal.woff2')+") format('woff2')}"
m="@font-face{font-family:'Marker';src:url(data:font/woff2;base64,"+b('src/fonts/marker.woff2')+") format('woff2')}"
for k,v in {'/*FONT*/':f,'/*MARKER*/':m,'/*PDFJS*/':b(d+'pdf.min.mjs'),'/*PDFWORKER*/':b(d+'pdf.worker.min.mjs'),'/*APP*/':open('app.min.js').read()}.items(): assert h.count(k)==1,k; h=h.replace(k,v)
open('index.html','w').write(h); print(len(h)/1e6,'MB')
P
