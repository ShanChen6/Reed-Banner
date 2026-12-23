"use client";

// Một ván Điền Trang Ký đang chơi: bàn, khung người chơi, nút theo bước hiện tại, nhật ký. Dùng chung cho ván cùng máy
// (trình duyệt tự chạy luật) và ván trên máy chủ (gửi lệnh lên /api/tycoon).

import { useEffect, useMemo, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import {
  BOAT_FARE,
  DTK_COLORS,
  JAIL_BAIL,
  LEVEL_NAME,
  MAX_LEVEL,
  MAX_LEVEL_ON_BUY,
  REGION_TILES,
  SCENIC_TILES,
  SIDE_LANDS,
  TILES,
  assetsOf,
  buildCostBetween,
  colorHex,
  colorOf,
  disasterTargets,
  freeLands,
  isScenic,
  levelCap,
  ownedTiles,
  priceOf,
  scenicCount,
  sellOf,
  type DtkAction,
  type DtkState,
} from "@/core/dien-trang-ky";
import { Button } from "@/components/ui";
import { FrameDialog, TurnRing, TurnRun } from "@/components/game-ui";
import { HomeIcon, LockIcon, ScrollTextIcon } from "@/components/ui/icons";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";
import { ELEMENT_NAME } from "../battle/labels";
import { useLandscapePlay } from "../LandscapePlay";
import { useScene } from "../SceneContext";
import { Board, REGION_COLOR, regionName } from "./Board";
import { House } from "./House";
import { OmenCard } from "./OmenCard";
import { OpeningOrder } from "./OpeningOrder";
import { SeatFace } from "./SeatFace";
import { TileCard } from "./TileCard";
import { useGameLog } from "./useGameLog";
import { usePlayback, type PlayRun } from "./usePlayback";
import { eventText, feePrompt, money, rentPrompt, tileName } from "./text";

export interface TableProps {
  readonly state: DtkState;
  /** Mã ván, để nhật ký gom riêng từng ván; ván cùng máy là "local". */
  readonly matchId: string;
  /** Ghế nào người xem được ra lệnh (cùng máy: mọi ghế người; máy chủ: ghế của mình). */
  readonly controls: (seat: number) => boolean;
  readonly onAction: (a: DtkAction) => void;
  readonly busy?: boolean;
  /** Ghi chú cạnh nút (đồng hồ, chờ người khác…). */
  readonly status?: ReactNode;
  readonly toolbar?: ReactNode;
  /** Ghế của người xem để tô đậm khung (máy chủ). */
  readonly me?: number;
  /** Giờ còn lại của quyết định đang chờ (giây), vẽ quanh thẻ nhà đang đi. */
  readonly timer?: SeatTimer;
  /** Báo khi bắt đầu hoặc diễn xong hoạt ảnh (máy cùng máy chờ diễn xong mới đi). */
  readonly onPlaying?: (playing: boolean) => void;
}

const PAPER = "#f6efe0";

const Dice = ({ n, tilt = 0 }: { n: number; tilt?: number }) => {
  const pips: Record<number, [number, number][]> = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [1, 3], [3, 1], [3, 3]],
    5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
    6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]],
  };
  return (
    <svg viewBox="0 0 4 4" className="size-[clamp(22px,6vw,44px)] rounded-lg shadow transition-transform duration-75" style={{ background: PAPER, transform: tilt ? `rotate(${tilt}deg) translateY(-3px)` : undefined }} role="img" aria-label={`${n} chấm`}>
      {pips[n]!.map(([r, c], i) => (
        <circle key={i} cx={c} cy={r} r={0.38} fill={n === 1 || n === 4 ? "#b3261e" : "#2b1d10"} />
      ))}
    </svg>
  );
};

/** Số dòng nhật ký mỗi trang khi chưa đo được khung. */
const LOG_PAGE = 10;

/**
 * Nhật ký từ đầu ván, việc mới nhất ở trang đầu (Shan 23/12/2026: trước đây chỉ có tám dòng cuối). Khung cao cố định và mỗi việc
 * đúng một dòng, dài thì "…", nên lật trang hay thêm việc mới không làm khung nhảy (Shan 24/12/2026).
 */
function LogList({ lines }: { lines: readonly { readonly n: number; readonly text: string }[] }) {
  const { areaRef, pageSize } = useFitPageSize(true, LOG_PAGE);
  const paged = usePagedItems(lines, pageSize);
  return (
    <div className="flex h-[min(26rem,calc(100dvh-13.5rem))] min-h-40 flex-col gap-2">
      <div ref={areaRef} className="min-h-0 flex-1 overflow-hidden">
        {lines.length === 0 ? <p className="text-on-wood-soft">Chưa có gì xảy ra.</p> : (
          <ol className="grid gap-1 text-sm text-on-wood">
            {paged.pageItems.map((e) => (
              <li key={e.n} title={e.text} className="h-6 truncate leading-6">{e.text}</li>
            ))}
          </ol>
        )}
      </div>
      <PageControls paged={paged} label="Trang nhật ký" always className="self-center" />
    </div>
  );
}

/** Đủ sáu bậc trên một hàng, ô co theo bề rộng hộp hỏi. */
const LEVEL_ROW = "flex w-full justify-center gap-1";

/**
 * Nút chọn bậc nhà bằng tranh kèm giá. Ô nào cũng hiện đủ mọi bậc (Shan 23/12/2026): bậc đã có, thiếu tiền hay chưa giữ đủ dãy
 * đất thì khóa kèm lý do; bậc đang có viền vàng và ghi "Đang có".
 */
function LevelButton({ level, label, cost, lock, owned, element, color, disabled, onClick }: {
  level: number;
  label: string;
  cost: number;
  /** Vì sao chưa chọn được. */
  lock: string | null;
  /** Bậc nhà đang có (`now`) hay đã qua (`past`): không bấm được, không ghi giá. */
  owned?: "now" | "past";
  element: DtkState["players"][number]["element"];
  color: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const text = owned ? `${label}: ${owned === "now" ? "đang có" : "đã xây qua"}` : lock ? `${label}: ${lock}` : label;
  return (
    <button
      type="button"
      disabled={disabled || lock !== null || owned !== undefined}
      onClick={onClick}
      aria-label={owned ? text : `${label} ${money(cost)}${lock ? `, ${lock}` : ""}`}
      title={text}
      className={cn(
        "ui-frame-inset relative flex w-full max-w-[3.75rem] min-w-0 flex-col items-center gap-0.5 rounded-lg border p-1 text-on-wood transition enabled:hover:border-frame-gold-hi disabled:cursor-not-allowed",
        owned === "now" ? "border-frame-gold-hi" : "border-frame-line",
      )}
    >
      <span className={cn("flex flex-col items-center gap-0.5", (lock || owned === "past") && "opacity-45 grayscale")}>
        {level === 0 ? (
          <span aria-hidden className="grid size-8 place-items-center">
            <span className="size-6 rounded-sm border-2 border-black/30" style={{ background: color }} />
          </span>
        ) : (
          <House level={level} element={element} color={color} className="size-8" />
        )}
        <span aria-hidden className="text-caption whitespace-nowrap tabular-nums text-frame-gold">{owned === "now" ? "Đang có" : owned ? "Đã qua" : cost.toLocaleString("vi-VN")}</span>
      </span>
      {lock && <LockIcon className="absolute right-0.5 top-0.5 size-4 text-on-wood" />}
    </button>
  );
}

export function Table({ state, matchId, controls, onAction, busy = false, status, toolbar, me, timer, onPlaying }: TableProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const log = useGameLog(state, matchId);
  const [logOpen, setLogOpen] = useState(false);
  // Từ 1280px (Shan 13/12/2026): bàn giữa cao bằng khung, các nhà hai bên, lệnh của lượt nằm trong lòng bàn.
  const desktop = useMediaQuery(DESKTOP_FIT_QUERY);
  // Điện thoại luôn nằm ngang (LandscapePlay), dùng cùng bàn nghiêng. Ô nhỏ, nên khi phải chọn ô thì chạm lần đầu mở thẻ thông tin,
  // nút trong thẻ (hay chạm lần nữa) mới chọn.
  const phone = useLandscapePlay();
  const wide = desktop || phone;
  const { go } = useScene();
  const pb = usePlayback(state, me === undefined ? controls : (seat) => seat === me);
  useEffect(() => onPlaying?.(pb.playing), [pb.playing, onPlaying]);
  const ph = state.phase;
  const seat = state.turn;
  const p = state.players[seat]!;
  const mine = ph.k !== "ended" && controls(seat);
  /** Lời hỏi và nút chỉ hiện khi tới lượt mình và quân đã đi xong (Shan 23/12/2026). */
  const asking = mine && !pb.playing;
  const can = mine && !busy && !pb.playing;

  const pickable = useMemo(() => {
    if (!mine || pb.playing) return undefined;
    if (ph.k === "pick") {
      if (ph.what === "market") return new Set(freeLands(state).filter((i) => priceOf(i) <= p.cash));
      if (ph.what === "festival") return new Set(ownedTiles(state, seat));
      if (ph.what === "quake" || ph.what === "storm") return new Set(disasterTargets(state, seat, ph.what));
      return new Set(TILES.flatMap((t, i) => (i !== p.pos && t.kind !== "boat" ? [i] : [])));
    }
    if (ph.k === "raise") return new Set(ownedTiles(state, seat));
    return undefined;
  }, [mine, pb.playing, ph, state, p.cash, p.pos, seat]);

  // Bán đất: đánh dấu nhiều ô rồi bán một lần (Shan 23/12/2026). Dấu chỉ có hiệu lực ở đúng lần thiếu tiền này.
  const [picked, setPicked] = useState<{ readonly at: number; readonly tiles: readonly number[] }>({ at: -1, tiles: [] });
  const selling = ph.k === "raise" && picked.at === state.evSeq ? picked.tiles : [];
  const mark = (tiles: readonly number[]) => setPicked({ at: state.evSeq, tiles });
  const raised = selling.reduce((n, i) => n + sellOf(state, i), 0);
  /** Chọn giúp: bán từ ô rẻ nhất tới khi đủ, rồi bỏ những ô thừa. */
  const suggestSale = () => {
    if (ph.k !== "raise") return;
    const need = ph.amount - p.cash;
    let sum = 0;
    const chosen: number[] = [];
    for (const i of ownedTiles(state, seat).sort((a, b) => sellOf(state, a) - sellOf(state, b))) {
      if (sum >= need) break;
      chosen.push(i);
      sum += sellOf(state, i);
    }
    for (const i of [...chosen]) {
      if (sum - sellOf(state, i) < need) continue;
      sum -= sellOf(state, i);
      chosen.splice(chosen.indexOf(i), 1);
    }
    mark(chosen);
  };

  const tap = (i: number) => {
    if (can && pickable?.has(i)) {
      if (ph.k === "raise") {
        const off = selling.includes(i);
        mark(off ? selling.filter((x) => x !== i) : [...selling, i]);
        setSelected(phone && !off ? i : null);
      } else if (phone && selected !== i) setSelected(i);
      else {
        onAction({ t: "pick", tile: i });
        setSelected(null);
      }
      return;
    }
    setSelected((cur) => (cur === i ? null : i));
  };

  // Bấm chỗ trống trên bàn, hay Esc, thì cất thông tin ô đang xem.
  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);
  const dismiss = (e: MouseEvent) => {
    if (selected !== null && !(e.target as Element).closest("button, [data-tile-card]")) setSelected(null);
  };
  const tileCard = (className?: string) => selected !== null && <TileCard state={pb.view} tile={selected} onClose={() => setSelected(null)} className={className}
    action={phone && can && ph.k === "pick" && pickable?.has(selected) && <Button className="self-end" onClick={() => tap(selected)}>Chọn ô này</Button>} />;

  const lines = useMemo(
    () => log.flatMap((e) => { const text = e.n > pb.shownN || (e.k === "move" && !e.back) ? null : eventText(e, state); return text ? [{ n: e.n, text }] : []; }).reverse(),
    [log, state, pb.shownN],
  );

  const prompt = (() => {
    if (pb.opening) return `${state.players[0]!.name} đi trước.`;
    if (pb.playing) return `${state.players[pb.view.turn]?.name ?? ""} đang đi…`;
    if (ph.k === "ended") return "Ván đã xong.";
    if (!mine) return `${p.name} đang đi…`;
    switch (ph.k) {
      case "roll":
        if (p.jail > 0) return `${p.name} đang ở Lao Ngục: đổ ra đôi để ra (còn ${p.jail} lần thử), hoặc nộp ${money(JAIL_BAIL)} chuộc.`;
        return state.extraUsed ? "Ra đôi: đổ thêm một lần." : `Tới lượt ${p.name}: đổ xúc xắc.`;
      case "buy":
        return `${tileName(ph.tile)} còn trống. Mua không?`;
      case "build":
        return `Đất của bạn: ${tileName(ph.tile)}, đang là ${LEVEL_NAME[state.plots[ph.tile]!.level]}. Xây thêm không?`;
      case "rent":
        return rentPrompt(state, ph);
      case "fee":
        return feePrompt(state, ph);
      case "pick":
        if (ph.what === "quake") return "Động đất: chọn một ngôi nhà của nhà khác sáng lên, nhà đó sập một bậc.";
        if (ph.what === "storm") return "Bão lũ: chọn một ngôi nhà của nhà khác sáng lên, nhà đó phải sửa 1 tới 3 lượt, không thu tô.";
        return ph.what === "market" ? "Sở Điền Địa: chọn một ô đất trống sáng lên để mua theo giá gốc." : ph.what === "boat" ? `Bến đò: chọn ô muốn tới (tiền đò ${money(BOAT_FARE)}).` : "Hội Cờ Lau: chọn một ô đất của bạn để mở hội.";
      case "raise":
        return `Cần ${money(ph.amount)}, đang có ${money(p.cash)}. Chọn các ô muốn bán (nửa giá), bán dư cũng được.`;
    }
  })();

  const myColor = colorHex(colorOf(state, seat));
  const short = (cost: number) => (cost > p.cash ? `còn thiếu ${money(cost - p.cash)}` : null);
  const buttons: ReactNode = (() => {
    if (!asking) return null;
    switch (ph.k) {
      case "roll":
        return (
          <>
            <Button disabled={!can} onClick={() => onAction({ t: "roll" })} autoFocus>{p.jail > 0 ? "Đổ thử" : "Đổ xúc xắc"}</Button>
            {p.jail > 0 && <Button variant="secondary" disabled={!can || p.cash < JAIL_BAIL} onClick={() => onAction({ t: "bail" })}>Nộp {money(JAIL_BAIL)} chuộc</Button>}
          </>
        );
      case "buy": {
        const price = priceOf(ph.tile);
        const top = isScenic(ph.tile) ? 0 : MAX_LEVEL;
        return (
          <>
            {/* Shan 13/12/2026: chọn bậc bằng tranh nhà kèm giá, bấm là mua luôn bậc đó. Shan 19/12/2026: bỏ tên bậc cho gọn,
                chỉ còn tranh và giá; tên ở nhãn đọc màn hình và chú thích, bậc nhà giải thích trong Hướng dẫn. */}
            <div className={LEVEL_ROW} role="group" aria-label="Mua đất">
              {Array.from({ length: top + 1 }, (_, l) => {
                const cost = price + buildCostBetween(ph.tile, 0, l);
                return (
                  <LevelButton key={l} level={l} label={l === 0 ? "Mua đất" : `Mua và dựng ${LEVEL_NAME[l]}`} cost={cost} lock={l > MAX_LEVEL_ON_BUY ? "phải mua đất rồi xây dần, lên Trang ấp cần giữ đủ cả dãy đất" : short(cost)} element={p.element} color={myColor} disabled={!can} onClick={() => onAction({ t: "buy", level: l })} />
                );
              })}
            </div>
            <Button size="sm" variant="secondary" disabled={!can} onClick={() => onAction({ t: "skip" })}>Bỏ qua</Button>
          </>
        );
      }
      case "build": {
        const plot = state.plots[ph.tile]!;
        const cap = levelCap(state, ph.tile, seat);
        return (
          <>
            <div className={LEVEL_ROW} role="group" aria-label="Xây thêm">
              {LEVEL_NAME.map((name, l) => {
                const cost = l > plot.level ? buildCostBetween(ph.tile, plot.level, l) : 0;
                return (
                  <LevelButton key={l} level={l} label={l > plot.level ? `Xây lên ${name}` : name} owned={l === plot.level ? "now" : l < plot.level ? "past" : undefined} cost={cost} lock={l > cap ? "cần giữ đủ cả dãy đất" : short(cost)} element={p.element} color={myColor} disabled={!can} onClick={() => onAction({ t: "build", level: l })} />
                );
              })}
            </div>
            <Button size="sm" variant="secondary" disabled={!can} onClick={() => onAction({ t: "skip" })}>Thôi</Button>
          </>
        );
      }
      case "rent":
        return (
          <>
            <Button size="sm" disabled={!can} onClick={() => onAction({ t: "pay" })}>{ph.amount === 0 ? "Đi tiếp" : `Nộp tô ${money(ph.amount)}`}</Button>
            {ph.buyout !== null && (
              <Button size="sm" variant="secondary" disabled={!can || p.cash < ph.buyout} onClick={() => onAction({ t: "buyout" })}>Mua lại {money(ph.buyout)}</Button>
            )}
          </>
        );
      case "fee":
        return <Button size="sm" disabled={!can} onClick={() => onAction({ t: "pay" })}>Nộp {money(ph.amount)}</Button>;
      case "pick":
        return <Button size="sm" variant="secondary" disabled={!can} onClick={() => onAction({ t: "skip" })}>Bỏ qua</Button>;
      case "raise":
      {
        const after = p.cash + raised - ph.amount;
        return (
          <>
            <p className="w-full text-caption text-on-wood-soft tabular-nums">
              {selling.length === 0 ? "Chưa chọn ô nào." : `${selling.length} ô, thu ${money(raised)}. ${after >= 0 ? `Trả xong còn ${money(after)}.` : `Còn thiếu ${money(-after)}.`}`}
            </p>
            <Button size="sm" disabled={!can || selling.length === 0} onClick={() => onAction({ t: "sell", tiles: selling })}>Bán {selling.length || ""} ô</Button>
            <Button size="sm" variant="secondary" disabled={!can} onClick={suggestSale}>Chọn giúp</Button>
            <Button size="sm" variant="secondary" disabled={!can} onClick={() => onAction({ t: "bankrupt" })}>Chịu phá sản</Button>
          </>
        );
      }
    }
  })();

  const omenCard = pb.omen && <OmenCard key={pb.omen.n} id={pb.omen.id} who={pb.view.players[pb.omen.seat]?.name} className="absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2" />;

  /** Xúc xắc chỉ hiện trong lúc diễn nước đi, quân tới ô thì cất. */
  const dice = (className?: string) => pb.playing && pb.view.dice && (
    <div className={cn("flex gap-2", className)}>
      <Dice n={pb.view.dice[0]} tilt={pb.rolling ? (pb.view.dice[0] * 37) % 50 - 25 : 0} />
      <Dice n={pb.view.dice[1]} tilt={pb.rolling ? (pb.view.dice[1] * 53) % 50 - 25 : 0} />
    </div>
  );
  const opening = pb.opening && <OpeningOrder state={pb.view} me={me} onSkip={pb.skipOpening} />;

  const center = (
    <>
      <p className="font-serif text-[clamp(10px,2.4vw,20px)] font-bold tracking-wide text-frame-gold">Điền Trang Ký</p>
      {dice()}
      <p className="line-clamp-3 max-w-[90%] text-center text-[clamp(8px,1.6vw,13px)] leading-snug opacity-90" aria-hidden>{lines[0]?.text}</p>
    </>
  );

  if (wide) {
    const seats = pb.view.players.map((_, i) => i);
    const half = Math.ceil(seats.length / 2);
    // Hai bên bàn, mỗi bên hai nhà nằm ở góc khung (chỗ trống quanh hình thoi), như sa bàn nhìn chéo.
    const corner = (i: number) => {
      const left = i < half;
      const top = (left ? i : i - half) === 0;
      return cn("absolute z-20", phone ? "w-[min(12rem,25cqw)]" : "w-[min(15rem,22cqw)]", left ? "left-0" : "right-0", top ? "top-0" : "bottom-0");
    };
    const idle = !buttons;
    return (
      <div className="dtk-wide dtk-iso-stage relative grid min-h-0 place-items-center" onClick={dismiss}>
        <div className="dtk-iso">
          <Board state={pb.view} pickable={pickable} selected={selected} marked={new Set(selling)} onTile={tap} iso />
        </div>
        {omenCard}
        <ul aria-label="Các nhà">
          {seats.map((i) => (
            <SeatCard key={i} state={pb.view} seat={i} me={me} timer={!pb.playing && i === seat ? timer : undefined} run={pb.run?.seat === i ? pb.run : undefined} compact={phone} className={corner(i)} />
          ))}
        </ul>
        {/* Bảng lệnh nổi phẳng giữa lòng bàn, không nghiêng theo bàn (Shan 13/12/2026). */}
        {/* Shan 13/12/2026: chỉ hiện bảng khi người xem cần ra lệnh; lượt của máy hay nhà khác chỉ còn xúc xắc và thanh thao tác, thẻ nhà tới lượt sáng lên. */}
        <div className={cn("dtk-iso-panel absolute z-30", idle ? "dtk-iso-panel--idle" : "ui-frame ui-frame--plain")}>
                <div className="flex size-full min-h-0 flex-col items-center gap-2 px-1 py-1 text-center text-on-wood fit-short:gap-1.5 fit-short:p-0">
                  {dice()}
                  <p role="status" aria-live="polite" className={cn("max-w-[34rem] font-semibold", idle && "sr-only")}>{prompt}</p>
                  {status && <div className="text-caption text-on-wood-soft">{status}</div>}
                  {buttons && <div className="flex flex-wrap items-center justify-center gap-2 fit-short:gap-1.5 fit-short:[&_button]:px-2.5">{buttons}</div>}
                </div>
        </div>
        {/* Thông tin ô đang xem: thẻ riêng ở khoảng trống bên phải giữa hai thẻ nhà (Shan 23/12/2026). */}
        {tileCard(cn("absolute top-1/2 z-40 -translate-y-1/2 shadow-lg", phone ? "left-1/2 max-h-full w-[min(19rem,60cqw)] -translate-x-1/2 overflow-y-auto" : "right-0 z-30 w-[min(17rem,24cqw)] min-w-52"))}
        {opening}
        {/* Thao tác phụ ra khỏi bảng lệnh, nằm ở khoảng trống bên trái giữa hai thẻ nhà (Shan 14/12/2026: bảng giữa chỉ còn xúc xắc
            và lệnh lượt). Một hàng nút icon, để thẻ nhà nhiều dãy đất cao lên cũng không bị che (23/12/2026).
            Cửa sổ thấp thì hai thẻ nhà gần chạm nhau, hàng nút dời sang góc trống cạnh thẻ trên. */}
        <div className={cn("absolute left-0 z-20 flex", phone ? "top-[3.75rem] gap-1" : "top-1/2 -translate-y-1/2 gap-2 [@media(max-height:760px)]:top-0 [@media(max-height:760px)]:left-[18rem] [@media(max-height:760px)]:translate-y-0")} role="toolbar" aria-label="Thao tác">
          {/* Vùng chơi điện thoại phủ kín màn, che nút nhà ở đầu trang; ván dở vẫn được giữ. */}
          {phone && (
            <Button variant="secondary" size="icon" title="Về Chiến Trường" aria-label="Về Chiến Trường" onClick={() => go("MENU")}>
              <HomeIcon className="size-5" aria-hidden />
            </Button>
          )}
          <Button variant="secondary" size="icon" title="Nhật ký" aria-label="Nhật ký" aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
            <ScrollTextIcon className="size-5" aria-hidden />
          </Button>
          {toolbar}
        </div>
        <FrameDialog open={logOpen} title="Nhật ký ván" onClose={() => setLogOpen(false)}>
          <LogList lines={lines} />
        </FrameDialog>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-3 lg:flex-row lg:items-start" onClick={dismiss}>
      <div className="relative mx-auto w-full max-w-[min(var(--dtk-narrow-board,100%),46rem)] lg:flex-1">
        <Board state={pb.view} pickable={pickable} selected={selected} marked={new Set(selling)} onTile={tap}
          center={center} />
        {omenCard}
        {opening}
      </div>
      <div className="flex w-full flex-col gap-3 lg:w-80 lg:shrink-0">
        <p role="status" aria-live="polite" className="sr-only">{prompt}</p>
        <section className="ui-frame-inset flex flex-col gap-2 p-3" aria-label="Lượt hiện tại">
          <div className="flex items-start justify-between gap-2">
            <p aria-hidden className="min-w-0 font-semibold text-on-wood">{prompt}</p>
            {/* Máy tính bảng: nút đầu hàng đứng cạnh lời hỏi để không phải cuộn xuống dưới danh sách nhà (Shan 23/12/2026). */}
            {toolbar && <div className="flex shrink-0 gap-2" role="toolbar" aria-label="Thao tác">{toolbar}</div>}
          </div>
          {status && <div className="text-caption text-on-wood-soft">{status}</div>}
          {buttons && <div className="flex flex-wrap gap-2">{buttons}</div>}
        </section>
        {tileCard()}
        <PlayersPanel state={pb.view} me={me} timer={pb.playing ? undefined : timer} run={pb.run ?? undefined} />
        <section className="ui-frame-inset p-3" aria-label="Nhật ký ván">
          <h2 className="mb-1 text-caption font-semibold text-frame-gold">Nhật ký</h2>
          <LogList lines={lines} />
        </section>
      </div>
    </div>
  );
}

/**
 * Đếm tiến độ hai cách thắng ngay của một nhà (Shan 16/12/2026: ván kết thúc mà không rõ ai sắp đủ danh thắng): danh thắng
 * x/4 luôn hiện khi có ít nhất một; cạnh bàn chỉ hiện khi còn thiếu đúng một ô. Thiếu một bước nữa là thắng thì đỏ.
 */
function WinThreats({ state, seat }: { state: DtkState; seat: number }) {
  const scenic = scenicCount(state, seat);
  const sides = SIDE_LANDS.flatMap((lands, k) => (lands.filter((i) => state.plots[i]?.owner === seat).length === lands.length - 1 ? [k] : []));
  if (!scenic && !sides.length) return null;
  const chip = (hot: boolean) => cn("rounded-full px-1.5 py-0.5 text-caption tabular-nums", hot ? "bg-danger-surface font-semibold text-danger ring-1 ring-danger/60" : "bg-black/40 text-on-wood-soft");
  return (
    <span className="flex flex-wrap gap-1">
      {scenic > 0 && <span className={chip(scenic >= SCENIC_TILES.length - 1)} title="Đủ bốn danh thắng là thắng ngay">Danh thắng {scenic}/{SCENIC_TILES.length}</span>}
      {sides.map((k) => <span key={k} className={chip(true)} title="Giữ hết đất một cạnh bàn là thắng ngay">Cạnh {k + 1} thiếu 1 ô</span>)}
    </span>
  );
}

/** Giờ còn lại của lượt (giây), vẽ thành vòng chạy quanh thẻ nhà đang đi (Shan 23/12/2026). */
interface SeatTimer {
  readonly left: number;
  readonly total: number;
}

/** Thẻ một nhà cạnh bàn (từ 1280px): chân dung viền màu nhà, tiền, tài sản, số ô, chấm màu các dãy đất đang giữ. */
function SeatCard({ state, seat, me, timer, run, compact = false, className }: { state: DtkState; seat: number; me?: number; timer?: SeatTimer; run?: PlayRun; /** Điện thoại nằm ngang: chỉ còn chân dung, tên, tiền và số ô. */ compact?: boolean; className?: string }) {
  const pl = state.players[seat]!;
  const active = state.turn === seat && state.phase.k !== "ended";
  const hex = colorHex(colorOf(state, seat));
  const owned = ownedTiles(state, seat);
  if (compact)
    return (
      <li
        className={cn("ui-frame-inset flex items-center gap-2 p-1.5", pl.out && "opacity-50", active && "dtk-seat--active ring-2 ring-frame-gold", className)}
        style={{ borderTop: `3px solid ${hex}`, "--seat": hex } as CSSProperties}
        data-active={active || undefined}
      >
        {run ? <TurnRun key={run.key} ms={run.ms} /> : timer && <TurnRing {...timer} />}
        <span className="shrink-0 rounded-full p-0.5" style={{ background: hex }}>
          <SeatFace state={state} seat={seat} me={me} className="size-8 text-sm" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-tight font-semibold text-on-wood">{me === seat ? "Bạn" : pl.name}{active && <span className="sr-only">, tới lượt</span>}</p>
          <p className="truncate text-caption leading-tight text-on-wood-soft">
            {pl.out ? "Đã phá sản" : <><b className="tabular-nums text-frame-gold">{money(pl.cash)}</b>, {owned.length} ô</>}
          </p>
        </div>
      </li>
    );
  const regions = [...new Set(owned.flatMap((i) => { const t = TILES[i]!; return t.kind === "land" ? [t.region] : []; }))].sort((a, b) => a - b);
  return (
    <li
      className={cn("ui-frame-inset grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 p-2.5 transition-[box-shadow]", pl.out && "opacity-50", active && "dtk-seat--active ring-2 ring-frame-gold", className)}
      style={{ borderTop: `4px solid ${hex}`, "--seat": hex } as CSSProperties}
      data-active={active || undefined}
    >
      {run ? <TurnRun key={run.key} ms={run.ms} /> : timer && <TurnRing {...timer} />}
      <span className="row-span-2 rounded-full p-0.5" style={{ background: hex }}>
        <SeatFace state={state} seat={seat} me={me} className="size-12 text-xl fit-short:size-10" />
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-semibold text-on-wood">
          <span className="truncate">{pl.name}{me === seat ? " (bạn)" : ""}</span>
          {active && <span className="sr-only">, tới lượt</span>}
        </p>
        <p className="text-caption text-on-wood-soft">Hệ {ELEMENT_NAME[pl.element]}, {DTK_COLORS.find((c) => c.id === colorOf(state, seat))!.name.toLowerCase()}</p>
      </div>
      <div className="min-w-0">
        {pl.out ? (
          <p className="text-sm text-on-wood-soft">Đã phá sản</p>
        ) : (
          <p className="text-caption text-on-wood-soft">
            <b className="font-serif text-base tabular-nums text-frame-gold">{money(pl.cash)}</b>, tài sản {money(assetsOf(state, seat))}, {owned.length} ô
            {pl.jail > 0 ? ", đang bị giam" : ""}{pl.blessing ? ", có phúc" : ""}
          </p>
        )}
        {!pl.out && <WinThreats state={state} seat={seat} />}
      </div>
      {!pl.out && regions.length > 0 && (
        <ul className="col-span-2 flex flex-wrap gap-1" aria-label="Dãy đất đang giữ">
          {regions.map((r) => {
            const tiles = REGION_TILES[r]!;
            const have = tiles.filter((i) => state.plots[i]?.owner === seat).length;
            return (
              <li key={r} title={`Dãy ${regionName(r)}: ${have}/${tiles.length} ô${have === tiles.length ? ", hùng cứ" : ""}`} className="flex items-center gap-0.5 rounded-full bg-black/40 px-1.5 py-0.5 text-caption tabular-nums">
                <span aria-hidden className={cn("size-2.5 rounded-full", have === tiles.length && "ring-1 ring-frame-gold")} style={{ background: REGION_COLOR[r] }} />
                {have}/{tiles.length}
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

function PlayersPanel({ state, me, timer, run }: { state: DtkState; me?: number; timer?: SeatTimer; run?: PlayRun }) {
  return (
    <ul className="flex flex-col gap-1.5 sm:max-lg:grid sm:max-lg:grid-cols-2" aria-label="Các nhà">
      {state.players.map((pl, i) => {
        const active = state.turn === i && state.phase.k !== "ended";
        const lands = ownedTiles(state, i).length;
        return (
          <li
            key={i}
            className={cn("ui-frame-inset relative flex items-center gap-2 p-2", active && "ring-2 ring-frame-gold", pl.out && "opacity-50", me === i && "font-semibold")}
            style={{ borderLeft: `4px solid ${colorHex(colorOf(state, i))}` }}
          >
            {run?.seat === i ? <TurnRun key={run.key} ms={run.ms} /> : active && timer && <TurnRing {...timer} />}
            <SeatFace state={state} seat={i} me={me} className="size-8 text-sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-on-wood">{pl.name}{me === i ? " (bạn)" : ""}</p>
              <p className="text-caption text-on-wood-soft">
                {pl.out ? "Đã phá sản" : `${money(pl.cash)}, ${lands} ô, tài sản ${money(assetsOf(state, i))}`}
                {pl.jail > 0 ? ", đang bị giam" : ""}
                {pl.blessing ? ", có phúc" : ""}
              </p>
              {!pl.out && <WinThreats state={state} seat={i} />}
            </div>
            <span className="text-caption text-on-wood-soft sm:max-lg:hidden">{ELEMENT_NAME[pl.element]}, {DTK_COLORS.find((c) => c.id === colorOf(state, i))!.name.toLowerCase()}</span>
          </li>
        );
      })}
    </ul>
  );
}
