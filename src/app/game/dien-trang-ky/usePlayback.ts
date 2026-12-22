"use client";

// Phát lại từng bước của Điền Trang Ký (Shan 27/11: thiếu hoạt ảnh, vừa đổ đã sang lượt sau). Luật chạy xong ngay trong lõi,
// màn này chỉ diễn lại nhật ký mới: xúc xắc lăn rồi dừng, quân nhảy từng ô, dừng một nhịp ở các việc đáng đọc (mua, nộp tô,
// rút quẻ...). Trong lúc diễn, bàn giữ hình trước nước đi (quân và xúc xắc đổi theo khung), nút bấm khóa, máy chờ diễn xong mới đi.
// Tiền, đất và nhà cũng đổi theo từng sự kiện vừa diễn (Shan 16/12/2026: trước đây đợi nhà thứ tư đi xong mới hiện,
// dễ hiểu nhầm); diễn xong thì vẽ thẳng trạng thái thật, nên chỗ ước lượng (quẻ thu mỗi nhà) tự khớp lại.

import { useEffect, useRef, useState } from "react";
import { BOARD_SIZE, type DtkEvent, type DtkState, type Plot } from "@/core/dien-trang-ky";
import { useAudio } from "../audio/AudioProvider";
import type { CueId } from "../audio/cues";
import { eventCue } from "./sounds";

const ROLL_FRAMES = 7;
const ROLL_FRAME_MS = 70;
const AFTER_ROLL_MS = 260;
const HOP_MS = 150;
/** Quân đứng yên ở ô đích một nhịp rồi mới hiện việc xảy ra ở ô đó (Shan 23/12/2026). */
const LAND_MS = 320;
/** Đi xa (đò, quẻ về Hoa Lư) thì nhảy nhanh hơn để cả quãng không quá chừng này. */
const MOVE_MAX_MS = 1500;
const PAUSE_MS = 520;
/** Thẻ quẻ lật ra giữa bàn (Shan 14/12/2026 gửi tranh 18 quẻ): đủ lâu để xem tranh và đọc lời quẻ. */
const OMEN_MS = 2200;
/** Lùi xa (bị giải vào ngục) thì đặt thẳng, không đi lùi cả vòng. */
const BACK_JUMP = 6;

/** Việc đáng dừng một nhịp cho người xem đọc. */
const PAUSE_ON = new Set<DtkEvent["k"]>(["buy", "build", "rent", "buyout", "omen", "pay", "gain", "sell", "out", "jailed", "freed", "disaster", "festival", "freeBuild", "salary", "blessUsed", "monopoly"]);

export interface Playback {
  /** Trạng thái để vẽ bàn: trước nước đi, quân và xúc xắc theo khung đang diễn. */
  readonly view: DtkState;
  /** Đang diễn: khóa nút, máy chờ. */
  readonly playing: boolean;
  /** Xúc xắc đang lăn (vẽ nghiêng, đổi mặt liên tục). */
  readonly rolling: boolean;
  /** Sự kiện cuối đã diễn tới (nhật ký chỉ hiện tới đây). */
  readonly shownN: number;
  /** Quẻ vừa rút, hiện thẻ giữa bàn tới lần đổ xúc xắc kế tiếp hoặc lúc diễn xong. */
  readonly omen: DrawnOmen | null;
}

export interface DrawnOmen {
  readonly id: string;
  readonly seat: number;
  /** Số sự kiện, để thẻ lật lại khi hai lần liền rút cùng quẻ. */
  readonly n: number;
}

/** `cue`: tiếng phát đúng lúc bước này hiện lên (xúc xắc bắt đầu lăn, quân chạm ô, việc mua bán...). */
type Step = { readonly wait: number; readonly apply: (f: Frame) => Frame; readonly cue?: CueId };
interface Frame {
  pos: number[];
  dice: [number, number] | null;
  rolling: boolean;
  shownN: number;
  omen: DrawnOmen | null;
  cash: number[];
  out: boolean[];
  plots: (Plot | null)[];
  /** Người của sự kiện đang diễn (Shan 17/12/2026: dòng "đang đi" phải ghi tên người đó, không phải bạn). */
  actor?: number;
}

/** Đổi tiền, đất, nhà theo một sự kiện đã diễn. */
function settle(f: Frame, e: DtkEvent): Frame {
  const cash = [...f.cash];
  const add = (seat: number, amount: number) => {
    if (cash[seat] !== undefined) cash[seat] += amount;
  };
  const others = () => f.out.flatMap((out, i) => (out || i === e.seat ? [] : [i]));
  let plots = f.plots;
  let out = f.out;
  const setPlot = (tile: number, plot: Plot | null) => {
    plots = plots.map((p, i) => (i === tile ? plot : p));
  };
  switch (e.k) {
    case "salary":
      add(e.seat, e.amount);
      break;
    case "buy":
      add(e.seat, -e.cost);
      setPlot(e.tile, { owner: e.seat, level: e.level });
      break;
    case "build":
      add(e.seat, -e.cost);
      setPlot(e.tile, { ...(plots[e.tile] ?? { owner: e.seat }), level: e.level });
      break;
    case "rent":
      add(e.seat, -e.amount);
      add(e.owner, e.amount);
      break;
    case "buyout":
      add(e.seat, -e.cost);
      add(e.from, e.cost);
      setPlot(e.tile, { ...(plots[e.tile] ?? { level: 0 }), owner: e.seat });
      break;
    case "pay": {
      add(e.seat, -e.amount);
      if (e.reason === "each") {
        const to = others();
        for (const i of to) add(i, Math.floor(e.amount / to.length));
      }
      break;
    }
    case "gain": {
      add(e.seat, e.amount);
      if (e.reason === "each") {
        const from = others();
        for (const i of from) add(i, -Math.floor(e.amount / from.length));
      }
      break;
    }
    case "sell":
      add(e.seat, e.amount);
      setPlot(e.tile, { owner: null, level: 0 });
      break;
    case "freeBuild":
    case "disaster":
      setPlot(e.tile, { ...(plots[e.tile] ?? { owner: null }), level: e.level });
      break;
    case "out":
      if (e.by !== null) add(e.by, Math.max(0, cash[e.seat] ?? 0));
      cash[e.seat] = 0;
      plots = plots.map((p) => (p && p.owner === e.seat ? { owner: null, level: 0 } : p));
      out = out.map((o, i) => o || i === e.seat);
      break;
  }
  return { ...f, cash, plots, out };
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Các bước diễn cho một sự kiện. `face` cho mặt xúc xắc giả lúc lăn (không ảnh hưởng luật). */
function stepsFor(e: DtkEvent, face: () => number, fast: boolean, isMine: (seat: number) => boolean): Step[] {
  const who = "seat" in e && typeof e.seat === "number" ? e.seat : undefined;
  return rawSteps(e, face, fast, isMine).map((st) => (who === undefined ? st : { ...st, apply: (f: Frame) => ({ ...st.apply(f), actor: who }) }));
}

function rawSteps(e: DtkEvent, face: () => number, fast: boolean, isMine: (seat: number) => boolean): Step[] {
  const mark = (f: Frame): Frame => settle({ ...f, shownN: e.n }, e);
  const cue = eventCue(e, isMine) ?? undefined;
  switch (e.k) {
    case "roll": {
      const out: Step[] = [];
      if (!fast) for (let i = 0; i < ROLL_FRAMES; i++) out.push({ wait: ROLL_FRAME_MS, apply: (f) => ({ ...f, dice: [face(), face()], rolling: true, omen: null }), cue: i === 0 ? cue : undefined });
      out.push({ wait: fast ? 120 : AFTER_ROLL_MS, apply: (f) => mark({ ...f, dice: [e.dice[0], e.dice[1]], rolling: false, omen: null }), cue: fast ? cue : undefined });
      return out;
    }
    case "move": {
      const seat = e.seat;
      const dist = e.back ? (e.from - e.to + BOARD_SIZE) % BOARD_SIZE : (e.to - e.from + BOARD_SIZE) % BOARD_SIZE;
      if (fast || dist === 0 || (e.back && dist > BACK_JUMP)) {
        return [{ wait: fast ? 80 : 300 + LAND_MS, apply: (f) => mark({ ...f, pos: f.pos.map((p, i) => (i === seat ? e.to : p)) }), cue: dist === 0 ? undefined : cue }];
      }
      const hop = Math.min(HOP_MS, Math.floor(MOVE_MAX_MS / dist));
      return Array.from({ length: dist }, (_, k) => {
        const at = (e.from + (e.back ? -(k + 1) : k + 1) + BOARD_SIZE) % BOARD_SIZE;
        return { wait: k === dist - 1 ? hop + LAND_MS : hop, apply: (f: Frame) => (k === dist - 1 ? mark : (x: Frame) => x)({ ...f, pos: f.pos.map((p, i) => (i === seat ? at : p)) }), cue };
      });
    }
    case "omen":
      return [{ wait: fast ? 900 : OMEN_MS, apply: (f) => mark({ ...f, omen: { id: e.omen, seat: e.seat, n: e.n } }), cue }];
    default:
      return [{ wait: PAUSE_ON.has(e.k) && !fast ? PAUSE_MS : 0, apply: mark, cue }];
  }
}

/** `isMine`: ghế do người ở máy này điều khiển, để kết ván phát tiếng thắng hay thua. */
export function usePlayback(state: DtkState, isMine: (seat: number) => boolean = () => false): Playback {
  const [base, setBase] = useState(state);
  const [frame, setFrame] = useState<Frame | null>(null);
  /** Sự kiện cuối đã xếp vào hàng diễn. */
  const queuedN = useRef(state.evSeq);
  const queue = useRef<Step[]>([]);
  const cur = useRef<Frame | null>(null);
  const timer = useRef<number | null>(null);
  const target = useRef(state);
  const seed = useRef((state.rng | 1) >>> 0);
  const { play } = useAudio();
  const playRef = useRef(play);
  const mineRef = useRef(isMine);
  useEffect(() => {
    playRef.current = play;
    mineRef.current = isMine;
  }, [play, isMine]);

  useEffect(() => {
    const prev = target.current;
    target.current = state;
    const sameGame = state.evSeq >= queuedN.current && state.players.length === prev.players.length && state.players.every((p, i) => p.name === prev.players[i]?.name);
    const events = sameGame ? state.log.filter((e) => e.n > queuedN.current) : [];
    queuedN.current = state.evSeq;
    if (!events.length) {
      if (!sameGame || timer.current === null) {
        // Ván mới, tải lại, hoặc không có gì để diễn: dừng diễn và vẽ thẳng.
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = null;
        queue.current = [];
        cur.current = null;
        setBase(state);
        setFrame(null);
      }
      return;
    }
    const fast = reducedMotion();
    const face = () => {
      seed.current = (Math.imul(seed.current, 1103515245) + 12345) >>> 0;
      return 1 + ((seed.current >>> 16) % 6);
    };
    for (const e of events) queue.current.push(...stepsFor(e, face, fast, (seat) => mineRef.current(seat)));
    if (!cur.current) {
      cur.current = { pos: prev.players.map((p) => p.pos), dice: prev.dice, rolling: false, shownN: prev.evSeq, omen: null, cash: prev.players.map((p) => p.cash), out: prev.players.map((p) => p.out), plots: prev.plots };
      setBase(prev);
      setFrame(cur.current);
    }
    const tick = () => {
      const step = queue.current.shift();
      if (!step) {
        timer.current = null;
        cur.current = null;
        setBase(target.current);
        setFrame(null);
        return;
      }
      cur.current = step.apply(cur.current!);
      if (step.cue) playRef.current(step.cue);
      setFrame(cur.current);
      timer.current = window.setTimeout(tick, step.wait);
    };
    if (timer.current === null) timer.current = window.setTimeout(tick, 0);
  }, [state]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  if (!frame) return { view: base, playing: false, rolling: false, shownN: base.evSeq, omen: null };
  return {
    view: { ...base, players: base.players.map((p, i) => ({ ...p, pos: frame.pos[i] ?? p.pos, cash: frame.cash[i] ?? p.cash, out: frame.out[i] ?? p.out })), plots: frame.plots, dice: frame.dice, turn: frame.actor ?? base.turn },
    playing: true,
    rolling: frame.rolling,
    shownN: frame.shownN,
    omen: frame.omen,
  };
}
