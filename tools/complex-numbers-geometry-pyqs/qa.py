from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1600,'height':900});g.goto('file://'+os.path.abspath('qa.html'));g.evaluate('document.fonts.ready')
    g.pdf(path='qa.pdf',prefer_css_page_size=True,print_background=True)
