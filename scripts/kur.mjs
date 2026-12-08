// node kur.mjs <proje-klasoru> <karakter-adi | karakter-klasoru> : Remotion projesi kurar (macOS, Windows, Linux)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [proje, ad] = process.argv.slice(2);
if (!proje || !ad) { console.error("Kullanım: node kur.mjs <proje> <karakter>"); process.exit(1); }
const karakter = fs.existsSync(path.join(ad, "rig.json")) ? ad : path.join(SKILL, "assets", "karakterler", ad);
if (!fs.existsSync(path.join(karakter, "rig.json"))) { console.error(`rig.json yok: ${karakter}`); process.exit(1); }

const P = path.resolve(proje);
for (const d of ["public/karakter", "public/ses", "out"]) fs.mkdirSync(path.join(P, d), { recursive: true });
fs.cpSync(path.join(SKILL, "assets", "proje"), P, { recursive: true });
for (const f of fs.readdirSync(karakter)) if (f.endsWith(".png")) fs.copyFileSync(path.join(karakter, f), path.join(P, "public", "karakter", f));
fs.copyFileSync(path.join(karakter, "rig.json"), path.join(P, "src", "rig.json"));

const moduller = path.join(P, "node_modules");
const ortak = path.join(os.homedir(), "MediaTools", "remotion", "node_modules");
if (!fs.existsSync(moduller)) {
  if (fs.existsSync(ortak)) fs.symlinkSync(ortak, moduller, "junction");
  else execSync("npm install --no-audit --no-fund", { cwd: P, stdio: "inherit" });
}
const metin = path.join(P, "metin.txt");
if (!fs.existsSync(metin)) fs.writeFileSync(metin, "[parmak] Buraya ilk cümleni yaz.\n");
console.log(`hazır: ${P}  (metin.txt yaz, sonra konus.py)`);
