"use client";

// Bàn 40 ô của Điền Trang Ký trên lưới 11×11: Hoa Lư ở góc dưới phải, đi ngược chiều kim đồng hồ. Mỗi ô đất có dải màu
// vùng, viền và nền theo hệ chủ đất, nhà năm bậc theo tranh (House.tsx). Giữa bàn là xúc xắc và dòng nhật ký mới nhất.
// Bàn nghiêng dùng tranh Shan vẽ cho nhà, quân, danh thắng và ô đặc biệt; bàn phẳng (màn hẹp) còn icon vẽ bằng code.
// Điện thoại (Shan đồng ý 23/12/2026): ô chỉ rộng chừng 33px nên bỏ hết chữ, chỉ còn màu dãy đất và hình to; tên và giá xem ở
// thẻ thông tin khi chạm vào ô.

import type { CSSProperties, ReactNode } from "react";
import { FAIR_RATE, FESTIVAL_RATE, REGIONS, TILES, colorHex, colorOf, rentOf, scenicCount, type DtkState, type SpecialKind } from "@/core/dien-trang-ky";
import { cn } from "@/lib/cn";
import { House } from "./House";
import { money } from "./text";

/** Màu dải vùng, theo thứ tự vùng từ rẻ tới đắt (tông đất, lúa, sông núi). */
export const REGION_COLOR = ["#8c6239", "#a0522d", "#b8860b", "#6b8e23", "#2e8b57", "#3d7d8c", "#4169a8", "#6a5acd", "#8b4f9e", "#b03a6a", "#c0392b", "#d4a017"] as const;

/** Màu giấy và gỗ của bàn (vẽ tạm tới khi có tranh). */
const BOARD = { frame: "#3b2a1a", rim: "#7a5a35", ink: "#2b1d10", tile: "#f1e4c6", corner: "#e7d3a6", center: "#2b1f14" } as const;

const SPECIAL_MARK: Record<SpecialKind, string> = {
  start: "Khởi hành",
  boat: "Đi đò",
  festival: "Mở hội",
  jail: "Bị giam",
  omen: "Rút quẻ",
  poll: "Nộp thuế",
  tribute: "Nộp cống",
  market: "Mua đất",
};

/** Dải màu của bốn danh thắng. */
export const SCENIC_COLOR = "#1f9e89";
/** Màu đèn lồng lễ hội nhỏ. */
const FAIR_COLOR = "#d9432b";

/** Núi và mái chùa nhỏ cho ô danh thắng. */
function ScenicIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dtk-up size-[34%] max-h-6 max-sm:my-auto max-sm:size-[66%] max-sm:max-h-none" aria-hidden focusable="false">
      <path d="M2 20 L8 9 L12 15 L16 7 L22 20 Z" fill={SCENIC_COLOR} opacity={0.75} />
      <path d="M12 6 L9 9 H15 Z M10 9 V12 H14 V9" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" />
    </svg>
  );
}

/** Đèn lồng nhỏ đánh dấu ô có lễ hội nhỏ suốt ván. */
function FairMark() {
  return (
    <svg viewBox="0 0 12 16" className="pointer-events-none absolute right-0.5 top-[17%] h-[30%] w-auto drop-shadow" aria-hidden focusable="false">
      <path d="M6 0 V3" stroke={FAIR_COLOR} strokeWidth={1} />
      <ellipse cx={6} cy={8.5} rx={5} ry={5.5} fill={FAIR_COLOR} />
      <path d="M3 8.5 H9 M6 14 V16" stroke="#f5c542" strokeWidth={1} />
    </svg>
  );
}

/**
 * Dây đèn lồng nằm trên mặt nền đất của ô có lễ hội (Shan 14/12/2026: ô lễ hội phải nổi bật). Lễ hội nhỏ đèn vàng; ô đang mở
 * Hội Cờ Lau đèn đỏ nhấp nháy, cả ô sáng nhịp.
 */
function FairLights({ big }: { big: boolean }) {
  const dots = [8, 25, 42, 58, 75, 92];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("dtk-lights", big && "dtk-lights--fest")} aria-hidden focusable="false">
      <path d="M4 10 Q50 26 96 10 M4 90 Q50 74 96 90" fill="none" stroke="rgb(90 50 20)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      {dots.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={10 + 16 * (1 - ((x - 50) / 46) ** 2) * 0.9} r={4.5} className="dtk-lantern" style={{ animationDelay: `${i * 0.25}s` }} />
          <circle cx={x} cy={90 - 16 * (1 - ((x - 50) / 46) ** 2) * 0.9} r={4.5} className="dtk-lantern" style={{ animationDelay: `${i * 0.25 + 0.12}s` }} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Cây nêu treo đèn lồng dựng trên ô có lễ hội (Shan 23/12/2026: ô lễ hội khó phân biệt với ô khác). Lễ hội nhỏ: hai đèn vàng;
 * ô đang mở Hội Cờ Lau: cây cao hơn, cờ hội và ba đèn đỏ.
 */
function FestivalPole({ big }: { big: boolean }) {
  const lamp = (x: number, y: number, r: number) => (
    <g key={x}>
      <path d={`M${x} ${y - r - 4} V${y - r}`} className="dtk-pole__rope" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} className="dtk-pole__lamp" />
      <path d={`M${x - r * 0.6} ${y - r} H${x + r * 0.6} M${x - r * 0.6} ${y + r * 1.1} H${x + r * 0.6} M${x} ${y + r * 1.1} V${y + r * 1.1 + 5}`} className="dtk-pole__trim" />
    </g>
  );
  return (
    <svg viewBox="0 0 64 100" className={cn("dtk-pole", big && "dtk-pole--fest")} aria-hidden focusable="false">
      <ellipse cx={32} cy={97} rx={11} ry={3} className="dtk-pole__foot" />
      <path d="M32 97 V14" className="dtk-pole__wood" />
      <path d="M8 30 Q32 20 56 30" className="dtk-pole__bar" />
      {big ? <path d="M32 6 L56 13 L32 21 Z" className="dtk-pole__flag" /> : <circle cx={32} cy={13} r={3.5} className="dtk-pole__flag" />}
      {lamp(11, 45, 8)}
      {lamp(53, 45, 8)}
      {big && lamp(32, 46, 9)}
    </svg>
  );
}

/** Vết nứt và số lượt còn sửa trên nhà bị thiên tai. */
function RuinMark({ left }: { left: number }) {
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" style={{ background: "rgba(60,45,30,0.35)" }} aria-hidden>
      <svg viewBox="0 0 24 24" className="absolute inset-0 size-full" preserveAspectRatio="none" focusable="false">
        <path d="M14 0 L10 7 L15 11 L8 17 L12 24" fill="none" stroke="#2b1d10" strokeWidth={1.2} opacity={0.7} />
      </svg>
      <span className="relative rounded-lg px-0.5 text-[clamp(5px,0.9vw,9px)] font-bold text-white max-sm:px-1 max-sm:text-[13px]" style={{ background: "#5a4632" }}>
        <span className="max-sm:hidden">Sửa </span>{left}
      </span>
    </span>
  );
}

/** Tên tệp tranh của bốn danh thắng (Shan vẽ 13/12/2026), mỗi nơi hai bậc. */
const SCENIC_ART: Record<string, string> = { "Đền Hùng": "den-hung", "Núi Tản Viên": "tan-vien", "Chùa Dâu": "chua-dau", "Tràng An": "trang-an" };
/**
 * Màu mặt đất của từng tranh (lấy mẫu sát mép trước đế, 13/12/2026). Tranh đã cắt bỏ thành đế dày và làm mờ mép trước, nền ô
 * dưới tranh tô đúng màu này để tranh liền với mặt bàn. Nhà dùng màu cỏ chung của `.dtk-plot`.
 */
const PIECE_GROUND: Record<string, string> = {
  "den-hung": "rgb(163 139 82)",
  "tan-vien": "rgb(157 137 88)",
  "chua-dau": "rgb(155 146 107)",
  "trang-an": "rgb(142 142 113)",
  start: "rgb(138 127 89)",
  jail: "rgb(172 141 101)",
  festival: "rgb(187 152 106)",
  boat: "rgb(131 146 138)",
  omen: "rgb(168 138 99)",
  poll: "rgb(177 143 103)",
  tribute: "rgb(184 149 105)",
  market: "rgb(193 161 115)",
};
/** Màu cờ danh thắng chưa có chủ. */
const SCENIC_NEUTRAL = "#9a8f7a";

/**
 * Vật đứng trên ô bàn nghiêng: tranh ô đặc biệt và danh thắng (Shan vẽ 13/12/2026), đế đất hình thoi đặt vào tâm ô. Danh thắng
 * có mặt nạ cờ tô màu chủ (chưa có chủ thì màu trung tính); chủ giữ từ hai danh thắng thì hiện bậc nâng cấp có đèn lồng.
 */
function Piece({ src, color }: { src: string; color?: string }) {
  const mask = `url(${src}-mask.webp?v=3)`;
  return (
    <span aria-hidden className="dtk-piece">
      {color && <span className="absolute inset-0" style={{ backgroundColor: color, maskImage: mask, WebkitMaskImage: mask, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }} />}
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh 320px */}
      <img src={`${src}.webp?v=3`} alt="" className="absolute inset-0 size-full object-contain" draggable={false} loading="lazy" />
    </span>
  );
}

/** Hàng, cột (0..10) của ô `i`. */
export function cellOf(i: number): [number, number] {
  if (i <= 10) return [10, 10 - i];
  if (i <= 20) return [10 - (i - 10), 0];
  if (i <= 30) return [0, i - 20];
  return [i - 30, 10];
}

function SpecialIcon({ kind }: { kind: SpecialKind }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<SpecialKind, ReactNode> = {
    start: <path {...common} d="M4 20 V4 M4 5 C8 3 11 7 16 5 V12 C11 14 8 10 4 12" />,
    boat: <path {...common} d="M3 15 H21 L18 19 H6 Z M12 15 V5 L17 13 H12" />,
    festival: <path {...common} d="M6 21 V3 M6 4 Q11 6 9 9 Q13 8 18 10 Q12 12 6 12 M14 21 V8" />,
    jail: <path {...common} d="M4 4 H20 V20 H4 Z M8 4 V20 M12 4 V20 M16 4 V20 M4 12 H20" />,
    omen: <path {...common} d="M7 3 H17 V21 H7 Z M10 7 H14 M10 11 H14 M10 15 H14" />,
    poll: <path {...common} d="M12 4 A8 8 0 1 0 12.01 4 M9 12 H15 M12 9 V15" />,
    tribute: <path {...common} d="M4 18 H20 L18 10 H6 Z M8 10 V7 H16 V10" />,
    market: <path {...common} d="M3 9 L5 4 H19 L21 9 Z M5 9 V20 H19 V9 M10 20 V14 H14 V20" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="dtk-up size-[42%] max-h-7 max-sm:my-auto max-sm:size-[70%] max-sm:max-h-none" aria-hidden focusable="false">
      {paths[kind]}
    </svg>
  );
}

export interface BoardProps {
  readonly state: DtkState;
  /** Ô đang chọn được (Sở Điền Địa, đi đò, mở hội, bán đất). */
  readonly pickable?: ReadonlySet<number>;
  readonly selected?: number | null;
  /** Các ô đã đánh dấu (bán nhiều ô một lúc). */
  readonly marked?: ReadonlySet<number>;
  readonly onTile?: (i: number) => void;
  readonly center?: ReactNode;
  /** Bàn nghiêng chéo (Shan 13/12/2026): xoay 45° và ngả ra sau bằng CSS 3D, nhà, quân, giá dựng đứng (`.dtk-up`). */
  readonly iso?: boolean;
}

export function Board({ state, pickable, selected, marked, onTile, center, iso = false }: BoardProps) {
  return (
    <div className="dtk-board relative grid aspect-square w-full grid-cols-11 grid-rows-11 gap-px rounded-lg p-px" style={{ background: BOARD.frame, color: BOARD.ink, boxShadow: `inset 0 0 0 2px ${BOARD.rim}` }}>
      {TILES.map((t, i) => {
        const [row, col] = cellOf(i);
        const corner = i % 10 === 0;
        const plot = state.plots[i];
        const owner = plot && plot.owner !== null ? state.players[plot.owner]! : null;
        const here = state.players.flatMap((p, seat) => (!p.out && p.pos === i ? [seat] : []));
        const can = pickable?.has(i) ?? false;
        const tint = plot && plot.owner !== null ? colorHex(colorOf(state, plot.owner)) : null;
        // Bàn phẳng: ô có chủ đã có viền màu chủ, nên viền "chọn được" (vàng) và "đang xem" (trắng) phải vẽ cùng.
        const ring = iso ? "" : selected === i ? "0 0 0 3px #fff, " : can ? "0 0 0 2px #f5c542, " : "";
        return (
          <button
            key={i}
            type="button"
            onClick={() => onTile?.(i)}
            title={t.name}
            aria-label={`${t.name}${t.kind === "land" || t.kind === "scenic" ? `, giá ${money(t.price)}${owner ? `, của ${owner.name}` : ", còn trống"}${state.fairs?.includes(i) ? ", có lễ hội nhỏ" : ""}` : ""}`}
            aria-pressed={selected === i || (marked?.has(i) ?? false)}
            data-side={iso ? (row === 10 ? "s" : col === 0 ? "w" : row === 0 ? "n" : "e") : undefined}
            className={cn(
              "relative flex min-w-0 flex-col items-center justify-between overflow-hidden text-center leading-none transition-[box-shadow,filter]",
              can && "z-10 animate-pulse shadow-[0_0_0_2px_#f5c542] brightness-110",
              marked?.has(i) && "dtk-marked z-10 animate-none",
              selected === i && "z-10 shadow-[0_0_0_2px_#fff] max-sm:animate-none max-sm:shadow-[0_0_0_3px_#fff]",
              state.festival === i && "shadow-[inset_0_0_0_2px_#e0482f]",
              iso && state.fairs?.includes(i) && "dtk-fair",
              iso && state.festival === i && "dtk-fest",
              !iso && (state.festival === i ? "dtk-fest-flat" : state.fairs?.includes(i) && "dtk-fair-flat"),
            )}
            style={{
              gridRow: row + 1,
              gridColumn: col + 1,
              // Bàn nghiêng: ô xa (hàng + cột nhỏ) nằm sau, nhà ô gần che nhà ô xa.
              zIndex: iso ? row + col + 1 : undefined,
              backgroundColor: iso && corner ? PIECE_GROUND[t.kind] : corner ? BOARD.corner : BOARD.tile,
              ...(tint ? { backgroundImage: `linear-gradient(${tint}40, ${tint}26)`, boxShadow: `${ring}inset 0 0 0 2px ${tint}` } : {}),
            }}
          >
            {iso && !corner ? (
              <>
                {/* Ô đất bàn nghiêng (Shan 13/12/2026): dải màu vùng ở mép hướng vào lòng bàn. Làn 1 và 4 (gần mắt): nhà phía trong,
                    rồi tên, giá ở mép ngoài; làn 2 và 3 (phía sau): nhà ở mép ngoài, tên và giá phía trong. Giá luôn ở phía gần mắt,
                    chữ nằm trên mặt ô song song với làn, cổng nhà quay về phía giá. Có chủ thì dải giá thành bảng tô màu chủ. */}
                <span aria-hidden className="dtk-strip" style={{ background: t.kind === "land" ? REGION_COLOR[t.region] : t.kind === "scenic" ? SCENIC_COLOR : BOARD.rim }} />
                <span className="dtk-plot" style={t.kind === "land" ? undefined : { background: PIECE_GROUND[t.kind === "scenic" ? SCENIC_ART[t.name]! : t.kind] }}>
                  {(state.fairs?.includes(i) || state.festival === i) && (
                    <>
                      <FairLights big={state.festival === i} />
                      <FestivalPole big={state.festival === i} />
                    </>
                  )}
                  {t.kind !== "land" && t.kind !== "scenic" ? <Piece src={`/art/dien-trang-ky/tiles/${t.kind}`} /> : t.kind === "scenic" ? <Piece src={`/art/dien-trang-ky/scenic/${SCENIC_ART[t.name]}-${plot && plot.owner !== null && scenicCount(state, plot.owner) >= 2 ? 2 : 1}`} color={tint ?? SCENIC_NEUTRAL} /> : plot && plot.level > 0 && owner && <House level={plot.level} element={owner.element} color={tint!} className="dtk-house" style={{ "--lvl": plot.level } as CSSProperties} />}
                </span>
                <span className="dtk-label"><span className="dtk-flat">{t.name}</span></span>
                <span className="dtk-pricebar" style={tint ? { background: tint } : undefined}>
                  {t.kind !== "land" && t.kind !== "scenic" ? <span className="dtk-flat dtk-price dtk-word">{SPECIAL_MARK[t.kind]}</span> : owner ? <span className="dtk-flat dtk-rent" title="Tô khi dừng chân">{rentOf(state, i).toLocaleString("vi-VN")}</span> : <span className="dtk-flat dtk-price">{t.price}</span>}
                  {/* Tô từ nghìn quan trở lên chiếm hết dải giá: hệ số xem ở thẻ thông tin ô, trên bàn đã có cột đèn. */}
                  {(state.fairs?.includes(i) || state.festival === i) && !(owner && rentOf(state, i) >= 1000) && (
                    <span className="dtk-flat dtk-mult" title={state.festival === i ? "Đang mở Hội Cờ Lau, tô nhân thêm" : "Lễ hội nhỏ suốt ván, tô nhân thêm"}>
                      ×{((state.fairs?.includes(i) ? FAIR_RATE : 1) * (state.festival === i ? FESTIVAL_RATE : 1)).toLocaleString("vi-VN")}
                    </span>
                  )}
                </span>
              </>
            ) : iso ? (
              <Piece src={`/art/dien-trang-ky/tiles/${t.kind}`} />
            ) : t.kind === "land" ? (
              <>
                <span aria-hidden className="h-[14%] w-full shrink-0 max-sm:h-[26%]" style={{ background: REGION_COLOR[t.region] }} />
                <span className="line-clamp-2 px-px text-[clamp(5px,1.05vw,10px)] font-semibold fit-short:hidden max-sm:hidden dtk-name">{t.name}</span>
                {plot && plot.level > 0 && owner ? <House level={plot.level} element={owner.element} color={tint!} className="dtk-up dtk-house h-[46%] w-auto max-sm:my-auto max-sm:h-[66%]" style={{ "--lvl": plot.level } as CSSProperties} /> : <span className="dtk-up dtk-price max-sm:hidden text-[clamp(5px,0.95vw,9px)] opacity-75 fit-short:mb-1 fit-short:text-caption fit-short:font-semibold fit-short:opacity-90">{t.price}</span>}
              </>
            ) : t.kind === "scenic" ? (
              <>
                <span aria-hidden className="h-[14%] w-full shrink-0 max-sm:h-[26%]" style={{ background: SCENIC_COLOR }} />
                <span className="line-clamp-2 px-px text-[clamp(5px,1.05vw,10px)] font-semibold fit-short:hidden max-sm:hidden dtk-name">{t.name}</span>
                <ScenicIcon />
                <span className="dtk-up dtk-price max-sm:hidden text-[clamp(5px,0.95vw,9px)] opacity-75 fit-short:mb-1 fit-short:text-caption fit-short:font-semibold fit-short:opacity-90">{owner ? "Danh thắng" : t.price}</span>
              </>
            ) : (
              <>
                <span className={cn("dtk-name px-px pt-0.5 font-semibold fit-short:hidden max-sm:hidden", corner ? "text-[clamp(6px,1.15vw,11px)]" : "text-[clamp(5px,1vw,9px)]")}>{t.name}</span>
                <SpecialIcon kind={t.kind} />
                <span className="dtk-name pb-0.5 text-[clamp(5px,0.85vw,8px)] opacity-75 max-sm:hidden">{SPECIAL_MARK[t.kind]}</span>
              </>
            )}
            {!iso && state.fairs?.includes(i) && <FairMark />}
            {(plot?.ruin ?? 0) > 0 && <RuinMark left={plot!.ruin!} />}
            {here.length > 0 && (
              <span className={cn("dtk-up pointer-events-none absolute inset-x-0 flex justify-center", iso ? "dtk-pawns bottom-[30%] z-10" : "bottom-[18%] gap-px max-sm:bottom-0.5 max-sm:flex-wrap")}>
                {here.map((seat) => (iso ? <Pawn key={seat} seat={seat} state={state} /> : <Token key={seat} seat={seat} state={state} />))}
              </span>
            )}
          </button>
        );
      })}
      <div className="dtk-heart pointer-events-auto relative col-start-2 col-end-11 row-start-2 row-end-11 flex min-h-0 flex-col items-center justify-center gap-2 overflow-hidden p-2" style={{ background: BOARD.center, color: BOARD.tile }}>
        {iso ? null : center}
      </div>
    </div>
  );
}

/**
 * Quân đứng trên bàn nghiêng: tượng tướng tạc gỗ theo hệ (Shan vẽ 13/12/2026), áo choàng, khăn, đai và cờ sau lưng tô màu nhà
 * qua mặt nạ (như bộ nhà). Quân đang tới lượt sáng viền theo màu nhà.
 */
function Pawn({ seat, state }: { seat: number; state: DtkState }) {
  const pl = state.players[seat]!;
  const hex = colorHex(colorOf(state, seat));
  const active = state.turn === seat && state.phase.k !== "ended";
  const src = `/art/dien-trang-ky/pawn/${pl.element}`;
  const mask = `url(${src}-mask.webp?v=3)`;
  return (
    <span aria-hidden className={cn("dtk-pawn", active && "dtk-pawn--active")} style={{ "--pawn": hex } as CSSProperties}>
      <span className="absolute inset-0" style={{ backgroundColor: hex, maskImage: mask, WebkitMaskImage: mask, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh 256px, vẽ chồng lên lớp màu nhà */}
      <img src={`${src}.webp?v=3`} alt="" className="absolute inset-0 size-full object-contain" draggable={false} />
    </span>
  );
}

export function Token({ seat, state, className }: { seat: number; state: DtkState; className?: string }) {
  const active = state.turn === seat && state.phase.k !== "ended";
  return (
    <span
      aria-hidden
      className={cn("grid size-[clamp(8px,2.1vw,18px)] max-sm:size-3.5 max-sm:text-[0px] place-items-center rounded-full border text-[clamp(5px,1vw,9px)] font-bold text-white shadow", active ? "border-white ring-1 ring-frame-gold" : "border-black/40", className)}
      style={{ background: colorHex(colorOf(state, seat)) }}
    >
      {seat + 1}
    </span>
  );
}

export const regionName = (r: number) => REGIONS[r]?.name ?? "";
