---
name: konusan-karakter
description: Fotoğraf veya karikatürden konuşan çizgi karakter oluşturur ve videolarda metne göre oynatır (poz, ağız, göz kırpma), ElevenLabs veya verilen ses dosyasıyla seslendirir. macOS ve Windows. Kullanıcı "karakterim", "avatarım", "konuşan karakter", "beni çizgi karakter yap", "karakteri bu metinle konuştur", "videoya karakterimi koy" dediğinde veya anlatıcı/avatarlı bir Reels, Shorts, TikTok istediğinde bu skill'i kullan; "skill" kelimesi geçmese de.
---

# Konuşan karakter

Karakter = 8 şeffaf PNG + `rig.json` (ağız ve göz yeri) + küçük bir Remotion projesi.
Görseller Codex ile üretilir ya da kullanıcı verir; video kodla yapılır. Yapay zeka video modeli yok.

## 0. Önce karakteri belirle (her istekte ilk iş)
"Karakterimi konuştur", "videoya karakter ekle" gibi her istekte `ls assets/karakterler/` çalıştır.
- **Kullanıcının karakteri kayıtlıysa:** onu kullan. Birden fazlaysa hangisi olduğunu sor.
- **Kayıtlı karakter yoksa:** dur, video veya metin işine başlamadan referans iste:
  "Karakterin henüz yok. Bir fotoğrafını veya karikatürünü gönder; fotoğraf yoksa saç, gözlük, sakal ve kıyafetini tarif et."
  Gelen referansla A adımlarını uygula, sonucu göster, onay alınca B'ye geç.
- Başka birine ait kayıtlı karakteri kullanıcının yerine koyma.
- Yeni karakteri `assets/karakterler/<ad>/` içine kaydet; sonraki videolarda yeniden üretme.

Karakter görselleri kişisel veridir: açık depoya veya paylaşılan pakete koyma.

Gerekenler: Node.js 20+, ffmpeg, Python 3. macOS ve Windows'ta çalışır (betikler Node ve Python).
Windows'ta `python3 -I` yerine `python -I` yaz. Ortak `~/MediaTools` varsa kullanılır; yoksa proje kendi paketlerini kurar.

## A. Yeni karakter oluştur
1. Referans al (fotoğraf/karikatür). Yoksa yalnız tarif yeter: referans yerine `-`. Çıktı klasörü `assets/karakterler/<ad>`.
   Gerçek bir kişi ise yalnız kullanıcının kendisi veya izinli kişi.
2. Görselleri hazırla. İki yoldan biri yeter:
   - **A1, Codex varsa:** `node scripts/uret.mjs <klasor> <referans|-> "saç, gözlük, sakal, kıyafet renkleri"` (birkaç dakika; arka planda).
     Tek görseli yenilemek için sona adını ekle: `... "tarif" poz-onay`. Codex sınırı dolarsa betik hatayı yazar.
   - **A2, görselleri kullanıcı veriyorsa** (herhangi bir görsel aracı veya çizer): klasöre 1024x1024 şeffaf PNG olarak şu adlarla koy:
     `notr-kapali` (ağız kapalı ve nötr, işaret parmağı yukarı), `poz-parmak`, `poz-aciklama`, `poz-gogus`, `poz-onay`, `poz-dusun`, `poz-telefon`, `goz-kapali`.
     Baş her görselde aynı yerde ve aynı boyda olmalı. Kullanıcı hazır istem isterse `scripts/uret.mjs` içindeki İngilizce metinleri ver.
     Eksik poz varsa en yakın pozun kopyasını koy ve bunu söyle.
   Claude görsel çizemez: Codex de görsel de yoksa kullanıcıdan görselleri iste, uydurma.
3. `node scripts/kontrol.mjs <klasor> <sheet.jpg>` çalıştır ve iki resmi de kendin incele.
   Kafa boyu/yeri kayan, eli yüzü kapatan, fazla parmaklı pozu yeniden üret.
   Yalnız uzaklaşmış poz için `rig.json` içindeki `fix` ile CSS transform ver.
4. Izgaralı resimden ölç ve `<klasor>/rig.json` yaz (1024x1024 koordinat):
   `{"mouth":{"cx":,"lipY":,"bottom":,"width":,"cover":[rx,ry,cx,cy]},"eyes":[rx,ry,cx,cy],"fix":{},"bodyFrom":{}}`
   cx = ağız ortası, lipY = iki dudağın birleştiği çizgi, bottom = çenenin biraz altı (el varsa elin üstü),
   width = ağız genişliği, cover = ağzı örten elips, eyes = iki gözü örten elips.
   Örnek: `{"mouth":{"cx":519,"lipY":459,"bottom":556,"width":150,"cover":[140,80,515,468]},"eyes":[165,40,530,312],"fix":{},"bodyFrom":{}}`
5. Ayar kontrolü: proje kur (B1), sonra `npx remotion still src/index.tsx agiz out/agiz.png`.
   Ağız dudağın üstünde değilse veya dikiş izi varsa rig değerlerini düzelt, tekrar bak.

## B. Metne göre konuştur
1. `node scripts/kur.mjs <proje> <karakter-adi | karakter-klasoru>`
2. `metin.txt` yaz: her satır kısa bir cümle, başında poz etiketi. Pozu cümlenin anlamına göre sen seç:

| Etiket | Ne zaman |
|---|---|
| `[parmak]` | giriş, sayı, "birincisi", dikkat çekme |
| `[aciklama]` | anlatma, liste, nasıl çalışır |
| `[dusun]` | soru, itiraz, "diyebilirsin" |
| `[onay]` | çözüm, "gerek yok", "oldu" |
| `[gogus]` | "ben", kişisel söz, samimiyet |
| `[telefon]` | yorum, takip, gönder, kaydet çağrısı |

   Aynı pozu art arda iki cümleden fazla kullanma.
3. Ses (proje klasöründe). Sıra şu; ilk uyan yolu kullan:
   - **Kullanıcı ses dosyası verdiyse** onu kullan, yeniden üretme:
     `<faster-whisper kurulu python> -I <skill>/scripts/konus.py kayit.mp3`
     (`~/MediaTools/whisper/venv` veya `~/whisper-venv`; Windows: `whisper-venv\Scripts\python.exe`). Kayıt `metin.txt` ile aynı sırada olmalı.
   - **ElevenLabs MCP bağlıysa** (araç adında `creative_generate_speech` geçer):
     1. `creative_list_voices` ile ses seç; kullanıcının kendi sesi varsa hangisi olduğunu sor.
     2. Metni etiketsiz, her cümle ayrı satır olarak hazırla. `estimate_only: true`, `generations_count: 1` ile maliyeti al.
     3. Metni ve krediyi göster, **onay al**. Ücretlidir.
     4. Aynı çağrıyı `estimate_only` olmadan bir kez yap. Durumu `creative_get_flow_run_status` ile oku; tekrar üretme.
     5. Çıkan MP3'ü projeye indir ve yukarıdaki dosya yoluyla `konus.py`'ye ver.
   - **İkisi de yoksa:** `python3 -I <skill>/scripts/konus.py` işletim sisteminin sesiyle geçici seslendirir (macOS `say`; Windows'ta Türkçe konuşma sesi kurulu olmalı). Bunun geçici olduğunu söyle.
4. Önizle: `npx remotion render src/index.tsx video out/onizleme.mp4 --crf=25`.
   Her cümleden bir kare bak (yazı taşıyor mu, poz doğru mu). Sesi dinleyemiyorsan söyle.
   Kendi videonun üstüne bindirmek için saydam katman:
   `npx remotion render src/index.tsx katman out/katman.mov --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le`
5. Kullanıcı onayından önce final render veya yayın yapma.

## Öğrenilenler (kullanıcı geri bildirimi)
- Ayrı çizilmiş ağız reddedildi; karakterin kendi dudağı esner. Taban ağız nötr ve kapalı olmalı.
- Sahte gülme sesi/pozu itici bulundu; ekleme.
- Karakter sağ altta ve ekranın yaklaşık üçte biri; ortada dev durmasın.
- Reels'te sonucu ilk karede göster, karakter hemen sonra girsin.
- Hazır `Video` kompozisyonu sade bir şablondur. Yayın videosunda her cümleye ayrı sahne yaz.
