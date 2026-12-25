/* Bảng Xanh – phòng chơi online (Durable Object, mỗi phòng một đối tượng, vào bằng mã 6 số).
   - "thuyen": đua thuyền rồng, mọi người cùng trả lời một câu; máy chủ giữ đáp án, bấm giờ và tính điểm.
   - "caro", "anquan": hai người đánh luân phiên; máy chủ giữ thứ tự lượt và danh sách nước đi, luật do hai máy cùng kiểm.
   Không có ô nhắn tin, chỉ gửi được vài biểu cảm có sẵn. Phòng tự xóa sau 2 giờ không ai động tới; không lưu kết quả vào cơ sở dữ liệu. */
import { DurableObject } from 'cloudflare:workers';

const CHO_XOA = 2 * 3600000, XEM_KQ = 4500, MAX_NGUOI = 45, SO_CAU = 20;
const TRO = { thuyen: 1, caro: 2, anquan: 2 };
/* Tên hiện trong phòng: bỏ kí tự lạ, chặn vài từ tục hay gặp */
const TUC = /(^|[^a-zà-ỹ])(đm|dm|đkm|vcl|vkl|vl|cc|cl|cặc|cak|lồn|lon|buồi|địt|đjt|dit|đéo|deo me|đĩ|fuck|shit|bitch|sex)(?![a-zà-ỹ])/i;
export function tenChoi(s) { const t = String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>"&\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18); return !t || TUC.test(t) || /\d{8,}/.test(t) ? '' : t; }
const TAM = ['Cá Chép', 'Thỏ Trắng', 'Gấu Nâu', 'Mèo Mun', 'Sóc Nhỏ', 'Chim Sâu', 'Rùa Vàng', 'Nai Tơ', 'Cún Bông', 'Voi Con', 'Ong Vàng', 'Hổ Con'];

export class PhongChoi extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.P = undefined; ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  async nap() { if (this.P === undefined) this.P = (await this.ctx.storage.get('p')) || null; return this.P; }
  async luu() { await this.ctx.storage.put('p', this.P); }
  async hen(kieu, sau) { this.P.hen = kieu; await this.ctx.storage.setAlarm(Date.now() + sau); }

  /* Gọi từ Worker khi mở phòng; trả về false nếu mã đang có người dùng */
  async tao(d) {
    if (await this.nap()) return false;
    this.P = { tro: d.tro, ma: d.ma, chu: '', tt: 'cho', ds: d.ds || [], giay: d.giay || 20, cau: -1, han: 0, nguoi: {}, stt: 0, luot: 0, dau: 0, nuoc: [], van: 1, thang: [0, 0], ten: d.ten || '' };
    await this.luu(); await this.hen('don', CHO_XOA); return true;
  }
  async co() { const P = await this.nap(); return P ? { tro: P.tro, tt: P.tt, so: Object.keys(P.nguoi).length } : null; }

  async fetch(req) {
    const P = await this.nap(), url = new URL(req.url); if (!P) return new Response(null, { status: 404 });
    const id = String(url.searchParams.get('id') || ''); if (!/^[A-Za-z0-9_-]{16,40}$/.test(id)) return new Response(null, { status: 400 });
    let n = P.nguoi[id];
    const [khach, chu] = Object.values(new WebSocketPair());
    if (!n) {
      const dem = Object.keys(P.nguoi).length;
      if (dem >= (TRO[P.tro] === 2 ? 12 : MAX_NGUOI)) { chu.accept(); chu.send(JSON.stringify({ k: 'loi', m: 'Phòng đã đủ người.' })); chu.close(4001, 'day'); return new Response(null, { status: 101, webSocket: khach }); }
      n = P.nguoi[id] = { so: P.stt++, ten: tenChoi(url.searchParams.get('ten')) || TAM[P.stt % TAM.length] + ' ' + P.stt, diem: 0, dung: 0, xem: url.searchParams.get('xem') === '1' && !P.chu ? 1 : 0 };
      if (!P.chu) P.chu = id;
      if (TRO[P.tro] === 2) { const ghe = this.ghe(); n.ghe = ghe[0] === undefined ? 0 : ghe[1] === undefined ? 1 : -1; if (n.ghe === 1 && P.tt === 'cho') { P.tt = 'choi'; P.luot = P.dau; } }
      await this.luu();
    }
    for (const w of this.ctx.getWebSockets(id)) { try { w.close(4002, 'may khac'); } catch (e) { /* đã đóng */ } }
    this.ctx.acceptWebSocket(chu, [id]); chu.serializeAttachment({ id, tl: null, bc: 0 });
    chu.send(JSON.stringify(this.toan(id))); this.phat({ k: 'nguoi', ds: this.ds(), tt: P.tt, luot: P.luot }, id);
    return new Response(null, { status: 101, webSocket: khach });
  }
  ghe() { const g = [undefined, undefined]; for (const [id, n] of Object.entries(this.P.nguoi)) if (n.ghe === 0 || n.ghe === 1) g[n.ghe] = id; return g; }
  dangNoi() { const s = new Set(); for (const w of this.ctx.getWebSockets()) { if (w.readyState === 1) { const a = w.deserializeAttachment(); if (a) s.add(a.id); } } return s; }
  ds() { const co = this.dangNoi(); return Object.entries(this.P.nguoi).map(([id, n]) => ({ so: n.so, ten: n.ten, diem: n.diem, dung: n.dung, ghe: n.ghe, xem: n.xem || 0, chu: id === this.P.chu ? 1 : 0, noi: co.has(id) ? 1 : 0 })); }
  phat(o, tru) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (tru && a && a.id === tru) continue; try { w.send(s); } catch (e) { /* đã đóng */ } } }
  /* Trạng thái đầy đủ cho người mới vào hoặc vào lại */
  toan(id) {
    const P = this.P, n = P.nguoi[id]; const o = { k: 'phong', ma: P.ma, tro: P.tro, tt: P.tt, toi: n.so, chu: P.chu === id, ds: this.ds(), luot: P.luot, dau: P.dau, nuoc: P.nuoc, van: P.van, thang: P.thang, soCau: P.ds.length, giay: P.giay, ten: P.ten };
    if (P.tt === 'choi' && P.cau >= 0) o.cau = this.cauGui(); if (P.tt === 'kq') o.kq = this.kqGui(); return o;
  }
  cauGui() { const P = this.P, q = P.ds[P.cau]; return { k: 'cau', i: P.cau, n: P.ds.length, q: q.q, o: q.o, img: q.img, s: q.s, giay: P.giay, con: Math.max(0, P.han - Date.now()) }; }
  kqGui() { const P = this.P, q = P.ds[P.cau]; return { k: 'kq', i: P.cau, a: q.a, e: q.e, them: P.them || {}, ds: this.ds(), cuoi: P.cau >= P.ds.length - 1 }; }

  async webSocketMessage(ws, m) {
    if (typeof m !== 'string' || m.length > 2000) return; let d; try { d = JSON.parse(m); } catch (e) { return; }
    const P = await this.nap(), a = ws.deserializeAttachment(); if (!P || !a) return; const n = P.nguoi[a.id]; if (!n) return; const chu = P.chu === a.id;
    if (d.k === 'tl' && P.tt === 'choi' && P.tro === 'thuyen') {
      if (d.c !== P.cau || (a.tl && a.tl.c === P.cau) || n.xem || !Number.isInteger(d.a)) return;
      const con = P.han - Date.now(); if (con < -400) return; a.tl = { c: P.cau, a: d.a, con: Math.max(0, con) }; ws.serializeAttachment(a);
      let da = 0, can = 0; for (const w of this.ctx.getWebSockets()) { const y = w.deserializeAttachment(), z = y && P.nguoi[y.id]; if (!z || z.xem) continue; can++; if (y.tl && y.tl.c === P.cau) da++; }
      this.phat({ k: 'dem', da, can }); if (da >= can) await this.xongCau(); return;
    }
    if (d.k === 'bat-dau' && chu && P.tro === 'thuyen' && P.tt === 'cho') { if (this.ds().filter((x) => !x.xem).length < 1) return; await this.cauSau(); return; }
    if (d.k === 'tiep' && chu && P.tt === 'kq') { await this.cauSau(); return; }
    if (d.k === 'van-moi') {
      if (P.tro === 'thuyen') { if (!chu || P.tt !== 'het') return; for (const x of Object.values(P.nguoi)) { x.diem = 0; x.dung = 0; } P.tt = 'cho'; P.cau = -1; P.them = null; if (d.xao) P.ds = P.ds.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); }
      else { if (n.ghe !== 0 && n.ghe !== 1) return; if (!P.nuoc.length) return; P.nuoc = []; P.dau = 1 - P.dau; P.luot = P.dau; P.van++; P.tt = this.ghe()[1] === undefined ? 'cho' : 'choi'; }
      await this.luu(); await this.hen('don', CHO_XOA); this.phat({ k: 'moi', van: P.van, dau: P.dau, luot: P.luot, tt: P.tt, ds: this.ds() }); return;
    }
    if (d.k === 'nuoc' && TRO[P.tro] === 2 && P.tt === 'choi') {
      if (n.ghe !== P.luot || d.i !== P.nuoc.length || !Number.isInteger(d.n) || d.n < 0 || d.n > 168 || P.nuoc.length > 400) { ws.send(JSON.stringify(this.toan(a.id))); return; }
      P.nuoc.push(d.n); P.luot = 1 - P.luot; if (d.het) { P.tt = 'het'; if (d.het === 1 || d.het === 2) P.thang[P.dau === 0 ? d.het - 1 : 2 - d.het]++; }
      await this.luu(); this.phat({ k: 'nuoc', n: d.n, i: P.nuoc.length - 1, luot: P.luot, tt: P.tt, thang: P.thang }); return;
    }
    if (d.k === 'bc' && Number.isInteger(d.e) && d.e >= 0 && d.e < 6) { if (Date.now() - (a.bc || 0) < 900) return; a.bc = Date.now(); ws.serializeAttachment(a); this.phat({ k: 'bc', so: n.so, e: d.e }); return; }
    if (d.k === 'duoi' && chu) { const e = Object.entries(P.nguoi).find(([id, x]) => x.so === d.so && id !== a.id); if (!e) return; delete P.nguoi[e[0]]; if (TRO[P.tro] === 2 && P.tt !== 'het' && this.ghe()[1] === undefined) { P.tt = 'cho'; P.nuoc = []; } await this.luu(); for (const w of this.ctx.getWebSockets(e[0])) { try { w.send(JSON.stringify({ k: 'loi', m: 'Chủ phòng đã mời em ra khỏi phòng.' })); w.close(4003, 'moi ra'); } catch (x) { /* đã đóng */ } } this.phat({ k: 'nguoi', ds: this.ds(), tt: P.tt, luot: P.luot }); }
  }
  async cauSau() {
    const P = this.P; P.cau++; if (P.cau >= P.ds.length) { P.tt = 'het'; await this.luu(); await this.hen('don', CHO_XOA); this.phat({ k: 'het', ds: this.ds() }); return; }
    P.tt = 'choi'; P.han = Date.now() + P.giay * 1000 + 600; for (const x of Object.values(P.nguoi)) delete x.tl; await this.luu(); await this.hen('cau', P.giay * 1000 + 1000); this.phat(this.cauGui());
  }
  async xongCau() {
    const P = this.P; if (P.tt !== 'choi') return; const q = P.ds[P.cau], tl = {};
    for (const [id, x] of Object.entries(P.nguoi)) if (x.tl && x.tl.c === P.cau) tl[id] = x.tl;
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a && a.tl && a.tl.c === P.cau) tl[a.id] = a.tl; }
    P.them = {}; for (const [id, x] of Object.entries(P.nguoi)) { const t = tl[id], ok = t && t.a === q.a, d = ok ? 100 + Math.round(100 * t.con / (P.giay * 1000 + 600)) : 0; x.diem += d; if (ok) x.dung++; P.them[x.so] = [t ? t.a : -1, d]; }
    P.tt = 'kq'; await this.luu(); await this.hen('kq', XEM_KQ); this.phat(this.kqGui());
  }
  async alarm() {
    const P = await this.nap(); if (!P) return;
    if (P.hen === 'cau' && P.tt === 'choi') return this.xongCau();
    if (P.hen === 'kq' && P.tt === 'kq') return this.cauSau();
    /* Còn người trong phòng thì để thêm; không thì xóa hẳn */
    if (this.ctx.getWebSockets().some((w) => w.readyState === 1) && Date.now() - (P.taoLuc || (P.taoLuc = Date.now())) < 6 * 3600000) { await this.luu(); return this.hen('don', CHO_XOA); }
    for (const w of this.ctx.getWebSockets()) { try { w.close(4004, 'het gio'); } catch (e) { /* đã đóng */ } } this.P = null; await this.ctx.storage.deleteAll();
  }
  async webSocketClose(ws) { await this.roi(ws); }
  async webSocketError(ws) { await this.roi(ws); }
  async roi(ws) {
    const P = await this.nap(), a = ws.deserializeAttachment(); if (!P || !a || !P.nguoi[a.id]) return; const con = this.ctx.getWebSockets(a.id).some((w) => w !== ws && w.readyState === 1); if (con) return;
    if (a.tl) P.nguoi[a.id].tl = a.tl;
    /* Đang chờ ở sảnh mà rời thì bỏ tên; đang chơi thì giữ chỗ để vào lại */
    if (P.tt === 'cho' && P.chu !== a.id) delete P.nguoi[a.id];
    else if (P.chu === a.id && P.tro === 'thuyen') { const co = this.dangNoi(); co.delete(a.id); const m = [...co].find((x) => P.nguoi[x]); if (m && P.tt !== 'cho') P.chu = m; }
    await this.luu(); const co = this.dangNoi(); co.delete(a.id); const s = JSON.stringify({ k: 'nguoi', ds: this.ds().map((x) => (x.so === (P.nguoi[a.id] || {}).so ? { ...x, noi: 0 } : x)), tt: P.tt, luot: P.luot }); for (const w of this.ctx.getWebSockets()) { if (w === ws) continue; try { w.send(s); } catch (e) { /* đã đóng */ } }
    if (P.tt === 'choi' && P.tro === 'thuyen') { let da = 0, can = 0; for (const w of this.ctx.getWebSockets()) { if (w === ws) continue; const y = w.deserializeAttachment(), z = y && P.nguoi[y.id]; if (!z || z.xem) continue; can++; if (y.tl && y.tl.c === P.cau) da++; } if (can && da >= can) await this.xongCau(); }
  }
}
export { SO_CAU, TRO };
