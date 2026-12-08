// Referanstan karakter seti üretir (Codex'in yerleşik görsel aracı).
// node uret.mjs <cikti-klasoru> <referans-resim | -> "kısa tarif" [yalniz-isimler...]
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";

const [cikti, referans, tarif, ...yalniz] = process.argv.slice(2);
if (!cikti || !referans || !tarif) { console.error('Kullanım: node uret.mjs <klasor> <referans|-> "tarif" [isim...]'); process.exit(1); }
const win = process.platform === "win32";
const q = (a) => (win ? `"${a}"` : a); // Windows'ta codex.cmd kabukla çalışır; yollar tırnaklanır
if (spawnSync("codex", ["--version"], { shell: win }).status !== 0) { console.error("codex yok: görselleri kendin üretip klasöre koyabilirsin (SKILL.md, A2)."); process.exit(1); }

const OUT = path.resolve(cikti);
fs.mkdirSync(path.join(OUT, "log"), { recursive: true });
let ref = null;
if (referans !== "-") { ref = path.join(OUT, "referans" + path.extname(referans)); fs.copyFileSync(referans, ref); }

const calistir = (ad, girdi, istek) => new Promise((bitti) => {
  const args = ["exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", q(OUT), ...(girdi ? ["-i", q(girdi)] : []), "-"];
  const gunluk = path.join(OUT, "log", `${ad}.log`);
  const p = spawn("codex", args, { shell: win });
  let kayit = "";
  p.stdout.on("data", (d) => (kayit += d));
  p.stderr.on("data", (d) => (kayit += d));
  p.stdin.end(`Use your built-in image generation tool. ${istek} Fully transparent background (real alpha). Square 1024x1024. Deliver one coherent clean illustration; do not paste, mask or composite regions with scripts. Save as ${ad}.png in the current directory. Do nothing else.`);
  p.on("close", () => {
    fs.writeFileSync(gunluk, kayit);
    const png = path.join(OUT, `${ad}.png`);
    if (!fs.existsSync(png)) { console.log(`HATA ${ad}: ${kayit.split("\n").find((l) => l.includes("ERROR")) ?? "bkz. " + gunluk}`); return bitti(false); }
    const gecici = path.join(OUT, "log", `${ad}-1024.png`);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", png, "-vf", "scale=1024:1024", "-pix_fmt", "rgba", gecici]);
    fs.renameSync(gecici, png);
    console.log(`tamam ${ad}`);
    bitti(true);
  });
});
const iste = (ad) => !yalniz.length || yalniz.includes(ad);

if (iste("notr-kapali")) {
  const ok = await calistir("notr-kapali", ref, `Create ONE flat 2D vector cartoon avatar (clean bold outlines, flat cel shading, talking-head presenter) based on the attached picture if any. Description: ${tarif}. Bust shot from mid-torso up, facing the viewer, head upright in the upper middle, mouth CLOSED and NEUTRAL (relaxed, not smiling widely), one hand raised pointing up. No text, no logos, nothing else.`);
  if (!ok) process.exit(1);
}
const taban = path.join(OUT, "notr-kapali.png");
const TUT = "EDIT the attached image. Keep the head, face, hair, clothing colours, line style, head size and head position EXACTLY identical at the same pixel coordinates. No text, no logos. ";
const POZLAR = {
  "poz-aciklama": "Change ONLY the arms and hands: both hands at chest height, palms open upward, explaining.",
  "poz-parmak": "Change ONLY the arms and hands: one hand with index finger pointing straight up beside the head, not covering the face.",
  "poz-gogus": "Change ONLY the arms and hands: one open hand flat on the chest.",
  "poz-onay": "Change ONLY the arms and hands: a big thumbs up at chest height.",
  "poz-dusun": "Change ONLY the arms and hands: hand touching the chin from below, without covering the mouth.",
  "poz-telefon": "Change ONLY the arms and hands: one hand holds a smartphone with a blank light screen at chest height, the other points at it.",
  "goz-kapali": "Change ONLY the eyes: closed in a natural blink. Mouth, hands and body unchanged.",
};
const sonuc = await Promise.all(Object.entries(POZLAR).filter(([ad]) => iste(ad)).map(([ad, istek]) => calistir(ad, taban, TUT + istek)));
process.exit(sonuc.every(Boolean) ? 0 : 1);
