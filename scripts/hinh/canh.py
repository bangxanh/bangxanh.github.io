"""Bộ dụng cụ vẽ cảnh minh họa có chuyển động (SVG thuần, 640 × 360). Dùng: from canh import *; luu(ten, noi_dung).
Chuyển động viết bằng CSS trong tệp SVG nên chạy được trong thẻ <img>; máy đặt giảm chuyển động thì hình đứng yên."""
import math, os, re
def sach_(s): return re.sub(r'<(?!/?tspan)', '&lt;', s).replace('  ', '\u00a0 ')
PHONG = "font-family=\"'Be Vietnam Pro',Nunito,Arial,sans-serif\""
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'noi-dung', 'hinh', 'chung')
CSS = """@keyframes lac{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}@keyframes lacm{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}@keyframes nhun{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes troi{from{transform:translateX(-30px)}to{transform:translateX(30px)}}@keyframes quay{to{transform:rotate(360deg)}}@keyframes nhay{0%,100%{opacity:1}50%{opacity:.25}}@keyframes roi{from{transform:translateY(-14px);opacity:0}30%{opacity:1}to{transform:translateY(26px);opacity:0}}@keyframes no{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.5);opacity:0}}@keyframes chay{to{stroke-dashoffset:-40}}@keyframes tho{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}
.lac{animation:lac 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.lacm{animation:lacm 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.nhun{animation:nhun 2.2s ease-in-out infinite}.troi{animation:troi 9s ease-in-out infinite alternate}.quay{animation:quay 9s linear infinite;transform-box:fill-box;transform-origin:center}.nhay{animation:nhay 1.8s ease-in-out infinite}.roi{animation:roi 1.3s linear infinite}.roi:nth-of-type(3n){animation-delay:-.45s}.roi:nth-of-type(3n+1){animation-delay:-.9s}.no{animation:no 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}.chay{stroke-dasharray:8 6;animation:chay 1.6s linear infinite}.tho{animation:tho 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}"""
X, L, D, V, T, C = '#1f5640', '#2f6fde', '#d4452f', '#f2b63a', '#7a4fb0', '#0f8f9a'   # xanh lá, lam, đỏ, vàng, tím, ngọc
def g(s, x=0, y=0, k=1, r=0, c='', tre=None):
    """nhóm: dời, phóng, xoay; lớp chuyển động c đặt ở nhóm trong để không đè phép dời"""
    t = f'translate({x} {y})' + (f' scale({k})' if k != 1 else '') + (f' rotate({r})' if r else '')
    st = f' style="animation-delay:{tre}s"' if tre is not None else ''
    return f'<g transform="{t}">' + (f'<g class="{c}"{st}>{s}</g>' if c else s) + '</g>'
def r(x, y, w, h, f, rx=0, s='none', sw=2, o=1): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{s}" stroke-width="{sw}"' + (f' opacity="{o}"' if o != 1 else '') + '/>'
def c(x, y, R, f, s='none', sw=2, o=1, k=''): return f'<circle cx="{x}" cy="{y}" r="{R}" fill="{f}" stroke="{s}" stroke-width="{sw}"' + (f' opacity="{o}"' if o != 1 else '') + (f' class="{k}"' if k else '') + '/>'
def e(x, y, a, b, f, s='none', sw=2, o=1): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{s}" stroke-width="{sw}"' + (f' opacity="{o}"' if o != 1 else '') + '/>'
def p(d, f='none', s='none', sw=3, k='', o=1): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' + (f' class="{k}"' if k else '') + (f' opacity="{o}"' if o != 1 else '') + '/>'
def l(a, b, u, v, s='#1d2b25', sw=3, k='', dut=0): return f'<line x1="{a}" y1="{b}" x2="{u}" y2="{v}" stroke="{s}" stroke-width="{sw}" stroke-linecap="round"' + (f' class="{k}"' if k else '') + (f' stroke-dasharray="{dut} {dut}"' if dut else '') + '/>'
def t(x, y, s, cs=17, f='#1d2b25', a='middle', b=700, ng=0): return f'<text x="{x}" y="{y}" font-size="{cs}" fill="{f}" text-anchor="{a}" font-weight="{b}" {PHONG}' + (' font-style="italic"' if ng else '') + f'>{sach_(s)}</text>'
def mt(x, y, s, cs=20, f='#1d2b25', a='middle', ng=1): return f'<text x="{x}" y="{y}" font-size="{cs}" fill="{f}" text-anchor="{a}" font-family="\'Times New Roman\',Tinos,serif"' + (' font-style="italic"' if ng else '') + f'>{sach_(s)}</text>'
def chi(s): return f'<tspan dy="5" font-size="70%">{s}</tspan><tspan dy="-5">&#8203;</tspan>'
def nhan(x, y, s, f=X, cs=16):
    w = len(s) * cs * .56 + 20; x = max(w / 2 + 5, min(635 - w / 2, x)); return r(x - w / 2, y - cs * .98, w, cs * 1.62, '#ffffff', cs * .8, f, 1.8) + t(x, y + cs * .22, s, cs, f)
CHU = {}; _cho = []
def chan(s, f=X): _cho[:] = [s]; return ''   # lời dưới hình: ghi ra chu-thich.json, trang web hiện thành chữ thật
def mui(a, b, u, v, s='#1d2b25', sw=3.5, k='', d=11):
    G = math.atan2(v - b, u - a); q = [(u - d * math.cos(G + z), v - d * math.sin(G + z)) for z in (-.45, .45)]
    ex, ey = u - d * .7 * math.cos(G), v - d * .7 * math.sin(G)
    return l(a, b, round(ex, 1), round(ey, 1), s, sw, k) + f'<path d="M{u} {v}L{q[0][0]:.1f} {q[0][1]:.1f}L{q[1][0]:.1f} {q[1][1]:.1f}Z" fill="{s}"/>'
def do_thi(f, a, b, x0, y0, kx, ky, s=D, sw=3.5, n=90, k=''):
    q = []; mo = 1
    for i in range(n + 1):
        x = a + (b - a) * i / n; y = f(x); q.append(('M' if mo else 'L') + f'{x0 + x * kx:.1f} {y0 - y * ky:.1f}'); mo = 0
    return p(''.join(q), 'none', s, sw, k)
def truc(x0, y0, a, b, u, v, tx='x', ty='y'): return mui(a, y0, b, y0, '#4a5a52', 2) + mui(x0, u, x0, v, '#4a5a52', 2) + mt(b - 4, y0 + (20 if y0 < 302 else -9), tx, 18, a='end' if len(tx) > 3 else 'middle') + mt(x0 - 14, v + 10, ty, 18) + mt(x0 - 11, y0 + (18 if y0 < 306 else 14), 'O', 16, ng=0)
def troi(a='#bfe4f7', b='#eef9ff'): return f'<defs><linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>' + r(0, 0, 640, 360, 'url(#tr)')
def dat(y=250, f='#8cc665', f2='#6fae4c'): return p(f'M0 {y + 14}Q160 {y - 16} 320 {y + 6}T640 {y}V360H0Z', f) + p(f'M0 {y + 60}Q200 {y + 30} 400 {y + 58}T640 {y + 44}V360H0Z', f2)
def mattroi(x, y, R=30): return g(''.join(l(0, -R - 8, 0, -R - 18, '#f5b82e', 5).replace('<line', f'<line transform="rotate({i * 36})"') for i in range(10)), x, y, 1, 0, 'quay') + c(x, y, R, '#ffd34d', '#f0a81e', 3)
def may(x, y, k=1, f='#ffffff', tre=0): return g(e(0, 0, 44, 18, f) + c(-16, -12, 18, f) + c(12, -16, 23, f), x, y, k, 0, 'troi', tre)
def cay(x, y, k=1, f='#3f9b4a', qua=''):
    s = p('M-8 0C-5 -30 -7 -50 -5 -72H6C7 -50 6 -30 10 0Z', '#8a5a34') + ''.join(c(a, b, R, f) for a, b, R in ((0, -118, 34), (-30, -92, 28), (30, -92, 28), (0, -82, 30))) + c(-12, -124, 12, '#ffffff', o=.14)
    if qua: s += ''.join(c(a, b, 7, qua) for a, b in ((-26, -98), (4, -84), (28, -100), (-6, -122), (14, -112)))
    return g(s, x, y, k, 0, 'lac')
def nha(x, y, k=1, t1='#fff3dc', m='#c9512f'): return g(r(-60, -72, 120, 72, t1, 2, '#c9a77a') + p('M-74 -70L0 -122L74 -70Z', m) + r(-16, -44, 32, 44, '#8a5a34', 2) + c(9, -22, 2.5, '#f2cf63') + r(-50, -56, 26, 24, '#a9dcf2', 2, '#8a5a34') + r(24, -56, 26, 24, '#a9dcf2', 2, '#8a5a34'), x, y, k)
def nguoi(x, y, k=1, ao=L, quan='#33425b', toc='#2b211c', nu=0, tay=(28, -28), da='#f6cfa8', gia=0, mu='', c_='', cuoi=1, tre=None):
    """người đứng, chân ở (x, y), cao khoảng 104; tay = góc nâng hai tay (0 buông thẳng)"""
    if gia: toc = '#d9d9d9'
    def canh(d, z):
        a = math.radians(90 - z); return p(f'M{d * 13} -62L{d * 13 + math.cos(a) * 32 * (1 if d > 0 else -1) * 1:.1f} {-62 + math.sin(a) * 32:.1f}', 'none', ao, 9) + c(round(d * 13 + math.cos(a) * 34 * d, 1), round(-62 + math.sin(a) * 34, 1), 5, da)
    than = (p('M-13 -70H13L22 -28H-22Z', ao) + l(-7, -28, -7, -3, da, 8) + l(7, -28, 7, -3, da, 8)) if nu else (r(-15, -70, 30, 40, ao, 8) + l(-7, -32, -7, -3, quan, 10) + l(7, -32, 7, -3, quan, 10))
    dau = c(0, -86, 17, da) + (p('M-19 -72C-24 -112 24 -112 19 -72L14 -90C6 -98 -8 -98 -14 -90Z', toc) if nu else p('M-17 -86C-20 -110 20 -110 17 -86C10 -97 -8 -98 -17 -86Z', toc))
    mat = c(-6, -86, 2, '#222') + c(6, -86, 2, '#222') + p('M-6 -78Q0 -73 6 -78' if cuoi else 'M-5 -76Q0 -80 5 -76', 'none', '#a33a2c', 2) + c(-11, -80, 3, '#f39a8a', o=.6) + c(11, -80, 3, '#f39a8a', o=.6)
    s = e(0, 0, 20, 4, '#000000', o=.12) + than + canh(-1, abs(tay[1])) + canh(1, tay[0]) + l(-10, -1, -4, -1, '#3b2a20', 6) + l(5, -1, 11, -1, '#3b2a20', 6) + dau + mat + mu
    return g(s, x, y, k, 0, c_, tre)
NON = p('M-26 -94L0 -114L26 -94Z', '#ecd9a0', '#c9ae6a', 1.5)
def ca(x, y, k=1, f='#f08a3c', tre=0, huong=1): return g(e(0, 0, 24, 12, f) + p('M-20 0L-38 -12V12Z', f) + p('M-4 -11Q4 -22 12 -9Z', f) + c(13, -3, 3, '#fff') + c(14, -3, 1.6, '#222') + p('M4 -8Q0 0 4 8', 'none', '#ffffff', 2, o=.6), x, y, k * huong if huong > 0 else k, 0, 'troi', tre)
def bo(x, y, k=1, f='#c98a4b'): return g(e(0, -46, 46, 24, f) + ''.join(r(a, -36, 9, 36, f, 3) for a in (-34, -20, 14, 28)) + e(54, -62, 18, 13, f) + e(68, -58, 8, 8, '#f3cdb0') + p('M46 -74Q44 -88 38 -86M60 -76Q64 -88 70 -84', 'none', '#f3ead2', 4) + c(57, -65, 2.4, '#222') + p('M-45 -52Q-60 -40 -54 -20', 'none', f, 4), x, y, k)
def ga(x, y, k=1): return g(p('M-20 -18Q-34 -34 -28 -44Q-14 -34 0 -34Q12 -34 14 -46Q26 -48 26 -34Q26 -8 2 -6Q-14 -6 -20 -18Z', '#e08a3c') + c(20, -46, 9, '#e08a3c') + p('M14 -54Q16 -64 20 -56Q24 -64 26 -54Z', D) + p('M28 -46L38 -43L28 -41Z', V) + c(22, -48, 1.8, '#222') + l(-2, -6, -4, 0, V, 3) + l(8, -6, 8, 0, V, 3) + p('M-10 -24Q0 -12 10 -24', 'none', '#b5642a', 2.5), x, y, k, 0, 'nhun')
def hoa(x, y, k=1, f='#f3799a'): return g(l(0, 0, 0, -34, '#3f8f45', 4) + e(8, -14, 9, 4, '#5cb35a') + ''.join(e(0, -45, 6, 10, f).replace('<ellipse', f'<ellipse transform="rotate({i * 72} 0 -36)"') for i in range(5)) + c(0, -36, 5, '#ffd34d'), x, y, k, 0, 'lac')
def luu(ten, s, viet=1):
    os.makedirs(RA, exist_ok=True)
    import json; tep = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chu-thich.json')
    if os.path.exists(tep) and not CHU: CHU.update(json.load(open(tep, encoding='utf-8')))
    CHU[ten] = _cho[0]; json.dump(CHU, open(tep, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    open(os.path.join(RA, ten + '.svg'), 'w', encoding='utf-8').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 328" width="640" height="328"><style>' + CSS + '</style><defs><clipPath id="kh"><rect width="640" height="328" rx="16"/></clipPath></defs><g clip-path="url(#kh)">' + s + '</g></svg>')
