"""Tạo bài học kiến thức (khoa học, toán THCS–THPT…) từ các tệp kt_*.txt.
F tệp[|sách]  : tệp đích, ví dụ "F 5-khtn" hoặc "F 10-khtn|Hóa học 10"
B số|giới thiệu ; K tên=giải thích=biểu tượng;… ; L mục::ý//ý ; D lệnh vẽ|chú thích (hình cho mục L liền trước hoặc mục 1)
M câu|đúng;sai;sai;sai|giải thích ; S câu|đáp án / đáp án|giải thích ; X câu|ý Đ;ý Đ;ý S… (mỗi ý kết thúc bằng +Đ hoặc +S)|giải thích
O đề|b1;b2;b3|giải thích ; V đề|bước//bước|kết luận ; W tên dạng|bước//bước ; T đề|ý//ý ; G ghi nhớ//ghi nhớ
R số|số nguồn,số nguồn|giới thiệu : bài ôn tập ghép từ các bài nguồn. Trong M, S…: dấu ";" ngăn phương án (dùng "；" nếu cần dấu chấm phẩy thật)."""
import sys, re, glob
from ve_sudia import *
from ve_sinh import *
from ve_toan import *
import khung
R = khung.R
def gan_nhat(chu, lt):
    """mục lí thuyết có nhiều từ chung nhất với chữ của hình (để đặt hình đúng mục)"""
    tu = lambda s: set(w for w in re.findall(r'\w+', s.lower()) if len(w) > 2); a = tu(chu)
    d = [len(a & tu(str(m[0]) + ' ' + ' '.join(map(str, m[1])))) for m in lt]; return d.index(max(d))
def boc(t, n):
    o, c = [], ''
    for w in t.split(' '):
        if c and len(c) + 1 + len(w) > n: o.append(c); c = w
        else: c = (c + ' ' + w).strip()
    return o + [c]
def the(K, cot=None):
    n = len(K); c = cot or (3 if n != 4 and n > 2 else 2); w = 616 / c; co_e = any(len(k) > 2 and k[2] for k in K); hs = []; r = math.ceil(n / c); nn = int((w - 24) / 7.6)
    for i in range(r): hs.append(max((52 if co_e else 10) + 24 * len(boc(k[0], int((w - 20) / 10))) + 18 * len(boc(k[1], nn)) + 16 for k in K[i * c:(i + 1) * c]))
    s = S(640, 16 + sum(hs) + 8 * r); y = 12
    for i, k in enumerate(K):
        if i and i % c == 0: y += hs[i // c - 1] + 8
        x = 12 + (i % c) * w + ((c - (n - i // c * c)) * w / 2 if i // c == r - 1 and n % c else 0); f = DAM[i % 6]; s.rect(x + 4, y, w - 8, hs[i // c], NEN[i % 6], f, 12, 1.8); yy = y + 10
        if co_e and len(k) > 2: s.emo(x + w / 2, y + 30, k[2], 40)
        if co_e: yy += 46
        for l in boc(k[0], int((w - 20) / 10)): yy += 21; s.chu(x + w / 2, yy, l, 17, f, b=True)
        yy += 3
        for l in boc(k[1], nn): yy += 18; s.chu(x + w / 2, yy, l, 14.2)
    return s
def qtrinh(b, vong=False):
    n = len(b); c = min(n, 3 if n in (3, 5, 6) else 4); w = 616 / c; nn = int((w - 44) / 7.8); L = [boc(x, nn) for x in b]; h = max(map(len, L)) * 19 + 50; r = math.ceil(n / c); s = S(640, 14 + r * (h + 16))
    for i, l in enumerate(L):
        x, y = 12 + (i % c) * w, 10 + (i // c) * (h + 16); f = DAM[i % 6]; s.rect(x + 4, y, w - 30, h, NEN[i % 6], f, 12, 2); s.tron(x + 22, y + 18, 13, f); s.chu(x + 22, y + 24, i + 1, 16, '#fff', b=True)
        for j, t in enumerate(l): s.chu(x + (w - 22) / 2, y + 52 + 19 * j, t, 14.5, b=False)
        if i < n - 1 and (i + 1) % c: s.mui(x + w - 25, y + h / 2, x + w + 2, y + h / 2, X['den'], 2.5)
    return s
def dothi(fs, x0, x1, y0, y1, diem=(), chu=None, doc=(), mien=()):
    """đồ thị: fs = [(biểu thức theo x, nhãn, màu)]"""
    W, H = 420, 300; s = S(640, H + 24); px = lambda x: 110 + (x - x0) * W / (x1 - x0); py = lambda y: 12 + (y1 - y) * H / (y1 - y0); M = {k: getattr(math, k) for k in ('sin', 'cos', 'tan', 'sqrt', 'exp', 'log', 'pi', 'e')}
    bx = max(1, round((x1 - x0) / 10)); by = max(1, round((y1 - y0) / 8))
    for i in range(math.ceil(x0), math.floor(x1) + 1):
        s.duong(px(i), 12, px(i), 12 + H, '#e6ece8', 1)
        if i and i % bx == 0: s.chu(px(i), py(0) + 17, str(i).replace('-', '−'), 13)
    for i in range(math.ceil(y0), math.floor(y1) + 1):
        if i % by == 0: s.duong(110, py(i), 110 + W, py(i), '#e6ece8', 1)
        if i and i % by == 0: s.chu(px(0) - 7, py(i) + 5, str(i).replace('-', '−'), 13, a='end')
    if mien: s.da([(px(a), py(b)) for a, b in mien], NEN[3], X['la'], 1.5)
    s.mui(100, py(0), 118 + W + 6, py(0)); s.mui(px(0), 18 + H, px(0), 4); s.chu(114 + W + 14, py(0) + 18, 'x', 16, i=True); s.chu(px(0) + 14, 16, 'y', 16, i=True); s.chu(px(0) - 9, py(0) + 17, 'O', 14)
    for d in doc: s.duong(px(d), 12, px(d), 12 + H, X['xam'], 1.8, '6 5')
    for k, (f, nh, mau) in enumerate(fs):
        P, tr = [], []
        for i in range(401):
            x = x0 + (x1 - x0) * i / 400
            try: y = eval(f, {'__builtins__': {}}, dict(M, x=x, abs=abs))
            except Exception: y = None
            if y is None or isinstance(y, complex) or y > y1 + 1e-9 or y < y0 - 1e-9:
                if len(tr) > 1: P.append(tr)
                tr = []
            else: tr.append((px(x), min(12 + H, max(12, py(y)))))
        if len(tr) > 1: P.append(tr)
        for tr in P: s.da(tr, v=X[mau], d=3.4, mo=True)
        s.chu(632, 40 + 26 * k, nh, 16, X[mau], 'end', True)
    for x, y, t in diem:
        s.tron(px(x), py(y), 5, X['do'])
        if t: s.chu(px(x) + 9, py(y) - 9, t, 15, X['do'], 'start', True)
    return s
def hinhve(ds, h=230):
    """hình học tự do: danh sách ('d',x1,y1,x2,y2[,màu,nét]) đoạn; ('t',x,y,chữ[,màu]) chữ; ('o',x,y,r[,màu]) đường tròn; ('p',[(x,y)…][,màu]) đa giác; ('v',x,y,góc1,góc2[,r]) cung góc; ('c',x,y) điểm; ('g',x,y,góc) góc vuông"""
    s = S(640, h)
    for d in ds:
        k = d[0]
        if k == 'd': s.duong(*d[1:5], X[d[5]] if len(d) > 5 else X['den'], 3, d[6] if len(d) > 6 else '')
        elif k == 'm': s.mui(*d[1:5], X[d[5]] if len(d) > 5 else X['den'], 3)
        elif k == 't': s.chu(d[1], d[2], d[3], 18, X[d[4]] if len(d) > 4 else X['den'], b=True)
        elif k == 'o': s.tron(d[1], d[2], d[3], 'none', X[d[4]] if len(d) > 4 else X['lam'], 3)
        elif k == 'e': s.tron(d[1], d[2], d[3], 'none', X[d[6]] if len(d) > 6 else X['lam'], 3, d[4], d[7] if len(d) > 7 else '')
        elif k == 'p': s.da(d[1], NEN[d[3] if len(d) > 3 else 0], X[d[2]] if len(d) > 2 else X['lam'], 3)
        elif k == 'c': s.tron(d[1], d[2], 5, X['do'])
        elif k == 'v':
            a, b = math.radians(d[3]), math.radians(d[4]); r = d[5] if len(d) > 5 else 26; s.path('M%.1f %.1f A%d %d 0 %d 0 %.1f %.1f' % (d[1] + r * math.cos(a), d[2] - r * math.sin(a), r, r, 1 if abs(d[4] - d[3]) > 180 else 0, d[1] + r * math.cos(b), d[2] - r * math.sin(b)), 'none', X['cam'], 3)
        elif k == 'g':
            a = math.radians(d[3]); u, v = (math.cos(a) * 14, -math.sin(a) * 14), (math.cos(a + math.pi / 2) * 14, -math.sin(a + math.pi / 2) * 14); s.da([(d[1] + u[0], d[2] + u[1]), (d[1] + u[0] + v[0], d[2] + u[1] + v[1]), (d[1] + v[0], d[2] + v[1])], v=X['do'], d=2.2, mo=True)
    return s
cc = lambda t: re.split(r';(?! )', t)  # dấu ; có dấu cách theo sau là chữ thường, không ngăn phương án
P2 = lambda t: re.sub('；(?! )', '; ', t).replace('；', ';')
from fractions import Fraction as PS
from math import *
def so(v, ngoac=False):
    if isinstance(v, str): return v
    if isinstance(v, PS): s = str(v.numerator) if v.denominator == 1 else '%d/%d' % (v.numerator, v.denominator)
    elif isinstance(v, float): s = ('%.4f' % v).rstrip('0').rstrip('.').replace('.', ',')
    else: s = fmt(v).replace('−', '-')
    s = s.replace('-', '−'); return '(%s)' % s if ngoac and (v < 0 or '/' in s) else s
def tinh(x, G, E):
    try: c = compile(x.strip(), 'x', 'eval')
    except SyntaxError: return x  # phương án bằng chữ
    return so(eval(c, G, E))
def sinh(m, tn):
    """Y/Z n|biến|đề|đáp án|giải thích: sinh câu hỏi có đáp án do máy tính. Biến: a:-9..9 ; b:2,3,5 ; c:=a*b ; ?điều kiện. Trong đề: {biểu thức} hoặc {(biểu thức)} (thêm ngoặc khi âm)"""
    n, bien, de, da, gt = m.split('|'); kq, seen = [], set(); G = dict(globals())
    th = lambda s, E: re.sub(r'\{([^{}]+)\}', lambda q: so(eval(q.group(1), G, E), q.group(1)[0] == '('), s)
    for lan in range(4000):
        if len(kq) == int(n): break
        E = {}; ok = True
        for b in bien.split(' ; '):
            b = b.strip()
            if b[0] == '?': ok = eval(b[1:], G, E)
            elif ':=' in b: k, v = b.split(':=', 1); E[k.strip()] = eval(v, G, E)
            else:
                k, v = b.split(':', 1); u = re.match(r'^(-?\d+)\.\.(-?\d+)$', v.strip()); E[k.strip()] = R.randint(int(u[1]), int(u[2])) if u else eval(R.choice(v.split(',')), G, E)
            if not ok: break
        if not ok: continue
        cau = th(de, E); 
        if cau in seen: continue
        if tn:
            o = [th(x, E) if '{' in x else tinh(x, G, E) for x in cc(da)]
            if len(set(o)) < len(o): continue
            kq.append(mc(cau, o[0], o[1:], th(gt, E)))
        else:
            v = eval(da, G, E) if not da.startswith('{') else th(da, E); o = [so(v)]
            if isinstance(v, PS) and v.denominator != 1:
                f = float(v)
                if abs(f * 1000 - round(f * 1000)) < 1e-9: o.append(so(f))
            kq.append(sa(cau, o, th(gt, E)))
        seen.add(cau)
    assert len(kq) == int(n), 'không sinh đủ: ' + m
    return kq
KT = [0]
def kiem(a, i, m):
    if len(a) > i and a[i].strip(): KT[0] += 1; assert eval(a[i], globals()), 'KIỂM SAI: ' + m
MON = ['']
def tach(x):
    u = x.split('~') if '~' in x else re.split(r'(?<! )=(?! )', x); assert len(u) >= 3 and len(u[-1]) <= 6, 'thẻ sai: ' + x
    return P2(u[0]).strip(), P2(('~' if '~' in x else '=').join(u[1:-1])).strip(), u[-1].strip()
def lam(d, ten):
    K = [tach(x) for x in cc(d['K'][0])] if 'K' in d else []; ck = lambda i: K[i]; lt = []; hin = {}
    for i, l in d.get('D', []): c, t = l.rsplit('|', 1); hin.setdefault(i, []).append((eval(c, globals()), t))
    if K: kf = (the(K), 'Tóm tắt bằng hình: %s.' % ', '.join(k[0] for k in K[:6]))
    LL = [x.split('::') for x in d.get('L', [])]
    for i, x in enumerate(LL): lt.append((x[0], x[1].split('//'), hin.get(i, []) + hin.get(-1, []) * (i == 0)))
    if K: lt.append(('Ghi nhớ nhanh', ['**%s**: %s.' % (k[0], k[1]) for k in K], [kf]))
    if d.get('O'): o = d['O'][0].split('|'); b = [P2(x) for x in cc(o[1])]; lt[gan_nhat(o[0] + ' ' + o[1], lt)][2].append((qtrinh(b), '%s.' % o[0].rstrip(':.')))
    qs = []; ten_ = lambda k: k[0]
    for m in d.get('M', []): a = m.split('|'); kiem(a, 3, m); o = [P2(x) for x in cc(a[1])]; qs.append(mc(a[0], o[0], o[1:], a[2]))
    if len(K) >= 4:
        k = R.sample(K, len(K)); k = [x for i, x in enumerate(k) if x[1] not in [y[1] for y in k[:i]]][:5]
        if len(k) > 2: qs.append(match('Nối mỗi ý ở cột A với một ý ở cột B:', [(x[0], x[1]) for x in k], '; '.join('%s – %s' % (x[0], x[1]) for x in k) + '.'))
        if 'X' not in d:
            k = R.sample(K, 4); dg = [True, True, False, False]; R.shuffle(dg); ys, su = [], []
            for x, v in zip(k, dg):
                if v: ys.append(('%s: %s.' % (x[0], x[1]), True))
                else: z = R.choice([y for y in K if y[1] != x[1]]); ys.append(('%s: %s.' % (x[0], z[1]), False)); su.append('%s: %s' % (x[0], x[1]))
            qs.append(tf('Đúng hay sai?', ys, 'Sửa lại – ' + '; '.join(su) + '.'))
    for m in d.get('X', []): a = m.split('|'); qs.append(tf(a[0], [(P2(x)[:-2].strip(), x.endswith('+Đ')) for x in cc(a[1])], a[2]))
    for m in d.get('Z', []): qs += sinh(m, True)
    for m in d.get('Y', []): qs += sinh(m, False)
    for m in d.get('S', []): a = m.split('|'); kiem(a, 3, m); qs.append(sa(a[0], [x.strip() for x in a[1].split(' / ')], a[2]))
    for m in d.get('O', []): a = m.split('|'); qs.append(ord_('Sắp xếp theo đúng thứ tự – %s' % a[0], [P2(x) for x in cc(a[1])], a[2] if len(a) > 2 else 'Theo đúng trình tự trong bài.'))
    [kiem(x.split('|'), 3, x) for x in d.get('V', []) + d.get('X', [])]; vd = [(a[0], a[1].split('//'), a[2]) for a in (x.split('|') for x in d.get('V', []))]
    db = [('Dạng %d. %s' % (i + 1, a[0]), a[1].split('//')) for i, a in enumerate(x.split('|') for x in d.get('W', []))]
    if not db and MON[0] == 'toan': db = [('Dạng 1. Nhận biết khái niệm, công thức', ['Đối chiếu đề bài với định nghĩa, tính chất ở phần “Kiến thức trọng tâm”.', 'Loại dần các phương án vi phạm điều kiện của định nghĩa.']), ('Dạng 2. Tính toán theo công thức', ['Xác định dữ kiện đã cho và đại lượng cần tìm.', 'Chọn công thức phù hợp, thay số và tính cẩn thận.', 'Kiểm tra điều kiện, đơn vị rồi kết luận.'])]
    if not db: db = [('Dạng 1. Nhận biết, ghi nhớ kiến thức', ['Đọc kĩ câu hỏi, gạch chân từ khóa.', 'Nhớ lại các ý chính trong phần “Ghi nhớ nhanh”.']), ('Dạng 2. Vận dụng, giải thích hiện tượng thực tế', ['Xác định hiện tượng liên quan đến kiến thức nào của bài.', 'Dùng kiến thức đó để giải thích ngắn gọn, nêu ví dụ.'])]
    if not vd and K: a = K[0]; vd = [('Em hiểu thế nào về “%s”? Nêu một ví dụ.' % a[0], ['Nhớ lại: %s – %s.' % (a[0], a[1])], '%s: %s.' % (a[0], a[1]))]
    gn = d['G'][0].split('//') if 'G' in d else ['%s: %s.' % (k[0], k[1]) for k in K[:3]]
    tl = d['T'][0].split('|') if 'T' in d else None
    mt = d['A'][0].split('//') if 'A' in d else ['Nắm được: %s.' % '; '.join(x[0][0].lower() + x[0][1:] for x in LL[:3]), 'Vận dụng kiến thức của bài để trả lời câu hỏi, giải bài tập và giải thích tình huống thực tế.']
    return Bai(d['gt'], mt, lt, db, vd, gn, qs, (tl[0], tl[1].split('//'), [('Nêu đúng, đủ ý chính', 2), ('Trình bày rõ ràng, có dẫn chứng hoặc lập luận', 1)]) if tl else None)
def doc(files):
    F = {}; cur = None; f = None
    for fn in files:
        for ln, l in enumerate(open(fn, encoding='utf-8'), 1):
            l = l.rstrip('\n')
            if not l or l.startswith('#'): continue
            k, v = l[0], l[2:]
            if k == 'F': f = tuple((v + '|').split('|')[:2]); F.setdefault(f, {}); continue
            if k == 'B': n, gt = v.split('|', 1); cur = F[f].setdefault(n, dict(gt=gt, src='%s:%d' % (fn, ln))); continue
            if k == 'R': n, ng, gt = v.split('|'); F[f][n] = dict(gt=gt, on=ng.split(','), src='%s:%d' % (fn, ln)); continue
            if k == 'D': cur.setdefault('D', []).append((len(cur.get('L', [])) - 1, v)); continue
            cur.setdefault(k, []).append(v)
    return F
def on(d, B, ten):
    P = [B[n] for n in d['on']]; qs, seen = [], set(); L = [R.sample(p.qs, len(p.qs)) for p in P]
    for t in ('mc', 'tf', 'sa', 'match', 'mc', 'sa', 'ord', 'mc', 'tf', 'sa'):
        for j in range(len(L)):
            x = next((q for q in L[(len(qs) + j) % len(L)] if q['t'] == t and id(q) not in seen), None)
            if x: seen.add(id(x)); qs.append(x); break
    lt = [(ten[n], (p.lt[-1][1] if p.lt[-1][0] == 'Ghi nhớ nhanh' else p.gn)[:5], (p.lt[-1][2] if i < 3 else [])) for i, (n, p) in enumerate(zip(d['on'], P))]
    return Bai(d['gt'], ['Hệ thống hóa kiến thức: %s.' % '; '.join(ten[n][0].lower() + ten[n][1:] for n in d['on'][:5]), 'Vận dụng tổng hợp để trả lời câu hỏi, giải bài tập.'], lt, [('Dạng %d. %s' % (i + 1, ten[n]), p.db[0][1]) for i, (n, p) in enumerate(list(zip(d['on'], P))[:4])], [p.vd[0] for p in P[:3]], [p.gn[0] for p in P[:4]], qs[:9], next((p.tl for p in reversed(P) if p.tl), None))
if __name__ == '__main__':
    fs = [a for a in sys.argv[1:] if a.endswith('.txt')] or sorted(glob.glob('kt_*.txt')); tong = 0
    for (tep, sach), B in doc(fs).items():
        ten = {}; cur = None; dem = [0]; MON[0] = tep.split('-')[1]
        for l in open('%s/bai/%s.txt' % (ROOT, tep), encoding='utf-8'):
            if l.startswith('# '): cur = l.split('|')[-1].strip()
            sb, tb = khung.khoa(l, dem)
            if sb and (not sach or cur == sach): ten[sb] = tb
        ds = {}
        for n, d in B.items():
            R.seed(tep + sach + n)
            try: ds[n] = on(d, ds, ten) if 'on' in d else lam(d, ten.get(n))
            except Exception as e: print('LỖI', d['src'], tep, n, repr(e)); raise
        tong += len(ds)
        if 'thu' in sys.argv: print(tep, sach, len(ds), 'thiếu:', [n + ' ' + t for n, t in ten.items() if n not in ds][:80])
        else: ghi(tep, ds, sach=sach or None, dung=(lambda s: lambda n: s + 'b' + n)({'Vật lí': 'vl', 'Hóa học': 'hh', 'Sinh học': 'sh', 'Đạo đức': 'dd', 'Giáo dục': 'gd'}.get(' '.join(sach.split(' ')[:2]), 'ls' if re.match(r'Lịch sử \d', sach) else '')))
    print('tổng', tong, '| phép kiểm bằng máy:', KT[0])
