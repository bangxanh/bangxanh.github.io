"""Gắn hình trong noi-dung/hinh/chung vào bài: sau mục lí thuyết đầu tiên chưa có hình. Chạy lại không gắn trùng."""
import re, json, os, sys
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); CHU = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chu-thich.json')))
M = {}
def m(tep, sach, s):
    for q in s.split():
        n, h = q.split(':'); 
        for i in n.split(','): M.setdefault((tep, sach, i), []).extend(h.split('+'))
m('1-khtn', '', '15:bo-phan-cay 17:con-vat 18:nuoi-vat 21:giac-quan 22:thap-dinh-duong+an-chin 23:van-dong 25:giac-quan 26:bau-troi 27:thoi-tiet 28:thoi-tiet')
m('2-khtn', '', '16,17:noi-song 18:bao-ve-moi-truong 20:noi-song 21:co-xuong 22:ngoi-dung 24:ho-hap 26:bai-tiet 29:thien-tai')
m('3-khtn', '', '13:bo-phan-cay 15:con-vat 16:nuoi-vat 17:bo-phan-cay 19:tieu-hoa 21:tim-mach 22,23:than-kinh 27:doi-khi-hau 28:be-mat-trai-dat 30:doi-khi-hau')
m('4-khtn', '', '1:nuoc-ba-the 5:khong-khi 6:gio-bao 8:bong-vat 9:cay-can-gi 10:am-thanh 11:am-thanh 12,13:truyen-nhiet 14:bong-vat 15:cay-can-gi 16,17:nuoi-vat 18:cay-can-gi 19:nam 21:nam-moc 22:nam 23,24:thap-dinh-duong 25:benh-dinh-duong 28:thap-dinh-duong 30:chuoi-thuc-an')
m('5-khtn', '', '1,2:dat-xoi-mon 4:nuoc-ba-the 5:bien-doi-chat 7,11:nang-luong-sach 15:sinh-san-dong-vat 20:vi-khuan 24:nam-nu 25,27:day-thi 28:moi-truong-song 29:bao-ve-moi-truong 30:moi-truong-song')
m('1-khxh', 'Tự nhiên', '1:gia-dinh 2,3:ngoi-nha 4:an-toan-trong-nha 5:ngoi-nha 6:lop-hoc 7,8:san-truong 9:lop-hoc 10:lang-que+pho-phuong 11:nghe-nghiep 14:lang-que')
m('1-khxh', 'Đạo đức', '4:trang-phuc 5:gia-dinh 6,7:cham-soc-ong-ba 8:cham-soc-ong-ba 9:cham-em 11:hoc-bai 12:lop-hoc 13,14:san-truong 15:don-dep 17:hoc-bai 18:khai-giang 19:don-dep 20:trung-thuc 22:tra-cua-roi 24:giao-thong 25:duoi-nuoc 27:nga 28:an-toan-trong-nha 29:an-chin')
m('2-khxh', 'Tự nhiên', '1:gia-dinh 2:nghe-nghiep 4:don-dep 6:khai-giang 7:hoc-bai 8:san-truong 10:lop-hoc 11:mua-ban 13,14:giao-thong')
m('2-khxh', 'Đạo đức', '1,2:lang-que 3:lop-hoc 4:ghep-suc 5:hoc-bai 7,8:don-dep 9:cam-xuc 11,12:goi-giup-do 14,15:noi-cong-cong')
m('3-khxh', 'Tự nhiên', '1:gia-dinh 3:don-dep 5:bao-ve-moi-truong 9:lang-que 10:thu-cong+nong-cong-nghiep 11:van-mieu 12:lang-que')
m('3-khxh', 'Đạo đức', '2:vn-vi-tri 3:ghep-suc 4:hoc-bai 5:trung-thuc 7:tu-nhan-thuc 9,10:giao-thong')
m('4-khxh', 'Lịch sử', '3:su-hoc 5:vn-trung-du-bb 6:vn-trung-du-bb 7:den-hung 10:vn-dong-bang-bb 11:trong-dong 13:van-mieu 14:vn-dong-bang-bb 15,16,17:vn-mien-trung 18:biet-on 19:hue 20:hoi-an 21:tay-nguyen 23,24:vn-nam-bo 25:tp-hcm 26:cu-chi 27:vn-nam-bo')
m('4-khxh', 'Đạo đức', '1:nghe-nghiep 2:ghep-suc 3:thu-cong 4:tra-cua-roi 5:noi-cong-cong 7:ghep-suc 8:tiet-kiem 9:quyen-tre-em')
m('5-khxh', 'Lịch sử', '1:vn-vi-tri 3:vn-bien-dao 6:bd-dna-co 7:cham-pa 9,10:tl-ly-tran 12:tl-ho-le 13:tl-nguyen+hue 15:dien-bien 16:giai-phong 17:tl-doi-moi 18:bd-trung-quoc 19,20:bd-lao-campuchia 25:hy-lap 26:bao-ve-moi-truong 27,28:hoa-binh')
m('5-khxh', 'Đạo đức', '1:biet-on 2:hoa-binh 4:gia-tri-song 5:bao-ve-moi-truong 8:tiet-kiem')
m('6-toan', '', '15:dau-ngoac 16:so-nguyen-nhan 17:uoc-boi 25:phep-cong-ps 26:phep-nhan-ps 29:so-thap-phan 38:du-lieu 42:xac-suat 43:thuc-nghiem')
m('7-toan', '', '2:huu-ti 3:luy-thua 4:can-bang-pt 5:thap-phan-vo-han 10:song-song 17:du-lieu 20,21:ti-le-thuc 23:ti-le-nghich 24:bieu-thuc 25,26:da-thuc 27:nhan-da-thuc 29:bien-co 30:bien-co+xac-suat 33:ba-canh')
m('8-toan', '', '18:du-lieu 21,23,24:phan-thuc 30:xac-suat 32:thuc-nghiem')
m('9-toan', '', '5:bat-dang-thuc 7,8,9:can-bac-hai 10:can-bac-ba 15:hinh-quat 19:pt-bac-hai 20:viete 26:co-dien')
m('10-toan', '', '11:tich-vo-huong 12:gan-dung 14:phan-tan 20:hai-duong-thang 23:quy-tac-dem 26,27:co-dien')
m('11-toan', '', '2:luong-giac 6:cap-so-cong 7:cap-so-nhan 18,19:mu-logarit 21:pt-mu 28,29:bien-co-hop-giao 30:nhan-xac-suat 32,33:dao-ham')
m('12-toan', '', '2:gtln-gtnn 5:toi-uu 7,8:oxyz 10:phan-tan 11:nguyen-ham 15:duong-thang-oxyz 16:goc-khong-gian 17:mat-cau')
m('8-khtn', '', '3:mol 4:dung-dich 7:toc-do-phan-ung 9:ph 10:oxide 11:muoi 12:phan-bon 13:khoi-luong-rieng 15:ap-suat 16:ap-suat-long 18:moment 20:nhiem-dien 21:mach-dien 23:tac-dung-dong-dien 24:do-dien 26:noi-nang 28:dan-nhiet 29:no-vi-nhiet 30:co-the-nguoi 32:tieu-hoa 36:noi-moi+bai-tiet 38:noi-tiet 40:sinh-san-nguoi 42:quan-the 43:quan-xa 45:sinh-quyen 46:can-bang-tu-nhien 47:bao-ve-moi-truong')
m('9-khtn', '', '2:dong-nang-the-nang 3:co-nang 4:cong+cong-suat 6:khuc-xa-phan-xa 10:kinh-lup 12:noi-tiep-song-song 13:dien-nang 14:cam-ung-dien-tu+may-phat 15:tac-dung-dong-dien 16:trai-dat-mat-troi+nhien-lieu-hoa-thach 17:nang-luong-sach 18:kim-loai 21:phi-kim 22:huu-co 23:alkane 24:alkene 25:nhien-lieu-hoa-thach 26:ethylic-alcohol 27:acetic-acid 28:lipid 29:carbohydrate 30:tinh-bot 31:protein 32:polymer 33:vo-trai-dat 35:chu-trinh-carbon 36:di-truyen 38:nucleic 41:dot-bien-gene 42:nst 45:lien-ket-gene 46:dot-bien-nst 47:pha-he 49:tien-hoa 50:bang-chung-tien-hoa')
m('10-khtn', 'Vật lí', '3:sai-so 5:van-toc 8:gia-toc 10:roi-tu-do 14:quan-tinh 15:newton-2 16:newton-3 17:trong-luc-luc-cang 18:ma-sat 19:luc-nang 21:moment 23:cong 24:cong-suat 25:dong-nang-the-nang 26:co-nang 27:hieu-suat 28:dong-luong 29:bao-toan-dong-luong 31,32:tron-deu 33:hooke 34:khoi-luong-rieng+ap-suat-long')
m('10-khtn', 'Hóa học', '2:nguyen-to 5,8:bang-tuan-hoan 10:octet 11:lien-ket-ion 12,14:lien-ket-cht 17,18:enthalpy 19,20:toc-do-phan-ung 21:halogen')
m('10-khtn', 'Sinh học', '1:sinh-hoc 4:nguyen-to-song 5:protein+nucleic 10:mang-te-bao 13:chuyen-hoa 17:nst 20:vi-sinh-vat 25:virus')
m('11-khtn', 'Vật lí', '3:dao-dong 5,7:nang-luong-dao-dong 6:cong-huong 8,9:song 12:giao-thoa 13:song-dung 16:coulomb 17,18:dien-truong 19,20:the-dien 21:tu-dien 22:mach-dien 23:do-dien 24:nguon-dien 25:dien-nang')
m('11-khtn', 'Hóa học', '2:ph+dien-li 3:can-bang 4:nitrogen 5:ammonia 6:hop-chat-nitrogen 7:sulfur 9:hop-chat-nitrogen 10,13:huu-co 15:alkane 16:alkene 17:arene 18:alkene 19:dan-xuat-halogen 20:ethylic-alcohol 21:phenol 22:ethylic-alcohol 23:carbonyl')
m('11-khtn', 'Sinh học', '2:nuoc-trong-cay 9:ho-hap-dv 15:cam-ung-cay 18:tap-tinh 19:sinh-truong 27:sinh-san-dong-vat 29:nghe-sinh-hoc')
m('12-khtn', 'Vật lí', '2:noi-nang 3:nhiet-ke 4:nhiet-dung 5,6:nong-chay-hoa-hoi 7:nhiet-dung 8:khi-li-tuong 10:khi-charles 11:khi-li-tuong 12:khi-li-tuong 13:khi-boyle 14:tu-truong 15:luc-tu 16:cam-ung-dien-tu 17:may-phat 18:may-bien-ap 19:song-dien-tu 20:luc-tu 21:hat-nhan 22,25:phan-hach')
m('12-khtn', 'Hóa học', '1:ester+lipid 3:ester 4,5,7:carbohydrate 6:tinh-bot 9:protein 10:enzyme 12,13,14:polymer 15,17:pin-dien-hoa 16:dien-phan 18:tinh-the-kim-loai 19:kim-loai 20:tach-kim-loai 21:hop-kim 22:an-mon 23:tach-kim-loai 24:nhom-ia 25,26:nhom-iia 27,28:phuc-chat 29,30:phuc-chat-ung-dung')
m('12-khtn', 'Sinh học', '4:dot-bien-gene 13:lien-ket-gene 15:gene-moi-truong 16:quan-the-dt 17:pha-he 18:bang-chung-tien-hoa 31:sinh-thai')
m('6-khxh', 'LS', '1,2:su-hoc 5:tl-nguoi-tien-su 7:bd-aicap-luongha+kim-tu-thap 8:bd-an-do 10:hy-lap+bd-hy-la 11,12,13:bd-dna-co 15:tl-bac-thuoc 17:trong-dong 19:cham-pa 20:bd-dna-co')
m('6-khxh', 'ĐL', '3:ti-le-ban-do 7:ngay-dem 11:noi-ngoai-sinh 14:dia-hinh 16:thoi-tiet+vong-nuoc 20:song-ho 21:bien-dai-duong 23:sinh-quyen 24:rung-nhiet-doi 27,28:tai-nguyen')
m('6-khxh', 'Giáo dục', '1:truyen-thong 2:ghep-suc 3:gia-tri-song 4:trung-thuc 5,6:tu-nhan-thuc 8:tiet-kiem 9:vn-vi-tri 10:phap-luat 11,12:quyen-tre-em')
m('7-khxh', 'LS', '1,3:tl-phuc-hung 5:bd-an-do 6:bd-dna-co 7,8:bd-lao-campuchia 9:tl-doc-lap 13:tl-ly-tran 15,17:tl-ho-le 18:cham-pa')
m('7-khxh', 'ĐL', '1,3,4:bd-chau-au 5,6:bd-chau-a 9,10,11,12:bd-chau-phi 13:bd-phat-kien 14,15:bd-bac-my 16,17:bd-my-la-tinh 18:bd-uc 19:nam-cuc')
m('7-khxh', 'Giáo dục', '1:truyen-thong 2:ghep-suc 3:hoc-bai 4:gia-tri-song 5:di-san 7,9:phong-chong 8:tiet-kiem 10:gia-dinh')
m('8-khxh', 'LS', '4:bd-dna 7,9:tl-nguyen 11:tl-tu-san 13:tl-cong-nghiep 14,15:tl-dong-a 16:tl-nguyen+hue 18,19:vn-chong-phap')
m('8-khxh', 'ĐL', '1:vn-vi-tri 3:vn-khoang-san 4,7:vn-khi-hau 8:biendoi-khi-hau 10:vn-sinh-vat 12:vn-bien-dao')
m('8-khxh', 'Giáo dục', '1:truyen-thong 2:dan-toc 3,4:gia-tri-song 5:tai-nguyen 7:phong-chong 10:nghe-nghiep')
m('9-khxh', 'LS', '2,3:tl-the-gioi-1945 5,7:vn-1945 9:bd-chien-tranh-lanh 11,12:tl-the-gioi-nay 13:vn-1945 16:vn-1954-1975 18:tl-doi-moi 19:tl-the-gioi-nay 22:tl-cong-nghiep')
m('9-khxh', 'ĐL', '3:dan-cu-do-thi 4,5:vn-nong-nghiep 6:nong-cong-nghiep 8,9:vn-giao-thong 10:vn-trung-du-bb 11:vn-dong-bang-bb 12,13:vn-mien-trung 14:vn-tay-nguyen 15,16:vn-nam-bo 17:vn-bien-dao')
m('9-khxh', 'Giáo dục', '1,2,3,4:gia-tri-song 5:hoa-binh 7:tu-nhan-thuc 8:kinh-doanh 10:ngan-sach-thue')
m('10-khxh', 'Lịch sử', '3,4:su-hoc 6:hy-lap 9,10:bd-dna-co 13,14:dan-toc')
m('10-khxh', 'Địa lí', '1:nghe-dia-li 3:ti-le-ban-do 4:cau-tao-trai-dat 6:kien-tao 8:khi-quyen 11:song-ho 12:bien-dai-duong 13:dat 14:sinh-quyen 15:sinh-quyen 16:doi-khi-hau 18:dan-cu-do-thi 19:dia-li-kinh-te 21:nong-cong-nghiep 23,25:dia-li-kinh-te 26:vn-giao-thong 27:thi-truong 28,29:tai-nguyen')
m('10-khxh', 'Giáo dục', '2,3,4:thi-truong 5,6:ngan-sach-thue 8,9:tin-dung 11:phap-luat 15:bo-may-nha-nuoc 16:quyen-tu-do 17:ngan-sach-thue 18,19,20,21:bo-may-nha-nuoc')
m('11-khxh', 'Lịch sử', '2:tl-tu-san 4:tl-the-gioi-nay 8:tl-bac-thuoc+tl-ho-le 9,10:tl-ho-le 11:tl-nguyen 12:vn-bien-dao+pham-vi-bien')
m('11-khxh', 'Địa lí', '2:kinh-te-vi-mo 4,5:bd-my-la-tinh 7,8:bd-dna 9:bd-asean 10:bd-tay-nam-a 11,12:bd-bac-my 13,14:bd-nga 16:bd-nhat-ban 17,18:bd-trung-quoc 19:bd-uc 20:bd-chau-phi')
m('11-khxh', 'Giáo dục', '1:thi-truong 3,4,5:kinh-te-vi-mo 7,8:kinh-doanh 9:phap-luat 10:nam-nu 11:dan-toc 12,15:phap-luat 16,17,18,19,20:quyen-tu-do')
m('12-khxh', 'Lịch sử', '3:tl-the-gioi-nay 9:tl-doi-moi 11:tl-doi-moi 12,14,17:tl-ngoai-giao')
m('12-khxh', 'Giáo dục', '1,2:kinh-te-vi-mo 3:bao-hiem 6,8:kinh-doanh 9,10,11,12,13:gia-dinh-phap-luat 14:quoc-te+pham-vi-bien 16:quoc-te')
m('6-van', '', '1:van-truyen 6:van-tho 7:van-ki 11:van-tu 15,16:van-viet')
m('7-van', '', '1,2:van-truyen 3:van-tho 4,5:van-dan-gian 6:van-truyen 7:van-ki 11:van-tu 12,13:van-cau 15:van-viet 17:van-nghi-luan')
m('8-van', '', '3:van-tho 6:van-kich 7:van-dan-gian 8:van-truyen 9:van-tho 11:van-tu 13,14:van-cau 16:van-nghi-luan')
m('9-van', '', '3,4,5:van-truyen 6:van-tho-luat 7:van-tho 8:van-kich 11:van-tu 12,14:van-cau')
m('10-van', '', '1:van-dan-gian 3:van-tho-luat 4:van-tho 5:van-nghi-luan 6,7:van-kich 10:van-truyen 11,13:van-thong-tin')
m('11-van', '', '1:van-truyen 3,4:van-tho 5:van-kich 8:van-ki 9:van-nghi-luan 10:van-thong-tin 11:van-tu 12,13:van-cau')
m('3-toan', '', '28:hai-buoc-tinh'); m('4-toan', '', '5:ba-buoc-tinh'); m('10-khtn', 'Sinh học', '8:te-bao-nhan-thuc'); m('12-khtn', 'Sinh học', '14:gene-ngoai-nhan')
dung = set(); tong = 0
for tep in sorted({k[0] for k in M}):
    P = f'{G}/noi-dung/bai/{tep}.txt'; L = open(P, encoding='utf-8').read().split('\n'); ra = []; sach = pt = ''; i = 0
    def khoa(b): 
        for k in M:
            if k[0] == tep and k[2] == b and (k[1] == '' or (k[1] in ('LS', 'ĐL') and sach.startswith('Lịch sử và') and pt == k[1]) or (k[1] not in ('LS', 'ĐL') and sach.startswith(k[1]))): return k
    while i < len(L):
        z = L[i]
        if z.startswith('# '): sach = z.split('|')[-1].strip()
        if z.startswith('## '): pt = 'LS' if 'Lịch sử' in z.split(':')[0] else 'ĐL' if 'Địa lí' in z.split(':')[0] else ''
        if z.startswith('### '):
            j = i + 1
            while j < len(L) and not re.match(r'#{1,3} ', L[j]): j += 1
            B = L[i:j]; q = re.match(r'### (?:Bài )?(\d+)', z); k = khoa(q.group(1)) if q else None
            if k:
                dung.add(k); B = [x for x in B if not x.startswith('HINH: chung/')]; hs = M[k][:]
                dau = [n for n, x in enumerate(B) if x.startswith('LT:')]
                for n, a in reversed(list(enumerate(dau))):
                    pass
                cho = []
                for n, a in enumerate(dau):
                    e_ = next((y for y in range(a + 1, len(B)) if re.match(r'(LT|DB|VD|GN|Q|TL):', B[y])), len(B))
                    if not any(x.startswith('HINH:') for x in B[a:e_]): cho.append(e_)
                if not cho: cho = [next(y for y in range(len(B)) if B[y].startswith(('DB:', 'VD:', 'GN:', 'Q:')))]
                while len(cho) < len(hs): cho.append(cho[-1])
                for e_, h in sorted(zip(cho, hs), reverse=True):
                    y = e_
                    while y > 0 and not B[y - 1].strip(): y -= 1
                    B.insert(y, f'HINH: chung/{h}.svg | {CHU[h]}'); tong += 1
            ra += B; i = j; continue
        ra.append(z); i += 1
    open(P, 'w', encoding='utf-8').write('\n'.join(ra))
print('đã gắn', tong, 'hình;', 'khóa không khớp:', [k for k in M if k not in dung])
