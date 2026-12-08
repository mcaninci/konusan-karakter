import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame } from "remotion";
import data from "./data.json";
import rig from "./rig.json";

type Mouth = "K" | "A" | "E" | "O" | "I" | "F";
const M = rig.mouth;
const el = (e: number[]) => `ellipse(${e[0]}px ${e[1]}px at ${e[2]}px ${e[3]}px)`;

const Layer: React.FC<{ name: string; clip?: string }> = ({ name, clip }) => (
  <Img src={staticFile(`karakter/${name}.png`)} style={{ position: "absolute", inset: 0, width: 1024, height: 1024, clipPath: clip, transform: (rig.fix as Record<string, string>)[name], transformOrigin: "0 0" }} />
);

// Ağız şekilleri (width=150 için px); genişlik rig.mouth.width ile ölçeklenir.
const BASE: Record<Mouth, [number, number]> = { K: [150, 0], A: [164, 34], E: [176, 22], O: [112, 32], I: [160, 17], F: [150, 10] };
const shape = (m: Mouth) => ({ w: (BASE[m][0] * M.width) / 150, h: (BASE[m][1] * M.width) / 150 });

// Ağız çizilmez: karakterin kendi alt dudağı ve çenesi aşağı esner.
const Jaw: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  const [handle] = React.useState(() => delayRender("agiz"));
  React.useEffect(() => {
    const i = new Image();
    i.onload = () => { setImg(i); continueRender(handle); };
    i.src = staticFile("karakter/notr-kapali.png");
  }, [handle]);
  React.useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g || !img) return;
    g.clearRect(0, 0, 1024, 1024);
    if (h < 1) return;
    const cx = M.cx, l = Math.round(cx - w / 2), r = Math.round(cx + w / 2);
    const k = img.naturalWidth / 1024;
    const off = (x: number) => h * Math.pow(Math.max(0, Math.sin((Math.PI * (x - l)) / (r - l))), 0.7);
    const top = (x: number) => M.lipY - off(x) * 0.12; // upper lip lifts a little
    // 1) squash everything below the lip line downwards, column by column (no seams)
    for (let x = l; x < r; x++) {
      const o = off(x + 0.5);
      g.drawImage(img, x * k, M.lipY * k, k, (M.bottom - M.lipY) * k, x, M.lipY + o, 1.02, M.bottom - M.lipY - o);
    }
    // 2) the inside of the mouth
    const inside = new Path2D();
    inside.moveTo(l, M.lipY);
    for (let x = l; x <= r; x += 2) inside.lineTo(x, top(x));
    for (let x = r; x >= l; x -= 2) inside.lineTo(x, M.lipY + off(x) + 1);
    inside.closePath();
    const shade = g.createLinearGradient(0, M.lipY - 4, 0, M.lipY + h);
    shade.addColorStop(0, "#2B0B08");
    shade.addColorStop(1, "#6E241D");
    g.fillStyle = shade;
    g.fill(inside);
    g.save();
    g.clip(inside);
    // upper teeth: one even row that follows the lip across the whole mouth (not two front teeth)
    const teeth = Math.min(w > 130 ? 11 : 8, h * 0.42);
    if (teeth > 3) {
      g.beginPath();
      g.moveTo(l, M.lipY - 8);
      for (let x = l; x <= r; x += 2) g.lineTo(x, top(x) - 1);
      for (let x = r; x >= l; x -= 2) g.lineTo(x, top(x) + teeth * Math.pow(Math.max(0, Math.sin((Math.PI * (x - l)) / (r - l))), 0.25));
      g.closePath();
      g.fillStyle = "#EDE2D3";
      g.fill();
      g.strokeStyle = "rgba(120,80,60,0.28)";
      g.lineWidth = 1.5;
      for (let i = -3; i <= 3; i++) { const x = cx + i * 15; g.beginPath(); g.moveTo(x, top(x)); g.lineTo(x, top(x) + teeth - 2); g.stroke(); }
    }
    if (h > 14) { g.fillStyle = "#B0493F"; g.beginPath(); g.ellipse(cx, M.lipY + h + 4, w * 0.27, h * 0.5, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.strokeStyle = "#4A1A12";
    g.lineWidth = 3.5;
    g.lineJoin = "round";
    g.stroke(inside);
  }, [img, w, h]);
  return <canvas ref={ref} width={1024} height={1024} style={{ position: "absolute", inset: 0 }} />;
};

// Continues the torso downwards by stretching the last pixel rows of the pose.
export const Body: React.FC<{ pose: string; size?: number }> = ({ pose, size = 900 }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const handle = delayRender("govde");
    const img = new Image();
    img.onload = () => {
      const g = ref.current?.getContext("2d");
      if (g) {
        g.clearRect(0, 0, 1024, 400);
        // the thumbs-up elbow ends in a thin outline at the bottom; do not stretch it
        const from = (rig.bodyFrom as Record<string, number>)[pose] ?? 0;
        const k = img.naturalWidth / 1024;
        g.drawImage(img, from * k, img.naturalHeight - 6, img.naturalWidth - from * k, 3, from, 0, 1024 - from, 400);
      }
      continueRender(handle);
    };
    img.src = staticFile(`karakter/${pose}.png`);
    return () => continueRender(handle);
  }, [pose]);
  return <canvas ref={ref} width={1024} height={400} style={{ position: "absolute", left: 0, top: size - 5, width: size, height: 340 }} />;
};


const Avatar: React.FC<{ pose: string; jaw: { w: number; h: number }; blink: boolean; size: number }> = ({ pose, jaw, blink, size }) => (
  <div style={{ width: size, height: size }}>
    <div style={{ position: "relative", width: 1024, height: 1024, transform: `scale(${size / 1024})`, transformOrigin: "0 0" }}>
      <Layer name={pose} />
      <Layer name="notr-kapali" clip={el(M.cover)} />
      <Jaw {...jaw} />
      {blink && <Layer name="goz-kapali" clip={el(rig.eyes)} />}
    </div>
  </div>
);

const at = (f: number) => shape((data.mouth[Math.max(0, Math.min(data.frames - 1, f))] ?? "K") as Mouth);
const current = (f: number) => [...data.segs].reverse().find((s) => f >= s.from) ?? data.segs[0];

// Sağ altta konuşan karakter; her cümlede poz değişir.
const Talker: React.FC<{ size?: number }> = ({ size = 760 }) => {
  const frame = useCurrentFrame();
  const seg = current(frame);
  const mix = (k: "w" | "h") => at(frame - 1)[k] * 0.25 + at(frame)[k] * 0.5 + at(frame + 1)[k] * 0.25;
  const jaw = { w: mix("w"), h: mix("h") };
  const pop = spring({ frame: frame - seg.from, fps: 30, config: { damping: 11, stiffness: 170, mass: 0.7 } });
  const enter = spring({ frame, fps: 30, config: { damping: 14, stiffness: 120 } });
  return (
    <div style={{ position: "absolute", right: -40, bottom: 0, transformOrigin: "50% 100%", transform: `translateX(${(1 - enter) * 600}px) translateY(${Math.sin(frame / 14) * 4 + jaw.h * 0.1 + 6}px) scale(${0.95 + 0.05 * pop}, ${1.035 - 0.035 * pop})` }}>
      <Body pose={seg.poz} size={size} />
      <Avatar pose={seg.poz} jaw={jaw} blink={frame % 97 > 92} size={size} />
    </div>
  );
};

// Saydam katman: kendi videonun üstüne bindirmek için.
export const Katman: React.FC = () => <AbsoluteFill><Talker /></AbsoluteFill>;

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = current(frame);
  const i = data.segs.indexOf(seg);
  return (
    <AbsoluteFill style={{ background: i % 2 ? "#0F3F46" : "#F1EFE7", fontFamily: "Helvetica Neue, Arial, sans-serif" }}>
      <Audio src={staticFile("ses/ses.wav")} />
      <div style={{ position: "absolute", top: 260, left: 80, right: 80, fontSize: seg.metin.length > 60 ? 82 : 104, fontWeight: 900, lineHeight: 1.1, letterSpacing: -3, color: i % 2 ? "#FFFDF8" : "#161616" }}>
        {seg.metin.split(" ").map((w, k) => {
          const p = spring({ frame: frame - seg.from - k * 3, fps: 30, config: { damping: 14, stiffness: 170 } });
          return <span key={`${i}-${k}`} style={{ display: "inline-block", marginRight: 24, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 50}px)` }}>{w}</span>;
        })}
      </div>
      <Talker />
    </AbsoluteFill>
  );
};

// Ayar kontrolü: altı ağız şekli ve göz kırpma yakından.
export const AgizKontrol: React.FC = () => (
  <AbsoluteFill style={{ background: "#EEEDE7", flexDirection: "row", flexWrap: "wrap", fontFamily: "Helvetica Neue, Arial" }}>
    {(["K", "A", "E", "O", "I", "F"] as Mouth[]).map((m) => (
      <div key={m} style={{ width: 600, height: 520, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 300 - M.cx * 1.5, top: 340 - M.lipY * 1.5 }}>
          <Avatar pose="poz-parmak" jaw={shape(m)} blink={m === "F"} size={1536} />
        </div>
        <div style={{ position: "absolute", left: 20, top: 14, fontSize: 34, fontWeight: 800 }}>{m === "F" ? "F + göz kırpma" : m}</div>
      </div>
    ))}
  </AbsoluteFill>
);
