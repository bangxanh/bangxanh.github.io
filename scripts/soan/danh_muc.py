"""Tạo khung danh mục bài (chỉ các dòng #, ##, ###) cho những sách chưa có trong noi-dung/bai, từ danh_muc.txt. Bài đánh số liên tục trong sách; phần "Địa lí:" của sách Lịch sử và Địa lí đánh số lại từ 1."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'noi-dung', 'bai')
sach = []
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'danh_muc.txt'), encoding='utf-8'):
    l = l.strip()
    if l.startswith('# '): sach.append([l]); n = 0; dia = False
    elif l.startswith('## '):
        if l.startswith('## Địa lí:') and not dia: n = 0; dia = True
        sach[-1].append(l)
    elif l:
        for t in l.split(';'): n += 1; sach[-1].append('### Bài %d. %s' % (n, t.strip()))
tong = 0
for s in sach:
    g, m, _ = [x.strip() for x in s[0][2:].split('|')]; f = os.path.join(R, '%s-%s.txt' % (g, m)); cu = open(f, encoding='utf-8').read() if os.path.exists(f) else ''
    if s[0] in cu.split('\n'): continue
    open(f, 'w', encoding='utf-8').write((cu.rstrip('\n') + '\n\n' if cu else '') + '\n'.join(s) + '\n'); tong += sum(x.startswith('### ') for x in s); print(s[0], sum(x.startswith('### ') for x in s))
print('thêm', tong, 'bài vào danh mục')
