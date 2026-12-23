"use client";

// Tam Quân Kỳ: cờ tư lệnh trên sa bàn tập trận của Đinh Bộ Lĩnh. Luật cờ tư lệnh (bản duy nhất, xem GDD mục 2)
// (src/core/tam-quan-ky), chỉ tên quân và hình là cổ trang (pieces.ts). Đấu máy (một trong 12 sứ quân) hoặc hai người cùng máy.
// Ván dở lưu ở trình duyệt. Ván có thưởng và ván online do server làm trọng tài nằm ở ServerPlay.tsx. Tranh quân, sa bàn và thẻ do Shan vẽ (23/11/2026).

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BLUE, RED, endGame, inCheck, legalMovesFrom, play, type Color, type Level, type Move, type Position } from "@/core/tam-quan-ky";
import { Button } from "@/components/ui";
import { BottomSheet, ModeBanner, ModeScreen, ResultModal, SurrenderButton } from "@/components/game-ui";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { DuelLayout } from "../DuelLayout";
import { readStorage, writeStorage } from "../formation/storage";
import { ModeGuideTabs } from "../ModeGuide";
import { FlipIcon, GemIcon, RefreshIcon, SlidersIcon, SwordsIcon, TargetIcon, UsersIcon } from "@/components/ui/icons";
import { MODE_TEXT } from "../modeInfo";
import { PlayCard } from "../PlayCard";
import { PlayerAvatar } from "../AccountContext";
import { ReplayBar, useReplay } from "../Replay";
import { lineAfterMove, type LineKind } from "./lines";
import { KIND_NAME } from "./pieces";
import {
  BO_LINH,
  Board,
  LEVEL_NAME,
  LEVELS,
  MAPS,
  MoveList,
  Options,
  RIVALS,
  SIDE_ART,
  BOARD_ASPECT,
  MapThumbs,
  RivalPicker,
  RivalPortraits,
  TqkLobby,
  SelectedPanel,
  Speech,
  TqkSide,
  captureOf,
  formatClock,
  freshSeed,
  mapById,
  moveText,
  pieceLabel,
  positionsFor,
  rivalById,
} from "./parts";
import { ServerPlay } from "./ServerPlay";
import { useTqkEngine } from "./useEngine";
import { useAudio, useMatchMusic } from "../audio/AudioProvider";
import { RESULT_DELAY_MS, clockTickDue, moveSounds, playInTurn, resultCue } from "./sounds";
import { savedServerKind, type ServerKind } from "./useServerMatch";

const SAVE_KEY = "reed-banner:tam-quan-ky:save:v1";
const MAP_KEY = "reed-banner:tam-quan-ky:map:v1";

const CLOCKS = [0, 10, 15, 30] as const;
type Clock = (typeof CLOCKS)[number];
/** Ở trình duyệt: "ai" (luyện với máy), "two" (hai người cùng máy). Server làm trọng tài: "reward", "online" (ServerPlay). */
type Mode = "ai" | "two" | ServerKind;
const MODE_TABS = [
  { value: "ai", label: "Luyện kỳ", icon: TargetIcon },
  { value: "reward", label: "Đoạt bảo", icon: GemIcon },
  { value: "two", label: "Thư hùng", icon: UsersIcon },
  { value: "online", label: "Luận kỳ", icon: SwordsIcon },
] as const;
/** Máy chờ ít nhất chừng này trước khi đi, để kịp nhìn nước đi. */
const MIN_THINK_MS = 500;

interface Saved {
  readonly v: 1;
  readonly mode: "ai" | "two";
  readonly human: Color;
  readonly level: Level;
  readonly rival: string;
  readonly clock: Clock;
  readonly moves: Move[];
  readonly timeLeft: Record<Color, number>;
  readonly ended?: { loser: Color; reason: "resign" | "timeout" };
}

function readSaved(): Saved | null {
  try {
    const v = JSON.parse(readStorage(SAVE_KEY) ?? "null") as Saved | null;
    return v && v.v === 1 && Array.isArray(v.moves) ? v : null;
  } catch {
    return null;
  }
}

export default function TamQuanKyScreen() {
  const { play: playSound } = useAudio();
  const [mode, setMode] = useState<Mode>("ai");
  const [human, setHuman] = useState<Color>(RED);
  const [level, setLevel] = useState<Level>("medium");
  const [rivalId, setRivalId] = useState<string>(RIVALS[0]!.id);
  const [clock, setClock] = useState<Clock>(15);
  const [moves, setMoves] = useState<Move[]>([]);
  const [timeLeft, setTimeLeft] = useState<Record<Color, number>>({ r: 15 * 60_000, b: 15 * 60_000 });
  const [ended, setEnded] = useState<Saved["ended"]>();
  const [begun, setBegun] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [unit, setUnit] = useState<Move["unit"]>("stack");
  const [choice, setChoice] = useState<Move[] | null>(null);
  const [announce, setAnnounce] = useState("");
  /** Câu thoại đang hiện của Bộ Lĩnh. */
  const [speech, setSpeechState] = useState<{ kind: LineKind; n: number } | null>(null);
  const speechCount = useRef(0);
  const setSpeech = useCallback((kind: LineKind | null) => setSpeechState(kind ? { kind, n: speechCount.current++ } : null), []);
  const [mapId, setMapId] = useState<string>(MAPS[0].id);
  const [dismissed, setDismissed] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const loaded = useRef(false);
  const gameToken = useRef(0);
  const callEngine = useTqkEngine();

  const rival = rivalById(rivalId);
  const positions = useMemo(() => positionsFor(moves), [moves]);
  const current = positions[positions.length - 1]!;
  const position = useMemo(() => (ended ? endGame(current, ended.loser, ended.reason) : current), [current, ended]);
  const result = position.result;
  const replayed = useReplay(positions.length - 1, !!result);
  /** Thế đang vẽ: ván đã xong thì theo nước đang xem lại. */
  const shown = replayed.atEnd ? position : positions[replayed.at]!;
  const started = moves.length > 0 || begun;
  const server = mode === "reward" || mode === "online";
  // Đang đánh một ván trên máy (đã đi nước, chưa xong): nhạc riêng Tam Quân Kỳ; ván trên máy chủ do ServerPlay lo.
  useMatchMusic("tam_quan_ky", !server && moves.length > 0 && !ended);
  const [serverMoves, setServerMoves] = useState(0);
  const machine: Color | null = mode === "ai" ? (human === RED ? BLUE : RED) : null;
  /** Phe của người ngồi máy này (đấu máy); hai người chung máy thì không có, mọi nước chiếu đều là tiếng chiếu. */
  const me: Color | null = machine ? human : null;
  const machineTurn = !!machine && position.toMove === machine && !result;

  /** Đỏ luôn là quân Bộ Lĩnh, Xanh là sứ quân; đấu máy thì bạn chọn cầm phe nào. */
  const sideName = useCallback((c: Color) => (c === RED ? BO_LINH : rival.name), [rival.name]);
  const playerName = useCallback(
    (c: Color) => (machine === null || c === machine ? sideName(c) : "Bạn"),
    [machine, sideName],
  );

  // ---- lưu ván ----
  useEffect(() => {
    const s = readSaved();
    if (s) {
      /* eslint-disable react-hooks/set-state-in-effect -- nạp ván dở từ trình duyệt một lần khi mở màn */
      setMode(s.mode === "two" ? "two" : "ai");
      setHuman(s.human === BLUE ? BLUE : RED);
      setFlipped(s.mode !== "two" && s.human === BLUE);
      setLevel(LEVELS.includes(s.level) ? s.level : "medium");
      setRivalId(rivalById(s.rival).id);
      setClock(CLOCKS.includes(s.clock) ? s.clock : 15);
      setMoves(s.moves);
      setTimeLeft(s.timeLeft);
      setEnded(s.ended);
      setBegun(true);
      /* eslint-enable react-hooks/set-state-in-effect */
    } else {
      // Ván có thưởng hay ván online còn dở thì mở lại đúng chế độ đó.
      const kind = savedServerKind();
      if (kind) setMode(kind);
    }
    // Bản đồ đã chọn lần trước, đọc một lần khi mở màn.
    setMapId(mapById(readStorage(MAP_KEY)).id);
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    if (server) return;
    const value: Saved | null = moves.length || ended ? { v: 1, mode: mode === "two" ? "two" : "ai", human, level, rival: rivalId, clock, moves, timeLeft, ended } : null;
    writeStorage(SAVE_KEY, value ? JSON.stringify(value) : null);
  }, [server, mode, human, level, rivalId, clock, moves, timeLeft, ended]);

  // ---- đồng hồ ----
  const ticking = clock > 0 && started && !result;
  /** Hết giờ ghi trong hàm cập nhật đồng hồ (có thể chạy hai lần ở chế độ dev); tiếng thua/thắng phát ở effect dưới, một lần. */
  const timedOut = useRef(false);
  useEffect(() => {
    if (!ticking) return;
    const side = position.toMove;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const spent = now - last;
      last = now;
      setTimeLeft((t) => {
        const left = t[side] - spent;
        if (left <= 0) {
          timedOut.current = true;
          setEnded({ loser: side, reason: "timeout" });
          setSpeech(side === RED ? "lose" : "win");
        }
        return { ...t, [side]: Math.max(0, left) };
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [ticking, position.toMove, setSpeech]);
  useEffect(() => {
    if (!timedOut.current || !ended) return;
    timedOut.current = false;
    playSound(resultCue(endGame(current, ended.loser, ended.reason).result!, me));
  }, [ended, current, me, playSound]);
  // Còn 10 giây cuối của bên đang đi (đấu máy: chỉ lượt của bạn) thì mỗi giây gõ một tiếng.
  const watchedMs = ticking && (machine === null || position.toMove === human) ? timeLeft[position.toMove] : null;
  const lastWatched = useRef<number | null>(null);
  useEffect(() => {
    if (watchedMs !== null && lastWatched.current !== null && clockTickDue(lastWatched.current, watchedMs)) playSound("tqk.clock");
    lastWatched.current = watchedMs;
  }, [watchedMs, playSound]);

  const clearSelection = () => {
    setSelected(null);
    setUnit("stack");
    setChoice(null);
  };

  const commit = useCallback(
    (move: Move, from: Position) => {
      const next = play(from, move);
      playInTurn(moveSounds(from, next, move, me), playSound);
      if (next.result) {
        const cue = resultCue(next.result, me);
        window.setTimeout(() => playSound(cue), RESULT_DELAY_MS);
      }
      setMoves((list) => [...list, move]);
      setBegun(true);
      setSelected(null);
      setUnit("stack");
      setChoice(null);
      const check = !next.result && inCheck(next, next.toMove) ? " Chiếu tướng!" : "";
      setAnnounce(`${playerName(from.toMove)}: ${moveText(from, move)}.${check}`);
      const line = lineAfterMove(from, next) ?? (from.moveNumber === 1 ? "start" : null);
      if (line) setSpeech(line);
    },
    [playerName, setSpeech, playSound, me],
  );

  // ---- lượt máy ----
  useEffect(() => {
    if (!machineTurn || !started || thinking) return;
    const token = gameToken.current;
    const from = current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bật chữ "đang tính" khi tới lượt máy
    setThinking(true);
    const startedAt = performance.now();
    void callEngine({ moves, level, seed: freshSeed() }).then((res) => {
      const wait = Math.max(0, MIN_THINK_MS - (performance.now() - startedAt));
      window.setTimeout(() => {
        if (token !== gameToken.current) return;
        setThinking(false);
        if ("move" in res && res.move) commit(res.move, from);
      }, wait);
    });
  }, [machineTurn, started, thinking, moves, current, level, callEngine, commit]);

  const targets = useMemo(
    () => (selected === null || result ? [] : legalMovesFrom(position, selected).filter((m) => m.unit === unit)),
    [position, selected, unit, result],
  );

  const onSquare = (s: number) => {
    if (result || machineTurn) return;
    setChoice(null);
    const stack = position.board[s];
    if (selected !== null) {
      const options = targets.filter((m) => m.to === s);
      if (options.length === 1) return commit(options[0]!, current);
      if (options.length > 1) return setChoice(options);
    }
    if (stack && stack.carrier.color === position.toMove && s !== selected) {
      playSound("tqk.select");
      setSelected(s);
      setUnit(stack.carrier.type === "h" && stack.riders.length ? 0 : "stack");
      return;
    }
    // Đang cầm quân mà bấm ô quân đó không tới được: báo nước không hợp lệ (bấm lại chính quân đó là bỏ chọn, im).
    if (selected !== null && s !== selected) playSound("tqk.illegal");
    clearSelection();
  };

  const restart = () => {
    gameToken.current++;
    setThinking(false);
    setBegun(false);
    setMoves([]);
    setEnded(undefined);
    setDismissed(false);
    setTimeLeft({ r: clock * 60_000, b: clock * 60_000 });
    clearSelection();
    setAnnounce("");
    setSpeech(null);
  };

  const resign = () => {
    gameToken.current++;
    setThinking(false);
    const loser = machine ? human : position.toMove;
    setEnded({ loser, reason: "resign" });
    playSound(resultCue(endGame(current, loser, "resign").result!, me));
    setSpeech(loser === RED ? "lose" : "win");
    clearSelection();
  };

  const pickClock = (m: Clock) => {
    setClock(m);
    setTimeLeft({ r: m * 60_000, b: m * 60_000 });
  };

  const selectedStack = selected !== null ? position.board[selected] : null;
  const checkNow = !result && inCheck(position, position.toMove);

  /** Phe ở mép dưới sa bàn nằm bên trái (thường là bạn), phe ở mép trên nằm bên phải. */
  const bottom: Color = flipped ? BLUE : RED;
  const top: Color = bottom === RED ? BLUE : RED;
  const side = (c: Color) => (
    <TqkSide
      color={c}
      name={playerName(c)}
      portrait={machine && c !== machine ? <PlayerAvatar className={SIDE_ART} /> : undefined}
      sub={machine === c ? `${c === RED ? "Quân Đỏ" : "Quân Xanh"}, độ khó ${LEVEL_NAME[level]}` : undefined}
      rival={rival}
      clock={clock > 0 ? formatClock(timeLeft[c]) : null}
      active={position.toMove === c && !result}
      status={machine === c && thinking ? "Đang tính nước…" : "Tới lượt"}
      check={checkNow && position.toMove === c}
      hqHold={position.hqHold[c]}
    />
  );

  const outcome = (() => {
    if (!result) return null;
    if (result.winner === null) return { tone: "neutral" as const, title: "Hòa", text: "Bên tới lượt không còn nước đi mà cũng không bị chiếu." };
    const reason = {
      checkmate: "Chủ tướng bị vây, không còn đường thoát.",
      headquarters: "Soái trướng bị chiếm giữ đủ ba lượt.",
      resign: "Bên kia đã đầu hàng.",
      timeout: "Bên kia hết giờ.",
    }[result.reason];
    if (!machine) return { tone: "win" as const, title: `${sideName(result.winner)} thắng`, text: reason };
    const won = result.winner === human;
    return { tone: won ? ("win" as const) : ("lose" as const), title: won ? "Thắng trận!" : `${rival.name} thắng`, text: reason };
  })();

  // Shan 13/12/2026: bốn cách chơi thành thẻ cùng hàng Hướng dẫn, thay thẻ Chơi. Đổi giữa hai cách chơi trên máy khi ván
  // đang dở thì bày ván mới, để ván luyện không thành ván hai người.
  const playTabs = {
    items: MODE_TABS,
    value: mode,
    onChange: (v: string) => {
      const next = v as Mode;
      if (next === mode) return;
      if (!server && started && (next === "ai" || next === "two")) restart();
      setMode(next);
      setFlipped(next === "ai" && human === BLUE);
    },
  };
  const chooseMap = (id: string) => {
    setMapId(id);
    writeStorage(MAP_KEY, id);
  };
  const mapPicker = (
    <Options label="Bản đồ" value={mapId} onChange={chooseMap}
      options={MAPS.map((m) => ({ value: m.id, label: m.name }))} />
  );

  const setup = (
    <div className="flex flex-col gap-4">
      <RivalPicker value={rivalId} onChange={setRivalId} />
      {mode === "ai" && (
        <>
          <Options label="Bạn cầm quân" value={human} onChange={(v) => { setHuman(v); setFlipped(v === BLUE); }}
            options={[{ value: RED, label: `Đỏ, quân ${BO_LINH} (đi trước)` }, { value: BLUE, label: `Xanh, quân ${rival.name}` }]} />
          <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: LEVEL_NAME[v] }))} />
        </>
      )}
      {mapPicker}
      <Options label="Đồng hồ mỗi bên" value={clock} onChange={pickClock}
        options={CLOCKS.map((m) => ({ value: m, label: m ? `${m} phút` : "Không giới hạn" }))} />
      {mode === "ai" && human === BLUE ? (
        <Button onClick={() => setBegun(true)}>Vào trận, để {rival.name} đi trước</Button>
      ) : (
        <p className="text-caption text-on-wood-soft">Đi nước đầu là vào trận. Đã vào trận thì muốn đổi lựa chọn phải bấm Ván mới.</p>
      )}
    </div>
  );

  return (
    <ModeScreen card fit="scroll" label="Tam Quân Kỳ">
      <ModeBanner fit
        title="Tam Quân Kỳ"
        art="/art/tam-quan-ky/banner.webp"
        artPosition="center 30%"
        kicker="Binh pháp, bản thử"
        description={MODE_TEXT.TAM_QUAN_KY}
        phoneStats={false}
        stats={[
          { label: "Đối thủ", value: mode === "online" ? "Người khác" : mode === "two" ? "Hai người" : rival.name },
          { label: "Lượt", value: Math.ceil((server ? serverMoves : moves.length) / 2) || "–" },
        ]}
      />
      <ModeGuideTabs fit scene="TAM_QUAN_KY" playTabs={playTabs}>
        {/* Điện thoại: phần chuẩn bị nằm trong bảng trượt mở từ nút trên hàng thao tác, để sa bàn lên đầu màn (như Do Thám). */}
        {server ? (
          <ServerPlay
            key={mode}
            kind={mode}
            mapPicker={mapPicker}
            onMap={chooseMap}
            map={mapById(mapId)}
            rivalId={rivalId}
            onRival={setRivalId}
            phone={phone}
            onMoves={setServerMoves}
          />
        ) : (
          fit && !started ? (
            <TqkLobby
              left={
                <>
                  <RivalPortraits value={rivalId} onChange={setRivalId} />
                  <MapThumbs value={mapId} onChange={chooseMap} />
                </>
              }
              right={
                <>
                  {mode === "ai" && (
                    <>
                      <Options label="Bạn cầm quân" value={human} onChange={(v) => { setHuman(v); setFlipped(v === BLUE); }}
                        options={[{ value: RED, label: `Đỏ, ${BO_LINH} (đi trước)` }, { value: BLUE, label: `Xanh, ${rival.name}` }]} />
                      <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: LEVEL_NAME[v] }))} />
                    </>
                  )}
                  <Options label="Đồng hồ mỗi bên" value={clock} onChange={pickClock}
                    options={CLOCKS.map((m) => ({ value: m, label: m ? `${m} phút` : "Không giới hạn" }))} />
                  {mode === "two" && <p className="text-caption text-on-wood-soft">Hai người thay phiên trên cùng máy: Đỏ cầm quân {BO_LINH} đi trước, Xanh cầm quân {rival.name}.</p>}
                </>
              }
              action={
                <>
                  <p className="text-[15px]">
                    {mode === "ai" ? (
                      <>
                        <span className="font-bold text-title-on-wood">Đấu {rival.name}</span>, {LEVEL_NAME[level]}, bạn cầm {human === RED ? "Đỏ" : "Xanh"}, {mapById(mapId).name}
                      </>
                    ) : (
                      <>
                        <span className="font-bold text-title-on-wood">Hai người cùng máy</span>, {BO_LINH} đấu {rival.name}, {mapById(mapId).name}
                      </>
                    )}
                  </p>
                  <Button size="lg" onClick={() => setBegun(true)}>Vào trận</Button>
                </>
              }
            />
          ) : (
          <>
        {!started && (
          <section className="ui-frame p-4 max-sm:hidden" aria-label="Chuẩn bị ván">
            {setup}
          </section>
        )}
        {phone && (
          <BottomSheet open={setupOpen && !started} onClose={() => setSetupOpen(false)} title="Chuẩn bị ván">
            {setup}
          </BottomSheet>
        )}
        <PlayCard live={started && !result} className="sm:mt-5 landscape-short:mt-0!">
          <DuelLayout
            aspect={BOARD_ASPECT}
            leftCard={side(bottom)}
            rightCard={side(top)}
            leftExtra={
              <>
                {bottom === RED && <Speech speech={speech} />}
                {selectedStack && <SelectedPanel stack={selectedStack} unit={unit} onUnit={(u) => { setUnit(u); setChoice(null); }} />}
                <div className="flex flex-wrap gap-2 max-sm:order-first" role="toolbar" aria-label="Thao tác">
                  {/* Điện thoại (Shan 16/12/2026, gọn cho vừa một màn): nút chuẩn bị ván chung hàng với các thao tác. */}
                  {!started && (
                    <Button variant="secondary" size="icon" aria-haspopup="dialog" onClick={() => setSetupOpen(true)} className="sm:hidden" title="Chuẩn bị ván"
                      aria-label={`Chuẩn bị ván: ${machine ? `đấu ${rival.name}, ${LEVEL_NAME[level]}` : "hai người"}`}>
                      <SlidersIcon className="size-5" />
                    </Button>
                  )}
                  {/* Nút icon (Shan 17/12/2026): tên ở title và aria-label, nhường chỗ cho bàn cờ. */}
                  <Button variant="secondary" size="icon" title="Xoay sa bàn" aria-label="Xoay sa bàn" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped}><FlipIcon className="size-5" /></Button>
                  <Button variant="secondary" size="icon" title="Ván mới" aria-label="Ván mới" onClick={restart}><RefreshIcon className="size-5" /></Button>
                  {started && !result && (
                    <SurrenderButton iconOnly size="icon" consequence={machine ? `Ván này tính là thua, ${rival.name} thắng.` : `${sideName(position.toMove)} đầu hàng, bên kia thắng.`} onConfirm={resign} />
                  )}
                </div>
                {/* Nhật ký sang cột trái, giãn lấp chỗ trống dưới nút; cột phải chỉ còn lời sứ quân (Shan 14/12/2026). */}
                {result && moves.length > 0 && <ReplayBar replay={replayed} />}
                <MoveList positions={positions} moves={moves} fill replay={result ? replayed : undefined} />
              </>
            }
            rightExtra={top === RED ? <Speech speech={speech} /> : undefined}
            below={
              <>
                {choice && (
                  <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Chọn cách đánh">
                    <span className="text-on-wood">Chọn cách đánh:</span>
                    {choice.map((m) => (
                      <Button key={m.kind} size="sm" variant={m.kind === "capture" ? "primary" : "secondary"} onClick={() => commit(m, current)}>
                        {KIND_NAME[m.kind]}
                      </Button>
                    ))}
                  </div>
                )}
                {/* Nước vừa đi đã có ở Nhật ký trận (Shan 23/11/2026); dòng này chỉ để trình đọc màn hình đọc nước mới. */}
                <p role="status" aria-live="polite" className="sr-only">
                  {announce}
                </p>
              </>
            }
          >
            <Board
              map={mapById(mapId)}
              position={shown}
              flipped={flipped}
              selected={selected}
              targets={targets}
              // Chỉ đánh dấu nước vừa đi của đối thủ (Shan 16/12/2026): đấu máy là nước của máy; hai người cùng máy là
              // nước của người vừa đi, tức đối thủ của người tới lượt.
              lastMove={!replayed.atEnd ? (moves[replayed.at - 1] ?? null) : moves.length && (machine === null || position.toMove === human) ? moves[moves.length - 1]! : null}
              capture={captureOf(positions.slice(0, replayed.at + 1), moves.slice(0, replayed.at))}
              onSquare={onSquare}
              pieceLabel={pieceLabel}
            />
          </DuelLayout>

          {outcome && (
            <ResultModal
              open={!dismissed}
              tone={outcome.tone}
              kicker="Tam Quân Kỳ"
              title={outcome.title}
              onDismiss={() => setDismissed(true)}
              dismissLabel="Xem lại ván"
              actions={<Button size="lg" autoFocus onClick={restart}>Ván mới</Button>}
            >
              <p>{outcome.text}</p>
            </ResultModal>
          )}
        </PlayCard>
          </>
          )
        )}
      </ModeGuideTabs>
    </ModeScreen>
  );
}

