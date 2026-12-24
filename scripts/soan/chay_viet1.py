"""Tạo bài Tiếng Việt 1 – Tập 1 (học âm, học vần, bài 1–83) từ viet1.txt: số|âm/vần:từ hình,từ hình;…|câu đọc"""
import sys, re, unicodedata as ud
from khung import *
import khung
R = khung.R
TH = {'\u0300': 'huyền', '\u0301': 'sắc', '\u0309': 'hỏi', '\u0303': 'ngã', '\u0323': 'nặng'}
AD = ['ngh', 'ch', 'gh', 'gi', 'kh', 'ng', 'nh', 'ph', 'qu', 'th', 'tr'] + list('bcdđghklmnprstvx')
def tach(t):
    """tiếng -> (âm đầu, vần, thanh)"""
    th = 'ngang'; o = ''
    for c in ud.normalize('NFD', t.lower()):
        if c in TH: th = TH[c]
        else: o += c
    o = ud.normalize('NFC', o); d = next((a for a in AD if o.startswith(a) and (a not in ('gi',) or len(o) > 2)), ''); v = o[len(d):]
    if d == 'gi' and v.startswith('ê'): v = 'i' + v
    if d == 'qu' and v.startswith('y'): v = 'u' + v
    if o == 'gì': d, v = 'g', 'i'
    return d, v, th
def co(a, t):
    d, v, _ = tach(t); return a in (d, v)
def tieng(a, tu): return next((x for x in tu.split() if co(a, x)), None)
def loai(a): return 'âm' if a in AD or a in 'aeêioôơuưy' else 'vần'
def the(nh):
    s = S(640, 18 + 118 * len(nh))
    for i, (a, ds) in enumerate(nh):
        y = 12 + 118 * i; f = DAM[i % 6]; s.rect(14, y, 120, 106, f, 'none', 16); s.chu(74, y + 72, a, 54 if len(a) < 3 else 42, '#fff', b=True); w = 480 / len(ds)
        for j, (t, e) in enumerate(ds): s.rect(144 + j * w, y, w - 8, 106, NEN[i % 6], f, 12, 1.5); s.emo(144 + j * w + w / 2 - 4, y + 42, e, 44); s.chu(144 + j * w + w / 2 - 4, y + 92, t, min(20, (w - 14) / len(t) * 1.85), X['den'], b=True)
    return s
def ghep(d, v, th, t):
    s = S(640, 110); o = [d] * bool(d) + [v] + ([{'huyền': '`', 'sắc': '´', 'hỏi': 'thanh hỏi', 'ngã': 'thanh ngã', 'nặng': 'thanh nặng'}[th] if False else 'thanh ' + th] if th != 'ngang' else []) + [t]; W = [(118 if x.startswith('thanh') else max(72, 26 + 20 * len(x))) if i < len(o) - 1 else max(110, 40 + 26 * len(x)) for i, x in enumerate(o)]; x = 320 - (sum(W) + 34 * (len(o) - 1)) / 2
    for i, z in enumerate(o):
        s.rect(x, 24, W[i], 62, NEN[i % 6] if i < len(o) - 1 else X['xanh'], DAM[i % 6], 12); s.chu(x + W[i] / 2, 66, z, 30 if not z.startswith('thanh') else 21, '#fff' if i == len(o) - 1 else DAM[i % 6], b=True); x += W[i]
        if i < len(o) - 1: s.chu(x + 17, 66, '+' if i < len(o) - 2 else '=', 28, b=True); x += 34
    return s
def nn(d, v, th): return ' + '.join(([d] if d else []) + [v]) + ('' if th == 'ngang' else ' + thanh ' + th)
DL = {}
for l in open('viet1.txt', encoding='utf-8'):
    n, b, c = l.strip().split('|'); nh = []
    for x in b.split(';'):
        a, w = x.split(':'); ds = [tuple(z.rsplit(' ', 1)) for z in w.split(',')]
        for t, e in ds: assert tieng(a, t), ('từ không chứa âm/vần', n, a, t)
        nh.append((a, ds))
    DL[int(n)] = (nh, c)
LUAT = {11: 'Âm **k** chỉ đứng trước **i, e, ê**; các trường hợp còn lại viết **c**: kẻ, kể, kí – ca, cô, cư.', 18: 'Âm **gh** chỉ đứng trước **i, e, ê**: ghi, ghẹ, ghế; còn lại viết **g**: gà, gô, gù.', 19: 'Âm **ngh** chỉ đứng trước **i, e, ê**: nghỉ, nghe, nghé; còn lại viết **ng**: ngô, ngủ, ngà.', 2: '**Dấu huyền** ( ` ) đặt trên đầu âm chính, đọc giọng xuống nhẹ: bà.', 3: '**Dấu sắc** ( ´ ) đặt trên đầu âm chính, đọc giọng đi lên: cá.', 6: '**Dấu hỏi** ( ̉ ) đọc giọng xuống rồi lên nhẹ: cỏ, thỏ.', 7: '**Dấu nặng** ( . ) đặt dưới âm chính, đọc giọng xuống mạnh: bộ, cọ.', 9: '**Dấu ngã** ( ~ ) đọc giọng gãy rồi lên cao: đỡ → đỗ, vỡ, mỡ.', 26: 'Âm **qu** luôn đi liền một khối: qu + a = qua, qu + ê = quê.', 28: 'Chữ **y** đứng một mình trong: y tá, ý nghĩ, y tế.', 63: 'Vần **yên** được viết khi trước nó không có âm đầu: yên, yến; có âm đầu thì viết **iên**: biển, tiên.', 64: 'Vần **yêu** được viết khi trước nó không có âm đầu: yêu, yếu; có âm đầu thì viết **iêu**: diều, chiều.'}
LUAT[9] = '**Dấu ngã** ( ~ ) đọc giọng gãy rồi lên cao: vỡ, mỡ, võ.'
def bai(n, on=None):
    if on: nh = [x for k in on for x in DL[k][0]]; cau = [DL[k][1] for k in on]
    else: nh, c = DL[n]; cau = [c]
    ten = ', '.join(a for a, _ in nh); lo = loai(nh[-1][0]) if not on else ('âm, vần' if len({loai(a) for a, _ in nh}) > 1 else loai(nh[0][0])); tatca = [(a, t, e) for a, ds in nh for t, e in ds]
    ngoai = [(a, t, e) for k, (h, _) in DL.items() for a, ds in h for t, e in ds if not any(co(b, x) for b, _ in nh for x in t.split())]
    q = []; a, t, e = R.choice(tatca); lac = R.sample(ngoai, 6); d, v, th = tach(tieng(a, t)); dt = tieng(a, t)
    q.append(mc('Từ nào có %s **%s**?' % (loai(a), a), '%s %s' % (e, t), ['%s %s' % (z[2], z[1]) for z in lac if a not in [y for x in z[1].split() for y in tach(x)[:2]]], 'Tiếng “%s” có %s %s.' % (dt, loai(a), a)))
    k = []; seen = set()
    for z in R.sample(tatca, len(tatca)):
        if z[2] not in seen and z[1] not in seen and len(k) < 4: k.append(z); seen |= {z[1], z[2]}
    q.append(match('Nối hình với từ thích hợp:', [(z[2], z[1]) for z in k], 'Nhìn hình, đọc to từ: ' + ', '.join(z[1] for z in k) + '.'))
    ys = []; dung = [True, False, True, False]; R.shuffle(dung); z4 = R.sample(tatca, 4); sua = []
    for (a1, t1, _), vv in zip(z4, dung):
        x = tieng(a1, t1); b = a1 if vv else R.choice([z[0] for z in tatca + ngoai if loai(z[0]) == loai(a1) and z[0] not in tach(x)[:2] and z[0] != a1]); ys.append(('Tiếng “%s” có %s “%s”.' % (x, loai(a1), b), vv))
        if not vv: sua.append('“%s” có %s “%s”' % (x, loai(a1), a1))
    q.append(tf('Đúng hay sai?', ys, 'Tiếng ' + '; tiếng '.join(sua) + '.'))
    gs = []
    for z in R.sample(tatca, len(tatca)):
        x = tieng(z[0], z[1]); d2, v2, t2 = tach(x)
        if d2 and v2 and x not in gs: gs.append(x)
    if len(gs) < 3: gs += [x for z in tatca for x in z[1].split() if all(tach(x)[:2]) and x not in gs]; gs = list(dict.fromkeys(gs))
    for x in gs[:2]: d2, v2, t2 = tach(x); q.append(sa('Ghép: %s được tiếng gì?' % nn(d2, v2, t2), x, '%s = %s.' % (nn(d2, v2, t2), x)))
    c0 = R.choice(cau).rstrip('.').split('. ')[0]; w = c0.split(' ')
    while len(w) > 6:
        i = min(range(len(w) - 1), key=lambda i: len(w[i]) + len(w[i + 1])); w[i:i + 2] = [w[i] + ' ' + w[i + 1]]
    if len(w) > 2 and len(set(w)) == len(w): q.append(ord_('Sắp xếp các tiếng, từ thành câu:', w, c0 + '.'))
    if len(gs) > 2: x = gs[2]; d2, v2, t2 = tach(x); sv = [z[0] for z in tatca + ngoai if loai(z[0]) == 'vần' and z[0] != v2] if loai(v2) == 'vần' else [y for y in 'aeêioôơuư' if y != v2]; q.append(mc('Tiếng “%s” gồm âm đầu nào và %s nào?' % (x, 'vần' if len(v2) > 1 else 'âm nào sau đó'.replace(' nào sau đó', '')), '%s và %s' % (d2, v2), ['%s và %s' % (d2, y) for y in R.sample(sorted(set(sv)), 2)] + ['%s và %s' % (R.choice([y for y in 'bmtlh' if y != d2]), v2)], '%s = %s.' % (nn(d2, v2, t2), x)))
    lt = [('Nhận biết %s' % (ten if len(ten) < 40 else 'các âm, vần đã học'), ['%s **%s** có trong: %s.' % (hoa1(loai(a)), a, ', '.join('**%s**' % t for t, _ in ds)) for a, ds in nh] + ([LUAT[n]] if n in LUAT and not on else []), [(the(nh[:4]), 'Nhìn hình, đọc to từng từ và tìm tiếng có %s.' % ', '.join(a for a, _ in nh[:4]))])]
    x = gs[0]; d2, v2, t2 = tach(x); lt.append(('Đánh vần', ['Đánh vần: **%s%s – %s** (đọc trơn: %s).' % (' – '.join([d2, v2]), ' – ' + ud.normalize('NFC', d2 + v2) if t2 != 'ngang' else '', (t2 + ' – ' + x) if t2 != 'ngang' else x, x), 'Đọc chậm từng phần, sau đó đọc trơn cả tiếng, cả từ.'], [(ghep(d2, v2, t2, x), 'Cách ghép tiếng “%s”.' % x)])); lt.append(('Đọc câu', cau + ['Chú ý ngắt nghỉ ở dấu phẩy, nghỉ hơi lâu hơn ở dấu chấm.']))
    y1 = gs[1]; d3, v3, t3 = tach(y1)
    return Bai(('Cùng ôn lại các %s: %s. Đọc thật to, thật rõ nhé!' % (lo, ten)) if on else 'Hôm nay em học %s %s. Nhìn hình đoán từ, rồi cùng đánh vần nào!' % (lo, ten), ['Nhận biết, đọc đúng %s: %s.' % (lo, ten), 'Ghép được tiếng, đọc được từ và câu ngắn.', 'Viết đúng chữ, đúng dấu thanh.'], lt,
        [('Dạng 1. Tìm tiếng có %s đã học' % lo, ['Đọc to từng từ.', 'Lắng nghe và nhìn kĩ các chữ cái để tìm %s cần tìm.' % lo]), ('Dạng 2. Ghép tiếng', ['Đọc âm đầu, rồi đến vần.', 'Thêm dấu thanh (nếu có) rồi đọc trơn.'])],
        [('Ghép %s được tiếng gì?' % nn(d3, v3, t3), ['Đọc: %s – %s.' % (d3, v3), 'Đọc trơn%s.' % ('' if t3 == 'ngang' else ', thêm thanh ' + t3)], 'Được tiếng **%s**.' % y1)], ['Ngồi thẳng lưng, mắt cách vở 25 – 30 cm khi viết.', 'Đọc đúng dấu thanh vì dấu thanh thay đổi thì nghĩa của tiếng cũng thay đổi: ba, bà, bá.'] + ([LUAT[n].replace('**', '')] if n in LUAT and not on else []), q,
        ('Viết vào vở mỗi từ một dòng: %s. Sau đó viết lại câu: “%s”' % (', '.join(z[1] for z in k[:3]), cau[0]), ['Viết đúng độ cao, khoảng cách các chữ.', ', '.join(z[1] for z in k[:3]), cau[0]], [('Viết đúng chữ, đúng dấu thanh', 2), ('Chữ đều, sạch đẹp', 1)]))
def hoa1(t): return t[:1].upper() + t[1:]
def chinhta():
    s = bangl([('c / k', 'k + i, e, ê', 'kim, kẻ, kê', 'c + a, o, ô, ơ, u, ư', 'cá, cò, cô'), ('g / gh', 'gh + i, e, ê', 'ghi, ghe, ghế', 'g + a, o, ô, ơ, u, ư', 'gà, gõ, gỗ'), ('ng / ngh', 'ngh + i, e, ê', 'nghỉ, nghe, nghé', 'ng + a, o, ô, ơ, u, ư', 'ngà, ngõ, ngủ')])
    return Bai('Khi nào viết c, khi nào viết k? Học thuộc quy tắc nhỏ này, em sẽ viết đúng chính tả!', ['Phân biệt được c/k, g/gh, ng/ngh.', 'Viết đúng chính tả các tiếng có âm đầu này.'], [('Quy tắc chính tả', ['Trước **i, e, ê** viết: **k, gh, ngh**.', 'Trước các âm còn lại (a, o, ô, ơ, u, ư…) viết: **c, g, ng**.'], [(s, 'Bảng quy tắc chính tả c/k, g/gh, ng/ngh.')])], [('Dạng 1. Điền âm đầu vào chỗ trống', ['Nhìn chữ đứng ngay sau chỗ trống.', 'Nếu là i, e, ê thì chọn k, gh, ngh.'])], [('Điền c hoặc k: …ẻ vở, …á cờ.', ['“…ẻ”: sau là e → k.', '“…á”: sau là a → c.'], 'kẻ vở, cá cờ.')], ['Nhớ bộ ba i – e – ê đi với k, gh, ngh.', 'Âm qu là trường hợp riêng: quà, quê.'],
        [mc('Từ nào viết đúng?', 'cái kéo', ['cái céo', 'cái qéo'], 'Trước e viết k.'), mc('Điền vào chỗ trống: con …é (con của trâu)', 'ngh', ['ng', 'gh'], 'Trước e viết ngh: nghé.'), sa('Điền g hoặc gh: cái …ế', 'gh', 'Trước ê viết gh: ghế.'), sa('Điền ng hoặc ngh: bắp …ô', 'ng', 'Trước ô viết ng: ngô.'), match('Nối âm đầu với phần còn lại để được từ đúng:', [('k', '…ẹo ngọt'), ('c', '…ây cao'), ('gh', '…i bài'), ('ng', '…ủ ngon')], 'kẹo, cây, ghi, ngủ.'), tf('Đúng hay sai?', [('“ghi nhớ” viết đúng.', True), ('“gế gỗ” viết đúng.', False), ('“nghỉ hè” viết đúng.', True), ('“kỉ luật” viết đúng.', True)], 'Phải viết “ghế gỗ”.')], ('Tìm và viết 2 từ có âm k, 2 từ có âm gh, 2 từ có âm ngh.', ['k: kem, kính.', 'gh: ghế, ghi.', 'ngh: nghe, nghỉ.'], [('Mỗi từ đúng', 2), ('Viết sạch đẹp', 1)]))
def bangl(ds):
    s = S(640, 24 + 78 * len(ds))
    for i, (a, b, c, d, e) in enumerate(ds):
        y = 14 + 78 * i; s.rect(14, y, 110, 66, DAM[i], 'none', 12); s.chu(69, y + 42, a, 24, '#fff', b=True)
        for x, p, q2 in ((132, b, c), (384, d, e)): s.rect(x, y, 244, 66, NEN[i], DAM[i], 12, 1.5); s.chu(x + 122, y + 27, p, 17, DAM[i], b=True); s.chu(x + 122, y + 53, q2, 17)
    return s
if __name__ == '__main__':
    D = {}
    for n in DL: R.seed(n); D[str(n)] = bai(n)
    R.seed(29); D['29'] = chinhta()
    for n in (5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80): R.seed(n); D[str(n)] = bai(n, [k for k in range(n - 4, n) if k in DL])
    for n, on in ((81, [21, 22, 23, 26]), (82, [33, 38, 42, 48]), (83, [57, 61, 69, 77])): R.seed(n); D[str(n)] = bai(n, on)
    print(len(D))
    if 'thu' not in sys.argv: ghi('1-van', D)
