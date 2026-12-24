// Biểu đồ mạng nhện sáu tố chất của tướng (Shan 23/12/2026): so với mọi tướng trong game, tính từ chỉ số gốc và bộ kỹ năng sẵn
// có (aptitudesOf trong core), không phải chỉ số mới.

import type { ReactNode } from "react";
import { aptitudesOf, companionById, mainCharacter, MAIN_ID, type Aptitude, type FighterConfig } from "@/core";

/** Theo chiều kim đồng hồ từ đỉnh. */
const AXES: readonly { readonly id: Aptitude; readonly name: string }[] = [
  { id: "hp", name: "Máu" },
  { id: "def", name: "Thủ" },
  { id: "sustain", name: "Hồi phục" },
  { id: "control", name: "Khống chế" },
  { id: "strike", name: "Sát chiêu" },
  { id: "atk", name: "Công" },
];
const R = 62;
const point = (i: number, part: number): readonly [number, number] => {
  const a = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
  return [Math.cos(a) * R * part, Math.sin(a) * R * part];
};
const ring = (part: number) => AXES.map((_, i) => point(i, part).map((n) => n.toFixed(1)).join(",")).join(" ");

const aptitudesFor = (f: FighterConfig) => {
  const base = f.id === MAIN_ID ? mainCharacter(f.element, f.profession) : companionById(f.id);
  return base ? aptitudesOf(base) : null;
};
const shapeOf = (apt: Readonly<Record<Aptitude, number>>) =>
  AXES.map((axis, i) => point(i, apt[axis.id] / 100).map((n) => n.toFixed(1)).join(",")).join(" ");
const spoken = (apt: Readonly<Record<Aptitude, number>>) => AXES.map((a) => `${a.name} ${apt[a.id]}`).join(", ");

export default function StatRadar({ fighter, other, children }: {
  fighter: FighterConfig;
  /** Tướng thứ hai vẽ chồng lên bằng màu ngọc (hộp So sánh). */
  other?: FighterConfig;
  /** Nút đặt dưới biểu đồ, trong cùng khung. */
  children?: ReactNode;
}) {
  const apt = aptitudesFor(fighter);
  const against = other && aptitudesFor(other);
  if (!apt) return null;
  const label = against ? `Tố chất: ${fighter.name} ${spoken(apt)}. ${other.name} ${spoken(against)}` : `Tố chất so với mọi tướng: ${spoken(apt)}`;
  return (
    <figure className="barracks-inset flex flex-col justify-center rounded-lg p-2">
      <svg viewBox="-128 -88 256 176" role="img" aria-label={label} className={`mx-auto block h-auto w-full ${children ? "max-w-64 tab-land:max-w-60 xl:[@media(max-height:719px)]:max-w-56" : "max-w-72"}`}>
        {[0.25, 0.5, 0.75, 1].map((p) => (
          <polygon key={p} points={ring(p)} fill="none" stroke="var(--frame-line-mid)" strokeWidth={p === 1 ? 1.2 : 0.6} />
        ))}
        {AXES.map((a, i) => {
          const [x, y] = point(i, 1);
          return <line key={a.id} x1={0} y1={0} x2={x} y2={y} stroke="var(--frame-line-mid)" strokeWidth={0.6} />;
        })}
        <polygon points={shapeOf(apt)} fill="var(--frame-gold)" fillOpacity={0.35} stroke="var(--frame-gold-hi)" strokeWidth={2} strokeLinejoin="round" />
        {against && <polygon points={shapeOf(against)} fill="var(--jade)" fillOpacity={0.25} stroke="var(--jade)" strokeWidth={2} strokeLinejoin="round" />}
        {AXES.map((a, i) => {
          const [x, y] = point(i, 1.16);
          return (
            <text key={a.id} x={x} y={y} dy={i === 0 ? -2 : i === 3 ? 10 : 4} textAnchor={Math.abs(x) < 1 ? "middle" : x > 0 ? "start" : "end"} fontSize={12} fill="var(--on-wood)">
              {a.name}
            </text>
          );
        })}
      </svg>
      {children}
    </figure>
  );
}
