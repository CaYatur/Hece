// Tizemi & Kovaru ses motoru: kayıt ya da eğitilmiş model yok. Gırtlak darbesi, formantlar ve gürültüyle
// Türkçe metni konuşur, nota verilince söyler. Tarayıcıda ve Node'da çalışır.
export const SR = 44100;
const TAU = Math.PI * 2, mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

// Ünlü formantları (Hz, yetişkin kadın ölçüsü); boy: ses yolunun uzunluğu
export const V = {
  a: [895.8, 1489, 2755],
  e: [541.8, 2250, 2721],
  æ: [739.2, 1923, 2598],
  ı: [417.4, 1551, 2677],
  i: [357.1, 2689, 3259],
  o: [569.5, 1024, 2540],
  ö: [405, 1599, 2493],
  u: [371.9, 788.3, 2486],
  ü: [330.1, 1798, 2528],
};
// tür, süre (sn), gürültü merkezi, bant, gürültü, seslilik, formant hedefi
export const C = {
  p: ['stop', 0.09836, 893.4, 1506, 0.7094, 0, [302.5, 924.3, 2355]],
  t: ['stop', 0.09543, 4287, 2316, 0.7426, 0, [350.3, 1721, 2926]],
  k: ['stop', 0.1012, 1815, 1163, 0.7739, 0, [303.2, 2003, 2379]],
  b: ['stop', 0.07219, 830.5, 950.8, 0.2378, 0.3992, [278.6, 916.6, 2340]],
  d: ['stop', 0.0675, 4058, 2658, 0.3796, 0.4122, [294.3, 1727, 2985]],
  g: ['stop', 0.06794, 1596, 1088, 0.4406, 0.4037, [307.4, 1898, 2341]],
  ç: ['aff', 0.1015, 3242, 1469, 1.096, 0, [292.3, 2100, 2873]],
  c: ['aff', 0.08002, 3290, 1301, 0.564, 0.4162, [291.3, 2013, 2859]],
  s: ['fric', 0.1203, 6931, 2668, 0.754, 0, [365.2, 1684, 2947]],
  ş: ['fric', 0.1188, 3450, 1514, 0.9779, 0, [311.8, 1873, 2577]],
  f: ['fric', 0.09179, 6094, 9478, 0.3962, 0, [325.4, 1117, 2461]],
  z: ['fric', 0.09189, 6256, 3862, 0.4156, 0.3528, [308.3, 1694, 2990]],
  j: ['fric', 0.07711, 3438, 1234, 0.4939, 0.5517, [297.7, 1910, 2630]],
  v: ['fric', 0.05236, 4524, 5920, 0.07006, 0.7446, [297.3, 1087, 2346]],
  h: ['asp', 0.07933, 0, 0, 0.4337, 0, null],
  m: ['nas', 0.09147, 0, 0, 0, 0.4949, [259.4, 1019, 2207]],
  n: ['nas', 0.07068, 0, 0, 0, 0.4848, [268.8, 1768, 2822]],
  l: ['liq', 0.06897, 0, 0, 0, 0.6817, [373.6, 1454, 2899]],
  r: ['tap', 0.03228, 0, 0, 0.06064, 0.4182, [470.9, 1552, 2214]],
  y: ['liq', 0.06582, 0, 0, 0, 0.7244, [297.6, 2551, 3307]],
  ğ: ['liq', 0.05543, 0, 0, 0, 0.7921, null],
};
// zamanlama ve ses organı ayarları
export const G = {
  d0: 0.09082,
  dk: 0.03332,
  vur: 0.02092,
  uz: 0.06371,
  son: 0.0487,
  uns: 1.074,
  gec: 0.00931,
  pat: 0.9958,
  vot: 0.4641,
  votS: 0.006408,
  sur: 0.9552,
  asp: 0.9795,
  nas: 1.133,
  sesli: 0.7319,
  perdeGec: 0.05281,
  kapa: 0.7524,
  golge: 0.4855,
  kes: 0.4999,
  sik: 0.1989,
  unsuz: 0.7799,
  rdip: 0.3357,
  rson: 0.1724,
  kon: 2421,
  kar: 1272,
  kb: 658.3,
  kpat: 0.03031,
};
const ON = { w: 'v', q: 'k', x: 'ks', â: 'a', î: 'i', û: 'u' };

// ---- metinden heceye ----
const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ONL = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
export function sayi(n) { if (n === 0) return 'sıfır'; const uc = (x) => [x >= 200 ? BIR[Math.floor(x / 100)] : '', x >= 100 ? 'yüz' : '', ONL[Math.floor(x / 10) % 10], BIR[x % 10]].filter(Boolean).join(' '); const o = []; for (const [b, a] of [[1e9, 'milyar'], [1e6, 'milyon'], [1e3, 'bin']]) { const k = Math.floor(n / b); if (k) { o.push(b === 1e3 && k === 1 ? a : `${uc(k)} ${a}`); n %= b; } } if (n) o.push(uc(n)); return o.join(' '); }
export function hecele(soz) {
  const h = [...soz], u = h.map((c, i) => (V[c] ? i : -1)).filter((i) => i >= 0), o = []; if (!u.length) return []; let bas = 0;
  u.forEach((i, k) => { const s = u[k + 1]; const son = s === undefined ? h.length : s - i > 1 ? s - 1 : s; const on = h.slice(bas, i).filter((c) => C[c]), kap = h.slice(i + 1, son).filter((c) => C[c]); let v = h[i]; if (v === 'e' && /[rlnm]/.test(kap[0] || '')) v = 'æ'; if (kap[0] === 'ğ') { kap.shift(); o.push({ on, v, kap, uz: 1 }); } else o.push({ on, v, kap }); bas = son; }); return o;
}
const metin = (s) => s.toLocaleLowerCase('tr').replace(/\d+/g, (n) => sayi(+n)).replace(/[wqxâîû]/g, (c) => ON[c]);

// ---- iki ses ----
export const SES = {
  // parlak, çevik; hece sonunda küçük kırılma, sesin üstünde ince bir parıltı
  tizemi: { perde: 59.6, genis: 1.35, hiz: 1.053, boy: 1.059, oq: .56, egim: 0.5723, nefes: 0.0481, titrek: .010, bant: .92, f45: [3900, 4900], kirik: 2.6, isilti: .20, alt: 0, vib: .38, vibHz: 5.9, hava: 3.089, imza: [71, 76, 83], tohum: 11 },
  // alçak, sakin; hafif nefesli, altında kendi sesinin bir oktav pesi
  kovaru: { perde: 46.4, genis: .72, hiz: 0.9634, boy: 0.8772, oq: .66, egim: 0.3081, nefes: 0.1071, titrek: .014, bant: 1.08, f45: [3150, 3950], kirik: 0, isilti: 0, alt: .30, vib: .24, vibHz: 4.7, hava: 0.8149, imza: [50, 57, 55], tohum: 29 },
};
const HAL = { normal: [0, 1, 1, 1], neseli: [1.6, 1.35, 1.06, 1.05], sakin: [-1, .7, .88, .85], coskulu: [3, 1.6, 1.08, 1.2], uzgun: [-1.6, .55, .82, .75], fisilti: [0, .6, .9, .55] };

// Metni {t, d, m, h} hecelerine çevirir; m perde (yarım ses)
export function plan(yazi, ad = 'tizemi', hal = 'normal') {
  const S = typeof ad === 'string' ? SES[ad] : ad, [hp, hg, hh] = HAL[hal] || HAL.normal, N = [], hiz = S.hiz * hh; let t = .12;
  for (const [, cumle, son] of metin(yazi).matchAll(/([^.!?…;:,\n]+)([.!?…;:,\n]*)/g)) {
    const soz = cumle.match(/[a-zçğıöşü]+/g); if (!soz) continue; const s = son[0] || '.', soru = s === '?', virgul = /[,;:]/.test(s), unlem = s === '!', H = [];
    const mi = soz.findIndex((w) => /^m[ıiuü]/.test(w) && w.length <= 6), nerede = soz.findIndex((w) => /^(ne|kim|nasıl|hangi|kaç|neden|nere)/.test(w));
    soz.forEach((w, wi) => { const p = hecele(w); p.forEach((h, i) => H.push({ h, wi, vur: i === p.length - 1 && w.length > 2 ? 1 : 0, bas: i === 0, wson: i === p.length - 1 })); }); const n = H.length;
    H.forEach((q, i) => { const u = n > 1 ? i / (n - 1) : 1, k = q.h.on.length + q.h.kap.length, sonh = i === n - 1, yk = i >= n - 2;
      let m = 2.2 * (1 - u) - 1.2 * u + (q.vur ? 1.7 : -.3); if (nerede >= 0 && q.wi === nerede && soru) m += 3.2; else if (mi > 0 && q.wi === mi - 1 && q.vur) m += 4.2; else if (soru && mi < 0 && nerede < 0 && sonh) m += 6;
      if (sonh && !soru) m += virgul ? 2.4 : unlem ? -1.2 : -3.4; if (unlem) m += 1.6 * (1 - u); if (soru && mi > 0 && q.wi >= mi) m -= 1.5;
      let d = (G.d0 + G.dk * k + (q.vur ? G.vur : 0) + (q.h.uz ? G.uz : 0) + (sonh ? G.son : yk ? .02 : 0)) / hiz; N.push({ t, d, m: S.perde + hp + m * S.genis * hg, h: q.h, g: (q.vur ? 1 : .88) * (sonh && !unlem && !soru ? .82 : 1), kir: sonh && !virgul ? 1 : 0 }); t += d; });
    t += (virgul ? .17 : .34) / hiz;
  }
  return { nota: N, sure: t + .15, hal };
}
// Şarkı: [[hece, midi, vuruş], ...]; '~' önceki ünlüyü uzatır, '' es
export function ezgi(dizi, bpm = 100) { let t = .15; const N = []; for (const [s, m, b] of dizi) { const d = b * 60 / bpm; if (s === '~') N.push({ t, d, m, h: null, g: 1, sarki: 1 }); else if (s) N.push({ t, d: d * .97, m, h: hecele(s)[0], g: 1, sarki: 1 }); t += d; } return { nota: N, sure: t + .5, hal: 'normal' }; }

// ---- sentez ----
export function uret({ nota: N, sure, hal }, ad = 'tizemi') {
  const S = typeof ad === 'string' ? SES[ad] : ad, [, , , guc] = HAL[hal] || HAL.normal, fis = hal === 'fisilti', CR = 500, nC = Math.ceil(sure * CR) + 8, r = rng(S.tohum), mk = (v) => new Float32Array(nC).fill(v), F = [mk(500), mk(1500), mk(2600)], AV = mk(0), AH = mk(0), AF = mk(0), FF = mk(4000), FB = mk(2000), P = mk(S.perde), NZ = mk(0);
  const set = (a, t0, t1, v) => { for (let i = Math.max(0, Math.round(t0 * CR)); i < Math.min(nC, Math.round(t1 * CR)); i++) a[i] = v; }, sF = (t0, t1, f) => { for (let k = 0; k < 3; k++) set(F[k], t0, t1, f[k] * S.boy); }; let son = 'a';
  const sr = (c, n) => C[c][1] * (n.sarki ? Math.min(1, .5 + n.d) : G.uns) / (n.sarki ? 1 : S.hiz);
  N.forEach((n, q) => { const nx = N[q + 1], bit = n.t + n.d, bag = nx && nx.t - bit < .05, on = n.h ? n.h.on : [], kap = n.h ? n.h.kap : [], v = n.h ? n.h.v : son; son = v; const g = n.g * guc;
    const kt = kap.reduce((a, c) => a + sr(c, n), 0), sn = bag && nx.h ? nx.h.on.reduce((a, c) => a + sr(c, nx), 0) : 0, ve = Math.max(n.t + .05, (bag ? nx.t : bit) - kt - sn);
    set(AV, n.t, ve, g); set(AH, n.t, ve, S.nefes * g); sF(n.t, ve, V[v]);
    const uns = (c, t0, d, vf, bas) => { const [ty, , ff, fb, a, vc, tg] = C[c]; let f = tg || V[vf]; if (c === 'k' || c === 'g' || c === 'l') { const on = /[eiöüæ]/.test(vf); f = c === 'l' ? (on ? [360, 1750, 2900] : [420, 1050, 2800]) : [300, on ? 2350 : 1150, on ? 2900 : 2350]; if (c !== 'l') { set(FF, t0, t0 + d, on ? G.kon : G.kar); set(FB, t0, t0 + d, G.kb); } } if (c !== 'k' && c !== 'g') { set(FF, t0, t0 + d, ff || 4000); set(FB, t0, t0 + d, fb || 2000); } sF(t0, t0 + d, f);
      if (ty === 'stop') { const kp = d * G.kapa; set(AV, t0, t0 + d, 0); set(AH, t0, t0 + d, 0); if (vc) set(AV, t0, t0 + kp, vc * .4 * g); set(AF, t0 + kp, t0 + kp + (vc ? .010 : c === 'k' ? G.kpat : .016), a * g * G.pat); if (!vc) { set(AH, t0 + kp + G.votS, t0 + d + (bas ? .012 : 0), G.vot * g); } }
      else if (ty === 'aff') { set(AV, t0, t0 + d, vc * .5 * g); set(AH, t0, t0 + d, 0); set(AF, t0 + d * .36, t0 + d * .97, a * g * G.sur); }
      else if (ty === 'fric') { set(AV, t0, t0 + d, vc * g * G.sesli); set(AH, t0, t0 + d, 0); set(AF, t0 + d * .05, t0 + d * .97, a * g * G.sur); }
      else if (ty === 'asp') { set(AV, t0, t0 + d, .08); set(AH, t0, t0 + d, a * g * G.asp); sF(t0, t0 + d, V[vf]); }
      else { set(AV, t0, t0 + d, vc * g * (ty === 'nas' ? G.nas : G.unsuz)); set(AH, t0, t0 + d, .01); if (ty === 'nas') set(NZ, t0, t0 + d, 1); if (c === 'r') { if (bas && n.t - t0 < d * 1.5) set(AV, t0 + d * .25, t0 + d * .8, vc * g * G.rdip); if (!bas) { set(FF, t0, t0 + d, 3000); set(AF, t0, t0 + d, G.rson * g); } } } };
    let t = n.t; for (let i = on.length - 1; i >= 0; i--) { const d = sr(on[i], n); t -= d; uns(on[i], t, d, v, 1); } t = ve; for (const c of kap) { const d = sr(c, n); uns(c, t, d, v, 0); t += d; }
    // perde
    const pv = N[q - 1], slur = pv && n.t - (pv.t + pv.d) < .1, from = slur ? pv.m : n.m - (n.sarki ? 1 : .6), t0 = n.t - .05, pt = n.sarki ? .035 : G.perdeGec; for (let i = Math.max(0, Math.round(t0 * CR)); i < Math.min(nC, Math.round((nx ? nx.t : bit + .3) * CR)); i++) { const u = i / CR - t0; let m = from + (n.m - from) * (1 - Math.exp(-u / pt)); if (n.sarki && n.d > .4) m += S.vib * Math.min(1, Math.max(0, (u - .25) / .25)) * Math.sin(TAU * S.vibHz * u); if (S.kirik && (n.kir || (n.sarki && !bag))) { const e = i / CR - (ve - .055); if (e > 0) m += S.kirik * Math.min(1, e / .035); } P[i] = m; } });
  const sm = (a, tc) => { const k = Math.exp(-1 / (tc * CR)); for (let p = 0; p < 2; p++) { let z = a[0]; for (let i = 0; i < nC; i++) a[i] = z = k * z + (1 - k) * a[i]; z = a[nC - 1]; for (let i = nC - 1; i >= 0; i--) a[i] = z = k * z + (1 - k) * a[i]; } }; F.forEach((f) => sm(f, G.gec)); sm(AV, .004); sm(AH, .004); sm(AF, .002); sm(P, .006); sm(NZ, .004);
  let dr = 0; for (let i = 0; i < nC; i++) { dr += (r() - .5) * .03 - dr * .02; P[i] += dr; }
  const OS = 2, fs = SR * OS, n = Math.ceil(sure * SR), out = new Float32Array(n), bw = [70, 95, 150, 240, 330, 520, 700, 900].map((b) => b * S.bant), y1 = new Float64Array(8), y2 = new Float64Array(8), A = new Float64Array(8), B = new Float64Array(8), D = new Float64Array(8); let ph = 0, ph2 = 0, tl = 0, shim = 1, jit = 1, f1 = 0, f2 = 0, g1 = 0, g2 = 0, h1 = 0, h2 = 0, HK = 0, FA = 0, Fb = 0, Fd = 0, pi = 0, hp = 0, hx = 0;
  for (let i = 0; i < n; i++) { const c = i / SR * CR, ci = Math.min(nC - 2, Math.floor(c)), fr = c - ci, L = (a) => a[ci] + (a[ci + 1] - a[ci]) * fr; let av = L(AV), ah = L(AH), af = L(AF); const nz = r() * 2 - 1; if (fis) { ah = Math.max(ah, av * .5); av = 0; } const f0 = mtof(L(P));
    if ((i & 31) === 0) { const nn = L(NZ), ff = [Math.max(L(F[0]), f0 * 1.03), L(F[1]), L(F[2]), S.f45[0], S.f45[1], S.f45[1] * 1.25, S.f45[1] * 1.52, S.f45[1] * 1.82]; for (let k = 0; k < 8; k++) { const R = Math.exp(-Math.PI * bw[k] * (1 + nn * (k ? 1.6 : .4)) / fs); D[k] = -R * R; B[k] = 2 * R * Math.cos(TAU * ff[k] / fs); A[k] = 1 - B[k] - D[k]; } const R = Math.exp(-Math.PI * L(FB) / SR); Fd = -R * R; Fb = 2 * R * Math.cos(TAU * Math.min(L(FF), 16000) / SR); FA = (1 - R) * 1.6; HK = Math.exp(-TAU * Math.min(L(FF), 9000) * G.kes / SR); }
    let s = 0, pr = 0; for (let q = 0; q < OS; q++) { const st = f0 * jit / fs; ph += st; ph2 += st / 2; if (ph2 >= 1) ph2 -= 1; if (ph >= 1) { ph -= 1; shim = 1 + (r() - .5) * .09; jit = 1 + (r() - .5) * S.titrek; }
      const dal = (p) => (p < S.oq ? 2 * p / S.oq - 3 * p * p / (S.oq * S.oq) : 0); let g = dal(ph); if (S.alt) g += S.alt * dal(ph2); tl += S.egim * (g - tl); let v = tl * av * shim + nz * ah * (ph < S.oq ? 1 : .45) * .55; for (let k = 0; k < 8; k++) { const y = A[k] * v + B[k] * y1[k] + D[k] * y2[k]; y2[k] = y1[k]; y1[k] = y; v = y; } s += v; }
    // parıltı: ses perdesinin üstünde iki ince ton, sadece ünlülerde
    if (S.isilti) { pi += f0 / SR; if (pi >= 1) pi -= 1; pr = S.isilti * av * (Math.sin(TAU * pi * 4) * .5 + Math.sin(TAU * pi * 6 + .6) * .35) * .10; }
    // gürültü: tepe merkezde, altı iki kademe kesik (ş ve s pese sızmaz)
    const fz = FA * nz * af + Fb * f1 + Fd * f2; f2 = f1; f1 = fz; g1 = HK * g1 + (1 - HK) * fz; const f3 = fz - g1; g2 = HK * g2 + (1 - HK) * f3; const f4 = f3 - g2; h1 = HK * h1 + (1 - HK) * f4; const fy = (f4 - h1) * 1.9; const x = s / OS * 1.1 + fy * G.golge + pr, y = x - hx + .988 * hp; hx = x; hp = y; out[i] = y; }
  // hava: tiz dengesi, hafif sıkıştırma, seviye
  let lp = 0, env = 0; const kl = 1 - Math.exp(-TAU * 3200 / SR), hv = 10 ** (S.hava / 20) - 1; let pk = 0; for (let i = 0; i < n; i++) { lp += kl * (out[i] - lp); let x = out[i] + hv * (out[i] - lp); const a = Math.abs(x); env += (a > env ? .02 : .0006) * (a - env); x /= Math.max(.12, env) ** G.sik; out[i] = x; pk = Math.max(pk, Math.abs(x)); } for (let i = 0; i < n; i++) out[i] *= .86 / (pk || 1); return out;
}
export const konus = (yazi, ad, hal) => uret(plan(yazi, ad, hal), ad);
export const soyle = (dizi, ad, bpm) => uret(ezgi(dizi, bpm), ad);
const AD = { tizemi: ['ti', 'ze', 'mi'], kovaru: ['ko', 'va', 'ru'] };
export const imza = (ad) => { const m = SES[ad].imza; return soyle([[AD[ad][0], m[0], .5], [AD[ad][1], m[1], .5], [AD[ad][2], m[2], 1.6]], ad, 132); };
export function wav(x) { const b = new DataView(new ArrayBuffer(44 + x.length * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, SR, true); b.setUint32(28, SR * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, x.length * 2, true); for (let i = 0; i < x.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return new Uint8Array(b.buffer); }
