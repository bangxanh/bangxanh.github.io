/* Bảng Xanh – phòng online (Durable Object, mỗi phòng một đối tượng, vào bằng mã 6 số hoặc vào từ lớp học).
   Loại 1, vòng đấu: mọi người cùng trả lời một câu; máy chủ giữ đáp án, bấm giờ, tính điểm. "chuong" thì trả lời sai là dừng.
   Loại 2, "caro", "anquan": hai người đánh luân phiên; máy chủ giữ thứ tự lượt, luật do hai máy cùng kiểm.
   Loại 3, đấu nhanh: ai cũng có cùng loạt câu, tự làm theo tốc độ của mình trong một khoảng thời gian.
   Loại 4, "lamde": phòng làm đề của lớp; thầy cô bắt đầu, thêm giờ, kết thúc; bài nộp chấm ở index.js.
   Không có ô nhắn tin, chỉ gửi được vài biểu cảm có sẵn. Phòng tự xóa sau 2 giờ không ai động tới. */
import { DurableObject } from 'cloudflare:workers';
import { chamCau } from './cham.js';

const CHO_XOA = 2 * 3600000, XEM_KQ = 5000, MAX_NGUOI = 60, SO_CAU = 80;
const TRO = { thuyen: 1, chuong: 1, moc: 1, bando: 1, phao: 1, canbang: 1, phanloai: 1, noi: 1, tucngu: 1, tinhnham: 3, xepchu: 3, caro: 2, anquan: 2, lamde: 4,
  dem: 1, dongho: 1, phanso: 1, dogoc: 1, dayso: 1, nghetu: 1, noitu: 1, xepcau: 1, batloi: 1, doannam: 1, conuoc: 1, thudo: 1, chuoi: 1, congthuc: 1, nguyento: 1, donbay: 1, guong: 1, nuocrut: 3, sosanh: 3, vuatv: 3, colat: 2, bonquan: 2, covua: 2 };
/* Tên hiện trong phòng: bỏ kí tự lạ, chặn vài từ tục hay gặp */
const TUC = /(^|[^a-zà-ỹ])(đm|dm|đkm|vcl|vkl|vl|cc|cl|cặc|cak|lồn|lon|buồi|địt|đjt|dit|đéo|deo me|đĩ|fuck|shit|bitch|sex)(?![a-zà-ỹ])/i;
export function tenChoi(s) { const t = String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>"&\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18); return !t || TUC.test(t) || /\d{8,}/.test(t) ? '' : t; }
const TAM = ['Cá Chép', 'Thỏ Trắng', 'Gấu Nâu', 'Mèo Mun', 'Sóc Nhỏ', 'Chim Sâu', 'Rùa Vàng', 'Nai Tơ', 'Cún Bông', 'Voi Con', 'Ong Vàng', 'Hổ Con'];

export class PhongChoi extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.env = env; this.P = undefined; ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  async nap() { if (this.P === undefined) this.P = (await this.ctx.storage.get('p')) || null; return this.P; }
  async luu() { await this.ctx.storage.put('p', this.P); }
  async hen(kieu, sau) { this.P.hen = kieu; await this.ctx.storage.setAlarm(Date.now() + Math.max(200, sau)); }
  get loai() { return TRO[this.P.tro]; }

  /* ---------- Gọi từ Worker ---------- */
  /* Mở phòng; trả về false nếu mã đang có người dùng. Phòng của lớp có thêm lop, pid (mã phòng trong lớp), chu (mã thầy cô), giao */
  async tao(d) {
    if (await this.nap()) return false;
    this.P = { tro: d.tro, ma: d.ma, chu: d.chu || '', lop: d.lop || '', pid: d.pid || '', giao: d.giao || '', tt: 'cho', ds: d.ds || [], giay: d.giay || 20, cau: -1, han: 0, nguoi: {}, stt: 0, luot: 0, dau: 0, nuoc: [], van: 1, thang: [0, 0], ten: d.ten || '', soCau: d.soCau || 0, taoLuc: Date.now() };
    await this.luu(); await this.hen('don', CHO_XOA); return true;
  }
  async co() { const P = await this.nap(); return P ? { tro: P.tro, tt: P.tt, so: Object.keys(P.nguoi).length, lop: P.lop ? 1 : 0 } : null; }
  /* Một em vừa nộp bài trong phòng làm đề */
  async nop(uid, kq) {
    const P = await this.nap(); if (!P || P.tro !== 'lamde') return; let n = P.nguoi[uid]; if (!n) n = P.nguoi[uid] = { so: P.stt++, ten: 'Bạn ' + P.stt, diem: 0, dung: 0 };
    n.nop = 1; n.diem = kq.diem; n.dung = kq.dung; n.da = kq.so; await this.luu(); this.gvBiet(); this.demNop();
    if (P.tt === 'het') this.guiHang(); else { const co = this.dangNoi(), hs = Object.entries(P.nguoi).filter(([id]) => id !== P.chu && co.has(id)); if (hs.length && hs.every(([, x]) => x.nop) && P.chu && !co.has(P.chu)) await this.hen('han', 15000); }
  }
  async dong() { const P = await this.nap(); if (!P) return; if (P.tro === 'lamde' && P.tt === 'choi') { await this.ketThucDe(); return; } await this.xoaPhong('Phòng đã đóng.'); }
  async xoaPhong(m) { for (const w of this.ctx.getWebSockets()) { try { w.send(JSON.stringify({ k: 'loi', m })); w.close(4004, 'dong'); } catch (e) { /* đã đóng */ } } await this.ghiLop({ tt: 2, ket: Date.now() }); this.P = null; await this.ctx.storage.deleteAll(); }
  /* Ghi trạng thái phòng của lớp vào cơ sở dữ liệu */
  async ghiLop(x) {
    const P = this.P; if (!P || !P.pid) return; const c = [], v = [P.pid]; for (const [k, t] of [['tt', 'tt'], ['bat', 'bat_dau'], ['ket', 'ket_thuc'], ['kq', 'kq']]) if (x[k] !== undefined) { v.push(k === 'kq' ? JSON.stringify(x[k]) : x[k]); c.push(t + ' = ?' + v.length); }
    try { await this.env.DB.prepare('UPDATE phong SET ' + c.join(', ') + ' WHERE id = ?1').bind(...v).run(); } catch (e) { console.error('ghiLop', String(e)); }
  }

  async fetch(req) {
    const P = await this.nap(), url = new URL(req.url); if (!P) return new Response(null, { status: 404 });
    const uid = req.headers.get('x-bx-uid') || '', id = P.lop ? uid : String(url.searchParams.get('id') || ''); if (!/^[A-Za-z0-9_-]{10,40}$/.test(id)) return new Response(null, { status: P.lop ? 403 : 400 });
    let n = P.nguoi[id]; const [khach, chu] = Object.values(new WebSocketPair());
    if (!n) {
      const dem = Object.keys(P.nguoi).length;
      if (dem >= (this.loai === 2 ? 12 : P.lop ? 110 : MAX_NGUOI)) { chu.accept(); chu.send(JSON.stringify({ k: 'loi', m: 'Phòng đã đủ người.' })); chu.close(4001, 'day'); return new Response(null, { status: 101, webSocket: khach }); }
      const laChu = !P.chu || P.chu === id, ten = P.lop ? decodeURIComponent(req.headers.get('x-bx-ten') || '') : tenChoi(url.searchParams.get('ten'));
      n = P.nguoi[id] = { so: P.stt++, ten: ten || TAM[P.stt % TAM.length] + ' ' + P.stt, diem: 0, dung: 0, xem: laChu && (url.searchParams.get('xem') === '1' || P.tro === 'lamde') ? 1 : 0 };
      if (P.tro === 'chuong' && P.tt !== 'cho' && !n.xem) n.ra = 0;
      if (!P.chu) P.chu = id;
      if (this.loai === 2) { const ghe = this.ghe(); n.ghe = ghe[0] === undefined ? 0 : ghe[1] === undefined ? 1 : -1; if (n.ghe === 1 && P.tt === 'cho') { P.tt = 'choi'; P.luot = P.dau; } }
      await this.luu();
    } else if (P.tt === 'cho' && P.chu === id && this.loai !== 4) { n.xem = url.searchParams.get('xem') === '1' ? 1 : 0; await this.luu(); }
    for (const w of this.ctx.getWebSockets(id)) { try { w.close(4002, 'may khac'); } catch (e) { /* đã đóng */ } }
    this.ctx.acceptWebSocket(chu, [id]); chu.serializeAttachment({ id, tl: null, bc: 0, td: n.td || null, da: n.da || 0 });
    chu.send(JSON.stringify(this.toan(id))); if (this.loai === 4) { this.gvBiet(); this.demNop(); } else this.phat({ k: 'nguoi', ds: this.ds(), tt: P.tt, luot: P.luot }, id);
    return new Response(null, { status: 101, webSocket: khach });
  }
  ghe() { const g = [undefined, undefined]; for (const [id, n] of Object.entries(this.P.nguoi)) if (n.ghe === 0 || n.ghe === 1) g[n.ghe] = id; return g; }
  ket() { const M = new Map(); for (const w of this.ctx.getWebSockets()) { if (w.readyState === 1) { const a = w.deserializeAttachment(); if (a) M.set(a.id, a); } } return M; }
  dangNoi() { return new Set(this.ket().keys()); }
  ds() {
    const co = this.ket(), P = this.P; const r = Object.entries(P.nguoi).map(([id, n]) => { const a = co.get(id), td = this.loai === 3 && P.tt === 'choi' ? (a && a.td) || n.td : null; return { so: n.so, ten: n.ten, diem: td ? td.d : n.diem, dung: td ? td.o : n.dung, ghe: n.ghe, xem: n.xem || 0, ra: n.ra === undefined ? undefined : n.ra, chu: id === P.chu ? 1 : 0, noi: co.has(id) ? 1 : 0 }; });
    if (P.tt === 'het' && this.loai !== 2) this.xepHang(r); return r;
  }
  /* Hạng: đấu loại thì ai trụ lâu hơn đứng trên; còn lại theo điểm. Bằng nhau thì cùng hạng */
  xepHang(r) { const m = r.filter((x) => !x.xem), k = (x) => (x.ra === undefined ? 1e6 : x.ra) * 1e6 + x.diem; m.sort((a, b) => k(b) - k(a)); m.forEach((x, i) => { x.hang = i && k(m[i - 1]) === k(x) ? m[i - 1].hang : i + 1; }); return r; }
  phat(o, tru) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (tru && a && a.id === tru) continue; try { w.send(s); } catch (e) { /* đã đóng */ } } }
  gui(id, o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets(id)) { try { w.send(s); } catch (e) { /* đã đóng */ } } }
  /* Trạng thái đầy đủ cho người mới vào hoặc vào lại */
  toan(id) {
    const P = this.P, n = P.nguoi[id], L = this.loai, o = { k: 'phong', ma: P.lop ? '' : P.ma, lop: P.lop ? 1 : 0, tro: P.tro, tt: P.tt, toi: n.so, chu: P.chu === id, soCau: P.soCau || P.ds.length, giay: P.giay, ten: P.ten, van: P.van };
    if (L === 4) { o.nop = n.nop || 0; o.diem = n.diem; o.giao = P.giao; if (P.tt === 'choi') o.con = Math.max(0, P.han - Date.now()); if (P.chu === id) o.hs = this.dsDe(); Object.assign(o, this.soDe()); if (P.tt === 'het' && n.nop) Object.assign(o, this.hangDe(id)); return o; }
    Object.assign(o, { ds: this.ds(), luot: P.luot, dau: P.dau, nuoc: P.nuoc, thang: P.thang });
    if (L === 3) { if (P.tt === 'choi') Object.assign(o, this.chayGui(), { vt: (n.td || {}).vt || 0 }); return o; }
    if (P.tt === 'choi' && P.cau >= 0) { o.cau = this.cauGui(); if (n.tl && n.tl.c === P.cau) o.cau.da = 1; } if (P.tt === 'kq') o.kq = this.kqGui(); return o;
  }
  an(q) { return { t: q.t, q: q.q, o: q.o, r: q.r, x: q.x, img: q.img, s: q.s }; }
  cauGui() { const P = this.P, q = P.ds[P.cau]; return { k: 'cau', i: P.cau, n: P.ds.length, ...this.an(q), giay: P.giay, con: Math.max(0, P.han - Date.now()) }; }
  kqGui() { const P = this.P, q = P.ds[P.cau]; return { k: 'kq', i: P.cau, q: this.an(q), a: q.a, e: q.e, them: P.them || {}, ds: this.ds(), cuu: P.cuu || undefined, cuoi: P.cau >= P.ds.length - 1 || !!P.xong }; }
  chayGui() { const P = this.P; return { cau: P.ds.map((q) => this.an(q)), giay: P.giay, con: Math.max(0, P.han - Date.now()) }; }

  async webSocketMessage(ws, m) {
    if (typeof m !== 'string' || m.length > 2000) return; let d; try { d = JSON.parse(m); } catch (e) { return; }
    const P = await this.nap(), a = ws.deserializeAttachment(); if (!P || !a || !d) return; const n = P.nguoi[a.id]; if (!n) return; const chu = P.chu === a.id, L = this.loai;
    if (L === 4) return this.lamDe(d, a, ws, n, chu);
    if (d.k === 'tl' && P.tt === 'choi' && L === 3) return this.tlNhanh(d, a, ws, n);
    if (d.k === 'tl' && P.tt === 'choi' && L === 1) {
      if (d.c !== P.cau || (a.tl && a.tl.c === P.cau) || n.xem || n.ra !== undefined || !this.hopLe(d.a)) return;
      const con = P.han - Date.now(); if (con < -400) return; a.tl = { c: P.cau, a: d.a, con: Math.max(0, con) }; ws.serializeAttachment(a);
      if (this.demTl()) await this.xongCau(); return;
    }
    if (d.k === 'bat-dau' && chu && P.tt === 'cho') { if (!this.ds().some((x) => !x.xem)) return; await this.ghiLop({ tt: 1, bat: Date.now() }); if (L === 1) await this.cauSau(); else if (L === 3) await this.chay(); return; }
    if (d.k === 'tiep' && chu && P.tt === 'kq') { await this.cauSau(); return; }
    if (d.k === 'van-moi') {
      if (L !== 2) { if (!chu || P.tt !== 'het') return; for (const x of Object.values(P.nguoi)) { x.diem = 0; x.dung = 0; delete x.ra; delete x.td; delete x.tl; } for (const w of this.ctx.getWebSockets()) { const y = w.deserializeAttachment(); if (y) { y.tl = null; y.td = null; w.serializeAttachment(y); } } P.van++; P.tt = 'cho'; P.cau = -1; P.them = null; P.xong = 0; if (d.xao) P.ds = P.ds.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); }
      else { if (n.ghe !== 0 && n.ghe !== 1) return; if (!P.nuoc.length) return; P.nuoc = []; P.dau = 1 - P.dau; P.luot = P.dau; P.van++; P.tt = this.ghe()[1] === undefined ? 'cho' : 'choi'; }
      await this.luu(); await this.hen('don', CHO_XOA); this.phat({ k: 'moi', van: P.van, dau: P.dau, luot: P.luot, tt: P.tt, ds: this.ds() }); return;
    }
    if (d.k === 'nuoc' && L === 2 && P.tt === 'choi') {
      if (n.ghe !== P.luot || d.i !== P.nuoc.length || !Number.isInteger(d.n) || d.n < 0 || d.n > 4095 || P.nuoc.length > 400) { ws.send(JSON.stringify(this.toan(a.id))); return; }
      P.nuoc.push(d.n); P.luot = 1 - P.luot; if (d.het) { P.tt = 'het'; if (d.het === 1 || d.het === 2) P.thang[P.dau === 0 ? d.het - 1 : 2 - d.het]++; }
      await this.luu(); this.phat({ k: 'nuoc', n: d.n, i: P.nuoc.length - 1, luot: P.luot, tt: P.tt, thang: P.thang }); return;
    }
    if (d.k === 'bc' && Number.isInteger(d.e) && d.e >= 0 && d.e < 6) { if (Date.now() - (a.bc || 0) < 900) return; a.bc = Date.now(); ws.serializeAttachment(a); this.phat({ k: 'bc', so: n.so, e: d.e }); return; }
    if (d.k === 'duoi' && chu) { const e = Object.entries(P.nguoi).find(([id, x]) => x.so === d.so && id !== a.id); if (!e) return; delete P.nguoi[e[0]]; if (L === 2 && P.tt !== 'het' && this.ghe()[1] === undefined) { P.tt = 'cho'; P.nuoc = []; } await this.luu(); for (const w of this.ctx.getWebSockets(e[0])) { try { w.send(JSON.stringify({ k: 'loi', m: 'Chủ phòng đã mời em ra khỏi phòng.' })); w.close(4003, 'moi ra'); } catch (x) { /* đã đóng */ } } this.phat({ k: 'nguoi', ds: this.ds(), tt: P.tt, luot: P.luot }); }
  }
  hopLe(a) { return typeof a === 'number' ? Number.isFinite(a) : typeof a === 'string' ? a.length <= 60 : Array.isArray(a) && a.length <= 12 && a.every((x) => Number.isFinite(x)); }
  /* Đếm số người đã trả lời; trả về true khi mọi người còn chơi đã trả lời xong */
  demTl(tru) { const P = this.P; let da = 0, can = 0; for (const w of this.ctx.getWebSockets()) { if (w === tru) continue; const y = w.deserializeAttachment(), z = y && P.nguoi[y.id]; if (!z || z.xem || z.ra !== undefined) continue; can++; if (y.tl && y.tl.c === P.cau) da++; } if (!tru) this.phat({ k: 'dem', da, can }); return can > 0 && da >= can; }
  async cauSau() {
    const P = this.P; P.cau++; if (P.cau >= P.ds.length || P.xong) return this.hetTran();
    P.tt = 'choi'; P.han = Date.now() + P.giay * 1000 + 600; for (const x of Object.values(P.nguoi)) delete x.tl; await this.luu(); await this.hen('cau', P.giay * 1000 + 1000); this.phat(this.cauGui());
  }
  async xongCau() {
    const P = this.P; if (P.tt !== 'choi') return; const q = P.ds[P.cau], tl = {}, tong = P.giay * 1000 + 600;
    for (const [id, x] of Object.entries(P.nguoi)) if (x.tl && x.tl.c === P.cau) tl[id] = x.tl;
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a && a.tl && a.tl.c === P.cau) tl[a.id] = a.tl; }
    P.them = {}; P.cuu = 0; const con = Object.entries(P.nguoi).filter(([, x]) => !x.xem && x.ra === undefined), sai = [];
    for (const [id, x] of con) { const t = tl[id], f = t ? chamCau(q, t.a) : 0, d = Math.round(f * (100 + 100 * (t ? t.con : 0) / tong)); x.diem += d; if (f >= (/^(diem|ban|gan)$/.test(q.t) ? 0.5 : 1)) x.dung++; if (f < 1) sai.push(x); P.them[x.so] = [t ? t.a : null, d, f]; }
    /* Đấu loại: sai thì dừng; cả phòng cùng sai thì được cứu; còn một người thì kết thúc */
    if (P.tro === 'chuong') { if (sai.length === con.length) P.cuu = 1; else for (const x of sai) x.ra = P.cau + 1; const tru = con.length - (P.cuu ? 0 : sai.length); if (tru <= 1 && Object.values(P.nguoi).filter((x) => !x.xem).length > 1) P.xong = 1; }
    P.tt = 'kq'; await this.luu(); await this.hen('kq', XEM_KQ + (q.t === 'mc' || !q.t ? 0 : 2500)); this.phat(this.kqGui());
  }
  async hetTran() { const P = this.P; P.tt = 'het'; await this.luu(); await this.hen('don', CHO_XOA); const ds = this.ds(); this.phat({ k: 'het', ds }); if (P.pid) { P.lichSu = (P.lichSu || []).concat([ds.filter((x) => !x.xem).sort((a, b) => a.hang - b.hang).slice(0, 45).map((x) => [x.ten, x.diem, x.dung, x.hang])]).slice(-6); await this.ghiLop({ kq: P.lichSu }); } }

  /* ---------- Đấu nhanh ---------- */
  async chay() { const P = this.P; P.tt = 'choi'; P.han = Date.now() + P.giay * 1000 + 3600; for (const x of Object.values(P.nguoi)) x.td = { vt: 0, o: 0, d: 0, c: 0 }; for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a) { a.td = { vt: 0, o: 0, d: 0, c: 0 }; w.serializeAttachment(a); } } await this.luu(); await this.hen('chay', P.giay * 1000 + 4200); this.phat({ k: 'chay', ...this.chayGui(), ds: this.ds() }); }
  tlNhanh(d, a, ws, n) {
    const P = this.P, td = a.td || (a.td = { vt: 0, o: 0, d: 0, c: 0 }); if (n.xem || d.c !== td.vt || !P.ds[td.vt] || !this.hopLe(d.a) || Date.now() > P.han + 400) return;
    const q = P.ds[td.vt], ok = chamCau(q, d.a) === 1; td.vt++; if (ok) { td.o++; td.c++; td.d += 10 + Math.min(10, (td.c - 1) * 2); } else td.c = 0; ws.serializeAttachment(a);
    ws.send(JSON.stringify({ k: 'ktl', c: d.c, ok, a: ok ? undefined : [].concat(q.a)[0], d: td.d })); this.phat({ k: 'tien', so: n.so, dung: td.o, diem: td.d, vt: td.vt });
  }
  async hetNhanh() { const P = this.P, co = this.ket(); for (const [id, x] of Object.entries(P.nguoi)) { const td = (co.get(id) || {}).td || x.td; if (td) { x.diem = td.d; x.dung = td.o; } delete x.td; } return this.hetTran(); }

  /* ---------- Phòng làm đề ---------- */
  dsDe() { const co = this.ket(), P = this.P; return Object.entries(P.nguoi).filter(([id]) => id !== P.chu).map(([id, n]) => ({ id, so: n.so, ten: n.ten, noi: co.has(id) ? 1 : 0, da: Math.max(n.da || 0, (co.get(id) || {}).da || 0), nop: n.nop || 0, diem: n.nop ? n.diem : undefined, dung: n.nop ? n.dung : undefined, roi: n.roi || 0 })); }
  soDe() { const h = this.dsDe(); return { so: h.filter((x) => x.noi).length, daNop: h.filter((x) => x.nop).length, tong: h.length }; }
  gvBiet() { this.gui(this.P.chu, { k: 'hs', hs: this.dsDe() }); }
  demNop() { this.phat({ k: 'so', ...this.soDe() }, this.P.chu); }
  hangDe(id) { const h = Object.entries(this.P.nguoi).filter(([i, x]) => i !== this.P.chu && x.nop), t = this.P.nguoi[id]; return { hang: 1 + h.filter(([, x]) => x.diem > t.diem).length, trong: h.length }; }
  guiHang() { for (const [id, x] of Object.entries(this.P.nguoi)) if (x.nop && id !== this.P.chu) this.gui(id, { k: 'hang', diem: x.diem, ...this.hangDe(id) }); }
  async ghiHan() { const P = this.P; await this.ghiLop({ tt: 1, bat: P.bat, ket: P.han }); await this.env.DB.prepare('UPDATE bai_giao SET han = ?2, tg = ?3 WHERE id = ?1').bind(P.giao, P.han, Math.round((P.han - P.bat) / 60000)).run(); }
  async lamDe(d, a, ws, n, chu) {
    const P = this.P;
    if (chu) {
      if (d.k === 'bat-dau' && P.tt === 'cho') { P.bat = Date.now(); P.han = P.bat + P.giay * 1000 + 2000; P.tt = 'choi'; await this.ghiHan(); await this.luu(); await this.hen('han', P.han - Date.now() + 1500); this.phat({ k: 'mo', con: P.han - Date.now() }); this.gvBiet(); return; }
      if (d.k === 'them' && P.tt === 'choi' && Number(d.phut) >= 1 && Number(d.phut) <= 60) { P.han += Math.floor(d.phut) * 60000; await this.ghiHan(); await this.luu(); await this.hen('han', P.han - Date.now() + 1500); this.phat({ k: 'gio', con: P.han - Date.now(), them: Math.floor(d.phut) }); return; }
      if (d.k === 'ket-thuc' && P.tt === 'choi') { await this.ketThucDe(); return; }
      return;
    }
    if (d.k === 'td' && Number.isInteger(d.da) && d.da >= 0 && d.da <= 200 && d.da !== a.da) { a.da = d.da; ws.serializeAttachment(a); this.gui(P.chu, { k: 'td', so: n.so, da: a.da }); return; }
    if (d.k === 'roi-the' && P.tt === 'choi' && !n.nop) { n.roi = (n.roi || 0) + 1; await this.luu(); this.gui(P.chu, { k: 'roi', so: n.so, roi: n.roi }); }
  }
  async ketThucDe() { const P = this.P, nay = Date.now(); if (P.tt !== 'choi') return; P.tt = 'het'; P.han = nay; await this.ghiLop({ tt: 2, ket: nay }); await this.env.DB.prepare('UPDATE bai_giao SET han = ?2 WHERE id = ?1').bind(P.giao, nay + 60000).run(); await this.luu(); this.phat({ k: 'het' }); this.gvBiet(); await this.hen('chot', 9000); }

  async alarm() {
    const P = await this.nap(); if (!P) return;
    if (P.hen === 'cau' && P.tt === 'choi') return this.xongCau();
    if (P.hen === 'kq' && P.tt === 'kq') return this.cauSau();
    if (P.hen === 'chay' && P.tt === 'choi') return this.hetNhanh();
    if (P.hen === 'han' && P.tt === 'choi') return this.ketThucDe();
    if (P.hen === 'chot') { this.guiHang(); return this.hen('don', CHO_XOA); }
    /* Còn người trong phòng thì để thêm; không thì xóa hẳn */
    if (this.ctx.getWebSockets().some((w) => w.readyState === 1) && Date.now() - (P.taoLuc || 0) < 6 * 3600000) return this.hen('don', CHO_XOA);
    await this.xoaPhong('Phòng đã đóng vì lâu không ai chơi.');
  }
  async webSocketClose(ws) { await this.roi(ws); }
  async webSocketError(ws) { await this.roi(ws); }
  async roi(ws) {
    const P = await this.nap(), a = ws.deserializeAttachment(); if (!P || !a || !P.nguoi[a.id]) return; const con = this.ctx.getWebSockets(a.id).some((w) => w !== ws && w.readyState === 1); if (con) return; const n = P.nguoi[a.id], L = this.loai;
    if (a.tl) n.tl = a.tl; if (a.td) n.td = a.td; if (a.da) n.da = a.da;
    /* Đang chờ ở sảnh mà rời thì bỏ tên; đang chơi thì giữ chỗ để vào lại */
    if (P.tt === 'cho' && P.chu !== a.id) delete P.nguoi[a.id];
    else if (P.chu === a.id && L !== 2 && !P.lop) { const co = this.dangNoi(); co.delete(a.id); const m = [...co].find((x) => P.nguoi[x]); if (m && P.tt !== 'cho') P.chu = m; }
    await this.luu(); if (L === 4) { this.gvBiet(); this.demNop(); return; }
    const s = JSON.stringify({ k: 'nguoi', ds: this.ds().map((x) => (x.so === n.so ? { ...x, noi: 0 } : x)), tt: P.tt, luot: P.luot }); for (const w of this.ctx.getWebSockets()) { if (w === ws) continue; try { w.send(s); } catch (e) { /* đã đóng */ } }
    if (P.tt === 'choi' && L === 1 && this.demTl(ws)) await this.xongCau();
  }
}
export { SO_CAU, TRO };
