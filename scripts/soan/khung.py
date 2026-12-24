"""Khung soạn bài tự động cho Bảng Xanh.
- Bai: một bài học (giới thiệu, mục tiêu, lý thuyết, dạng bài, ví dụ, ghi nhớ, luyện tập, tự luận) -> văn bản đúng định dạng HUONG-DAN.md
- S: vẽ hình SVG nhẹ, chữ tiếng Việt; hình đồ vật dùng biểu tượng cảm xúc của thiết bị người xem
- ghi(): chèn bài vào noi-dung/bai/<lớp-môn>.txt. Chỉ ghi vào bài còn trống hoặc bài do chính bộ soạn này tạo (có dòng // @soan)."""
import os, re, math, random
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'noi-dung')
X = dict(xanh='#1f5640', vang='#e8b440', lam='#2f6fde', do='#c93a58', ngoc='#0b879a', la='#55891b', cam='#d9822b', tim='#7a4cc2',
         xam='#6b7a72', den='#1b2620', nhat='#eef4f0', nlam='#dfe9fc', ndo='#fbe3e8', nvang='#fdf1d3', nla='#e4f1d3', ntim='#ece3f9', ngocn='#daf1f4')
NEN = ['#dfe9fc', '#fdf1d3', '#fbe3e8', '#e4f1d3', '#ece3f9', '#daf1f4']
DAM = ['#2f6fde', '#bd7a12', '#c93a58', '#55891b', '#7a4cc2', '#0b879a']


def esc(t):
    return str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def dep(t, c):
    """chữ trong hình: vectơ (gạch trên), chỉ số dưới a_b, số mũ x^(…)"""
    t = esc(t); t = re.sub(r"((?:[A-Z]'?){2}|[A-Za-z0]'?)\u20D7", r'<tspan text-decoration="overline">\1</tspan>', t)
    d = c * .28; cs = lambda s, h: '<tspan dy="%.1f" font-size="%.1f">%s</tspan><tspan dy="%.1f">\u200b</tspan>' % (h, c * .74, s, -h)
    t = re.sub(r'(?<=[\w°])_([^\W_]+)', lambda m: cs(m[1], d), t); return re.sub(r'\^\(([^)]+)\)', lambda m: cs(m[1], -d * 1.3), t)


class S:
    def __init__(s, w=640, h=300, nen='#ffffff'):
        s.w, s.h, s.o = w, h, ['<rect width="%d" height="%d" rx="16" fill="%s"/>' % (w, h, nen)]

    def add(s, t): s.o.append(t); return s
    def rect(s, x, y, w, h, f='none', v='none', r=0, d=2, k=''):
        return s.add('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%s" fill="%s" stroke="%s" stroke-width="%s"%s/>' % (x, y, w, h, r, f, v, d, ' stroke-dasharray="%s"' % k if k else ''))
    def tron(s, x, y, r, f='none', v='none', d=2, ry=None, k=''):
        return s.add('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s" stroke="%s" stroke-width="%s"%s/>' % (x, y, r, ry or r, f, v, d, ' stroke-dasharray="%s"' % k if k else ''))
    def duong(s, x1, y1, x2, y2, v='#1b2620', d=2.5, k=''):
        return s.add('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%s" stroke-linecap="round"%s/>' % (x1, y1, x2, y2, v, d, ' stroke-dasharray="%s"' % k if k else ''))
    def da(s, pts, f='none', v='#1b2620', d=2.5, mo=False, k=''):
        return s.add('<poly%s points="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"%s/>' % ('line' if mo else 'gon', ' '.join('%.1f,%.1f' % p for p in pts), f, v, d, ' stroke-dasharray="%s"' % k if k else ''))
    def path(s, p, f='none', v='#1b2620', d=2.5, k=''):
        return s.add('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linecap="round"%s/>' % (p, f, v, d, ' stroke-dasharray="%s"' % k if k else ''))
    def chu(s, x, y, t, c=20, f='#1b2620', a='middle', b=False, i=False, ph=None):
        return s.add('<text x="%.1f" y="%.1f" font-size="%s" fill="%s" text-anchor="%s"%s%s font-family="%s">%s</text>' % (x, y, c, f, a, ' font-weight="700"' if b else '', ' font-style="italic"' if i else '', ph or "'Be Vietnam Pro',Arial,sans-serif", dep(t, float(c))))
    def emo(s, x, y, e, c=40):  # x, y: tâm
        return s.add('<text x="%.1f" y="%.1f" font-size="%s" text-anchor="middle" font-family="\'Apple Color Emoji\',\'Segoe UI Emoji\',\'Noto Color Emoji\',sans-serif">%s</text>' % (x, y + c * .35, c, e))
    def mui(s, x1, y1, x2, y2, v='#1b2620', d=2.5):
        s.duong(x1, y1, x2, y2, v, d); g = math.atan2(y2 - y1, x2 - x1)
        return s.da([(x2, y2)] + [(x2 - 11 * math.cos(g + t), y2 - 11 * math.sin(g + t)) for t in (.45, -.45)], v, v, 1)
    def svg(s):
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">%s</svg>' % (s.w, s.h, s.w, s.h, ''.join(s.o))


def fmt(n):
    s, _, le = str(abs(n)).partition('.'); p = []
    while len(s) > 3: p.insert(0, s[-3:]); s = s[:-3]
    return ('−' if n < 0 else '') + ' '.join([s] + p) + (',' + le if le.strip('0') else '')


class Bai:
    """lt: [(tên mục, [ý], [(S, chú thích)])]; db: [(tên, [bước])]; vd: [(đề, [bước], kết luận[, (S, chú thích)])];
    qs: danh sách câu hỏi tạo bằng mc/tf/sa/ord_/match; tl: (đề, [mẫu], [(tiêu chí, điểm)])"""
    def __init__(b, gt, mt, lt, db, vd, gn, qs, tl=None):
        b.gt, b.mt, b.lt, b.db, b.vd, b.gn, b.qs, b.tl = gt, mt, lt, db, vd, gn, qs, tl

    def txt(b, kho, ten):
        L = ['// @soan', '> ' + b.gt]; n = [0]
        def hinh(f):
            n[0] += 1; fn = '%s/%s-%d.svg' % (kho, ten, n[0])
            p = os.path.join(ROOT, 'hinh', fn); os.makedirs(os.path.dirname(p), exist_ok=True)
            open(p, 'w', encoding='utf-8').write(f[0].svg()); L.append('HINH: %s | %s' % (fn, f[1]))
        L += ['MT: ' + m for m in b.mt]
        for i, t in enumerate(b.lt):
            L.append('LT: %d. %s' % (i + 1, t[0])); L += ['- ' + p for p in t[1]]
            for f in (t[2] if len(t) > 2 else []): hinh(f)
        for i, d in enumerate(b.db): L.append('DB: ' + d[0]); L += ['- ' + p for p in d[1]]
        for v in b.vd:
            L.append('VD: ' + v[0])
            if len(v) > 3 and v[3]: hinh(v[3])
            L += ['B: ' + p for p in v[1]]; L.append('KQ: ' + v[2])
        L += ['GN: ' + g for g in b.gn]
        for q in b.qs:
            L.append('Q: %s | %s' % (q['t'], q['q']))
            if q.get('img'): hinh(q['img'])
            if q['t'] == 'mc': L += ['%s) %s%s' % ('ABCD'[i], o, ' *' if i == q['a'] else '') for i, o in enumerate(q['o'])]
            elif q['t'] == 'tf': L += ['%s) %s | %s' % ('abcd'[i], o, 'Đ' if v else 'S') for i, (o, v) in enumerate(q['o'])]
            elif q['t'] == 'sa': L.append('ANS: ' + ' || '.join(q['a']))
            elif q['t'] == 'ord': L += ['%d) %s' % (i + 1, o) for i, o in enumerate(q['o'])]
            else: L += ['%d) %s | %s' % (i + 1, o, r) for i, (o, r) in enumerate(q['o'])]
            L.append('E: ' + q['e'])
        if b.tl:
            L.append('TL: ' + b.tl[0]); L += ['MAU: ' + m for m in b.tl[1]]; L += ['TC: %s | %s' % (c, p) for c, p in b.tl[2]]
        return [re.sub(r'\s*\n\s*', ' ', l) for l in L]


R = random.Random(1)
def mc(q, dung, sai, e, img=None, giu=False):
    dung = str(dung); s = []
    for x in map(str, sai):
        if x != dung and x not in s: s.append(x)
    assert len(s) >= 2, ('thiếu phương án nhiễu', q, dung, sai)
    s = s[:3]; k = R.randrange(len(s) + 1); o = s[:]; o.insert(k, dung)
    return dict(t='mc', q=q, o=o, a=k, e=e, img=img)
def tf(q, o, e, img=None):
    assert len(o) == 4, q
    assert any(v for _, v in o) and not all(v for _, v in o), ('tf một chiều', q)
    return dict(t='tf', q=q, o=o, e=e, img=img)
def sa(q, a, e, img=None):
    return dict(t='sa', q=q, a=[str(x) for x in (a if isinstance(a, (list, tuple)) else [a])], e=e, img=img)
def ord_(q, o, e, img=None):
    assert 3 <= len(o) <= 7, q
    return dict(t='ord', q=q, o=[str(x) for x in o], e=e, img=img)
def match(q, o, e, img=None):
    r = [str(y) for _, y in o]; assert 3 <= len(o) <= 6 and len(set(r)) == len(r) and len({str(x) for x, _ in o}) == len(o), ('nối cột trùng vế', q, o)
    return dict(t='match', q=q, o=[(str(x), str(y)) for x, y in o], e=e, img=img)
def gan(n, k=3, lo=0, buoc=(1, 2, 10, 5, 3)):
    """k số gần n, khác n, để làm phương án nhiễu"""
    c = [n + d * s for d in buoc for s in (1, -1) if n + d * s >= lo]; R.shuffle(c); o = []
    for x in c:
        if x not in o and x != n: o.append(x)
    return o[:k]


def khoa(l, dem):
    """khóa của dòng tiêu đề bài: số bài; "t1", "t2"… cho Chủ đề/Chuyên đề không đánh số (theo thứ tự trong tệp); "c2" cho Chuyên đề 2"""
    if l.startswith('## '): dem[1:] = ['d'] if l.startswith('## Địa lí:') else []   # sách Lịch sử và Địa lí: bài Địa lí đánh số lại từ 1 -> khóa d1, d2…
    elif l.startswith('# '): dem[1:] = []
    m = re.match(r'^### (?:Bài|Unit|Chủ đề|Tiết) (\S+?)[.:]\s*(.*)$', l)
    if m: return ''.join(dem[1:]) + m.group(1), m.group(2).strip()
    m = re.match(r'^### (?:Chủ đề|Chuyên đề)\. (.*)$', l)
    if m: dem[0] += 1; return 't%d' % dem[0], m.group(1).strip()
    m = re.match(r'^### Chuyên đề (\d+)\. (.*)$', l)
    return ('c' + m.group(1), m.group(2).strip()) if m else (None, None)
def ghi(tep, bai, dung=None, sach=None):
    """bai: {số bài (chuỗi) hoặc nguyên văn tên bài: Bai}; dung(so) nếu cần tên tệp hình riêng"""
    p = os.path.join(ROOT, 'bai', tep + '.txt'); lines = open(p, encoding='utf-8').read().split('\n'); n = bo = 0; cur = None
    out = []; i = 0; con = dict(bai); dem = [0]
    while i < len(lines):
        l = lines[i]; out.append(l); i += 1
        if l.startswith('# '): cur = l.split('|')[-1].strip()
        so = khoa(l, dem)[0]
        if not so or (sach and cur != sach) or so not in con: continue
        j = i
        while j < len(lines) and not re.match(r'^#{1,3} ', lines[j]): j += 1
        body = [x for x in lines[i:j] if x.strip()]
        k = con.pop(so)
        if body and not body[0].startswith('// @soan'): bo += 1; continue
        out += k.txt(tep, (dung(so) if dung else 'b' + so)) + ['']; i = j; n += 1
    if con: raise SystemExit('Không thấy bài %s trong %s' % (list(con), tep))
    open(p + '.tmp', 'w', encoding='utf-8').write('\n'.join(out)); os.replace(p + '.tmp', p)
    print('%s: ghi %d bài, giữ nguyên %d bài soạn tay' % (tep, n, bo))
