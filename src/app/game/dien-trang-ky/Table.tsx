"use client";

// Một ván Điền Trang Ký đang chơi: bàn, khung người chơi, nút theo bước hiện tại, nhật ký. Dùng chung cho ván cùng máy
// (trình duyệt tự chạy luật) và ván trên máy chủ (gửi lệnh lên /api/tycoon).

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  BOAT_FARE,
  DTK_COLORS,
  FAIR_RATE,
  colorHex,
  colorOf,
  disasterTargets,
  REGION_TILES,
  JAIL_BAIL,
  JAIL_TRIES,
  SCENIC_RENT,
  SCENIC_TILES,
  SIDE_LANDS,
  LEVEL_NAME,
  MAX_LEVEL_ON_BUY,
  TILES,
  assetsOf,
  buildCostBetween,
  freeLands,
  holdsRegion,
  isScenic,
  levelCap,
  ownedTiles,
  priceOf,
  rentOf,
  scenicCount,
  sellOf,
  type DtkAction,
  type DtkState,
} from "@/core/dien-trang-ky";
import { Button } from "@/components/ui";
import { FrameDialog, TurnRing } from "@/components/game-ui";
import { ScrollTextIcon } from "@/components/ui/icons";
import { DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";
import { PlayerAvatar } from "../AccountContext";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME } from "../battle/labels";
import { Board, REGION_COLOR, Token, regionName } from "./Board";
import { House } from "./House";
import { OmenCard } from "./OmenCard";
import { usePlayback } from "./usePlayback";
import { DTK_RIVAL_INFO } from "./rivals";
import { eventText, money, rentPrompt, tileName } from "./text";

export interface TableProps {
  readonly state: DtkState;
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

function TileInfo({ state, tile }: { state: DtkState; tile: number }) {
  const t = TILES[tile]!;
  if (t.kind === "scenic") {
    const plot = state.plots[tile]!;
    const owner = plot.owner !== null ? state.players[plot.owner]! : null;
    return (
      <p className="text-caption text-on-wood-soft">
        <b className="text-on-wood">{t.name}</b>, danh thắng, giá {money(t.price)}{state.fairs?.includes(tile) ? ", có lễ hội nhỏ" : ""}. Không xây nhà; tô theo số danh thắng cùng chủ ({SCENIC_RENT.slice(1).join(", ")} quan).{" "}
        {owner ? `Của ${owner.name}, giữ ${scenicCount(state, plot.owner!)} danh thắng. Tô hiện tại ${money(rentOf(state, tile))}.` : "Còn trống."}
      </p>
    );
  }
  if (t.kind !== "land") return <p className="text-caption text-on-wood-soft"><b className="text-on-wood">{t.name}</b>. {SPECIAL_HELP[t.kind]}</p>;
  const plot = state.plots[tile]!;
  const owner = plot.owner !== null ? state.players[plot.owner]! : null;
  return (
    <p className="text-caption text-on-wood-soft">
      <b className="text-on-wood">{t.name}</b>, dãy {regionName(t.region)} ({REGION_TILES[t.region]!.length} ô), giá {money(t.price)}.{" "}
      {owner
        ? `Của ${owner.name}, ${LEVEL_NAME[plot.level]}${holdsRegion(state, tile, plot.owner!) ? ", hùng cứ" : ""}. Tô hiện tại ${money(rentOf(state, tile))}.`
        : "Còn trống."}
      {state.fairs?.includes(tile) ? ` Có lễ hội nhỏ suốt ván, tô nhân ${FAIR_RATE.toLocaleString("vi-VN")}.` : ""}
      {(plot.ruin ?? 0) > 0 ? ` Nhà đang sửa sau thiên tai, chưa thu tô (còn ${plot.ruin} lượt).` : ""}
      {state.festival === tile ? " Đang mở Hội Cờ Lau." : ""}
    </p>
  );
}

const SPECIAL_HELP = {
  start: "Đi qua nhận lương vòng.",
  boat: `Trả ${BOAT_FARE} quan tiền đò để tới một ô bất kỳ.`,
  festival: "Mở hội trên một ô đất của mình: tô ô đó gấp đôi tới khi mở hội nơi khác.",
  jail: `Bị giam: mỗi lượt đổ thử, ra đôi thì ra; hoặc nộp ${JAIL_BAIL} quan chuộc ra ngay. Đổ hỏng ${JAIL_TRIES} lần thì cũng được ra.`,
  omen: "Rút một quẻ thời loạn.",
  poll: "Nộp một phần mười tiền mặt.",
  tribute: "Nộp cống theo số bậc nhà đang có.",
  market: "Được mua một ô đất trống bất kỳ theo giá gốc.",
} as const;

export function Table({ state, controls, onAction, busy = false, status, toolbar, me, timer, onPlaying }: TableProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  // Từ 1280px (Shan 13/12/2026): bàn giữa cao bằng khung, các nhà hai bên, lệnh của lượt nằm trong lòng bàn.
  const wide = useMediaQuery(DESKTOP_FIT_QUERY);
  const pb = usePlayback(state, me === undefined ? controls : (seat) => seat === me);
  useEffect(() => onPlaying?.(pb.playing), [pb.playing, onPlaying]);
  const ph = state.phase;
  const seat = state.turn;
  const p = state.players[seat]!;
  const mine = ph.k !== "ended" && controls(seat);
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
      if (ph.k === "raise") mark(selling.includes(i) ? selling.filter((x) => x !== i) : [...selling, i]);
      else onAction({ t: "pick", tile: i });
      setSelected(null);
      return;
    }
    setSelected((cur) => (cur === i ? null : i));
  };

  const recent = useMemo(
    () => state.log.flatMap((e) => (e.n > pb.shownN || (e.k === "move" && !e.back) ? [] : [{ n: e.n, text: eventText(e, state) }])).filter((x) => x.text).slice(-8).reverse(),
    [state, pb.shownN],
  );

  const prompt = (() => {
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
      case "pick":
        if (ph.what === "quake") return "Động đất: chọn một ngôi nhà của nhà khác sáng lên, nhà đó sập một bậc.";
        if (ph.what === "storm") return "Bão lũ: chọn một ngôi nhà của nhà khác sáng lên, nhà đó phải sửa 1 tới 3 lượt, không thu tô.";
        return ph.what === "market" ? "Sở Điền Địa: chọn một ô đất trống sáng lên để mua theo giá gốc." : ph.what === "boat" ? `Bến đò: chọn ô muốn tới (tiền đò ${money(BOAT_FARE)}).` : "Hội Cờ Lau: chọn một ô đất của bạn để mở hội.";
      case "raise":
        return `Cần ${money(ph.amount)}, đang có ${money(p.cash)}. Chọn các ô muốn bán (nửa giá), bán dư cũng được.`;
    }
  })();

  const buttons: ReactNode = (() => {
    if (!mine) return null;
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
        const opts = Array.from({ length: (isScenic(ph.tile) ? 0 : MAX_LEVEL_ON_BUY) + 1 }, (_, l) => ({ l, cost: price + buildCostBetween(ph.tile, 0, l) })).filter((o) => o.cost <= p.cash);
        return (
          <>
            {/* Shan 13/12/2026: chọn bậc bằng tranh nhà kèm giá, bấm là mua luôn bậc đó. Shan 19/12/2026: bỏ tên bậc cho gọn,
                chỉ còn tranh và giá; tên ở nhãn đọc màn hình và chú thích, bậc nhà giải thích trong Hướng dẫn. */}
            <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Mua đất">
              {opts.map((o) => (
                <button
                  key={o.l}
                  type="button"
                  disabled={!can}
                  onClick={() => onAction({ t: "buy", level: o.l })}
                  aria-label={o.l === 0 ? `Mua đất ${money(o.cost)}` : `Mua và dựng ${LEVEL_NAME[o.l]} ${money(o.cost)}`}
                  title={o.l === 0 ? "Chỉ đất" : LEVEL_NAME[o.l]}
                  className="ui-frame-inset flex w-[3.5rem] flex-col items-center gap-0.5 rounded-lg border border-frame-line p-1 text-on-wood transition hover:border-frame-gold-hi disabled:opacity-50"
                >
                  {o.l === 0 ? (
                    <span aria-hidden className="grid size-8 place-items-center">
                      <span className="size-6 rounded-sm border-2 border-black/30" style={{ background: colorHex(colorOf(state, seat)) }} />
                    </span>
                  ) : (
                    <House level={o.l} element={p.element} color={colorHex(colorOf(state, seat))} className="size-8" />
                  )}
                  <span aria-hidden className="text-caption tabular-nums text-frame-gold">{o.cost.toLocaleString("vi-VN")}</span>
                </button>
              ))}
            </div>
            <Button size="sm" variant="secondary" disabled={!can} onClick={() => onAction({ t: "skip" })}>Bỏ qua</Button>
          </>
        );
      }
      case "build": {
        const plot = state.plots[ph.tile]!;
        const cap = levelCap(state, ph.tile, seat);
        const opts = [];
        for (let l = plot.level + 1; l <= cap; l++) {
          const cost = buildCostBetween(ph.tile, plot.level, l);
          if (cost <= p.cash) opts.push({ l, cost });
        }
        return (
          <>
            {opts.map((o) => (
              <Button key={o.l} size="sm" variant="secondary" disabled={!can} onClick={() => onAction({ t: "build", level: o.l })}>
                Lên {LEVEL_NAME[o.l]} {money(o.cost)}
              </Button>
            ))}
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

  const center = (
    <>
      <p className="font-serif text-[clamp(10px,2.4vw,20px)] font-bold tracking-wide text-frame-gold">Điền Trang Ký</p>
      {pb.view.dice && (
        <div className="flex gap-2">
          <Dice n={pb.view.dice[0]} tilt={pb.rolling ? (pb.view.dice[0] * 37) % 50 - 25 : 0} />
          <Dice n={pb.view.dice[1]} tilt={pb.rolling ? (pb.view.dice[1] * 53) % 50 - 25 : 0} />
        </div>
      )}
      <p className="line-clamp-3 max-w-[90%] text-center text-[clamp(8px,1.6vw,13px)] leading-snug opacity-90" aria-hidden>{recent[0]?.text}</p>
    </>
  );

  if (wide) {
    const seats = pb.view.players.map((_, i) => i);
    const half = Math.ceil(seats.length / 2);
    // Hai bên bàn, mỗi bên hai nhà nằm ở góc khung (chỗ trống quanh hình thoi), như sa bàn nhìn chéo.
    const corner = (i: number) => {
      const left = i < half;
      const top = (left ? i : i - half) === 0;
      return cn("absolute z-20 w-[min(15rem,22cqw)]", left ? "left-0" : "right-0", top ? "top-0" : "bottom-0");
    };
    const idle = !buttons && selected === null;
    return (
      <div className="dtk-wide dtk-iso-stage relative grid min-h-0 place-items-center">
        <div className="dtk-iso">
          <Board state={pb.view} pickable={pickable} selected={selected} marked={new Set(selling)} onTile={tap} iso />
        </div>
        {omenCard}
        <ul aria-label="Các nhà">
          {seats.map((i) => (
            <SeatCard key={i} state={pb.view} seat={i} me={me} timer={!pb.playing && i === seat ? timer : undefined} className={corner(i)} />
          ))}
        </ul>
        {/* Bảng lệnh nổi phẳng giữa lòng bàn, không nghiêng theo bàn (Shan 13/12/2026). */}
        {/* Shan 13/12/2026: chỉ hiện bảng khi người xem cần ra lệnh; lượt của máy hay nhà khác chỉ còn xúc xắc và thanh thao tác, thẻ nhà tới lượt sáng lên. */}
        <div className={cn("dtk-iso-panel absolute z-30", idle ? "dtk-iso-panel--idle" : "ui-frame ui-frame--plain")}>
                <div className="flex size-full min-h-0 flex-col items-center gap-2 px-1 py-1 text-center text-on-wood fit-short:gap-1.5 fit-short:p-0">
                  {/* Màn thấp: quân đã tới ô thì cất xúc xắc, nhường chỗ cho lời hỏi và nút (Shan 23/12/2026). */}
                  {pb.view.dice && (
                    <div className={cn("flex gap-2", buttons && ph.k !== "roll" && "fit-short:hidden")}>
                      <Dice n={pb.view.dice[0]} tilt={pb.rolling ? (pb.view.dice[0] * 37) % 50 - 25 : 0} />
                      <Dice n={pb.view.dice[1]} tilt={pb.rolling ? (pb.view.dice[1] * 53) % 50 - 25 : 0} />
                    </div>
                  )}
                  <p role="status" aria-live="polite" className={cn("max-w-[34rem] font-semibold", idle && "sr-only")}>{prompt}</p>
                  {status && <div className="text-caption text-on-wood-soft">{status}</div>}
                  {buttons && <div className="flex flex-wrap items-center justify-center gap-2 fit-short:gap-1.5 fit-short:[&_button]:px-2.5">{buttons}</div>}
                  {selected !== null && <div className="max-w-[34rem]"><TileInfo state={state} tile={selected} /></div>}
                </div>
        </div>
        {/* Thao tác phụ ra khỏi bảng lệnh, nằm ở khoảng trống bên trái giữa hai thẻ nhà (Shan 14/12/2026: bảng giữa chỉ còn xúc xắc
            và lệnh lượt). Một hàng nút icon, để thẻ nhà nhiều dãy đất cao lên cũng không bị che (23/12/2026). */}
        <div className="absolute left-0 top-1/2 z-20 flex -translate-y-1/2 gap-2" role="toolbar" aria-label="Thao tác">
          <Button variant="secondary" size="icon" title="Nhật ký" aria-label="Nhật ký" aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
            <ScrollTextIcon className="size-5" aria-hidden />
          </Button>
          {toolbar}
        </div>
        <FrameDialog open={logOpen} title="Nhật ký ván" onClose={() => setLogOpen(false)} narrow>
          <ol className="flex flex-col gap-1.5 text-caption text-on-wood-soft">
            {recent.map((e) => (
              <li key={e.n}>{e.text}</li>
            ))}
          </ol>
        </FrameDialog>
      </div>
    );
  }

  // Điện thoại (Shan 17/12/2026): lệnh của lượt (mua nhà, nộp tô...) hiện gọn trong lòng bàn, không đè lên các ô; khung
  // bên dưới chỉ còn trạng thái và ô đang xem. Từ 640px giữ khung lệnh cạnh bàn như cũ.
  const phoneCenter = buttons ? (
    <div className="flex size-full min-h-0 flex-col items-center justify-center gap-1.5 overflow-y-auto text-center text-on-wood sm:hidden [&_[role=group]]:gap-1">
      {pb.view.dice && (
        <div className="flex gap-1.5">
          <Dice n={pb.view.dice[0]} tilt={0} />
          <Dice n={pb.view.dice[1]} tilt={0} />
        </div>
      )}
      <p className="text-sm font-semibold leading-snug">{prompt}</p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">{buttons}</div>
    </div>
  ) : null;
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
      <div className="relative mx-auto w-full max-w-[min(100%,46rem)] lg:flex-1">
        <Board state={pb.view} pickable={pickable} selected={selected} marked={new Set(selling)} onTile={tap}
          center={phoneCenter ? <>{phoneCenter}<div className="contents max-sm:hidden">{center}</div></> : center} />
        {omenCard}
      </div>
      <div className="flex w-full flex-col gap-3 lg:w-80 lg:shrink-0">
        <section className="ui-frame-inset flex flex-col gap-2 p-3" aria-label="Lượt hiện tại">
          <p role="status" aria-live="polite" className={cn("font-semibold text-on-wood", phoneCenter && "max-sm:sr-only")}>{prompt}</p>
          {status && <div className="text-caption text-on-wood-soft">{status}</div>}
          {buttons && <div className="flex flex-wrap gap-2 max-sm:hidden">{buttons}</div>}
          {selected !== null && <TileInfo state={state} tile={selected} />}
        </section>
        <PlayersPanel state={pb.view} me={me} timer={pb.playing ? undefined : timer} />
        {toolbar && <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Thao tác">{toolbar}</div>}
        <section className="ui-frame-inset p-3" aria-label="Nhật ký ván">
          <h2 className="mb-1 text-caption font-semibold text-frame-gold">Nhật ký</h2>
          <ol className="flex max-h-48 flex-col gap-1 overflow-y-auto text-caption text-on-wood-soft">
            {recent.map((e) => (
              <li key={e.n}>{e.text}</li>
            ))}
          </ol>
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
function SeatCard({ state, seat, me, timer, className }: { state: DtkState; seat: number; me?: number; timer?: SeatTimer; className?: string }) {
  const pl = state.players[seat]!;
  const info = pl.bot ? DTK_RIVAL_INFO[pl.bot] : null;
  const active = state.turn === seat && state.phase.k !== "ended";
  const hex = colorHex(colorOf(state, seat));
  const owned = ownedTiles(state, seat);
  const regions = [...new Set(owned.flatMap((i) => { const t = TILES[i]!; return t.kind === "land" ? [t.region] : []; }))].sort((a, b) => a - b);
  return (
    <li
      className={cn("ui-frame-inset grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 p-2.5 transition-[box-shadow]", pl.out && "opacity-50", active && "dtk-seat--active ring-2 ring-frame-gold", className)}
      style={{ borderTop: `4px solid ${hex}`, "--seat": hex } as CSSProperties}
      data-active={active || undefined}
    >
      {timer && <TurnRing {...timer} />}
      <span className="row-span-2 rounded-full p-0.5" style={{ background: hex }}>
        {info ? <Portrait id={pl.bot!} element={info.element} profession={info.profession} className="size-12 fit-short:size-10" /> : me === seat ? <PlayerAvatar className="size-12 fit-short:size-10" /> : <Token seat={seat} state={state} className="!size-12 !text-xl fit-short:!size-10" />}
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

function PlayersPanel({ state, me, timer }: { state: DtkState; me?: number; timer?: SeatTimer }) {
  return (
    <ul className="flex flex-col gap-1.5" aria-label="Các nhà">
      {state.players.map((pl, i) => {
        const info = pl.bot ? DTK_RIVAL_INFO[pl.bot] : null;
        const active = state.turn === i && state.phase.k !== "ended";
        const lands = ownedTiles(state, i).length;
        return (
          <li
            key={i}
            className={cn("ui-frame-inset relative flex items-center gap-2 p-2", active && "ring-2 ring-frame-gold", pl.out && "opacity-50", me === i && "font-semibold")}
            style={{ borderLeft: `4px solid ${colorHex(colorOf(state, i))}` }}
          >
            {active && timer && <TurnRing {...timer} />}
            {info ? <Portrait id={pl.bot!} element={info.element} profession={info.profession} className="size-8 shrink-0" /> : me === i ? <PlayerAvatar className="size-8 shrink-0" /> : <Token seat={i} state={state} className="!size-8 !text-sm" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-on-wood">{pl.name}{me === i ? " (bạn)" : ""}</p>
              <p className="text-caption text-on-wood-soft">
                {pl.out ? "Đã phá sản" : `${money(pl.cash)}, ${lands} ô, tài sản ${money(assetsOf(state, i))}`}
                {pl.jail > 0 ? ", đang bị giam" : ""}
                {pl.blessing ? ", có phúc" : ""}
              </p>
              {!pl.out && <WinThreats state={state} seat={i} />}
            </div>
            <span className="text-caption text-on-wood-soft">{ELEMENT_NAME[pl.element]}, {DTK_COLORS.find((c) => c.id === colorOf(state, i))!.name.toLowerCase()}</span>
          </li>
        );
      })}
    </ul>
  );
}
