"""Hình minh họa Lịch sử, Địa lí: trục thời gian, vòng tuần hoàn, quả địa cầu, cấu tạo Trái Đất, tầng khí quyển, đới khí hậu, bốn mùa, tháp dân số, biểu đồ khí hậu."""
import math
from khung import *
def _boc(t, n):
    L = ['']
    for w in str(t).split():
        if len(L[-1]) + len(w) + 1 > n and L[-1]: L.append(w)
        else: L[-1] = (L[-1] + ' ' + w).strip()
    return L
def truc(ds):
    """trục thời gian: [(mốc, sự kiện)], tối đa 7 mốc, chữ so le trên – dưới"""
    n = len(ds); w = 610 / n; k = max(12, int(2 * w / 8.2)) if n > 2 else 34; k = min(k, 30); L = [_boc(t, k) for _, t in ds]; hu = max([len(L[i]) for i in range(0, n, 2)] or [1]); hd = max([len(L[i]) for i in range(1, n, 2)] or [0])
    y0 = 58 + 18 * hu; s = S(640, y0 + 52 + 18 * hd); s.duong(14, y0, 618, y0, X['xanh'], 5); s.mui(600, y0, 630, y0, X['xanh'], 5)
    for i, (m, _) in enumerate(ds):
        x = 12 + w * (i + .5); f = DAM[i % 6]; s.tron(x, y0, 9, '#fff', f, 4)
        lx = min(max(x, 8 + max(map(len, L[i])) * 3.9), 632 - max(map(len, L[i])) * 3.9)
        if i % 2 == 0:
            s.duong(x, y0 - 10, x, y0 - 22, f, 2); s.chu(x, y0 - 28, m, 17, f, b=True)
            for j, t in enumerate(L[i]): s.chu(lx, y0 - 48 - 18 * (len(L[i]) - 1 - j), t, 14)
        else:
            s.duong(x, y0 + 10, x, y0 + 20, f, 2); s.chu(x, y0 + 36, m, 17, f, b=True)
            for j, t in enumerate(L[i]): s.chu(lx, y0 + 56 + 18 * j, t, 14)
    return s
def vong(ds, giua=''):
    """vòng tuần hoàn: [(chữ, hình)]"""
    n = len(ds); s = S(640, 320); cx, cy, a, b = 320, 160, 215, 108; P = [(cx + a * math.sin(2 * math.pi * i / n), cy - b * math.cos(2 * math.pi * i / n)) for i in range(n)]
    for i in range(n):
        (x1, y1), (x2, y2) = P[i], P[(i + 1) % n]; d = math.hypot(x2 - x1, y2 - y1); g = (min(78, d * .34)) / d; s.mui(x1 + (x2 - x1) * g, y1 + (y2 - y1) * g, x2 - (x2 - x1) * g, y2 - (y2 - y1) * g, X['xam'], 3)
    for i, ((x, y), (t, e)) in enumerate(zip(P, ds)):
        L = _boc(t, 17); h = 46 + 17 * len(L); y = min(max(y, h / 2 + 4), 316 - h / 2); s.rect(x - 74, y - h / 2, 148, h, NEN[i % 6], DAM[i % 6], 12, 2); s.emo(x, y - h / 2 + 22, e, 30)
        for j, l in enumerate(L): s.chu(x, y - h / 2 + 56 + 17 * j, l, 14.5, b=True)
    for j, l in enumerate(_boc(giua, 20)): s.chu(cx, cy + 6 + 20 * j, l, 17, X['xanh'], b=True)
    return s
def diacau(diem=None):
    """quả địa cầu có lưới kinh, vĩ tuyến"""
    s = S(640, 300); cx, cy, r = 230, 150, 125; s.tron(cx, cy, r, '#dfe9fc', X['lam'], 3)
    for k in (.35, .7): s.tron(cx, cy, r * k, 'none', '#8fb0ea', 1.5, ry=r)
    for p in (30, 60):
        y = r * math.sin(math.radians(p)); x = r * math.cos(math.radians(p))
        for q in (-1, 1): s.duong(cx - x, cy + q * y, cx + x, cy + q * y, '#8fb0ea', 1.5)
    s.duong(cx - r, cy, cx + r, cy, X['do'], 4); s.duong(cx, cy - r, cx, cy + r, X['cam'], 4)
    s.chu(cx, 18, 'Cực Bắc', 15, b=True); s.chu(cx, 295, 'Cực Nam', 15, b=True)
    for y, t, f in ((60, 'Kinh tuyến gốc (0°) – màu cam', X['cam']), (105, 'Xích đạo (vĩ tuyến 0°) – màu đỏ', X['do']), (150, 'Bên trái: bán cầu Tây; bên phải: bán cầu Đông', X['den']), (195, 'Phía trên xích đạo: bán cầu Bắc', X['den']), (240, 'Phía dưới xích đạo: bán cầu Nam', X['den'])):
        for j, l in enumerate(_boc(t, 34)): s.chu(374, y + 18 * j, l, 15, f, 'start', b=(f != X['den']))
    if diem: s.tron(cx + diem[0], cy - diem[1], 6, X['den']); s.chu(cx + diem[0] + 12, cy - diem[1] + 5, diem[2], 16, a='start', b=True)
    return s
def ruot():
    """cấu tạo bên trong Trái Đất"""
    s = S(640, 290); cx, cy = 190, 145
    for r, f in ((132, '#6b4a2b'), (122, '#d9822b'), (72, '#e8b440'), (36, '#fff0b8')): s.tron(cx, cy, r, f)
    for y, r, t, m in ((40, 127, 'Vỏ Trái Đất', 'dày 5 – 70 km, rắn chắc'), (110, 97, 'Man-ti', 'dày gần 2 900 km, quánh dẻo đến rắn'), (180, 54, 'Nhân ngoài', 'lỏng'), (245, 10, 'Nhân trong', 'rắn, nhiệt độ khoảng 5 000 °C')):
        s.duong(cx + r * .8, cy + (y - cy) * r / 145, 370, y, X['den'], 1.8); s.chu(378, y - 2, t, 18, X['do'], 'start', b=True); s.chu(378, y + 18, m, 14.5, a='start')
    return s
def khiquyen():
    s = S(640, 300); Y = [(8, 78, '#1d2b52', 'Các tầng cao của khí quyển', 'trên 50 km: không khí rất loãng; có cực quang, sao băng', '🛰️', '#fff'), (86, 78, '#5e86d6', 'Tầng bình lưu', 'từ 16 đến khoảng 50 km: có lớp ô-dôn ngăn tia cực tím', '✈️', '#fff'), (164, 128, '#cfe3fb', 'Tầng đối lưu', '0 đến khoảng 16 km: chứa gần hết hơi nước; mây, mưa, gió', '☁️', '#1b2620')]
    for y, h, f, t, m, e, c in Y: s.rect(8, y, 624, h, f, 'none', 8); s.emo(60, y + h / 2, e, 40); s.chu(110, y + h / 2 - 6, t, 19, c, 'start', b=True); s.chu(110, y + h / 2 + 18, m, 14.5, c, 'start')
    s.rect(8, 282, 624, 10, '#55891b', 'none', 4); return s
def doikh():
    """năm đới khí hậu"""
    s = S(640, 300); cx, cy, r = 190, 150, 135; D = [(90, 66.5, '#cfe3fb'), (66.5, 23.5, '#d7ecc0'), (23.5, -23.5, '#f8c9a0'), (-23.5, -66.5, '#d7ecc0'), (-66.5, -90, '#cfe3fb')]; ten = ['Hàn đới: băng tuyết gần như quanh năm', 'Ôn đới: bốn mùa rõ rệt, gió Tây ôn đới', 'Nhiệt đới: nóng quanh năm, gió Mậu dịch', 'Ôn đới (bán cầu Nam)', 'Hàn đới (bán cầu Nam)']
    for (a, b, f), t in zip(D, ten):
        P = [(cx - r * math.cos(math.radians(p)), cy - r * math.sin(math.radians(p))) for p in [a + (b - a) * i / 16 for i in range(17)]] + [(cx + r * math.cos(math.radians(p)), cy - r * math.sin(math.radians(p))) for p in [b + (a - b) * i / 16 for i in range(17)]]
        s.da(P, f, X['xam'], 1.2); y = cy - r * math.sin(math.radians((a + b) / 2)) * (1.0 if abs(a + b) > 100 else .95); s.duong(cx + 30, y, 345, y, X['xam'], 1.2, '4 4')
        s.chu(352, y + 5, t, 14.5, a='start', b=True)
    s.duong(cx - r, cy, cx + r, cy, X['do'], 2.5); s.chu(cx - 60, cy - 6, 'Xích đạo', 13, X['do'], b=True); return s
def bonmua():
    """Trái Đất chuyển động quanh Mặt Trời"""
    s = S(640, 300); s.tron(320, 150, 230, 'none', X['xam'], 2, ry=95, k='6 6'); s.emo(320, 150, '☀️', 74)
    for x, y, t, m, dx in ((320, 245, '23/9', 'thu phân', 14), (550, 150, '22/12', 'đông chí', 0), (320, 58, '21/3', 'xuân phân', -24), (90, 150, '22/6', 'hạ chí', 0)):
        s.tron(x, y, 21, '#7fb2ea', X['lam'], 2); s.duong(x - 13, y + 28, x + 13, y - 28, X['do'], 2.5); s.chu(x + (46 if x == 320 else 0), y + (dx if x == 320 else 48), t, 16, X['do'], 'start' if x == 320 else 'middle', b=True); s.chu(x + (46 if x == 320 else 0), y + (dx + 17 if x == 320 else 66), m, 14.5, a='start' if x == 320 else 'middle')
    s.chu(320, 292, 'Trục Trái Đất luôn nghiêng và không đổi hướng (mùa tính theo bán cầu Bắc)', 14, X['xam']); return s
def khihau(ten, t, m):
    """biểu đồ nhiệt độ (đường, °C) và lượng mưa (cột, mm) 12 tháng"""
    s = S(640, 330); s.chu(320, 24, ten, 17, X['xanh'], b=True); mx = max(100, math.ceil(max(m) / 100) * 100); tx = 40; y0 = 285; H = 235; px = lambda i: 78 + 40.5 * i
    for i in range(6): y = y0 - H * i / 5; s.duong(60, y, 575, y, '#e1e8e3', 1); s.chu(52, y + 5, round(tx * i / 5), 13, X['do'], 'end'); s.chu(583, y + 5, round(mx * i / 5), 13, X['lam'], 'start')
    for i, v in enumerate(m): s.rect(px(i) - 13, y0 - H * v / mx, 26, H * v / mx, '#8fb0ea'); s.chu(px(i), y0 + 18, i + 1, 13)
    P = [(px(i), y0 - H * v / tx) for i, v in enumerate(t)]; s.da(P, 'none', X['do'], 3, mo=True); [s.tron(x, y, 4, '#fff', X['do'], 2.5) for x, y in P]
    s.duong(60, y0, 575, y0, X['den'], 2); s.chu(40, 34, '°C', 14, X['do'], b=True); s.chu(604, 34, 'mm', 14, X['lam'], b=True); s.chu(320, 322, 'Tháng (đường đỏ: nhiệt độ; cột xanh: lượng mưa)', 13, X['xam']); return s
def thap(ds):
    """tháp dân số sơ lược: [(tên, [độ rộng từ đáy lên])]"""
    n = len(ds); s = S(640, 250); w = 620 / n
    for i, (t, L) in enumerate(ds):
        x = 10 + w * (i + .5); h = 180 / len(L)
        for j, v in enumerate(L): y = 200 - h * (j + 1); k = w * .42 * v / 100; s.rect(x - k, y, k, h - 2, '#8fb0ea'); s.rect(x, y, k, h - 2, '#eea9b7')
        s.chu(x, 226, t, 15, b=True)
    s.chu(320, 244, 'Xanh: nam; hồng: nữ. Đáy tháp: trẻ em; đỉnh tháp: người cao tuổi', 12.5, X['xam']); return s
