# Hece

Sözünü yaz, tarzını ve solistini seç; şarkının melodisi, düzenlemesi ve vokali tarayıcında hazırlansın. [English](README.en.md)

**Uygulamayı aç: https://cayatur.github.io/Hece/**

Telefonda da çalışır; tarayıcı menüsünden "Ana ekrana ekle" dersen uygulama gibi açılır.

- **On altı tarz:** arena rock, synthpop, dans, Anadolu, balad, trap, punk, metal, disko, lo-fi, reggae, latin, akustik, arabesk, drum & bass, caz
- **Solistler:** Tizemi, Kovaru, ikisinin düeti, Encore solisti, kendi yaptığın karakter sesi ya da kendi kaydın
- **Melodi:** Her hecenin notasını sürükleyerek değiştirebilir, bir bölüme başka melodi isteyebilirsin
- **Söz zamanları:** LRC dosyası kendiliğinden hazırlanır, kendi kaydını yüklediğinde de
- **Kapak:** Hazır kapak ya da kendi resmin; FLAC dosyasının içine girer
- **Çıktılar:** FLAC, WAV, altyapı, LRC, kapak ve CaYaGame Encore için dört kanallı paket

Müzik ve sesler hazır kayıt ya da eğitilmiş model kullanmaz, hepsi kodla üretilir. Yazdıkların ve kayıtların cihazından çıkmaz.

## Çalıştırma

Kurulum yok. Klasörü herhangi bir yerel sunucuyla aç:

```
npx serve .
```

ya da `python -m http.server`. Mikrofonla kayıt `localhost` ya da `https` adresinde çalışır. `https` adresinde telefonun ana ekranına eklenebilir ve internetsiz açılır.

## Söz yazma

```
[Kıta]
Şehir uyurken ben uyanığım

[Nakarat]
Sesini aç duysun herkes
```

Başlıklar: `[Kıta]`, `[Ön nakarat]`, `[Nakarat]`, `[Köprü]`, `[Ara]`. Altı boş bırakılan `[Nakarat]` öncekini tekrarlar. Heceyi elle bölmek için kısa çizgi koy (`gü-neş`), sesi uzatmak için boşluktan sonra `~` yaz.

## Encore'da çalmak

"Encore paketi"ni indir, ZIP'i aç. Encore'da "Kendi şarkını ekle"ye gir ve klasördeki dosyaların hepsini birlikte seç. Şarkının adını yazıp "Notaları çıkar"a bas; kanallar hazır olduğu için ayrıştırma beklenmez.

## Karakter sesi

"Karakter sesi" bölümünden Tizemi'nin ya da Kovaru'nun sesinden yeni bir ses türetip perdesini, inceliğini, nefesini ayarlayabilirsin. Ses `.ses.json` dosyası olarak kaydedilir ve başka bir cihazda yüklenebilir.

## Geliştirme

`npm test` (FLAC sınaması için `ffmpeg` gerekir, yoksa atlanır). `node tools/dene.mjs klasör arena:tizemi` komut satırından şarkı üretir.

## Lisans

Kod [MIT](LICENSE). Tizemi ve Kovaru'nun çizimleri ve sesleri CC BY 4.0, © Çağan Turgut: ayrıntı [LICENSE-KARAKTER.md](LICENSE-KARAKTER.md). Geist yazı tipi [OFL](assets/OFL-Geist.txt). Yaptığın şarkı senindir.
