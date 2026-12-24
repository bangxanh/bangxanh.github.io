"""Tạo toàn bộ bài Toán lớp 1–5. Dùng: python3 chay_toan.py [thu]"""
import sys, re, toan_b
try: import toan_c
except ImportError: pass
try: import toan_d
except ImportError: pass
from toan_a import T
from khung import R, ghi, ROOT
thu = 'thu' in sys.argv
for g in range(1, 6):
    ds = {}
    for (k, n), f in sorted(T.items()):
        if k == g:
            R.seed(k * 1000 + n)
            try: ds[str(n)] = f(); 
            except Exception as e: print('LỖI', k, n, repr(e)); raise
    co = re.findall(r'^### Bài (\d+)\. (.*)$', open('%s/bai/%d-toan.txt' % (ROOT, g), encoding='utf-8').read(), re.M)
    print(g, len(ds), '/', len(co), 'thiếu:', [n + ' ' + t for n, t in co if n not in ds])
    if not thu: ghi('%d-toan' % g, ds)
