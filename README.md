# Konuşan Karakter

Fotoğrafından veya çiziminden konuşan bir karakter oluşturmak için Türkçe bir Claude Code skill’i. Karakter pozları PNG olarak hazırlanır. Remotion, sesi ve pozları birleştirip ağız ve göz hareketlerini kodla canlandırır. Bir video üretim modeli gerekmez.

## Kurulum

**macOS**

```sh
mkdir -p ~/.claude/skills
git clone https://github.com/mcaninci/konusan-karakter.git ~/.claude/skills/konusan-karakter
```

**Windows (PowerShell)**

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
git clone https://github.com/mcaninci/konusan-karakter.git "$env:USERPROFILE\.claude\skills\konusan-karakter"
```

Git kullanmıyorsan GitHub’da **Code → Download ZIP** seç. ZIP’i açıp içindeki klasörü `SKILL.md` doğrudan `.claude/skills/konusan-karakter/` içinde olacak şekilde yerleştir.

Node.js 20+, Python 3 ve FFmpeg gerekir. Claude Code’da `/konusan-karakter` yazıp bir fotoğraf, kendi çizimin veya karakter tarifiyle başla.

## İlk video

1. Karakterini çizdir veya aynı kadrajdaki sekiz şeffaf PNG’yi ver. Codex, görsel üretmek için isteğe bağlıdır.
2. Skill, ağız ve göz koordinatlarını `rig.json` dosyasına kaydeder ve bir Remotion projesi oluşturur.
3. Metni ve ses kaydını ver. Kendi kaydını kullanacaksan `faster-whisper` gerekir. Geçici ses için macOS veya Windows’un konuşma sesi kullanılabilir. ElevenLabs bağlantısı isteğe bağlıdır ve kredi harcayabilir.
4. Önizlemeyi kontrol et. Dikey MP4 veya kurguya eklemek için şeffaf MOV alabilirsin.

Örnek istek:

> Bu çizimi konuşan bir karaktere çevir. “Kafa sabit, kollar değişiyor” cümlesini kendi ses kaydımla okut ve dikey önizlemeyi göster.

Dosya adları, poz etiketleri, rig ayarları ve render komutları [SKILL.md](SKILL.md) içinde. Bu depoda kişisel fotoğraf, karakter görseli veya ses kaydı bulunmaz.

İşine yararsa GitHub’da yıldız verebilirsin. Kurulumda takıldığın yeri veya bir önerini Issues üzerinden paylaşabilirsin.
