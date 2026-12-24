"use client";
// Thẻ nhân vật trong trận: chân dung, thanh máu/năng lượng/tinh thần/Nộ, hiệu ứng đang có, kỹ năng và bị động.

import FighterKindIcons from "./FighterKindIcons";
import { fusionPassiveLines, fusionSummary, isFusion } from "./special-labels";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isAlive,
  PASSIVES,
  COMBO_PASSIVES,
  comboDescription,
  CHASE_PASSIVES,
  DEFAULT_SPIRIT_EXPERIMENT,
  chasePassives,
  type SpiritExperiment,
  spiritStatMultiplier,
  spiritHealMultiplier,
  type Fighter,
} from "@/core";
import {
  extraRows,
  passiveText,
} from "./labels";

import {
  ELEMENT_COLOR,
  LeaderFlag,
  ShieldIcon,
} from "../art/icons";

import { Portrait } from "../art/portraits";
import { portraitUrl } from "../art/portrait-data";

import { PassiveIcon, ragePassiveId } from "../art/passives";
import { EffectBadge } from "../art/effects";

export function Bar({
  value,
  max,
  color,
  label,
  keepValue = false,
}: {
  value: number;
  max: number;
  color: string;
  label: string;
  /** Trên điện thoại thẻ gọn chỉ còn thanh; giữ số (máu) khi cần. */
  keepValue?: boolean;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      data-bar={keepValue ? "main" : "sub"}
      className="flex items-center gap-1.5 text-caption leading-none"
      aria-label={`${label} ${Math.round(value)}/${max}`}
      title={`${label} ${Math.round(value)}/${max}`}
    >
      {/* Màn máy tính (từ lg): thẻ gọn để cột bên vừa một màn hình (Shan chọn 29/11/2026); tên thanh và số NL/TT/Nộ chỉ còn trong aria-label, title. */}
      <span className="hidden w-7 shrink-0 opacity-70 md:block lg:hidden">{label}</span>
      <div className={`h-1.5 min-w-0 flex-1 overflow-hidden rounded-lg bg-black/40 md:h-2 ${keepValue ? "" : "lg:h-1"}`}>
        <div
          className={`h-full ${color} transition-[width] duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`${keepValue ? "" : "hidden md:block lg:hidden"} shrink-0 text-right tabular-nums md:w-11 lg:w-[4.5rem]`}>
        {Math.round(value)}
        <span className="hidden lg:inline">/{max}</span>
      </span>
    </div>
  );
}

/** Số biểu tượng vừa một dòng ở thẻ hẹp nhất (cột 9rem của điện thoại xoay ngang), dùng khi chưa đo được hàng. */
const EFFECT_SEATS = 4;
/** Khe giữa hai biểu tượng (gap-1.5) và chỗ cho nhãn "+n". */
const EFFECT_GAP = 6;
const MORE_WIDTH = 30;

/** Đo hàng hiệu ứng: `all` là số biểu tượng vừa cả hàng, `some` là số vừa khi còn chừa chỗ cho "+n" (Shan 23/12/2026: còn chỗ mà vẫn gom "+2"). */
function useEffectSeats() {
  const [seats, setSeats] = useState({ all: EFFECT_SEATS, some: EFFECT_SEATS - 1 });
  const row = useCallback((el: HTMLDivElement | null) => {
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      // Biểu tượng vuông, cao bằng hàng.
      const step = el.clientHeight + EFFECT_GAP;
      if (el.clientWidth === 0 || step === EFFECT_GAP) return;
      const fit = (width: number) => Math.max(1, Math.floor((width + EFFECT_GAP) / step));
      const next = { all: fit(el.clientWidth), some: fit(el.clientWidth - MORE_WIDTH - EFFECT_GAP) };
      setSeats((prev) => (prev.all === next.all && prev.some === next.some ? prev : next));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [row, seats] as const;
}

export function FighterCard({
  fighter,
  experimentalSpirit = DEFAULT_SPIRIT_EXPERIMENT,
  comboTurns, comboSource, comboTarget,
  leader,
  rage,
  rageTurns = 0,
  active,
  selectable,
  targetable,
  floats,
  onClick,
}: {
  fighter: Fighter;
  experimentalSpirit?: SpiritExperiment;
  comboTurns?: number; comboSource?: string; comboTarget?: string;
  leader: boolean;
  rage: number | null;
  /** Số lượt còn lại của bị động thủ lĩnh khi đầy Nộ (chỉ thẻ thủ lĩnh). */
  rageTurns?: number;
  active: boolean;
  selectable: boolean;
  targetable: boolean;
  floats: readonly Float[];
  onClick?: () => void;
}) {
  const alive = isAlive(fighter);
  const comboBlocked = fighter.effects.some(e => e.kind === "silence" || e.kind === "freeze");
  // Bị động đầy Nộ và Cơ hội chiếm chỗ trước, còn lại dành cho hiệu ứng; thừa thì còn một ô cho "+n".
  const [effectRow, seats] = useEffectSeats();
  const taken = (rageTurns > 0 ? 1 : 0) + (fighter.comboReady && fighter.comboPassive ? 1 : 0);
  const room = Math.max(0, (taken + fighter.effects.length > seats.all ? seats.some : seats.all) - taken);
  const hidden = Math.max(0, fighter.effects.length - room);
  const ref = useRef<HTMLButtonElement>(null);
  const lastFloat = floats.at(-1)?.id;

  // Rung thẻ khi trúng đòn, viền xanh khi được hồi máu.
  useEffect(() => {
    const el = ref.current;
    if (lastFloat === undefined || !el || prefersReducedMotion()) return;
    const hit = floats.some((f) => f.tone === "damage" || f.tone === "shield");
    el.animate(
      hit
        ? [
            { transform: "none" },
            { transform: "translateX(-4px)" },
            { transform: "translateX(4px)" },
            { transform: "translateX(-2px)" },
            { transform: "none" },
          ]
        : [
            { boxShadow: "none" },
            { boxShadow: "0 0 0 3px rgb(52 211 153 / 0.6)" },
            { boxShadow: "none" },
          ],
      { duration: hit ? 380 : 600, easing: "ease-in-out" },
    );
    // Chỉ chạy khi có lượt số mới, không chạy lại khi floats đổi vì số cũ hết hạn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastFloat]);

  // Nội tại chỉ nằm trong tooltip; thẻ chỉ hiện buff/debuff.
  const cardTitle = [
    `Công ${fighter.atk}, Thủ ${fighter.def}, máu tối đa ${fighter.maxHp}`,
    extraRows(fighter).map((r) => `${r.name} ${r.text}`).join(", "),
    fusionSummary(fighter),
    isFusion(fighter)
      ? `Nội tại: ${fusionPassiveLines(fighter).map((l) => l.name).join(", ")}`
      : fighter.comboPassive && `Nội tại: ${comboDescription(fighter)}`,
    !isFusion(fighter) &&
      fighter.chasePassives &&
      `Truy kích: ${chasePassives(fighter).map((id) => CHASE_PASSIVES[id].name).join(", ")}`,
    `Tinh thần: Công/Thủ ${Math.round(spiritStatMultiplier(fighter.spirit, experimentalSpirit) * 100)}%, Hồi/Khiên mới ${Math.round(spiritHealMultiplier(fighter.spirit, experimentalSpirit) * 100)}%`,
  ]
    .filter(Boolean)
    .join("\n");

  const ring = targetable
    ? "ring-2 ring-stat-hp"
    : active
      ? "ring-2 ring-frame-gold-hi"
      : selectable
        ? "ring-1 ring-frame-gold-hi/40"
        : "ring-1 ring-white/10";
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={!onClick || !alive}
      className={`relative w-full min-w-0 rounded-lg border border-l-4 border-frame-line-soft bg-wood-panel p-1.5 text-left max-sm:border-l md:p-2 lg:px-2 lg:py-1.5 landscape-short:p-1 ${ring} ${alive ? "" : "opacity-40 grayscale"} disabled:cursor-default`}
      style={{ borderLeftColor: ELEMENT_COLOR[fighter.element] }}
      title={cardTitle}
    >
      <PhoneFace fighter={fighter} leader={leader} rage={rage} rageTurns={rageTurns}
        combo={fighter.comboReady && fighter.comboPassive ? { id: fighter.comboPassive, blocked: comboBlocked } : null} />
      {/* Từ 640px: thẻ đầy đủ (tên, hệ nghề, các thanh, hàng hiệu ứng). Điện thoại dùng PhoneFace ở trên. */}
      <div className="fighter-body max-sm:hidden">
      <div className="fighter-head mb-1 lg:mb-0.5 flex flex-row items-center gap-1.5 sm:flex-col sm:items-start sm:gap-1 md:flex-row md:items-center md:gap-2 landscape-short:flex-row landscape-short:items-center landscape-short:gap-1.5">
        <Portrait
          id={fighter.id}
          element={fighter.element}
          profession={fighter.profession}
          level={fighter.level}
          className="size-7 shrink-0 sm:size-8 md:size-7 lg:size-8 landscape-short:size-7"
        />
        <div className="w-full min-w-0 md:flex-1">
          <span className="flex min-w-0 items-center gap-1 text-caption font-semibold leading-tight md:text-sm">
            {leader && (
              <span title="Thủ lĩnh" className="shrink-0">
                <LeaderFlag className="size-3 md:size-4" />
              </span>
            )}
            <span className="line-clamp-2 break-words md:truncate landscape-short:truncate">{fighter.name}</span>
          </span>
          <span className="hidden items-center gap-1 text-caption opacity-75 md:flex landscape-short:hidden">
            <FighterKindIcons fighter={fighter} showName />
          </span>
        </div>
      </div>
      <div className="fighter-bars space-y-1 lg:space-y-[3px]">
        <Bar
          label={fighter.structure ? "Độ bền" : "Máu"}
          value={fighter.hp}
          max={fighter.maxHp}
          color={fighter.structure ? "bg-frame-bronze" : "bg-stat-hp"}
          keepValue
        />
        {/* Công trình (cổng thành) không ra tay: không có năng lượng, tinh thần. */}
        {!fighter.structure && (
          <>
            <Bar label="NL" value={fighter.energy} max={100} color="bg-stat-energy" />
            <div className="hidden md:block landscape-short:hidden">
              <Bar
                label="TT"
                value={fighter.spirit}
                max={100}
                color="bg-stat-spirit"
              />
            </div>
          </>
        )}
        {rage !== null && (
          <Bar label="Nộ" value={rage} max={100} color="bg-stat-rage" />
        )}
      </div>
      {/* Hàng hiệu ứng luôn giữ chỗ đúng một dòng biểu tượng, kể cả khi trống, để thẻ không cao thấp theo hiệu ứng
          (Shan 23/12/2026: thẻ nhảy khi nhận hoặc hết hiệu ứng). Quá số ô vừa hàng thì gom vào "+n". Không cắt phần tràn: số ở góc biểu tượng nhô ra ngoài hàng. */}
      <div ref={effectRow} className="fighter-effects mt-1.5 flex h-7 items-center gap-1.5 lg:mt-1 lg:h-5">
          {rageTurns > 0 && (
            <span
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-stat-rage/40 lg:size-5"
              title={`Bị động khi đầy Nộ, ${passiveText(fighter.element)}, còn ${rageTurns} lượt`}
            >
              <PassiveIcon id={ragePassiveId(fighter.element)} name={PASSIVES[fighter.element].name} className="size-5 lg:size-4" />
              <span className="sr-only">{PASSIVES[fighter.element].name}, {rageTurns}</span>
            </span>
          )}
          {fighter.comboReady && fighter.comboPassive && (
            <span
              className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg lg:size-5 ${comboBlocked ? "bg-ash/50" : "bg-frame-bronze/40"}`}
              title={`Do ${comboSource} mở${comboTarget ? `, mục tiêu ${comboTarget}` : ""}, ${comboTurns ? `${comboTurns} lượt thường kế tiếp` : "lượt hiện tại"}. Chọn hành động để tận dụng.`}
            >
              <PassiveIcon id={fighter.comboPassive} name={COMBO_PASSIVES[fighter.comboPassive].name} className="size-5 lg:size-4" />
              <span className="sr-only">
                {COMBO_PASSIVES[fighter.comboPassive].name}
                {comboBlocked ? ", bị chặn" : ""}
              </span>
            </span>
          )}
          {fighter.effects.slice(0, room).map((e) => (
            <EffectBadge key={e.kind} kind={e.kind} value={e.value} turns={e.turns} className="size-7 shrink-0 lg:size-5" />
          ))}
          {hidden > 0 && <span className="shrink-0 rounded-full bg-black/70 px-1 text-caption leading-5 font-bold">+{hidden}</span>}
        </div>
      </div>
      {floats.map((f) => (
        <span
          key={f.id}
          aria-hidden
          className={`float-up pointer-events-none absolute right-2 top-1 flex items-center gap-0.5 text-lg font-extrabold tabular-nums drop-shadow ${FLOAT_TONE[f.tone]}`}
          style={{ animationDelay: `${f.order * FLOAT_STAGGER_MS}ms` }}
        >
          {f.tone === "shield" && <ShieldIcon className="size-4" />}
          {f.text}
        </span>
      ))}
    </button>
  );
}

/**
 * Thẻ tướng trên điện thoại (Shan chọn 16/12/2026): chỉ còn avatar vuông viền màu hệ, hiệu ứng là icon chồng ở góc trên
 * avatar, dưới là thanh máu mảnh (phần khiên nối tiếp màu khiên), thanh năng lượng và thanh Nộ (nếu có) mảnh hơn. Tên,
 * số liệu đọc qua chữ ẩn và title của thẻ.
 */
function PhoneFace({ fighter, leader, rage, rageTurns, combo }: {
  fighter: Fighter;
  leader: boolean;
  rage: number | null;
  rageTurns: number;
  combo: { id: NonNullable<Fighter["comboPassive"]>; blocked: boolean } | null;
}) {
  const photo = fighter.structure ? null : portraitUrl(fighter.id);
  const pct = (v: number, max: number) => `${max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0}%`;
  const shield = fighter.effects.find((e) => e.kind === "shield")?.value ?? 0;
  const hpPct = pct(fighter.hp, fighter.maxHp);
  const icons = [
    ...(rageTurns > 0 ? [<PassiveIcon key="rage" id={ragePassiveId(fighter.element)} name={PASSIVES[fighter.element].name} className="size-4 rounded-full bg-stat-rage/60" />] : []),
    ...(combo ? [<PassiveIcon key="combo" id={combo.id} name={COMBO_PASSIVES[combo.id].name} className={`size-4 rounded-full ${combo.blocked ? "bg-ash/60" : "bg-frame-bronze/60"}`} />] : []),
    ...fighter.effects.map((e) => <EffectBadge key={e.kind} kind={e.kind} value={e.value} turns={e.turns} className="size-5" />),
  ];
  // Avatar chứa vừa ba ô: quá ba thì nhường ô cuối cho "+n", không để ô đầu bị cắt ở mép.
  const shown = icons.length > 3 ? icons.slice(0, 2) : icons;
  const more = icons.length - shown.length;
  return (
    <div className="phone-face relative flex flex-col gap-1 sm:hidden">
      <div className="battle-face relative mx-auto aspect-square w-full max-w-[4.75rem] overflow-hidden rounded-lg border-2 bg-black/40"
        style={{ borderColor: ELEMENT_COLOR[fighter.element] }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="size-full object-cover" loading="lazy" />
        ) : (
          <Portrait id={fighter.id} element={fighter.element} profession={fighter.profession} className="size-full" />
        )}
        {leader && <LeaderFlag className="absolute bottom-0.5 left-0.5 size-4 drop-shadow" />}
      </div>
      {/* Hiệu ứng chồng ở góc trên avatar; điện thoại thấp thì nằm cạnh avatar, trên các thanh (`.phone-face` trong globals.css). */}
      <span className="phone-face-icons absolute top-1 left-1/2 flex w-full max-w-[4.25rem] -translate-x-1/2 items-start justify-end gap-0.5">
        {shown}
        {more > 0 && <span className="rounded-full bg-black/70 px-1 text-caption leading-5 font-bold">+{more}</span>}
      </span>
      <span className="sr-only">{fighter.name}, máu {Math.round(fighter.hp)}/{fighter.maxHp}</span>
      <div className="relative h-1.5 overflow-hidden rounded-full bg-black/40" title={`Máu ${Math.round(fighter.hp)}/${fighter.maxHp}`}>
        <div className={`h-full ${fighter.structure ? "bg-frame-bronze" : "bg-stat-hp"} transition-[width] duration-300`} style={{ width: hpPct }} />
        {shield > 0 && (
          <div className="absolute inset-y-0 bg-stat-shield" style={{ left: hpPct, width: pct(shield, fighter.maxHp) }} />
        )}
      </div>
      {!fighter.structure && (
        <div className="h-1 overflow-hidden rounded-full bg-black/40" title={`Năng lượng ${Math.round(fighter.energy)}/100`}>
          <div className="h-full bg-stat-energy transition-[width] duration-300" style={{ width: pct(fighter.energy, 100) }} />
        </div>
      )}
      {rage !== null && (
        <div className="h-1 overflow-hidden rounded-full bg-black/40" title={`Nộ ${Math.round(rage)}/100`}>
          <div className="h-full bg-stat-rage transition-[width] duration-300" style={{ width: pct(rage, 100) }} />
        </div>
      )}
    </div>
  );
}

/** Số sát thương/hồi máu bay lên trên thẻ nhân vật. */
export interface Float {
  readonly id: number;
  readonly side: number;
  readonly fighter: number;
  readonly text: string;
  readonly tone: "damage" | "shield" | "heal" | "resist";
  /** Thứ tự trong cùng thẻ, để các số nối đuôi nhau thay vì chồng lên nhau. */
  readonly order: number;
}

export const FLOAT_STAGGER_MS = 160;

export const FLOAT_TONE: Record<Float["tone"], string> = {
  damage: "text-stat-hp",
  shield: "text-stat-shield",
  heal: "text-stat-spirit",
  resist: "text-frame-gold-hi",
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
