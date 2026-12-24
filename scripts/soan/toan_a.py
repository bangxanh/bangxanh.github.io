"""Toán tiểu học: công cụ chung (đọc số, đặt tính, bài toán có lời văn) và các bài về số, phép tính."""
from ve_toan import *
import khung
R = khung.R
T = {}          # (lớp, bài) -> hàm tạo Bai
CS = 'không một hai ba bốn năm sáu bảy tám chín'.split()
def doc3(n, du=False):
    t, c, d = n // 100, n // 10 % 10, n % 10; o = []
    if t or du: o.append(CS[t] + ' trăm')
    if c == 0: o += (['linh ' + CS[d]] if d and o else [CS[d]] if d else [])
    elif c == 1: o.append('mười' + ('' if d == 0 else ' lăm' if d == 5 else ' ' + CS[d]))
    else: o.append(CS[c] + ' mươi' + ('' if d == 0 else ' mốt' if d == 1 else ' tư' if d == 4 else ' lăm' if d == 5 else ' ' + CS[d]))
    return ' '.join(o)
def doc(n):
    if n == 0: return 'không'
    o = []
    for k, t in ((10**6, ' triệu'), (1000, ' nghìn'), (1, '')):
        g = n // k % 1000
        if g: o.append(doc3(g, bool(o)) + t)
    return ' '.join(o)
def hoa(t): return t[:1].upper() + t[1:]
def kq(n): return [str(n)] if n < 1000 else [str(n), fmt(n)]
def rr(a, b): return R.randint(a, b)
def chon(d): return R.choice(d)
def lay(d, k): return R.sample(d, k)
HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu', 'trăm triệu']
TEN = ['Mai', 'Nam', 'Việt', 'Mi', 'Rô-bốt', 'Hoa', 'Bình', 'Lan', 'Minh', 'An']

def b_cong(a, b):
    o, n, i = [], 0, 0
    while a or b or (n and False):
        x, y = a % 10, b % 10; t = x + y + n; het = a < 10 and b < 10
        c = '%d cộng %d bằng %d' % (x, y, x + y) + (', thêm %d bằng %d' % (n, t) if n else ''); m = t // 10
        if (b == 0 or a == 0) and i: c = '%d thêm %d bằng %d' % (x + y, n, t) if n else 'hạ %d' % t
        o.append(c + (', viết %d' % (t if het else t % 10)) + (' nhớ %d' % m if m and not het else '')); n = m; a //= 10; b //= 10; i += 1
    return o
def b_tru(a, b):
    o, n = [], 0
    while a or b:
        x, y = a % 10, b % 10; z = y + n
        if a < 10 and x - z == 0 and b < 10 and x == 0: break
        if x < z: o.append('%d không trừ được %d, lấy %d trừ %d bằng %d, viết %d nhớ 1' % (x, z, x + 10, z, x + 10 - z, x + 10 - z)); m = 1
        else: o.append('%d trừ %d bằng %d, viết %d' % (x, z, x - z, x - z)); m = 0
        if n and b: o[-1] = '%d thêm 1 bằng %d; ' % (y, z) + o[-1]
        if not b and not n: o[-1] = 'hạ %d, viết %d' % (x, x)
        n = m; a //= 10; b //= 10
    return o
def b_nhan(a, k):
    o, n = [], 0
    while a:
        x = a % 10; t = x * k + n; het = a < 10
        o.append('%d nhân %d bằng %d' % (k, x, x * k) + (', thêm %d bằng %d' % (n, t) if n else '') + ', viết %d' % (t if het else t % 10) + (' nhớ %d' % (t // 10) if t > 9 and not het else '')); n = t // 10; a //= 10
    return o
def b_chia(a, k):
    s, i, cur, o, q = str(a), 0, 0, [], ''
    while i < len(s):
        cur = cur * 10 + int(s[i]); i += 1
        if cur < k and not q and i < len(s): continue
        d = cur // k; q += str(d); o.append('%s%d chia %d được %d, viết %d; %d nhân %d bằng %d; %d trừ %d bằng %d' % ('Hạ %s, được %d; ' % (s[i - 1], cur) if len(q) > 1 else '', cur, k, d, d, d, k, d * k, cur, d * k, cur - d * k)); cur -= d * k
    return o
def ve_chia(a, k):
    s = str(a); c = 26; S_ = S(640, 400 if len(s) > 4 else 300); x0, y = 200, 52; i, cur, q, r = 0, 0, '', 0; M = "'Courier New',monospace"
    for j, ch in enumerate(s): S_.chu(x0 + j * c, y, ch, 32, X['lam'], b=True, ph=M)
    xl = x0 + len(s) * c - 4; ds = []
    while i < len(s):
        cur = cur * 10 + int(s[i]); i += 1
        if cur < k and not q and i < len(s): continue
        d = cur // k; q += str(d); cur -= d * k; r += 1
        t = str(cur) + (s[i] if i < len(s) else ''); e = i + (1 if i < len(s) else 0)
        for j, ch in enumerate(t): S_.chu(x0 + (e - len(t) + j) * c, y + 34 * r, ch, 28, X['do'] if e == i or j < len(t) - 1 else X['la'], ph=M)
    S_.duong(xl, 20, xl, y + 34 * r + 6, X['den'], 3); S_.duong(xl, 64, xl + max(len(q), len(str(k))) * c + 24, 64, X['den'], 3)
    S_.chu(xl + 14, y, k, 32, X['tim'], 'start', True, ph=M); S_.chu(xl + 14, 98, q, 32, X['xanh'], 'start', True, ph=M); S_.h = y + 34 * r + 56
    S_.o[0] = '<rect width="640" height="%d" rx="16" fill="#ffffff"/>' % S_.h
    S_.chu(320, S_.h - 16, '%s : %s = %s%s' % (fmt(a), k, fmt(a // k), ' (dư %d)' % (a % k) if a % k else ''), 22, X['xanh'], b=True); return S_

LV = {'+': [('Một cửa hàng buổi sáng bán được {a} kg gạo, buổi chiều bán được {b} kg gạo. Hỏi cả ngày cửa hàng bán được bao nhiêu ki-lô-gam gạo?', 'Cả ngày cửa hàng bán được số ki-lô-gam gạo là', 'kg'), ('Lớp 2A nhặt được {a} vỏ chai, lớp 2B nhặt được {b} vỏ chai để tái chế. Hỏi cả hai lớp nhặt được bao nhiêu vỏ chai?', 'Cả hai lớp nhặt được số vỏ chai là', 'vỏ chai'), ('Vườn nhà bác Tư có {a} cây cam và {b} cây bưởi. Hỏi vườn có tất cả bao nhiêu cây cam và bưởi?', 'Vườn có tất cả số cây là', 'cây')],
      '-': [('Tủ sách của lớp có {a} quyển truyện, đã cho mượn {b} quyển. Hỏi tủ sách còn lại bao nhiêu quyển truyện?', 'Tủ sách còn lại số quyển truyện là', 'quyển'), ('Một xe chở {a} bao xi măng, đã dỡ xuống {b} bao. Hỏi trên xe còn lại bao nhiêu bao xi măng?', 'Trên xe còn lại số bao xi măng là', 'bao'), ('Bác nông dân thu được {a} quả dưa, đã bán {b} quả. Hỏi bác còn lại bao nhiêu quả dưa?', 'Bác còn lại số quả dưa là', 'quả')],
      'x': [('Mỗi thùng có {a} gói bánh. Hỏi {b} thùng như thế có bao nhiêu gói bánh?', 'Số gói bánh có trong {b} thùng là', 'gói'), ('Mỗi chuyến xe chở {a} kg rau. Hỏi {b} chuyến như thế chở được bao nhiêu ki-lô-gam rau?', '{b} chuyến xe chở được số ki-lô-gam rau là', 'kg')],
      ':': [('Cô giáo chia đều {a} quyển vở cho {b} tổ. Hỏi mỗi tổ được bao nhiêu quyển vở?', 'Mỗi tổ được số quyển vở là', 'quyển'), ('Chia đều {a} kg gạo vào {b} bao. Hỏi mỗi bao có bao nhiêu ki-lô-gam gạo?', 'Mỗi bao có số ki-lô-gam gạo là', 'kg')]}
LVL = {'+': [('Tuần đầu nhà máy sản xuất {a} sản phẩm, tuần sau sản xuất {b} sản phẩm. Hỏi cả hai tuần nhà máy sản xuất được bao nhiêu sản phẩm?', 'Cả hai tuần nhà máy sản xuất được số sản phẩm là', 'sản phẩm'), ('Năm trước một huyện trồng được {a} cây keo, năm nay trồng được {b} cây keo. Hỏi cả hai năm huyện đó trồng được bao nhiêu cây keo?', 'Cả hai năm huyện đó trồng được số cây keo là', 'cây')],
      '-': [('Một kho có {a} kg thóc, đã xuất đi {b} kg. Hỏi trong kho còn lại bao nhiêu ki-lô-gam thóc?', 'Trong kho còn lại số ki-lô-gam thóc là', 'kg'), ('Nhà máy cần làm {a} sản phẩm, đã làm được {b} sản phẩm. Hỏi nhà máy còn phải làm bao nhiêu sản phẩm?', 'Nhà máy còn phải làm số sản phẩm là', 'sản phẩm')],
      'x': [('Mỗi ngày nhà máy sản xuất {a} gói bánh. Hỏi {b} ngày nhà máy sản xuất được bao nhiêu gói bánh?', '{b} ngày nhà máy sản xuất được số gói bánh là', 'gói'), ('Mỗi xe tải chở {a} kg hàng. Hỏi {b} xe như thế chở được bao nhiêu ki-lô-gam hàng?', '{b} xe chở được số ki-lô-gam hàng là', 'kg')],
      ':': [('Người ta chia đều {a} quyển vở cho {b} trường. Hỏi mỗi trường nhận được bao nhiêu quyển vở?', 'Mỗi trường nhận được số quyển vở là', 'quyển'), ('Chia đều {a} kg gạo cho {b} cửa hàng. Hỏi mỗi cửa hàng nhận được bao nhiêu ki-lô-gam gạo?', 'Mỗi cửa hàng nhận được số ki-lô-gam gạo là', 'kg')]}
def loivan(op, a, b):
    d, l, v = chon((LVL if a > (99 if op != ':' else 299) else LV)[op]); k = {'+': a + b, '-': a - b, 'x': a * b, ':': a // b}[op]; f = lambda t: t.format(a=fmt(a), b=fmt(b))
    return f(d), [hoa(f(l)) + ':', '%s %s %s = %s (%s)' % (fmt(a), {'x': '×', '-': '−'}.get(op, op), fmt(b), fmt(k), v)], '%s %s' % (fmt(k), v), k
TCLV = [('Viết đúng câu lời giải', 1), ('Viết đúng phép tính và kết quả', 1), ('Ghi đúng đơn vị và đáp số', 1)]
def tl_lv(op, a, b):
    d, s, k, _ = loivan(op, a, b); return (d + ' (Trình bày bài giải)', ['Bài giải'] + s + ['Đáp số: ' + k + '.'], TCLV)

TENPT = {'+': ('cộng', 'tổng'), '-': ('trừ', 'hiệu'), 'x': ('nhân', 'tích'), ':': ('chia', 'thương')}
def dattinh(op, sinh, gt, mt2, ghichu, nho=None, pham=''):
    """bài đặt tính rồi tính; sinh() -> (a, b)"""
    P = {'+': '+', '-': '−', 'x': '×', ':': ':'}[op]; F = {'+': lambda a, b: a + b, '-': lambda a, b: a - b, 'x': lambda a, b: a * b, ':': lambda a, b: a // b}[op]
    B = {'+': b_cong, '-': b_tru, 'x': b_nhan, ':': b_chia}[op]; ten, kt = TENPT[op]; da = set()
    def s():
        for _ in range(300):
            p = sinh()
            if p not in da: da.add(p); return p
        return p
    def tr(a, b): return '%s %s %s' % (fmt(a), P, fmt(b))
    def hinh(a, b):
        L = B(a, b); L2 = []
        if op == ':': return ve_chia(a, b), 'Đặt tính chia: mỗi lượt chia gồm ba bước chia – nhân – trừ, rồi hạ chữ số tiếp theo.'
        for t in L: L2.append(t if len(t) < 36 else t.replace(', thêm', ' thêm').replace(' bằng ', ' = ').replace(' cộng ', ' + ').replace(' nhân ', ' × ').replace(' thêm ', ' + ', 1) if False else t.replace(' bằng ', ' = ').replace(' cộng ', ' + ').replace(' nhân ', ' × ').replace(' trừ ', ' − ').replace(' không − được ', ' < ').replace('lấy ', ''))
        return cot([str(a), str(b)], str(F(a, b)), P, ghi='//'.join(L2)), 'Đặt tính: viết các chữ số cùng hàng thẳng cột, tính từ phải sang trái.'
    a, b = s(); h = hinh(a, b); a2, b2 = s()
    lt = [('Cách đặt tính và tính', (['Viết số bị chia bên trái, số chia bên phải, kẻ vạch dọc và vạch ngang.', 'Chia từ **trái sang phải** (bắt đầu từ hàng cao nhất); mỗi lượt gồm: **chia – nhân – trừ**, rồi hạ chữ số tiếp theo.'] if op == ':' else ['Viết số thứ hai dưới số thứ nhất sao cho các chữ số **cùng một hàng thẳng cột** với nhau, viết dấu %s, kẻ vạch ngang.' % P, 'Tính từ **phải sang trái**, bắt đầu từ hàng đơn vị.']) + ['Ví dụ: %s. %s.' % (tr(a, b), '; '.join(B(a, b))), 'Vậy %s = %s%s.' % (tr(a, b), fmt(F(a, b)), ' (dư %d)' % (a % b) if op == ':' and a % b else '')], [h]), ('Điều cần chú ý', ghichu)]
    A, C = s(); q = []; k = F(A, C); gN = lambda k: [x for x in ([k + 10, k - 10, k + 1, k - 1, k + 100] if k > 20 else gan(k)) if x >= 0]
    du = lambda a, b: ' (dư %d)' % (a % b) if op == ':' and a % b else ''
    q.append(mc('Kết quả của phép tính %s là:' % tr(A, C), fmt(k) + du(A, C), [fmt(x) + du(A, C) for x in lay(gN(k), 3)], '; '.join(hoa(x) for x in B(A, C)) + '. Vậy %s = %s%s.' % (tr(A, C), fmt(k), du(A, C))))
    A, C = s(); 
    if op == ':' and A % C: A -= A % C
    q.append(sa('Tính: %s = ?' % tr(A, C), kq(F(A, C)), '; '.join(B(A, C)) + '.'))
    o, e = [], []
    vd = [True, True, False, False]; R.shuffle(vd)
    for v in vd:
        A, C = s()
        if op == ':': A -= A % C
        k = F(A, C); z = k if v else k + chon([10, -10, 1] if k > 15 else [1, 2]); o.append(('%s = %s' % (tr(A, C), fmt(z)), v)); 
        if not v: e.append('%s = %s' % (tr(A, C), fmt(k)))
    q.append(tf('Đúng hay sai?', o, 'Phép tính sai được sửa lại: ' + '; '.join(e) + '.'))
    ds, seen = [], set()
    while len(ds) < 4:
        A, C = s()
        if op == ':': A -= A % C
        if F(A, C) not in seen: seen.add(F(A, C)); ds.append((tr(A, C), fmt(F(A, C))))
    q.append(match('Nối mỗi phép tính với kết quả đúng:', ds, 'Đặt tính rồi tính từng phép: ' + '; '.join('%s = %s' % x for x in ds) + '.'))
    A, C = s()
    if op == ':': A -= A % C
    d, L, kk, so = loivan(op, A, C); q.append(sa(d, kq(so) + [kk], ' '.join(L) + '. Đáp số: %s.' % kk))
    st = ['Viết số bị chia và số chia đúng vị trí, kẻ vạch', 'Lấy hàng cao nhất của số bị chia chia cho số chia', 'Nhân thương vừa tìm được với số chia rồi trừ', 'Hạ chữ số tiếp theo và chia tiếp'] if op == ':' else ['Viết hai số sao cho các chữ số cùng hàng thẳng cột', 'Viết dấu phép tính và kẻ vạch ngang', 'Tính ở hàng đơn vị trước', 'Tính lần lượt các hàng còn lại, từ phải sang trái']
    q.append(ord_('Sắp xếp các bước đặt tính rồi tính theo đúng thứ tự:', st, 'Luôn đặt tính trước, sau đó tính %s.' % ('từ trái sang phải' if op == ':' else 'từ phải sang trái')))
    A, C = s()
    if op == ':': A -= A % C
    d, L, kk, so = loivan(op, A, C); a3, b3 = s()
    if op == ':': a3 -= a3 % b3
    return Bai(gt, ['Biết đặt tính và thực hiện đúng phép %s %s.' % (ten, pham), mt2, 'Giải được bài toán có lời văn dùng phép %s.' % ten], lt,
        [('Dạng 1. Đặt tính rồi tính', ['Đặt tính thẳng cột theo hàng.' if op != ':' else 'Đặt tính chia, xác định lượt chia đầu tiên.', 'Tính lần lượt từng hàng, nhớ (nếu có).' if op != ':' else 'Thực hiện chia – nhân – trừ – hạ cho đến hết.', 'Thử lại bằng %s.' % {'+': 'phép trừ: tổng trừ đi một số hạng được số hạng kia', '-': 'phép cộng: hiệu cộng số trừ bằng số bị trừ', 'x': 'phép chia: tích chia cho một thừa số được thừa số kia', ':': 'phép nhân: thương nhân số chia (cộng số dư) bằng số bị chia'}[op]]),
         ('Dạng 2. Bài toán có lời văn', ['Đọc đề, xác định đề cho biết gì, hỏi gì.', 'Chọn phép %s, viết câu lời giải và phép tính.' % ten, 'Ghi đơn vị trong ngoặc và viết đáp số.'])],
        [('Đặt tính rồi tính: %s.' % tr(a2, b2), ['Đặt tính theo cột.'] + [hoa(x) + '.' for x in B(a2, b2)], '%s = %s%s.' % (tr(a2, b2), fmt(F(a2, b2)), du(a2, b2)), hinh(a2, b2)), (d, L, 'Đáp số: %s.' % kk)],
        ghichu[:2] + ['Tính xong nên thử lại để chắc chắn kết quả đúng.'], q, tl_lv(op, a3, b3))

def co_nho(op, lo1, hi1, lo2, hi2, nho, tran=None, sonho=1):
    """sinh cặp số có/không nhớ"""
    def s():
        for _ in range(5000):
            a, b = rr(lo1, hi1), rr(lo2, hi2)
            if op == '+' and tran and a + b > tran: continue
            if op == '-' and a <= b: continue
            n, x, y, c = 0, a, b, 0
            while x or y:
                if op == '+': c = 1 if x % 10 + y % 10 + c > 9 else 0
                else: c = 1 if x % 10 < y % 10 + c else 0
                n += c; x //= 10; y //= 10
            if (n >= sonho) == nho and (nho or n == 0): return a, b
        raise SystemExit('không sinh được số')
    return s
NC = ['Các chữ số cùng hàng phải viết **thẳng cột**: đơn vị dưới đơn vị, chục dưới chục, trăm dưới trăm.', 'Phép cộng **có nhớ**: khi tổng ở một hàng từ 10 trở lên, viết chữ số đơn vị và nhớ 1 sang hàng liền bên trái.']
NT = ['Các chữ số cùng hàng phải viết **thẳng cột**.', 'Phép trừ **có nhớ**: khi chữ số ở số bị trừ bé hơn, mượn 1 ở hàng liền trước để được thêm 10, rồi nhớ 1 vào số trừ ở hàng tiếp theo.']
KN = ['Các chữ số cùng hàng phải viết **thẳng cột**: đơn vị dưới đơn vị, chục dưới chục.', 'Số có một chữ số được viết ở cột **đơn vị**, không viết sang cột chục.']
NN = ['Nhân lần lượt thừa số có một chữ số với từng chữ số của thừa số kia, **từ phải sang trái**.', 'Nếu tích ở một hàng từ 10 trở lên thì viết chữ số đơn vị, **nhớ** số chục rồi **cộng thêm** vào kết quả hàng tiếp theo.']
CH = ['Lượt chia đầu tiên: nếu chữ số đầu bé hơn số chia thì lấy **hai chữ số** để chia.', 'Số dư ở mỗi lượt luôn **bé hơn số chia**. Khi hạ một chữ số mà số nhận được bé hơn số chia thì viết 0 vào thương.']
def reg(g, n, f): T[(g, n)] = f
def dt(g, n, *a, **k): T[(g, n)] = lambda: dattinh(*a, **k)
dt(1, 29, '+', co_nho('+', 11, 98, 1, 8, False, 99), 'Mẹ có 34 quả trứng, mẹ mua thêm 5 quả nữa. Muốn biết mẹ có bao nhiêu quả trứng, em làm phép cộng 34 + 5.', 'Biết viết số có một chữ số thẳng cột đơn vị.', KN, pham='số có hai chữ số với số có một chữ số')
dt(1, 30, '+', co_nho('+', 11, 88, 10, 80, False, 99), 'Lớp 1A có 32 bạn, lớp 1B có 35 bạn. Hai lớp có bao nhiêu bạn? Em cùng đặt tính 32 + 35 nhé!', 'Biết cộng đơn vị với đơn vị, chục với chục.', ['Cộng **đơn vị với đơn vị**, **chục với chục**.', KN[0]], pham='số có hai chữ số với số có hai chữ số')
dt(1, 31, '-', co_nho('-', 12, 99, 1, 9, False), 'Trên cây có 27 quả cam, bà hái xuống 4 quả. Trên cây còn lại mấy quả?', 'Biết viết số có một chữ số thẳng cột đơn vị.', KN, pham='số có hai chữ số cho số có một chữ số')
dt(1, 32, '-', co_nho('-', 21, 99, 10, 88, False), 'Cửa hàng có 76 chiếc bút, đã bán 32 chiếc. Cửa hàng còn lại bao nhiêu chiếc bút?', 'Biết trừ đơn vị cho đơn vị, chục cho chục.', ['Trừ **đơn vị cho đơn vị**, **chục cho chục**.', KN[0]], pham='số có hai chữ số cho số có hai chữ số')
dt(2, 5, '+', co_nho('+', 11, 88, 10, 80, False, 99), 'Hai bạn cùng gấp sao giấy: bạn gấp 42 ngôi sao, bạn gấp 36 ngôi sao. Cả hai bạn gấp được bao nhiêu ngôi sao?', 'Ôn lại cách cộng, trừ không nhớ số có hai chữ số.', ['Cộng, trừ không nhớ: tính **đơn vị với đơn vị**, **chục với chục**.', KN[0]], pham='(không nhớ) trong phạm vi 100')
dt(2, 19, '+', co_nho('+', 15, 89, 3, 9, True, 99), 'Đàn gà có 35 con, mẹ mua thêm 7 con. Khi cộng 5 với 7 được 12 – lớn hơn 9 – ta phải “nhớ 1” sang hàng chục.', 'Biết nhớ 1 sang hàng chục.', NC, pham='(có nhớ) số có hai chữ số với số có một chữ số')
dt(2, 20, '+', co_nho('+', 14, 78, 13, 78, True, 99), 'Kiến anh tha được 36 hạt gạo, kiến em tha được 17 hạt gạo. Cả hai anh em tha được bao nhiêu hạt gạo?', 'Biết nhớ 1 sang hàng chục.', NC, pham='(có nhớ) số có hai chữ số với số có hai chữ số')
dt(2, 22, '-', co_nho('-', 21, 95, 3, 9, True), 'Hộp có 32 chiếc kẹo, chia cho các bạn 7 chiếc. 2 không trừ được 7 – phải làm thế nào nhỉ?', 'Biết mượn 1 chục ở hàng chục.', NT, pham='(có nhớ) số có hai chữ số cho số có một chữ số')
dt(2, 23, '-', co_nho('-', 31, 95, 12, 79, True), 'Bà có 42 quả hồng, bà cho các cháu 15 quả. Bà còn lại bao nhiêu quả hồng?', 'Biết mượn 1 chục ở hàng chục.', NT, pham='(có nhớ) số có hai chữ số cho số có hai chữ số')
dt(2, 59, '+', co_nho('+', 112, 888, 101, 788, False, 999), 'Trường em có 312 bạn nữ và 325 bạn nam. Đặt tính cộng số có ba chữ số cũng giống như số có hai chữ số.', 'Biết cộng lần lượt hàng đơn vị, chục, trăm.', ['Cộng lần lượt: đơn vị – chục – trăm.', NC[0]], pham='(không nhớ) trong phạm vi 1000')
dt(2, 60, '+', co_nho('+', 118, 788, 105, 688, True, 999), 'Một chuyến tàu chở 346 hành khách, chuyến sau chở 229 hành khách. Cả hai chuyến chở bao nhiêu người?', 'Biết nhớ sang hàng liền bên trái.', NC, pham='(có nhớ) trong phạm vi 1000')
dt(2, 61, '-', co_nho('-', 212, 989, 101, 877, False), 'Cuốn truyện có 368 trang, em đã đọc 125 trang. Em còn phải đọc bao nhiêu trang?', 'Biết trừ lần lượt hàng đơn vị, chục, trăm.', ['Trừ lần lượt: đơn vị – chục – trăm.', NT[0]], pham='(không nhớ) trong phạm vi 1000')
dt(2, 62, '-', co_nho('-', 212, 985, 105, 879, True), 'Trang trại có 382 con vịt, đã bán 157 con. Trang trại còn lại bao nhiêu con vịt?', 'Biết trừ có nhớ ở một hàng.', NT, pham='(có nhớ) trong phạm vi 1000')
dt(3, 2, '-', co_nho('-', 212, 985, 105, 879, True), 'Ôn lại phép cộng, phép trừ có nhớ đã học ở lớp 2 với các số có ba chữ số.', 'Biết dùng phép cộng để thử lại phép trừ.', NT, pham='(có nhớ) trong phạm vi 1 000')
dt(3, 23, 'x', lambda: chon([(a, k) for a in range(12, 50) for k in range(2, 7) if a * k < 100]), 'Mỗi hộp có 12 chiếc bút màu. Có 4 hộp như thế thì có bao nhiêu chiếc bút màu?', 'Biết nhớ khi nhân.', NN, pham='số có hai chữ số với số có một chữ số')
dt(3, 26, ':', lambda: chon([(a, k) for k in range(2, 8) for a in range(12, 99) if a // k > 9]), 'Có 48 chiếc bánh xếp đều vào 4 đĩa. Mỗi đĩa có bao nhiêu chiếc bánh?', 'Biết chia lần lượt từ hàng chục đến hàng đơn vị.', CH, pham='số có hai chữ số cho số có một chữ số')
dt(3, 36, 'x', lambda: chon([(a, k) for a in range(102, 400) for k in range(2, 8) if a * k < 1000]), 'Mỗi ngày đội công nhân làm được 124 m đường. 3 ngày làm được bao nhiêu mét đường?', 'Biết nhớ khi nhân.', NN, pham='số có ba chữ số với số có một chữ số')
dt(3, 37, ':', lambda: (rr(110, 980), rr(2, 9)), 'Có 372 quyển sách xếp đều vào 3 giá. Mỗi giá có bao nhiêu quyển sách?', 'Biết trường hợp thương có chữ số 0.', CH, pham='số có ba chữ số cho số có một chữ số')
dt(3, 54, '+', co_nho('+', 1200, 7800, 1100, 6900, True, 9999), 'Tháng Một nhà máy làm được 3 458 đôi giày, tháng Hai làm được 2 715 đôi. Cả hai tháng làm được bao nhiêu đôi?', 'Biết nhớ ở nhiều hàng.', NC, pham='trong phạm vi 10 000')
dt(3, 55, '-', co_nho('-', 2300, 9800, 1100, 7900, True), 'Sân vận động có 8 250 ghế, đã có 5 670 người ngồi. Còn bao nhiêu ghế trống?', 'Biết nhớ ở nhiều hàng.', NT, pham='trong phạm vi 10 000')
dt(3, 56, 'x', lambda: chon([(a, k) for a in range(1021, 4600, 7) for k in range(2, 8) if a * k < 10000]), 'Mỗi chuyến xe chở 1 250 viên gạch. 4 chuyến như thế chở được bao nhiêu viên gạch?', 'Biết nhớ khi nhân.', NN, pham='số có bốn chữ số với số có một chữ số')
dt(3, 57, ':', lambda: (rr(1100, 9800), rr(2, 9)), 'Có 8 436 chai nước xếp đều lên 4 xe tải. Mỗi xe chở bao nhiêu chai nước?', 'Biết trường hợp thương có chữ số 0.', CH, pham='số có bốn chữ số cho số có một chữ số')
dt(3, 63, '+', co_nho('+', 12000, 78000, 11000, 69000, True, 99999), 'Một tỉnh có 36 450 hộ dân ở huyện A và 28 725 hộ dân ở huyện B. Hai huyện có bao nhiêu hộ dân?', 'Biết nhớ ở nhiều hàng.', NC, pham='trong phạm vi 100 000')
dt(3, 64, '-', co_nho('-', 23000, 98000, 11000, 79000, True), 'Nông trại thu hoạch 84 500 kg lúa, đã bán 56 250 kg. Nông trại còn lại bao nhiêu ki-lô-gam lúa?', 'Biết nhớ ở nhiều hàng.', NT, pham='trong phạm vi 100 000')
dt(3, 70, 'x', lambda: chon([(a, k) for a in range(10210, 46000, 113) for k in range(2, 8) if a * k < 100000]), 'Mỗi tháng nhà máy sản xuất 12 350 chiếc khẩu trang. 6 tháng sản xuất được bao nhiêu chiếc?', 'Biết nhớ khi nhân.', NN, pham='số có năm chữ số với số có một chữ số')
dt(3, 71, ':', lambda: (rr(11000, 98000), rr(2, 9)), 'Có 62 480 cây giống chia đều cho 4 xã trồng rừng. Mỗi xã nhận bao nhiêu cây giống?', 'Biết trường hợp thương có chữ số 0.', CH, pham='số có năm chữ số cho số có một chữ số')
dt(4, 2, '+', co_nho('+', 12000, 78000, 11000, 69000, True, 99999), 'Ôn lại cách đặt tính với các số có năm chữ số – nền tảng để học các số lớn hơn.', 'Ôn tập đặt tính trong phạm vi 100 000.', NC, pham='trong phạm vi 100 000')
dt(4, 22, '+', co_nho('+', 120000, 780000, 110000, 690000, True), 'Năm trước tỉnh trồng 345 600 cây, năm nay trồng 412 850 cây. Cả hai năm trồng được bao nhiêu cây?', 'Biết nhớ ở nhiều hàng liên tiếp.', NC, pham='các số có nhiều chữ số')
dt(4, 23, '-', co_nho('-', 230000, 980000, 110000, 790000, True), 'Một thành phố có 865 400 người, trong đó 438 900 người ở nội thành. Ngoại thành có bao nhiêu người?', 'Biết nhớ ở nhiều hàng liên tiếp.', NT, pham='các số có nhiều chữ số')
dt(4, 38, 'x', lambda: (rr(21000, 220000), rr(3, 9)), 'Mỗi giờ nhà máy đóng được 24 350 chai nước. 6 giờ đóng được bao nhiêu chai?', 'Biết nhớ khi nhân số có nhiều chữ số.', NN, pham='số có nhiều chữ số với số có một chữ số')
dt(4, 39, ':', lambda: (rr(110000, 980000), rr(3, 9)), 'Có 157 440 quyển sách giáo khoa chia đều cho 4 huyện. Mỗi huyện nhận bao nhiêu quyển?', 'Biết trường hợp thương có chữ số 0.', CH, pham='số có nhiều chữ số cho số có một chữ số')

# ---------- Số tự nhiên: đọc, viết, cấu tạo ----------
def so_ncs(lo, hi, gt, tenso, them=(), hinh=None):
    n = len(str(hi)) if hi % 10 else len(str(hi - 1)); g = lambda: rr(lo, hi)
    def ct(x): s = str(x); return ' + '.join(fmt(int(c) * 10 ** (len(s) - 1 - i)) for i, c in enumerate(s) if c != '0')
    def hg(x): s = str(x); return ', '.join('%s %s' % (c, HANG[len(s) - 1 - i]) for i, c in enumerate(s))
    a, b, c, d = g(), g(), g(), g(); L = max(len(str(a)), len(str(d)))
    fig = hinh(a) if hinh else (bang([hoa(HANG[i]) for i in range(L - 1, -1, -1)], [list(str(a).rjust(L)), list(str(d).rjust(L))], co=15 if L > 5 else 17), 'Mỗi chữ số đứng ở một hàng; giá trị của chữ số phụ thuộc vào hàng mà nó đứng.')
    p = rr(0, L - 2); sx = str(b); ch = [i for i in range(len(sx)) if sx[i] != '0' and sx.count(sx[i]) == 1] or [0]; p = chon(ch); gtr = int(sx[p]) * 10 ** (len(sx) - 1 - p); hh = HANG[len(sx) - 1 - p]
    q = [mc('Số “%s” viết là:' % doc(a), fmt(a), [fmt(x) for x in (int(str(a)[::-1]) if str(a)[-1] != '0' else a + 9, a + 10, a - 10 if a > 10 else a + 1, a + 100 if a > 99 else a + 2)], '%s: %s.' % (hoa(doc(a)), hg(a)), giu=True),
         mc('Trong số %s, chữ số %s có giá trị là:' % (fmt(b), sx[p]), fmt(gtr), [fmt(x) for x in (int(sx[p]), gtr * 10, gtr // 10 if gtr > 9 else gtr + 10, gtr * 100)], 'Chữ số %s đứng ở hàng %s nên có giá trị %s.' % (sx[p], hh, fmt(gtr))),
         sa('Viết số gồm: %s.' % hg(c), kq(c), 'Viết các chữ số lần lượt từ hàng cao đến hàng thấp: %s.' % fmt(c)),
         tf('Cho số %s. Đúng hay sai?' % fmt(d), [('Số này đọc là “%s”.' % doc(d), True), ('Chữ số hàng đơn vị là %s.' % str(d)[-1], True), ('Số liền sau của nó là %s.' % fmt(d + 1), True), ('Số liền trước của nó là %s.' % fmt(d + 1 if d % 2 else d - 2), False)], 'Số liền sau hơn 1 đơn vị (%s), số liền trước kém 1 đơn vị (%s).' % (fmt(d + 1), fmt(d - 1)))]
    ds = []
    while len(ds) < 4:
        x = g()
        if x not in ds: ds.append(x)
    q.append(match('Nối mỗi số với cách đọc đúng:', [(fmt(x), doc(x)) for x in ds], 'Đọc từ hàng cao đến hàng thấp, chú ý các từ “linh, mốt, tư, lăm”.')); ds = sorted({g() for _ in range(9)})[:4] if hi > 30 else sorted(lay(range(lo, hi + 1), 4))
    q.append(ord_('Sắp xếp các số theo thứ tự từ bé đến lớn:', [fmt(x) for x in ds], 'So sánh số chữ số, rồi so sánh từng hàng từ trái sang phải: ' + ' < '.join(fmt(x) for x in ds) + '.'))
    e = g(); f = g()
    return Bai(gt, ['Đọc, viết được %s.' % tenso, 'Nhận biết giá trị của chữ số theo hàng.', 'Viết được số thành tổng các hàng.'],
        [('Cấu tạo, cách đọc và viết số', ['Số %s gồm %s.' % (fmt(a), hg(a)), 'Viết là **%s**, đọc là **%s**.' % (fmt(a), doc(a)), 'Viết số từ hàng cao nhất đến hàng thấp nhất; hàng nào không có đơn vị nào thì viết chữ số **0**.'], [fig]), ('Viết số thành tổng', ['%s = %s.' % (fmt(d), ct(d)), 'Hai số liền nhau hơn hoặc kém nhau **1 đơn vị**.'] + list(them))],
        [('Dạng 1. Đọc và viết số', ['Tách số theo từng hàng.', 'Đọc (viết) lần lượt từ trái sang phải.']), ('Dạng 2. Tìm giá trị của chữ số', ['Xác định chữ số đứng ở hàng nào.', 'Lấy chữ số nhân với 1, 10, 100… tương ứng với hàng đó.']), ('Dạng 3. Viết số thành tổng các hàng', ['Lấy giá trị của từng chữ số khác 0.', 'Viết thành tổng, bỏ qua các hàng bằng 0.'])],
        [('Viết số %s thành tổng các hàng.' % fmt(e), ['Số %s gồm %s.' % (fmt(e), hg(e)), 'Cộng giá trị của các hàng khác 0.'], '%s = %s.' % (fmt(e), ct(e))), ('Đọc số %s và cho biết số liền trước, số liền sau của nó.' % fmt(f), ['Đọc từ trái sang phải: %s.' % doc(f), 'Số liền trước: %s − 1; số liền sau: %s + 1.' % (fmt(f), fmt(f))], 'Số liền trước là %s, số liền sau là %s.' % (fmt(f - 1), fmt(f + 1)))],
        ['Hàng nào không có đơn vị thì viết chữ số 0, không được bỏ trống.', 'Khi đọc: “linh” dùng khi hàng chục bằng 0; “mốt”, “tư”, “lăm” dùng khi chữ số 1, 4, 5 đứng sau hàng chục từ hai mươi trở lên (riêng 15 đọc là mười lăm).' if hi > 99 else 'Khi đọc: 21 là “hai mươi mốt”, 24 là “hai mươi tư”, 15 là “mười lăm”.', 'Giá trị của chữ số tùy thuộc vào hàng mà nó đứng.'], q,
        ('Viết số liền trước, số liền sau của %s rồi viết số %s thành tổng các hàng.' % (fmt(b), fmt(b)), ['Số liền trước: %s; số liền sau: %s.' % (fmt(b - 1), fmt(b + 1)), '%s = %s.' % (fmt(b), ct(b))], [('Viết đúng số liền trước, liền sau', 1), ('Viết đúng tổng các hàng', 2)]))
def hk(a): return khoi(a), 'Mỗi tấm là 1 trăm, mỗi thanh là 1 chục, mỗi ô vuông nhỏ là 1 đơn vị.'
def sn(g, n, *a, **k): T[(g, n)] = lambda: so_ncs(*a, **k)
sn(1, 21, 11, 99, 'Đếm que tính: cứ 10 que bó thành một bó 1 chục. 3 bó và 5 que rời là 35 que.', 'các số có hai chữ số', hinh=hk)
sn(2, 1, 11, 99, 'Khởi động lớp 2: ôn lại cách đếm, đọc, viết các số đến 100 bằng các bó chục và que rời.', 'các số đến 100', hinh=hk)
sn(2, 51, 101, 998, 'Trong thư viện có 253 quyển sách: 2 trăm, 5 chục và 3 đơn vị.', 'các số có ba chữ số', hinh=hk)
sn(2, 52, 111, 998, 'Số 356 giống như một tòa nhà ghép từ 3 tấm trăm, 5 thanh chục và 6 khối đơn vị.', 'số dưới dạng tổng các trăm, chục, đơn vị', hinh=hk)
sn(3, 1, 101, 998, 'Cùng Rô-bốt ôn lại các số đến 1 000 trước khi khám phá những số lớn hơn.', 'các số đến 1 000', hinh=hk)
sn(3, 45, 1001, 9998, 'Đỉnh Phan-xi-păng cao 3 143 m – một số có bốn chữ số: 3 nghìn, 1 trăm, 4 chục, 3 đơn vị.', 'các số có bốn chữ số', ['**10 nghìn** viết là 10 000, đọc là **mười nghìn** (một vạn).'])
sn(3, 59, 10001, 99998, 'Một sân vận động có sức chứa 40 192 người – đó là số có năm chữ số.', 'các số có năm chữ số', ['Số 100 000 đọc là **một trăm nghìn** – số liền sau của 99 999.'])
sn(4, 1, 10001, 99998, 'Ôn lại các số có năm chữ số để sẵn sàng làm quen với hàng trăm nghìn, hàng triệu.', 'các số đến 100 000', ['Hàng: đơn vị, chục, trăm, nghìn, chục nghìn.'])
sn(4, 10, 100001, 999998, 'Dân số một tỉnh là 853 000 người. Để ghi được số người đó, ta cần số có sáu chữ số.', 'các số có sáu chữ số', ['Số **1 000 000** đọc là **một triệu**, bằng 10 trăm nghìn.'])
sn(4, 11, 100001, 9999998, 'Các hàng được gom thành lớp: cứ 3 hàng là một lớp – nhờ vậy số lớn trở nên dễ đọc.', 'số theo hàng và lớp', ['**Lớp đơn vị**: hàng đơn vị, chục, trăm. **Lớp nghìn**: hàng nghìn, chục nghìn, trăm nghìn.', '**Lớp triệu**: hàng triệu, chục triệu, trăm triệu.'])
sn(4, 12, 1000001, 999999998, 'Trái Đất cách Mặt Trăng khoảng 384 400 km, cách Mặt Trời khoảng 150 000 000 km – những con số ở lớp triệu.', 'các số trong phạm vi lớp triệu', ['Tách số thành từng lớp (mỗi lớp 3 chữ số) từ phải sang trái rồi đọc: lớp triệu – lớp nghìn – lớp đơn vị.'])
sn(5, 1, 100001, 999999998, 'Bắt đầu lớp 5, em ôn lại toàn bộ các số tự nhiên đã học: đọc, viết, so sánh, cấu tạo số.', 'các số tự nhiên', ['Trong hệ thập phân, cứ 10 đơn vị ở một hàng hợp thành 1 đơn vị ở hàng cao hơn liền nó.'])

# ---------- So sánh số ----------
def so_sanh(lo, hi, gt, mt='', buoc=1, qt=None):
    g = lambda: rr(lo // buoc, hi // buoc) * buoc; da = lambda a, b: '>' if a > b else '<' if a < b else '='
    def cap():
        a = g(); b = a
        while b == a: b = g() if R.random() < .4 else max(lo, min(hi, a + chon([-1, 1, 10, -10, 100, -100, 9]) * buoc))
        return a, b
    a, b = cap(); c, d = cap(); e, f = cap(); ds = sorted({g() for _ in range(12)}); ds = sorted(lay(ds, 4)); L = len(str(hi)); lon = max(ds)
    qt = qt or (['Số nào có **nhiều chữ số hơn** thì lớn hơn.'] if lo < 10 ** (L - 1) else []) + ['Hai số có cùng số chữ số: so sánh lần lượt từng cặp chữ số ở cùng một hàng, **từ trái sang phải** (từ hàng cao nhất).', 'Nếu tất cả các cặp chữ số đều bằng nhau thì hai số **bằng nhau**.']
    if hi <= 100: fig = (tia(ds[0] // 10 * 10, (ds[-1] // 10 + 1) * 10 if hi > 10 else 10, 1 if hi <= 10 else 5 * max(1, (ds[-1] // 10 - ds[0] // 10 + 1) // 5 or 1) if False else (1 if hi <= 10 else 10), ds), 'Trên tia số, số đứng bên phải luôn lớn hơn số đứng bên trái.')
    else: fig = (bang(['Số'] + [hoa(HANG[i]) for i in range(len(str(max(a, b))) - 1, -1, -1)], [[fmt(x)] + list(str(x).rjust(len(str(max(a, b))))) for x in (a, b)], co=15 if L > 5 else 16), 'So sánh %s và %s: đi từ hàng cao nhất, gặp hàng đầu tiên khác nhau thì dừng lại: %s %s %s.' % (fmt(a), fmt(b), fmt(a), da(a, b), fmt(b)))
    o = []; e2 = []; vd = [True, False, True, False]; R.shuffle(vd)
    for v in vd:
        x, y = cap(); t = da(x, y); o.append(('%s %s %s' % (fmt(x), t if v else ('<' if t == '>' else '>'), fmt(y)), v)); 
        if not v: e2.append('%s %s %s' % (fmt(x), t, fmt(y)))
    s4 = sorted(lay(sorted({g() for _ in range(15)}), 5))
    q = [mc('Dấu thích hợp điền vào chỗ chấm: %s … %s là:' % (fmt(c), fmt(d)), da(c, d), ['>', '<', '='], 'So sánh từng hàng từ trái sang phải: %s %s %s.' % (fmt(c), da(c, d), fmt(d))),
         mc('Số lớn nhất trong các số %s là:' % '; '.join(fmt(x) for x in R.sample(ds, 4)), fmt(lon), [fmt(x) for x in ds[:3]], 'Sắp xếp từ bé đến lớn: %s. Số lớn nhất là %s.' % (' < '.join(map(fmt, ds)), fmt(lon))),
         tf('Đúng hay sai?', o, 'Viết lại cho đúng: ' + '; '.join(e2) + '.'), ord_('Sắp xếp các số theo thứ tự từ bé đến lớn:', [fmt(x) for x in s4], ' < '.join(map(fmt, s4)) + '.'),
         sa('Số bé nhất trong các số %s là số nào?' % '; '.join(fmt(x) for x in R.sample(s4, 5)), kq(s4[0]), 'So sánh các số, số bé nhất là %s.' % fmt(s4[0]))]
    if hi > 10: q.append(sa('Tìm chữ số x lớn nhất để: %sx < %s.' % (fmt(a // 10) if a > 99 else a // 10, fmt(a // 10 * 10 + 7)), 6, 'Chỉ còn hàng đơn vị khác nhau: x < 7 nên x lớn nhất là 6.'))
    return Bai(gt, ['So sánh được hai số %s.' % mt, 'Tìm được số lớn nhất, bé nhất; sắp xếp các số theo thứ tự.', 'Dùng đúng các dấu >, <, =.'],
        [('Cách so sánh hai số', qt + ['Ví dụ: %s %s %s.' % (fmt(a), da(a, b), fmt(b))], [fig]), ('Dấu so sánh và tia số', ['Dấu **>** đọc là “lớn hơn”, dấu **<** đọc là “bé hơn”, dấu **=** đọc là “bằng”.', 'Đầu nhọn của dấu luôn quay về phía **số bé hơn**.'])],
        [('Dạng 1. Điền dấu >, <, =', ['So sánh số chữ số.', 'So sánh từng hàng từ trái sang phải.']), ('Dạng 2. Sắp xếp các số', ['Tìm số bé nhất (hoặc lớn nhất) trước.', 'Lần lượt tìm số tiếp theo trong các số còn lại.'])],
        [('So sánh %s và %s.' % (fmt(e), fmt(f)), ['So sánh số chữ số, rồi so sánh từng hàng từ trái sang phải.', 'Dừng ở hàng đầu tiên khác nhau.'], '%s %s %s.' % (fmt(e), da(e, f), fmt(f)))],
        ['Mũi nhọn của dấu chỉ vào số bé hơn.', 'Phải so sánh từ hàng cao nhất, không so sánh từ hàng đơn vị.', 'Trên tia số, số đứng bên phải lớn hơn số đứng bên trái.'], q,
        ('Viết các số %s theo thứ tự từ lớn đến bé.' % '; '.join(fmt(x) for x in R.sample(s4, 5)), ['So sánh các số với nhau, tìm số lớn nhất trước: %s.' % fmt(s4[-1]), 'Thứ tự từ lớn đến bé: %s.' % '; '.join(fmt(x) for x in s4[::-1])], [('Tìm đúng số lớn nhất và bé nhất', 1), ('Sắp xếp đúng toàn bộ dãy', 2)]))
def ss(g, n, *a, **k): T[(g, n)] = lambda: so_sanh(*a, **k)
ss(1, 4, 0, 10, 'Bạn có 4 viên bi, tớ có 3 viên bi: 4 > 3. Bạn có nhiều bi hơn tớ!', 'trong phạm vi 10', qt=['Đếm số lượng của mỗi nhóm rồi nối từng cặp; nhóm còn thừa có số **lớn hơn**.', 'Khi đếm 0, 1, 2, …, 10, số đếm trước **bé hơn** số đếm sau.'])
ss(1, 22, 11, 99, 'Hộp thứ nhất có 38 viên kẹo, hộp thứ hai có 41 viên kẹo. Hộp nào nhiều kẹo hơn?', 'có hai chữ số', qt=['So sánh **số chục** trước: số nào có số chục lớn hơn thì lớn hơn.', 'Nếu số chục bằng nhau thì so sánh **số đơn vị**.'])
ss(2, 50, 100, 1000, 'Trường em có 400 bạn, trường bạn có 600 bạn. Cả hai đều là số tròn trăm – so sánh thật dễ!', 'tròn trăm, tròn chục', 10)
ss(2, 53, 101, 998, 'Con voi nặng 850 kg, con hà mã nặng 805 kg. Con nào nặng hơn?', 'có ba chữ số')
ss(3, 46, 981, 9998, 'Núi Bà Đen cao 986 m, núi Tây Côn Lĩnh cao hơn 2 400 m. Núi nào cao hơn?', 'trong phạm vi 10 000')
ss(3, 60, 9801, 99998, 'Hai xã có 25 480 và 25 048 cây thông. Xã nào trồng nhiều hơn?', 'trong phạm vi 100 000')
ss(4, 14, 98001, 9999998, 'So sánh dân số hai tỉnh, ta so sánh các số có nhiều chữ số.', 'có nhiều chữ số')
