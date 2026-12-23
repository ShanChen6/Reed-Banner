"use client";

// Phần dùng chung của Tam Quân Kỳ: bản đồ, sứ quân, sa bàn SVG, quân, nhật ký trận, ô chọn. Dùng cho ván ở trình duyệt
// (TamQuanKyScreen) và ván do server làm trọng tài (ServerPlay).

import { cn } from "@/lib/cn";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { WARLORD_ENCOUNTERS, MAIN_ID } from "@/core";
import {
  BRIDGE_FILES,
  FILES,
  RANKS,
  RED,
  fileOf,
  newGame,
  play,
  rankOf,
  sq,
  squareName,
  stackPieces,
  unitPiece,
  type Color,
  type Level,
  type Move,
  type MoveKind,
  type PieceType,
  type Position,
  type Stack,
} from "@/core/tam-quan-ky";
import { Button, ChoiceChip, Select } from "@/components/ui";
import { IconDropdown } from "@/components/ui/IconDropdown";
import { BottomSheet, usePhoneFill } from "@/components/game-ui";
import type { Replay } from "../Replay";
import { Portrait } from "../art/portraits";
import { DuelSideCard } from "../DuelLayout";
import { pickLine, type LineKind } from "./lines";
import { KIND_NAME, PIECE_MOVE, PIECE_NAME } from "./pieces";

/**
 * Bản đồ sa bàn: cùng bố cục địa hình (luật không đổi), khác cảnh. Mọi tranh do Shan vẽ (23/11/2026), Claude căn về lưới
 * (art/prompts/tam-quan-ky.md mục 5). `light` là kẻ lưới màu sáng cho tranh tối.
 */
export const MAPS = [
  { id: "hoa-lu", name: "Đầm Hoa Lư", art: "/art/tam-quan-ky/sa-ban.webp", light: false },
  { id: "xuan", name: "Đồng xuân tháng giêng", art: "/art/tam-quan-ky/sa-ban-xuan.webp", light: false },
  { id: "thu", name: "Hoa Lư thu muộn", art: "/art/tam-quan-ky/sa-ban-thu.webp", light: false },
  { id: "dem", name: "Đêm trăng tập trận", art: "/art/tam-quan-ky/sa-ban-dem.webp", light: true },
  { id: "trang-an", name: "Thung Tràng An", art: "/art/tam-quan-ky/sa-ban-trang-an.webp", light: false },
  { id: "bo-hai", name: "Cửa Bố Hải", art: "/art/tam-quan-ky/sa-ban-bo-hai.webp", light: false },
] as const;
export type BoardMap = (typeof MAPS)[number];
export const mapById = (id: string | null | undefined): BoardMap => MAPS.find((m) => m.id === id) ?? MAPS[0];

export const LEVELS: readonly Level[] = ["easy", "medium", "hard"];
export const LEVEL_NAME: Record<Level, string> = { easy: "Dễ", medium: "Thường", hard: "Khó" };


export const RIVALS = WARLORD_ENCOUNTERS.map((w) => ({ ...w.foes[0]!, place: w.place }));
export type Rival = (typeof RIVALS)[number];
export const rivalById = (id: string | undefined): Rival => RIVALS.find((r) => r.id === id) ?? RIVALS[0]!;
export const BO_LINH = "Đinh Bộ Lĩnh";

/** Dựng lại từng thế cờ từ các nước đã lưu, cho nhật ký trận. */
export function positionsFor(moves: readonly Move[]): Position[] {
  const list = [newGame()];
  for (const m of moves) {
    try {
      list.push(play(list[list.length - 1]!, m));
    } catch {
      break;
    }
  }
  return list;
}

export const formatClock = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export const freshSeed = () => (Math.random() * 2 ** 31) | 0;

/** Tên nước đi đọc được: "Voi chiến c4 → c6, tiến vào ăn". */
export function moveText(pos: Position, move: Move): string {
  const stack = pos.board[move.from];
  const piece = stack ? unitPiece(stack, move.unit) : null;
  const kind = move.kind === "move" ? "" : `, ${KIND_NAME[move.kind].toLowerCase()}`;
  return `${piece ? PIECE_NAME[piece.type] : "?"} ${squareName(move.from)} → ${squareName(move.to)}${kind}`;
}


/** Ô chọn một trong 12 sứ quân làm đối thủ (bên Xanh). */
export function RivalPicker({ value, onChange, listRef }: {
  value: string;
  onChange: (id: string) => void;
  /** Điện thoại: danh sách tự cuộn vừa màn (usePhoneFill). */
  listRef?: Ref<HTMLDivElement>;
}) {
  // Trong bảng Chuẩn bị ván của điện thoại (không có `listRef`) sứ quân cũng là một ô thả xuống như các lựa chọn khác.
  const inSheet = !listRef;
  return (
    <div className={inSheet ? PICK_ROW : "flex flex-col gap-2"}>
      <h2 className="ui-title-on-wood font-bold">Sứ quân đối địch</h2>
      {inSheet && (
        <IconDropdown label="Sứ quân đối địch" value={value} showLabel floating alignEnd className="min-[1280px]:hidden" onChange={onChange}
          options={RIVALS.map((r) => ({ value: r.id, label: r.name, icon: <Portrait id={r.id} element={r.element} profession={r.profession} /> }))} />
      )}
      <div ref={listRef} className={cn(inSheet && PICK_CHIPS, "ui-scroll-fade grid grid-cols-1 gap-2 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:grid-cols-3")}
        role="group" aria-label="Chọn sứ quân">
        {RIVALS.map((r) => (
          <ChoiceChip key={r.id} selected={r.id === value} size="md" onClick={() => onChange(r.id)} className="justify-start text-left">
            <Portrait id={r.id} element={r.element} profession={r.profession} className="size-9 shrink-0" />
            <span className="flex flex-col">
              <span>{r.name}</span>
              <span className="text-caption font-normal opacity-80">{r.title}, {r.place}</span>
            </span>
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}

/**
 * Điện thoại, thẻ Đoạt bảo của Tam Quân Kỳ và Vây Thành Kỳ (Shan đồng ý 23/12/2026, thay khung trống chỉ có một nút): hiện luôn
 * danh sách sứ quân; chạm một sứ quân hay nút Chuẩn bị thì mở bảng trượt gồm các lựa chọn còn lại và nút Vào trận.
 */
export function PhoneRivalPrep({ rivalId, onRival, summary, busy, onStart, error, children }: {
  rivalId: string;
  onRival: (id: string) => void;
  /** Dòng tóm tắt sau tên sứ quân ("vừa, 40 vàng"). */
  summary: string;
  busy: boolean;
  onStart: () => void;
  error: ReactNode;
  /** Các lựa chọn của ván trong bảng trượt. */
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const listRef = usePhoneFill<HTMLDivElement>(true);
  const rival = rivalById(rivalId);
  return (
    <div className="flex flex-col gap-4 sm:hidden">
      <section className="ui-frame flex flex-col gap-4 p-4" aria-label="Đối thủ">
        <RivalPicker value={rivalId} listRef={listRef} onChange={(id) => { onRival(id); setOpen(true); }} />
      </section>
      <div className="ui-action-bar flex items-center gap-3">
        <p className="min-w-0 flex-1 text-sm"><span className="font-bold text-title-on-wood">Đấu {rival.name}</span>, {summary}</p>
        <Button className="min-h-11 shrink-0" aria-haspopup="dialog" onClick={() => setOpen(true)}>Chuẩn bị</Button>
      </div>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={`Đấu ${rival.name}`}
        footer={
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1 text-sm text-on-wood-soft">{error || summary}</div>
            <Button className="min-h-11 shrink-0" disabled={busy} onClick={onStart}>Vào trận</Button>
          </div>
        }>
        <div className="flex flex-col gap-4">{children}</div>
      </BottomSheet>
    </div>
  );
}

/**
 * Sảnh chờ vừa khung từ 1280px (Shan 13/12/2026): sứ quân bằng chân dung (tên dưới, tước hiệu khi rê chuột).
 */
export function RivalPortraits({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="ui-title-on-wood font-bold">Sứ quân đối địch</h2>
      <div className="grid grid-cols-6 gap-2" role="group" aria-label="Chọn sứ quân">
        {RIVALS.map((r) => {
          const on = r.id === value;
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={on}
              title={`${r.name}, ${r.title}, ${r.place}`}
              onClick={() => onChange(r.id)}
              className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-center transition ${on ? "border-frame-gold-hi bg-wood-hi" : "border-transparent opacity-80 hover:border-frame-line hover:opacity-100"}`}
            >
              <Portrait id={r.id} element={r.element} profession={r.profession} className="size-14 fit-short:size-11" />
              <span className={`text-caption leading-tight ${on ? "font-bold text-title-on-wood" : "text-on-wood"}`}>{r.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Bản đồ sa bàn bằng tranh nhỏ (sảnh chờ vừa khung). */
export function MapThumbs({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="ui-title-on-wood font-bold">Bản đồ</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Bản đồ">
        {MAPS.map((m) => {
          const on = m.id === value;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(m.id)}
              className={`group relative flex flex-col overflow-hidden rounded-lg border-2 text-left transition ${on ? "border-frame-gold-hi" : "border-frame-line hover:border-frame-gold"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tranh sa bàn tĩnh, cùng tệp với nền bàn cờ */}
              <img src={m.art} alt="" draggable={false} className="aspect-[3/1] w-full object-cover fit-short:aspect-[7/2]" />
              <span className={`absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-0.5 text-caption leading-tight whitespace-nowrap ${on ? "font-bold text-title-on-wood" : "text-on-wood"}`}>{m.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Khung sảnh chờ: trái sứ quân và bản đồ, phải các lựa chọn của thẻ, đáy dòng tóm tắt và nút vào trận. Điện thoại xoay ngang
 * khung quá thấp nên hai khung cao theo nội dung, thân thẻ cuộn, dòng đáy dính sát mép dưới.
 */
export function TqkLobby({ left, right, action, leftLabel = "Sứ quân và bản đồ" }: { left: ReactNode; right: ReactNode; action: ReactNode; leftLabel?: string }) {
  return (
    <div className="flex flex-col gap-4 xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-rows-[minmax(0,1fr)_auto] landscape-short:flex-none! landscape-short:grid-rows-[auto_auto]!">
      <section className="ui-frame flex flex-col gap-4 p-4 xl:min-h-0 fit-short:gap-3 fit-short:overflow-y-auto fit-short:p-3" aria-label={leftLabel}>{left}</section>
      <section className="ui-frame flex flex-col gap-4 p-4 xl:min-h-0 fit-short:gap-3 fit-short:overflow-y-auto fit-short:p-3" aria-label="Chuẩn bị ván">{right}</section>
      <div className="ui-frame ui-frame--plain flex flex-wrap items-center justify-between gap-3 p-4 xl:col-span-2 xl:py-3 xl:pr-16 landscape-short:sticky landscape-short:bottom-0 landscape-short:z-10 landscape-short:py-2! landscape-short:pr-14! landscape-short:[&:has(>p)]:flex-nowrap landscape-short:[&>p]:min-w-0 landscape-short:[&>button]:shrink-0">{action}</div>
    </div>
  );
}

/** Khung thoại của Đinh Bộ Lĩnh cạnh sa bàn. */
export function Speech({ speech }: { speech: { kind: LineKind; n: number } | null }) {
  if (!speech) return null;
  return (
    <figure className="ui-frame-inset flex items-start gap-3 p-3 [@media(max-width:639px)_and_(max-height:739px)]:hidden" aria-live="polite">
      <Portrait id={MAIN_ID} element="hoa" profession="tuongSi" className="size-11 shrink-0" />
      <div className="min-w-0">
        <figcaption className="text-caption font-semibold text-frame-gold">{BO_LINH}</figcaption>
        <blockquote className="font-serif text-[15px] leading-snug text-on-wood italic">{pickLine(speech.kind, speech.n)}</blockquote>
      </div>
    </figure>
  );
}

/** Cỡ ảnh ở thẻ một phe. */
export const SIDE_ART = "size-14 max-sm:size-10 lg:size-20";

/** Thẻ một phe cạnh sa bàn: chân dung (Bộ Lĩnh cho Đỏ, sứ quân cho Xanh), tên, đồng hồ, dấu bị chiếu và giữ Soái trướng. */
export function TqkSide({ color, name, sub, portrait, rival, clock, active, status, check, hqHold, children }: {
  color: Color;
  name: string;
  sub?: ReactNode;
  /** Ảnh riêng (ảnh đại diện của người chơi); mặc định theo phe. */
  portrait?: ReactNode;
  rival: Rival;
  clock: string | null;
  active: boolean;
  status: string;
  check: boolean;
  /** Số lượt phe này đã giữ Soái trướng bên kia (0 là không giữ). */
  hqHold: number;
  children?: ReactNode;
}) {
  return (
    <DuelSideCard
      accent={color === RED ? "var(--tqk-red)" : "var(--tqk-blue)"}
      portrait={
        portrait ?? (color === RED ? (
          <Portrait id={MAIN_ID} element="hoa" profession="tuongSi" className={SIDE_ART} />
        ) : (
          <Portrait id={rival.id} element={rival.element} profession={rival.profession} className={SIDE_ART} />
        ))
      }
      name={name}
      sub={sub ?? (color === RED ? `Quân Đỏ, ${BO_LINH}` : `Quân Xanh, ${rival.name}`)}
      clock={clock}
      active={active}
      status={status}
    >
      {check && <p className="font-semibold text-[var(--lacquer-hi)]" role="alert">Đang bị chiếu tướng!</p>}
      {hqHold > 0 && <p className="text-caption font-semibold text-frame-gold">Đang giữ Soái trướng bên kia: {hqHold}/3 lượt.</p>}
      {children}
    </DuelSideCard>
  );
}

/** Mô tả chồng quân cho trình đọc màn hình. */
export const pieceLabel = (stack: Stack) =>
  stackPieces(stack)
    .map((p) => `${p.color === RED ? "Đỏ" : "Xanh"} ${PIECE_NAME[p.type]}${p.hero ? " (anh hùng)" : ""}`)
    .join(", ");

/** Một lựa chọn trước ván: từ 1280px là tên trên, các nút dưới; điện thoại, máy tính bảng là một hàng, tên bên trái và ô thả
 *  xuống bên phải (Shan 23 và 24/12/2026: bày hết nút làm sảnh tràn). */
export const PICK_ROW = "flex flex-col gap-2 max-[1279.98px]:grid max-[1279.98px]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] max-[1279.98px]:items-center";
export const PICK_BOX = "min-h-11 w-full text-sm min-[1280px]:hidden";
/** Dãy nút của lựa chọn, chỉ hiện từ 1280px. */
export const PICK_CHIPS = "max-[1279.98px]:hidden";

export function Options<T extends string | number>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className={PICK_ROW}>
      <h2 className="ui-title-on-wood font-bold">{label}</h2>
      <Select aria-label={label} value={String(value)} className={PICK_BOX}
        onChange={(e) => { const next = options.find((o) => String(o.value) === e.target.value); if (next) onChange(next.value); }}>
        {options.map((o) => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
      </Select>
      <div className={cn("flex flex-wrap gap-2", PICK_CHIPS)} role="group" aria-label={label}>
        {options.map((o) => (
          <ChoiceChip key={String(o.value)} selected={o.value === value} size="md" onClick={() => onChange(o.value)}>
            {o.label}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}

export function SelectedPanel({ stack, unit, onUnit }: { stack: Stack; unit: Move["unit"]; onUnit: (u: Move["unit"]) => void }) {
  const piece = unitPiece(stack, unit);
  const units: Move["unit"][] = stack.carrier.type === "h" ? stack.riders.map((_, i) => i) : ["stack", ...stack.riders.map((_, i) => i)];
  return (
    <div className="ui-frame-inset flex flex-col gap-2 p-3">
      {units.length > 1 && (
        <div className="flex flex-col gap-1.5">
          <p className="font-semibold text-on-wood">Đi quân nào trong chồng?</p>
          <div className="flex flex-wrap gap-2">
            {units.map((u) => {
              const p = unitPiece(stack, u);
              return (
                <ChoiceChip key={String(u)} selected={unit === u} onClick={() => onUnit(u)}>
                  {u === "stack" ? `Cả chồng (${PIECE_NAME[p.type]} chở)` : PIECE_NAME[p.type]}
                </ChoiceChip>
              );
            })}
          </div>
        </div>
      )}
      <p className="font-semibold text-on-wood">
        {PIECE_NAME[piece.type]}
        {piece.hero && <span className="ml-2 text-caption text-frame-gold">Anh hùng</span>}
      </p>
      <p className="text-caption text-on-wood-soft">{PIECE_MOVE[piece.type]}</p>
    </div>
  );
}

/**
 * `fill`: từ lg khối giãn lấp phần còn lại của cột (DuelLayout), danh sách nước cuộn bên trong. `replay`: ván đã xong, bấm một
 * nước để xem lại thế sau nước đó.
 */
export function MoveList({ positions, moves, fill = false, replay }: { positions: readonly Position[]; moves: readonly Move[]; fill?: boolean; replay?: Replay }) {
  const ref = useRef<HTMLOListElement>(null);
  const at = replay?.at ?? moves.length;
  useEffect(() => {
    const list = ref.current;
    const row = list?.children[Math.max(0, at - 1)] as HTMLElement | undefined;
    if (list && row) list.scrollTop = row.offsetTop - list.offsetTop - list.clientHeight / 2;
  }, [at]);
  return (
    <div className={cn("ui-frame-inset p-3 max-sm:hidden", fill && "lg:flex lg:min-h-40 lg:flex-1 lg:flex-col")}>
      <p className="mb-1.5 font-semibold text-on-wood">Nhật ký trận</p>
      {moves.length ? (
        <ol ref={ref} className={cn("flex max-h-56 flex-col gap-0.5 overflow-y-auto text-caption text-on-wood-soft", fill ? "lg:max-h-none lg:min-h-0 lg:flex-1" : "lg:max-h-[45dvh]")}>
          {moves.map((m, i) => (
            <li key={i}>
              {replay ? (
                <button type="button" aria-current={i + 1 === at ? "step" : undefined} onClick={() => replay.go(i + 1)}
                  className="flex w-full gap-2 rounded px-1 text-left hover:text-on-wood aria-[current=step]:bg-[var(--wood-hi)] aria-[current=step]:text-title-on-wood">
                  <MoveRow index={i} text={moveText(positions[i]!, m)} />
                </button>
              ) : (
                <span className="flex gap-2 px-1"><MoveRow index={i} text={moveText(positions[i]!, m)} /></span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-caption text-on-wood-soft">Chưa có nước nào.</p>
      )}
    </div>
  );
}

function MoveRow({ index, text }: { index: number; text: string }) {
  return (
    <>
      <span className="w-8 shrink-0 tabular-nums">{Math.floor(index / 2) + 1}{index % 2 ? "b" : "a"}.</span>
      <span aria-hidden className={`mt-1.5 size-2 shrink-0 rounded-full ${index % 2 ? "bg-[var(--tqk-blue)]" : "bg-[var(--tqk-red)]"}`} />
      <span>{text}</span>
    </>
  );
}

// ---------------------------------------------------------------------------
// Sa bàn vẽ bằng SVG trên tranh nền: mỗi khoảng giữa hai giao điểm là một đơn vị, chừa lề một đơn vị quanh bàn.

export interface BoardProps {
  readonly map: BoardMap;
  readonly position: Position;
  readonly flipped: boolean;
  readonly selected: number | null;
  readonly targets: readonly Move[];
  readonly lastMove: Move | null;
  /** Nước ăn quân vừa đi (của bất kỳ bên nào) kèm loại quân đánh: vẽ hiệu ứng ăn quân một lần. */
  readonly capture?: CaptureFx | null;
  readonly onSquare: (s: number) => void;
  readonly pieceLabel: (stack: Stack) => string;
}

/** Tỉ lệ rộng/cao của sa bàn (lưới 11×12 cộng lề một ô mỗi phía), để bố cục co bàn theo chiều cao màn. */
export const BOARD_ASPECT = (FILES + 1) / (RANKS + 1);

export const ATTACKS: readonly MoveKind[] = ["capture", "fire", "strike"];

export function Board({ map, position, flipped, selected, targets, lastMove, capture = null, onSquare, pieceLabel }: BoardProps) {
  const [cursor, setCursor] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  usePreloadCaptureArt();
  const W = FILES + 1;
  const H = RANKS + 1;
  const x = (f: number) => (flipped ? FILES - f : f + 1);
  const y = (r: number) => (flipped ? r + 1 : RANKS - r);
  const at = (s: number) => ({ cx: x(fileOf(s)), cy: y(rankOf(s)) });

  const squareAt = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const col = Math.round(((clientX - rect.left) / rect.width) * W);
    const row = Math.round(((clientY - rect.top) / rect.height) * H);
    if (col < 1 || col > FILES || row < 1 || row > RANKS) return null;
    return sq(flipped ? FILES - col : col - 1, flipped ? row - 1 : RANKS - row);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = (df: number, dr: number) => {
      e.preventDefault();
      const s = cursor ?? sq(5, flipped ? 6 : 5);
      const sign = flipped ? -1 : 1;
      setCursor(sq(Math.min(FILES - 1, Math.max(0, fileOf(s) + df * sign)), Math.min(RANKS - 1, Math.max(0, rankOf(s) + dr * sign))));
    };
    if (e.key === "ArrowLeft") step(-1, 0);
    else if (e.key === "ArrowRight") step(1, 0);
    else if (e.key === "ArrowUp") step(0, 1);
    else if (e.key === "ArrowDown") step(0, -1);
    else if ((e.key === "Enter" || e.key === " ") && cursor !== null) {
      e.preventDefault();
      onSquare(cursor);
    }
  };

  const byTarget = new Map<number, Move[]>();
  for (const m of targets) byTarget.set(m.to, [...(byTarget.get(m.to) ?? []), m]);
  const cursorStack = cursor !== null ? position.board[cursor] : null;
  const cursorText = cursor !== null ? `${squareName(cursor)}${cursorStack ? `: ${pieceLabel(cursorStack)}` : ""}` : "";

  return (
    <div className="ui-frame-inset w-full p-1">
      <div
        role="application"
        tabIndex={0}
        aria-label="Sa bàn Tam Quân Kỳ. Dùng phím mũi tên để dò, Enter để chọn."
        aria-describedby="tqk-cursor"
        onKeyDown={onKeyDown}
        onBlur={() => setCursor(null)}
        className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frame-gold"
      >
        <span id="tqk-cursor" className="sr-only" aria-live="polite">{cursorText}</span>
        <svg
          ref={svgRef}
          data-board
          data-bottom={flipped ? "blue" : "red"}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full cursor-pointer touch-manipulation select-none"
          onPointerUp={(e) => {
            const s = squareAt(e.clientX, e.clientY);
            if (s !== null) onSquare(s);
          }}
          aria-hidden
        >
          {/* Tranh sa bàn (bản đồ đang chọn) vẽ đúng tỉ lệ bàn (art/prompts/tam-quan-ky.md): đầm cột a, b; bãi lau cột c; sông giữa hàng 6 và 7; cầu tre cột f, h. Xoay sa bàn thì xoay tranh nửa vòng. */}
          <image href={map.art} x={0} y={0} width={W} height={H} preserveAspectRatio="none" transform={flipped ? `rotate(180 ${W / 2} ${H / 2})` : undefined} />
          <g stroke={map.light ? "var(--tqk-token)" : "var(--tqk-line)"} strokeWidth={0.03} opacity={map.light ? 0.6 : 1}>
            {Array.from({ length: RANKS }, (_, r) => <line key={`r${r}`} x1={1} y1={y(r)} x2={FILES} y2={y(r)} />)}
            {Array.from({ length: FILES }, (_, f) =>
              f <= 2 || BRIDGE_FILES.includes(f) ? (
                <line key={`f${f}`} x1={x(f)} y1={1} x2={x(f)} y2={RANKS} />
              ) : (
                <g key={`f${f}`}>
                  <line x1={x(f)} y1={y(0)} x2={x(f)} y2={y(5)} />
                  <line x1={x(f)} y1={y(6)} x2={x(f)} y2={y(11)} />
                </g>
              ),
            )}
          </g>
          <g fill="var(--tqk-token)" stroke="var(--tqk-line)" strokeWidth={0.06} paintOrder="stroke" fontSize={0.32} fontWeight={700} textAnchor="middle" dominantBaseline="central">
            {Array.from({ length: FILES }, (_, f) => <text key={`lf${f}`} x={x(f)} y={H - 0.35}>{String.fromCharCode(97 + f)}</text>)}
            {Array.from({ length: RANKS }, (_, r) => <text key={`lr${r}`} x={0.38} y={y(r)}>{r + 1}</text>)}
          </g>

          {lastMove && <LastMoveMark key={`${lastMove.from}-${lastMove.to}`} layer="under" kind={lastMove.kind} from={at(lastMove.from)} to={at(lastMove.to)} />}

          {position.board.map((stack, s) => {
            if (!stack) return null;
            // Quân đối thủ vừa đi trượt từ ô cũ sang ô mới (Shan chọn 16/12/2026); bắn, đổi mạng thì quân không dời chỗ.
            const slid = lastMove && lastMove.to === s && (lastMove.kind === "move" || lastMove.kind === "join" || lastMove.kind === "capture");
            const slide = slid ? { dx: at(lastMove.from).cx - at(s).cx, dy: at(lastMove.from).cy - at(s).cy, key: `${lastMove.from}-${s}` } : undefined;
            return <Token key={s} stack={stack} {...at(s)} selected={selected === s} slide={slide} />;
          })}

          {capture && <CaptureEffect key={capture.key} fx={capture} at={at(capture.to)} />}

          {lastMove && <LastMoveMark key={`top-${lastMove.from}-${lastMove.to}`} layer="over" kind={lastMove.kind} from={at(lastMove.from)} to={at(lastMove.to)} />}

          {[...byTarget.entries()].map(([s, list]) => {
            const { cx, cy } = at(s);
            if (list.some((m) => ATTACKS.includes(m.kind))) {
              const strike = list.every((m) => m.kind === "strike");
              return <circle key={`t${s}`} cx={cx} cy={cy} r={0.48} fill="none" stroke={strike ? "var(--frame-gold)" : "var(--lacquer-hi)"} strokeWidth={0.08} strokeDasharray={strike ? "0.12 0.08" : undefined} />;
            }
            if (list.some((m) => m.kind === "join")) return <circle key={`t${s}`} cx={cx} cy={cy} r={0.48} fill="none" stroke="var(--jade)" strokeWidth={0.07} />;
            return <circle key={`t${s}`} cx={cx} cy={cy} r={0.14} fill="var(--jade)" stroke="var(--tqk-line)" strokeWidth={0.02} />;
          })}

          {cursor !== null && (
            <rect x={at(cursor).cx - 0.5} y={at(cursor).cy - 0.5} width={1} height={1} rx={0.12} fill="none" stroke="var(--frame-gold)" strokeWidth={0.07} />
          )}
        </svg>
      </div>
    </div>
  );
}

/**
 * Nước vừa đi của đối thủ (Shan 16/12/2026: "chỉ muốn biết đối phương vừa đánh nước nào"; có nước bắn và đổi mạng nên
 * quân không dời chỗ, phải có dấu riêng; quân vừa đánh phải có dấu). Bàn nhỏ nên không vẽ mũi tên (Shan bỏ cùng ngày).
 * Lớp dưới quân: chấm vòng đứt nhỏ ở ô cũ. Lớp trên quân: vòng sáng nhấp nháy quanh quân vừa đánh (đi, nhập, ăn: ở ô
 * tới; bắn: quân đứng yên ở ô đi), dấu chéo đỏ nhỏ ở ô bị bắn hay đổi mạng; đổi mạng thì ô đi cũng có dấu chéo.
 */
function LastMoveMark({ layer, kind, from, to }: { layer: "under" | "over"; kind: Move["kind"]; from: { cx: number; cy: number }; to: { cx: number; cy: number } }) {
  if (layer === "under") {
    // Ô cũ: chấm vòng đứt nhỏ, không tô cả ô cho bàn nhỏ đỡ rối (Shan 16/12/2026 bỏ mũi tên).
    return (
      <g aria-hidden pointerEvents="none">
        <circle cx={from.cx} cy={from.cy} r={0.2} fill="none" stroke="var(--tqk-line)" strokeWidth={0.12} />
        <circle cx={from.cx} cy={from.cy} r={0.2} fill="none" stroke="var(--frame-gold-hi)" strokeWidth={0.06} strokeDasharray="0.1 0.07" />
      </g>
    );
  }
  // Quân vừa đánh đứng ở đâu sau nước đi: bắn thì đứng yên, đổi mạng thì mất, còn lại ở ô tới.
  const actor = kind === "fire" ? from : kind === "strike" ? null : to;
  const hit = kind === "fire" || kind === "strike";
  const cross = (c: { cx: number; cy: number }, size: number) => (
    <g strokeLinecap="round">
      <path d={`M${c.cx - size} ${c.cy - size}L${c.cx + size} ${c.cy + size}M${c.cx + size} ${c.cy - size}L${c.cx - size} ${c.cy + size}`} stroke="var(--tqk-line)" strokeWidth={0.2} />
      <path d={`M${c.cx - size} ${c.cy - size}L${c.cx + size} ${c.cy + size}M${c.cx + size} ${c.cy - size}L${c.cx - size} ${c.cy + size}`} stroke="var(--lacquer-hi)" strokeWidth={0.11} />
    </g>
  );
  return (
    <g aria-hidden pointerEvents="none">
      {actor && (
        <g>
          <circle cx={actor.cx} cy={actor.cy} r={0.52} fill="none" stroke="var(--tqk-line)" strokeWidth={0.16} />
          <circle cx={actor.cx} cy={actor.cy} r={0.52} fill="none" stroke="var(--frame-gold-hi)" strokeWidth={0.09} />
          <circle className="tqk-last-pulse" cx={actor.cx} cy={actor.cy} r={0.52} fill="none" stroke="var(--frame-gold-hi)" strokeWidth={0.09} />
        </g>
      )}
      {hit && cross(to, 0.2)}
      {kind === "strike" && cross(from, 0.18)}
    </g>
  );
}

/** Nước ăn quân để vẽ hiệu ứng: loại quân đánh lấy từ thế cờ trước nước đi. */
export interface CaptureFx {
  readonly key: string;
  readonly kind: Move["kind"];
  readonly from: number;
  readonly to: number;
  readonly attacker: PieceType;
}

/** Nước cuối trong `moves` nếu là nước ăn quân (ăn, bắn, đổi mạng), kèm loại quân đánh. */
export function captureOf(positions: readonly Position[], moves: readonly Move[]): CaptureFx | null {
  const move = moves[moves.length - 1];
  const before = positions[positions.length - 2];
  if (!move || !before || (move.kind !== "capture" && move.kind !== "fire" && move.kind !== "strike")) return null;
  const stack = before.board[move.from];
  if (!stack) return null;
  return { key: `${moves.length}-${move.from}-${move.to}`, kind: move.kind, from: move.from, to: move.to, attacker: stack.carrier.type };
}

const FX_GROUPS = ["slash", "stomp", "blast", "arrows", "splash", "dive"] as const;
type FxGroup = (typeof FX_GROUPS)[number];
const fxArt = (group: FxGroup) => `/art/tam-quan-ky/fx/${group}.webp`;

/** Nạp sẵn sáu dải hiệu ứng để lần ăn quân đầu không chớp trống. */
function usePreloadCaptureArt() {
  useEffect(() => {
    for (const group of FX_GROUPS) new Image().src = fxArt(group);
  }, []);
}

/**
 * Hiệu ứng ăn quân theo năm nhóm quân (Shan chọn 16/12/2026), chạy một lần 0,6 giây ở ô bị ăn: quân bộ (Chủ tướng,
 * Soái trướng, Bộ binh, Hương binh, Phu cầu) nhát chém; Voi chiến dẫm đất rung; Máy bắn đá, Hỏa tiễn nổ lửa khói; Nỏ
 * thủ mưa tên; Chiến thuyền sóng nước; Thiên mã lao xuống. Tranh Shan vẽ: dải 8 khung 256px ở public/art/tam-quan-ky/fx/
 * (prompt art/prompts/tam-quan-ky-an-quan.md), lật khung bằng `.tqk-fx-strip`, tắt khi máy giảm chuyển động.
 */
function CaptureEffect({ fx, at }: { fx: CaptureFx; at: { cx: number; cy: number } }) {
  const a = fx.attacker;
  const group: FxGroup = a === "t" ? "stomp" : a === "a" || a === "s" ? "blast" : a === "g" ? "arrows" : a === "f" ? "dive" : a === "n" ? "splash" : "slash";
  // Khung tranh rộng 1,8 ô để hiệu ứng tràn ra quanh quân, dễ thấy cả trên điện thoại.
  const size = 1.8;
  return (
    <svg aria-hidden pointerEvents="none" className="tqk-fx" x={at.cx - size / 2} y={at.cy - size / 2} width={size} height={size} viewBox="0 0 256 256" overflow="hidden">
      <image className="tqk-fx-strip" href={fxArt(group)} width={2048} height={256} />
    </svg>
  );
}

export const pieceArt = (type: PieceType) => `/art/tam-quan-ky/quan/${type}.webp`;

/** Quân: một bộ tranh chung cho hai phe (Shan 23/11/2026), nguyên viền đồng của tranh; viền được ngả màu phe (đỏ quân Bộ Lĩnh, chàm quân sứ quân). Chồng quân hiện các quân được chở ở thẻ nhỏ phía dưới. */
export function Token({ stack, cx, cy, selected, slide }: {
  stack: Stack;
  cx: number;
  cy: number;
  selected: boolean;
  /** Trượt vào từ ô cũ (độ dời theo đơn vị sa bàn) mỗi khi `key` đổi; tắt khi máy giảm chuyển động. */
  slide?: { dx: number; dy: number; key: string };
}) {
  const piece = stack.carrier;
  const ref = useRef<SVGGElement>(null);
  const slideKey = slide?.key;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !slide || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Trong SVG, 1px của transform CSS là một đơn vị viewBox.
    el.animate([{ transform: `translate(${slide.dx}px, ${slide.dy}px)` }, { transform: "translate(0, 0)" }], { duration: 450, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
    // Chỉ chạy khi có nước mới.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideKey]);
  const side = piece.color === RED ? "var(--tqk-red)" : "var(--tqk-blue)";
  const r = 0.46;
  return (
    <g ref={ref}>
      <circle cx={cx + 0.03} cy={cy + 0.05} r={r} fill="var(--black)" opacity={0.25} />
      <image href={pieceArt(piece.type)} x={cx - r} y={cy - r} width={r * 2} height={r * 2} />
      <circle cx={cx} cy={cy} r={r * 0.91} fill="none" stroke={side} strokeWidth={r * 0.16} style={{ mixBlendMode: "color" }} />
      {selected && <circle cx={cx} cy={cy} r={0.5} fill="none" stroke="var(--frame-gold)" strokeWidth={0.06} />}
      {piece.hero && <circle cx={cx + 0.31} cy={cy - 0.31} r={0.11} fill="var(--frame-gold)" stroke="var(--tqk-line)" strokeWidth={0.03} />}
      {stack.riders.map((rider, i) => {
        const rx = cx + 0.3 - i * 0.34;
        const ry = cy + 0.34;
        return (
          <g key={i}>
            <image href={pieceArt(rider.type)} x={rx - 0.19} y={ry - 0.19} width={0.38} height={0.38} />
            <circle cx={rx} cy={ry} r={0.19 * 0.91} fill="none" stroke={side} strokeWidth={0.19 * 0.16} style={{ mixBlendMode: "color" }} />
            {rider.hero && <circle cx={rx + 0.13} cy={ry - 0.13} r={0.06} fill="var(--frame-gold)" />}
          </g>
        );
      })}
    </g>
  );
}
