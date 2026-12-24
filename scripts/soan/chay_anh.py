"""Tạo bài Tiếng Anh từ dữ liệu anh_*.txt. Định dạng mỗi unit:
U lớp.unit|giới thiệu ; V từ=nghĩa=biểu tượng;… ; P hỏi ~ đáp = nghĩa;… ; L chữ|âm (lớp 1–2) ; G tên::ý//ý ; H ô|ô|ô::ví dụ
M câu|đúng;sai;sai;sai|giải thích ; F câu ___|đáp án / đáp án|giải thích ; O câu = nghĩa;… ; T đề|câu // câu"""
import sys, re
from khung import *
import khung
R = khung.R
KH = 'Ø (không dùng mạo từ)'
def the(ds, tieu=None):
    n = len(ds); c = 5 if n == 5 else 4 if n > 4 else n; r = math.ceil(n / c); w = 616 / c; h = 132; s = S(640, 18 + r * h + (30 if tieu else 0)); y0 = 10
    if tieu: s.chu(320, 30, tieu, 20, X['xanh'], b=True); y0 = 42
    for i, (t, m, e) in enumerate(ds):
        x, y = 12 + (i % c) * w, y0 + (i // c) * h; f = DAM[i % 6]; s.rect(x + 4, y, w - 8, h - 8, NEN[i % 6], f, 14); so = e.isdigit()
        if so: s.chu(x + w / 2, y + 54, e, 42, f, b=True)
        else: s.emo(x + w / 2, y + 36, e, 44)
        k = lambda t, m: min(m, (w - 18) / max(1, len(t)) * 1.85); s.chu(x + w / 2, y + 86, t, round(k(t, 19), 1), f, b=True)
        t2 = m
        if len(m) > 17 and ' ' in m:
            q = m.split(' '); a = ''; 
            while q and len(a) + len(q[0]) < len(m) * .56: a += (' ' if a else '') + q.pop(0)
            b = ' '.join(q); z = round(k(max(a, b, key=len), 14), 1); s.chu(x + w / 2, y + 102, a, z); s.chu(x + w / 2, y + 116, b, z)
        else: s.chu(x + w / 2, y + 108, m, round(k(m, 14.5), 1))
    return s
def hoithoai(ps):
    s = S(640, 16 + 108 * len(ps)); mat = ['👧', '👦', '🧒', '👩']
    for i, (a, b, _) in enumerate(ps):
        y = 12 + 108 * i
        for t, x, yy, f, trai, e in ((a, 66, y, 0, True, mat[(2 * i) % 4]), (b, 574, y + 50, 1, False, mat[(2 * i + 1) % 4])):
            w = min(470, 26 + len(t) * 9.6); z = min(18, 440 / max(1, len(t)) * 1.9); s.emo(34 if trai else 606, yy + 24, e, 40); x0 = 66 if trai else 574 - w; s.rect(x0, yy + 2, w, 40, NEN[f], DAM[f], 14); s.da([(66, yy + 16), (56, yy + 24), (66, yy + 30)] if trai else [(574, yy + 16), (584, yy + 24), (574, yy + 30)], DAM[f], DAM[f], 1); s.chu(x0 + w / 2, yy + 28, t, round(z, 1), DAM[f], b=True)
    return s
def congthuc(o, vd):
    s = S(640, 132); n = len(o); L = [max(3, len(x)) for x in o]; T = 600 - 10 * (n - 1); W = [T * l / sum(L) for l in L]; x = 20
    for i, t in enumerate(o): s.rect(x, 16, W[i], 56, NEN[i % 6], DAM[i % 6], 12); s.chu(x + W[i] / 2, 51, t, round(min(20, W[i] / max(1, len(t)) * 1.8), 1), DAM[i % 6], b=True); x += W[i] + 10
    s.chu(320, 110, vd, round(min(18, 610 / len(vd) * 1.9), 1), X['den'], i=True); return s
def tach(c):
    w = c.split(' ')
    while len(w) > 7:
        k = min(range(len(w) - 1), key=lambda i: len(w[i]) + len(w[i + 1])); w[k:k + 2] = [w[k] + ' ' + w[k + 1]]
    return w
def doi(o): return KH if o == 'x' else o
def lam(g, u, d):
    V = [tuple(x.split('=')) for x in d['V'][0].split(';')]; O = [x.split(' = ') for x in ';'.join(d['O']).split(';')]; ten = d['ten']; tieu = g <= 5
    P = [re.match(r'(.+?) ~ (.+) = (.+)', x).groups() for x in d.get('P', [''])[0].split(';') if x]; G = [x.split('::') for x in d.get('G', [])]
    H = d.get('H', [None])[0]; M = [x.split('|') for x in d.get('M', [])]; F = [x.split('|') for x in d.get('F', [])]; lt = []
    lt.append(('Từ vựng (Vocabulary)', ['**%s**: %s' % (a, b) for a, b, _ in V], [(the(V), 'Từ vựng Unit %d: %s.' % (u, ten))]))
    if P: lt.append(('Mẫu câu (Sentence patterns)', ['**%s** – %s (%s)' % (a, b, c.strip().rstrip('.')) for a, b, c in P], [(hoithoai(P), 'Luyện nói theo cặp với mẫu câu của bài.')]))
    if 'L' in d: c, m = d['L'][0].split('|'); lt.append(('Phát âm (Phonics): chữ %s' % c, [m[0].upper() + m[1:] + '.', 'Nghe và nhắc lại nhiều lần, chỉ tay vào chữ cái đầu của từ khi đọc.']))
    for i, x in enumerate(G):
        f = []
        if i == 0 and H: a, b = H.split('::'); f = [(congthuc(a.split('|'), b), 'Công thức và ví dụ: %s' % b)]
        lt.append(('Ngữ pháp: ' + x[0] if i == 0 or len(G) < 4 else x[0], x[1].split('//'), f))
    qs = []; p = R.sample(V, min(len(V), 5)); a = p[0]; sai = [x[1] for x in V if x[1] != a[1]]; vr = lambda n: R.sample([x for x in V], min(n, len(V)))
    if tieu: qs.append(mc('“%s” có nghĩa là gì?' % a[0], a[1], R.sample(sai, 3), '%s = %s.' % (a[0], a[1]), (the([(a[0], '?', a[2])]), 'Nhìn hình đoán nghĩa.') if g <= 2 else None))
    else: qs.append(mc('Từ nào có nghĩa là “%s”?' % a[1], a[0], R.sample([x[0] for x in V if x[0] != a[0]], 3), '%s = %s.' % (a[0], a[1])))
    for m in M:
        o = [doi(x) for x in m[1].split(';')]; qs.append(mc(m[0].replace('______', '______'), o[0], o[1:], m[2]))
    qs.append(match('Nối từ tiếng Anh với nghĩa tiếng Việt:', [(x[0], x[1]) for x in p[:5 if not tieu else 4]], '; '.join('%s = %s' % (x[0], x[1]) for x in p[:5 if not tieu else 4]) + '.'))
    k = vr(4); dung = [True, True, False, False]; R.shuffle(dung); y = []; sua = []; ng = {}
    for (w, n, _), v in zip(k, dung):
        if v: y.append(('“%s” nghĩa là “%s”.' % (w, n), True))
        else: z = R.choice([q for q in V if q[1] != n and q not in k] or [q for q in V if q[1] != n]); y.append(('“%s” nghĩa là “%s”.' % (w, z[1]), False)); sua.append('%s = %s' % (w, n))
    qs.append(tf('Đúng hay sai?', y, 'Sửa lại: ' + '; '.join(sua) + '.'))
    for f in F: qs.append(sa('Điền vào chỗ trống: ' + f[0], [x.strip() for x in f[1].split('/')], f[2]))
    if len(F) < 2:
        w = R.choice([x for x in V if re.fullmatch(r"[a-z\-]+( [a-z\-]+)?", x[0]) and x[0] != a[0]] or [V[1]]); t = w[0]; e = '_'.join([]) ; goi = ' '.join(c if i in (0, len(t) - 1) or c in ' -' else '_' for i, c in enumerate(t)) if len(t) > 3 else t[0] + ' _' * (len(t) - 1); qs.append(sa('Viết từ tiếng Anh có nghĩa “%s”: %s' % (w[1], goi), t, '%s = %s.' % (w[0], w[1])))
    for c, n in O:
        t = tach(c.strip())
        if len(t) > 2: qs.append(ord_('Sắp xếp các từ thành câu có nghĩa “%s”:' % n.strip(), t, c.strip()))
    if g <= 2 and P: qs.append(mc('Chọn câu trả lời phù hợp: “%s”' % P[0][0], P[0][1], [x for x in ('I\'m seven years old.', 'Goodbye.', 'Good night.', 'Thank you.') if x != P[0][1]][:3], P[0][2]))
    vd = [('Đặt câu với từ **%s** (%s).' % (V[0][0], V[0][1]) if tieu and not F else 'Hoàn thành câu: %s' % F[0][0], ['Chọn mẫu câu của bài: %s' % (P[0][1] if P else ''), 'Thay từ vựng vào mẫu câu.'] if tieu and not F else ['Đọc cả câu để hiểu nghĩa và xác định loại từ, thì cần điền.', F[0][2]], O[0][0].strip() if tieu and not F else re.sub(r'(\*\*) \([^)]*\)', r'\1', re.sub(r' \([^()]*\)$', '', F[0][0]).replace('______', '**' + F[0][1].split('/')[0].strip() + '**')))]
    if H: a, b = H.split('::'); vd.append(('Phân tích cấu trúc câu: %s' % b, ['Đối chiếu với công thức: %s.' % ' + '.join(x.strip(' ,') for x in a.split('|') if x.strip()), 'Xác định từng thành phần trong câu ví dụ rồi đặt một câu tương tự.'], b))
    else: vd.append(('Dịch sang tiếng Anh: “%s”' % O[-1][1].strip(), ['Xác định mẫu câu cần dùng.', 'Ghép từ theo đúng trật tự tiếng Anh, viết hoa đầu câu, thêm dấu câu.'], O[-1][0].strip()))
    gn = (['Học từ vựng bằng cách nhìn hình, nói to và chỉ vào đồ vật thật.', 'Luyện mẫu câu với bạn: một người hỏi, một người trả lời.', 'Viết hoa chữ cái đầu câu và tên riêng; câu hỏi kết thúc bằng dấu “?”.'] if tieu else [re.sub(r'\*\*', '', x[1].split('//')[0]) for x in G[:2]] + ['Học từ vựng theo cụm và đặt câu của riêng mình để nhớ lâu.'])
    T = d.get('T', ['Tập nói và viết lại 2 câu theo mẫu của bài.|%s // %s' % (O[0][0].strip(), P[0][1] if P else '')])[0].split('|')
    de = [('Dạng 1. Nối từ với nghĩa, nhìn hình đoán từ', ['Đọc to từ, nhớ hình ảnh đi kèm.', 'Loại trừ các từ đã biết chắc.']), ('Dạng 2. Hỏi và trả lời theo mẫu câu', ['Nhìn từ để hỏi (What, Where, How…) để biết câu hỏi về điều gì.', 'Trả lời đúng mẫu, đổi từ vựng cho phù hợp.']), ('Dạng 3. Sắp xếp từ thành câu', ['Tìm từ viết hoa để đặt đầu câu.', 'Câu kể: chủ ngữ – động từ – phần còn lại; câu hỏi: từ để hỏi – trợ động từ – chủ ngữ.'])] if tieu else [('Dạng 1. Chia động từ, điền từ theo ngữ pháp', ['Tìm dấu hiệu nhận biết (trạng từ, liên từ, cấu trúc).', 'Áp dụng công thức: %s.' % (re.sub(r'\*\*', '', G[0][1].split('//')[0]).rstrip('.')), 'Kiểm tra sự hòa hợp giữa chủ ngữ và động từ.']), ('Dạng 2. Chọn từ vựng đúng ngữ cảnh', ['Đọc cả câu, đoán nghĩa của chỗ trống.', 'Xác định từ loại cần điền (danh từ, động từ, tính từ).']), ('Dạng 3. Sắp xếp câu, viết lại câu', ['Xác định chủ ngữ, động từ chính.', 'Đặt trạng từ, giới từ đúng vị trí.']), ('Dạng 4. Viết đoạn văn', ['Lập dàn ý: mở đoạn – 2 đến 3 ý chính – kết đoạn.', 'Dùng từ nối: first, second, however, in conclusion.', 'Soát lỗi chính tả, thì và dấu câu.'])]
    return Bai(d['gt'], ['Nhớ và dùng được từ vựng về chủ đề “%s”.' % ten, 'Sử dụng được mẫu câu của bài trong giao tiếp.' if tieu else 'Nắm được: %s.' % '; '.join(x[0][0].lower() + x[0][1:] if not re.match(r'[A-Z][a-z]* ?/', x[0]) and x[0][:3] != 'Yes' else x[0] for x in G), 'Viết được câu, đoạn ngắn theo chủ đề.' if tieu else 'Viết được đoạn văn theo chủ đề với từ vựng và ngữ pháp của bài.'], lt, de, vd, gn, qs,
        (T[0], [x.strip() for x in T[1].split('//') if x.strip()], [('Đúng yêu cầu, đủ ý', 2), ('Dùng đúng từ vựng, mẫu câu, ngữ pháp', 2), ('Đúng chính tả, dấu câu', 1)]))
if __name__ == '__main__':
    U = {}; cur = None
    for f in ('anh_tieuhoc.txt', 'anh_thcs.txt', 'anh_thpt.txt'):
        for l in open(f, encoding='utf-8'):
            l = l.rstrip('\n')
            if not l: continue
            k, v = l[0], l[2:]
            if k == 'U': a, gt = v.split('|', 1); g, u = map(int, a.split('.')); cur = U.setdefault(g, {}).setdefault(u, dict(gt=gt))
            else: cur.setdefault(k, []).append(v)
    for g in sorted(U):
        ten = dict((int(a), b.strip()) for a, b in re.findall(r'^### Unit (\d+)\. (.*)$', open('%s/bai/%d-anh.txt' % (ROOT, g), encoding='utf-8').read(), re.M)); ds = {}
        for u in sorted(U[g]):
            U[g][u]['ten'] = ten[u]; R.seed(g * 100 + u)
            try: ds[str(u)] = lam(g, u, U[g][u])
            except Exception as e: print('LỖI', g, u, repr(e)); raise
        if 'thu' not in sys.argv: ghi('%d-anh' % g, ds, dung=lambda n: 'u' + n)
        else: print(g, len(ds))
