"""Ghép nhiều hình SVG thành một ảnh PNG để kiểm tra: python3 xem.py ra.png hình1.svg hình2.svg …"""
import sys
from playwright.sync_api import sync_playwright
ra, ds = sys.argv[1], sys.argv[2:]
h = '<body style="margin:0;background:#999;width:1290px;column-count:3;column-gap:8px">' + ''.join('<div style="break-inside:avoid;margin-bottom:8px"><small style="background:#fff">%s</small><br>%s</div>' % (f.split('/')[-1], open(f, encoding='utf-8').read().replace('<svg ', '<svg style="width:100%;height:auto" ')) for f in ds)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport=dict(width=1290, height=900)); g.set_content(h); g.wait_for_timeout(300); g.screenshot(path=ra, full_page=True); b.close()
