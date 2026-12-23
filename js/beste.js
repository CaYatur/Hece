// Söze ezgi yazar. Aynı tür bölümler aynı motifi paylaşır; satır 1-3 ve 2-4 birbirine benzer, şarkı akılda kalsın diye.
import { rng } from './synth/dsp.js';
import { GAM, STIL, SOLIST } from './stiller.js';
import { bolumler, satirHece } from './soz.js';
const kar = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const gamSesi = (p, der) => { const g = GAM[p.kip], o = Math.floor(der / 7); return p.ton + g[((der % 7) + 7) % 7] + 12 * o; }; // derece 0: do-1 oktavındaki karar sesi
export const gamda = (p, m) => GAM[p.kip].includes((((m - p.ton) % 12) + 12) % 12);
const enYakin = (p, m) => { let i = 0, e = 99; for (let d = 0; d < 77; d++) { const f = Math.abs(gamSesi(p, d) - m); if (f < e) { e = f; i = d; } } return i; };
export const akorlar = (p, tur) => STIL[p.stil].akor[tur === 'solo' || tur === 'intro' || tur === 'outro' ? 'chorus' : tur] || STIL[p.stil].akor.verse;
const KONTUR = [(u) => Math.sin(u * Math.PI) * 2.6, (u) => 2.2 - u * 3.4, (u) => -1.4 + u * 3.6, (u) => Math.sin(u * Math.PI * 2) * 2, (u) => (u < 0.5 ? 1.8 : -0.8) + Math.sin(u * 9) * 0.6];
export const solistleri = (p, b) => b.sol || (p.solist === 'duet' ? (b.tur === 'chorus' ? ['tizemi', 'kovaru'] : [b.no % 2 ? 'kovaru' : 'tizemi']) : [p.solist === 'kendi' ? p.rehber || 'tizemi' : p.solist]);
export const olcu = (n) => (n > 28 ? 4 : 2); // satırın ölçü sayısı

function ritim(H, R, adim, hizli) { // hecelere başlangıç ve süre (16'lık)
  const n = H.length, bas = hizli ? 0 : [0, 0, 2, 2][Math.floor(R() * 4)], son = n < 7 ? 6 : 4, alan = Math.max(n, adim - bas - 2), d = new Array(n).fill(1); let kalan = alan - n; const tur = [];
  // önce herkes sekizlik olur, sonra kelime sonları ve motifin seçtiği heceler uzar
  const ver = (i, k) => { const x = Math.min(k, kalan); d[i] += x; kalan -= x; }; ver(n - 1, son - 1);
  const w = H.map((h, i) => (h.son ? 0.55 : 0) + R() * 0.7 + (i % 2 ? 0.1 : 0)), sira = w.map((v, i) => i).slice(0, -1).sort((a, b) => w[b] - w[a]);
  for (const i of sira) if (kalan > 0) ver(i, 1); const pay = Math.floor(n * 0.42) + 1; for (const i of sira.slice(0, pay)) if (kalan > 3) ver(i, 2); if (n < 7) for (const i of sira.slice(0, 2)) if (kalan > 5) ver(i, 2);
  if (kalan > 0) ver(n - 1, Math.min(6, Math.max(0, kalan - 2))); let p = bas; for (const x of d) { tur.push([p, x]); p += x; }
  // tek kalan sekizlikleri vuruşa hizala: hece 16'lıkta takılmasın
  for (let i = 0; i < n - 1; i++) if (tur[i][0] % 2 && tur[i][1] % 2 === 0 && tur[i][1] > 1 && tur[i - 1]) { tur[i][0]++; tur[i][1]--; tur[i - 1][1]++; } return tur;
}
export function satirYaz(p, b, si, metin, no) {
  const H = satirHece(metin), bar = olcu(H.length), sol = solistleri(p, b)[0], S = SOLIST[sol] || p.sesler?.[sol]?.alan || SOLIST.tizemi, A = akorlar(p, b.tur), motif = si % 2, R = rng(kar([p.seed, b.seed || 0, b.tur, motif].join())), R2 = rng(kar([p.seed, b.seed || 0, b.tur, si, 'x'].join()));
  const orta = enYakin(p, S.orta + (b.tur === 'chorus' ? 3 : b.tur === 'pre' ? 1 : b.tur === 'bridge' ? 0 : -3)), kon = KONTUR[Math.floor(R() * KONTUR.length)], buyuk = 0.8 + R() * 0.5, tr = ritim(H, R, bar * 16, H.length > 22); let der = orta + Math.round(kon(0) * buyuk), ayni = 0;
  const akorda = (d, k) => { const x = (((d - k) % 7) + 7) % 7; return x === 0 || x === 2 || x === 4; };
  const N = H.map((h, i) => { const [q, d] = tr[i], ko = A[(no + Math.floor(q / 16)) % A.length], son = i === H.length - 1, u = H.length > 1 ? i / (H.length - 1) : 1, hedef = orta + kon(u) * buyuk + (son && si % 2 ? -1 : 0); let y = der;
    if (i) { const f = hedef - der; y = der + (Math.abs(f) < 0.5 ? (R2() < 0.5 ? 0 : R2() < 0.5 ? 1 : -1) : Math.sign(f) * (Math.abs(f) > 2.2 ? 2 : 1)); } if (y === der && ++ayni > 2) { y += R2() < 0.5 ? 1 : -1; ayni = 0; }
    if (q % 8 === 0 || d >= 4 || son) { const c = [0, 1, -1, 2, -2].map((k) => y + k); y = c.find((k) => akorda(k, ko)) ?? y; } der = y; let m = gamSesi(p, y); while (m > S.ust) m -= 12; while (m < S.alt) m += 12; return { x: h.x, s: h.s, p: q, d, m }; });
  return { metin, bar, n: N };
}
// önceki: elle düzenlenen satırları korumak için eski bölümler
export function bestele(p, onceki = null) {
  const T = bolumler(p.soz), say = {}; const eski = new Map(); (onceki || []).forEach((b) => b.satir.forEach((s) => s.el && eski.set(b.tur + '|' + s.metin, s)));
  return T.map((q) => { const no = (say[q.tur] = (say[q.tur] ?? -1) + 1), b = { tur: q.tur, no, satir: [], ...(q.tekrar ? { tekrar: 1 } : {}) }; const o = onceki?.filter((x) => x.tur === q.tur)[no]; if (o) { if (o.seed) b.seed = o.seed; if (o.sol) b.sol = o.sol; } let bar = 0;
    q.satir.forEach((s, i) => { if (!satirHece(s).length) return; const e = eski.get(q.tur + '|' + s); const x = e ? structuredClone(e) : satirYaz(p, b, i, s, bar); b.satir.push(x); bar += x.bar; }); b.bar = q.tur === 'solo' ? 8 : Math.max(4, Math.ceil(bar / 4) * 4); return b; });
}
export const YENI = () => ({ v: 1, ad: '', sanatci: '', stil: 'arena', bpm: 124, ton: 4, kip: 'min', seed: 1, solist: 'tizemi', soz: '', bolum: [], mix: { vocals: 0, lead: 0, bass: 0, drums: 0, back: 0 }, sesler: {} });
