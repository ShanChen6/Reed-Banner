"use client";
// Màn chờ dùng chung cho các chế độ chơi online: tìm đối thủ, ghép đội, chờ bạn vào phòng bằng mã (Shan 23/12/2026).
// Hai phe đứng hai bên, chỗ chưa có người là bóng đang dò, giữa là vòng giờ và tên việc đang chờ. Tranh nền
// public/art/ui/waiting-hall.webp khai ở `.ui-waiting-hall` (components.css).

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface WaitingSeat {
  readonly key: string;
  /** Tranh người ngồi chỗ này; bỏ trống là chỗ đang chờ. */
  readonly art?: ReactNode;
  readonly name?: string;
  readonly note?: string;
}

export interface WaitingHallProps {
  readonly title: string;
  /** Một câu nói đang chờ gì, còn điều gì sẽ xảy ra. */
  readonly note?: ReactNode;
  readonly mine: readonly WaitingSeat[];
  readonly foes: readonly WaitingSeat[];
  /** Đã chờ bao nhiêu giây trên tổng số; đủ tổng thì chuyện hẹn trước xảy ra (máy vào đấu). */
  readonly wait?: { readonly elapsed: number; readonly total: number };
  /** Mã phòng, nút rời phòng... */
  readonly children?: ReactNode;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function WaitingHall({ title, note, mine, foes, wait, children }: WaitingHallProps) {
  // Mỗi phe một người: điện thoại đứng xếp hai phe cạnh nhau cho vừa màn.
  const duel = mine.length === 1 && foes.length === 1;
  return (
    <section className={cn("ui-waiting-hall ui-frame phone-grow", duel && "max-md:grid-cols-2")} aria-label={title}>
      <Team seats={mine} label="Phe bạn" />
      <div className={cn("flex min-w-0 flex-col items-center gap-4 text-center max-md:order-first landscape-short:gap-2", duel && "max-md:col-span-2")}>
        <WaitDial wait={wait} />
        <div role="status" className="flex flex-col gap-1">
          <h2 className="ui-title-on-wood font-serif text-2xl font-bold">{title}</h2>
          {note && <p className="mx-auto max-w-md text-on-wood-soft">{note}</p>}
        </div>
        {children && <div className="flex flex-col items-center gap-3 landscape-short:flex-row">{children}</div>}
      </div>
      <Team seats={foes} label="Đối thủ" foe />
    </section>
  );
}

/** Vòng chờ: đầy dần tới lúc máy vào đấu; không hẹn giờ thì vòng quay đều. */
function WaitDial({ wait }: { wait: WaitingHallProps["wait"] }) {
  const part = wait ? Math.min(1, wait.elapsed / wait.total) : 0.25;
  return (
    <div className="relative grid size-28 place-items-center md:size-32 landscape-short:size-16" aria-hidden={!wait}>
      <svg viewBox="0 0 100 100" aria-hidden className={cn("absolute inset-0 -rotate-90", !wait && "ui-waiting-spin")}>
        <circle cx={50} cy={50} r={45} fill="none" stroke="var(--frame-line)" strokeWidth={5} />
        <circle cx={50} cy={50} r={45} fill="none" stroke="var(--frame-gold)" strokeWidth={5} strokeLinecap="round" pathLength={1}
          strokeDasharray={`${part} 1`} className="transition-[stroke-dasharray] duration-1000 ease-linear motion-reduce:transition-none" />
      </svg>
      <span className="font-serif text-2xl font-bold text-title-on-wood tabular-nums landscape-short:text-base">{wait ? clock(wait.elapsed) : "Chờ"}</span>
    </div>
  );
}

function Team({ seats, label, foe = false }: { seats: readonly WaitingSeat[]; label: string; foe?: boolean }) {
  return (
    <ul aria-label={label} className="flex min-w-0 items-center justify-center gap-3 md:flex-col">
      {seats.map((s, i) => (
        <li key={s.key} data-empty={s.art ? undefined : true} className="ui-waiting-seat" style={{ animationDelay: `${i * 0.35}s` }}>
          <span className="ui-waiting-seat__art" data-foe={foe || undefined}>{s.art ?? <Silhouette />}</span>
          <span className="w-full truncate text-sm font-bold text-title-on-wood">{s.name ?? "Đang tìm"}</span>
          {s.note && <span className="w-full truncate text-caption text-on-wood-soft">{s.note}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Bóng người đội mũ trận, cho chỗ chưa có ai. */
function Silhouette() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="size-full">
      <path d="M32 8c-2 0-3 2-3 4-7 1-11 6-11 13v3h4c0 7 4 13 10 13s10-6 10-13h4v-3c0-7-4-12-11-13 0-2-1-4-3-4ZM10 62c0-11 8-18 22-18s22 7 22 18Z" fill="currentColor" />
    </svg>
  );
}
