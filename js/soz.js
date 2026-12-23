// Söz metnini bölümlere, satırlara ve hecelere ayırır
const UNLU = /[aeıioöuüâîû]/i;
const BASLIK = [[/^(ön ?nakarat|pre)/, 'pre'], [/^(nakarat|chorus|koro)/, 'chorus'], [/^(köprü|bridge)/, 'bridge'], [/^(ara|solo|çalgı|break)/, 'solo'], [/^(kıta|dörtlük|verse|bölüm)/, 'verse']];
export const TURLER = ['verse', 'pre', 'chorus', 'bridge', 'solo'];
export function heceler(kelime) {
  const h = [...kelime], u = h.map((c, i) => (UNLU.test(c) ? i : -1)).filter((i) => i >= 0); if (u.length < 2) return [kelime];
  const o = []; let bas = 0;
  u.forEach((i, k) => { const s = u[k + 1]; const son = s === undefined ? h.length : s - i > 1 ? s - 1 : s; o.push(h.slice(bas, son).join('')); bas = son; }); return o;
}
// "gü-neş" gibi elle bölünen kelimeye karışmaz; '~' önceki heceyi uzatır
export function satirHece(satir) {
  const o = []; for (const w of satir.trim().split(/\s+/)) { if (!w) continue; if (w === '~') { if (o.length) o.push({ x: '~', s: '~', son: 0 }); continue; } const p = w.includes('-') ? w.split('-').filter(Boolean) : heceler(w); const q = p.filter((x) => UNLU.test(x)); if (!q.length) { if (o.length) o[o.length - 1].x += ' ' + w; continue; } q.forEach((x, i) => o.push({ x: x + (i < q.length - 1 ? '-' : ''), s: x.replace(/[^\p{L}]/gu, '').toLocaleLowerCase('tr'), son: i === q.length - 1 ? 1 : 0 })); } return o;
}
export function bolumler(metin) {
  const o = []; let b = null, bos = true, sira = 0;
  for (const ham of metin.replace(/\r/g, '').split('\n')) { const s = ham.trim(); if (!s) { bos = true; continue; } const m = /^\[(.+?)\]$/.exec(s);
    if (m) { const ad = m[1].toLocaleLowerCase('tr').trim(); b = { tur: (BASLIK.find(([r]) => r.test(ad)) || [0, 'verse'])[1], satir: [], acik: 1 }; o.push(b); bos = false; continue; }
    if (!b || (bos && b.satir.length)) { b = { tur: sira % 2 ? 'chorus' : 'verse', satir: [] }; sira++; o.push(b); } b.satir.push(s); bos = false; }
  // sözü yazılmayan nakarat öncekini tekrarlar
  o.forEach((q, i) => { if (!q.satir.length && q.tur !== 'solo') { const p = o.slice(0, i).reverse().find((x) => x.tur === q.tur && x.satir.length); if (p) { q.satir = p.satir.slice(); q.tekrar = 1; } } });
  return o.filter((q) => q.satir.length || q.tur === 'solo');
}
