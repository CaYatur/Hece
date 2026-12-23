// Arka plan işçisi: kanal üretir ya da dosya hazırlar
import { kanal, ustalik, Buf } from './duzen.js'; import { flacYap } from './flac.js'; import { wavYap, zipYap } from './disari.js';
const buf = (k) => { const b = new Buf(0); b.L = k.L; b.R = k.R; b.n = k.L.length; return b; };
onmessage = ({ data: d }) => {
  try {
    if (d.is === 'kanal') { const b = kanal(d.p, d.ad, d.kendi); postMessage({ L: b.L, R: b.R }, [b.L.buffer, b.R.buffer]); return; }
    if (d.is === 'cikti') { const K = {}; for (const k in d.K) K[k] = buf(d.K[k]); const m = ustalik(K, d.mix), n = m.mix.n, topla = (l) => { const b = new Buf(n); l.forEach((k) => K[k] && b.add(K[k])); return b; }, yaz = (b, e) => flacYap(b, e); let o, tur = 'audio/flac';
      if (d.tur === 'wav') { o = [wavYap(m.mix)]; tur = 'audio/wav'; } else if (d.tur === 'flac') o = [yaz(m.mix, d.bilgi)]; else if (d.tur === 'altyapi') o = [yaz(topla(['lead', 'bass', 'drums', 'back']), { ...d.bilgi, etiket: { ...d.bilgi.etiket, LYRICS: '' } })];
      else { const L = [['vocals.flac', topla(['vocals'])], ['drums.flac', topla(['drums'])], ['bass.flac', topla(['bass'])], ['other.flac', topla(['lead', 'back'])]].map(([a, b]) => [`${d.ad}/${a}`, yaz(b)]); o = zipYap([...L, ...d.ek]); tur = 'application/zip'; }
      postMessage({ dosya: new Blob(o, { type: tur }) }); }
  } catch (e) { postMessage({ hata: String(e && e.stack || e) }); }
};
