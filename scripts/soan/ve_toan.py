"""Hình minh họa toán tiểu học (SVG)."""
from khung import *
VAT = [('quả táo', '🍎'), ('quả cam', '🍊'), ('con cá', '🐟'), ('bông hoa', '🌸'), ('ngôi sao', '⭐'), ('quả bóng', '⚽'), ('con gà con', '🐥'), ('chiếc kẹo', '🍬'), ('quả dâu tây', '🍓'), ('con bướm', '🦋'), ('chiếc bánh', '🧁'), ('con thỏ', '🐰'), ('quả chuối', '🍌'), ('con ếch', '🐸')]

def vat(e, n, moi=5, c=46, chu=None, them=0, bot=0, e2=None):
    """n vật xếp hàng; them: vật thêm (e2 hoặc e) sau dấu +; bot: số vật bị gạch"""
    if them: c = min(c, 40)
    hang = max(1, math.ceil(n / moi)); h2 = math.ceil(them / moi) if them else 0
    H = 30 + max(hang, h2, 1) * (c + 14) + (40 if chu else 10); s = S(640, H); w = moi * (c + 12)
    x0 = 320 - w / 2 if not them else 320 - w - 30
    if n: s.rect(x0 - 10, 14, w + 20, max(hang, h2, 1) * (c + 14) + 8, NEN[0], 'none', 14)
    for i in range(n):
        x, y = x0 + (i % moi) * (c + 12) + (c + 12) / 2, 22 + (i // moi) * (c + 14) + c / 2
        s.emo(x, y, e, c)
        if i >= n - bot: s.duong(x - c * .4, y + c * .4, x + c * .4, y - c * .4, X['do'], 5)
    if them:
        s.chu(320, 30 + max(hang, h2) * (c + 14) / 2 + 8, '+', 40, X['do'], b=True); s.rect(340, 14, w + 20, max(hang, h2) * (c + 14) + 8, NEN[1], 'none', 14)
        for i in range(them): s.emo(350 + (i % moi) * (c + 12) + (c + 12) / 2, 22 + (i // moi) * (c + 14) + c / 2, e2 or e, c)
    if chu: s.chu(320, H - 14, chu, 24, X['xanh'], b=True)
    return s

def nhom(e, k, m, chu=None):
    """k nhóm, mỗi nhóm m vật"""
    cot = min(k, 5); hang = math.ceil(k / cot); w = min(150, 600 / cot); r = math.ceil(m / 3); c = min(34, (w - 26) / 3 - 4); hh = r * (c + 8) + 18
    s = S(640, 20 + hang * (hh + 12) + (40 if chu else 6)); x0 = 320 - cot * w / 2
    for i in range(k):
        x, y = x0 + (i % cot) * w, 14 + (i // cot) * (hh + 12); s.rect(x + 5, y, w - 10, hh, NEN[i % 6], DAM[i % 6], 16)
        for j in range(m):
            q = min(3, m - (j // 3) * 3); s.emo(x + w / 2 + ((j % 3) - (q - 1) / 2) * (c + 8), y + 10 + (j // 3) * (c + 8) + c / 2, e, c)
    if chu: s.chu(320, s.h - 13, chu, 23, X['xanh'], b=True)
    return s

def tia(a, b, buoc=1, dam=(), nhay=(), chu=None, nhan=None, moi=1):
    """tia số a..b; dam: số tô đậm; nhay: [(từ, đến, chữ)]"""
    H = 150 if nhay else 100; s = S(640, H + (30 if chu else 0)); y = H - 45; X0, X1 = 45, 590; f = lambda v: X0 + (v - a) * (X1 - X0) / (b - a)
    s.mui(25, y, 622, y, X['xanh'], 3); n = round((b - a) / buoc)
    ld = lambda v: any(abs(v - d) < 1e-6 for d in dam)
    for i in range(n + 1):
        v = a + i * buoc; x = f(v); s.duong(x, y - 8, x, y + 8, X['xanh'], 3)
        if i % moi == 0 or ld(v):
            s.chu(x, y + 32, nhan(v) if nhan else fmt(v), 17 if n < 13 else 14, X['do'] if ld(v) else X['den'], b=ld(v))
        if ld(v): s.tron(x, y, 7, X['do'])
    for d in dam:
        if all(abs(a + i * buoc - d) > 1e-6 for i in range(n + 1)): s.tron(f(d), y, 7, X['do']); s.chu(f(d), y - 16, nhan(d) if nhan else str(d).replace('.', ',').replace('-', '−'), 16, X['do'], b=True)
    for p, q, t in nhay:
        x1, x2 = f(p), f(q); h = min(60, 22 + abs(x2 - x1) / 5); s.path('M%.1f %.1f Q%.1f %.1f %.1f %.1f' % (x1, y - 10, (x1 + x2) / 2, y - 10 - 2 * h + 20, x2, y - 12), 'none', X['cam'], 3)
        g = 1 if x2 > x1 else -1; s.da([(x2, y - 10), (x2 - 11 * g, y - 16), (x2 - 3 * g, y - 23)], X['cam'], X['cam'], 1); s.chu((x1 + x2) / 2, y - h - 2, t, 18 if len(t) * 9 < abs(x2 - x1) or len(t) < 4 else 11.5, X['cam'], b=True)
    if chu: s.chu(320, s.h - 10, chu, 20, X['xanh'], b=True)
    return s

def cot(hang, kq, dau, nho='', ghi=''):
    """đặt tính theo cột: hang = [chuỗi], kq = chuỗi"""
    L = max(map(len, hang + [kq])); c = 34; W = L * c; x0 = 54 + max(0, (200 - W) / 2) + (0 if ghi else 180); s = S(640, max(66 + 46 * (len(hang) + 1), 36 + 31 * (ghi.count('//') + 1))); mau = [X['lam'], X['do'], X['la'], X['tim'], X['cam'], X['ngoc'], X['xam'], X['do'], X['la']]
    s.rect(x0 - 46, 10, W + 70, 46 + 46 * (len(hang) + 1), NEN[1], X['vang'], 14)
    for r, t in enumerate(hang + [kq]):
        y = 60 + 46 * r + (12 if r == len(hang) else 0)
        for i, ch in enumerate(t.rjust(L)):
            if ch != ' ': s.chu(x0 + i * c + c / 2, y, ch, 34, mau[L - 1 - i] if ',' not in ''.join(hang + [kq]) else (X['do'] if ch == ',' else X['den']), b=r == len(hang), ph="'Courier New',monospace")
    s.chu(x0 - 22, 60 + 46 * (len(hang) - 1) - 22 * (len(hang) > 1), dau, 32, X['den'], b=True); y = 60 + 46 * (len(hang) - 1) + 16; s.duong(x0 - 34, y, x0 + W + 6, y, X['den'], 3)
    for i, t in enumerate(ghi.split('//') if ghi else []): s.chu(x0 + W + 44, 40 + i * 31, t.strip(), 17.5, X['den'], 'start')
    return s

def khoi(n, chu=None):
    """khối trăm – chục – đơn vị"""
    tr, ch, dv = n // 100, n // 10 % 10, n % 10; s = S(640, 190); x = 20
    for t in range(tr):
        k = 60 if tr > 4 else 78; X0 = 14 + (t % 5) * (k + 6); Y0 = 16 + (t // 5) * (k + 6) + (0 if tr > 5 else 24)
        s.rect(X0, Y0, k, k, NEN[0], X['lam'], 3)
        for i in range(1, 10): s.duong(X0 + i * k / 10, Y0, X0 + i * k / 10, Y0 + k, X['lam'], .6); s.duong(X0, Y0 + i * k / 10, X0 + k, Y0 + i * k / 10, X['lam'], .6)
    xc = 14 + min(tr, 5) * ((60 if tr > 4 else 78) + 6) + 14 if tr else 130
    for t in range(ch):
        s.rect(xc + t * 16, 26, 11, 110, NEN[1], X['cam'], 2)
        for i in range(1, 10): s.duong(xc + t * 16, 26 + i * 11, xc + t * 16 + 11, 26 + i * 11, X['cam'], .8)
    xd = xc + ch * 16 + 18
    for t in range(dv): s.rect(xd + (t % 3) * 18, 26 + (t // 3) * 18, 13, 13, NEN[2], X['do'], 2)
    p = ([('%d trăm' % tr)] if tr else []) + ['%d chục' % ch, '%d đơn vị' % dv]; s.chu(320, 178, chu or '%s = %s' % (n, ' + '.join(p)), 21, X['xanh'], b=True)
    return s

def dhct(o, x, y, r, h, m, chu=None):
    o.tron(x, y, r, '#fff', X['xanh'], r * .07)
    for i in range(60):
        g = math.radians(i * 6 - 90); a = r * (.86 if i % 5 else .8); o.duong(x + a * math.cos(g), y + a * math.sin(g), x + r * .9 * math.cos(g), y + r * .9 * math.sin(g), X['den'], 1 if i % 5 else 2.5)
    for i in range(1, 13):
        g = math.radians(i * 30 - 90); o.chu(x + r * .66 * math.cos(g), y + r * .66 * math.sin(g) + r * .07, i, r * .2, b=True)
    g = math.radians((h % 12) * 30 + m / 2 - 90); o.duong(x, y, x + r * .42 * math.cos(g), y + r * .42 * math.sin(g), X['do'], r * .075)
    g = math.radians(m * 6 - 90); o.duong(x, y, x + r * .72 * math.cos(g), y + r * .72 * math.sin(g), X['lam'], r * .045); o.tron(x, y, r * .06, X['den'])
    if chu: o.chu(x, y + r + 28, chu, 20, X['xanh'], b=True)

def dongho(ds):
    n = len(ds); r = 92 if n < 3 else 78; s = S(640, 2 * r + 60)
    for i, (h, m, t) in enumerate(ds): dhct(s, 640 * (i + .5) / n, r + 12, r, h, m, t)
    return s

def so_do(hang, chu=None):
    """sơ đồ đoạn thẳng: [(nhãn, số phần, màu, chữ trên, chữ phần thêm hoặc None, phần thêm)]"""
    s = S(640, 34 + 66 * len(hang) + (34 if chu else 0)); M = max(h[1] + (h[5] if len(h) > 5 else 0) for h in hang); u = 420 / M
    for i, h in enumerate(hang):
        y = 46 + 66 * i; s.chu(150, y + 14, h[0], 18, h[2], 'end', True); w = h[1] * u
        s.rect(165, y, w, 20, '#fff', h[2], 3, 3)
        for k in range(1, int(h[1])): s.duong(165 + k * u, y, 165 + k * u, y + 20, h[2], 2)
        if len(h) > 5 and h[5]: s.rect(165 + w, y, h[5] * u, 20, NEN[1], X['cam'], 3, 2.5, '5 4'); s.chu(165 + w + h[5] * u / 2, y - 7, h[4], 16, X['cam'], b=True)
        s.chu(165 + w / 2, y - 7, h[3], 17, h[2], b=True)
    if chu: s.chu(320, s.h - 14, chu, 19, X['xanh'], b=True)
    return s

def thanh_ps(ds):
    """thanh phân số: [(tử, mẫu, nhãn)]"""
    s = S(640, 24 + 62 * len(ds))
    for i, (a, b, t) in enumerate(ds):
        y = 18 + 62 * i; s.chu(78, y + 30, t, 25, DAM[i % 6], b=True); n = max(1, math.ceil(a / b)); w = (480 - 14 * (n - 1)) / n
        for k in range(n * b): s.rect(135 + (k // b) * (w + 14) + (k % b) * w / b, y, w / b, 42, DAM[i % 6] if k < a else '#fff', X['den'], 0, 1.8)
    return s

def tron_ps(ds):
    s = S(640, 220); n = len(ds)
    for i, (a, b, t) in enumerate(ds):
        cx, cy, r = 640 * (i + .5) / n, 96, 78
        if b == 1: s.tron(cx, cy, r, DAM[i % 6] if a else '#fff', X['den'])
        else:
            for k in range(b):
                g1, g2 = (math.radians(360 * q / b - 90) for q in (k, k + 1)); s.path('M%.1f %.1f L%.1f %.1f A%d %d 0 %d 1 %.1f %.1f Z' % (cx, cy, cx + r * math.cos(g1), cy + r * math.sin(g1), r, r, 0, cx + r * math.cos(g2), cy + r * math.sin(g2)), DAM[i % 6] if k < a else '#fff', X['den'], 2)
        s.chu(cx, 206, t, 23, DAM[i % 6], b=True)
    return s

def bang(tieu, dong, rong=None, co=18):
    n = len(tieu); W = rong or [600 / n] * n; s = S(640, 28 + 40 * (len(dong) + 1)); y = 14
    for r, d in enumerate([tieu] + dong):
        x = 20
        for i, t in enumerate(d):
            s.rect(x, y, W[i], 40, X['xanh'] if r == 0 else (NEN[0] if r % 2 else '#fff'), X['xam'], 0, 1); s.chu(x + W[i] / 2, y + 26, t, min(co, W[i] / max(1, len(str(t))) * 1.75), '#fff' if r == 0 else X['den'], b=r == 0 or i == 0); x += W[i]
        y += 40
    return s

def bd_cot(ten, ds, dv=''):
    M = max(v for _, v in ds); b = max(1, next(k for k in (1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000) if M / k <= 6)); top = (math.ceil(M / b)) * b; s = S(640, 320); f = lambda v: 262 - v * 200 / top
    s.chu(320, 28, ten, 19, X['xanh'], b=True); s.mui(80, 262, 80, 42); s.mui(80, 262, 620, 262)
    for v in range(0, top + 1, b): s.duong(80, f(v), 600, f(v), '#d9e2dc', 1); s.chu(70, f(v) + 6, fmt(v), 15, a='end')
    if dv: s.chu(90, 50, '(%s)' % dv, 14, X['xam'], 'start')
    w = 520 / len(ds)
    for i, (t, v) in enumerate(ds): s.rect(80 + w * i + w * .22, f(v), w * .56, 262 - f(v), DAM[i % 6], 'none', 4); s.chu(80 + w * (i + .5), f(v) - 7, fmt(v), 17, DAM[i % 6], b=True); s.chu(80 + w * (i + .5), 286, t, 15.5)
    return s

def bd_tranh(ds, e, moi=1, dv=''):
    s = S(640, 22 + 54 * len(ds) + (32 if moi > 1 else 6))
    for i, (t, n) in enumerate(ds):
        y = 14 + 54 * i; s.rect(14, y, 612, 50, NEN[i % 6], 'none', 8); s.chu(30, y + 32, t, 18, a='start', b=True)
        for k in range(n // moi): s.emo(200 + k * 42, y + 25, e, 32)
    if moi > 1: s.emo(200, s.h - 18, e, 20); s.chu(222, s.h - 12, '= %d %s' % (moi, dv), 16, a='start')
    return s

def bd_quat(ds):
    s = S(640, 250); g = -90; cx, cy, r = 170, 125, 105
    for i, (t, p) in enumerate(ds):
        g2 = g + p * 3.6; a, b = math.radians(g), math.radians(g2); m = (a + b) / 2
        s.path('M%d %d L%.1f %.1f A%d %d 0 %d 1 %.1f %.1f Z' % (cx, cy, cx + r * math.cos(a), cy + r * math.sin(a), r, r, 1 if p > 50 else 0, cx + r * math.cos(b), cy + r * math.sin(b)), DAM[i % 6], '#fff', 3); p >= (7 if len(fmt(p)) < 3 else 15) and s.chu(cx + r * .62 * math.cos(m), cy + r * .62 * math.sin(m) + 6, fmt(p) + '%', 17, '#fff', b=True)
        s.rect(330, 40 + i * 42, 24, 24, DAM[i % 6], 'none', 5); s.chu(366, 59 + i * 42, '%s: %s%%' % (t, fmt(p)), min(18, 470 / (len(t) + 8)), a='start'); g = g2
    return s

def hinhp(ds, h=200):
    """hình phẳng: danh sách (loại, nhãn)"""
    s = S(640, h); n = len(ds)
    for i, (k, t) in enumerate(ds):
        x, y, f, v = 640 * (i + .5) / n, 84, NEN[i % 6], DAM[i % 6]
        P = {'vuong': [(-48, -48), (48, -48), (48, 48), (-48, 48)], 'cn': [(-66, -38), (66, -38), (66, 38), (-66, 38)], 'tg': [(0, -52), (58, 48), (-58, 48)], 'tgv': [(-50, -50), (-50, 46), (60, 46)], 'tgt': [(-66, 46), (20, 46), (62, -44)], 'tugiac': [(-52, -30), (30, -52), (60, 40), (-40, 46)], 'thang': [(-34, -40), (34, -40), (66, 42), (-60, 42)], 'hbh': [(-32, -40), (68, -40), (32, 40), (-68, 40)], 'thoi': [(0, -56), (62, 0), (0, 56), (-62, 0)], 'ngugiac': [(56 * math.cos(math.radians(a)), 56 * math.sin(math.radians(a))) for a in range(-90, 270, 72)]}
        if k == 'tron': s.tron(x, y, 52, f, v, 4)
        elif k == 'lp': lap(s, x, y, 62, 62, 62, f, v)
        elif k == 'hh': lap(s, x, y, 92, 50, 50, f, v)
        elif k == 'tru': s.path('M%d %d V%d A42 13 0 0 0 %d %d V%d' % (x - 42, y - 44, y + 44, x + 42, y + 44, y - 44), f, v, 3); s.tron(x, y - 44, 42, '#fff', v, 3, 13)
        elif k == 'cau': s.tron(x, y, 52, f, v, 4); s.tron(x, y, 52, 'none', v, 1.5, 15, '5 4')
        else: s.da([(x + a, y + b) for a, b in P[k]], f, v, 4)
        s.chu(x, 172, t, 18 if n < 5 else 15, v, b=True)
    return s

def lap(s, x, y, a, h, c, f, v, nhan=()):
    d = c * .42; x -= (a + d) / 2; y -= (h - d) / 2
    s.da([(x, y), (x + d, y - d), (x + a + d, y - d), (x + a, y)], '#fff', v, 3); s.da([(x + a, y), (x + a + d, y - d), (x + a + d, y + h - d), (x + a, y + h)], NEN[1], v, 3); s.rect(x, y, a, h, f, v, 0, 3)
    for kk in [((x, y + h), (x + d, y + h - d)), ((x + d, y + h - d), (x + a + d, y + h - d)), ((x + d, y - d), (x + d, y + h - d))]: s.duong(*kk[0], *kk[1], v, 1.4, '5 4')
    if nhan: s.chu(x + a / 2, y + h + 24, nhan[0], 18, v, b=True); s.chu(x + a + d / 2 + 14, y + h - d / 2 + 14, nhan[1], 18, v, 'start', True); s.chu(x - 10, y + h / 2 + 6, nhan[2], 18, v, 'end', True)

def hop3(a, b, c, t=None):
    s = S(640, 250); k = min(230 / a, 130 / c, 200 / b); lap(s, 320, 118, a * k, c * k, b * k, NEN[0], X['lam'], t or ('%s cm' % a, '%s cm' % b, '%s cm' % c)); return s

def cn(a, b, ta, tb, chu=None, luoi=False, to=None):
    k = min(360 / a, 150 / b); s = S(640, b * k + 84); x, y = 320 - a * k / 2, 26; s.rect(x, y, a * k, b * k, NEN[0], X['lam'], 0, 3.5)
    if to: s.rect(x, y, to[0] * k, to[1] * k, X['vang'], X['cam'], 0, 3)
    if luoi:
        for i in range(1, a): s.duong(x + i * k, y, x + i * k, y + b * k, X['lam'], 1)
        for i in range(1, b): s.duong(x, y + i * k, x + a * k, y + i * k, X['lam'], 1)
    s.chu(320, y + b * k + 22, ta, 19, X['do'], b=True); s.chu(x - 12, y + b * k / 2 + 6, tb, 19, X['do'], 'end', True)
    if chu: s.chu(320, s.h - 11, chu, 18, X['xanh'], b=True)
    return s

def goc(ds):
    s = S(640, 200); n = len(ds)
    for i, (d, t) in enumerate(ds):
        w = 640 / n; L = min(110, w * .4); x = w * (i + .5) - (L * .45 if d <= 90 else 0 if d >= 150 else -L * .1); y = 140; g = math.radians(-d); v = DAM[i % 6]
        r = 26
        if d == 90: s.da([(x + 18, y), (x + 18, y - 18), (x, y - 18)], 'none', v, 2.5, True)
        elif d < 180: s.path('M%.1f %.1f A%d %d 0 0 0 %.1f %.1f' % (x + r, y, r, r, x + r * math.cos(g), y + r * math.sin(g)), NEN[i % 6], v, 2.5)
        else: s.path('M%.1f %.1f A%d %d 0 0 0 %.1f %.1f Z' % (x + r, y, r, r, x - r, y), NEN[i % 6], v, 2.5)
        s.duong(x, y, x + L, y, v, 4); s.duong(x, y, x + L * math.cos(g), y + L * math.sin(g), v, 4); s.tron(x, y, 5, X['den']); s.chu(w * (i + .5), 182, t, 18, v, b=True)
    return s

def tiente(ds):
    s = S(640, 96 * math.ceil(len(ds) / 3) + 16); M = {1000: '#8a8f94', 2000: '#a98a5a', 5000: '#5b7fb0', 10000: '#b5933b', 20000: '#3f7fc1', 50000: '#c0627d', 100000: '#4e9a5b', 200000: '#b5502f', 500000: '#2b98a6'}
    for i, v in enumerate(ds):
        x, y = 20 + (i % 3) * 204, 14 + (i // 3) * 96; s.rect(x, y, 192, 80, M.get(v, X['xam']), 'none', 8); s.rect(x + 8, y + 8, 176, 64, 'none', '#fff', 5, 1.5); s.chu(x + 96, y + 48, fmt(v), 25, '#fff', b=True); s.chu(x + 96, y + 66, 'ĐỒNG', 11, '#fff')
    return s

def do_vat(ds, h=170):
    """thẻ đồ vật: (biểu tượng, chữ)"""
    s = S(640, h); n = len(ds); w = 610 / n
    for i, (e, t) in enumerate(ds): s.rect(15 + w * i + 5, 12, w - 10, h - 24, NEN[i % 6], DAM[i % 6], 14); s.emo(15 + w * (i + .5), h * .4, e, min(58, w * .55)); s.chu(15 + w * (i + .5), h - 30, t, 17 if n < 5 else 14.5, DAM[i % 6], b=True)
    return s

def can(e, trai, phai, chu=None):
    s = S(640, 210); s.da([(320, 90), (290, 180), (350, 180)], NEN[1], X['cam'], 3); s.duong(150, 90, 490, 90, X['xanh'], 6)
    for x, t in ((150, trai), (490, phai)): s.duong(x, 90, x, 112, X['xanh'], 3); s.path('M%d 112 H%d Q%d 142 %d 112' % (x - 70, x + 70, x, x - 70), NEN[0], X['lam'], 3)
    s.emo(150, 66, e, 52); s.chu(150, 168, trai, 18, X['do'], b=True); s.rect(455, 62, 70, 48, X['xam'], 'none', 8); s.chu(490, 93, phai, 19, '#fff', b=True)
    if chu: s.chu(320, 204, chu, 18, X['xanh'], b=True)
    return s

def thuoc(cm, e='✏️', t=None):
    s = S(640, 150); k = 560 / 15; s.rect(40, 78, 575, 56, NEN[1], X['cam'], 6)
    for i in range(151):
        x = 45 + i * k / 10; s.duong(x, 78, x, 78 + (20 if i % 10 == 0 else 14 if i % 5 == 0 else 8), X['den'], 1.4 if i % 10 == 0 else .7)
    for i in range(16): s.chu(45 + i * k, 122, i, 15)
    w = cm * k; s.da([(45, 40), (45 + w - 26, 40), (45 + w, 52), (45 + w - 26, 64), (45, 64)], X['lam'], X['den'], 2); s.duong(45, 34, 45, 78, X['do'], 1.5, '4 3'); s.duong(45 + w, 34, 45 + w, 78, X['do'], 1.5, '4 3'); s.chu(45 + w / 2, 28, t or '%s cm' % str(cm).replace('.', ','), 18, X['do'], b=True)
    return s


def hh(P, n, g='', k='', v='', o='', t='', h=240, to='', dam=''):
    """hình học theo tên điểm. P: 'A320,30 B150,200'; n: 'AB BC AH-' (dấu - : nét đứt); g: góc vuông 'AHB'; k: vạch bằng nhau 'AB1 AC1';
    v: cung góc 'ABC1' (số vạch); o: đường tròn 'O100'; t: chữ 'text@x,y;…'; to: miền tô 'ABC DEF'; dam: đoạn tô đỏ"""
    import re
    s = S(640, h); Q = {}
    for x in P.split(): m = re.match(r"^([^\d\-]+'?)(-?[\d.]+),(-?[\d.]+)$", x); Q[m[1]] = (float(m[2]), float(m[3]))
    ten = lambda w: re.findall(r"[A-Za-z]'?", w); cx = sum(p[0] for p in Q.values()) / len(Q); cy = sum(p[1] for p in Q.values()) / len(Q)
    for i, w in enumerate(to.split()): s.da([Q[a] for a in ten(w)], NEN[i % 6], 'none', 0)
    for w in o.split(): m = re.match(r"^([A-Za-z]'?)([\d.]+)$", w); s.tron(*Q[m[1]], float(m[2]), 'none', X['lam'], 3)
    for w in n.split(): a, b = ten(w)[:2]; s.duong(*Q[a], *Q[b], X['do'] if w.strip('-') in dam.split() else X['xanh'], 3, '7 6' if w[-1] == '-' else '')
    def dv(a, b): d = math.hypot(Q[b][0] - Q[a][0], Q[b][1] - Q[a][1]) or 1; return ((Q[b][0] - Q[a][0]) / d, (Q[b][1] - Q[a][1]) / d)
    for w in g.split():
        a, b, c = ten(w); u, z = dv(b, a), dv(b, c); x, y = Q[b]; s.da([(x + 14 * u[0], y + 14 * u[1]), (x + 14 * (u[0] + z[0]), y + 14 * (u[1] + z[1])), (x + 14 * z[0], y + 14 * z[1])], 'none', X['do'], 2.2, True)
    for w in k.split():
        a, b = ten(w)[:2]; m = int(w[-1]); u = dv(a, b); x, y = (Q[a][0] + Q[b][0]) / 2, (Q[a][1] + Q[b][1]) / 2
        for i in range(m): q = (i - (m - 1) / 2) * 6; s.duong(x + u[0] * q - u[1] * 7, y + u[1] * q + u[0] * 7, x + u[0] * q + u[1] * 7, y + u[1] * q - u[0] * 7, X['do'], 2.5)
    for w in v.split():
        a, b, c = ten(w); m = int(w[-1]) if w[-1].isdigit() else 1; u, z = dv(b, a), dv(b, c); x, y = Q[b]
        for i in range(m): r = 24 + 5 * i; sw = 1 if u[0] * z[1] - u[1] * z[0] > 0 else 0; s.path('M%.1f %.1f A%d %d 0 0 %d %.1f %.1f' % (x + r * u[0], y + r * u[1], r, r, sw, x + r * z[0], y + r * z[1]), 'none', X['cam'], 2.5)
    sg = [(Q[ten(w)[0]], Q[ten(w)[1]]) for w in n.split()]; ct = [(Q[re.match(r"^([A-Za-z]'?)", w)[1]], float(re.search(r'[\d.]+$', w)[0])) for w in o.split()]
    chu_ = [tuple(map(float, w.rsplit('@', 1)[1].split(','))) for w in t.split(';') if w]
    def kc(p, a, b):
        l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 or 1; q = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)); return math.hypot(p[0] - a[0] - q * (b[0] - a[0]), p[1] - a[1] - q * (b[1] - a[1]))
    for a, (x, y) in Q.items():
        d = math.hypot(x - cx, y - cy) or 1; tot = None; s.tron(x, y, 4, X['den'])
        for i in range(24):
            g = i * math.pi / 12; u, w = math.cos(g), math.sin(g); q = (x + 18 * u, y + 18 * w)
            ds = [kc(q, *e) for e in sg] + [abs(math.hypot(q[0] - c[0], q[1] - c[1]) - r) for c, r in ct] + [math.hypot(q[0] - e[0], q[1] - e[1]) for b, e in Q.items() if b != a] + [math.hypot(q[0] - e[0], q[1] - e[1] + 6) - 8 for e in chu_]
            if not (10 < q[0] < 630 and 11 < q[1] < h - 9): continue
            df = min([14] + ds) + (u * (x - cx) + w * (y - cy)) / d * 1.5
            if tot is None or df > tot[0]: tot = (df, q)
        q = tot[1]; s.chu(q[0], q[1] + 7, a, 19, X['den'], b=True)
    for w in filter(None, t.split(';')): c, q = w.rsplit('@', 1); x, y = q.split(','); s.chu(float(x), float(y), c, 17, X['do'], b=True)
    return s
