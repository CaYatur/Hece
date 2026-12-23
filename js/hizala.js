// Söz zamanlama: kayıttaki söylenen parçaları bulur, satırları sırayla bu parçalara oturtur
import { satirHece } from './soz.js';
const ADIM = 0.02;
const orta = (a, k) => { const n = a.length, o = new Float32Array(n); let t = 0; for (let i = 0; i < n + k; i++) { if (i < n) t += a[i]; if (i > 2 * k) t -= a[i - 2 * k - 1]; if (i >= k) o[i - k] = t / (Math.min(n - 1, i) - Math.max(0, i - 2 * k) + 1); } return o; };
// Ses şiddeti, sesli zaman ve olası satır başları: şiddetin düşüp yeniden kalktığı yerler
export function coz(x, sr) {
  const h = Math.round(sr * ADIM), n = Math.floor(x.length / h), e0 = new Float32Array(n); let a1 = 0, a2 = 0; for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < h; j++) { const v = x[i * h + j]; a1 += 0.03 * (v - a1); a2 += 0.45 * (v - a1 - a2); t += a2 * a2; } e0[i] = 10 * Math.log10(t / h + 1e-10); }
  const e = orta(e0, 1), s = Float32Array.from(e).sort(), dip = s[Math.floor(n * 0.08)], tepe = s[Math.floor(n * 0.93)], es = Math.max(tepe - 28, dip + (tepe - dip) * 0.3), sesli = new Float32Array(n + 1), A = [];
  for (let i = 0; i < n; i++) sesli[i + 1] = sesli[i] + (e[i] > es ? ADIM : 0);
  for (let i = 2; i < n - 8; i++) { let ust = -99; for (let j = i; j < i + 8; j++) ust = Math.max(ust, e[j]); if (ust < es + 3 || e[i] > ust - 5) continue; let k = i; while (k + 1 < n && e[k + 1] < e[k]) k++; if (k > i) { i = k - 1; continue; } let on = -99; for (let j = Math.max(0, i - 30); j < i; j++) on = Math.max(on, e[j]); let bos = 0; for (let j = i; j >= 0 && e[j] < ust - 14 && j > i - 60; j--) bos++; let b = i; while (b < i + 8 && e[b] < ust - 9) b++; A.push({ i: b, t: b * ADIM, puan: Math.min(1, Math.max(0, Math.min(ust, on < es ? ust : on) - e[i]) / 26) * 0.5 + Math.min(1, bos / 18) }); i += 4; }
  return { e, es, sesli, A, n };
}
// satir: metinler. beklenen: şarkının kendi zamanları (aynı altyapıyla söylenmişse), yoksa null
export function hizala(x, sr, satir, beklenen = null) {
  const { sesli, A, n: N } = coz(x, sr), n = satir.length; if (!n || !A.length) return null;
  if (beklenen) return beklenen.map((b, i) => { let en = null, f = 1; for (const a of A) { const d = Math.abs(a.t - b.t) + (1 - a.puan) * 0.5; if (d < f && (!i || a.t > beklenen[i - 1].t + 0.5)) { f = d; en = a.t; } } return { metin: satir[i], t: en ?? b.t }; });
  const H = satir.map((s) => Math.max(1, satirHece(s).length)), T = H.reduce((a, b) => a + b, 0), m = A.length, son = sesli[N];
  // satır başlarını seçer: iki baş arasındaki sesli süre hece sayısıyla orantılı olmalı, başın önünde duraklama olmalı
  let iyi = null; for (const kat of [0.85, 1, 1.15]) { const birim = son / T * kat, D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(1e9)), G = Array.from({ length: n + 1 }, () => new Int32Array(m + 1)); for (let j = 0; j < m; j++) D[0][j] = sesli[A[j].i] * 0.8 / birim / 6 - A[j].puan * 0.4;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (D[i][j] > 1e8) continue; const bek = H[i] * birim, uc = i === n - 1; if (uc) { const c = D[i][j] + Math.abs(Math.log((son - sesli[A[j].i] + 0.2) / (bek + 0.2))) * 1.2; if (c < D[n][m]) { D[n][m] = c; G[n][m] = j; } continue; } for (let q = j + 1; q < m; q++) { const s = sesli[A[q].i] - sesli[A[j].i]; if (s < bek * 0.3) continue; if (s > bek * 3.2) break; const c = D[i][j] + Math.abs(Math.log((s + 0.2) / (bek + 0.2))) * 1.6 - A[q].puan * 1.1; if (c < D[i + 1][q]) { D[i + 1][q] = c; G[i + 1][q] = j; } } }
    if (D[n][m] < 1e8 && (!iyi || D[n][m] < iyi.c)) { const o = []; let j = m; for (let i = n; i > 0; i--) { j = G[i][j]; o.unshift(j); } iyi = { c: D[n][m], o }; } }
  if (iyi) return iyi.o.map((j, i) => ({ metin: satir[i], t: A[j].t })); let k = 0; const a = A[0].t, z = A[m - 1].t + 1; return satir.map((metin, i) => { const t = a + (z - a) * k / T; k += H[i]; return { metin, t }; });
}
export const lrcYaz = (L, ad = '', sanatci = '') => { const z = (t) => { const c = Math.max(0, Math.round(t * 100)); return `[${String(Math.floor(c / 6000)).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}]`; }; return `[ti:${ad}]\n[ar:${sanatci}]\n` + L.map((x) => z(x.t) + x.metin).join('\n') + '\n'; };
