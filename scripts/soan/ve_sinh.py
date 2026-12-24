"""Hình minh họa Sinh học: mạch DNA, sơ đồ phiên mã – dịch mã, operon Lac, tháp sinh thái, bộ nhiễm sắc thể, tim người, cung phản xạ."""
from khung import *
MB = {'A': '#2f6fdf', 'T': '#c93a58', 'U': '#8a4fc7', 'G': '#4c8a1c', 'C': '#c07a12'}
BS = {'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G'}
def dna(day, rna=False):
    """hai mạch DNA bổ sung (hoặc mạch khuôn DNA và mRNA khi rna=True)"""
    n = len(day); w = min(44, 500 / n); x0 = 70 + (500 - w * n) / 2; s = S(640, 190)
    s.rect(x0 - 8, 34, w * n + 16, 12, '#8fb3e8', r=6); s.rect(x0 - 8, 144, w * n + 16, 12, '#c9a9ea' if rna else '#e8a3b2', r=6)
    s.chu(x0 - 26, 46, "3'" if rna else "5'", 17, b=True); s.chu(x0 + w * n + 28, 46, "5'" if rna else "3'", 17, b=True); s.chu(x0 - 26, 156, "5'" if rna else "3'", 17, b=True); s.chu(x0 + w * n + 28, 156, "3'" if rna else "5'", 17, b=True)
    for i, b in enumerate(day):
        c = 'U' if rna and b == 'A' else BS[b]; x = x0 + i * w
        s.rect(x + 3, 46, w - 6, 42, MB[b], r=4); s.chu(x + w / 2, 74, b, 20, '#fff', b=True); s.rect(x + 3, 102, w - 6, 42, MB[c], r=4); s.chu(x + w / 2, 130, c, 20, '#fff', b=True)
        for j in range(3 if b in 'GC' else 2): s.duong(x + w / 2 - 6 + j * 6 if b in 'GC' else x + w / 2 - 4 + j * 8, 90, x + w / 2 - 6 + j * 6 if b in 'GC' else x + w / 2 - 4 + j * 8, 100, '#555', 1.6)
    s.chu(320, 22, 'mạch khuôn của gene' if rna else 'mạch 1', 14, '#555'); s.chu(320, 178, 'mRNA (A–U, T–A, G–C, C–G)' if rna else 'mạch 2 (A–T: 2 liên kết hydrogen; G–C: 3 liên kết)', 14, '#555')
    return s
def operon(co=False):
    """operon Lac: co=False không có lactose, co=True có lactose"""
    s = S(640, 220); ds = [('lacI', 14, 74, 'cam'), ('P', 128, 52, 'xanh'), ('O', 184, 52, 'do'), ('lacZ', 240, 124, 'lam'), ('lacY', 368, 124, 'lam'), ('lacA', 496, 124, 'lam')]
    s.duong(8, 140, 632, 140, '#777', 4)
    for t, x, w, m in ds: s.rect(x, 122, w, 36, X.get(m, '#c07a12'), r=6); s.chu(x + w / 2, 146, t, 17, '#fff', b=True)
    s.chu(51, 180, 'gene điều hòa', 13); s.chu(154, 180, 'promoter', 13); s.chu(212, 180, 'operator', 13); s.chu(430, 180, 'các gene cấu trúc', 13)
    s.mui(51, 116, 51, 92, X['xam'], 2.5)
    if co:
        s.emo(60, 62, '🔒', 34); s.chu(14, 34, 'protein ức chế gắn với lactose → bất hoạt', 14, X['do'], 'start', b=True)
        s.tron(154, 104, 26, '#cfe8b9', X['xanh'], 2, 15); s.chu(154, 109, 'RNA pol', 11.5, b=True); s.mui(186, 100, 612, 100, X['xanh'], 3.5); s.chu(420, 88, 'phiên mã diễn ra → tổng hợp enzyme phân giải lactose', 14, X['xanh'], b=True); s.chu(320, 208, 'Môi trường CÓ lactose: operon hoạt động', 15, b=True)
    else:
        s.chu(14, 34, 'protein ức chế (dạng hoạt động)', 14, X['do'], 'start', b=True); s.tron(51, 72, 22, '#f6c4cf', X['do'], 2); s.mui(78, 72, 196, 100, X['do'], 2.5); s.tron(210, 104, 22, '#f6c4cf', X['do'], 2, 17); s.chu(210, 109, '✕', 16, X['do'], b=True)
        s.chu(420, 88, 'RNA polymerase không trượt qua được → không phiên mã', 14, X['do'], b=True); s.chu(320, 208, 'Môi trường KHÔNG có lactose: operon bị ức chế', 15, b=True)
    return s
def thapst(ds):
    """tháp sinh thái: [(tên bậc, giá trị, hình)] từ đáy lên"""
    n = len(ds); s = S(640, 20 + 54 * n); w = 420
    for i, (t, v, e) in enumerate(ds):
        y = 12 + 54 * (n - 1 - i); d = w - i * (w - 90) / max(1, n - 1); s.rect(225 - d / 2, y, d, 48, NEN[i % 6], DAM[i % 6], 4, 2); s.emo(225, y + 24, e, 30); s.chu(450, y + 22, t, 16, DAM[i % 6], 'start', b=True); s.chu(450, y + 41, v, 14, a='start')
    return s
def nst(ds, chu=()):
    """bộ nhiễm sắc thể đơn giản: ds = [(số chiếc, cao, màu)] theo cặp; chu = nhãn"""
    s = S(640, 170); w = 600 / len(ds); M = {'do': X['do'], 'lam': X['lam'], 'xanh': X['xanh'], 'tim': '#8a4fc7', 'cam': '#c07a12'}
    for i, (k, h, m) in enumerate(ds):
        cx = 20 + w * (i + .5)
        for j in range(k):
            x = cx + (j - (k - 1) / 2) * 22; s.rect(x - 7, 74 - h / 2, 14, h, M[m], r=7); s.rect(x - 9, 68, 18, 8, '#fff', M[m], 4, 2)
        if i < len(chu): s.chu(cx, 152, chu[i], 15, b=True)
    return s
def tim():
    """sơ đồ bốn ngăn tim"""
    s = S(640, 270); N = [('Tâm nhĩ phải', 150, 40, '#c9daf8', X['lam']), ('Tâm nhĩ trái', 325, 40, '#f8cdd6', X['do']), ('Tâm thất phải', 150, 140, '#a9c4f3', X['lam']), ('Tâm thất trái', 325, 140, '#f2a6b5', X['do'])]
    for t, x, y, f, v in N: s.rect(x, y, 165, 90, f, v, 14, 3); s.chu(x + 82, y + 50, t, 17, v, b=True)
    s.mui(232, 118, 232, 152, X['xam'], 4); s.mui(407, 118, 407, 152, X['xam'], 4)
    s.mui(20, 85, 144, 85, X['lam'], 4); s.chu(74, 74, 'tĩnh mạch chủ', 14, X['lam'], b=True); s.mui(620, 85, 496, 85, X['do'], 4); s.chu(560, 74, 'tĩnh mạch phổi', 14, X['do'], b=True)
    s.mui(144, 185, 20, 185, X['lam'], 4); s.chu(74, 174, 'động mạch phổi', 14, X['lam'], b=True); s.mui(496, 185, 620, 185, X['do'], 4); s.chu(560, 174, 'động mạch chủ', 14, X['do'], b=True)
    s.chu(320, 256, 'Xanh: máu nghèo O₂; đỏ: máu giàu O₂. Van tim giúp máu chảy một chiều.', 14, '#555')
    return s
