"use client";

// Trận Đồ (Binh Pháp): bày quân lệnh theo nghề hoặc hệ để khai thông toàn bộ sa bàn, mỗi ô khai thông lộ một mảnh bản đồ.
// Chơi thường chạy offline (không thưởng, không xếp hạng, ván dở lưu ở trình duyệt); xếp hạng chạy trên server (ván nằm ở
// server, client chỉ giữ bản công khai). Luật ở src/core/binh-phap, spec ở docs/02-game-modes/tran-do/gdd.md,
// giao diện ở docs/05-ui-ux/screens/tran-do.md.

import { SceneSkeleton } from "../SceneSkeleton";
import { ModeScreen as GameModeScreen, OrnateFrame, ResultModal, SurrenderButton } from "@/components/game-ui";
import { buttonVariants } from "@/components/ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CUSTOM_RULESET_ID,
  checkPlacement,
  createPuzzle,
  idx,
  legalPlacements,
  parsePuzzle,
  playableCount,
  RULESETS,
  rulesetById,
  serializePuzzle,
  themeOfState,
  transition,
  type PlacementCheck,
  type PuzzleEvent,
  type PuzzleState,
  type Ruleset,
} from "@/core/binh-phap";
import { useAudio } from "../audio/AudioProvider";
import BoardView, { type Sweep } from "./BoardView";
import { CommandCard, HeatFlames, HintToggle, MobileBar, ProgressMeter, TutorialTip, tutorialText } from "./Hud";
import { mapFor, type FormationMap } from "./maps";
import ModeScreen from "./ModeScreen";
import { preloadPortraits } from "./preload";
import { cuesForEvents, FORMATION_PRELOAD, isPerfectPlacement, musicFor, REJECT, tensionLayer } from "./sounds";
import { fetchProfile, sendProfileAction } from "../battle/online";
import { claimRanked, fetchOverview, moveRanked, startRanked, toPuzzleState, type FormationView, type Overview } from "./rankedClient";
import { PlayCard } from "../PlayCard";
import { ColumnFill } from "../ColumnFill";
import {
  BEST_KEY,
  SAVE_KEY,
  addToCollection,
  markTutorialDone,
  readBest,
  readCollection,
  readHints,
  readStorage,
  tutorialDone,
  writeHints,
  writeStorage,
} from "./storage";

const freshSeed = () => (Math.random() * 0x100000000) >>> 0;

const REASON_TEXT: Record<Extract<PlacementCheck, { ok: false }>["reason"], string> = {
  outOfBounds: "Ngoài sa bàn.",
  blocked: "Ô chướng ngại, không đặt được quân.",
  occupied: "Ô này đã có quân.",
  empty: "Thu Hồi chỉ đặt lên ô đang có quân.",
  notAdjacent: "Quân phải đặt sát một quân khác (trên, dưới, trái hoặc phải).",
  mismatch: "Phải cùng nghề hoặc cùng hệ với từng quân kề.",
};

function describeEvents(events: readonly PuzzleEvent[]): string {
  const phrases: string[] = [];
  for (const e of events) {
    if (e.type === "lineCleared") phrases.push(e.axis === "row" ? `Dọn hàng ${e.index + 1}.` : `Dọn cột ${e.index + 1}.`);
    if (e.type === "erased") phrases.push("Đã thu hồi quân.");
    if (e.type === "discarded") phrases.push("Đã bỏ lệnh.");
    if (e.type === "won") phrases.push("Khai thông toàn bộ sa bàn!");
    if (e.type === "lost") phrases.push(e.reason === "surrender" ? "Đã đầu hàng." : "Bỏ lệnh quá nhiều, thua trận.");
  }
  return phrases.join(" ");
}

let sweepId = 0;
const sweepsOf = (events: readonly PuzzleEvent[]): Sweep[] =>
  events.flatMap((e) => (e.type === "lineCleared" ? [{ id: ++sweepId, axis: e.axis, index: e.index }] : []));

/** Gộp bộ sưu tập ở máy với hồ sơ: đẩy phần còn thiếu lên server, trả bộ đã gộp (null nếu không tải được hồ sơ). */
async function syncCollection(): Promise<string[] | null> {
  const r = await fetchProfile();
  if (!r.profile) return null;
  const remote = r.profile.formation?.collection ?? [];
  const local = readCollection();
  const missing = local.filter((id) => !remote.includes(id));
  const merged = missing.length > 0 ? ((await sendProfileAction({ type: "collectPlaces", ids: missing })).profile?.formation?.collection ?? remote) : remote;
  const union = [...new Set([...local, ...merged])];
  for (const id of union) if (!local.includes(id)) addToCollection(id);
  return union;
}

export default function FormationScreen({ rankedEnabled = false }: { rankedEnabled?: boolean }) {
  const [state, setState] = useState<PuzzleState | null>(null);
  const [ready, setReady] = useState(false);
  const [best, setBest] = useState<Record<string, number>>({});
  const [collection, setCollection] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [last, setLast] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  // Ô đang rê chuột: BoardView vẫn báo về, nhưng dòng "hàng x, cột y đặt được" đã bỏ (Shan 21/11/2026).
  const [, setPeek] = useState<number | null>(null);
  const [sweeps, setSweeps] = useState<Sweep[]>([]);
  const [hintPref, setHintPref] = useState<boolean | null>(null);
  const [tipDone, setTipDone] = useState(true);
  const boardRef = useRef<HTMLDivElement>(null);
  // Chế độ xếp hạng: ván nằm ở server, client chỉ giữ bản công khai.
  const [ranked, setRanked] = useState<FormationView | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [busy, setBusy] = useState(false);
  const [claimNote, setClaimNote] = useState("");
  // Đã đăng nhập thì bộ sưu tập địa danh cũng ghi vào hồ sơ (V2-05); khách chỉ lưu ở máy.
  const signedIn = useRef(false);
  const audio = useAudio();

  // Nạp ván dở và lựa chọn đã lưu sau khi hiển thị lần đầu: server không có localStorage nên tránh lệch hydration.
  useEffect(() => {
    const saved = parsePuzzle(readStorage(SAVE_KEY));
    /* eslint-disable react-hooks/set-state-in-effect -- đọc kho trình duyệt chỉ có ở client */
    if (saved && saved.phase === "playing") setState(saved);
    setBest(readBest());
    setCollection(readCollection());
    setHintPref(readHints());
    setTipDone(tutorialDone());
    /* eslint-enable react-hooks/set-state-in-effect */
    setReady(true);
    void fetchOverview().then((o) => {
      setOverview(o);
      signedIn.current = o.canPlay;
      if (o.canPlay) void syncCollection().then((c) => c && setCollection(c));
    });
  }, []);

  // Vệt sáng dọn hàng tự tắt sau khi chạy xong.
  useEffect(() => {
    if (sweeps.length === 0) return;
    const t = window.setTimeout(() => setSweeps([]), 800);
    return () => window.clearTimeout(t);
  }, [sweeps]);

  const refreshOverview = useCallback(() => void fetchOverview().then(setOverview), []);

  const collect = useCallback((id: string) => {
    setCollection(addToCollection(id));
    if (signedIn.current) void sendProfileAction({ type: "collectPlaces", ids: [id] });
  }, []);

  const start = useCallback((rules: Ruleset) => {
    const s = createPuzzle(rules, freshSeed());
    writeStorage(SAVE_KEY, serializePuzzle(s));
    setState(s);
    setMessage("");
    setLast(null);
    setFocus(0);
    setSweeps([]);
  }, []);

  const leave = useCallback(() => {
    writeStorage(SAVE_KEY, null);
    setState(null);
    setMessage("");
    setSweeps([]);
  }, []);

  const apply = useCallback(
    (command: Parameters<typeof transition>[1]) => {
      if (!state) return;
      const t = transition(state, command);
      if (!t.ok) {
        const c = command.kind === "place" ? checkPlacement(state, state.hand, command.row, command.col) : null;
        setMessage(c && !c.ok ? REASON_TEXT[c.reason] : "Lệnh không hợp lệ.");
        audio.play(REJECT.id);
        return;
      }
      for (const c of cuesForEvents(t.events, state.discardHeat)) audio.play(c.id, { rate: c.rate });
      if (command.kind === "place" && isPerfectPlacement(state, command.row, command.col)) audio.play("formation.match");
      setState(t.state);
      setLast(command.kind === "place" ? idx(state.width, command.row, command.col) : null);
      setSweeps(sweepsOf(t.events));
      setMessage(describeEvents(t.events));
      if (t.state.phase === "playing") writeStorage(SAVE_KEY, serializePuzzle(t.state));
      else {
        writeStorage(SAVE_KEY, null);
        if (t.state.phase === "won") {
          const rules = t.state.custom ?? rulesetById(t.state.rulesetId);
          if (rules) collect(mapFor(rules.id, themeOfState(t.state)).id);
          if (t.state.rulesetId !== CUSTOM_RULESET_ID) {
            setBest((prev) => {
              const next = { ...prev, [t.state.rulesetId]: Math.max(prev[t.state.rulesetId] ?? 0, t.state.score) };
              writeStorage(BEST_KEY, JSON.stringify(next));
              return next;
            });
          }
        }
      }
    },
    [state, collect, audio],
  );

  const playRanked = useCallback(
    async (level: string) => {
      if (busy) return;
      setBusy(true);
      setMessage("");
      const r = await startRanked(level);
      setBusy(false);
      if (!r.ok) {
        setClaimNote(r.status === 403 ? "Chế độ xếp hạng chưa mở." : r.status === 401 ? "Cần trình danh để chơi xếp hạng." : "Chưa mở được ván xếp hạng. Xin thử lại.");
        return;
      }
      setClaimNote("");
      setRanked(r.data.view);
      setLast(null);
      setFocus(0);
      setSweeps([]);
    },
    [busy],
  );

  const leaveRanked = useCallback(() => {
    setRanked(null);
    setMessage("");
    setSweeps([]);
    refreshOverview();
  }, [refreshOverview]);

  const applyRanked = useCallback(
    async (command: Parameters<typeof transition>[1]) => {
      if (!ranked || busy || ranked.status !== "playing") return;
      const local = toPuzzleState(ranked);
      // Báo lỗi luật ngay trên máy cho đỡ tốn một lượt gọi server; server vẫn kiểm lại mọi lệnh.
      if (command.kind === "place") {
        const c = checkPlacement(local, local.hand, command.row, command.col);
        if (!c.ok) {
          audio.play(REJECT.id);
          return setMessage(REASON_TEXT[c.reason]);
        }
      }
      setBusy(true);
      const r = await moveRanked(ranked.level, ranked.seq, command);
      setBusy(false);
      if (!r.ok) {
        if (r.data.view) setRanked(r.data.view);
        setMessage(r.data.reason ? "Lệnh không hợp lệ." : r.data.error === "conflict" ? "Ván vừa được cập nhật, đã tải lại." : "Lệnh chưa tới nơi. Xin thử lại.");
        return;
      }
      for (const c of cuesForEvents(r.data.events, local.discardHeat)) audio.play(c.id, { rate: c.rate });
      if (command.kind === "place" && isPerfectPlacement(local, command.row, command.col)) audio.play("formation.match");
      setRanked(r.data.view);
      setLast(command.kind === "place" ? idx(local.width, command.row, command.col) : null);
      setSweeps(sweepsOf(r.data.events));
      setMessage(describeEvents(r.data.events));
      if (r.data.view.status === "won") collect(mapFor(r.data.view.level, r.data.view.puzzle.theme).id);
    },
    [ranked, busy, collect, audio],
  );

  const claim = useCallback(
    async (level: string, period: string) => {
      const r = await claimRanked(level, period);
      if (r.ok) audio.play("formation.rank");
      setClaimNote(r.ok ? `Đã nhận ${r.data.gold} vàng${r.data.tickets ? `, ${r.data.tickets} phiếu Tầm Tướng Ký` : ""} (hạng ${r.data.rank}/${r.data.winners}).` : "Chưa nhận được thưởng. Xin thử lại sau.");
      refreshOverview();
    },
    [refreshOverview, audio],
  );

  // Ván đang chơi: ván xếp hạng (bản công khai từ server) hoặc ván chơi thường (ở máy).
  const playState: PuzzleState | null = ranked ? toPuzzleState(ranked) : state;
  const playRules: Ruleset | null = ranked ? (rulesetById(ranked.level) ?? null) : state ? (state.custom ?? rulesetById(state.rulesetId) ?? null) : null;
  // Tải sẵn chân dung để quân hiện đủ gương mặt ngay, không trễ 1–2 giây: ngay khi vào màn chọn bậc (mọi bậc, Thường trước), và bộ luật đang chơi.
  useEffect(() => {
    [...RULESETS].sort((x, y) => Number(y.id === "thuong") - Number(x.id === "thuong")).forEach((r) => preloadPortraits(r));
  }, []);
  useEffect(() => {
    if (playRules) preloadPortraits(playRules);
  }, [playRules]);
  // Âm thanh: tải sẵn cue, nhạc theo màn (chọn bậc, đang chơi, kết quả), lớp căng thẳng theo thanh Bỏ Lệnh; rời Trận Đồ thì tắt nhạc.
  const { preload, playMusic, stopMusic, setLayer } = audio;
  useEffect(() => preload(FORMATION_PRELOAD), [preload]);
  const music = ready ? musicFor(playState) : null;
  useEffect(() => {
    if (music) playMusic(music);
  }, [music, playMusic]);
  useEffect(() => () => stopMusic(600), [stopMusic]);
  const heatLayer = playState && playRules && playState.phase === "playing" ? tensionLayer(playState.discardHeat, playRules.maxHeat) : 0;
  useEffect(() => setLayer(heatLayer), [heatLayer, setLayer]);
  const theme = ranked ? ranked.puzzle.theme : state ? themeOfState(state) : 0;
  const rankedBusy = ranked ? busy : false;

  /** Lệnh cuối cùng là đầu hàng: bảng kết quả nói "Đã đầu hàng" thay vì lý do thua do bỏ lệnh. */
  const [gaveUp, setGaveUp] = useState(false);
  const onCommand = useCallback(
    (c: Parameters<typeof transition>[1]) => {
      setGaveUp(c.kind === "surrender");
      if (ranked) void applyRanked(c);
      else apply(c);
    },
    [ranked, applyRanked, apply],
  );

  if (!ready) return <Shell fit><SceneSkeleton scene="FORMATION" label="Đang bày sa bàn…" /></Shell>;

  if (!playState || !playRules)
    return (
      <Shell fit>
        <ModeScreen
          overview={overview}
          rankedEnabled={rankedEnabled}
          best={best}
          busy={busy}
          note={claimNote || message}
          collection={collection}
          onPlayRanked={(l) => void playRanked(l)}
          onClaim={(l, p) => void claim(l, p)}
          onStart={start}
          onExpire={refreshOverview}
        />
      </Shell>
    );

  const hintsOn = hintPref ?? playRules.id === "huong-dan";
  return (
    <Shell fit>
      <PlayView
        state={playState}
        rules={playRules}
        theme={theme}
        message={message}
        last={last}
        focus={focus}
        setFocus={setFocus}
        setPeek={setPeek}
        boardRef={boardRef}
        sweeps={sweeps}
        hintsOn={hintsOn}
        onToggleHints={() => {
          writeHints(!hintsOn);
          setHintPref(!hintsOn);
        }}
        tipVisible={!tipDone && playRules.id === "huong-dan" && !ranked}
        onDismissTip={() => {
          markTutorialDone();
          setTipDone(true);
        }}
        onCommand={onCommand}
        busy={rankedBusy}
        onRestart={() => (ranked ? leaveRanked() : start(playRules))}
        onLeave={ranked ? leaveRanked : leave}
        best={best[playRules.id] ?? 0}
        ranked={ranked ? { period: ranked.period, rank: ranked.rank, score: ranked.score } : undefined}
        gaveUp={gaveUp}
      />
    </Shell>
  );
}

/** `fit`: sảnh (chọn ván) vừa khung máy tính, phần dưới thẻ tự cuộn; lúc đang chơi thì trang cuộn như cũ. */
function Shell({ children, fit }: { children: React.ReactNode; fit?: boolean }) {
  return (
    <GameModeScreen card fit={fit ? "scroll" : undefined} label="Trận Đồ" className={fit ? "campaign-atlas max-xl:pb-10" : "campaign-atlas pb-10"}>
      {children}
    </GameModeScreen>
  );
}

function PlayView({
  state,
  rules,
  theme,
  message,
  last,
  focus,
  setFocus,
  setPeek,
  boardRef,
  sweeps,
  hintsOn,
  onToggleHints,
  tipVisible,
  onDismissTip,
  onCommand,
  busy,
  onRestart,
  onLeave,
  best,
  ranked,
  gaveUp,
}: {
  state: PuzzleState;
  rules: Ruleset;
  theme: number;
  message: string;
  last: number | null;
  focus: number;
  setFocus: (i: number) => void;
  setPeek: (i: number | null) => void;
  boardRef: React.RefObject<HTMLDivElement | null>;
  sweeps: readonly Sweep[];
  hintsOn: boolean;
  onToggleHints: () => void;
  tipVisible: boolean;
  onDismissTip: () => void;
  onCommand: (c: Parameters<typeof transition>[1]) => void;
  busy: boolean;
  onRestart: () => void;
  onLeave: () => void;
  best: number;
  /** Có khi đang chơi xếp hạng: không có Ván mới, kết quả chờ kỳ khép lại mới nhận thưởng. */
  ranked?: { period: string; rank: number | null; score: number | null };
  gaveUp: boolean;
}) {
  const { width, height } = state;
  const finished = state.phase !== "playing";
  const playing = !finished && !busy;
  const legal = useMemo(() => new Set(legalPlacements(state)), [state]);
  const total = useMemo(() => playableCount(state.cells), [state.cells]);
  const map = mapFor(rules.id, theme);
  const noMove = legal.size === 0;
  const tip = tipVisible ? tutorialText(state, noMove) : null;
  const won = state.phase === "won";
  // Hộp kết quả tự mở mỗi khi ván vừa kết thúc; đóng để ngắm bản đồ, mở lại bằng nút ở cột hỗ trợ.
  const [resultOpen, setResultOpen] = useState(true);
  const [seenFinished, setSeenFinished] = useState(finished);
  if (seenFinished !== finished) {
    setSeenFinished(finished);
    setResultOpen(true);
  }


  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <header>
          <p className="text-caption font-semibold tracking-[0.25em] text-frame-gold uppercase">
            {ranked ? `Kỳ ${ranked.period}, ` : ""}Sa bàn {width}×{height}
          </p>
          <h1 className="ui-title-on-wood font-serif text-3xl font-bold">Trận Đồ – {rules.name}{ranked ? " (xếp hạng)" : ""}</h1>
        </header>
        <div className="flex flex-wrap gap-2">
          {!finished && (
            <SurrenderButton
              size="md"
              disabled={busy}
              consequence={
                ranked
                  ? `Ván xếp hạng kỳ ${ranked.period} tính là thua: không vào bảng công trạng, không có thưởng, và kỳ này không đánh lại được.`
                  : "Ván này tính là thua. Chế độ chơi thường không mất gì, bạn có thể bày ván mới ngay."
              }
              onConfirm={() => onCommand({ kind: "surrender" })}
            />
          )}
          {ranked ? (
            <button type="button" onClick={onLeave} className={buttonVariants({ variant: "secondary", className: "min-h-11 px-4" })}>Về danh sách</button>
          ) : (
            <>
              <button type="button" onClick={onRestart} className={buttonVariants({ variant: "secondary", className: "min-h-11 px-4" })}>Ván mới</button>
              <button type="button" onClick={onLeave} className={buttonVariants({ variant: "secondary", className: "min-h-11 px-4" })}>Đổi bậc</button>
            </>
          )}
        </div>
      </div>

      <PlayCard label="Sa bàn Trận Đồ" className="fm-fit">
      {/* Hai cột bọc thẻ như các chế độ khác (Shan 21/11/2026): cột màn chơi (sa bàn trên nền tranh bậc) và cột hỗ trợ
          (lệnh bài, Bỏ Lệnh, gợi ý, thống kê, tranh kèm thơ lấp chỗ trống). Điện thoại xếp dọc, điều khiển ở thanh đáy. */}
      <div className={`fm-play grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-5 2xl:grid-cols-[minmax(0,1fr)_25rem] ${finished ? "" : "pb-28 lg:pb-0"}`}>
        <OrnateFrame aria-label="Sa bàn" flush className="fm-stage relative isolate flex min-w-0 flex-col items-center justify-center gap-3 overflow-hidden p-2 sm:p-5 lg:self-stretch">
          {/* eslint-disable-next-line @next/next/no-img-element -- tranh nền trang trí co giãn theo khung */}
          <img src={`/art/formation/levels/${levelArt(rules.id)}.webp`} alt="" aria-hidden draggable={false} className="fm-backdrop pointer-events-none absolute inset-0 -z-10 hidden size-full object-cover sm:block" />
          <div className="fm-board-col flex w-full flex-col items-center gap-3 xl:min-h-0 xl:flex-1">
            <BoardView state={state} map={map} legal={legal} showHints={hintsOn} playing={playing} last={last} focus={focus} setFocus={setFocus} setPeek={setPeek} boardRef={boardRef} sweeps={sweeps} onPlace={(row, col) => onCommand({ kind: "place", row, col })} />
            <p role="status" aria-live="polite" className="fm-message min-h-6 rounded-full px-3 text-center text-[15px] text-title-on-wood">{message}</p>
            {tip && <div className="w-full max-w-xl"><TutorialTip text={tip} onDismiss={onDismissTip} /></div>}
          </div>
        </OrnateFrame>

        <aside className="flex min-w-0 flex-col gap-4 lg:self-stretch tab-land:gap-3 fit-short:gap-2.5" aria-label="Hỗ trợ">
          {finished ? (
            <div className="ui-frame flex flex-col gap-3 p-4">
              <p className="font-serif text-lg font-bold text-title-on-wood">{won ? "Khai thông sa bàn!" : gaveUp ? "Đã đầu hàng" : "Trận đồ vỡ"}</p>
              <ProgressMeter covered={state.coveredCount} total={total} />
              <button type="button" onClick={() => setResultOpen(true)} className={buttonVariants({ className: "min-h-12 px-6" })}>Xem kết quả</button>
            </div>
          ) : (
            <div className="hidden flex-col gap-4 lg:flex tab-land:gap-3 fit-short:gap-2.5">
              <CommandCard state={state} />
              <div className="ui-frame flex flex-col gap-3 p-4 fit-short:gap-2 fit-short:py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-on-wood-soft">Bỏ Lệnh {state.discardHeat}/{rules.maxHeat}{state.discardHeat >= rules.maxHeat ? ", bỏ nữa là thua" : ""}</p>
                    <HeatFlames heat={state.discardHeat} max={rules.maxHeat} />
                  </div>
                  <button type="button" disabled={busy} onClick={() => onCommand({ kind: "discard" })} className={buttonVariants({ variant: "secondary", className: "min-h-12 px-4" })}>
                    Bỏ Lệnh{noMove ? " (hết nước đặt)" : ""}
                  </button>
                </div>
                <ProgressMeter covered={state.coveredCount} total={total} />
                {/* Gợi ý ô đặt được: trước nằm trong cột riêng bên trái bàn, nay gộp vào cột hỗ trợ (Shan 21/11/2026). */}
                <div className="flex items-center gap-3 border-t border-frame-line-soft pt-3 fit-short:pt-2">
                  <HintToggle on={hintsOn} onToggle={onToggleHints} />
                  <p className="text-sm leading-snug">
                    <span className="block font-semibold text-title-on-wood">Gợi ý ô đặt được</span>
                    <span className="text-on-wood-soft">{hintsOn ? "Đang bật: chấm sáng ở ô đặt được." : "Đang tắt."}</span>
                  </p>
                </div>
              </div>
            </div>
          )}
          {/* Thống kê luôn hiện thành một hàng số, không phải mở ra hay cuộn (Shan 24/12/2026: khung khóa nên mở ra bị cắt). */}
          <dl aria-label="Thống kê ván" className="ui-frame grid shrink-0 grow-0 auto-cols-fr grid-flow-col items-center divide-x divide-frame-line-soft px-1 py-2.5 text-center">
            {([["Điểm", state.score], ["Đã đặt", state.placed], ["Đã dọn", state.linesCleared], ...(best > 0 && !ranked ? [["Cao nhất", best]] : [])] as [string, number][]).map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse px-1">
                <dt className="text-caption text-on-wood-soft">{k}</dt>
                <dd className="font-serif text-lg leading-tight font-bold tabular-nums text-title-on-wood">{v}</dd>
              </div>
            ))}
          </dl>
          <ColumnFill mode="formation" />
        </aside>
      </div>

      {!finished && (
        <MobileBar state={state} rules={rules} noMove={noMove} disabled={busy} covered={state.coveredCount} total={total} onDiscard={() => onCommand({ kind: "discard" })} hintsOn={hintsOn} onToggleHints={onToggleHints} />
      )}

      {/* Kết quả hiện thành hộp giữa màn, không đẩy cột hỗ trợ (Shan 21/11/2026); đóng để xem cả bản đồ, mở lại ở cột hỗ trợ. */}
      {ranked ? (
        <RankedResult open={finished && resultOpen} onDismiss={() => setResultOpen(false)} state={state} rank={ranked.rank} score={ranked.score} period={ranked.period} map={map} gaveUp={gaveUp} onLeave={onLeave} />
      ) : (
        <Result open={finished && resultOpen} onDismiss={() => setResultOpen(false)} state={state} best={best} map={map} custom={rules.id === CUSTOM_RULESET_ID} gaveUp={gaveUp} onRestart={onRestart} onLeave={onLeave} />
      )}
      </PlayCard>
    </>
  );
}

/** Tranh nền khung sa bàn theo bậc (ảnh thẻ bậc); bậc tùy chỉnh dùng tranh Đại trận. */
const LEVEL_ART = new Set(["huong-dan", "thuong", "kho", "dai-tran"]);
const levelArt = (id: string) => (LEVEL_ART.has(id) ? id : "dai-tran");

/** Bản đồ đầy đủ của màn vừa hoàn thành, kèm địa danh. Ảnh tái dựng/minh họa, không phải tư liệu địa lý. */
function CompletedMap({ map }: { map: FormationMap }) {
  return (
    <figure className="m-0 flex flex-col gap-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bản đồ tĩnh, kích thước theo khung */}
      <img src={map.src} alt={`Bản đồ hoàn chỉnh: ${map.place}`} className="aspect-[16/10] w-full rounded-lg border border-frame-bronze object-cover" />
      <figcaption className="text-sm leading-snug">
        <b className="font-serif text-base text-title-on-wood">{map.place}</b>
        <span className="block text-on-wood-soft">{map.blurb}</span>
        <span className="block text-caption text-on-wood-soft">
          {map.kind === "lich-su" ? "Tranh minh họa tái dựng, không phải bản đồ lịch sử chính xác." : "Cảnh quan minh họa, không phải địa danh cụ thể."}
        </span>
      </figcaption>
    </figure>
  );
}

function RankedResult({ open, onDismiss, state, rank, score, period, map, gaveUp, onLeave }: { open: boolean; onDismiss: () => void; state: PuzzleState; rank: number | null; score: number | null; period: string; map: FormationMap; gaveUp: boolean; onLeave: () => void }) {
  const won = state.phase === "won";
  return (
    <ResultModal
      open={open}
      size={won ? "md" : "sm"}
      tone={won ? "win" : "lose"}
      kicker={`Xếp hạng kỳ ${period}`}
      title={won ? "Khai thông sa bàn!" : gaveUp ? "Đã đầu hàng" : "Trận đồ vỡ"}
      onDismiss={onDismiss}
      dismissLabel={won ? "Ngắm bản đồ" : "Xem lại bàn"}
      actions={<button type="button" autoFocus onClick={onLeave} className={buttonVariants({ className: "min-h-12 px-6" })}>Về danh sách</button>}
    >
      {won ? (
        <p>
          Bạn đạt <b>{score ?? state.score} điểm</b>{rank ? `, hạng tạm thời ${rank}` : ""}. Hạng chốt và thưởng nhận được sau khi kỳ {period} khép lại.
        </p>
      ) : (
        <p>Ván thua không vào bảng công trạng và không có thưởng. Mỗi kỳ chỉ có một ván tính hạng; hãy thử lại ở kỳ sau, hoặc luyện ở thẻ Bày trận.</p>
      )}
      {won && <CompletedMap map={map} />}
    </ResultModal>
  );
}

function Result({ open, onDismiss, state, best, map, custom, gaveUp, onRestart, onLeave }: { open: boolean; onDismiss: () => void; state: PuzzleState; best: number; map: FormationMap; custom: boolean; gaveUp: boolean; onRestart: () => void; onLeave: () => void }) {
  const won = state.phase === "won";
  return (
    <ResultModal
      open={open}
      size={won ? "md" : "sm"}
      tone={won ? "win" : "lose"}
      title={won ? "Khai thông sa bàn!" : gaveUp ? "Đã đầu hàng" : "Trận đồ vỡ"}
      onDismiss={onDismiss}
      dismissLabel={won ? "Ngắm bản đồ" : "Xem lại bàn"}
      actions={
        <>
          <button type="button" autoFocus onClick={onRestart} className={buttonVariants({ className: "min-h-12 px-6" })}>Chơi lại</button>
          <button type="button" onClick={onLeave} className={buttonVariants({ variant: "secondary", className: "min-h-12 px-4" })}>Đổi bậc</button>
        </>
      }
    >
      <p>
        {won
          ? `Bạn đạt ${state.score} điểm${!custom && state.score >= best ? " (cao nhất từ trước tới nay)" : ""}.`
          : gaveUp
            ? "Ván này tính là thua. Xin bày lại ván mới."
            : "Bỏ lệnh quá nhiều lần liên tiếp. Xin bày lại ván mới."}
      </p>
      <p className="text-sm text-on-wood-soft">Chế độ chơi thường: không có thưởng và không lên bảng công trạng.</p>
      {won && <CompletedMap map={map} />}
    </ResultModal>
  );
}
