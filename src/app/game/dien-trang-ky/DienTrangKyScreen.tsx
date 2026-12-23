"use client";

// Điền Trang Ký (Shan chốt 27/11/2026): kiểu cờ tỷ phú trên đất mười hai sứ quân. Ba cách chơi:
// - Đấu sứ quân có thưởng: một người với 1–3 sứ quân máy, máy chủ làm trọng tài, vàng theo hạng.
// - Cùng máy: 2–4 ghế, mỗi ghế là người ngồi chung máy hoặc sứ quân máy; trình duyệt tự chạy luật, lưu ván dở, không thưởng.
// - Thương hội: 2–4 người qua Tìm trận, phòng công khai hoặc phòng khóa; chủ phòng thêm được sứ quân máy vào ghế trống.

import { useMatchMusic } from "../audio/AudioProvider";
import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { ELEMENTS, type Element } from "@/core";
import { QUICK_BOT_AFTER_MS } from "@/core/rooms";
import { DTK_COLORS, DTK_GOLD, DTK_REWARDS_PER_DAY, MAX_PLAYERS, act, chooseAction, concludeByAssets, freeColor, newDtk, resign, seatOrder, styleOf, timeoutAction, DTK_TURN_MS, type BotStyle, type DtkAction, type DtkColor, type DtkState, type Seat } from "@/core/dien-trang-ky";
import { Button, ChoiceChip } from "@/components/ui";
import { BottomSheet, ModeBanner, ModeScreen, OrnateFrame, ResultModal, RoomCode, SurrenderButton, TURN_URGENT_SECONDS, usePhoneFill } from "@/components/game-ui";
import { NameAvatar, PlayerAvatar } from "../AccountContext";
import { Portrait } from "../art/portraits";
import { readStorage, writeStorage } from "../formation/storage";
import { ModeGuideTabs } from "../ModeGuide";
import { MODE_TEXT } from "../modeInfo";
import { LandscapePlay } from "../LandscapePlay";
import { PlayCard } from "../PlayCard";
import { RoomActions, RoomKindPicker, RoomList, quickWait, type RoomKind } from "../rooms/RoomLobby";
import { Options, TqkLobby, freshSeed } from "../tam-quan-ky/parts";
import { WaitingHall } from "../WaitingHall";
import type { DtkOpenRoom } from "@/server/dienTrangKy";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { FlagIcon, GemIcon, RefreshIcon, UsersIcon } from "@/components/ui/icons";
import { ElementPicker } from "../vay-thanh-ky/parts";
import { OrbIcon } from "../vay-thanh-ky/Board";
import { ELEMENT_NAME } from "../battle/labels";
import { DTK_RIVALS, DTK_RIVAL_INFO } from "./rivals";
import { House } from "./House";
import { Table } from "./Table";
import { endReason } from "./text";
import { useTurnClock } from "./useTurnClock";
import { DTK_API, SERVER_ERROR, savedServerKind, useServerMatch, type DtkView } from "./useServerMatch";

type PlayMode = "reward" | "local" | "room";
/** Shan 13/12/2026: ba cách chơi thành thẻ cùng hàng Hướng dẫn, thay thẻ Chơi. */
const MODE_TABS = [
  { value: "reward", label: "Đoạt bảo", icon: GemIcon },
  { value: "local", label: "Thư hùng", icon: UsersIcon },
  { value: "room", label: "Thương hội", icon: FlagIcon },
] as const;

const LOCAL_KEY = "reed-banner:dien-trang-ky:local:v1";
/**
 * Máy nghĩ nhanh hay chậm theo tính cách (Shan 13/12/2026): người nóng tính đổ và quyết ngay, người cẩn trọng chờ 1 tới 2
 * giây; mỗi quyết định không quá 2 giây. [đổ xúc xắc, quyết định] tính bằng mili giây, cộng thêm một chút ngẫu nhiên.
 */
const BOT_THINK_MS: Readonly<Record<BotStyle, readonly [number, number]>> = {
  manhCong: [250, 450],
  lieuLinh: [200, 350],
  tuyCo: [500, 900],
  muuPha: [700, 1300],
  tichLuc: [800, 1200],
  laoLuyen: [1000, 1500],
  thuThanh: [1200, 1600],
};
const botDelay = (s: DtkState): number => {
  const [roll, decide] = BOT_THINK_MS[styleOf(s.players[s.turn]!.bot)];
  return Math.min(2000, (s.phase.k === "roll" ? roll : decide) + Math.random() * 400);
};

function readLocal(): DtkState | null {
  try {
    const v = JSON.parse(readStorage(LOCAL_KEY) ?? "null") as DtkState | null;
    return v && v.v === 1 && Array.isArray(v.players) && Array.isArray(v.plots) ? v : null;
  } catch {
    return null;
  }
}

function RivalsPicker({ value, onChange, max, label = "Sứ quân cùng chơi", listRef }: {
  value: readonly string[];
  onChange: (v: string[]) => void;
  max: number;
  label?: string;
  /** Điện thoại: danh sách tự cuộn vừa màn (usePhoneFill), mỗi sứ quân một dòng tính cách. */
  listRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="ui-title-on-wood font-bold">{label} <span className="text-caption font-normal text-on-wood-soft">({value.length}/{max})</span></h2>
      <div ref={listRef} className="ui-scroll-fade grid grid-cols-1 gap-2 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:grid-cols-3"
        role="group" aria-label={label}>
        {DTK_RIVALS.map((r) => {
          const on = value.includes(r.id);
          return (
            <ChoiceChip
              key={r.id}
              selected={on}
              size="md"
              disabled={!on && value.length >= max}
              onClick={() => onChange(on ? value.filter((x) => x !== r.id) : [...value, r.id])}
              className="justify-start text-left"
            >
              <Portrait id={r.id} element={r.element} profession={r.profession} className="size-9 shrink-0" />
              <span className="flex flex-col">
                <span>{r.name}</span>
                <span className="text-caption font-normal opacity-80 max-sm:line-clamp-1">{r.style}: {r.summary}</span>
              </span>
            </ChoiceChip>
          );
        })}
      </div>
    </div>
  );
}

/** Sảnh vừa khung: 12 sứ quân dạng chân dung, bấm để chọn hoặc bỏ (tối đa `max`), tính cách ở dòng nhỏ dưới tên. */
function RivalsPortraits({ value, onChange, max, label = "Sứ quân cùng chơi" }: { value: readonly string[]; onChange: (v: string[]) => void; max: number; label?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="ui-title-on-wood font-bold">{label} <span className="text-caption font-normal text-on-wood-soft">({value.length}/{max})</span></h2>
      <div className="grid grid-cols-6 gap-2" role="group" aria-label={label}>
        {DTK_RIVALS.map((r) => {
          const on = value.includes(r.id);
          const full = !on && value.length >= max;
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={on}
              disabled={full}
              title={`${r.name}, ${r.style}: ${r.summary}`}
              onClick={() => onChange(on ? value.filter((x) => x !== r.id) : [...value, r.id])}
              className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-center transition disabled:cursor-not-allowed disabled:opacity-40 ${on ? "border-frame-gold-hi bg-wood-hi" : "border-transparent opacity-80 hover:border-frame-line hover:opacity-100"}`}
            >
              <Portrait id={r.id} element={r.element} profession={r.profession} className="size-14 fit-short:size-11" />
              <span className={`text-caption leading-tight ${on ? "font-bold text-title-on-wood" : "text-on-wood"}`}>{r.name}</span>
              <span className="text-caption leading-tight text-on-wood-soft">{r.style}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Chọn màu nhà; màu ghế khác đã giữ thì khóa. */
function ColorPicker({ label, value, onChange, taken = [], disabled = false }: { label: string; value: DtkColor; onChange: (c: DtkColor) => void; taken?: readonly DtkColor[]; disabled?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h2 className="ui-title-on-wood text-sm font-bold">{label}</h2>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {DTK_COLORS.map((c) => {
          const locked = taken.includes(c.id) && c.id !== value;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={value === c.id}
              aria-label={`${c.name}${locked ? ", đã có người chọn" : ""}`}
              title={locked ? `${c.name} (đã có người chọn)` : c.name}
              disabled={disabled || locked}
              onClick={() => onChange(c.id)}
              className="relative grid size-9 place-items-center rounded-full border-2 transition disabled:cursor-not-allowed disabled:opacity-30"
              style={{ background: c.hex, borderColor: value === c.id ? "#f5e6b8" : "rgba(0,0,0,0.35)", boxShadow: value === c.id ? "0 0 0 2px #b8860b" : undefined }}
            >
              {locked && <span aria-hidden className="text-base font-bold text-white">×</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Ranking({ state, you, gold }: { state: DtkState; you?: number; gold?: readonly number[] }) {
  return (
    <>
    <p className="mb-2 font-semibold text-on-wood">{endReason(state)}</p>
    <ol className="flex flex-col gap-1">
      {(state.ranking ?? []).map((seat, rank) => (
        <li key={seat} className={you === seat ? "font-semibold" : undefined}>
          Hạng {rank + 1}: {state.players[seat]!.name}{you === seat ? " (bạn)" : ""}
          {gold && gold[rank] ? `, ${gold[rank]} vàng` : ""}
        </li>
      ))}
    </ol>
    </>
  );
}

// ---------- cùng máy ----------

/**
 * Một ghế người ngồi chung máy: hệ (kiểu nhà) và màu nhà trên một khối gọn, để nhiều người cùng chọn được (Shan 14/12/2026).
 * Màu ghế khác đã giữ thì khóa.
 */
/** Một ghế người thật ở sảnh cùng máy: nhà mẫu theo hệ và màu đang chọn, dưới là hệ rồi màu (Shan 14/12/2026: gọn khi bốn người). */
function SeatSetup({ label, element, color, taken, onElement, onColor }: { label: string; element: Element; color: DtkColor; taken: readonly DtkColor[]; onElement: (e: Element) => void; onColor: (c: DtkColor) => void }) {
  const info = DTK_COLORS.find((c) => c.id === color)!;
  return (
    <fieldset className="ui-frame-inset flex min-w-0 items-center gap-3 px-2.5 py-2" title={`${label}: hệ ${ELEMENT_NAME[element]}, ${info.name}`}>
      <legend className="sr-only">{label}</legend>
      <div className="flex w-16 shrink-0 flex-col items-center gap-0.5" aria-hidden>
        <House level={3} element={element} color={info.hex} className="size-12" />
        <p className="ui-title-on-wood text-sm font-bold">{label}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={`Hệ của ${label}`}>
        {ELEMENTS.map((e) => (
          <button key={e} type="button" role="radio" aria-checked={e === element} aria-label={ELEMENT_NAME[e]} title={ELEMENT_NAME[e]} onClick={() => onElement(e)}
            className="grid size-8 place-items-center rounded-full border-2 transition"
            style={{ borderColor: e === element ? "#f5e6b8" : "transparent", background: e === element ? "rgba(245,230,184,0.15)" : undefined }}>
            <OrbIcon element={e} className="size-6" />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={`Màu nhà của ${label}`}>
        {DTK_COLORS.map((c) => {
          const locked = taken.includes(c.id) && c.id !== color;
          return (
            <button key={c.id} type="button" role="radio" aria-checked={c.id === color} aria-label={`${c.name}${locked ? ", đã có người chọn" : ""}`} title={c.name} disabled={locked} onClick={() => onColor(c.id)}
              className="grid size-7 place-items-center rounded-full border-2 transition disabled:cursor-not-allowed disabled:opacity-30"
              style={{ background: c.hex, borderColor: c.id === color ? "#f5e6b8" : "rgba(0,0,0,0.35)", boxShadow: c.id === color ? "0 0 0 2px #b8860b" : undefined }}>
              {locked && <span aria-hidden className="text-sm font-bold text-white">×</span>}
            </button>
          );
        })}
      </div>
      </div>
    </fieldset>
  );
}

/** Ván cùng máy: không còn người thật nào thì chốt ván theo tài sản, không bắt ngồi xem máy đánh nhau (Shan 14/12/2026). */
function endIfNoHumans(s: DtkState): DtkState {
  if (s.phase.k === "ended" || !s.players.some((p) => !p.bot)) return s;
  return s.players.some((p) => !p.bot && !p.out) ? s : concludeByAssets(s);
}

function LocalPlay({ fit }: { fit: boolean }) {
  const [state, setState] = useState<DtkState | null>(null);
  const [humans, setHumans] = useState(1);
  const [elements, setElements] = useState<Element[]>(["hoa", "loi", "thuy", "kim"]);
  const [colors, setColors] = useState<DtkColor[]>(DTK_COLORS.slice(0, MAX_PLAYERS).map((c) => c.id));
  const [rivals, setRivals] = useState<string[]>(["tranLam", "phamBachHo"]);
  const [dismissed, setDismissed] = useState(false);
  const loaded = useRef(false);
  // Điện thoại, Thư hùng (Shan 16/12/2026, "giống Đoạt bảo"): màn đầu là sứ quân cùng chơi; nút Chuẩn bị mở một
  // bảng trượt gộp số người cùng máy, hệ và màu nhà từng người cùng nút Vào ván.
  const phone = useMediaQuery(PHONE_QUERY);
  const [sheet, setSheet] = useState(false);
  const rivalsRef = usePhoneFill<HTMLDivElement>(phone && !state);
  useMatchMusic("dien_trang_ky", state !== null && state.phase.k !== "ended");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- nạp ván dở từ trình duyệt một lần khi mở màn
    setState(readLocal());
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (loaded.current) writeStorage(LOCAL_KEY, state ? JSON.stringify(state) : null);
  }, [state]);

  const [playing, setPlaying] = useState(false);
  const bot = state && state.phase.k !== "ended" ? state.players[state.turn]!.bot : null;
  useEffect(() => {
    // Máy chờ bàn diễn xong nước trước mới đi.
    if (!state || !bot || playing) return;
    const timer = window.setTimeout(() => {
      setState((cur) => {
        if (!cur || cur.phase.k === "ended" || !cur.players[cur.turn]!.bot) return cur;
        const r = act(cur, cur.turn, chooseAction(cur));
        return r.ok ? endIfNoHumans(r.state) : cur;
      });
    }, botDelay(state));
    return () => window.clearTimeout(timer);
  }, [state, bot, playing]);

  // Mỗi quyết định của người thật có DTK_TURN_MS, quá giờ thì tự đổ và chỉ đi tới ô (Shan 13/12 và 23/12/2026).
  const timeUp = useCallback(() => {
    setState((cur) => {
      if (!cur || cur.phase.k === "ended" || cur.players[cur.turn]!.bot) return cur;
      const r = act(cur, cur.turn, timeoutAction(cur));
      return r.ok ? endIfNoHumans(r.state) : cur;
    });
  }, []);
  const turnLeft = useTurnClock(state && !bot && !playing && state.phase.k !== "ended" ? turnKeyOf(state) : null, timeUp);

  const onAction = useCallback((a: DtkAction) => {
    setState((cur) => {
      if (!cur) return cur;
      const r = act(cur, cur.turn, a);
      return r.ok ? endIfNoHumans(r.state) : cur;
    });
  }, []);

  const maxRivals = MAX_PLAYERS - humans;
  const total = humans + Math.min(rivals.length, maxRivals);
  const start = () => {
    // Người chọn màu trước, máy lấy màu còn trống; hệ của máy giữ đúng hệ sứ quân, nhà cùng hệ vẫn khác màu.
    const seats: Seat[] = [];
    for (let i = 0; i < humans; i++) seats.push({ name: humans === 1 ? "Bạn" : `Người ${i + 1}`, element: elements[i]!, bot: null, color: colors[i] });
    for (const id of rivals.slice(0, maxRivals)) {
      const r = DTK_RIVAL_INFO[id]!;
      seats.push({ name: r.name, element: r.element, bot: id, color: freeColor(seats.map((s) => s.color)) });
    }
    setDismissed(false);
    // Thứ tự đi ngẫu nhiên (Shan 14/12/2026).
    const seed = freshSeed();
    setState(newDtk({ seats: seatOrder(seats.length, seed).map((i) => seats[i]!), seed }));
  };

  const colorPickers = Array.from({ length: humans }, (_, i) => (
    <SeatSetup
      key={i}
      label={humans === 1 ? "Bạn" : `Người ${i + 1}`}
      element={elements[i]!}
      color={colors[i]!}
      taken={colors.slice(0, humans).filter((_, j) => j !== i)}
      onElement={(e) => setElements((cur) => cur.map((x, j) => (j === i ? e : x)))}
      onColor={(c) => setColors((cur) => cur.map((x, j) => (j === i ? c : x)))}
    />
  ));
  const startLabel = total < 2 ? "Cần ít nhất hai ghế" : `Vào ván ${total} người`;

  if (!state && fit) {
    const picked = rivals.slice(0, maxRivals);
    return (
      <TqkLobby leftLabel="Ghế trong ván"
        left={
          <>
            <Options label="Số người ngồi chung máy" value={humans} onChange={setHumans} options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n} người` }))} />
            {maxRivals > 0 ? (
              <RivalsPortraits value={picked} onChange={setRivals} max={maxRivals} />
            ) : (
              <p className="text-caption text-on-wood-soft">Bốn người ngồi chung máy đã đủ ghế, không thêm sứ quân máy.</p>
            )}
            <p className="text-caption text-on-wood-soft">Ván cùng máy là giao hữu, không có vàng. Thứ tự đi bốc ngẫu nhiên. Hết người thật thì ván chốt theo tài sản.</p>
          </>
        }
        right={
          <>
            <h2 className="ui-title-on-wood font-bold">Hệ (kiểu nhà) và màu nhà từng người</h2>
            {/* Ghế xếp đúng thứ tự Người 1..4, mỗi ghế một hàng: nhà mẫu bên trái, hệ và màu bên phải (Shan 14/12/2026). */}
            <div className="grid gap-2">{colorPickers}</div>
          </>
        }
        action={
          <>
            <p className="text-[15px]">
              <span className="font-bold text-title-on-wood">{humans} người cùng máy</span>
              {picked.length > 0 ? `, ${picked.map((id) => DTK_RIVAL_INFO[id]!.name).join(", ")}` : ""}
            </p>
            <Button size="lg" disabled={total < 2} onClick={start}>{startLabel}</Button>
          </>
        }
      />
    );
  }

  if (!state && phone) {
    const picked = rivals.slice(0, maxRivals);
    return (
      <div className="flex flex-col gap-4">
        <section className="ui-frame flex flex-col gap-4 p-4" aria-label="Sứ quân cùng chơi">
          {maxRivals > 0 ? (
            <RivalsPicker value={picked} onChange={setRivals} max={maxRivals} listRef={rivalsRef} />
          ) : (
            <p className="text-caption text-on-wood-soft">Bốn người ngồi chung máy đã đủ ghế, không thêm sứ quân máy.</p>
          )}
        </section>
        <div className="ui-action-bar flex items-center gap-3">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-bold text-title-on-wood">{humans} người cùng máy</span>, {picked.length} sứ quân
          </p>
          <Button className="min-h-11 shrink-0" aria-haspopup="dialog" onClick={() => setSheet(true)}>Chuẩn bị</Button>
        </div>
        <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Ghế trong ván"
          footer={
            <div className="flex items-center gap-3">
              <p className="min-w-0 flex-1 text-sm text-on-wood-soft">{total} ghế</p>
              <Button className="min-h-11 shrink-0" disabled={total < 2} onClick={() => { setSheet(false); start(); }}>{startLabel}</Button>
            </div>
          }>
          <div className="flex flex-col gap-4">
            <Options label="Số người ngồi chung máy" value={humans} onChange={setHumans} options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n} người` }))} />
            <div className="grid gap-2">{colorPickers}</div>
            <p className="text-caption text-on-wood-soft">Ván cùng máy là giao hữu, không có vàng. Thứ tự đi bốc ngẫu nhiên.</p>
          </div>
        </BottomSheet>
      </div>
    );
  }

  if (!state) {
    return (
      <section className="ui-frame flex flex-col gap-4 p-4" aria-label="Chuẩn bị ván">
        <Options label="Số người ngồi chung máy" value={humans} onChange={setHumans} options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n} người` }))} />
        {colorPickers}
        {maxRivals > 0 && <RivalsPicker value={rivals.slice(0, maxRivals)} onChange={setRivals} max={maxRivals} />}
        <Button disabled={total < 2} onClick={start}>{startLabel}</Button>
      </section>
    );
  }

  const ended = state.phase.k === "ended";
  const winner = ended ? state.players[state.ranking![0]!]! : null;
  return (
    <PlayArea live={!ended}>
        <Table
          state={state}
          matchId="local"
          controls={(seat) => !state.players[seat]!.bot}
          onAction={onAction}
          onPlaying={setPlaying}
          timer={seatTimer(turnLeft)}
          status={urgentText(turnLeft)}
          toolbar={
            <>
              {!ended && !bot && (
                <SurrenderButton
                  iconOnly
                  size="icon"
                  label="Rời ván"
                  consequence={`${state.players[state.turn]!.name} rời ván, đất về trống.`}
                  onConfirm={() =>
                    setState((cur) => {
                      if (!cur) return cur;
                      const r = resign(cur, cur.turn);
                      return r.ok ? r.state : cur;
                    })
                  }
                />
              )}
              <Button variant="secondary" size="icon" title="Ván mới" aria-label="Ván mới" onClick={() => setState(null)}><RefreshIcon className="size-5" /></Button>
            </>
          }
        />
        {ended && winner && (
          <ResultModal
            open={!dismissed}
            tone={winner.bot ? "lose" : "win"}
            kicker="Điền Trang Ký"
            title={`${winner.name} thành phú hộ`}
            onDismiss={() => setDismissed(true)}
            actions={<Button size="lg" autoFocus onClick={() => setState(null)}>Ván mới</Button>}
          >
            <Ranking state={state} />
            <p className="mt-2 text-caption">Ván cùng máy là giao hữu, không có vàng.</p>
          </ResultModal>
        )}
    </PlayArea>
  );
}

/** Vùng chơi một ván: điện thoại luôn nằm ngang và phủ kín màn, máy khác là thẻ có khung. */
function PlayArea({ live, children }: { live: boolean; children: ReactNode }) {
  return (
    <LandscapePlay
      label="Vùng chơi"
      fallback={(body) => (
        <PlayCard live={live} className="dtk-play sm:mt-5">
          <OrnateFrame aria-label="Vùng chơi" flush className="dtk-frame p-2 sm:p-4">{body}</OrnateFrame>
        </PlayCard>
      )}
    >
      {children}
    </LandscapePlay>
  );
}

// ---------- giờ của lượt ----------

/** Một quyết định: đổi việc, đổi người hay đổi bước là quyết định mới. */
const turnKeyOf = (s: DtkState): string => `${s.evSeq}:${s.turn}:${s.phase.k}`;

/** Vòng giờ quanh thẻ nhà đang đi; `left` tính bằng ms, null là ván không giới hạn giờ. */
const seatTimer = (left: number | null) => (left === null ? undefined : { left: left / 1000, total: DTK_TURN_MS / 1000 });

/** Vòng giờ đã cho biết còn bao lâu; chữ số chỉ hiện ở những giây cuối. */
const urgentText = (left: number | null) => (left !== null && left <= TURN_URGENT_SECONDS * 1000 ? `Còn ${Math.ceil(left / 1000)} giây, quá giờ thì tự đổ và chỉ đi tới ô.` : null);

// ---------- máy chủ ----------

function ServerPlay({ kind, fit }: { kind: "reward" | "room"; fit: boolean }) {
  const m = useServerMatch(kind === "room" ? "room" : "ai");
  const [element, setElement] = useState<Element>("hoa");
  const [color, setColor] = useState<DtkColor>("son");
  const [rivals, setRivals] = useState<string[]>(["tranLam", "phamBachHo", "nguyenKhoan"]);
  const [roomKind, setRoomKind] = useState<RoomKind>("public");
  const [dismissed, setDismissed] = useState(false);
  const v = m.view;
  // Điện thoại, Đoạt bảo (Shan 16/12/2026, "bảng trượt gộp một lần"): màn đầu là sứ quân cùng chơi; nút Chuẩn bị mở
  // một bảng trượt gộp hệ, màu nhà và nút Vào ván.
  const phone = useMediaQuery(PHONE_QUERY) && kind === "reward";
  const [sheet, setSheet] = useState(false);
  const rivalsRef = usePhoneFill<HTMLDivElement>(phone && (!v || v.you < 0));
  useMatchMusic("dien_trang_ky", !!v && v.you >= 0 && v.status !== "waiting" && !!v.state && v.state.phase.k !== "ended");
  const err = m.error ? (SERVER_ERROR[m.error] ?? SERVER_ERROR.network) : null;
  const errorLine = err && <p role="alert" className="text-caption text-[var(--danger,#e57373)]">{err}</p>;

  // Phòng đấu người: máy chủ giữ giờ. Đấu sứ quân: chỉ có một người chờ, trình duyệt tự đếm và gửi lệnh khi hết giờ.
  const [playing, setPlaying] = useState(false);
  const solo = kind === "reward" && v?.state && v.status === "playing" && v.state.turn === v.you && v.state.phase.k !== "ended" && !playing && !m.busy ? v.state : null;
  const soloLeft = useTurnClock(solo && turnKeyOf(solo), () => solo && void m.act(timeoutAction(solo)));
  const turnLeft = kind === "reward" ? soloLeft : m.turnLeft;

  const goldNote = (
    <p className="text-caption text-on-wood-soft">
      Vàng theo hạng: ván 2 người {DTK_GOLD[2]![0]} vàng cho hạng nhất; 3 người {DTK_GOLD[3]!.slice(0, 2).join(" và ")}; 4 người {DTK_GOLD[4]!.slice(0, 3).join(", ")} cho ba hạng đầu. Tối đa {DTK_REWARDS_PER_DAY} ván có vàng mỗi ngày.
    </p>
  );
  const startAi = () => { setDismissed(false); void m.startAi(element, color, rivals); };
  const roomNote = (
    <>
      <p className="text-caption text-on-wood-soft">
        Tìm trận ghép tới bốn người, đủ bốn là vào ván; sau {QUICK_BOT_AFTER_MS / 1000} giây thì sứ quân ngồi vào ghế trống. Phòng tự mở có 2 tới 4 ghế, chủ phòng khai cuộc và thêm được sứ quân máy.
      </p>
      <p className="text-caption text-on-wood-soft">Thứ tự đi bốc ngẫu nhiên. Mỗi quyết định có {DTK_TURN_MS / 1000} giây. Màu nhà chia ngẫu nhiên lúc vào phòng, trong phòng đổi được sang màu chưa ai giữ.</p>
    </>
  );
  const rooms = (
    <RoomList<DtkOpenRoom> url={DTK_API} busy={m.busy} detail={(r) => (r.bots ? `có ${r.bots} sứ quân máy` : "toàn người thật")} onEnter={(r) => { setDismissed(false); void m.enter(r.id, element); }} />
  );
  const roomActions = (
    <RoomActions busy={m.busy} kind={roomKind}
      onFind={() => { setDismissed(false); void m.find(element); }}
      onHost={() => { setDismissed(false); void m.host(element, roomKind); }}
      onJoin={(code) => { setDismissed(false); void m.join(code, element); }} />
  );

  if ((!v || v.you < 0) && fit) {
    return kind === "reward" ? (
      <TqkLobby leftLabel="Ghế trong ván"
        left={<RivalsPortraits value={rivals} onChange={setRivals} max={MAX_PLAYERS - 1} />}
        right={
          <>
            <ElementPicker label="Hệ của bạn (kiểu nhà)" value={element} onChange={setElement} />
            <ColorPicker label="Màu nhà của bạn" value={color} onChange={setColor} />
            {goldNote}
            {errorLine}
          </>
        }
        action={
          <>
            <p className="text-[15px]">
              {rivals.length > 0 ? (
                <>
                  <span className="font-bold text-title-on-wood">Đấu {rivals.length} sứ quân</span>: {rivals.map((id) => DTK_RIVAL_INFO[id]!.name).join(", ")}
                </>
              ) : (
                "Chọn ít nhất một sứ quân"
              )}
            </p>
            <Button size="lg" disabled={m.busy || rivals.length < 1} onClick={startAi}>Vào ván</Button>
          </>
        }
      />
    ) : (
      <TqkLobby leftLabel="Nhà của bạn và phòng"
        left={
          <>
            <ElementPicker row label="Hệ của bạn (kiểu nhà)" value={element} onChange={setElement} />
            <RoomKindPicker value={roomKind} onChange={setRoomKind} />
            {roomNote}
            {goldNote}
          </>
        }
        right={
          <>
            {rooms}
            {errorLine}
          </>
        }
        action={roomActions}
      />
    );
  }

  if ((!v || v.you < 0) && phone) {
    return (
      <div className="flex flex-col gap-4">
        <section className="ui-frame flex flex-col gap-4 p-4" aria-label="Sứ quân cùng chơi">
          <RivalsPicker value={rivals} onChange={setRivals} max={MAX_PLAYERS - 1} listRef={rivalsRef} />
          {errorLine}
        </section>
        <div className="ui-action-bar flex items-center gap-3">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-bold text-title-on-wood">{rivals.length} sứ quân</span>, hệ {ELEMENT_NAME[element]}
          </p>
          <Button className="min-h-11 shrink-0" aria-haspopup="dialog" disabled={rivals.length < 1} onClick={() => setSheet(true)}>
            {rivals.length < 1 ? "Chọn sứ quân" : "Chuẩn bị"}
          </Button>
        </div>
        <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Nhà của bạn"
          footer={
            <div className="flex items-center gap-3">
              <p className="min-w-0 flex-1 text-sm text-on-wood-soft">Đấu {rivals.length} sứ quân</p>
              <Button className="min-h-11 shrink-0" disabled={m.busy || rivals.length < 1} onClick={() => { setSheet(false); startAi(); }}>Vào ván</Button>
            </div>
          }>
          <div className="flex flex-col gap-4">
            <ElementPicker label="Hệ của bạn (kiểu nhà)" value={element} onChange={setElement} />
            <ColorPicker label="Màu nhà của bạn" value={color} onChange={setColor} />
            {goldNote}
          </div>
        </BottomSheet>
      </div>
    );
  }

  if (!v || v.you < 0) {
    return (
      <section className="ui-frame flex flex-col gap-4 p-4" aria-label="Chuẩn bị ván">
        <ElementPicker label="Hệ của bạn (kiểu nhà)" value={element} onChange={setElement} />
        {kind === "reward" && <ColorPicker label="Màu nhà của bạn" value={color} onChange={setColor} />}
        {kind === "reward" ? (
          <>
            <RivalsPicker value={rivals} onChange={setRivals} max={MAX_PLAYERS - 1} />
            {goldNote}
            <Button disabled={m.busy || rivals.length < 1} onClick={startAi}>
              {rivals.length < 1 ? "Chọn ít nhất một sứ quân" : `Vào ván với ${rivals.length} sứ quân`}
            </Button>
          </>
        ) : (
          <>
            <RoomKindPicker value={roomKind} onChange={setRoomKind} />
            {roomNote}
            <div className="flex flex-wrap items-center gap-3">{roomActions}</div>
            {rooms}
          </>
        )}
        {errorLine}
      </section>
    );
  }

  if (v.access === "quick" && (v.status === "waiting" || !v.state)) return <QuickWait v={v} m={m} errorLine={errorLine} />;
  if (v.status === "waiting" || !v.state) return <Lobby v={v} m={m} errorLine={errorLine} />;

  const state = v.state;
  const ended = state.phase.k === "ended";
  const rank = state.ranking?.indexOf(v.you) ?? -1;
  const turnSeat = state.turn;
  const status = ended
    ? null
    : turnSeat === v.you
      ? urgentText(turnLeft)
      : `Chờ ${state.players[turnSeat]!.name}.`;
  const newGame = () => {
    m.leave();
    setDismissed(false);
  };
  return (
    <PlayArea live={!ended}>
        <Table
          key={v.id}
          state={state}
          matchId={v.id}
          me={v.you}
          onPlaying={setPlaying}
          timer={seatTimer(turnLeft)}
          controls={(seat) => seat === v.you}
          onAction={(a) => void m.act(a)}
          busy={m.busy}
          status={<>{status}{errorLine}</>}
          toolbar={
            <>
              {!ended && !state.players[v.you]!.out && (
                <SurrenderButton iconOnly size="icon" label="Rời ván" consequence="Bạn rời ván như phá sản, đất về trống, hạng tính theo lúc rời." onConfirm={() => void m.resign()} />
              )}
              {(ended || state.players[v.you]!.out) && <Button variant="secondary" size="icon" title="Ván mới" aria-label="Ván mới" onClick={newGame}><RefreshIcon className="size-5" /></Button>}
            </>
          }
        />
        {ended && (
          <ResultModal
            open={!dismissed}
            tone={rank === 0 ? "win" : "lose"}
            kicker="Điền Trang Ký"
            title={rank === 0 ? "Bạn thành phú hộ!" : `Bạn đứng hạng ${rank + 1}`}
            onDismiss={() => setDismissed(true)}
            actions={<Button size="lg" autoFocus onClick={newGame}>Ván mới</Button>}
          >
            <Ranking state={state} you={v.you} gold={DTK_GOLD[state.players.length]} />
            <p className="mt-2">
              {v.reward ? `Bạn nhận ${v.reward} vàng.` : v.rewardCapped ? `Hôm nay đã đủ ${DTK_REWARDS_PER_DAY} ván có vàng, ván này không cộng thêm.` : "Hạng này không có vàng."}
            </p>
          </ResultModal>
        )}
    </PlayArea>
  );
}

/** Đang Tìm trận: ai vào tới đâu ngồi tới đó, hết một phút thì sứ quân ngồi vào ghế trống. */
function QuickWait({ v, m, errorLine }: { v: DtkView; m: ReturnType<typeof useServerMatch>; errorLine: ReactNode }) {
  const seat = (i: number) => {
    const s = v.seats[i];
    return s ? { key: `s${i}`, art: i === v.you ? <PlayerAvatar className="size-full" /> : <NameAvatar name={s.name} className="size-full" />, name: i === v.you ? "Bạn" : s.name, note: `Hệ ${ELEMENT_NAME[s.element]}` } : { key: `s${i}` };
  };
  const others = [0, 1, 2, 3].filter((i) => i !== v.you);
  return (
    <WaitingHall
      title="Đang tìm người cùng chơi"
      note={`Đủ bốn người là vào ván ngay. Sau ${QUICK_BOT_AFTER_MS / 1000} giây thì sứ quân ngồi vào ghế trống.`}
      wait={quickWait(v.waitedMs)}
      mine={[seat(v.you)]}
      foes={others.map(seat)}
    >
      <Button variant="secondary" disabled={m.busy} onClick={() => void m.cancel()}>Thôi tìm</Button>
      {errorLine}
    </WaitingHall>
  );
}

function Lobby({ v, m, errorLine }: { v: DtkView; m: ReturnType<typeof useServerMatch>; errorLine: ReactNode }) {
  const used = new Set(v.seats.map((s) => s.bot).filter(Boolean));
  const free = DTK_RIVALS.filter((r) => !used.has(r.id));
  const room = v.seats.length < MAX_PLAYERS;
  return (
    <section className="ui-frame phone-grow flex flex-1 flex-col gap-4 p-4" aria-label="Phòng chờ">
      <div>
        <RoomCode code={v.code ?? ""} />
        <p className="text-caption text-on-wood-soft">{!v.host ? "Chờ chủ phòng khai cuộc." : v.access === "public" ? "Phòng công khai: ai cũng thấy trong danh sách phòng đang chờ. Bạn cũng có thể gửi mã cho bạn bè." : "Phòng khóa: gửi mã này cho bạn bè để họ vào phòng."}</p>
      </div>
      <ul className="flex flex-col gap-1.5" aria-label="Ghế trong phòng">
        {v.seats.map((s, i) => {
          const info = s.bot ? DTK_RIVAL_INFO[s.bot] : null;
          return (
            <li key={i} className="ui-frame-inset flex items-center gap-2 p-2">
              <span aria-hidden className="size-4 shrink-0 rounded-full border border-black/40" style={{ background: DTK_COLORS.find((c) => c.id === s.color)?.hex }} />
              {info ? <Portrait id={info.id} element={info.element} profession={info.profession} className="size-8 shrink-0" /> : i === v.you ? <PlayerAvatar className="size-8 shrink-0" /> : <NameAvatar name={s.name} className="size-8 shrink-0 text-sm" />}
              <span className="flex-1 text-on-wood">{s.name}{i === v.you ? " (bạn)" : ""}{i === 0 ? ", chủ phòng" : ""}{info ? `, máy ${info.style}` : ""}</span>
              {v.host && i > 0 && <Button size="sm" variant="secondary" disabled={m.busy} onClick={() => void m.removeSeat(i)}>Mời ra</Button>}
            </li>
          );
        })}
        {v.seats.length < MAX_PLAYERS && (
          <li className="ui-frame-inset flex animate-pulse items-center gap-2 border-dashed p-2 text-on-wood-soft motion-reduce:animate-none">
            <span aria-hidden className="size-8 shrink-0 rounded-full border-2 border-dashed border-frame-gold/40" />
            Còn {MAX_PLAYERS - v.seats.length} ghế trống, đang chờ người vào
          </li>
        )}
      </ul>
      {v.seats[v.you] && (
        <ColorPicker
          label="Màu nhà của bạn (chia ngẫu nhiên lúc vào phòng, đổi được sang màu chưa ai giữ)"
          value={v.seats[v.you]!.color}
          taken={v.seats.filter((_, i) => i !== v.you).map((s) => s.color)}
          disabled={m.busy}
          onChange={(c) => void m.setColor(c)}
        />
      )}
      <p className="text-caption text-on-wood-soft">Thứ tự đi bốc ngẫu nhiên khi khai cuộc.</p>
      {v.host && room && (
        <div className="flex flex-col gap-2">
          <h2 className="ui-title-on-wood font-bold">Thêm sứ quân máy vào ghế trống</h2>
          <div className="flex flex-wrap gap-2">
            {free.map((r) => (
              <ChoiceChip key={r.id} selected={false} size="md" disabled={m.busy} onClick={() => void m.addBot(r.id)}>
                <Portrait id={r.id} element={r.element} profession={r.profession} className="size-7 shrink-0" />
                {r.name}
              </ChoiceChip>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {v.host && <Button disabled={m.busy || v.seats.length < 2} onClick={() => void m.start()}>{v.seats.length < 2 ? "Cần ít nhất hai ghế" : `Khai cuộc ${v.seats.length} người`}</Button>}
        <Button variant="secondary" disabled={m.busy} onClick={() => void m.cancel()}>{v.host ? "Đóng phòng" : "Rời phòng"}</Button>
      </div>
      {errorLine}
    </section>
  );
}

export default function DienTrangKyScreen() {
  const [mode, setMode] = useState<PlayMode>("reward");
  useEffect(() => {
    const server = savedServerKind();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mở đúng cách chơi của ván dở khi tải lại trang
    if (server) setMode(server === "room" ? "room" : "reward");
    else if (readLocal()) setMode("local");
  }, []);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const playTabs = { items: MODE_TABS, value: mode, onChange: (v: string) => setMode(v as PlayMode) };
  return (
    <ModeScreen card fit="scroll" label="Điền Trang Ký">
      <ModeBanner fit
        title="Điền Trang Ký"
        kicker="Phú hộ, bản thử"
        description={MODE_TEXT.DIEN_TRANG_KY}
        phoneStats={false}
        stats={[{ label: "Cách chơi", value: mode === "reward" ? "Sứ quân" : mode === "local" ? "Cùng máy" : "Đấu người" }]}
      />
      <ModeGuideTabs fit scene="DIEN_TRANG_KY" playTabs={playTabs}>
        {mode === "local" ? <LocalPlay fit={fit} /> : <ServerPlay key={mode} kind={mode} fit={fit} />}
      </ModeGuideTabs>
    </ModeScreen>
  );
}
