// node kontrol.mjs <karakter-klasoru> <cikti.jpg> : pozlar yan yana + 100 px ızgaralı taban (rig ölçmek için)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [K, cikti] = process.argv.slice(2);
const ADLAR = ["notr-kapali", "poz-aciklama", "poz-parmak", "poz-gogus", "poz-onay", "poz-dusun", "poz-telefon", "goz-kapali"];
const eksik = ADLAR.filter((a) => !fs.existsSync(path.join(K ?? "", `${a}.png`)));
if (!K || !cikti || eksik.length) { console.error(`Eksik: ${eksik.map((a) => a + ".png").join(", ")}`); process.exit(1); }
const ff = (args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
const zemin = ["-f", "lavfi", "-i", "color=0xEEEDE7:s=1024x1024"];
const girdiler = ADLAR.flatMap((a) => ["-i", path.join(K, `${a}.png`)]);
const filtre = ADLAR.map((_, i) => `color=0xEEEDE7:s=1024x1024:d=1[b${i}];[${i}:v]scale=1024:1024[s${i}];[b${i}][s${i}]overlay,scale=384:384[v${i}];`).join("")
  + ADLAR.map((_, i) => `[v${i}]`).join("") + "xstack=inputs=8:layout=0_0|384_0|768_0|1152_0|0_384|384_384|768_384|1152_384";
ff([...girdiler, "-filter_complex", filtre, "-frames:v", "1", cikti]);
const izgara = cikti.replace(/(\.\w+)?$/, "-izgara.jpg");
ff([...zemin, "-i", path.join(K, "notr-kapali.png"), "-filter_complex", "[1:v]scale=1024:1024[k];[0:v][k]overlay,drawgrid=w=100:h=100:t=1:c=red@0.6", "-frames:v", "1", izgara]);
console.log(`${cikti} ve ${izgara}`);
