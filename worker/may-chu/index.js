/* Bảng Xanh – máy chủ tài khoản và thành tích học tập (Cloudflare Workers + D1 + KV, gói miễn phí).
   Nguyên tắc bảo mật:
   - Trình duyệt không gửi mật khẩu: chỉ gửi khóa đã dẫn xuất PBKDF2-SHA256 (600.000 vòng). Máy chủ băm khóa đó
     thêm một lần nữa bằng HMAC với khóa bí mật riêng, nên lộ cơ sở dữ liệu cũng không lấy được mật khẩu.
   - Mã phiên ngẫu nhiên 256 bit, máy chủ chỉ giữ bản băm; hết hạn sau 60 ngày không dùng.
   - Bài làm, ghi chú… được mã hóa AES-256-GCM bằng khóa riêng của từng tài khoản trước khi ghi vào D1.
   - Hai khóa bí mật do máy chủ tự sinh ở lần chạy đầu và cất trong KV, tách khỏi cơ sở dữ liệu.
   - Không hỏi họ tên thật, email, số điện thoại, trường lớp; địa chỉ mạng chỉ dùng ở dạng băm để chống dò mật khẩu.
   Phân quyền:
   - Học sinh (student): chỉ thấy dữ liệu của mình.
   - Giáo viên (teacher): thấy kết quả học của học sinh ĐÃ VÀO LỚP của mình; chỉ đặt lại mật khẩu, khóa, xóa được tài khoản do chính mình tạo.
     Thầy cô tự đăng kí ở cửa "Thầy cô"; quyền này không cho thấy dữ liệu của ai cho tới khi học sinh tự vào lớp.
   - Quản trị viên (admin): số liệu chung, danh sách tài khoản, mọi lớp học; cấp hoặc bỏ quyền giáo viên, quyền quản trị.
   Ghi chú, việc cần làm và sổ lỗi sai không ai ngoài học sinh đọc được. */

import { PhongChoi, SO_CAU, TRO } from './phong.js';
import { tinhDiem } from './diem.js';
export { PhongChoi };

const CHINH_SACH = '2026-12e';
const PHIEN_NGAY = 60;
const COLS = ['results', 'progress', 'notes', 'todos', 'badges', 'mistakes'];
const MAX_ITEMS = 6000;          // số bản ghi tối đa mỗi tài khoản
const MAX_ITEM = 24 * 1024;      // dung lượng tối đa mỗi bản ghi
const MAX_PUSH = 100;            // số bản ghi tối đa mỗi lần gửi
const TRANG = 100;               // số bản ghi trả về mỗi lần
const NGUON = ['https://bangxanh.github.io', 'https://bangxanh.pages.dev', 'https://bangxanh.io.vn', 'https://www.bangxanh.io.vn', 'https://bangxanh.net', 'https://www.bangxanh.net', 'https://bangxanh.io', 'https://www.bangxanh.io', 'https://localhost', 'capacitor://localhost'];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, nick TEXT NOT NULL, grade INTEGER NOT NULL DEFAULT 0, role TEXT NOT NULL DEFAULT 'student', salt TEXT NOT NULL, pw TEXT NOT NULL, rec TEXT NOT NULL, show_rank INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, last_login INTEGER NOT NULL DEFAULT 0, items_n INTEGER NOT NULL DEFAULT 0, consent TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, device TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, seen_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS items (user_id TEXT NOT NULL, col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, seq INTEGER NOT NULL, PRIMARY KEY (user_id, col, id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS items_seq ON items(user_id, seq)`,
  `CREATE TABLE IF NOT EXISTS weekly (user_id TEXT NOT NULL, week TEXT NOT NULL, grade INTEGER NOT NULL DEFAULT 0, xp INTEGER NOT NULL DEFAULT 0, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, week)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS weekly_rank ON weekly(week, grade, xp)`,
  `CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)`
];
/* Bản 2 của cơ sở dữ liệu: lớp học, thành viên lớp, bảng tổng hợp kết quả */
const BAN_CSDL = '7';
const SCHEMA2 = [
  `CREATE TABLE IF NOT EXISTS classes (id TEXT PRIMARY KEY, ten TEXT NOT NULL, grade INTEGER NOT NULL DEFAULT 0, ma TEXT NOT NULL UNIQUE, goc TEXT NOT NULL UNIQUE, owner TEXT NOT NULL, mo INTEGER NOT NULL DEFAULT 1, stt INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS classes_owner ON classes(owner)`,
  `CREATE TABLE IF NOT EXISTS members (class_id TEXT NOT NULL, user_id TEXT NOT NULL, ten TEXT NOT NULL DEFAULT '', tt INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL, PRIMARY KEY (class_id, user_id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS members_user ON members(user_id)`,
  `CREATE TABLE IF NOT EXISTS tong (user_id TEXT NOT NULL, mon TEXT NOT NULL, lam INTEGER NOT NULL DEFAULT 0, sd INTEGER NOT NULL DEFAULT 0, td REAL NOT NULL DEFAULT 0, hoc INTEGER NOT NULL DEFAULT 0, gan INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, mon)) WITHOUT ROWID`
];
/* Bản 3: một lần, trao quyền quản trị cho tài khoản chủ trang vừa tạo; chỉ ghi dấu băm của mã tài khoản, không ghi tên */
const CHU_TRANG = 'f8cdRGFXPg8PqU7_t0r2xuaQl1wVtObxUoUDatqi8uM';
/* Bản 4: bài thầy cô giao, bài học sinh nộp, bảng đua của lớp */
const SCHEMA4 = [
  `CREATE TABLE IF NOT EXISTS kho_de (id TEXT PRIMARY KEY, owner TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS bai_giao (id TEXT PRIMARY KEY, class_id TEXT NOT NULL, owner TEXT NOT NULL, loai TEXT NOT NULL, ten TEXT NOT NULL, mon TEXT NOT NULL DEFAULT '', grade INTEGER NOT NULL DEFAULT 0, de TEXT NOT NULL, so INTEGER NOT NULL DEFAULT 0, tg INTEGER NOT NULL DEFAULT 0, han INTEGER NOT NULL DEFAULT 0, lan INTEGER NOT NULL DEFAULT 0, xem INTEGER NOT NULL DEFAULT 1, ghi TEXT NOT NULL DEFAULT '', cho TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS bai_giao_lop ON bai_giao(class_id, at)`,
  `CREATE TABLE IF NOT EXISTS bai_nop (giao_id TEXT NOT NULL, user_id TEXT NOT NULL, lan INTEGER NOT NULL DEFAULT 0, diem REAL, dung INTEGER NOT NULL DEFAULT 0, so INTEGER NOT NULL DEFAULT 0, tg INTEGER NOT NULL DEFAULT 0, tre INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, data TEXT NOT NULL DEFAULT '', PRIMARY KEY (giao_id, user_id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS bai_nop_user ON bai_nop(user_id)`
];
/* Bản 5: thông báo cho học sinh và thầy cô; điểm học tập (diem) tách khỏi phấn chuyên cần (xp) */
const SCHEMA5 = [
  `CREATE TABLE IF NOT EXISTS bao (user_id TEXT NOT NULL, id TEXT NOT NULL, loai TEXT NOT NULL, lop TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL DEFAULT '', ai TEXT NOT NULL DEFAULT '', so TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, doc INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS bao_moi ON bao(user_id, doc, at)`
];
/* Bản 6: phòng học của lớp (phòng làm đề, phòng giải trí) */
const SCHEMA6 = [
  `CREATE TABLE IF NOT EXISTS phong (id TEXT PRIMARY KEY, class_id TEXT NOT NULL, owner TEXT NOT NULL, loai TEXT NOT NULL, tro TEXT NOT NULL DEFAULT '', ma TEXT NOT NULL, giao TEXT NOT NULL DEFAULT '', ten TEXT NOT NULL, mon TEXT NOT NULL DEFAULT '', grade INTEGER NOT NULL DEFAULT 0, so INTEGER NOT NULL DEFAULT 0, phut INTEGER NOT NULL DEFAULT 0, tt INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, bat_dau INTEGER NOT NULL DEFAULT 0, ket_thuc INTEGER NOT NULL DEFAULT 0, kq TEXT NOT NULL DEFAULT '')`,
  `CREATE INDEX IF NOT EXISTS phong_lop ON phong(class_id, at)`
];
const TH = 3;   // cách tính điểm hiện hành; tài khoản có th nhỏ hơn thì tính lại một lần
const COT2 = ["boi TEXT NOT NULL DEFAULT ''", 'mk_tam INTEGER NOT NULL DEFAULT 0', 'th INTEGER NOT NULL DEFAULT 0', 'gan INTEGER NOT NULL DEFAULT 0'];
const MAX_GIAO = 300, MAX_CAU = 100, MAX_DE = 160 * 1024;   // số bài giao mỗi lớp, số câu mỗi đề, dung lượng mỗi đề
const MAX_LOP = 40, MAX_HS = 100;   // số lớp mỗi giáo viên, số học sinh mỗi lớp

class Loi extends Error { constructor(ma, msg) { super(msg); this.ma = ma; } }

/* ---------- Mã hóa ---------- */
const te = new TextEncoder(), td = new TextDecoder();
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (u8) => b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
async function sha256(s) { return b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(s)))); }
const hmacKeys = new Map();
async function hmac(khoa, s) {
  let k = hmacKeys.get(khoa);
  if (!k) { k = await crypto.subtle.importKey('raw', unb64(khoa), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); hmacKeys.set(khoa, k); }
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, te.encode(s)));
}
function bangNhau(a, b) { a = te.encode(String(a)); b = te.encode(String(b)); let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i] ^ (b[i % (b.length || 1)] || 0); return d === 0; }
async function khoaDuLieu(K, uid) { return crypto.subtle.importKey('raw', await hmac(K.data, 'du-lieu:' + uid), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function maHoa(key, uid, col, id, text) {
  const iv = rand(12), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(uid + '|' + col + '|' + id) }, key, te.encode(text)));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return '1.' + b64(out);
}
async function giaiMa(key, uid, col, id, s) {
  const b = unb64(s.slice(2));
  return td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: te.encode(uid + '|' + col + '|' + id) }, key, b.subarray(12)));
}

/* ---------- Khởi tạo: bảng dữ liệu và khóa bí mật ---------- */
let KHOA = null;
async function khoiTao(env) {
  if (KHOA) return KHOA;
  let v = await env.KHOA.get('khoa-v1', 'json');
  if (!v) {
    await env.DB.batch(SCHEMA.map((s) => env.DB.prepare(s)));
    /* Chỉ yêu cầu ghi được dòng này mới sinh khóa, để không bao giờ có hai bộ khóa khác nhau */
    const r = await env.DB.prepare("INSERT OR IGNORE INTO meta(k, v) VALUES('khoi-tao', ?1)").bind(String(Date.now())).run();
    if (r.meta.changes) {
      v = { pepper: b64(rand(32)), data: b64(rand(32)), tao: new Date().toISOString() };
      await env.KHOA.put('khoa-v1', JSON.stringify(v));
    } else throw new Loi(503, 'Máy chủ đang khởi tạo. Em thử lại sau một phút nhé.');
  }
  await nangCap(env);
  KHOA = v; return v;
}
/* Thêm bảng và cột mới, không đụng tới dữ liệu cũ; chạy lại nhiều lần cũng không sao */
async function nangCap(env) {
  const b = await env.DB.prepare("SELECT v FROM meta WHERE k = 'ban'").first();
  if (b && b.v === BAN_CSDL) return;
  await env.DB.batch(SCHEMA2.concat(SCHEMA4, SCHEMA5, SCHEMA6).map((s) => env.DB.prepare(s)));
  const cot = async (bang, c) => { try { await env.DB.prepare('ALTER TABLE ' + bang + ' ADD COLUMN ' + c).run(); return true; } catch (e) { if (!/duplicate column/i.test(String(e))) throw e; return false; } };
  for (const c of COT2) await cot('users', c);
  await cot('classes', 'dua INTEGER NOT NULL DEFAULT 1');
  await cot('bai_giao', "phong TEXT NOT NULL DEFAULT ''");
  for (const c of COT_TUAN.slice(3)) await cot('weekly', c + ' INTEGER NOT NULL DEFAULT 0');
  if (await cot('weekly', 'diem INTEGER NOT NULL DEFAULT 0')) await env.DB.prepare('CREATE INDEX IF NOT EXISTS weekly_diem ON weekly(week, diem)').run();
  /* Bạn nào đã đồng ý hiện tên ở bảng xếp hạng chung thì có tên ở bảng đua của lớp; các bạn khác tự bấm tham gia */
  if (await cot('members', 'dua INTEGER NOT NULL DEFAULT 0')) await env.DB.prepare('UPDATE members SET dua = 1 WHERE user_id IN (SELECT id FROM users WHERE show_rank = 1)').run();
  if (!b || Number(b.v) < 3) {
    const r = await env.DB.prepare("SELECT id FROM users WHERE role <> 'admin' AND created_at > 1798050000000 ORDER BY created_at DESC LIMIT 300").all();
    for (const x of r.results) if (await sha256('quan-tri:' + x.id) === CHU_TRANG) await env.DB.prepare("UPDATE users SET role = 'admin' WHERE id = ?1").bind(x.id).run();
  }
  await env.DB.prepare("INSERT INTO meta(k, v) VALUES('ban', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(BAN_CSDL).run();
}

/* ---------- Giới hạn số lần gọi ---------- */
async function gioiHan(env, k, toiDa, giay, msg) {
  const now = Date.now();
  const r = await env.DB.prepare('INSERT INTO limits(k, n, reset_at) VALUES(?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN reset_at < ?3 THEN 1 ELSE n + 1 END, reset_at = CASE WHEN reset_at < ?3 THEN ?2 ELSE reset_at END RETURNING n, reset_at').bind(k, now + giay * 1000, now).first();
  if (r.n > toiDa) throw new Loi(429, (msg || 'Thao tác quá nhiều lần.') + ' Thử lại sau ' + Math.max(1, Math.ceil((r.reset_at - now) / 60000)) + ' phút.');
}
const xoaGioiHan = (env, k) => env.DB.prepare('DELETE FROM limits WHERE k = ?1').bind(k).run();
async function maMang(K, req) {
  const ip = req.headers.get('CF-Connecting-IP') || '0';
  const g = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
  return b64url((await hmac(K.pepper, 'mang:' + new Date().toISOString().slice(0, 10) + ':' + g)).subarray(0, 12));
}

/* ---------- Kiểm tra dữ liệu vào ---------- */
const chuanTen = (s) => String(s || '').trim().toLowerCase();
function ktTen(s) { const u = chuanTen(s); if (!/^[a-z0-9][a-z0-9._]{2,23}$/.test(u)) throw new Loi(400, 'Tên đăng nhập gồm 3–24 kí tự: chữ không dấu, số, dấu chấm hoặc gạch dưới.'); if (/^(0|84)\d{8,}$/.test(u)) throw new Loi(400, 'Đừng dùng số điện thoại làm tên đăng nhập. Em chọn một tên khác nhé.'); return u; }
function ktNick(s) { const n = String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim(); if (n.length < 2 || n.length > 30) throw new Loi(400, 'Biệt danh cần từ 2 đến 30 kí tự.'); return n; }
function ktLop(g) { g = Number(g); return Number.isInteger(g) && g >= 0 && g <= 12 ? g : 0; }
function ktKhoa(k) { if (!/^[A-Za-z0-9_-]{43}$/.test(String(k || ''))) throw new Loi(400, 'Yêu cầu không hợp lệ. Em tải lại trang rồi thử lại.'); return k; }
function maKhoiPhuc() { const A = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; let s = ''; while (s.length < 16) for (const b of rand(24)) if (b < 240 && s.length < 16) s += A[b % 30]; return s.replace(/(.{4})(?=.)/g, '$1-'); }
const chuanMa = (s) => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
const congKhai = (u) => ({ id: u.id, username: u.username, nick: u.nick, grade: u.grade, role: u.role, showRank: !!u.show_rank, createdAt: u.created_at, lastLogin: u.last_login, mkTam: !!u.mk_tam, tuLop: !!u.boi });
const bamMk = async (K, salt, key) => b64url(await hmac(K.pepper, 'mk:' + salt + ':' + key));
const bamMa = async (K, salt, ma) => b64url(await hmac(K.pepper, 'ma:' + salt + ':' + chuanMa(ma)));

/* ---------- Phiên đăng nhập ---------- */
function tenMay(req) {
  const u = req.headers.get('User-Agent') || '';
  const may = /iPad/.test(u) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux|CrOS/.test(u) ? 'Linux' : 'Thiết bị khác';
  const web = /coc_coc/i.test(u) ? 'Cốc Cốc' : /Edg\//.test(u) ? 'Edge' : /Firefox/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : '';
  return web ? may + ', ' + web : may;
}
async function moPhien(env, req, uid) {
  const token = b64url(rand(32)), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions(hash, user_id, device, created_at, seen_at, expires_at) VALUES(?1, ?2, ?3, ?4, ?4, ?5)').bind(await sha256(token), uid, tenMay(req), now, now + PHIEN_NGAY * 86400000),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1 AND hash NOT IN (SELECT hash FROM sessions WHERE user_id = ?1 ORDER BY seen_at DESC LIMIT 10)').bind(uid),
    env.DB.prepare('UPDATE users SET last_login = ?2 WHERE id = ?1').bind(uid, now)
  ]);
  return token;
}
async function layPhien(env, req) {
  const m = (req.headers.get('Authorization') || '').match(/^Bearer ([A-Za-z0-9_-]{43})$/);
  if (!m) throw new Loi(401, 'Em cần đăng nhập.');
  const h = await sha256(m[1]), now = Date.now();
  const u = await env.DB.prepare('SELECT u.*, s.seen_at AS s_seen, s.expires_at AS s_exp FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ?1').bind(h).first();
  if (!u || u.s_exp < now) throw new Loi(401, 'Phiên đăng nhập đã hết hạn. Em đăng nhập lại nhé.');
  if (u.locked) throw new Loi(403, 'Tài khoản đang bị khóa. Em liên hệ thầy cô quản trị trang.');
  if (now - u.s_seen > 86400000) await env.DB.prepare('UPDATE sessions SET seen_at = ?2, expires_at = ?3 WHERE hash = ?1').bind(h, now, now + PHIEN_NGAY * 86400000).run();
  u.phien = h; return u;
}

/* ---------- Điểm học tập, điểm giải trí, số phấn: cách tính nằm ở diem.js ---------- */
function tuan(ms) { const d = new Date(ms + 7 * 3600000), t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); }
/* Cột của bảng tuần: phấn, số bản ghi, điểm học tập, điểm giải trí, rồi các con số chi tiết */
const COT_TUAN = ['xp', 'n', 'diem', 'gt', 'bai', 'choi', 'de', 'bt', 'thang', 'dung', 'lam', 'dde'], TRAN = { xp: 5000, diem: 20000, gt: 20000 };
const CONG = COT_TUAN.map((c) => 'COALESCE(SUM(w.' + c + '), 0) AS ' + c).join(', ');
const diemKhong = () => Object.fromEntries(COT_TUAN.map((c) => [c, 0]));
const layDiem = (x, ca) => { const y = {}; for (const c of COT_TUAN) if (ca || (c !== 'dung' && c !== 'lam')) y[c] = (x && x[c]) || 0; return y; };   // số câu đúng, câu đã làm chỉ mình em và thầy cô thấy
/* Bốn cách xếp hạng: tổng hợp (ưu tiên điểm học tập), điểm học tập, điểm giải trí, số phấn */
const XEP = { tong: 'diem DESC, gt DESC, xp DESC', hoc: 'diem DESC, dung DESC', choi: 'gt DESC, thang DESC, choi DESC', phan: 'xp DESC, diem DESC' };
const xepTheo = (url) => XEP[url.searchParams.get('xep')] || XEP.tong;
function congTuan(T, col, r, at) { const d = tinhDiem(col, r); if (!d.xp) return; const w = tuan(at), t = T[w] = T[w] || diemKhong(); t.n++; t.diem += d.ht; for (const c of COT_TUAN) if (c !== 'n' && c !== 'diem') t[c] += d[c]; }
const ghiTuan = (env, u, T) => env.DB.prepare('INSERT INTO weekly(user_id, week, grade, ' + COT_TUAN.join(', ') + ") SELECT ?1, json_extract(value,'$[0]'), ?3, " + COT_TUAN.map((c, i) => "json_extract(value,'$[" + (i + 1) + "]')").join(', ') + ' FROM json_each(?2) WHERE true ON CONFLICT(user_id, week) DO UPDATE SET ' + COT_TUAN.map((c) => c + ' = ' + (TRAN[c] ? 'MIN(' + TRAN[c] + ', ' + c + ' + excluded.' + c + ')' : c + ' + excluded.' + c)).join(', ') + ', grade = excluded.grade').bind(u.id, JSON.stringify(Object.keys(T).map((w) => [w].concat(COT_TUAN.map((c) => T[w][c])))), u.grade);
/* Ngày đầu năm học (tuần có ngày 1/9) */
function dauNam(now) { const d = new Date(now + 7 * 3600000), y = d.getUTCMonth() >= 7 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; return tuan(Date.UTC(y, 8, 1)); }
/* Tính lại điểm, phấn, bảng tổng hợp của một tài khoản cũ, mỗi lần 120 bản ghi; máy gọi lại tới khi xong */
async function tinhLai(env, K, x, sau) {
  if (x.th >= TH) return { con: false };
  const key = await khoaDuLieu(K, x.id), T = {}, W = {}, st = []; sau = String(sau || '');
  if (!sau) await env.DB.batch(['DELETE FROM tong WHERE user_id = ?1', 'DELETE FROM weekly WHERE user_id = ?1'].map((q) => env.DB.prepare(q).bind(x.id)));
  const r = await env.DB.prepare("SELECT col, id, data, at FROM items WHERE user_id = ?1 AND col IN ('results', 'progress') AND deleted = 0 AND col || ':' || id > ?2 ORDER BY col, id LIMIT 121").bind(x.id, sau).all(), ds = r.results.slice(0, 120), con = r.results.length > 120, c = ds[ds.length - 1];
  for (const y of ds) { try { const d = JSON.parse(await giaiMa(key, x.id, y.col, y.id, y.data)); congTong(T, y.col, d, y.at); congTuan(W, y.col, d, y.at); } catch (e) { /* bản ghi hỏng: bỏ qua */ } }
  if (Object.keys(T).length) st.push(ghiTong(env, x.id, T)); if (Object.keys(W).length) st.push(ghiTuan(env, x, W)); if (!con) st.push(env.DB.prepare('UPDATE users SET th = ?2 WHERE id = ?1').bind(x.id, TH));
  if (st.length) await env.DB.batch(st);
  return { con, sau: c ? c.col + ':' + c.id : '' };
}

/* ---------- Thông báo ---------- */
const ghiBao = (env, uid, id, loai, lop, ref, ai, so) => env.DB.prepare('INSERT INTO bao(user_id, id, loai, lop, ref, ai, so, at, doc) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0) ON CONFLICT(user_id, id) DO UPDATE SET so = excluded.so, at = excluded.at, doc = 0').bind(uid, id, loai, lop, ref, ai || '', so || '', Date.now());
/* Báo cho cả lớp (hoặc các em được chọn) về các bài giao trong danh sách ids */
const baoGiao = (env, ids, loai) => env.DB.prepare("INSERT INTO bao(user_id, id, loai, lop, ref, at, doc) SELECT m.user_id, 'g:' || g.id, ?2, g.class_id, g.id, ?3, 0 FROM bai_giao g JOIN members m ON m.class_id = g.class_id AND m.tt = 1 WHERE g.id IN (SELECT value FROM json_each(?1)) AND (length(g.cho) = 0 OR instr(g.cho, '\"' || m.user_id || '\"') > 0) ON CONFLICT(user_id, id) DO UPDATE SET loai = excluded.loai, at = excluded.at, doc = 0").bind(JSON.stringify(ids), loai, Date.now());

/* ---------- Lớp học ---------- */
const MON = ['toan', 'van', 'anh', 'khtn', 'khxh'];
/* Cộng một bản ghi vào bảng tổng hợp; trò chơi chỉ đếm số lượt, không tính vào điểm trung bình */
function congTong(T, col, r, at) {
  let mon = '', x = null;
  if (col === 'results') {
    mon = MON.includes(r.s) ? r.s : ''; const cham = r.kind !== 'game' && Number(r.count) > 0;
    x = [1, cham ? 1 : 0, cham ? Math.max(0, Math.min(10, Number(r.score) || 0)) : 0, 0];
  } else if (col === 'progress') { const m = String(r.key || '').match(/^L:\d+-(toan|van|anh|khtn|khxh)-/); if (!m) return; mon = m[1]; x = [0, 0, 0, 1]; }
  if (!x) return;
  const t = T[mon] = T[mon] || [0, 0, 0, 0, 0]; for (let i = 0; i < 4; i++) t[i] += x[i]; t[4] = Math.max(t[4], at);
}
const ghiTong = (env, uid, T) => env.DB.prepare("INSERT INTO tong(user_id, mon, lam, sd, td, hoc, gan) SELECT ?1, json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]'), json_extract(value,'$[5]') FROM json_each(?2) WHERE true ON CONFLICT(user_id, mon) DO UPDATE SET lam = lam + excluded.lam, sd = sd + excluded.sd, td = td + excluded.td, hoc = hoc + excluded.hoc, gan = MAX(gan, excluded.gan)").bind(uid, JSON.stringify(Object.keys(T).map((m) => [m].concat(T[m]))));
function maLop() { const A = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; let s = ''; while (s.length < 6) for (const b of rand(12)) if (b < 240 && s.length < 6) s += A[b % 30]; return s; }
function ktTenLop(s) { const n = String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim(); if (n.length < 1 || n.length > 40) throw new Loi(400, 'Tên lớp cần từ 1 đến 40 kí tự.'); return n; }
const ktTenHs = (s) => String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
/* Tên trong sổ lớp mã hóa bằng khóa riêng của lớp, chỉ thầy cô của lớp đọc được */
async function maTen(K, lop, uid, ten) { return ten ? maHoa(await khoaDuLieu(K, 'lop:' + lop), lop, 'ten', uid, ten) : ''; }
async function moTen(key, lop, uid, s) { if (!s) return ''; try { return await giaiMa(key, lop, 'ten', uid, s); } catch (e) { return ''; } }
async function lopCua(env, u, id) {
  const l = await env.DB.prepare('SELECT * FROM classes WHERE id = ?1').bind(String(id || '')).first();
  if (!l || (l.owner !== u.id && u.role !== 'admin')) throw new Loi(404, 'Không tìm thấy lớp này trong danh sách lớp của thầy cô.');
  return l;
}
async function hsCua(env, u, lop, id) {
  const l = await lopCua(env, u, lop);
  const x = await env.DB.prepare('SELECT u.*, m.tt, m.ten AS ten_ma, m.at AS vao FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ?1 AND m.user_id = ?2').bind(l.id, String(id || '')).first();
  if (!x) throw new Loi(404, 'Học sinh này không còn trong lớp.');
  return { l, x };
}
const lopGon = (l) => ({ id: l.id, ten: l.ten, grade: l.grade, ma: l.ma, mo: !!l.mo, dua: l.dua !== 0, tao: l.created_at });

/* ---------- Các thao tác ---------- */
const TT = {
  'GET /v1/suc-khoe': async ({ env }) => { await khoiTao(env); return { ok: true, app: 'bangxanh', chinhSach: CHINH_SACH }; },

  'POST /v1/dang-ki': async ({ env, req, b, K }) => {
    const username = ktTen(b.username), nick = ktNick(b.nick), key = ktKhoa(b.key), gv = b.vai === 'gv';
    if (!b.consent) throw new Loi(400, 'Em cần đọc và đồng ý với Chính sách dữ liệu (học sinh dưới 16 tuổi cần cha mẹ hoặc người giám hộ đồng ý).');
    await gioiHan(env, 'dk:' + await maMang(K, req), 150, 3600, 'Mạng này vừa tạo quá nhiều tài khoản.');
    await gioiHan(env, 'dk:ngay', 3000, 86400, 'Hôm nay trang đã nhận đủ số tài khoản mới.');
    if (await env.DB.prepare('SELECT 1 FROM users WHERE username = ?1').bind(username).first()) throw new Loi(409, 'Tên đăng nhập "' + username + '" đã có người dùng. Em chọn tên khác nhé.');
    const id = b64url(rand(12)), salt = b64url(rand(16)), ma = maKhoiPhuc(), now = Date.now();
    try {
      await env.DB.prepare('INSERT INTO users(id, username, nick, grade, salt, pw, rec, show_rank, created_at, consent, th, role) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 2, ?11)')
        .bind(id, username, nick, ktLop(b.grade), salt, await bamMk(K, salt, key), await bamMa(K, salt, ma), b.showRank && !gv ? 1 : 0, now, CHINH_SACH + (gv ? ' thay-co ' : ' ') + new Date(now).toISOString(), gv ? 'teacher' : 'student').run();
    } catch (e) { if (/UNIQUE/i.test(String(e))) throw new Loi(409, 'Tên đăng nhập "' + username + '" đã có người dùng. Em chọn tên khác nhé.'); throw e; }
    const token = await moPhien(env, req, id);
    return { token, maKhoiPhuc: ma, user: congKhai(await env.DB.prepare('SELECT * FROM users WHERE id = ?1').bind(id).first()) };
  },

  'POST /v1/dang-nhap': async ({ env, req, b, K }) => {
    const username = chuanTen(b.username).slice(0, 40), key = ktKhoa(b.key), kU = 'dn:u:' + username;
    await gioiHan(env, 'dn:m:' + await maMang(K, req), 200, 900, 'Mạng này đăng nhập quá nhiều lần.');
    await gioiHan(env, kU, 10, 900, 'Em đã nhập sai nhiều lần.');
    const u = await env.DB.prepare('SELECT * FROM users WHERE username = ?1').bind(username).first();
    const dung = bangNhau(await bamMk(K, u ? u.salt : 'khong-co', key), u ? u.pw : 'x'.repeat(43));
    if (!u || !dung) throw new Loi(401, 'Sai tên đăng nhập hoặc mật khẩu.');
    if (u.locked) throw new Loi(403, 'Tài khoản đang bị khóa. Em liên hệ thầy cô quản trị trang.');
    await xoaGioiHan(env, kU);
    return { token: await moPhien(env, req, u.id), user: congKhai(u) };
  },

  /* Quên mật khẩu: dùng mã khôi phục để đặt mật khẩu mới, nhận mã khôi phục mới */
  'POST /v1/khoi-phuc': async ({ env, req, b, K }) => {
    const username = chuanTen(b.username).slice(0, 40), key = ktKhoa(b.key), kU = 'kp:u:' + username;
    await gioiHan(env, 'kp:m:' + await maMang(K, req), 60, 3600, 'Mạng này thử khôi phục quá nhiều lần.');
    await gioiHan(env, kU, 8, 3600, 'Em đã nhập sai mã nhiều lần.');
    const u = await env.DB.prepare('SELECT * FROM users WHERE username = ?1').bind(username).first();
    const dung = bangNhau(await bamMa(K, u ? u.salt : 'khong-co', b.ma), u ? u.rec : 'x'.repeat(43));
    if (!u || !dung) throw new Loi(401, 'Tên đăng nhập hoặc mã khôi phục không đúng.');
    if (u.locked) throw new Loi(403, 'Tài khoản đang bị khóa. Em liên hệ thầy cô quản trị trang.');
    const salt = b64url(rand(16)), ma = maKhoiPhuc();
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET salt = ?2, pw = ?3, rec = ?4, mk_tam = 0 WHERE id = ?1').bind(u.id, salt, await bamMk(K, salt, key), await bamMa(K, salt, ma)),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(u.id),
      env.DB.prepare('DELETE FROM limits WHERE k IN (?1, ?2)').bind(kU, 'dn:u:' + username)
    ]);
    return { token: await moPhien(env, req, u.id), maKhoiPhuc: ma, user: congKhai(u) };
  },

  'GET /v1/toi': async ({ u }) => ({ user: congKhai(u) }),
  'PUT /v1/toi': async ({ env, u, b }) => {
    const nick = b.nick === undefined ? u.nick : ktNick(b.nick), grade = b.grade === undefined ? u.grade : ktLop(b.grade), sr = b.showRank === undefined ? u.show_rank : (b.showRank ? 1 : 0);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET nick = ?2, grade = ?3, show_rank = ?4 WHERE id = ?1').bind(u.id, nick, grade, sr),
      env.DB.prepare('UPDATE weekly SET grade = ?2 WHERE user_id = ?1 AND week = ?3').bind(u.id, grade, tuan(Date.now()))
    ]);
    return { user: congKhai({ ...u, nick, grade, show_rank: sr }) };
  },
  /* Thầy cô lỡ tạo tài khoản học sinh: tự đổi sang tài khoản thầy cô. Tài khoản do lớp tạo cho học sinh thì không đổi được. */
  'POST /v1/thanh-gv': async ({ env, u, b }) => {
    if (!b.dongY) throw new Loi(400, 'Thầy cô cần xác nhận trước khi đổi.');
    if (u.boi) throw new Loi(403, 'Tài khoản này do thầy cô tạo cho học sinh nên không đổi được.');
    if (u.role !== 'student') return { user: congKhai(u) };
    await env.DB.batch([
      env.DB.prepare("UPDATE users SET role = 'teacher', show_rank = 0, consent = ?2 WHERE id = ?1").bind(u.id, CHINH_SACH + ' thay-co ' + new Date().toISOString()),
      env.DB.prepare('DELETE FROM members WHERE user_id = ?1').bind(u.id)
    ]);
    return { user: congKhai({ ...u, role: 'teacher', show_rank: 0 }) };
  },
  'POST /v1/doi-mat-khau': async ({ env, u, b, K }) => {
    await gioiHan(env, 'dm:' + u.id, 8, 900, 'Em đã nhập sai nhiều lần.');
    if (!bangNhau(await bamMk(K, u.salt, ktKhoa(b.cu)), u.pw)) throw new Loi(400, 'Mật khẩu hiện tại không đúng.');
    const salt = b64url(rand(16)), ma = maKhoiPhuc();
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET salt = ?2, pw = ?3, rec = ?4, mk_tam = 0 WHERE id = ?1').bind(u.id, salt, await bamMk(K, salt, ktKhoa(b.moi)), await bamMa(K, salt, ma)),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1 AND hash <> ?2').bind(u.id, u.phien),
      env.DB.prepare('DELETE FROM limits WHERE k = ?1').bind('dm:' + u.id)
    ]);
    return { ok: true, maKhoiPhuc: ma };
  },
  'POST /v1/dang-xuat': async ({ env, u, b }) => {
    await env.DB.prepare(b.khac ? 'DELETE FROM sessions WHERE user_id = ?1 AND hash <> ?2' : 'DELETE FROM sessions WHERE user_id = ?1 AND hash = ?2').bind(u.id, u.phien).run();
    return { ok: true };
  },
  'GET /v1/phien': async ({ env, u }) => {
    const r = await env.DB.prepare('SELECT hash, device, created_at, seen_at FROM sessions WHERE user_id = ?1 AND expires_at > ?2 ORDER BY seen_at DESC').bind(u.id, Date.now()).all();
    return { phien: r.results.map((x) => ({ may: x.device, tu: x.created_at, gan: x.seen_at, nay: x.hash === u.phien })) };
  },
  'POST /v1/xoa-tai-khoan': async ({ env, u, b, K }) => {
    await gioiHan(env, 'dm:' + u.id, 8, 900, 'Em đã nhập sai nhiều lần.');
    if (!bangNhau(await bamMk(K, u.salt, ktKhoa(b.key)), u.pw)) throw new Loi(400, 'Mật khẩu không đúng.');
    await xoaNhieu(env, [u.id]); return { ok: true };
  },

  /* Đồng bộ: gửi các bản ghi mới sửa, nhận các bản ghi thay đổi từ lần trước */
  'POST /v1/dong-bo': async ({ env, u, b, K }) => {
    const now = Date.now(), key = await khoaDuLieu(K, u.id), push = Array.isArray(b.push) ? b.push : [];
    if (push.length > MAX_PUSH) throw new Loi(400, 'Gửi quá nhiều bản ghi trong một lần.');
    let bo = 0;
    if (push.length) {
      const rows = [], xem = new Set();
      for (const x of push) {
        const col = String(x.c || ''), id = String(x.id || '');
        if (!COLS.includes(col) || !/^[\w.:\-À-ỹ ]{1,120}$/.test(id) || xem.has(col + id)) { bo++; continue; }
        const del = x.d === undefined || x.d === null, text = del ? '' : JSON.stringify(x.d);
        if (text.length > MAX_ITEM) { bo++; continue; }
        xem.add(col + id);
        rows.push({ col, id, del, x, text, at: Math.min(Number(x.at) || now, now + 60000) });
      }
      const co = new Set((await env.DB.prepare("SELECT col || ':' || id AS k FROM items WHERE user_id = ?1 AND id IN (SELECT value FROM json_each(?2))").bind(u.id, JSON.stringify(rows.map((r) => r.id))).all()).results.map((r) => r.k));
      const moi = rows.filter((r) => !co.has(r.col + ':' + r.id));
      if (u.items_n + moi.filter((r) => !r.del).length > MAX_ITEMS) throw new Loi(413, 'Tài khoản đã lưu tối đa ' + MAX_ITEMS + ' bản ghi. Em xóa bớt ghi chú hoặc bài làm cũ nhé.');
      const J = [];
      for (const r of rows) J.push({ c: r.col, i: r.id, d: r.del ? '' : await maHoa(key, u.id, r.col, r.id, r.text), a: r.at, x: r.del ? 1 : 0 });
      const st = [env.DB.prepare("INSERT INTO items(user_id, col, id, data, at, deleted, seq) SELECT ?1, json_extract(value,'$.c'), json_extract(value,'$.i'), json_extract(value,'$.d'), json_extract(value,'$.a'), json_extract(value,'$.x'), ?3 FROM json_each(?2) WHERE true ON CONFLICT(user_id, col, id) DO UPDATE SET data = excluded.data, at = excluded.at, deleted = excluded.deleted, seq = excluded.seq WHERE excluded.at > items.at").bind(u.id, JSON.stringify(J), now)];
      if (moi.length) st.push(env.DB.prepare('UPDATE users SET items_n = items_n + ?2 WHERE id = ?1').bind(u.id, moi.length));
      const T = {}; for (const r of moi) if (!r.del && r.at >= now - 9 * 86400000) congTuan(T, r.col, r.x.d, r.at);
      if (Object.keys(T).length) st.push(ghiTuan(env, u, T));
      const H = {}; for (const r of moi) if (!r.del) congTong(H, r.col, r.x.d, r.at);
      if (Object.keys(H).length) st.push(ghiTong(env, u.id, H));
      await env.DB.batch(st);
    }
    if (now - (u.gan || 0) > 600000) await env.DB.prepare('UPDATE users SET gan = ?2 WHERE id = ?1').bind(u.id, now).run();
    const tu = Math.max(0, Number(b.tu) || 0), sau = String(b.sau || '');
    /* con trỏ (seq, col, id) để chia trang */
    const r = await env.DB.prepare("SELECT col, id, data, at, deleted, seq FROM items WHERE user_id = ?1 AND (seq > ?2 OR (seq = ?2 AND col || ':' || id > ?3)) ORDER BY seq, col || ':' || id LIMIT ?4").bind(u.id, tu, sau, TRANG + 1).all();
    const con = r.results.length > TRANG, ds = r.results.slice(0, TRANG), out = [];
    for (const x of ds) {
      if (x.deleted) { out.push({ c: x.col, id: x.id, at: x.at, d: null }); continue; }
      try { out.push({ c: x.col, id: x.id, at: x.at, d: JSON.parse(await giaiMa(key, u.id, x.col, x.id, x.data)) }); } catch (e) { /* bản ghi hỏng: bỏ qua */ }
    }
    const cuoi = ds[ds.length - 1];
    return { gio: now, rows: out, tu: cuoi ? cuoi.seq : tu, sau: cuoi ? cuoi.col + ':' + cuoi.id : sau, con, bo, tinhLai: u.th < TH || undefined, user: congKhai(u) };
  },

  'POST /v1/tinh-lai': async ({ env, u, b, K }) => tinhLai(env, K, u, b.sau),

  /* ---------- Thông báo ---------- */
  'GET /v1/bao/dem': async ({ env, u }) => { const r = await env.DB.prepare('SELECT COUNT(*) AS n, MAX(at) AS at FROM bao WHERE user_id = ?1 AND doc = 0').bind(u.id).first(); return { n: r.n, at: r.at || 0 }; },
  'GET /v1/bao': async ({ env, u, K }) => {
    const Q = '(SELECT * FROM bao WHERE user_id = ?1 ORDER BY at DESC LIMIT 60)';
    const [a, h, d] = await env.DB.batch([
      env.DB.prepare('SELECT b.id, b.loai, b.lop, b.ref, b.ai, b.so, b.at, b.doc, g.ten, g.loai AS kieu, g.mon, g.han, c.ten AS lop_ten, t.nick AS gv, p.tt FROM ' + Q + ' b LEFT JOIN bai_giao g ON g.id = b.ref LEFT JOIN phong p ON p.id = b.ref LEFT JOIN classes c ON c.id = b.lop LEFT JOIN users t ON t.id = c.owner ORDER BY b.at DESC').bind(u.id),
      env.DB.prepare("SELECT DISTINCT m.class_id, m.user_id, m.ten, x.nick FROM " + Q + " b JOIN members m ON m.class_id = b.lop AND m.user_id = b.ai JOIN users x ON x.id = m.user_id WHERE b.ai <> '' AND b.ai <> ?1").bind(u.id),
      env.DB.prepare("SELECT g.id, (SELECT COUNT(*) FROM bai_nop n JOIN members m ON m.class_id = g.class_id AND m.user_id = n.user_id AND m.tt = 1 WHERE n.giao_id = g.id AND n.lan > 0) AS xong, CASE WHEN length(g.cho) > 0 THEN json_array_length(g.cho) ELSE (SELECT COUNT(*) FROM members m WHERE m.class_id = g.class_id AND m.tt = 1) END AS si FROM bai_giao g WHERE g.id IN (SELECT DISTINCT ref FROM " + Q + " WHERE loai = 'nop')").bind(u.id)
    ]);
    const kL = new Map(), T = {}, D = {};
    for (const x of h.results) { if (!kL.has(x.class_id)) kL.set(x.class_id, await khoaDuLieu(K, 'lop:' + x.class_id)); T[x.class_id + x.user_id] = (await moTen(kL.get(x.class_id), x.class_id, x.user_id, x.ten)) || x.nick; }
    for (const x of d.results) D[x.id] = [x.xong, x.si];
    const ds = a.results.filter((x) => x.lop_ten && (!['giao', 'sua', 'nop'].includes(x.loai) || x.ten) && (x.loai !== 'phong' || x.tt !== null) && (!x.ai || x.ai === u.id || T[x.lop + x.ai])).map((x) => ({ id: x.id, loai: x.loai, lop: x.lop, lopTen: x.lop_ten, gv: x.gv || 'Thầy cô', ref: x.ref, ten: x.ten || undefined, kieu: x.kieu || undefined, mon: x.mon || undefined, han: x.han || undefined, ai: x.ai && x.ai !== u.id ? T[x.lop + x.ai] : undefined, hs: x.ai || undefined, so: x.so ? JSON.parse(x.so) : undefined, dem: D[x.ref], het: x.loai === 'phong' ? x.tt === 2 || x.at < Date.now() - 7 * 3600000 : undefined, at: x.at, doc: !!x.doc }));
    return { ds };
  },
  'POST /v1/bao': async ({ env, u, b }) => {
    if (b.viec === 'xoa') await env.DB.prepare('DELETE FROM bao WHERE user_id = ?1 AND doc = 1').bind(u.id).run();
    else if (Array.isArray(b.doc)) await env.DB.prepare('UPDATE bao SET doc = 1 WHERE user_id = ?1 AND id IN (SELECT value FROM json_each(?2))').bind(u.id, JSON.stringify(b.doc.slice(0, 100).map(String))).run();
    else await env.DB.prepare('UPDATE bao SET doc = 1 WHERE user_id = ?1 AND doc = 0').bind(u.id).run();
    return { ok: true };
  },

  /* Bảng xếp hạng: chỉ những bạn đồng ý hiện biệt danh. xep = tong | hoc | choi | phan; tuan = truoc | nam */
  'GET /v1/xep-hang': async ({ env, u, url }) => {
    const lop = ktLop(url.searchParams.get('lop')), ky = url.searchParams.get('tuan'), nam = ky === 'nam', w = nam ? dauNam(Date.now()) : tuan(Date.now() - (ky === 'truoc' ? 7 : 0) * 86400000), dk = nam ? '>=' : '=';
    const [a, b] = await env.DB.batch([
      env.DB.prepare('SELECT w.user_id AS id, u.nick, u.grade, ' + CONG + ' FROM weekly w JOIN users u ON u.id = w.user_id WHERE w.week ' + dk + ' ?1 AND u.show_rank = 1 AND u.locked = 0 ' + (lop ? 'AND u.grade = ?2 ' : 'AND ?2 = 0 ') + 'GROUP BY w.user_id ORDER BY ' + xepTheo(url) + ', u.nick LIMIT 50').bind(w, lop),
      env.DB.prepare('SELECT ' + CONG + ' FROM weekly w WHERE w.user_id = ?1 AND w.week ' + dk + ' ?2').bind(u.id, w)
    ]);
    return { tuan: w, rows: a.results.map((x, i) => ({ hang: i + 1, nick: x.nick, grade: x.grade, ...layDiem(x, x.id === u.id), toi: x.id === u.id })), toi: layDiem(b.results[0], true), showRank: !!u.show_rank };
  },

  /* ---------- Học sinh và lớp của mình ---------- */
  'GET /v1/lop': async ({ env, u }) => {
    const r = await env.DB.prepare('SELECT c.id, c.ten, c.grade, c.owner, m.tt, m.at, g.nick AS gv FROM members m JOIN classes c ON c.id = m.class_id LEFT JOIN users g ON g.id = c.owner WHERE m.user_id = ?1 ORDER BY m.tt, m.at DESC').bind(u.id).all();
    return { lop: r.results.map((x) => ({ id: x.id, ten: x.ten, grade: x.grade, gv: x.gv || 'Thầy cô', moi: x.tt === 0, tu: x.at, roiDuoc: !(u.boi && u.boi === x.owner) })) };
  },
  'GET /v1/lop/xem': async ({ env, u, url }) => {
    await gioiHan(env, 'lx:' + u.id, 30, 900, 'Em nhập mã quá nhiều lần.');
    const l = await env.DB.prepare('SELECT c.*, g.nick AS gv FROM classes c LEFT JOIN users g ON g.id = c.owner WHERE c.ma = ?1').bind(chuanMa(url.searchParams.get('ma'))).first();
    if (!l) throw new Loi(404, 'Không có lớp nào dùng mã này. Em xem lại mã thầy cô đưa nhé.');
    if (!l.mo) throw new Loi(403, 'Lớp này đang tạm dừng nhận thêm học sinh. Em báo thầy cô mở lại nhé.');
    return { ten: l.ten, grade: l.grade, gv: l.gv || 'Thầy cô' };
  },
  'POST /v1/lop': async ({ env, u, b, K }) => {
    if (b.viec === 'roi') {
      const l = await env.DB.prepare('SELECT * FROM classes WHERE id = ?1').bind(String(b.id || '')).first();
      if (l && u.boi && u.boi === l.owner) throw new Loi(403, 'Tài khoản này do thầy cô tạo cho lớp. Em nhờ thầy cô đưa em ra khỏi lớp nhé.');
      await env.DB.prepare('DELETE FROM members WHERE class_id = ?1 AND user_id = ?2').bind(String(b.id || ''), u.id).run(); return { ok: true };
    }
    if (b.viec === 'dua') { await env.DB.prepare('UPDATE members SET dua = ?3 WHERE class_id = ?1 AND user_id = ?2 AND tt = 1').bind(String(b.id || ''), u.id, b.bat ? 1 : 0).run(); return { ok: true }; }
    let l;
    if (b.viec === 'vao') {
      await gioiHan(env, 'lv:' + u.id, 30, 900, 'Em nhập mã quá nhiều lần.');
      l = await env.DB.prepare('SELECT * FROM classes WHERE ma = ?1').bind(chuanMa(b.ma)).first();
      if (!l) throw new Loi(404, 'Không có lớp nào dùng mã này. Em xem lại mã thầy cô đưa nhé.');
      if (!l.mo) throw new Loi(403, 'Lớp này đang tạm dừng nhận thêm học sinh. Em báo thầy cô mở lại nhé.');
    } else if (b.viec === 'nhan') {
      l = await env.DB.prepare('SELECT c.* FROM members m JOIN classes c ON c.id = m.class_id WHERE m.class_id = ?1 AND m.user_id = ?2').bind(String(b.id || ''), u.id).first();
      if (!l) throw new Loi(404, 'Lời mời này không còn nữa.');
    } else throw new Loi(400, 'Yêu cầu không hợp lệ.');
    if (l.owner === u.id) throw new Loi(400, 'Đây là lớp của thầy cô.');
    if (u.role !== 'student') throw new Loi(400, 'Chỉ tài khoản học sinh mới vào lớp bằng mã.');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM members WHERE class_id = ?1 AND user_id <> ?2').bind(l.id, u.id).first();
    if (n.n >= MAX_HS) throw new Loi(409, 'Lớp đã đủ ' + MAX_HS + ' học sinh.');
    const ten = await maTen(K, l.id, u.id, ktTenHs(b.ten));
    await env.DB.prepare("INSERT INTO members(class_id, user_id, ten, tt, at, dua) VALUES(?1, ?2, ?3, 1, ?4, ?5) ON CONFLICT(class_id, user_id) DO UPDATE SET dua = excluded.dua, tt = 1, at = CASE WHEN tt = 0 THEN excluded.at ELSE at END, ten = CASE WHEN excluded.ten <> '' THEN excluded.ten ELSE ten END").bind(l.id, u.id, ten, Date.now(), b.dua ? 1 : 0).run();
    await ghiBao(env, l.owner, 'v:' + l.id + ':' + u.id, 'vao', l.id, '', u.id).run();
    return { ok: true, ten: l.ten, id: l.id };
  },

  /* Bảng đua của lớp: chỉ các bạn đã bấm tham gia; ai cũng thấy số phấn của riêng mình */
  'GET /v1/lop/dua': async ({ env, u, url }) => {
    const id = String(url.searchParams.get('lop') || ''), ky = url.searchParams.get('tuan'), nam = ky === 'nam', w = nam ? dauNam(Date.now()) : tuan(Date.now() - (ky === 'truoc' ? 7 : 0) * 86400000);
    const l = await env.DB.prepare('SELECT c.*, m.dua AS toi_dua FROM classes c LEFT JOIN members m ON m.class_id = c.id AND m.user_id = ?2 AND m.tt = 1 WHERE c.id = ?1').bind(id, u.id).first();
    if (!l || (l.toi_dua === null && l.owner !== u.id && u.role !== 'admin')) throw new Loi(404, 'Em chưa ở trong lớp này.');
    const thay = l.owner === u.id || u.role === 'admin';   // thầy cô thấy cả lớp, các bạn chỉ thấy ai đã tham gia
    const [a, b] = await env.DB.batch([
      env.DB.prepare('SELECT m.user_id AS id, u.nick, u.th, m.dua, ' + CONG + ' FROM members m JOIN users u ON u.id = m.user_id LEFT JOIN weekly w ON w.user_id = m.user_id AND w.week ' + (nam ? '>=' : '=') + ' ?2 WHERE m.class_id = ?1 AND m.tt = 1 AND u.locked = 0' + (thay ? '' : ' AND m.dua = 1') + ' GROUP BY m.user_id ORDER BY ' + xepTheo(url) + ', u.nick LIMIT 100').bind(id, w),
      env.DB.prepare('SELECT ' + CONG + ' FROM weekly w WHERE w.user_id = ?1 AND w.week ' + (nam ? '>=' : '=') + ' ?2').bind(u.id, w)
    ]), toi = layDiem(b.results[0], true);
    if (!l.dua && !thay) return { tuan: w, ten: l.ten, tat: true, rows: [], toi, thamGia: !!l.toi_dua };
    return { tuan: w, ten: l.ten, dangTat: !l.dua || undefined, rows: a.results.map((x, i) => ({ hang: i + 1, id: thay ? x.id : undefined, an: thay && !x.dua ? 1 : undefined, cu: thay && x.th < TH ? 1 : undefined, nick: x.nick, ...layDiem(x, thay || x.id === u.id), toi: x.id === u.id })), toi, thamGia: !!l.toi_dua };
  },

  /* ---------- Chơi online: mở phòng, hỏi phòng; vào phòng bằng WebSocket ở /v1/choi/vao ---------- */
  'POST /v1/choi/tao': async ({ env, req, b, K }) => {
    const tro = String(b.tro || ''); if (!TRO[tro] || TRO[tro] === 4 || !env.PHONG) throw new Loi(400, 'Trò chơi này chưa chơi online được.');
    await gioiHan(env, 'ct:' + await maMang(K, req), 120, 3600, 'Mạng này vừa mở quá nhiều phòng.');
    return { ma: await moPhong(env, { tro, ds: ktCauTro(tro, b.ds, b.s), giay: giayTro(tro, b.giay), ten: chuGon(b.ten, 80) }) };
  },
  'GET /v1/choi/phong': async ({ env, req, url, K }) => {
    await gioiHan(env, 'cp:' + await maMang(K, req), 900, 3600, 'Mạng này hỏi phòng quá nhiều lần.');
    const ma = String(url.searchParams.get('ma') || ''), p = /^\d{6}$/.test(ma) && env.PHONG ? await env.PHONG.get(env.PHONG.idFromName(ma)).co() : null;
    if (!p) throw new Loi(404, 'Không có phòng nào mang mã này. Em xem lại mã nhé.'); return p;
  },

  /* ---------- Học sinh: bài thầy cô giao ---------- */
  'GET /v1/bai-giao': async ({ env, u }) => {
    const r = await env.DB.prepare('SELECT g.id, g.loai, g.ten, g.mon, g.grade, g.de, g.so, g.tg, g.han, g.lan, g.xem, g.ghi, g.at, c.id AS lopId, c.ten AS lop, n.lan AS da, n.diem, n.dung, n.so AS nso, n.at AS nop, n.tre FROM members m JOIN bai_giao g ON g.class_id = m.class_id JOIN classes c ON c.id = g.class_id LEFT JOIN bai_nop n ON n.giao_id = g.id AND n.user_id = m.user_id WHERE m.user_id = ?1 AND m.tt = 1 AND length(g.phong) = 0 AND (length(g.cho) = 0 OR instr(g.cho, ?2) > 0) ORDER BY g.at DESC LIMIT 100').bind(u.id, '"' + u.id + '"').all();
    return { bai: r.results.map((x) => ({ ...x, de: x.loai === 'bai' ? x.de : undefined, nv: x.loai === 'nv' ? JSON.parse(x.de) : undefined, da: x.da || 0 })) };
  },
  /* Đề gửi cho học sinh không kèm đáp án; chỉ có đáp án sau khi nộp */
  'GET /v1/bai-giao/de': async ({ env, u, url }) => {
    const { g, n } = await giaoCuaHs(env, u, url.searchParams.get('id'));
    if (g.loai !== 'de') throw new Loi(400, 'Bài này học trực tiếp ở mục Học liệu.');
    if (g.lan && n && n.lan >= g.lan) throw new Loi(403, 'Em đã dùng hết ' + g.lan + ' lượt làm bài này.');
    let con; if (g.phong) { const p = await env.DB.prepare('SELECT tt, ket_thuc FROM phong WHERE id = ?1').bind(g.phong).first(); if (!p || p.tt !== 1) throw new Loi(403, p && p.tt === 0 ? 'Thầy cô chưa bắt đầu.' : 'Phòng làm đề đã kết thúc.'); con = Math.max(5, Math.round((p.ket_thuc - Date.now()) / 1000)); }
    return { con, ten: g.ten, mon: g.mon, grade: g.grade, tg: g.tg, qs: (await deCua(env, g)).map((q, i) => ({ id: 'g' + i, t: q.t, q: q.q, o: q.o, img: q.img, s: g.mon, g: g.grade, chu: q.t === 'sa' ? q.a.every((x) => isNaN(soCua(x))) : undefined })) };
  },
  'POST /v1/bai-giao/nop': async ({ env, u, b, K }) => {
    const { g, n } = await giaoCuaHs(env, u, b.id), now = Date.now(), tre = g.han && now > g.han ? 1 : 0;
    if (g.loai === 'nv') throw new Loi(400, 'Nhiệm vụ này báo tiến độ, không nộp bài.');
    if (g.lan && n && n.lan >= g.lan) throw new Loi(403, 'Em đã dùng hết ' + g.lan + ' lượt làm bài này.');
    if (g.phong) { const p = await env.DB.prepare('SELECT tt FROM phong WHERE id = ?1').bind(g.phong).first(); if (!p || p.tt === 0) throw new Loi(403, 'Thầy cô chưa bắt đầu.'); if (g.han && now > g.han + 600000) throw new Loi(403, 'Phòng làm đề đã kết thúc.'); }
    await gioiHan(env, 'nop:' + u.id, 200, 86400, 'Hôm nay em đã nộp quá nhiều bài.');
    const tg = Math.max(0, Math.min(36000, Math.round(Number(b.tg) || 0)));
    let diem = null, dung = 0, so = 0, ct = [], qs = null;
    if (g.loai === 'de') {
      qs = await deCua(env, g); const r = chamDe(qs, b.ans || {}, g.mon); diem = r.diem; dung = r.dung; so = qs.length; ct = r.ct;
    } else if (b.diem !== undefined && b.diem !== null) { diem = Math.max(0, Math.min(10, Number(b.diem) || 0)); so = Math.max(0, Math.min(200, Math.floor(Number(b.so) || 0))); dung = Math.max(0, Math.min(so, Math.floor(Number(b.dung) || 0))); }
    /* Giữ lần làm có điểm cao nhất; nộp trễ chỉ tính khi chưa có lần nào đúng hạn */
    const hon = !n || diem === null || n.diem === null || diem > n.diem, key = await khoaDuLieu(K, 'giao:' + g.id);
    const data = hon && ct.length ? await maHoa(key, g.id, 'nop', u.id, JSON.stringify(ct)) : '';
    await env.DB.prepare("INSERT INTO bai_nop(giao_id, user_id, lan, diem, dung, so, tg, tre, at, data) VALUES(?1, ?2, 1, ?3, ?4, ?5, ?6, ?7, ?8, ?9) ON CONFLICT(giao_id, user_id) DO UPDATE SET lan = lan + 1, tre = MIN(tre, excluded.tre)" + (hon ? ', diem = excluded.diem, dung = excluded.dung, so = excluded.so, tg = excluded.tg, at = excluded.at, data = excluded.data' : '')).bind(g.id, u.id, diem, dung, so, tg, tre, now, data).run();
    /* Báo thầy cô lần nộp đầu và các lần điểm cao hơn */
    if (!g.phong && (!n || !n.lan || (hon && diem !== null))) await ghiBao(env, g.owner, 'n:' + g.id + ':' + u.id, 'nop', g.class_id, g.id, u.id, JSON.stringify({ d: diem, t: tre, l: (n ? n.lan : 0) + 1 })).run();
    if (g.phong && env.PHONG) { const p = await env.DB.prepare('SELECT ma FROM phong WHERE id = ?1').bind(g.phong).first(); if (p) try { await env.PHONG.get(env.PHONG.idFromName(p.ma)).nop(u.id, { diem: hon ? diem : n.diem, dung, so }); } catch (e) { /* phòng đã xóa: điểm vẫn được lưu */ } }
    const mo = g.xem === 1 || (g.han && now > g.han);
    return { diem, dung, so, tre, lan: (n ? n.lan : 0) + 1, cao: hon ? diem : n.diem, ct: ct.map((x) => ({ ok: x[1] === 1, d: x[1], g: x[0] })), qs: qs && mo ? qs.map((q, i) => ({ ...q, id: 'g' + i, s: g.mon, g: g.grade })) : null };
  },

  /* Xem lại bài đã nộp kèm lời giải, khi thầy cô cho xem ngay hoặc khi đã hết hạn */
  'GET /v1/bai-giao/xem': async ({ env, u, url, K }) => {
    const { g } = await giaoCuaHs(env, u, url.searchParams.get('id')), n = await env.DB.prepare('SELECT * FROM bai_nop WHERE giao_id = ?1 AND user_id = ?2').bind(g.id, u.id).first();
    if (g.loai !== 'de' || !n || !n.lan) throw new Loi(404, 'Em chưa nộp bài này.');
    const p = g.phong ? await env.DB.prepare('SELECT tt FROM phong WHERE id = ?1').bind(g.phong).first() : null;
    if (g.xem !== 1 && !(p && p.tt === 2) && !(g.han && Date.now() > g.han)) throw new Loi(403, 'Lời giải mở sau khi hết hạn nộp.');
    let ct = []; try { ct = JSON.parse(await giaiMa(await khoaDuLieu(K, 'giao:' + g.id), g.id, 'nop', u.id, n.data)); } catch (e) { /* bài nộp cũ không có chi tiết */ }
    return { ten: g.ten, mon: g.mon, grade: g.grade, diem: n.diem, dung: n.dung, so: n.so, tg: n.tg, ct: ct.map((x) => ({ ok: x[1] === 1, d: x[1], g: x[0] })), qs: (await deCua(env, g)).map((q, i) => ({ ...q, id: 'g' + i, s: g.mon, g: g.grade })) };
  },

  /* ---------- Phòng học của lớp: phòng làm đề, phòng giải trí ---------- */
  'GET /v1/phong': async ({ env, u, url }) => {
    const lop = String(url.searchParams.get('lop') || ''), { thay } = await trongLop(env, u, lop), cu = Date.now() - 7 * 3600000;
    const r = await env.DB.prepare("SELECT p.*, n.diem, n.dung, n.lan, (SELECT COUNT(*) FROM bai_nop x WHERE x.giao_id = p.giao AND x.lan > 0) AS nop, (SELECT AVG(x.diem) FROM bai_nop x WHERE x.giao_id = p.giao) AS tb FROM phong p LEFT JOIN bai_nop n ON n.giao_id = p.giao AND n.user_id = ?2 WHERE p.class_id = ?1 ORDER BY p.at DESC LIMIT 40").bind(lop, u.id).all();
    return { thay, phong: r.results.map((p) => phongGon(p, thay, cu)) };
  },
  'GET /v1/phong/xem': async ({ env, u, url }) => { const p = await phongCua(env, u, url.searchParams.get('id')), n = p.giao ? await env.DB.prepare('SELECT lan, diem, dung FROM bai_nop WHERE giao_id = ?1 AND user_id = ?2').bind(p.giao, u.id).first() : null; return { phong: phongGon({ ...p, ...(n || {}) }, p.thay, Date.now() - 7 * 3600000), lop: { id: p.class_id, ten: p.lop_ten } }; },
  /* Vé vào phòng: chữ kí của máy chủ, dùng trong 2 phút, để phòng biết chắc đây là học sinh của lớp */
  'POST /v1/phong/ve': async ({ env, u, b, K }) => {
    const p = await phongCua(env, u, b.id); if (p.tt === 2 && p.loai === 'choi') throw new Loi(403, 'Phòng này đã đóng.');
    const than = b64url(te.encode(JSON.stringify([u.id, u.nick, p.ma, Date.now() + 120000]))); return { ma: p.ma, ve: than + '.' + b64url(await hmac(K.pepper, 've:' + than)) };
  },
  'POST /v1/gv/phong': async ({ env, u, b }) => {
    if (b.viec === 'dong' || b.viec === 'xoa') {
      const p = await phongCua(env, u, b.id); if (!p.thay) throw new Loi(403, 'Mục này dành cho thầy cô của lớp.');
      if (p.tt !== 2 && env.PHONG) { try { await env.PHONG.get(env.PHONG.idFromName(p.ma)).dong(); } catch (e) { /* phòng đã tự xóa */ } await env.DB.prepare('UPDATE phong SET tt = 2, ket_thuc = ?2 WHERE id = ?1 AND tt <> 2').bind(p.id, Date.now()).run(); }
      if (b.viec === 'xoa') await env.DB.batch([env.DB.prepare('DELETE FROM bai_nop WHERE giao_id = ?1').bind(p.giao || '-'), env.DB.prepare('DELETE FROM bai_giao WHERE id = ?1').bind(p.giao || '-'), env.DB.prepare('DELETE FROM phong WHERE id = ?1').bind(p.id)]);
      return { ok: true };
    }
    const l = await lopCua(env, u, b.lop), now = Date.now(), ten = chuGon(b.ten, 120), id = b64url(rand(9)), mon = MON.includes(b.mon) ? b.mon : '', st = []; if (!ten) throw new Loi(400, 'Phòng cần có tên.'); if (!env.PHONG) throw new Loi(503, 'Máy chủ chưa mở được phòng.');
    await gioiHan(env, 'phong:' + u.id, 60, 86400, 'Hôm nay thầy cô đã mở quá nhiều phòng.');
    let ma, giao = '', so = 0, phut = 0, tro = '';
    if (b.loai === 'de') {
      const qs = ktCauHoi(b.qs), data = JSON.stringify(qs), de = b64url(rand(12)); if (data.length > MAX_DE) throw new Loi(413, 'Đề quá dài. Thầy cô chia thành hai đề nhé.');
      phut = Math.floor(Number(b.phut) || 0); if (phut < 1 || phut > 180) throw new Loi(400, 'Thời gian làm từ 1 đến 180 phút.'); so = qs.length; giao = b64url(rand(9)); tro = 'lamde';
      ma = await moPhong(env, { tro, ds: [], giay: phut * 60, ten, lop: l.id, pid: id, chu: u.id, giao, soCau: so });
      st.push(env.DB.prepare('INSERT INTO kho_de(id, owner, data, at) VALUES(?1, ?2, ?3, ?4)').bind(de, u.id, data, now), env.DB.prepare("INSERT INTO bai_giao(id, class_id, owner, loai, ten, mon, grade, de, so, tg, han, lan, xem, ghi, at, cho, phong) VALUES(?1, ?2, ?3, 'de', ?4, ?5, ?6, ?7, ?8, ?9, 0, 1, ?10, '', ?11, '', ?12)").bind(giao, l.id, u.id, ten, mon, ktLop(b.grade), de, so, phut, b.xem ? 1 : 0, now, id));
    } else {
      tro = String(b.tro || ''); if (TRO[tro] !== 1 && TRO[tro] !== 3) throw new Loi(400, 'Trò chơi này chưa dùng cho phòng của lớp.'); const ds = ktCauTro(tro, b.ds, b.mon); so = ds.length;
      ma = await moPhong(env, { tro, ds, giay: giayTro(tro, b.giay), ten, lop: l.id, pid: id, chu: u.id });
    }
    st.push(env.DB.prepare('INSERT INTO phong(id, class_id, owner, loai, tro, ma, giao, ten, mon, grade, so, phut, tt, at) VALUES(?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 0, ?13)').bind(id, l.id, u.id, b.loai === 'de' ? 'de' : 'choi', tro, ma, giao, ten, mon, ktLop(b.grade), so, phut, now),
      env.DB.prepare("INSERT INTO bao(user_id, id, loai, lop, ref, so, at, doc) SELECT user_id, 'p:' || ?2, 'phong', ?1, ?2, ?3, ?4, 0 FROM members WHERE class_id = ?1 AND tt = 1").bind(l.id, id, JSON.stringify({ ten, k: b.loai === 'de' ? 'de' : 'choi' }), now));
    await env.DB.batch(st); return { ok: true, id };
  },

  /* Nhiệm vụ: máy của học sinh đếm từ bài đã làm rồi báo tiến độ; nhiệm vụ thầy cô tự viết thì em bấm đã làm xong */
  'POST /v1/bai-giao/tien-do': async ({ env, u, b }) => {
    const { g, n } = await giaoCuaHs(env, u, b.id), now = Date.now(); if (g.loai !== 'nv') throw new Loi(400, 'Yêu cầu không hợp lệ.');
    const v = JSON.parse(g.de), co = Math.max(n ? n.dung : 0, Math.min(v.n, Math.max(0, Math.floor(Number(b.co) || 0)))), xong = co >= v.n ? 1 : 0;
    if (n && n.lan) return { co: v.n, xong: 1 };
    await gioiHan(env, 'td:' + u.id, 600, 86400, 'Em báo tiến độ quá nhiều lần.');
    await env.DB.prepare('INSERT INTO bai_nop(giao_id, user_id, lan, diem, dung, so, tg, tre, at) VALUES(?1, ?2, ?3, NULL, ?4, ?5, 0, ?6, ?7) ON CONFLICT(giao_id, user_id) DO UPDATE SET lan = excluded.lan, dung = excluded.dung, tre = excluded.tre, at = excluded.at').bind(g.id, u.id, xong, co, v.n, xong && g.han && now > g.han ? 1 : 0, now).run();
    if (xong) await ghiBao(env, g.owner, 'n:' + g.id + ':' + u.id, 'nop', g.class_id, g.id, u.id, JSON.stringify({ d: null, t: g.han && now > g.han ? 1 : 0, l: 1 })).run();
    return { co, xong };
  },

  /* ---------- Giáo viên: giao bài ---------- */
  'POST /v1/gv/giao': async ({ env, u, b }) => {
    /* Thầy cô tự đánh dấu một em đã xong hoặc chưa xong nhiệm vụ */
    if (b.viec === 'danh-dau') {
      const g = await giaoCuaGv(env, u, b.id); if (g.loai !== 'nv') throw new Loi(400, 'Chỉ đánh dấu được nhiệm vụ.');
      if (!(await env.DB.prepare('SELECT 1 FROM members WHERE class_id = ?1 AND user_id = ?2 AND tt = 1').bind(g.class_id, String(b.hs || '')).first())) throw new Loi(404, 'Học sinh này không còn trong lớp.');
      const n = JSON.parse(g.de).n;
      if (b.xong) await env.DB.prepare('INSERT INTO bai_nop(giao_id, user_id, lan, diem, dung, so, tg, tre, at) VALUES(?1, ?2, 1, NULL, ?3, ?3, 0, 0, ?4) ON CONFLICT(giao_id, user_id) DO UPDATE SET lan = 1, dung = ?3, so = ?3, tre = 0, at = ?4').bind(g.id, String(b.hs), n, Date.now()).run();
      else await env.DB.prepare('DELETE FROM bai_nop WHERE giao_id = ?1 AND user_id = ?2').bind(g.id, String(b.hs)).run();
      return { ok: true };
    }
    if (b.viec === 'xoa' || b.viec === 'sua') {
      const g = await giaoCuaGv(env, u, b.id);
      if (b.viec === 'xoa') { await env.DB.batch(['DELETE FROM bai_nop WHERE giao_id = ?1', 'DELETE FROM bai_giao WHERE id = ?1'].map((q) => env.DB.prepare(q).bind(g.id))); return { ok: true }; }
      const x = ktGiao({ ten: g.ten, ghi: g.ghi, han: g.han, lan: g.lan, xem: g.xem === 1, tg: g.tg, ...b });
      await env.DB.prepare('UPDATE bai_giao SET ten = ?2, ghi = ?3, han = ?4, lan = ?5, xem = ?6, tg = ?7 WHERE id = ?1').bind(g.id, x.ten, x.ghi, x.han, x.lan, x.xem, x.tg).run(); if (x.han !== g.han) await baoGiao(env, [g.id], 'sua').run(); return { ok: true };
    }
    const lop = [...new Set((Array.isArray(b.lop) ? b.lop : []).map(String))].slice(0, 20), x = ktGiao(b), now = Date.now();
    if (!lop.length) throw new Loi(400, 'Thầy cô chọn ít nhất một lớp.');
    const co = await env.DB.prepare("SELECT c.id, (SELECT COUNT(*) FROM bai_giao g WHERE g.class_id = c.id) AS n FROM classes c WHERE c.id IN (SELECT value FROM json_each(?1)) AND (c.owner = ?2 OR ?3 = 1)").bind(JSON.stringify(lop), u.id, u.role === 'admin' ? 1 : 0).all();
    if (co.results.length !== lop.length) throw new Loi(404, 'Có lớp không nằm trong danh sách lớp của thầy cô.');
    if (co.results.some((c) => c.n >= MAX_GIAO)) throw new Loi(409, 'Lớp đã có ' + MAX_GIAO + ' bài giao. Thầy cô xóa bớt bài cũ nhé.');
    await gioiHan(env, 'giao:' + u.id, 100, 86400, 'Hôm nay thầy cô đã giao quá nhiều bài.');
    let de = '', so = 0, cho = ''; const st = [];
    /* Giao riêng cho vài em: chỉ khi chọn một lớp, và các em phải đang ở trong lớp đó */
    if (Array.isArray(b.cho) && b.cho.length) {
      if (lop.length > 1) throw new Loi(400, 'Muốn giao riêng từng em thì thầy cô chọn một lớp thôi.');
      const ds = [...new Set(b.cho.map(String))].slice(0, MAX_HS), r = await env.DB.prepare('SELECT COUNT(*) AS n FROM members WHERE class_id = ?1 AND tt = 1 AND user_id IN (SELECT value FROM json_each(?2))').bind(lop[0], JSON.stringify(ds)).first();
      if (r.n !== ds.length) throw new Loi(404, 'Có học sinh không còn trong lớp. Thầy cô tải lại trang rồi chọn lại.');
      cho = JSON.stringify(ds);
    }
    if (b.loai === 'nv') {
      const v = b.nv || {}, k = String(v.k || ''), n = Math.floor(Number(v.n) || 0);
      if (!NHIEM_VU[k]) throw new Loi(400, 'Thầy cô chọn loại nhiệm vụ.');
      if (n < 1 || n > NHIEM_VU[k]) throw new Loi(400, 'Số lượng cần từ 1 đến ' + NHIEM_VU[k] + '.');
      de = JSON.stringify({ k, n, s: MON.includes(v.s) ? v.s : '' }); so = n;
    } else if (b.loai === 'bai') { de = String(b.bai || ''); if (!/^\d{1,2}-(toan|van|anh|khtn|khxh)-[a-z0-9-]{1,60}$/.test(de)) throw new Loi(400, 'Bài học không hợp lệ.'); }
    else {
      const qs = ktCauHoi(b.qs); so = qs.length; de = b64url(rand(12)); const data = JSON.stringify(qs);
      if (data.length > MAX_DE) throw new Loi(413, 'Đề quá dài. Thầy cô chia thành hai đề nhé.');
      st.push(env.DB.prepare('INSERT INTO kho_de(id, owner, data, at) VALUES(?1, ?2, ?3, ?4)').bind(de, u.id, data, now));
    }
    const ids = lop.map(() => b64url(rand(9)));
    st.push(env.DB.prepare("INSERT INTO bai_giao(id, class_id, owner, loai, ten, mon, grade, de, so, tg, han, lan, xem, ghi, at, cho) SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15 FROM json_each(?1)").bind(JSON.stringify(ids.map((i, k) => [i, lop[k]])), u.id, b.loai === 'bai' || b.loai === 'nv' ? b.loai : 'de', x.ten, MON.includes(b.mon) ? b.mon : '', ktLop(b.grade), de, so, x.tg, x.han, x.lan, x.xem, x.ghi, now, cho));
    st.push(baoGiao(env, ids, 'giao')); await env.DB.batch(st); return { ok: true, ids };
  },
  'GET /v1/gv/giao': async ({ env, u, url }) => {
    const l = await lopCua(env, u, url.searchParams.get('lop'));
    const [a, s] = await env.DB.batch([
      env.DB.prepare('SELECT g.*, (SELECT COUNT(*) FROM bai_nop n JOIN members m ON m.class_id = g.class_id AND m.user_id = n.user_id AND m.tt = 1 WHERE n.giao_id = g.id AND n.lan > 0) AS nop, (SELECT AVG(n.diem) FROM bai_nop n WHERE n.giao_id = g.id) AS tb FROM bai_giao g WHERE g.class_id = ?1 ORDER BY g.at DESC LIMIT 200').bind(l.id),
      env.DB.prepare('SELECT COUNT(*) AS n FROM members WHERE class_id = ?1 AND tt = 1').bind(l.id)
    ]);
    return { lop: lopGon(l), si: s.results[0].n, bai: a.results.map((g) => ({ ...giaoGon(g), nop: g.nop, tb: g.tb })) };
  },
  /* Một bài giao: ai đã nộp, ai chưa, từng câu bao nhiêu em làm đúng */
  'GET /v1/gv/giao/xem': async ({ env, u, url, K }) => {
    const g = await giaoCuaGv(env, u, url.searchParams.get('id'));
    const [a, c] = await env.DB.batch([
      env.DB.prepare('SELECT u.id, u.username, u.nick, m.ten, n.lan, n.diem, n.dung, n.so, n.tg, n.tre, n.at, n.data FROM members m JOIN users u ON u.id = m.user_id LEFT JOIN bai_nop n ON n.giao_id = ?2 AND n.user_id = m.user_id WHERE m.class_id = ?1 AND m.tt = 1').bind(g.class_id, g.id),
      env.DB.prepare('SELECT * FROM classes WHERE id = ?1').bind(g.class_id)
    ]);
    const kT = await khoaDuLieu(K, 'lop:' + g.class_id), kN = await khoaDuLieu(K, 'giao:' + g.id), hs = [];
    for (const x of a.results) { let ct = null; if (x.data) { try { ct = JSON.parse(await giaiMa(kN, g.id, 'nop', x.id, x.data)); } catch (e) { /* bản ghi hỏng: bỏ qua */ } } hs.push({ id: x.id, username: x.username, nick: x.nick, ten: await moTen(kT, g.class_id, x.id, x.ten), lan: x.lan || 0, diem: x.diem, dung: x.dung, so: x.so, tg: x.tg, tre: x.tre, at: x.at, ct }); }
    return { lop: lopGon(c.results[0]), bai: giaoGon(g), qs: g.loai === 'de' ? await deCua(env, g) : null, hs: g.cho ? hs.filter((h) => g.cho.includes('"' + h.id + '"')) : hs };
  },
  /* Bảng tiến độ của lớp: các bài giao gần đây và mỗi em đã làm tới đâu */
  'GET /v1/gv/tien-do': async ({ env, u, url, K }) => {
    const l = await lopCua(env, u, url.searchParams.get('lop'));
    const [h, g, n] = await env.DB.batch([
      env.DB.prepare('SELECT u.id, u.username, u.nick, u.last_login, u.gan, m.ten FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ?1 AND m.tt = 1').bind(l.id),
      env.DB.prepare('SELECT * FROM bai_giao WHERE class_id = ?1 ORDER BY at DESC LIMIT 40').bind(l.id),
      env.DB.prepare('SELECT n.giao_id, n.user_id, n.lan, n.diem, n.dung, n.so, n.tre, n.at FROM bai_nop n WHERE n.giao_id IN (SELECT id FROM bai_giao WHERE class_id = ?1 ORDER BY at DESC LIMIT 40)').bind(l.id)
    ]);
    const key = await khoaDuLieu(K, 'lop:' + l.id), hs = [];
    for (const x of h.results) hs.push({ id: x.id, username: x.username, nick: x.nick, ten: await moTen(key, l.id, x.id, x.ten), gan: Math.max(x.last_login, x.gan) });
    return { lop: lopGon(l), hs, bai: g.results.map((x) => ({ ...giaoGon(x), cho: x.cho ? JSON.parse(x.cho) : null })), nop: n.results.map((x) => [x.giao_id, x.user_id, x.lan, x.diem, x.dung, x.so, x.tre, x.at]) };
  },

  /* ---------- Giáo viên: lớp của mình (quản trị viên xem được mọi lớp) ---------- */
  'GET /v1/gv/lop': async ({ env, u, url }) => {
    const tat = u.role === 'admin' && url.searchParams.get('tat') === '1', w = tuan(Date.now());
    const r = await env.DB.prepare('SELECT c.*, g.nick AS gv, g.username AS gvu, (SELECT COUNT(*) FROM members m WHERE m.class_id = c.id AND m.tt = 1) AS si, (SELECT COUNT(*) FROM members m WHERE m.class_id = c.id AND m.tt = 0) AS cho, (SELECT COUNT(*) FROM members m JOIN weekly w ON w.user_id = m.user_id AND w.week = ?1 WHERE m.class_id = c.id AND m.tt = 1) AS hoc, (SELECT COUNT(*) FROM phong p WHERE p.class_id = c.id AND p.tt < 2 AND p.at > ?3) AS phong FROM classes c LEFT JOIN users g ON g.id = c.owner WHERE ' + (tat ? '?2 = ?2' : 'c.owner = ?2') + ' ORDER BY c.created_at DESC LIMIT 200').bind(w, u.id, Date.now() - 7 * 3600000).all();
    return { lop: r.results.map((l) => ({ ...lopGon(l), si: l.si, cho: l.cho, hoc: l.hoc, phong: l.phong, gv: l.gv || '(đã xóa)', cuaToi: l.owner === u.id })) };
  },
  'POST /v1/gv/lop': async ({ env, u, b }) => {
    if (b.viec === 'tao') {
      const ten = ktTenLop(b.ten), n = await env.DB.prepare('SELECT COUNT(*) AS n FROM classes WHERE owner = ?1').bind(u.id).first();
      if (n.n >= MAX_LOP) throw new Loi(409, 'Mỗi thầy cô mở tối đa ' + MAX_LOP + ' lớp. Thầy cô xóa bớt lớp cũ nhé.');
      const id = b64url(rand(9)), ma = await maLopMoi(env);
      await env.DB.prepare('INSERT INTO classes(id, ten, grade, ma, goc, owner, created_at) VALUES(?1, ?2, ?3, ?4, ?4, ?5, ?6)').bind(id, ten, ktLop(b.grade), ma, u.id, Date.now()).run();
      return { id };
    }
    const l = await lopCua(env, u, b.id);
    if (b.viec === 'sua') { await env.DB.prepare('UPDATE classes SET ten = ?2, grade = ?3, mo = ?4, dua = ?5 WHERE id = ?1').bind(l.id, b.ten === undefined ? l.ten : ktTenLop(b.ten), b.grade === undefined ? l.grade : ktLop(b.grade), b.mo === undefined ? l.mo : (b.mo ? 1 : 0), b.dua === undefined ? l.dua : (b.dua ? 1 : 0)).run(); return { ok: true }; }
    if (b.viec === 'doi-ma') { const ma = await maLopMoi(env); await env.DB.prepare('UPDATE classes SET ma = ?2 WHERE id = ?1').bind(l.id, ma).run(); return { ok: true, ma }; }
    if (b.viec === 'xoa') {
      if (b.taiKhoan) { const r = await env.DB.prepare("SELECT u.id FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ?1 AND u.boi = ?2 AND u.role = 'student'").bind(l.id, l.owner).all(); await xoaNhieu(env, r.results.map((x) => x.id)); }
      await env.DB.batch(['DELETE FROM bai_nop WHERE giao_id IN (SELECT id FROM bai_giao WHERE class_id = ?1)', 'DELETE FROM bai_giao WHERE class_id = ?1', 'DELETE FROM phong WHERE class_id = ?1', 'DELETE FROM members WHERE class_id = ?1', 'DELETE FROM classes WHERE id = ?1'].map((q) => env.DB.prepare(q).bind(l.id))); return { ok: true };
    }
    throw new Loi(400, 'Yêu cầu không hợp lệ.');
  },
  /* Sổ lớp: mỗi học sinh một dòng, đủ để tính sĩ số, điểm trung bình, ai lâu chưa học */
  'GET /v1/gv/hoc-sinh': async ({ env, u, url, K }) => {
    const l = await lopCua(env, u, url.searchParams.get('lop')), now = Date.now(), w = tuan(now), w1 = tuan(now - 7 * 86400000);
    const [a, b, c] = await env.DB.batch([
      env.DB.prepare('SELECT u.id, u.username, u.nick, u.grade, u.locked, u.boi, u.mk_tam, u.th, u.last_login, u.gan, m.ten, m.tt, m.at FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ?1').bind(l.id),
      env.DB.prepare('SELECT w.user_id AS id, w.week, w.xp, w.n, w.diem, w.gt FROM members m JOIN weekly w ON w.user_id = m.user_id WHERE m.class_id = ?1 AND m.tt = 1 AND w.week >= ?2').bind(l.id, tuan(now - 49 * 86400000)),
      env.DB.prepare('SELECT t.* FROM members m JOIN tong t ON t.user_id = m.user_id WHERE m.class_id = ?1 AND m.tt = 1').bind(l.id)
    ]);
    const key = await khoaDuLieu(K, 'lop:' + l.id), M = new Map(), tuanLop = {};
    for (const x of a.results) M.set(x.id, { id: x.id, username: x.username, nick: x.nick, ten: await moTen(key, l.id, x.id, x.ten), grade: x.grade, locked: !!x.locked, cho: x.tt === 0, vao: x.at, tuTao: !!x.boi && x.boi === l.owner, mkTam: !!x.mk_tam, chuaTinh: x.tt === 1 && x.th < TH, gan: x.tt === 1 ? Math.max(x.last_login, x.gan) : 0, tuan: [0, 0, 0, 0], truoc: [0, 0, 0, 0], mon: {} });
    for (const x of b.results) { const h = M.get(x.id); if (!h) continue; if (x.week === w) h.tuan = [x.xp, x.n, x.diem, x.gt]; else if (x.week === w1) h.truoc = [x.xp, x.n, x.diem, x.gt]; const t = tuanLop[x.week] = tuanLop[x.week] || [0, 0, 0]; t[0]++; t[1] += x.n; t[2] += x.diem; }
    for (const x of c.results) { const h = M.get(x.user_id); if (h) h.mon[x.mon || 'khac'] = [x.lam, x.sd, Math.round(x.td * 100) / 100, x.hoc]; }
    const T = []; for (let i = 7; i >= 0; i--) { const k = tuan(now - i * 7 * 86400000); T.push([k].concat(tuanLop[k] || [0, 0, 0])); }
    return { lop: { ...lopGon(l), cuaToi: l.owner === u.id }, hs: [...M.values()], tuan: T };
  },
  /* Tài khoản có từ trước khi có bảng tổng hợp: tính lại một lần, từng phần nhỏ */
  'POST /v1/gv/tinh-lai': async ({ env, u, b, K }) => {
    const { x } = await hsCua(env, u, b.lop, b.id); return x.tt === 1 ? tinhLai(env, K, x, b.sau) : { con: false };
  },
  'GET /v1/gv/mot': async ({ env, u, url, K }) => {
    const { l, x } = await hsCua(env, u, url.searchParams.get('lop'), url.searchParams.get('id'));
    if (x.tt !== 1) throw new Loi(403, 'Học sinh chưa nhận lời mời vào lớp nên thầy cô chưa xem được kết quả.');
    const [a, b, c] = await env.DB.batch([env.DB.prepare('SELECT * FROM tong WHERE user_id = ?1').bind(x.id), env.DB.prepare('SELECT * FROM weekly WHERE user_id = ?1 ORDER BY week DESC LIMIT 12').bind(x.id), env.DB.prepare('SELECT ' + CONG + ' FROM weekly w WHERE w.user_id = ?1 AND w.week >= ?2').bind(x.id, dauNam(Date.now()))]);
    const mon = {}; for (const t of a.results) mon[t.mon || 'khac'] = [t.lam, t.sd, Math.round(t.td * 100) / 100, t.hoc];
    const W = {}; for (const t of b.results) W[t.week] = t; const now = Date.now(), T = []; for (let i = 11; i >= 0; i--) { const k = tuan(now - i * 7 * 86400000); T.push([k, W[k] ? W[k].diem : 0, W[k] ? W[k].n : 0, W[k] ? W[k].xp : 0, W[k] ? W[k].gt : 0]); }
    return { diem: { tuan: layDiem(W[tuan(now)], true), truoc: layDiem(W[tuan(now - 7 * 86400000)], true), nam: layDiem(c.results[0], true) }, lop: lopGon(l), hs: { id: x.id, username: x.username, nick: x.nick, ten: await moTen(await khoaDuLieu(K, 'lop:' + l.id), l.id, x.id, x.ten_ma), grade: x.grade, locked: !!x.locked, tuTao: !!x.boi && x.boi === l.owner, mkTam: !!x.mk_tam, vao: x.vao, gan: Math.max(x.last_login, x.gan) }, mon, tuan: T };
  },
  /* Bài đã làm, bài đã học của một học sinh trong lớp; không gửi ghi chú, việc cần làm, sổ lỗi sai */
  'GET /v1/gv/bai-lam': async ({ env, u, url, K }) => {
    const { x } = await hsCua(env, u, url.searchParams.get('lop'), url.searchParams.get('id'));
    if (x.tt !== 1) throw new Loi(403, 'Học sinh chưa nhận lời mời vào lớp nên thầy cô chưa xem được kết quả.');
    const m = String(url.searchParams.get('sau') || '').match(/^(\d+)_(.+)$/), at = m ? Number(m[1]) : 9e15, id = m ? m[2] : '';
    const r = await env.DB.prepare("SELECT col, id, data, at FROM items WHERE user_id = ?1 AND col IN ('results', 'progress') AND deleted = 0 AND (at < ?2 OR (at = ?2 AND id > ?3)) ORDER BY at DESC, id LIMIT 81").bind(x.id, at, id).all();
    const ds = r.results.slice(0, 80), key = await khoaDuLieu(K, x.id), out = [];
    for (const y of ds) {
      try {
        const d = JSON.parse(await giaiMa(key, x.id, y.col, y.id, y.data)), luc = Date.parse(d.at) || y.at;
        if (y.col === 'results') out.push({ t: String(d.title || 'Bài luyện tập').slice(0, 160), k: d.kind || '', s: d.s || '', g: Number(d.g) || 0, d: Number(d.score) || 0, c: Number(d.correct) || 0, n: Number(d.count) || 0, tg: Number(d.duration) || 0, at: luc });
        else if (/^L:/.test(d.key || '')) out.push({ hoc: String(d.key).slice(2, 80), at: luc });
      } catch (e) { /* bản ghi hỏng: bỏ qua */ }
    }
    const c = ds[ds.length - 1]; return { rows: out, sau: r.results.length > 80 ? c.at + '_' + c.id : '' };
  },
  /* Tạo sẵn tài khoản cho học sinh: xin số thứ tự trước (để máy thầy cô dẫn xuất khóa theo tên đăng nhập), rồi gửi danh sách */
  'POST /v1/gv/giu-so': async ({ env, u, b }) => {
    const l = await lopCua(env, u, b.lop), n = Math.floor(Number(b.n));
    if (!(n >= 1 && n <= 60)) throw new Loi(400, 'Mỗi lần tạo từ 1 đến 60 tài khoản.');
    await gioiHan(env, 'tk:' + u.id, 60, 86400, 'Hôm nay thầy cô đã tạo quá nhiều lượt tài khoản.');
    const co = await env.DB.prepare('SELECT COUNT(*) AS n FROM members WHERE class_id = ?1').bind(l.id).first();
    if (co.n + n > MAX_HS) throw new Loi(409, 'Mỗi lớp tối đa ' + MAX_HS + ' học sinh, lớp này đang có ' + co.n + '.');
    const r = await env.DB.prepare('UPDATE classes SET stt = stt + ?2 WHERE id = ?1 AND stt + ?2 < 1000 RETURNING stt').bind(l.id, n).first();
    if (!r) throw new Loi(409, 'Lớp này đã tạo quá nhiều tài khoản. Thầy cô mở lớp mới nhé.');
    const ds = []; for (let i = r.stt - n + 1; i <= r.stt; i++) ds.push(l.goc.toLowerCase() + '.' + String(i).padStart(2, '0'));
    return { ds };
  },
  'POST /v1/gv/tao-tk': async ({ env, u, b, K }) => {
    const l = await lopCua(env, u, b.lop), ds = Array.isArray(b.ds) ? b.ds : [], now = Date.now();
    if (!b.dongY) throw new Loi(400, 'Thầy cô cần xác nhận cha mẹ học sinh đã đồng ý.');
    if (!ds.length || ds.length > 20) throw new Loi(400, 'Mỗi lần gửi từ 1 đến 20 tài khoản.');
    const goc = l.goc.toLowerCase(), U = [], M = [];
    for (const x of ds) {
      const ten = chuanTen(x.username), m = ten.match(/^([a-z0-9]{6})\.(\d{2,3})$/), key = ktKhoa(x.key);
      if (!m || m[1] !== goc || Number(m[2]) > l.stt || Number(m[2]) < 1) throw new Loi(400, 'Tên đăng nhập không đúng mẫu của lớp.');
      const id = b64url(rand(12)), salt = b64url(rand(16));
      U.push([id, ten, 'Bạn số ' + m[2], l.grade, salt, await bamMk(K, salt, key), await bamMa(K, salt, maKhoiPhuc())]);
      M.push([id, await maTen(K, l.id, id, ktTenHs(x.ten))]);
    }
    try {
      await env.DB.batch([
        env.DB.prepare("INSERT INTO users(id, username, nick, grade, salt, pw, rec, created_at, consent, boi, mk_tam, th) SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]'), json_extract(value,'$[5]'), json_extract(value,'$[6]'), ?2, ?3, ?4, 1, 2 FROM json_each(?1)").bind(JSON.stringify(U), now, CHINH_SACH + ' giao-vien:' + u.id + ' ' + new Date(now).toISOString(), l.owner),
        env.DB.prepare("INSERT INTO members(class_id, user_id, ten, tt, at, dua) SELECT ?2, json_extract(value,'$[0]'), json_extract(value,'$[1]'), 1, ?3, 1 FROM json_each(?1)").bind(JSON.stringify(M), l.id, now)
      ]);
    } catch (e) { if (/UNIQUE/i.test(String(e))) throw new Loi(409, 'Có tên đăng nhập vừa được dùng. Thầy cô tạo lại giúp nhé.'); throw e; }
    return { ok: true, n: U.length };
  },
  'POST /v1/gv/hoc-sinh': async ({ env, u, b, K }) => {
    if (b.viec === 'moi') {
      const l = await lopCua(env, u, b.lop); await gioiHan(env, 'moi:' + u.id, 200, 86400, 'Hôm nay thầy cô đã mời quá nhiều học sinh.');
      const x = await env.DB.prepare('SELECT id, role FROM users WHERE username = ?1').bind(chuanTen(b.username)).first();
      if (!x || x.role !== 'student') throw new Loi(404, 'Không có tài khoản học sinh nào tên "' + chuanTen(b.username).slice(0, 24) + '".');
      const n = await env.DB.prepare('SELECT COUNT(*) AS n, SUM(user_id = ?2) AS co FROM members WHERE class_id = ?1').bind(l.id, x.id).first();
      if (n.co) throw new Loi(409, 'Học sinh này đã có trong danh sách lớp.');
      if (n.n >= MAX_HS) throw new Loi(409, 'Lớp đã đủ ' + MAX_HS + ' học sinh.');
      await env.DB.prepare('INSERT INTO members(class_id, user_id, ten, tt, at) VALUES(?1, ?2, ?3, 0, ?4)').bind(l.id, x.id, await maTen(K, l.id, x.id, ktTenHs(b.ten)), Date.now()).run();
      await ghiBao(env, x.id, 'm:' + l.id, 'moi', l.id, '').run();
      return { ok: true };
    }
    const { l, x } = await hsCua(env, u, b.lop, b.id);
    if (b.viec === 'ten') { await env.DB.prepare('UPDATE members SET ten = ?3 WHERE class_id = ?1 AND user_id = ?2').bind(l.id, x.id, await maTen(K, l.id, x.id, ktTenHs(b.ten))).run(); return { ok: true }; }
    if (b.viec === 'bo') { await env.DB.prepare('DELETE FROM members WHERE class_id = ?1 AND user_id = ?2').bind(l.id, x.id).run(); return { ok: true }; }
    /* Các việc động tới chính tài khoản: chỉ với tài khoản do thầy cô của lớp tạo; tài khoản học sinh tự đăng kí thì quản trị viên xử lí ở mục Quản trị */
    if (x.role !== 'student' || !x.boi || x.boi !== l.owner) throw new Loi(403, 'Tài khoản này do học sinh tự tạo nên thầy cô không đổi mật khẩu, khóa hay xóa được. Thầy cô có thể đưa học sinh ra khỏi lớp.');
    if (b.viec === 'mk') {
      const salt = b64url(rand(16)), key = ktKhoa(b.key);
      await env.DB.batch([env.DB.prepare('UPDATE users SET salt = ?2, pw = ?3, rec = ?4, mk_tam = 1 WHERE id = ?1').bind(x.id, salt, await bamMk(K, salt, key), await bamMa(K, salt, maKhoiPhuc())), env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(x.id), env.DB.prepare('DELETE FROM limits WHERE k = ?1').bind('dn:u:' + x.username)]);
      return { ok: true };
    }
    if (b.viec === 'khoa' || b.viec === 'mo') { await env.DB.batch([env.DB.prepare('UPDATE users SET locked = ?2 WHERE id = ?1').bind(x.id, b.viec === 'khoa' ? 1 : 0), env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(x.id)]); return { ok: true }; }
    if (b.viec === 'xoa') { await xoaNhieu(env, [x.id]); return { ok: true }; }
    throw new Loi(400, 'Yêu cầu không hợp lệ.');
  },

  /* ---------- Quản trị: số liệu chung và danh sách tài khoản ---------- */
  'GET /v1/ql/tong-quan': async ({ env }) => {
    const now = Date.now(), w = tuan(now);
    const [a, c, d, e, g] = await env.DB.batch([
      env.DB.prepare("SELECT SUM(role = 'student') AS hs, SUM(role = 'teacher') AS gv, SUM(role = 'student' AND created_at > ?1) AS moi, SUM(role = 'student' AND MAX(last_login, gan) > ?1) AS dn, SUM(role = 'student' AND locked = 1) AS khoa FROM users").bind(now - 7 * 86400000),
      env.DB.prepare("SELECT COUNT(*) AS n, SUM(w.diem) AS xp, SUM(w.n) AS bai FROM weekly w JOIN users u ON u.id = w.user_id AND u.role = 'student' WHERE w.week = ?1").bind(w),
      env.DB.prepare("SELECT grade, COUNT(*) AS n FROM users WHERE role = 'student' GROUP BY grade ORDER BY grade"),
      env.DB.prepare('SELECT (SELECT COUNT(*) FROM classes) AS lop, (SELECT COUNT(DISTINCT user_id) FROM members WHERE tt = 1) AS trong'),
      env.DB.prepare("SELECT w.week, COUNT(*) AS hs, SUM(w.n) AS bai FROM weekly w JOIN users u ON u.id = w.user_id AND u.role = 'student' WHERE w.week >= ?1 GROUP BY w.week").bind(tuan(now - 77 * 86400000))
    ]);
    const x = a.results[0], W = {}, T = []; for (const y of g.results) W[y.week] = y;
    for (let i = 11; i >= 0; i--) { const k = tuan(now - i * 7 * 86400000); T.push([k, W[k] ? W[k].hs : 0, W[k] ? W[k].bai : 0]); }
    return { hocSinh: x.hs || 0, giaoVien: x.gv || 0, moi7: x.moi || 0, dangNhap7: x.dn || 0, khoa: x.khoa || 0, hocTuan: c.results[0].n, baiTuan: c.results[0].bai || 0, theoLop: d.results, soLop: e.results[0].lop, trongLop: e.results[0].trong, tuan: T };
  },
  'GET /v1/ql/nguoi-dung': async ({ env, url }) => {
    const p = url.searchParams, q = String(p.get('q') || '').slice(0, 40).replace(/[%_\\]/g, ''), lop = ktLop(p.get('lop')), tr = Math.max(0, Math.floor(Number(p.get('trang')) || 0)) * 50;
    const vai = ['student', 'teacher', 'admin'].includes(p.get('vai')) ? p.get('vai') : '';
    const xep = { phan: 'xp DESC, u.created_at DESC', tong: 'tong DESC, u.created_at DESC', gan: 'MAX(u.last_login, u.gan) DESC', ten: 'u.username' }[p.get('xep')] || 'u.created_at DESC';
    const r = await env.DB.prepare("SELECT u.*, COALESCE(w.diem, 0) AS xp, COALESCE(w.n, 0) AS bai, (SELECT COALESCE(SUM(diem), 0) FROM weekly WHERE user_id = u.id) AS tong, (SELECT COALESCE(SUM(n), 0) FROM weekly WHERE user_id = u.id) AS tbai, (SELECT json_group_array(json_object('id', c.id, 'ten', c.ten)) FROM members m JOIN classes c ON c.id = m.class_id WHERE m.user_id = u.id AND m.tt = 1) AS lops FROM users u LEFT JOIN weekly w ON w.user_id = u.id AND w.week = ?1 WHERE (?2 = '' OR u.username LIKE '%' || ?2 || '%' OR u.nick LIKE '%' || ?2 || '%') AND (?3 = 0 OR u.grade = ?3) AND (?5 = '' OR u.role = ?5) ORDER BY " + xep + ' LIMIT 51 OFFSET ?4').bind(tuan(Date.now()), q, lop, tr, vai).all();
    return { con: r.results.length > 50, rows: r.results.slice(0, 50).map((x) => ({ ...congKhai(x), locked: !!x.locked, xp: x.xp, bai: x.bai, tong: x.tong, tongBai: x.tbai, lops: JSON.parse(x.lops || '[]'), gan: Math.max(x.last_login, x.gan) })) };
  },
  'POST /v1/ql/nguoi-dung': async ({ env, u, b, K }) => {
    const x = await env.DB.prepare('SELECT * FROM users WHERE id = ?1').bind(String(b.id || '')).first();
    if (!x) throw new Loi(404, 'Không tìm thấy tài khoản.');
    if (x.id === u.id) throw new Loi(400, 'Thầy cô không thao tác được trên chính tài khoản đang dùng.');
    if (b.viec === 'bo-quan-tri' && x.role === 'admin') { await env.DB.prepare("UPDATE users SET role = 'teacher' WHERE id = ?1").bind(x.id).run(); return { ok: true }; }
    if (b.viec === 'quan-tri' && x.role === 'teacher') { await env.DB.prepare("UPDATE users SET role = 'admin' WHERE id = ?1").bind(x.id).run(); return { ok: true }; }
    if (x.role === 'admin' && b.viec !== 'cap-ma') throw new Loi(400, 'Tài khoản này đang có quyền quản trị. Bỏ quyền quản trị trước rồi mới thao tác tiếp.');
    if (b.viec === 'khoa' || b.viec === 'mo') { await env.DB.batch([env.DB.prepare('UPDATE users SET locked = ?2 WHERE id = ?1').bind(x.id, b.viec === 'khoa' ? 1 : 0), env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(x.id)]); return { ok: true }; }
    if (b.viec === 'gv' || b.viec === 'bo-gv') { await env.DB.prepare('UPDATE users SET role = ?2 WHERE id = ?1').bind(x.id, b.viec === 'gv' ? 'teacher' : 'student').run(); return { ok: true }; }
    if (b.viec === 'doi-ten') { await env.DB.prepare("UPDATE users SET nick = 'Bạn học' WHERE id = ?1").bind(x.id).run(); return { ok: true }; }
    if (b.viec === 'cap-ma') { const ma = maKhoiPhuc(); await env.DB.batch([env.DB.prepare('UPDATE users SET rec = ?2 WHERE id = ?1').bind(x.id, await bamMa(K, x.salt, ma)), env.DB.prepare('DELETE FROM limits WHERE k = ?1').bind('kp:u:' + x.username)]); return { ok: true, maKhoiPhuc: ma }; }
    if (b.viec === 'xoa') { await xoaNhieu(env, [x.id]); return { ok: true }; }
    throw new Loi(400, 'Yêu cầu không hợp lệ.');
  }
};
/* ---------- Bài giao: kiểm tra, lấy đề, chấm ---------- */
/* Loại nhiệm vụ và số lượng tối đa: câu đúng, bài học mới, bài đạt từ 8 điểm, ngày có học, phấn, lượt chơi, tự viết */
/* ---------- Phòng ---------- */
async function moPhong(env, d) { for (let i = 0; i < 6; i++) { const ma = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); if (await env.PHONG.get(env.PHONG.idFromName(ma)).tao({ ...d, ma })) return ma; } throw new Loi(503, 'Chưa mở được phòng. Em thử lại nhé.'); }
const giayTro = (tro, g) => { g = Math.floor(Number(g) || 0); return TRO[tro] === 3 ? Math.max(30, Math.min(180, g || 60)) : Math.max(10, Math.min(90, g || 20)); };
/* Dữ liệu để vẽ hình kèm câu hỏi: tên hình và vài con số, vài chữ ngắn */
function hinhTro(x) { if (!x || typeof x !== 'object' || !/^[a-z]{2,8}$/.test(String(x.h || ''))) return undefined; const y = { h: x.h }; for (const k of ['a', 'b', 'c', 'n', 'min', 'max', 'buoc']) if (typeof x[k] === 'number' && Number.isFinite(x[k]) && Math.abs(x[k]) < 1e6) y[k] = x[k]; for (const k of ['s', 'dv']) if (typeof x[k] === 'string') y[k] = chuGon(x[k], 40); return y; }
/* Câu hỏi của trò chơi: mỗi dạng có đáp án riêng, máy chủ giữ đáp án và chấm (xem cham.js) */
function ktCauTro(tro, ds, mon) {
  if (TRO[tro] === 2) return []; const loi = () => { throw new Loi(400, 'Bộ câu hỏi của trò chơi chưa hợp lệ.'); }, so = (x) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 1e9;
  if (!Array.isArray(ds) || ds.length < 3) throw new Loi(400, 'Cần ít nhất 3 câu hỏi.'); if (JSON.stringify(ds).length > 220000) throw new Loi(413, 'Bộ câu hỏi quá dài.');
  return ds.slice(0, SO_CAU).map((q) => {
    if (!q || typeof q !== 'object') loi(); if (!q.t || q.t === 'mc') { const y = ktCauHoi([{ ...q, t: 'mc' }])[0], x = hinhTro(q.x); return { ...y, ...(x ? { x } : {}), s: MON.includes(q.s) ? q.s : MON.includes(mon) ? mon : '' }; }
    const y = { t: q.t, q: chuGon(q.q, 600), e: chuGon(q.e, 1500) || undefined, s: MON.includes(q.s) ? q.s : '' }, ch = (a, n) => (Array.isArray(a) ? a : loi()).slice(0, n).map((x) => chuGon(x, 160)), idx = (a, n, m) => Array.isArray(a) && a.length === n && a.every((v) => Number.isInteger(v) && v >= 0 && v < m);
    if (q.t === 'xep' || q.t === 'cau') { y.o = ch(q.o, 12); if (y.o.length < 3 || !idx(q.a, y.o.length, y.o.length)) loi(); y.a = q.a; if (Array.isArray(q.nh)) y.nh = q.nh.slice(0, 6).filter((a) => idx(a, y.o.length, y.o.length)); }
    else if (q.t === 'loai') { y.o = ch(q.o, 10); y.r = ch(q.r, 6); if (y.o.length < 2 || y.r.length < 2 || !idx(q.a, y.o.length, y.r.length)) loi(); y.a = q.a; }
    else if (q.t === 'he') { y.o = ch(q.o, 6); if (!Array.isArray(q.a) || q.a.length !== y.o.length || !q.a.every((v) => Number.isInteger(v) && v > 0 && v < 100)) loi(); y.a = q.a; y.x = { v: Math.max(1, Math.min(5, Math.floor(Number(q.x && q.x.v) || 1))), ct: q.x && q.x.ct ? 1 : undefined }; }
    else if (q.t === 'gan') { y.x = hinhTro(q.x); if (!y.x || !so(q.a) || !so(q.r1) || !so(q.r2) || q.r2 <= q.r1 || !so(y.x.min) || !so(y.x.max) || y.x.max <= y.x.min) loi(); y.a = q.a; y.r1 = q.r1; y.r2 = q.r2; }
    else if (q.t === 'so') { if (!so(q.a)) loi(); y.a = q.a; if (so(q.ss)) y.ss = q.ss; }
    else if (q.t === 'chu') { y.a = [].concat(q.a).slice(0, 4).map((x) => chuGon(x, 60)).filter(Boolean); if (!y.a.length) loi(); y.o = Array.isArray(q.o) ? ch(q.o, 14) : undefined; }
    else if (q.t === 'diem') { if (!Array.isArray(q.a) || q.a.length !== 2 || !q.a.every(so) || !so(q.r1) || !so(q.r2) || q.r2 <= q.r1) loi(); y.a = q.a; y.r1 = q.r1; y.r2 = q.r2; y.x = { b: q.x && q.x.b === 'tg' ? 'tg' : 'vn' }; }
    else if (q.t === 'ban') { const x = q.x || {}; if (!so(x.v) || !so(x.g) || !so(x.d) || x.v <= 0 || x.g <= 0 || x.d <= 0 || x.d > x.v * x.v / x.g) loi(); y.x = { v: x.v, g: x.g, d: x.d }; y.a = so(q.a) ? q.a : 45; }
    else loi(); return y;
  });
}
async function trongLop(env, u, lop) {
  const l = await env.DB.prepare('SELECT c.*, (SELECT 1 FROM members m WHERE m.class_id = c.id AND m.user_id = ?2 AND m.tt = 1) AS co FROM classes c WHERE c.id = ?1').bind(String(lop || ''), u.id).first(), thay = !!l && (l.owner === u.id || u.role === 'admin');
  if (!l || (!thay && !l.co)) throw new Loi(404, 'Em chưa ở trong lớp này.'); return { l, thay };
}
async function phongCua(env, u, id) { const p = await env.DB.prepare('SELECT * FROM phong WHERE id = ?1').bind(String(id || '')).first(); if (!p) throw new Loi(404, 'Phòng này không còn nữa.'); const { l, thay } = await trongLop(env, u, p.class_id); return { ...p, thay, lop_ten: l.ten }; }
const phongGon = (p, thay, cu) => ({ id: p.id, loai: p.loai, tro: p.tro, ten: p.ten, mon: p.mon, grade: p.grade, so: p.so, phut: p.phut, tt: p.tt !== 2 && p.at < cu ? 2 : p.tt, at: p.at, bat: p.bat_dau, ket: p.ket_thuc, giao: p.giao || undefined, kq: p.kq ? JSON.parse(p.kq) : undefined, da: p.lan ? 1 : 0, diem: p.lan ? p.diem : undefined, dung: p.lan ? p.dung : undefined, nop: thay ? p.nop : undefined, tb: thay ? p.tb : undefined });

const NHIEM_VU = { cau: 1000, hoc: 50, tam: 50, ngay: 31, phan: 5000, choi: 50, viet: 1 };
const giaoGon = (g) => ({ id: g.id, loai: g.loai, nv: g.loai === 'nv' ? JSON.parse(g.de) : undefined, rieng: g.cho ? JSON.parse(g.cho).length : 0, ten: g.ten, mon: g.mon, grade: g.grade, de: g.loai === 'bai' ? g.de : undefined, so: g.so, tg: g.tg, han: g.han, lan: g.lan, xem: g.xem === 1, ghi: g.ghi, at: g.at, phong: g.phong || undefined });
async function giaoCuaGv(env, u, id) {
  const g = await env.DB.prepare('SELECT g.*, c.owner AS chu FROM bai_giao g JOIN classes c ON c.id = g.class_id WHERE g.id = ?1').bind(String(id || '')).first();
  if (!g || (g.chu !== u.id && u.role !== 'admin')) throw new Loi(404, 'Không tìm thấy bài giao này.');
  return g;
}
async function giaoCuaHs(env, u, id) {
  const g = await env.DB.prepare('SELECT g.* FROM bai_giao g JOIN members m ON m.class_id = g.class_id AND m.user_id = ?2 AND m.tt = 1 WHERE g.id = ?1 AND (length(g.cho) = 0 OR instr(g.cho, ?3) > 0)').bind(String(id || ''), u.id, '"' + u.id + '"').first();
  if (!g) throw new Loi(404, 'Bài này không còn, hoặc em chưa ở trong lớp được giao.');
  return { g, n: await env.DB.prepare('SELECT lan, diem, dung FROM bai_nop WHERE giao_id = ?1 AND user_id = ?2').bind(g.id, u.id).first() };
}
async function deCua(env, g) { const d = await env.DB.prepare('SELECT data FROM kho_de WHERE id = ?1').bind(g.de).first(); if (!d) throw new Loi(404, 'Đề này không còn trên máy chủ.'); return JSON.parse(d.data); }
const chuGon = (s, n) => String(s === undefined || s === null ? '' : s).normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').trim().slice(0, n);
function ktGiao(b) {
  const ten = chuGon(b.ten, 160); if (!ten) throw new Loi(400, 'Bài giao cần có tên.');
  const han = Math.floor(Number(b.han) || 0); if (han && (han < 1.7e12 || han > Date.now() + 400 * 86400000)) throw new Loi(400, 'Hạn nộp không hợp lệ.');
  const n = (x, m) => Math.max(0, Math.min(m, Math.floor(Number(x) || 0)));
  return { ten, ghi: chuGon(b.ghi, 500), han, lan: n(b.lan, 20), tg: n(b.tg, 300), xem: b.xem === false ? 0 : 1 };
}
function ktCauHoi(ds) {
  if (!Array.isArray(ds) || !ds.length) throw new Loi(400, 'Đề chưa có câu nào.');
  if (ds.length > MAX_CAU) throw new Loi(400, 'Mỗi đề tối đa ' + MAX_CAU + ' câu.');
  return ds.map((q, i) => {
    const loi = () => { throw new Loi(400, 'Câu ' + (i + 1) + ' chưa đủ phương án hoặc đáp án.'); }, x = { t: q.t, q: chuGon(q.q, 4000), e: chuGon(q.e, 4000) || undefined };
    if (!x.q) loi();
    if (q.t === 'mc') { x.o = (Array.isArray(q.o) ? q.o : []).slice(0, 6).map((o) => chuGon(o, 1000)); x.a = Number(q.a); if (x.o.length < 2 || !Number.isInteger(x.a) || x.a < 0 || x.a >= x.o.length) loi(); }
    else if (q.t === 'tf') { x.o = (Array.isArray(q.o) ? q.o : []).slice(0, 4).map((o) => chuGon(o, 1000)); x.a = (Array.isArray(q.a) ? q.a : []).slice(0, 4).map((v) => v === true); if (!x.o.length || x.a.length !== x.o.length || (q.a || []).some((v) => v !== true && v !== false)) loi(); }
    else if (q.t === 'sa') { x.a = (Array.isArray(q.a) ? q.a : [q.a]).slice(0, 8).map((v) => chuGon(v, 200)).filter(Boolean); if (!x.a.length) loi(); }
    else loi();
    /* Hình chỉ nhận đường dẫn hình có sẵn trên trang */
    const im = q.img && typeof q.img === 'object' ? q.img : null; if (im && /^hinh\/[\w./-]{1,160}\.(webp|png|svg|jpg)$/.test(String(im.f || '')) && !String(im.f).includes('..')) x.img = { f: im.f, w: Number(im.w) || undefined, h: Number(im.h) || undefined, c: chuGon(im.c, 300) || undefined };
    return x;
  });
}
function soCua(s) {
  const t = String(s).trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.'), m = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (m) return Number(m[2]) === 0 ? NaN : m[1] / m[2];
  return /^-?\d*\.?\d+(e-?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
}
/* Cách chấm giống site/js/grade.js: đúng sai theo thang 0,1 / 0,25 / 0,5 / 1; trả lời ngắn Toán 0,5, môn khác 0,25; quy về thang 10 */
function chamDe(qs, ans, mon) {
  let duoc = 0, tong = 0, dung = 0; const ct = [], chuan = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/−/g, '-');
  qs.forEach((q, i) => {
    let g = ans['g' + i], d = 0; const max = q.t === 'tf' ? 1 : q.t === 'sa' && mon === 'toan' ? 0.5 : 0.25;
    if (q.t === 'mc') { g = Number.isInteger(g) ? g : null; d = g === q.a ? 1 : 0; }
    else if (q.t === 'tf') { g = q.a.map((_, k) => Array.isArray(g) && (g[k] === true || g[k] === false) ? g[k] : null); const n = q.a.filter((v, k) => v === g[k]).length; d = q.a.length === 4 ? [0, 0.1, 0.25, 0.5, 1][n] : n / q.a.length; }
    else { g = g === undefined || g === null ? '' : String(g).slice(0, 100); if (g.trim()) { const x = soCua(g); d = q.a.some((a) => { const y = soCua(a); return !isNaN(y) && !isNaN(x) ? Math.abs(x - y) <= 1e-9 + Math.abs(y) * 1e-9 : chuan(a) === chuan(g); }) ? 1 : 0; } }
    tong += max; duoc += max * d; if (d === 1) dung++; ct.push([g, d]);
  });
  return { diem: tong ? Math.round(duoc / tong * 1000) / 100 : 0, dung, ct };
}
const KHONG_CAN_PHIEN = ['POST /v1/choi/tao', 'GET /v1/choi/phong', 'GET /v1/suc-khoe', 'POST /v1/dang-ki', 'POST /v1/dang-nhap', 'POST /v1/khoi-phuc'];

async function maLopMoi(env) {
  for (let i = 0; i < 5; i++) { const m = maLop(); if (!(await env.DB.prepare('SELECT 1 FROM classes WHERE ma = ?1 OR goc = ?1').bind(m).first())) return m; }
  throw new Loi(503, 'Chưa tạo được mã lớp. Thầy cô thử lại nhé.');
}
/* Xóa hẳn tài khoản cùng mọi dữ liệu; nếu là giáo viên thì các lớp của người đó cũng đóng theo */
async function xoaNhieu(env, ids) {
  if (!ids.length) return;
  const J = JSON.stringify(ids), trong = ' IN (SELECT value FROM json_each(?1))';
  await env.DB.batch([
    ...['items', 'weekly', 'sessions', 'tong', 'members', 'bai_nop', 'bao'].map((t) => 'DELETE FROM ' + t + ' WHERE user_id' + trong),
    'DELETE FROM members WHERE class_id IN (SELECT id FROM classes WHERE owner' + trong + ')',
    'DELETE FROM bai_nop WHERE giao_id IN (SELECT id FROM bai_giao WHERE owner' + trong + ')', 'DELETE FROM bai_giao WHERE owner' + trong, 'DELETE FROM kho_de WHERE owner' + trong, 'DELETE FROM phong WHERE owner' + trong,
    'DELETE FROM classes WHERE owner' + trong, 'DELETE FROM users WHERE id' + trong
  ].map((q) => env.DB.prepare(q).bind(J)));
}
/* Dọn dẹp: phiên và giới hạn đã hết hạn; tài khoản không dùng 24 tháng; bản ghi đã xóa quá 90 ngày */
async function donDep(env) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?1').bind(now),
    env.DB.prepare('DELETE FROM limits WHERE reset_at < ?1').bind(now),
    env.DB.prepare('DELETE FROM bao WHERE at < ?1').bind(now - 45 * 86400000),
    env.DB.prepare('DELETE FROM weekly WHERE week < ?1').bind(tuan(now - 400 * 86400000)),
    env.DB.prepare('DELETE FROM kho_de WHERE at < ?1 AND id NOT IN (SELECT de FROM bai_giao)').bind(now - 86400000)
  ]);
  const cu = await env.DB.prepare("SELECT id FROM users WHERE MAX(last_login, created_at, gan) < ?1 AND role = 'student' LIMIT 20").bind(now - 730 * 86400000).all();
  await xoaNhieu(env, cu.results.map((x) => x.id));
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    const ds = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean).concat(NGUON);
    /* Phiên nằm trong tiêu đề Authorization, không dùng cookie, nên trang lạ không thể mượn phiên của người dùng.
       Kiểm tra nguồn là lớp bảo vệ thêm; yêu cầu đọc (GET) có trình duyệt không gửi Origin thì vẫn trả lời. */
    const okNguon = ds.includes(origin), doc = !origin && (req.method === 'GET' || req.method === 'OPTIONS');
    const H = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Vary': 'Origin' };
    if (okNguon || doc) Object.assign(H, { 'Access-Control-Allow-Origin': okNguon ? origin : '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' });
    const tra = (o, ma) => new Response(JSON.stringify(o), { status: ma || 200, headers: H });
    /* Vào phòng chơi: chỉ nhận từ các trang của Bảng Xanh; không cần đăng nhập */
    if (url.pathname === '/v1/choi/vao') {
      if (req.headers.get('Upgrade') !== 'websocket') return tra({ error: 'Yêu cầu không hợp lệ.' }, 426);
      const ma = String(url.searchParams.get('ma') || ''); if (!okNguon || !env.PHONG || !/^\d{6}$/.test(ma)) return new Response(null, { status: 403 });
      const h = new Headers(req.headers); h.delete('x-bx-uid'); h.delete('x-bx-ten'); return env.PHONG.get(env.PHONG.idFromName(ma)).fetch(new Request(req, { headers: h }));
    }
    /* Vào phòng của lớp: cần vé do máy chủ kí cho đúng tài khoản */
    if (url.pathname === '/v1/phong/vao') {
      if (req.headers.get('Upgrade') !== 'websocket') return tra({ error: 'Yêu cầu không hợp lệ.' }, 426); if (!okNguon || !env.PHONG) return new Response(null, { status: 403 });
      const [than, ki] = String(url.searchParams.get('ve') || '').split('.'); let x = null;
      try { const K = await khoiTao(env); if (than && ki && bangNhau(ki, b64url(await hmac(K.pepper, 've:' + than)))) x = JSON.parse(td.decode(unb64(than.replace(/-/g, '+').replace(/_/g, '/')))); } catch (e) { x = null; }
      if (!x || x[3] < Date.now()) return new Response(null, { status: 403 });
      const h = new Headers(req.headers); h.set('x-bx-uid', x[0]); h.set('x-bx-ten', encodeURIComponent(x[1])); return env.PHONG.get(env.PHONG.idFromName(x[2])).fetch(new Request(req, { headers: h }));
    }
    if (req.method === 'OPTIONS') return new Response(null, { status: okNguon || doc ? 204 : 403, headers: H });
    try {
      const ten = req.method + ' ' + url.pathname, f = Object.prototype.hasOwnProperty.call(TT, ten) ? TT[ten] : null;
      if (!f) return tra({ error: 'Không có địa chỉ này.' }, 404);
      if (ten !== 'GET /v1/suc-khoe' && !okNguon && !doc) return tra({ error: 'Nguồn truy cập không được phép.' }, 403);
      let b = {};
      if (req.method !== 'GET') {
        if (!/^application\/json/.test(req.headers.get('Content-Type') || '')) return tra({ error: 'Yêu cầu không hợp lệ.' }, 415);
        const t = await req.text(); if (t.length > 1500000) return tra({ error: 'Dữ liệu gửi lên quá lớn.' }, 413);
        try { b = JSON.parse(t || '{}'); } catch (e) { return tra({ error: 'Yêu cầu không hợp lệ.' }, 400); }
        if (!b || typeof b !== 'object' || Array.isArray(b)) return tra({ error: 'Yêu cầu không hợp lệ.' }, 400);
      }
      const K = await khoiTao(env);
      let u = null;
      if (!KHONG_CAN_PHIEN.includes(ten)) {
        u = await layPhien(env, req);
        if (url.pathname.startsWith('/v1/ql/') && u.role !== 'admin') throw new Loi(403, 'Chỉ quản trị viên mới dùng được mục này.');
        if (url.pathname.startsWith('/v1/gv/') && u.role !== 'admin' && u.role !== 'teacher') throw new Loi(403, 'Mục này dành cho giáo viên.');
        if (ten === 'POST /v1/dong-bo') await gioiHan(env, 'db:' + u.id, 240, 600, 'Đồng bộ quá nhiều lần.');
      }
      const kq = await f({ req, env, url, b, K, u });
      if (Math.random() < 0.004) ctx.waitUntil(donDep(env).catch(() => null));
      return tra(kq);
    } catch (e) {
      if (e instanceof Loi) return tra({ error: e.message }, e.ma);
      console.error(req.method, url.pathname, String(e && e.stack || e));
      return tra({ error: 'Máy chủ đang bận. Em thử lại sau ít phút nhé.' }, 500);
    }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(donDep(env)); }
};
