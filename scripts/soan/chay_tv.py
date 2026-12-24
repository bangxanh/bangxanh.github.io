"""Tạo bài Tiếng Việt từ tv<lớp>.txt. Mỗi dòng:
số|nội dung chính|từ=nghĩa=hình;…|đoạn đọc (tự biên soạn)|câu hỏi>đúng;sai;sai;sai|câu hỏi ngắn>đáp án / đáp án|mã luyện từ|loại viết~đề viết
Lớp 1 (tv1.txt): mã luyện từ là các vần ôn, ví dụ "oan,ương"."""
import sys, re
import khung
from khung import *
from ve_toan import bang
from chay_kien_thuc import the, tach, cc, P2
from tv_ngan_hang import *
R = khung.R
hoa1 = lambda t: t[:1].upper() + t[1:]
LOP = [0]
def dau(ten): return '(%s)' % ten
def q_pl(T, k, seen):
    """k câu hỏi phân loại, không lặp trong bài"""
    L = T['loai']; C = list(L); qs = []; q3 = len(C) >= 3; cau = T['dem'] is None and len(L[C[0]][0]) > 12
    ng = lambda c, n: R.sample([w for d in C if d != c for w in L[d]], n)
    f = lambda w: w
    def chon():
        c = R.choice(C); w = R.choice(L[c]); return mc(T['hoi'] % c, f(w), ng(c, 3), T['pb'] % (w.rstrip('.') if False else w, c))
    def loaitru():
        c = R.choice([c for c in C if len(L[c]) >= 3]); d = R.choice([x for x in C if x != c]); w = R.choice(L[d]); return mc(T['kh'] % c, w, R.sample(L[c], 3), T['pb'] % (w, d))
    def ds():
        y = []; su = []
        for v in R.sample([True, True, False, False], 4):
            c = R.choice(C); w = R.choice([x for x in L[c] if x not in [z[2] for z in y]])
            if v: y.append((T['pb'] % (w, c), True, w))
            else: d = R.choice([x for x in C if x != c]); y.append((T['pb'] % (w, d), False, w)); su.append('“%s” – %s' % (w, c))
        return tf('Đúng hay sai?', [(a, b) for a, b, _ in y], 'Sửa lại: ' + '; '.join(su) + '.')
    def dem():
        c = R.choice(C); n = R.randint(2, 4); a = R.sample(L[c], n); b = a + ng(c, 6 - n); R.shuffle(b); return sa(T['dem'] % ((c, ', '.join(b)) if T['dem'].index('%s') < T['dem'].rindex('%s') else ()), n, 'Đó là: %s.' % ', '.join(x for x in b if x in a))
    def noi():
        o = [(R.choice(L[c]), c) for c in R.sample(C, min(4, len(C)))]; return match('Nối mỗi từ ngữ, câu với nhóm thích hợp:', o, '; '.join('%s – %s' % x for x in o) + '.')
    kieu = [chon, ds, loaitru, noi if q3 else chon] if T['dem'] is None else [chon, dem, ds, noi if q3 else loaitru]
    for g in kieu[:k]: qs.append(g())
    c = {x: R.sample(L[x], min(2 if cau else 3, len(L[x]))) for x in C}
    if cau: im = bang(['Nhóm', 'Ví dụ'], [[hoa1(re.sub('câu (có|không) sử dụng ', lambda m: 'có ' if m.group(1) == 'có' else 'không có ', re.sub('câu (có|không có) hình ảnh ', r'\1 ', x))), min(L[x], key=len) + {'dấu chấm': '.', 'dấu chấm hỏi': '?', 'dấu chấm than': '!'}.get(x, '')] for x in C], rong=[210, 390], co=16)
    elif len(C) > 3: im = bang(['Nhóm', 'Ví dụ'], [[hoa1(x), '; '.join(y.replace(', …', '').rstrip('.') for y in sorted(c[x], key=len)[:2])] for x in C], rong=[230, 370], co=16)
    else: im = bang([hoa1(x) for x in C], [[c[x][i].replace('**', '') for x in C] for i in range(min(map(len, c.values())))], co=17)
    return qs, im
def q_cp(T, k, seen):
    P = R.sample(T['cap'], len(T['cap'])); qs = []; ng = lambda a: [z for p in P if p != a for z in p]
    a = P[0]; qs.append(mc('Từ nào %s “%s”?' % (T['nhan'], a[0]), a[1], R.sample([z for z in ng(a)], 3), '%s – %s.' % (a[0], a[1])))
    o = P[1:5]; qs.append(match('Nối mỗi từ ở cột A với từ %s nó ở cột B:' % T['nhan'], [(x, y) for x, y in o], '; '.join('%s – %s' % (x, y) for x, y in o) + '.'))
    y = []; b = P[5:9]
    for i, v in enumerate(R.sample([True, True, False, False], 4)): y.append(('“%s” %s “%s”.' % (b[i][0], T['nhan'], b[i][1] if v else b[(i + 1) % 4][1]), v))
    qs.append(tf('Đúng hay sai?', y, 'Các cặp đúng: ' + '; '.join('%s – %s' % tuple(x) for x in b) + '.'))
    a = P[9]; qs.append(mc('Cặp từ nào %s nhau?' % ('có nghĩa giống' if 'giống' in T['nhan'] else 'có nghĩa trái ngược'), '%s – %s' % tuple(a), ['%s – %s' % (P[i][0], P[i + 1][1]) for i in (1, 3, 6)], '%s – %s.' % tuple(a)))
    return qs[:k], bang(['Từ', T['ten']], [list(x) for x in P[:4]], co=18)
def q_ct(T, k, seen):
    P = R.sample(T['cap'], len(T['cap'])); qs = [mc('Từ ngữ nào viết đúng chính tả?', P[0][0], [P[i][1] for i in (1, 2, 3)], 'Viết đúng: %s.' % ', '.join(P[i][0] for i in range(4)))]
    y = [('“%s” viết đúng chính tả.' % P[4 + i][0 if v else 1], v) for i, v in enumerate(R.sample([True, True, False, False], 4))]; qs.append(tf('Đúng hay sai?', y, 'Viết đúng: %s.' % ', '.join(P[4 + i][0] for i in range(4))))
    a = P[8]; qs.append(sa('Viết lại cho đúng chính tả: “%s”.' % a[1], a[0], 'Viết đúng: %s.' % a[0]) if a[0].lower() != a[1].lower() else mc('Trong các cách viết sau, cách nào đúng?', a[0], [a[1], a[0].lower(), a[0].upper() if a[1] == a[0].lower() else a[0][0].lower() + a[0][1:]], 'Viết đúng: %s.' % a[0])); qs.append(mc('Từ ngữ nào viết **sai** chính tả?', P[9][1], [P[i][0] for i in (0, 5, 6)], 'Phải viết: %s.' % P[9][0]))
    return qs[:k], bang(['Viết đúng', 'Không viết'], [list(x) for x in P[:4]], co=18)
DEM = {}
def q_ch(T, k, ma):
    n = len(T['ds']); s = DEM.get(ma, 0); DEM[ma] = s + k; qs = []
    for i in range(min(k, n)):
        x = T['ds'][(s + i) % n]; qs.append(mc(x[1], x[2][0], x[2][1:], x[3]) if x[0] == 'm' else sa(x[1], [z.strip() for z in x[2].split(' / ')], x[3]))
    return qs, bang(*T['bang'], rong=[250, 350] if len(T['bang'][0]) == 2 else None, co=16)
def luyen(ma, k=4):
    for D, g in ((PL, q_pl), (CP, q_cp), (CT, q_ct)):
        if ma in D: q, im = g(D[ma], k, None); return D[ma], q, im
    q, im = q_ch(CH[ma], k, ma); return CH[ma], q, im
def cau(t): return [x.strip() for x in re.findall(r'[^.!?…]+(?:[.!?…]+[”"]?)', t)]
MO = ['Hôm nay em đến với bài đọc “%s”. Đọc thật diễn cảm và tìm điều thú vị nhé!', 'Mở trang sách, cùng khám phá “%s” – một bài đọc của chủ điểm “%s”.', 'Bài đọc “%s” đang chờ em. Đọc xong, em hãy thử kể lại cho người thân nghe!', 'Chủ điểm “%s” gửi tới em bài đọc “%s”. Cùng đọc, hiểu và luyện tập nào!']
CACH = {'ke': 'kể'}
def bai(n, ten, cd, f):
    nd, tu, doan, h1, h2, ma, viet = f; lop = LOP[0]; K = [tach(x) for x in cc(tu)]; m = MO[int(n) % 4]
    gt = m % ((ten, cd) if int(n) % 4 == 1 else (cd, ten) if int(n) % 4 == 3 else ten); C = cau(doan)
    a, b = h1.split('>'); o = [P2(x) for x in cc(b)]; assert len(o) >= 3, ('thiếu phương án', n, h1); qs = [mc('Đọc đoạn “Đọc thêm” và cho biết: %s' % a, o[0], o[1:], 'Xem lại đoạn đọc thêm trong bài.')]
    a, b = h2.split('>'); qs.append(sa('Theo đoạn “Đọc thêm”: %s' % a, [x.strip() for x in b.split(' / ')], 'Xem lại đoạn đọc thêm trong bài.'))
    if len({k[1] for k in K}) == len(K) >= 3: qs.append(match('Nối từ ngữ với nghĩa hoặc gợi ý thích hợp:', [(k[0], k[1]) for k in R.sample(K, len(K))], '; '.join('%s: %s' % k[:2] for k in K) + '.'))
    if len(C) >= 3: qs.append(ord_('Sắp xếp các câu theo đúng thứ tự trong đoạn “Đọc thêm”:', C[:6], 'Đọc lại đoạn văn để kiểm tra trình tự.'))
    loai, de = viet.split('~', 1); ten_v, buoc = VI[loai]
    lt = [('Nội dung chính', [nd, 'Khi đọc: đọc đúng, ngắt nghỉ hợp lí ở dấu câu; nhấn giọng ở từ ngữ gợi tả, gợi cảm%s.' % ('' if lop < 3 else '; phân biệt lời người dẫn chuyện và lời nhân vật')]),
          ('Từ ngữ cần nhớ', [('**%s**: %s.' % k[:2]).replace('….', '…') for k in K], [(the(K), 'Từ ngữ của bài “%s”.' % ten)])]
    T, q2, im = luyen(ma); lt.append((T['ten'], T['qt'], [(im, '%s: ví dụ.' % T['ten'])])); lt.append(('Đọc thêm', ['*%s*' % doan, 'Đoạn văn do Bảng Xanh biên soạn để em luyện đọc hiểu.']))
    v = T['vd'].split('|'); db = [('Dạng 1. Đọc hiểu', ['Đọc cả bài một lượt để biết bài nói về ai, việc gì.', 'Đọc lại từng đoạn, tìm chi tiết trả lời câu hỏi.', 'Nêu ý chính, bài học bằng lời của em.']), ('Dạng 2. %s' % T['ten'], ['Nhớ lại quy tắc ở mục “%s”.' % T['ten'], 'Xét từng từ, từng câu; thử đặt câu hỏi hoặc thay thế để kiểm tra.', 'Loại dần phương án sai rồi kết luận.']), ('Dạng 3. %s' % ten_v, buoc)]
    vd = [(v[0], v[1].split('//'), v[2])]
    q = qs[:2] + q2[:2] + qs[2:3] + q2[2:3] + qs[3:4] + q2[3:]
    mt = ['Đọc trôi chảy, hiểu nội dung bài “%s”.' % ten, 'Hiểu và dùng đúng: %s.' % ', '.join(k[0].lower() if k[0][0] not in 'ĐHTVBCLNMSPKGXQRAOÔƯY' or not re.search(r'\s[A-ZĐ]', k[0]) else k[0] for k in K[:4]), 'Luyện tập: %s; %s.' % (T['ten'][0].lower() + T['ten'][1:], ten_v[0].lower() + ten_v[1:])]
    gn = [re.sub(r'\*\*', '', x) for x in T['qt'][:2]] + ['Viết: %s' % ' – '.join(x.rstrip('.').split(':')[0].lower() for x in buoc[:3]) + '.']
    return Bai(gt, mt, lt, db, vd, gn, q, ('%s (Viết %s.)' % (de, CAUVIET[lop]) if loai not in ('don', 'hd', 'thu') and not re.search(r'\d câu|đoạn văn|bài văn', de) else de, buoc, [('Đúng yêu cầu, đủ ý', 2), ('Câu văn rõ ràng, đúng chính tả, dấu câu', 1)]))
CTA = [('mc', 'Điền **c** hay **k**: cái …éo', 'k', ['c', 'qu'], 'Trước e viết k: kéo.'), ('mc', 'Điền **g** hay **gh**: …ế gỗ', 'gh', ['g', 'gi'], 'Trước ê viết gh: ghế.'), ('mc', 'Điền **ng** hay **ngh**: …ỉ hè', 'ngh', ['ng', 'nh'], 'Trước i viết ngh: nghỉ.'), ('mc', 'Điền **c** hay **k**: …ây cầu', 'c', ['k', 'qu'], 'Trước â viết c: cây.'), ('mc', 'Điền **g** hay **gh**: con …à', 'g', ['gh', 'gi'], 'Trước a viết g: gà.'), ('mc', 'Điền **ng** hay **ngh**: bắp …ô', 'ng', ['ngh', 'nh'], 'Trước ô viết ng: ngô.'), ('mc', 'Từ ngữ nào viết đúng?', 'kể chuyện', ['cể chuyện', 'qể chuyện'], 'Trước ê viết k.'), ('mc', 'Từ ngữ nào viết đúng?', 'nghe giảng', ['nge giảng', 'nghe dảng'], 'Trước e viết ngh; “giảng” viết gi.'), ('mc', 'Từ ngữ nào viết đúng?', 'ghi bài', ['gi bài', 'ghy bài'], 'Trước i viết gh.'), ('mc', 'Chữ đầu câu phải viết thế nào?', 'Viết hoa', ['Viết thường', 'Viết nghiêng'], 'Đầu câu viết hoa, cuối câu có dấu chấm.'), ('mc', 'Câu nào viết đúng?', 'Em đi học.', ['em đi học.', 'Em đi học'], 'Đầu câu viết hoa, cuối câu có dấu chấm.'), ('mc', 'Tên người nào viết đúng?', 'Nam', ['nam', 'nAm'], 'Tên riêng phải viết hoa.')]
BAI1 = {}
def bai1(n, ten, cd, f):
    import chay_viet1 as v1
    nd, tu, doan, h1, h2, vs, cv = f; n = int(n); K = [tach(x) for x in cc(tu)]; C = cau(doan); vs = vs.split(','); nh = []
    for a in vs:
        ds = next((ds for h, _ in v1.DL.values() for b, ds in h if b == a), None); assert ds, ('không có vần', n, a); nh.append((a, ds))
    ngoai = [(t, e) for h, _ in v1.DL.values() for b, ds in h for t, e in ds if not any(v1.co(a, x) for a in vs for x in t.split())]; tatca = [(a, t, e) for a, ds in nh for t, e in ds]
    a, b = h1.split('>'); o = [P2(x) for x in cc(b)]; q = [mc('Đọc đoạn “Đọc thêm”: %s' % a, o[0], o[1:], 'Đọc lại đoạn đọc thêm.')]
    a, b = h2.split('>'); q.append(sa('Theo đoạn “Đọc thêm”: %s' % a, [x.strip() for x in b.split(' / ')], 'Đọc lại đoạn đọc thêm.'))
    a, t, e = R.choice(tatca); q.append(mc('Từ nào có tiếng chứa vần **%s**?' % a, '%s %s' % (e, t), ['%s %s' % (z[1], z[0]) for z in R.sample(ngoai, 3)], 'Tiếng “%s” có vần %s.' % (v1.tieng(a, t), a)))
    q.append(match('Nối từ ngữ với nghĩa thích hợp:', [(k[0], k[1]) for k in R.sample(K, len(K))], '; '.join('%s: %s' % k[:2] for k in K) + '.'))
    for x in (CTA[n % 12], CTA[(n + 5) % 12]): q.append(mc(*x[1:]))
    z = R.sample(tatca, 2); w = R.sample(ngoai, 2); y = [('Từ “%s” có tiếng chứa vần “%s”.' % (z[0][1], z[0][0]), True), ('Từ “%s” có tiếng chứa vần “%s”.' % (z[1][1], z[1][0]), True)] + [('Từ “%s” có tiếng chứa vần “%s”.' % (w[i][0], vs[i % len(vs)]), False) for i in (0, 1)]; R.shuffle(y)
    q.append(tf('Đúng hay sai?', y, 'Đọc to từng từ, lắng nghe phần vần.'))
    if len(C) >= 3: q.append(ord_('Sắp xếp các câu theo thứ tự trong đoạn “Đọc thêm”:', C, 'Đọc lại đoạn văn để kiểm tra.'))
    x, y1 = nh[0][1][0][0], v1.tieng(nh[0][0], nh[0][1][0][0]); d, v, th = v1.tach(y1)
    lt = [('Nội dung chính', [nd, 'Khi đọc: đọc to, rõ; nghỉ hơi ở dấu phẩy, dấu chấm.']), ('Từ ngữ cần nhớ', [('**%s**: %s.' % k[:2]).replace('….', '…') for k in K], [(the(K), 'Từ ngữ của bài “%s”.' % ten)]),
          ('Ôn vần %s' % ', '.join(vs), ['Vần **%s** có trong: %s.' % (a, ', '.join('**%s**' % t for t, _ in ds)) for a, ds in nh], [(v1.the(nh), 'Nhìn hình, đọc to và tìm tiếng có vần %s.' % ', '.join(vs))]), ('Đọc thêm', ['*%s*' % doan, 'Đoạn văn do Bảng Xanh biên soạn để em luyện đọc.'])]
    BAI1[n] = b = Bai('Cùng đọc bài “%s” thuộc chủ đề “%s”. Đọc to, rõ từng tiếng nhé!' % (ten, cd), ['Đọc đúng, rõ ràng bài “%s”.' % ten, 'Hiểu nghĩa: %s.' % ', '.join(k[0][0].lower() + k[0][1:] if k[0] != 'Ngày Gia đình Việt Nam' else k[0] for k in K), 'Ôn các vần: %s; viết được 1 – 2 câu.' % ', '.join(vs)], lt,
        [('Dạng 1. Đọc hiểu', ['Đọc chậm từng câu.', 'Tìm câu có chứa câu trả lời.']), ('Dạng 2. Tìm tiếng có vần cho trước', ['Đọc to từng tiếng.', 'Bỏ âm đầu, nghe phần vần còn lại.']), ('Dạng 3. Viết câu', ['Viết hoa chữ cái đầu câu.', 'Đặt dấu chấm ở cuối câu.'])],
        [('Tiếng nào trong từ “%s” có vần **%s**?' % (x, nh[0][0]), ['Đọc: %s.' % ' – '.join(x.split()), 'Tiếng “%s” = %s.' % (y1, v1.nn(d, v, th))], 'Tiếng “%s”.' % y1)], ['Trước i, e, ê viết k, gh, ngh.', 'Đầu câu viết hoa, cuối câu có dấu chấm.', 'Tên riêng của người phải viết hoa.'], q,
        ('Chép vào vở câu: “%s” Sau đó viết thêm một câu của em về bài đọc.' % cv, [cv, 'Viết hoa đầu câu, đặt dấu chấm cuối câu.'], [('Chép đúng, viết được câu của em', 2), ('Chữ đều, sạch đẹp', 1)]))
    return b
def on1(n, ten, ds):
    P = [BAI1[k] for k in ds]; q = [R.choice([x for x in p.qs if x['t'] == t]) for p, t in zip(P, ('mc', 'match', 'tf', 'mc', 'ord', 'match'))]; q = [x for x in q if 'Đọc thêm' not in x['q']] + [mc(*x[1:]) for x in R.sample(CTA, 4)]
    return Bai('Ôn lại những bài đọc, vần và quy tắc chính tả đã học trong tập 2. Em nhớ được bao nhiêu nào?', ['Đọc trôi chảy các bài đã học.', 'Nhớ quy tắc viết c/k, g/gh, ng/ngh, viết hoa đầu câu.'],
        [('Ôn từ ngữ', ['**%s**: %s.' % tuple(re.sub(r'\*\*', '', x).rstrip('.').split(': ', 1)) for p in P[:4] for x in p.lt[1][1][:2]], [(P[0].lt[1][2][0][0], 'Ôn từ ngữ đã học.')]), ('Ôn vần', [x for p in P for x in p.lt[2][1][:1]], [(P[1].lt[2][2][0][0], 'Nhìn hình, đọc to từng từ.')]), ('Quy tắc chính tả', ['Trước **i, e, ê** viết **k, gh, ngh**; còn lại viết **c, g, ng**.', 'Đầu câu và tên riêng phải **viết hoa**; cuối câu có **dấu chấm**.'])],
        P[0].db, P[2].vd, P[0].gn, q, ('Viết 1 – 2 câu về điều em thích nhất khi học lớp 1.', ['Em thích được đọc truyện cùng bạn.', 'Em thích cô giáo của em.'], [('Viết được câu đúng', 2), ('Chữ đẹp, đúng dấu câu', 1)]))
def ten_bai(lop):
    T = {}; cd = ''
    for l in open('%s/bai/%s-van.txt' % (ROOT, lop), encoding='utf-8'):
        if l.startswith('## '): cd = l[3:].strip().split('–', 1)[-1].strip()
        m = re.match(r'^### Bài (\S+?)[.:]\s*(.*)$', l)
        if m: T[m.group(1)] = (m.group(2).strip(), re.sub(r'^Chủ đề \d+\.\s*', '', cd))
    return T
if __name__ == '__main__':
    for lop in [int(x) for x in sys.argv[1:] if x.isdigit()] or [1, 2, 3, 4, 5]:
        LOP[0] = lop; T = ten_bai(lop); D = {}; DEM.clear()
        for l in open('tv%d.txt' % lop, encoding='utf-8'):
            l = l.rstrip('\n')
            if not l or l.startswith('#'): continue
            n, *f = l.split('|'); R.seed('tv%d-%s' % (lop, n))
            try: assert len(f) == 7, 'thiếu cột %d' % len(f); D[n] = (bai1 if lop == 1 else bai)(n, *T[n], f)
            except Exception as e: print('LỖI', lop, n, repr(e)); raise
        if lop == 1:
            for n, ds in (('129', [84, 89, 95, 101, 106, 111]), ('130', [92, 98, 104, 109, 113, 116]), ('131', [87, 100, 114, 118, 124, 127])): R.seed('tv1-' + n); D[n] = on1(n, T[n][0], ds)
        print(lop, len(D), 'thiếu', [k for k in T if k not in D][:70])
        if 'thu' not in sys.argv: ghi('%d-van' % lop, D)
