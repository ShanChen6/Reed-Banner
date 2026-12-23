"use client";

// Sử Lộ: đổ xúc xắc dẫn tướng qua mê cung lịch sử, dừng ở ô nào trả lời câu hỏi ở ô đó; sai thì quay về ô bắt đầu lượt.
// Boss trấn cổng đánh bằng match-3 một chiều. Chơi ngay trên máy, ván dở lưu ở trình duyệt.
// Luật ở src/core/su-lo, thiết kế ở docs/02-game-modes/su-lo/gdd.md.

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { destroyCells, STANDARD_WEIGHTS, swap as boardSwap, type Pos } from "@/core/board";
import { createRng } from "@/core/rng";
import {
  SL_ADVISORS,
  SL_AIDS,
  SL_AID_NAME,
  SL_AID_USE_MAX,
  SL_BOSSES,
  SL_ERAS,
  SL_ERA_NAME,
  SL_LEVELS,
  SL_LEVEL_ORDER,
  SL_LUCK_NAME,
  SL_TRAP_NAME,
  SK_COUNSEL_NEED,
  SK_ENERGY_MAX,
  SK_MORALE_NEED,
  edgeKey,
  eraPlayable,
  newRun,
  questionById,
  reachable,
  skPhaseIndex,
  slAct,
  starsOf,
  trapShown,
  visibleCells,
  type SlAction,
  type SlAid,
  type SlCell,
  type SlEra,
  type SlLevel,
  type SlQuestion,
  type SlReason,
  type SlState,
} from "@/core/su-lo";
import { Button, ChoiceChip } from "@/components/ui";
import { BottomSheet, ModeBanner, ModeScreen, OrnateFrame, StepScreen, SurrenderButton } from "@/components/game-ui";
import { SuLoAidIcon } from "../art/icons";
import { TileArt } from "../art/tiles";
import { destroyFrames, swapFrames, type Frame } from "../battle/animation";
import { frameCue } from "../battle/sounds";
import { useAudio } from "../audio/AudioProvider";
import { cuesForAction, musicFor, SULO_PRELOAD } from "./sounds";
import { readStorage, writeStorage } from "../formation/storage";
import { ModeGuideTabs } from "../ModeGuide";
import { PlayCard } from "../PlayCard";
import { BookOpenIcon, CheckIcon } from "@/components/ui/icons";
import { Portrait } from "../art/portraits";
import { companionById } from "@/core";

const SAVE_KEY = "reed-banner:su-lo:save:v1";
const SETUP_KEY = "reed-banner:su-lo:setup:v1";
const BEST_KEY = "reed-banner:su-lo:best:v1";

const LEVEL_NAME: Record<SlLevel, string> = { de: "Dễ", thuong: "Thường", kho: "Khó" };
const COLOR_NAME = ["", "Lục", "Vàng", "Đỏ"] as const;
const COLOR_FILL = ["", "var(--jade)", "var(--tone-c8923a)", "var(--lacquer)"] as const;

const REASON_TEXT: Record<SlReason, string> = {
  wrongPhase: "Chưa tới bước này.",
  notReachable: "Ô này không tới được với số đã đổ.",
  noAid: "Hết lượt trợ giúp này.",
  aidLimit: `Mỗi mê cung dùng tối đa ${SL_AID_USE_MAX} lần trợ giúp.`,
  aidNotHere: "Trợ giúp này không dùng được lúc này.",
  badValue: "Chọn một số từ 1 tới 6.",
  badAdvisor: "Tướng này không đi cùng bạn.",
  skirmish: "Nước đi không hợp lệ.",
  over: "Ván đã kết thúc.",
};

const freshSeed = () => (Math.random() * 0x100000000) >>> 0;

interface Setup {
  readonly level: SlLevel;
  readonly era: SlEra;
  readonly advisors: readonly string[];
}

const DEFAULT_SETUP: Setup = { level: "de", era: "ngo", advisors: ["dinhBoLinh", "nguyenBac"] };

function readSetup(): Setup {
  try {
    const v = JSON.parse(readStorage(SETUP_KEY) ?? "null") as Partial<Setup> | null;
    if (!v) return DEFAULT_SETUP;
    const level = SL_LEVEL_ORDER.includes(v.level as SlLevel) ? (v.level as SlLevel) : DEFAULT_SETUP.level;
    const era = SL_ERAS.includes(v.era as SlEra) && eraPlayable(v.era as SlEra) ? (v.era as SlEra) : DEFAULT_SETUP.era;
    const advisors = Array.isArray(v.advisors) ? v.advisors.filter((a) => SL_ADVISORS.some((x) => x.id === a)).slice(0, 2) : [];
    return { level, era, advisors: advisors.length === 2 ? advisors : DEFAULT_SETUP.advisors };
  } catch {
    return DEFAULT_SETUP;
  }
}

function readSaved(): SlState | null {
  try {
    const v = JSON.parse(readStorage(SAVE_KEY) ?? "null") as SlState | null;
    if (!v || v.version !== 1 || !SL_LEVEL_ORDER.includes(v.level) || !eraPlayable(v.era)) return null;
    if (!Array.isArray(v.maze?.cells) || v.maze.cells.length !== SL_LEVELS[v.level].cols * SL_LEVELS[v.level].rows) return null;
    if (v.question && !questionById(v.question.id)) return null;
    return v;
  } catch {
    return null;
  }
}

type Best = Partial<Record<string, { stars: number; turns: number }>>;

function readBest(): Best {
  try {
    const v = JSON.parse(readStorage(BEST_KEY) ?? "{}") as Best;
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

// ── Sa bàn ──

const CELL = 64;

/** Tranh nền sa bàn theo thời kỳ: dùng lại bản đồ địa danh của Trận Đồ (public/art/formation/maps). */
const ERA_MAP: Readonly<Record<SlEra, { readonly src: string; readonly place: string }>> = {
  ngo: { src: "/art/formation/maps/bachDang.webp", place: "sông Bạch Đằng" },
  loanSuQuan: { src: "/art/formation/maps/thanhDatCoHao.webp", place: "thành đất của sứ quân" },
  dinh: { src: "/art/formation/maps/hoaLu.webp", place: "kinh thành Hoa Lư" },
  tienLe: { src: "/art/formation/maps/aiChau.webp", place: "đất Ái Châu" },
};

function cellLook(s: SlState, i: number, seen: boolean): { label: string; fill: string; name: string } {
  const c: SlCell = s.maze.cells[i]!;
  if (!seen) return { label: "?", fill: "var(--tone-233042)", name: "chưa thấy (sương)" };
  switch (c.kind) {
    case "start":
      return { label: "Khởi", fill: "var(--wood-hi)", name: "điểm xuất phát" };
    case "exit":
      return { label: "Cổng", fill: "var(--frame-gold)", name: "cổng thành, lối ra" };
    case "boss":
      return { label: "Trấn", fill: "var(--lacquer-lo)", name: `trấn cổng: ${SL_BOSSES[s.era].name}` };
    case "gate":
      return { label: "Ải", fill: "var(--wood-panel)", name: "cửa ải, hai câu liền" };
    case "stele":
      return { label: "Bia", fill: "var(--tone-5e7468)", name: "bia đá, câu đọc hiểu" };
    case "luck":
      return { label: "Lộc", fill: "var(--tone-2e7d4f)", name: `ô may mắn: ${SL_LUCK_NAME[c.luck]}` };
    case "trap":
      if (trapShown(s, i)) return { label: "Bẫy", fill: "var(--tone-8f3324)", name: `bẫy ${SL_TRAP_NAME[c.trap]}` };
      return { label: "", fill: COLOR_FILL[2], name: "câu hỏi Vàng" };
    case "question":
      return { label: "", fill: COLOR_FILL[c.difficulty], name: `câu hỏi ${COLOR_NAME[c.difficulty]}` };
  }
}

function MazeBoard({ s, onMove }: { s: SlState; onMove: (to: number) => void }) {
  const { cols, rows, edges } = s.maze;
  const seen = useMemo(() => visibleCells(s), [s]);
  const targets = useMemo(() => (s.phase === "move" ? reachable(s) : new Map<number, number[]>()), [s]);
  const [hover, setHover] = useState<number | null>(null);
  const path = hover !== null ? targets.get(hover) ?? [] : [];
  const center = (i: number) => [(i % cols) * CELL + CELL / 2, Math.floor(i / cols) * CELL + CELL / 2] as const;
  const pathKeys = new Set(path.map((v, k) => edgeKey(k === 0 ? s.pos : path[k - 1]!, v)));
  const map = ERA_MAP[s.era];
  const W = cols * CELL;
  const H = rows * CELL;
  const clip = `sl-map-${s.era}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="sl-map h-auto w-full select-none rounded-xl shadow-2xl ring-2 ring-frame-line"
      role="group"
      aria-label={`Sa bàn mê cung ${rows} hàng ${cols} cột, bản đồ ${map.place}`}
    >
      <defs>
        <clipPath id={clip}>
          <rect width={W} height={H} rx={10} />
        </clipPath>
        <radialGradient id={`${clip}-v`} cx="50%" cy="50%" r="75%">
          <stop offset="0.55" stopColor="#120a05" stopOpacity="0.2" />
          <stop offset="1" stopColor="#120a05" stopOpacity="0.75" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clip})`} aria-hidden>
        <rect width={W} height={H} fill="var(--wood-inset)" />
        <image href={map.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
        {/* Phủ tối và viền tối để ô, đường trên bản đồ vẫn rõ. */}
        <rect width={W} height={H} fill="#1a0f08" opacity={0.3} />
        <rect width={W} height={H} fill={`url(#${clip}-v)`} />
      </g>
      {/* Lối mòn: một vệt đất sẫm dưới mỗi đường đi đã thấy. */}
      {edges.map((e) => {
        if (!seen[e.a] && !seen[e.b]) return null;
        const [x1, y1] = center(e.a);
        const [x2, y2] = center(e.b);
        return <line key={`road-${edgeKey(e.a, e.b)}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2a1a0e" strokeOpacity={0.65} strokeWidth={10} strokeLinecap="round" />;
      })}
      {edges.map((e) => {
        const key = edgeKey(e.a, e.b);
        const [x1, y1] = center(e.a);
        const [x2, y2] = center(e.b);
        const locked = e.locked && !s.unlocked.includes(key);
        const blocked = s.blocked.some((b) => b.key === key && b.until > s.turns);
        const hidden = !seen[e.a] && !seen[e.b];
        return (
          <line
            key={key}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={pathKeys.has(key) ? "var(--frame-gold-hi)" : blocked ? "var(--danger)" : hidden ? "var(--tone-5b3a22)" : "var(--tone-a77c38)"}
            strokeWidth={pathKeys.has(key) ? 8 : 5}
            strokeDasharray={locked ? "6 7" : blocked ? "3 5" : undefined}
            strokeLinecap="round"
            opacity={locked ? 0.75 : 1}
          />
        );
      })}
      {s.maze.cells.map((_, i) => {
        const [cx, cy] = center(i);
        const look = cellLook(s, i, seen[i]!);
        const target = targets.has(i);
        const here = s.pos === i;
        const cleared = s.cleared[i] && s.maze.cells[i]!.kind !== "start";
        const where = `Hàng ${Math.floor(i / cols) + 1}, cột ${(i % cols) + 1}`;
        return (
          <g
            key={i}
            role={target ? "button" : "img"}
            tabIndex={target ? 0 : -1}
            aria-label={`${where}: ${look.name}${cleared ? ", đã thông" : ""}${here ? ", tướng đang ở đây" : ""}${target ? `, đi ${targets.get(i)!.length} bước` : ""}`}
            onClick={target ? () => onMove(i) : undefined}
            onKeyDown={target ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onMove(i)) : undefined}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover((h) => (h === i ? null : h))}
            onFocus={() => setHover(i)}
            onBlur={() => setHover((h) => (h === i ? null : h))}
            className={target ? "cursor-pointer outline-none" : ""}
          >
            <rect
              x={cx - 18}
              y={cy - 18}
              width={36}
              height={36}
              rx={8}
              fill={look.fill}
              opacity={seen[i] ? (cleared ? 0.7 : 1) : 0.88}
              stroke={target ? "var(--frame-gold-hi)" : "var(--tone-2a1b12)"}
              strokeWidth={target ? (hover === i ? 5 : 3.5) : 1.5}
            />
            {look.label && !here && (
              <text x={cx} y={cy + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--paper-hi)" style={{ pointerEvents: "none" }}>
                {look.label}
              </text>
            )}
            {cleared && !here && (
              <path d={`M${cx + 6} ${cy - 15}v13M${cx + 6} ${cy - 15}l9 3.5-9 3.5`} stroke="var(--paper-hi)" strokeWidth={2} fill="var(--lacquer)" style={{ pointerEvents: "none" }} />
            )}
            {here && (
              <g style={{ pointerEvents: "none" }}>
                <circle cx={cx} cy={cy} r={15} fill="var(--lacquer)" stroke="var(--frame-gold-hi)" strokeWidth={3} />
                <path d={`M${cx - 4} ${cy + 9}V${cy - 10}M${cx - 4} ${cy - 10}l12 4-12 5`} stroke="var(--frame-gold-hi)" strokeWidth={2.4} strokeLinejoin="round" fill="var(--frame-gold-hi)" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ── Câu hỏi ──

function QuestionCard({
  q,
  hidden,
  hint,
  title,
  seconds,
  onAnswer,
  aside,
}: {
  q: SlQuestion;
  hidden: readonly number[];
  hint: string | null;
  title: string;
  seconds: number | null;
  onAnswer: (a: number | readonly number[] | null) => void;
  /** Nút cạnh tên câu hỏi khi câu nằm sẵn trong khung cột phải: không vẽ thêm khung, chữ và nút gọn lại cho vừa cột. */
  aside?: ReactNode;
}) {
  const bare = aside !== undefined;
  const [left, setLeft] = useState(seconds);
  const [order, setOrder] = useState<number[]>([]);
  const [match, setMatch] = useState<(number | null)[]>(() => q.options.map(() => null));

  useEffect(() => {
    if (seconds === null) return;
    const id = window.setInterval(() => {
      setLeft((v) => {
        if (v === null || document.hidden) return v;
        if (v <= 1) {
          window.clearInterval(id);
          onAnswer(null);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [seconds, onAnswer]);

  const single = typeof q.answer === "number";
  return (
    <section className={cn("flex w-full flex-1 flex-col", bare ? "gap-2.5" : "ui-frame gap-3 p-4")} aria-label="Câu hỏi" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <h2 className="ui-title-on-wood mr-auto font-bold">{title}</h2>
        {left !== null && (
          <span className={`tabular-nums font-bold ${left <= 5 ? "text-lacquer-hi" : "text-title-on-wood"}`} aria-label={`Còn ${left} giây`}>
            {left}s
          </span>
        )}
        {aside}
      </div>
      {q.passage && <blockquote className={cn("ui-frame-inset border-l-4 border-frame-gold italic", bare ? "px-3 py-2 text-sm leading-snug" : "p-3 text-[15px]")}>{q.passage}</blockquote>}
      <p className={cn("font-semibold", bare ? "text-base leading-snug" : "text-[17px]")}>{q.prompt}</p>
      {single && (
        <div className={cn("grid", bare ? "gap-1.5" : "gap-2 sm:grid-cols-2")}>
          {q.options.map((o, i) =>
            hidden.includes(i) ? null : (
              <Button key={i} variant="secondary" className={cn("justify-start text-left whitespace-normal", bare && "px-3 py-1.5 text-[15px] leading-snug")} onClick={() => onAnswer(i)}>
                {o}
              </Button>
            ),
          )}
        </div>
      )}
      {q.kind === "order" && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-on-wood-soft">Chạm lần lượt từ sớm tới muộn. Chạm lại để bỏ.</p>
          <div className={bare ? "grid gap-1.5" : "flex flex-wrap gap-2"}>
            {q.options.map((o, i) => {
              const at = order.indexOf(i);
              return (
                <ChoiceChip key={i} size="md" selected={at >= 0} className={bare ? "justify-start text-left" : undefined} onClick={() => setOrder(at >= 0 ? order.slice(0, at) : [...order, i])}>
                  {at >= 0 ? `${at + 1}. ` : ""}
                  {o}
                </ChoiceChip>
              );
            })}
          </div>
          <Button disabled={order.length !== q.options.length} onClick={() => onAnswer(order)}>
            Chốt thứ tự
          </Button>
        </div>
      )}
      {q.kind === "match" && (
        <div className="flex flex-col gap-2">
          {q.options.map((o, i) => (
            <div key={i} className={bare ? "grid auto-cols-fr grid-flow-col gap-1.5" : "flex flex-wrap items-center gap-2"}>
              <span className={cn("font-semibold", bare ? "row-start-1 text-[15px] whitespace-nowrap" : "min-w-36")}>{o}</span>
              {(q.matchWith ?? []).map((m, j) => (
                <ChoiceChip key={j} size="sm" selected={match[i] === j} className={bare ? "row-start-2 min-w-0 justify-center px-1 leading-tight" : undefined} onClick={() => setMatch(match.map((x, k) => (k === i ? j : x === j ? null : x)))}>
                  {m}
                </ChoiceChip>
              ))}
            </div>
          ))}
          <Button disabled={match.some((x) => x === null)} onClick={() => onAnswer(match as number[])}>
            Chốt cách nối
          </Button>
        </div>
      )}
      {hint && <p className="text-sm text-title-on-wood">{hint}</p>}
    </section>
  );
}

// ── Giao tranh ──

/**
 * Giao tranh ở cổng. Màn rộng tách hai phần (`children` đặt chỗ): bàn cờ một mình chiếm cột trái, thông tin và lệnh sang cột phải
 * (Shan 24/12/2026: thông tin tướng giữ cổng đứng trên bàn làm bàn nhỏ). Điện thoại không truyền `children`, xếp dọc.
 */
function Skirmish({ s, act, children }: { s: SlState; act: (a: SlAction) => boolean; children?: (board: ReactNode, info: ReactNode) => ReactNode }) {
  const sk = s.skirmish!;
  const boss = SL_BOSSES[s.era];
  const [sel, setSel] = useState<Pos | null>(null);
  const [stratagem, setStratagem] = useState(false);
  const phase = skPhaseIndex(sk);
  // Hoạt ảnh nước vừa đi, cùng tốc độ với trận thường (battle/animation.ts): bàn hiện theo khung, đi hết khung mới
  // nhận nước kế. Luật đã áp ngay ở `act`; khung chỉ dựng lại từ cùng hạt giống nên khớp đúng bàn sau nước đi.
  const [anim, setAnim] = useState<{ readonly frames: readonly Frame[]; readonly i: number; readonly id: number } | null>(null);
  const frame = anim?.frames[anim.i];
  const { play: playSound } = useAudio();
  useEffect(() => {
    if (!anim || !frame) return;
    const id = window.setTimeout(() => setAnim((a) => (a && a.id === anim.id ? (a.i + 1 < a.frames.length ? { ...a, i: a.i + 1 } : null) : a)), frame.ms);
    return () => window.clearTimeout(id);
  }, [anim, frame]);
  // Tiếng ghép ô phát đúng lúc khung bắt đầu, như trận thường (battle/sounds.ts).
  useEffect(() => {
    const c = frameCue(frame?.sound);
    if (c) playSound(c.id, { rate: c.rate });
  }, [frame, playSound]);
  const play = (frames: readonly Frame[]) => {
    if (frames.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Không chạy hoạt ảnh thì vẫn nghe một tiếng cho nước đi (đổi ô, đổi sai hoặc ghép).
      const c = frames.map((f) => frameCue(f.sound)).find((x) => x !== null);
      if (c) playSound(c.id, { rate: c.rate });
      return;
    }
    setAnim((a) => ({ frames, i: 0, id: (a?.id ?? 0) + 1 }));
  };
  const board = frame?.board ?? sk.board;
  const locked = s.phase !== "skirmish" || anim !== null;

  const press = (p: Pos) => {
    if (locked) return;
    if (stratagem) {
      const before = sk.board;
      const cells = Array.from({ length: before.cols }, (_, col) => ({ row: p.row, col }));
      const r = destroyCells(before, cells, createRng(sk.rng), STANDARD_WEIGHTS);
      if (act({ type: "skirmish", action: { type: "stratagem", row: p.row } })) {
        setStratagem(false);
        play(destroyFrames(before, r.steps));
      }
      return;
    }
    if (!sel) return setSel(p);
    if (sel.row === p.row && sel.col === p.col) return setSel(null);
    if (Math.abs(sel.row - p.row) + Math.abs(sel.col - p.col) !== 1) return setSel(p);
    const before = sk.board;
    const r = boardSwap(before, sel, p, createRng(sk.rng), STANDARD_WEIGHTS);
    const from = sel;
    act({ type: "skirmish", action: { type: "swap", from, to: p } });
    play(swapFrames(before, from, p, r.valid ? r.steps : null));
    setSel(null);
  };

  const meter = (label: string, v: number, max: number, color: string) => (
    <div className="flex min-w-24 flex-1 flex-col gap-1">
      <span className="text-caption text-on-wood-soft">
        {label} {v}/{max}
      </span>
      <div className="h-2 overflow-hidden rounded-lg bg-wood-inset">
        <div className="h-full" style={{ width: `${Math.min(100, (v / max) * 100)}%`, background: color }} />
      </div>
    </div>
  );

  const info = (
      <div className={cn("flex w-full flex-col gap-2", !children && "ui-frame p-3")}>
        <h2 className="ui-title-on-wood font-bold">{boss.name}</h2>
        <p className="text-sm">{boss.phases[phase]}</p>
        <p className="text-sm italic text-on-wood-soft">“{boss.lines[phase]}” (lời game)</p>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold">
            Thành lực {sk.hp}/{sk.maxHp}, còn {sk.movesLeft} nước{sk.lastDamage > 0 ? `, vừa gây ${sk.lastDamage}` : ""}
          </span>
          <div className="h-3 overflow-hidden rounded-lg bg-wood-inset">
            <div className="h-full bg-lacquer transition-[width]" style={{ width: `${(sk.hp / sk.maxHp) * 100}%` }} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {meter(sk.moraleArmed ? "Sĩ khí (nước kế ×1.5)" : "Sĩ khí", sk.morale, SK_MORALE_NEED, "var(--stat-rage)")}
          {meter("Mưu", sk.counsel, SK_COUNSEL_NEED, "var(--info)")}
          {meter("Kế sách", sk.energy, SK_ENERGY_MAX, "var(--stat-energy)")}
        </div>
      </div>
  );
  const grid = (
      <div className="ui-frame-inset w-fit p-1 sm:p-2">
        <div
          role="grid"
          aria-label="Bàn giao tranh"
          className="sl-sk-grid grid"
          style={{ "--sk-cols": board.cols, "--sk-rows": board.rows } as React.CSSProperties}
        >
          {board.cells.map((t, i) => {
            const p = { row: Math.floor(i / board.cols), col: i % board.cols };
            const cellAnim = frame?.anims[i];
            const picked = sel?.row === p.row && sel.col === p.col;
            return (
              <div role="gridcell" key={cellAnim ? `${anim!.id}-${anim!.i}-${i}` : i} className="contents">
                <button
                  type="button"
                  aria-label={`Hàng ${p.row + 1}, cột ${p.col + 1}${t ? `: ${t.kind}` : ""}`}
                  aria-pressed={picked}
                  disabled={locked}
                  onClick={() => press(p)}
                  className={`relative aspect-square p-0.5 disabled:cursor-default ${picked ? "rounded-lg ring-2 ring-frame-gold-hi" : ""} ${stratagem && sel === null ? "hover:bg-lacquer/40" : ""}`}
                >
                  {t && (
                    <span
                      className={`absolute inset-0.5 flex ${cellAnim ? `tile-anim tile-anim-${cellAnim.kind}` : ""}`}
                      style={cellAnim ? ({ "--dx": cellAnim.dx, "--dy": cellAnim.dy, animationDuration: `${frame!.ms}ms` } as React.CSSProperties) : undefined}
                    >
                      <TileArt kind={t.kind} special={t.special} className="size-full" />
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
  );
  const commands = (
      <div className={cn("flex flex-wrap gap-2", children ? "flex-col" : "justify-center")}>
        <Button variant={stratagem ? "primary" : "secondary"} disabled={locked || sk.energy < SK_ENERGY_MAX} aria-pressed={stratagem} onClick={() => setStratagem((v) => !v)}>
          {stratagem ? "Chọn hàng để phá" : "Kế sách: phá một hàng"}
        </Button>
        <Button variant="secondary" disabled={locked} onClick={() => act({ type: "retreat" })}>
          Rút quân
        </Button>
      </div>
  );
  if (children) return children(grid, <>{info}{commands}</>);
  return (
    <section className="sl-skirmish flex w-full flex-col items-center gap-3" aria-label="Giao tranh">
      {info}
      {grid}
      {commands}
    </section>
  );
}

// ── Màn chọn mê cung ──

/** Lời ngắn cho từng bậc: cỡ sa bàn, sương, giờ mỗi câu, mốc lượt ★★. */
function levelNotes(lv: SlLevel): string[] {
  const c = SL_LEVELS[lv];
  return [
    `Sa bàn ${c.cols}×${c.rows}`,
    c.fog === null ? "Không sương" : "Sương che ô ở xa",
    c.questionSeconds ? `${c.questionSeconds} giây mỗi câu` : "Không tính giờ",
    `Mốc ★★: ${c.starTurns} lượt`,
  ];
}

function bestText(b: { stars: number; turns: number } | undefined): string {
  return b ? `${"★".repeat(b.stars)}${"☆".repeat(3 - b.stars)} ${b.turns} lượt` : "Chưa thoát";
}

/** Màn riêng trước khi vào ván: chọn mê cung (thời kỳ), độ khó và hai tướng đi cùng. Đã vào ván thì chỉ Đầu hàng mới về lại đây. */
function MazePicker({ setup, best, onChange, onStart }: { setup: Setup; best: Best; onChange: (s: Setup) => void; onStart: () => void }) {
  const toggleAdvisor = (id: string) => {
    const on = setup.advisors.includes(id);
    onChange({ ...setup, advisors: on ? setup.advisors.filter((x) => x !== id) : [...setup.advisors, id].slice(-2) });
  };
  const ready = setup.advisors.length === 2;
  // Điện thoại (Shan 16/12/2026, "bảng trượt gộp một lần"): màn đầu là bốn mê cung; bấm một mê cung mở một bảng trượt
  // gộp độ khó, hai tướng đi cùng và nút Lên đường.
  const phone = useMediaQuery(PHONE_QUERY);
  const [sheet, setSheet] = useState(false);
  const summary = (
    <>
      <span className="font-bold text-title-on-wood">{SL_ERA_NAME[setup.era]}</span>, {LEVEL_NAME[setup.level]}
      {ready ? `, đi cùng ${setup.advisors.map((id) => SL_ADVISORS.find((x) => x.id === id)?.name).join(" và ")}` : ". Chọn đủ hai tướng đi cùng để lên đường."}
    </>
  );
  const levelFrame = (
        <OrnateFrame aria-labelledby="sl-pick-level" className="flex flex-col gap-3">
          <h2 id="sl-pick-level" className="ui-title-on-wood text-lg font-bold">
            Độ khó
          </h2>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Độ khó">
            {SL_LEVEL_ORDER.map((lv) => {
              const on = setup.level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  title={levelNotes(lv).join(", ")}
                  onClick={() => onChange({ ...setup, level: lv })}
                  className={`ui-frame-inset flex flex-col gap-1 rounded-lg border-2 p-2 text-left sm:p-3 transition ${on ? "border-frame-gold-hi" : "border-transparent hover:border-frame-gold"}`}
                >
                  <span className={`font-bold ${on ? "text-frame-gold-hi" : "text-title-on-wood"}`}>{LEVEL_NAME[lv]}</span>
                  {/* Màn thấp (gọn): chỉ cỡ sa bàn và mốc lượt; sương, giờ đọc khi rê chuột và ở Hướng dẫn. */}
                  {levelNotes(lv).map((t, k) => (
                    <span key={t} className={`text-caption text-on-wood-soft ${k === 1 || k === 2 ? "fit-short:hidden" : ""}`}>
                      {t}
                    </span>
                  ))}
                </button>
              );
            })}
          </div>
        </OrnateFrame>
  );
  const advisorFrame = (
        <OrnateFrame aria-labelledby="sl-pick-advisors" className="flex flex-col gap-3 xl:flex-1 tab-land:gap-2">
          <h2 id="sl-pick-advisors" className="ui-title-on-wood text-lg font-bold">
            Hai tướng đi cùng <span className="text-sm font-normal text-on-wood-soft">– đã chọn {setup.advisors.length}/2<span className="fit-short:hidden">, dùng cho trợ giúp Hỏi tướng</span></span>
          </h2>
          {/* Shan 13/12/2026: chọn tướng bằng chân dung tròn cho gọn; tên đọc ở nhãn, khi rê chuột và ở dòng tóm tắt. */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-2 tab-land:grid-cols-6 tab-land:gap-1" role="group" aria-label="Tướng đi cùng">
            {SL_ADVISORS.map((a) => {
              const on = setup.advisors.includes(a.id);
              const hero = companionById(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={a.name}
                  title={a.name}
                  onClick={() => toggleAdvisor(a.id)}
                  className={`relative grid place-items-center rounded-full p-0.5 transition ${on ? "ring-2 ring-frame-gold-hi" : "opacity-75 hover:opacity-100"}`}
                >
                  <Portrait id={a.id} element={hero?.element ?? "hoa"} profession={hero?.profession ?? "tuongSi"} className="size-12 tab-land:size-11" />
                  {on && (
                    <span aria-hidden className="absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-frame-gold-hi text-ink">
                      <CheckIcon className="size-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </OrnateFrame>
  );
  return (
    // Từ 1280px (Shan 13/12/2026): hai cột vừa khung, trái bốn mê cung 2×2, phải độ khó, tướng đi cùng và nút Lên đường.
    <div data-phone-fit={phone || undefined} className="sl-picker flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-rows-[minmax(0,1fr)_auto]">
      <OrnateFrame aria-labelledby="sl-pick-era" className="flex flex-col gap-3 xl:min-h-0">
        <h2 id="sl-pick-era" className="ui-title-on-wood text-lg font-bold">
          Chọn mê cung
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:min-h-0 xl:flex-1 xl:grid-rows-2" role="radiogroup" aria-label="Mê cung">
          {SL_ERAS.map((era) => {
            const open = eraPlayable(era);
            const on = setup.era === era;
            return (
              <button
                key={era}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={!open}
                onClick={() => { onChange({ ...setup, era }); if (phone) setSheet(true); }}
                className={`group relative flex flex-col overflow-hidden rounded-lg border-2 text-left transition ${
                  on ? "border-frame-gold-hi shadow-[0_0_0_3px_color-mix(in_srgb,var(--frame-gold)_35%,transparent)]" : "border-frame-line hover:border-frame-gold"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <span className="relative block aspect-[16/9] w-full overflow-hidden bg-wood-inset xl:aspect-auto xl:min-h-0 xl:flex-1">
                  {/* eslint-disable-next-line @next/next/no-img-element -- tranh bản đồ tĩnh, cùng tệp với nền sa bàn */}
                  <img
                    src={ERA_MAP[era].src}
                    alt=""
                    draggable={false}
                    className={`size-full object-cover transition-transform duration-300 ${open ? "group-hover:scale-105" : "grayscale"}`}
                  />
                  {!open && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/70 font-bold text-paper-hi">Chờ nguồn sử</span>
                  )}
                  {on && (
                    <span className="absolute top-2 right-2 rounded-full bg-lacquer px-2 py-0.5 text-caption font-bold text-paper-hi ring-1 ring-frame-gold-hi">
                      Đã chọn
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col gap-1 bg-wood-lo/80 p-2 sm:p-3 xl:flex-none">
                  <span className="font-bold text-title-on-wood">{SL_ERA_NAME[era]}</span>
                  <span className="text-sm text-on-wood-soft max-sm:hidden">Trấn cổng: {SL_BOSSES[era].name}</span>
                  {open && (
                    <span className="text-caption text-on-wood-soft max-sm:hidden">
                      Tốt nhất ({LEVEL_NAME[setup.level]}): <span className="text-frame-gold">{bestText(best[`${era}:${setup.level}`])}</span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </OrnateFrame>

      {phone ? (
        <>
          <div className="ui-action-bar flex items-center gap-3">
            <p className="min-w-0 flex-1 text-sm"><span className="font-bold text-title-on-wood">{SL_ERA_NAME[setup.era]}</span>, {LEVEL_NAME[setup.level]}</p>
            <Button className="min-h-11 shrink-0" aria-haspopup="dialog" onClick={() => setSheet(true)}>Chuẩn bị</Button>
          </div>
          <BottomSheet open={sheet} onClose={() => setSheet(false)} title={`Mê cung ${SL_ERA_NAME[setup.era]}`}
            footer={
              <div className="flex items-center gap-3">
                <p className="min-w-0 flex-1 text-sm text-on-wood-soft">{ready ? "Đã đủ hai tướng đi cùng." : `Chọn thêm ${2 - setup.advisors.length} tướng đi cùng.`}</p>
                <Button disabled={!ready} onClick={() => { setSheet(false); onStart(); }} className="min-h-11 shrink-0">Lên đường</Button>
              </div>
            }>
            <div className="flex flex-col gap-4">
              {levelFrame}
              {advisorFrame}
            </div>
          </BottomSheet>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-4 xl:min-h-0">
            <div className="grid items-start gap-4 lg:grid-cols-2 xl:flex xl:flex-1 xl:flex-col xl:items-stretch">
              {levelFrame}
              {advisorFrame}
            </div>
          </div>
          <div className="ui-frame ui-frame--plain flex flex-wrap items-center justify-between gap-3 p-4 xl:col-span-2 xl:py-3 xl:pr-16">
            <p className="text-[15px]">{summary}</p>
            <Button size="lg" disabled={!ready} onClick={onStart}>
              Lên đường
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

// ── Màn chính ──

export default function SuLoScreen() {
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP);
  const [game, setGame] = useState<SlState | null>(null);
  const [best, setBest] = useState<Best>({});
  const [message, setMessage] = useState("");
  const [fastPick, setFastPick] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  /** Điện thoại: ván chơi là màn toàn phần; bấm quay lại thì thu về bố cục thường (có nút mở lại). */
  const [stepHidden, setStepHidden] = useState(false);
  /** Câu hỏi bật lên ở bảng trượt; đóng bảng thì còn nút "Trả lời câu hỏi" ở thanh đáy. Mỗi câu mới tự mở lại. */
  const [questionHiddenFor, setQuestionHiddenFor] = useState<string | null>(null);
  const [aidSheet, setAidSheet] = useState(false);
  const { play: playSound, preload, playMusic, stopMusic } = useAudio();
  const music = musicFor(game);

  useEffect(() => preload(SULO_PRELOAD), [preload]);
  useEffect(() => playMusic(music), [music, playMusic]);
  useEffect(() => () => stopMusic(600), [stopMusic]);

  /* eslint-disable react-hooks/set-state-in-effect -- đọc kho trình duyệt chỉ có ở client */
  useEffect(() => {
    setSetup(readSetup());
    setBest(readBest());
    setGame(readSaved());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (game) writeStorage(SAVE_KEY, JSON.stringify(game));
  }, [game]);

  const changeSetup = (next: Setup) => {
    setSetup(next);
    writeStorage(SETUP_KEY, JSON.stringify(next));
  };

  const start = () => {
    setGame(newRun(setup.level, setup.era, freshSeed(), setup.advisors));
    setMessage("");
    setFastPick(false);
  };

  const act = useCallback(
    (a: SlAction): boolean => {
      if (!game) return false;
      const r = slAct(game, a);
      if (!r.ok) {
        setMessage(REASON_TEXT[r.reason]);
        return false;
      }
      setMessage("");
      setGame(r.state);
      // Tiếng của nước đi trước, tiếng kết quả theo sau một nhịp ngắn để không chồng lên nhau.
      cuesForAction(game, r.state, a).forEach((id, i) => (i === 0 ? playSound(id) : window.setTimeout(() => playSound(id), 220 * i)));
      if (r.state.phase === "won" && game.phase !== "won") {
        const key = `${r.state.era}:${r.state.level}`;
        const stars = starsOf(r.state);
        const prev = best[key];
        if (!prev || stars > prev.stars || (stars === prev.stars && r.state.turns < prev.turns)) {
          const next = { ...best, [key]: { stars, turns: r.state.turns } };
          setBest(next);
          writeStorage(BEST_KEY, JSON.stringify(next));
        }
      }
      return true;
    },
    [game, best, playSound],
  );

  const onAnswer = useCallback((answer: number | readonly number[] | null) => act({ type: "answer", answer }), [act]);
  const askAid = (aid: SlAid, extra?: { value?: number; advisor?: string }) => act({ type: "aid", aid, ...extra });

  const q = game?.question ? questionById(game.question.id) : undefined;
  const lastQ = game?.event.questionId ? questionById(game.event.questionId) : undefined;
  const cfg = game ? SL_LEVELS[game.level] : SL_LEVELS[setup.level];
  const questionTitle = (() => {
    if (!game?.question) return "";
    if (game.question.forCounsel) return "Quân sư hiến kế";
    const c = game.maze.cells[game.question.cell]!;
    if (c.kind === "gate") return game.question.chainLeft > 0 ? "Cửa ải, câu 1/2" : "Cửa ải, câu 2/2";
    if (c.kind === "stele") return "Bia đá";
    if (c.kind === "trap") return trapShown(game, game.question.cell) ? `Gỡ bẫy ${SL_TRAP_NAME[c.trap]}` : "Câu hỏi Vàng";
    if (c.kind === "luck") return SL_LUCK_NAME[c.luck];
    if (c.kind === "question") return `Câu hỏi ${COLOR_NAME[c.difficulty]}`;
    return "Câu hỏi";
  })();

  const surrender = () => {
    // Bỏ ván: xóa ván dở trên trình duyệt rồi về màn chọn mê cung.
    writeStorage(SAVE_KEY, null);
    setGame(null);
    setMessage("");
    setFastPick(false);
  };

  const surrenderButton = <SurrenderButton consequence="Ván dở sẽ mất, bạn quay về màn chọn mê cung." onConfirm={surrender} />;

  const playing = game !== null && game.phase !== "won";

  const questionKey = game?.question ? `${game.question.id}:${game.question.chainLeft}:${game.asked.length}` : null;
  /** Trợ giúp dùng khi đang trả lời; Hỏi tướng tách theo hai người đi cùng, chung số lượt. */
  const aids = game ? [
    ...SL_AIDS.filter((a) => a !== "hoaToc" && a !== "hoiTuong").map((aid) => ({ key: aid as string, aid, advisor: undefined, name: SL_AID_NAME[aid], use: () => void askAid(aid) })),
    ...game.advisors.map((id) => ({ key: id, aid: "hoiTuong" as SlAid, advisor: id, name: SL_ADVISORS.find((x) => x.id === id)?.name ?? id, use: () => void askAid("hoiTuong", { advisor: id }) })),
  ].map((a) => ({ ...a, left: game.aids[a.aid], ready: game.phase === "question" && game.aids[a.aid] > 0 })) : [];

  const statusBlock = playing && (
    <>
      <p role="status" aria-live="polite" className="text-[15px]">
        {message || game.event.text}
      </p>
      {lastQ && game.event.explanation && (
        <div className="ui-frame-inset p-2 text-sm">
          <p className="font-semibold">Sử chép</p>
          <p>{game.event.explanation}</p>
          <p className="text-caption text-on-wood-soft">Nguồn: {lastQ.sources.map((x) => `${x.id}, ${x.locator}`).join("; ")}</p>
        </div>
      )}
    </>
  );
  const rollButtons = (size: "md" | "lg") => playing && game.phase === "roll" && (
    <>
      <Button size={size} onClick={() => act({ type: "roll" })} className={size === "md" ? "min-h-11 flex-1 whitespace-nowrap" : undefined}>
        {game.doubleRoll ? "Đổ hai xúc xắc" : "Đổ xúc xắc"}
      </Button>
      <Button variant="secondary" disabled={game.aids.hoaToc <= 0} aria-pressed={fastPick} onClick={() => setFastPick((v) => !v)}
        aria-label={size === "md" ? `Hỏa tốc, còn ${game.aids.hoaToc}` : undefined} className={size === "md" ? "min-h-11 shrink-0 whitespace-nowrap" : "px-2 whitespace-nowrap"}>
        <SuLoAidIcon aid="hoaToc" className="size-5" />
        {size === "md" ? game.aids.hoaToc : `Hỏa tốc (${game.aids.hoaToc})`}
      </Button>
    </>
  );
  const fastRow = playing && game.phase === "roll" && fastPick && (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn số bước">
      {[1, 2, 3, 4, 5, 6].map((v) => (
        <ChoiceChip key={v} size="md" selected={false} onClick={() => askAid("hoaToc", { value: v }) && setFastPick(false)}>
          {v}
        </ChoiceChip>
      ))}
    </div>
  );
  const aidButtons = playing && (
    <>
      {aids.map((a) => (
        <Button key={a.key} size="sm" variant="secondary" disabled={!a.ready} onClick={a.use}>
          <SuLoAidIcon aid={a.aid} className="size-4" />
          {a.advisor ? `Hỏi ${a.name}` : a.name} ({a.left})
        </Button>
      ))}
    </>
  );

  // Cột phải của màn rộng là một khung thay phiên (Shan chọn 24/12/2026): đang có câu hỏi thì câu hỏi chiếm chỗ, đang giao tranh thì
  // là thông tin tướng giữ cổng, còn lại là lượt đi. Trợ giúp gọn thành một hàng ô ở đáy khung nên cột không phải cuộn.
  const layout = (board: ReactNode, info?: ReactNode) => playing && (
    <div className="sl-play grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:gap-6"
      style={{ "--sl-ratio": game.skirmish ? 1 : game.maze.cols / game.maze.rows } as React.CSSProperties}>
      <OrnateFrame aria-label="Vùng chơi" flush className={cn("sl-board flex min-w-0 flex-col items-center justify-center gap-4 p-2", !game.skirmish && "sm:p-5")}>
        {board}
      </OrnateFrame>
      <OrnateFrame as="aside" aria-label="Bảng điều khiển" className="sl-side flex min-w-0 flex-col gap-3 sm:p-4">
        {!q && (
          <div className="flex items-center justify-between gap-2">
            <h2 className="ui-title-on-wood text-lg font-bold">Lượt {game.turns + (game.phase === "roll" ? 1 : 0)}</h2>
            {surrenderButton}
          </div>
        )}
        <div className="ui-scroll-fade ui-scroll-col flex min-h-52 flex-1 flex-col gap-3 xl:min-h-0 xl:overflow-y-auto">
          {q && game.question ? (
            <QuestionCard aside={surrenderButton} key={questionKey!} q={q} hidden={game.question.hidden} hint={game.question.hint} title={questionTitle}
              seconds={cfg.questionSeconds} onAnswer={onAnswer} />
          ) : (
            <>
              {info}
              {!(game.skirmish && game.event.kind === "start" && !message) && statusBlock}
              {game.phase === "roll" && <div className="flex flex-wrap gap-2 [&>*]:flex-1">{rollButtons("lg")}</div>}
              {fastRow}
            </>
          )}
        </div>
        {!(game.skirmish && !q) && <section aria-label="Trợ giúp" className="flex flex-col gap-1.5 border-t border-frame-line-soft pt-2.5">
          <h3 className="flex items-baseline justify-between gap-2 text-sm font-semibold text-title-on-wood">
            Trợ giúp <span className="text-caption font-normal text-on-wood-soft">đã dùng {game.aidsUsed}/{SL_AID_USE_MAX}</span>
          </h3>
          <div className="grid auto-cols-fr grid-flow-col gap-1.5">
            {aids.map((a) => (
              <button key={a.key} type="button" disabled={!a.ready} onClick={a.use} title={a.advisor ? `Hỏi ${a.name}` : a.name}
                aria-label={`${a.advisor ? `Hỏi ${a.name}` : a.name}, còn ${a.left}`}
                className="ui-frame-inset relative flex min-w-0 flex-col items-center gap-0.5 rounded-lg px-1 pt-1.5 pb-1 transition enabled:hover:border-frame-gold-hi disabled:cursor-not-allowed disabled:opacity-55">
                {a.advisor ? <Portrait id={a.advisor} element={companionById(a.advisor)?.element ?? "hoa"} profession={companionById(a.advisor)?.profession ?? "tuongSi"} className="size-8" />
                  : <SuLoAidIcon aid={a.aid} className="size-8" />}
                <span className="w-full truncate text-center text-caption leading-tight">{a.advisor ? a.name.split(" ").slice(1).join(" ") : a.name}</span>
                <span aria-hidden className="absolute top-0.5 right-1 text-caption font-bold tabular-nums text-frame-gold">{a.left}</span>
              </button>
            ))}
          </div>
        </section>}
      </OrnateFrame>
    </div>
  );

  // Điện thoại (Shan 16/12/2026 chọn "bàn cờ đầy màn, thanh hành động đáy"): bàn chiếm phần trên, thanh đáy có Đổ xúc
  // xắc, Hỏa tốc, Trợ giúp; dừng ô có câu thì câu hỏi bật lên bảng trượt. Không phải cuộn lên xuống để hành động.
  const questionOpen = phone && playing && !stepHidden && q !== undefined && game.question !== null && questionHiddenFor !== questionKey;
  const phoneStep = phone && playing && !stepHidden && (
    <StepScreen title="Sử Lộ" subtitle={`Lượt ${game.turns + (game.phase === "roll" ? 1 : 0)}, ${SL_ERA_NAME[game.era]}, ${LEVEL_NAME[game.level]}`}
      onBack={() => setStepHidden(true)} backLabel="Thu nhỏ màn chơi"
      aside={surrenderButton}
      footer={
        <div className="flex w-full flex-col gap-2">
          {fastRow}
          <div className="flex items-center gap-2">
            {game.phase === "roll" ? rollButtons("md") : game.question ? (
              <Button type="button" onClick={() => setQuestionHiddenFor(null)} className="min-h-11 flex-1">Trả lời câu hỏi</Button>
            ) : null}
            <Button type="button" variant="secondary" aria-haspopup="dialog" onClick={() => setAidSheet(true)} className="min-h-11 shrink-0 whitespace-nowrap">
              Trợ giúp {game.aidsUsed}/{SL_AID_USE_MAX}
            </Button>
          </div>
        </div>
      }>
      <div className="flex min-h-full flex-col gap-3">
        <div className="sl-play flex flex-1 items-center justify-center" style={{ "--sl-ratio": game.skirmish ? 1 : game.maze.cols / game.maze.rows } as React.CSSProperties}>
          {game.skirmish ? <Skirmish s={game} act={act} /> : <MazeBoard s={game} onMove={(to) => act({ type: "move", to })} />}
        </div>
        <div className="ui-frame-inset flex flex-col gap-2 p-3">{statusBlock}</div>
      </div>
    </StepScreen>
  );
  const phoneSheets = phone && playing && !stepHidden && (
    <>
      <BottomSheet open={questionOpen} onClose={() => setQuestionHiddenFor(questionKey)} title={questionTitle || "Câu hỏi"}
        footer={<div className="flex flex-wrap gap-2">{aidButtons}</div>}>
        {q && game.question && (
          <QuestionCard key={questionKey!} q={q} hidden={game.question.hidden} hint={game.question.hint} title={questionTitle}
            seconds={cfg.questionSeconds} onAnswer={onAnswer} />
        )}
      </BottomSheet>
      <BottomSheet open={aidSheet} onClose={() => setAidSheet(false)} title={`Trợ giúp, đã dùng ${game.aidsUsed}/${SL_AID_USE_MAX}`}>
        <p className="mb-2 text-sm text-on-wood-soft">Trợ giúp dùng khi đang trả lời câu hỏi.</p>
        <div className="flex flex-wrap gap-2" onClickCapture={() => setAidSheet(false)}>{aidButtons}</div>
      </BottomSheet>
    </>
  );

  return (
    <ModeScreen card fit="scroll" label="Sử Lộ">
      {phoneStep}
      {phoneSheets}
      <ModeBanner fit
        title="Sử Lộ"
        art="/art/home/su-lo.webp"
        kicker={`Giải đố lịch sử – ${game ? `${SL_ERA_NAME[game.era]}, ${LEVEL_NAME[game.level]}` : "Chọn mê cung"}`}
        description="Đổ xúc xắc dẫn tướng qua mê cung, trả lời đúng mới đứng vững ở ô vừa tới. Sai thì quay về chỗ cũ, đọc sử chép rồi thử lại."
        stats={[
          { label: "Lượt", value: game ? `${game.turns}/${cfg.starTurns}` : "–" },
          { label: "Đúng/sai", value: game ? `${game.correct}/${game.wrong}` : "–" },
          { label: "Ấn sử", value: game?.seals ?? "–" },
        ]}
      />
      <ModeGuideTabs fit scene="SU_LO" playLabel="Xuất hành" playIcon={BookOpenIcon}>
        <PlayCard className="sl-fit" active={!phone} live={!!playing}>
          {!game && <MazePicker setup={setup} best={best} onChange={changeSetup} onStart={start} />}

          {playing && phone && stepHidden && (
            <Button type="button" onClick={() => setStepHidden(false)} className="mb-3 min-h-11 w-full sm:hidden">Mở màn chơi toàn phần</Button>
          )}
          {playing && !(phone && !stepHidden) && (
            game.skirmish ? <Skirmish s={game} act={act}>{layout}</Skirmish> : layout(<MazeBoard s={game} onMove={(to) => act({ type: "move", to })} />)
          )}

          {game?.phase === "won" && (
            <OrnateFrame aria-label="Kết quả" flush className="flex justify-center p-2 sm:p-5">
              <div role="status" className="ui-frame flex w-full max-w-xl flex-col items-center gap-3 p-4 text-center">
                <h2 className="ui-title-on-wood text-2xl font-bold">Thoát khỏi mê cung!</h2>
                <p className="text-3xl text-frame-gold" aria-label={`${starsOf(game)} sao`}>
                  {"★".repeat(starsOf(game))}
                  <span className="opacity-30">{"★".repeat(3 - starsOf(game))}</span>
                </p>
                <p className="text-[15px]">
                  {game.turns} lượt (mốc ★★: {cfg.starTurns}), đúng {game.correct}, sai {game.wrong}, {game.seals} Ấn sử
                </p>
                {game.review.length > 0 && (
                  <div className="w-full text-left">
                    <h3 className="font-semibold">Ôn lại các câu trả lời sai</h3>
                    <ul className="mt-2 flex flex-col gap-2">
                      {[...new Set(game.review)].map((id) => {
                        const rq = questionById(id);
                        return rq ? (
                          <li key={id} className="ui-frame-inset p-2 text-sm">
                            <p className="font-semibold">{rq.prompt}</p>
                            <p>{rq.explanation}</p>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </div>
                )}
                <Button size="lg" autoFocus onClick={surrender}>
                  Chọn mê cung khác
                </Button>
              </div>
            </OrnateFrame>
          )}
        </PlayCard>
      </ModeGuideTabs>
    </ModeScreen>
  );
}
