"use client";

// Vây Thành Kỳ: cờ vây nguyên tố. Luật chép nguyên từ cờ vây của Shanverse (src/core/co-vay), mỗi bên chọn một trong 7 hệ:
// quân thành quả cầu nguyên tố, đất quanh quân đổi nền theo hệ (theme.tsx). Đấu máy (một trong 12 sứ quân) hoặc hai người cùng
// máy; ván dở lưu ở trình duyệt. Đấu sứ quân có thưởng và đấu người do server làm trọng tài nằm ở OnlinePlay.tsx.

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Element } from "@/core";
import { BLACK, KOMI, PASS, WHITE, groupAt, isLegal, opponent, play, replay, scoreArea, type BoardSize, type Color, type Level, type Mode, type Position } from "@/core/co-vay";
import { Button } from "@/components/ui";
import { BottomSheet, ModeBanner, ModeScreen, OrnateFrame, ResultModal, SurrenderButton, usePhoneFill } from "@/components/game-ui";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { GemIcon, PassIcon, RefreshIcon, SwordsIcon, TargetIcon, UndoIcon, UsersIcon } from "@/components/ui/icons";
import { botCharacter } from "@/core/ai/personality";
import { PlayerAvatar } from "../AccountContext";
import { ReplayBar, useReplay } from "../Replay";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME } from "../battle/labels";
import { readStorage, writeStorage } from "../formation/storage";
import { ModeGuideTabs } from "../ModeGuide";
import { MODE_TEXT } from "../modeInfo";
import { PlayCard } from "../PlayCard";
import { LEVEL_NAME, LEVELS, Options, RivalPicker, RivalPortraits, TqkLobby, freshSeed, rivalById, RIVALS } from "../tam-quan-ky/parts";
import { Board } from "./Board";
import { OnlinePlay } from "./OnlinePlay";
import { Arena, ElementPicker, PlayerCard, RULE_HINT, RULE_NAME, SIZES, ScoreLines, sideOrder } from "./parts";
import { useVtkEngine } from "./useEngine";
import { rivalStyle, thinkMs } from "./rivalStyle";
import { NET_STYLES, rankLabel, type Brain } from "./engine";
import { savedOnline } from "./useOnlineMatch";
import { useAudio, useMatchMusic } from "../audio/AudioProvider";
import { RESULT_AFTER_SCORE_MS, goMoveSounds, goResultCue, playInTurn } from "./sounds";

const SAVE_KEY = "reed-banner:vay-thanh-ky:save:v1";

type PlayMode = "ai" | "two" | "reward" | "online";
/** Shan 13/12/2026: bốn cách chơi thành thẻ cùng hàng Hướng dẫn, cùng tên với Tam Quân Kỳ. */
const MODE_TABS = [
  { value: "ai", label: "Luyện kỳ", icon: TargetIcon },
  { value: "reward", label: "Đoạt bảo", icon: GemIcon },
  { value: "two", label: "Thư hùng", icon: UsersIcon },
  { value: "online", label: "Luận kỳ", icon: SwordsIcon },
] as const;
type Phase = "setup" | "playing" | "scoring" | "over";
type Result = { winner: Color; reason: "score" | "capture" | "resign"; black?: number; white?: number };

interface Saved {
  readonly v: 1;
  readonly mode: "ai" | "two";
  readonly rule: Mode;
  readonly size: BoardSize;
  readonly human: Color;
  readonly level: Level;
  readonly rival: string;
  readonly elements: Record<Color, Element>;
  readonly moves: number[];
  readonly phase: Exclude<Phase, "setup">;
  readonly dead: number[];
  readonly result?: Result;
}

function readSaved(): Saved | null {
  try {
    const v = JSON.parse(readStorage(SAVE_KEY) ?? "null") as Saved | null;
    return v && v.v === 1 && Array.isArray(v.moves) && replay(v.size, v.rule, v.moves) ? v : null;
  } catch {
    return null;
  }
}

/** Mạng KataGo kiểu người (27 MB, ở Vercel Blob để bản deploy nhẹ, xem models/vay-thanh-ky/README.md). Đổi nơi chứa bằng NEXT_PUBLIC_VTK_NET_URL. */
const NET_URL =
  process.env.NEXT_PUBLIC_VTK_NET_URL || "https://aj3nvpctwkqv4czz.public.blob.vercel-storage.com/tianwu-human-b18c384.svgo";
const NET_SIZE_MB = 26;

/** Máy tính đủ mạnh để tải mạng: màn từ 1024px, có chuột, có worker và WebAssembly (như Shanverse). */
function canUseNet(): boolean {
  try {
    return typeof Worker !== "undefined" && typeof WebAssembly === "object" && window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
  } catch {
    return false;
  }
}

/** canUseNet() khi vẽ: false ở server và lần vẽ đầu (HTML khớp), sau khi hydrate mới là kết quả thật. */
function useCanUseNet(): boolean {
  return useSyncExternalStore(() => () => {}, canUseNet, () => false);
}

type NetState = { status: "idle" | "loading" | "ready" | "failed"; loaded: number; total: number };

export default function VayThanhKyScreen() {
  const { play: playSound } = useAudio();
  const [mode, setMode] = useState<PlayMode>("ai");
  const [rule, setRule] = useState<Mode>("full");
  const [size, setSize] = useState<BoardSize>(9);
  const [human, setHuman] = useState<Color>(BLACK);
  const [level, setLevel] = useState<Level>("medium");
  const [rivalId, setRivalId] = useState<string>(RIVALS[0]!.id);
  const [elements, setElements] = useState<Record<Color, Element>>({ [BLACK]: "hoa", [WHITE]: rivalById(RIVALS[0]!.id).element } as Record<Color, Element>);
  const [moves, setMoves] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("setup");
  const [dead, setDead] = useState<number[]>([]);
  const [deadReady, setDeadReady] = useState(true);
  const [result, setResult] = useState<Result | undefined>();
  const [thinking, setThinking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [dismissed, setDismissed] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [onlineMoves, setOnlineMoves] = useState(0);
  const phone = useMediaQuery(PHONE_QUERY);
  // Điện thoại (Shan 16/12/2026, "bảng trượt gộp một lần"): màn đầu là danh sách đối thủ (hai người: nguyên tố hai bên);
  // nút Chuẩn bị mở một bảng trượt gộp nguyên tố, luật, cỡ bàn, lượt đi, độ khó và nút Vào trận.
  const phoneSetup = phone && phase === "setup" && (mode === "ai" || mode === "two");
  const [prepSheet, setPrepSheet] = useState(false);
  const rivalsRef = usePhoneFill<HTMLDivElement>(phoneSetup && mode === "ai", mode);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const [scoreOpen, setScoreOpen] = useState(true);
  const loaded = useRef(false);
  const gameToken = useRef(0);
  const engine = useVtkEngine();
  const callEngine = engine.call;
  const netAvailable = useCanUseNet();
  const [net, setNet] = useState<NetState>({ status: "idle", loaded: 0, total: 0 });
  // Đấu sứ quân, luật đủ, trên máy tính: sứ quân đánh theo trình người thật (mạng KataGo); còn lại dùng MCTS.
  const brain: Brain = mode === "ai" && rule === "full" && netAvailable && net.status !== "failed" ? "net" : "mcts";
  const levelLabel = (v: Level) => (mode === "ai" && rule === "full" && netAvailable ? `${LEVEL_NAME[v]}, trình ${rankLabel(NET_STYLES[v].rank)}` : LEVEL_NAME[v]);

  const rival = rivalById(rivalId);
  const position = useMemo<Position>(() => replay(size, rule, moves) ?? replay(size, rule, [])!, [size, rule, moves]);
  const machine: Color | null = mode === "ai" ? opponent(human) : null;
  const myTurn = phase === "playing" && !thinking && position.toPlay !== machine;
  useMatchMusic("vay_thanh_ky", phase === "playing" || phase === "scoring");

  const names: Record<Color, string> = useMemo(() => {
    if (machine) return { [human]: "Bạn", [machine]: rival.name } as Record<Color, string>;
    return { [BLACK]: `Hệ ${ELEMENT_NAME[elements[BLACK]]}`, [WHITE]: `Hệ ${ELEMENT_NAME[elements[WHITE]]}` } as Record<Color, string>;
  }, [machine, human, rival.name, elements]);

  // ---- lưu ván ----
  useEffect(() => {
    const s = readSaved();
    if (s) {
      /* eslint-disable react-hooks/set-state-in-effect -- nạp ván dở từ trình duyệt một lần khi mở màn */
      setMode(s.mode);
      setRule(s.rule);
      setSize(s.size);
      setHuman(s.human === WHITE ? WHITE : BLACK);
      setLevel(LEVELS.includes(s.level) ? s.level : "medium");
      setRivalId(rivalById(s.rival).id);
      setElements(s.elements);
      setMoves(s.moves);
      setPhase(s.phase);
      setDead(s.dead);
      setDeadReady(s.phase !== "scoring");
      setResult(s.result);
      /* eslint-enable react-hooks/set-state-in-effect */
    } else {
      const server = savedOnline();
      if (server) setMode(server);
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current || mode === "online" || mode === "reward") return;
    const value: Saved | null = phase === "setup" ? null : { v: 1, mode, rule, size, human, level, rival: rivalId, elements, moves, phase, dead, result };
    writeStorage(SAVE_KEY, value ? JSON.stringify(value) : null);
  }, [mode, rule, size, human, level, rivalId, elements, moves, phase, dead, result]);

  const finish = useCallback((r: Result) => {
    setResult(r);
    setPhase("over");
    setDismissed(false);
    // Đếm điểm đã có tiếng `go.score` ở nút xác nhận; tiếng thắng/thua vào sau. Bắt quân hay đầu hàng thì phát ngay.
    const cue = goResultCue(r.winner, machine ? human : null);
    if (r.reason === "score") window.setTimeout(() => playSound(cue), RESULT_AFTER_SCORE_MS);
    else window.setTimeout(() => playSound(cue), 400);
  }, [machine, human, playSound]);

  const apply = useCallback(
    (move: number, current: number[]) => {
      const before = replay(size, rule, current);
      if (!before) return;
      const by = before.toPlay;
      const { position: after, legal, captured } = play(before, move);
      if (!legal) return;
      playInTurn(goMoveSounds(before, move), playSound);
      setMoves([...current, move]);
      setAnnounce(move === PASS ? `${names[by]} bỏ lượt.` : `${names[by]} đặt quân${captured ? `, bắt ${captured} quân` : ""}.`);
      if (move === PASS && by === machine && after.passes < 2) setNotice(`${rival.name} bỏ lượt. Bạn cũng bỏ lượt thì ván dừng để đếm điểm.`);
      if (after.winner) finish({ winner: after.winner, reason: "capture" });
      else if (after.passes >= 2) {
        setDead([]);
        setDeadReady(false);
        setScoreOpen(true);
        setPhase("scoring");
      }
    },
    [size, rule, names, machine, rival.name, finish, playSound],
  );

  // ---- lượt máy ----
  useEffect(() => {
    if (phase !== "playing" || thinking || !machine || position.toPlay !== machine) return;
    if (brain === "net" && net.status !== "ready") return;
    const token = gameToken.current;
    const snapshot = moves;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bật chữ "đang tính" khi tới lượt máy
    setThinking(true);
    const started = performance.now();
    void callEngine({ kind: "move", size, mode: rule, moves: snapshot, level, seed: freshSeed(), brain, rival: rivalId }).then((res) => {
      const pace = thinkMs(rivalStyle(rivalId), snapshot.length, (res.kind === "move" ? res.certainty : undefined) ?? 0.5, Math.random());
      const wait = Math.max(0, pace - (performance.now() - started));
      window.setTimeout(() => {
        if (token !== gameToken.current) return;
        setThinking(false);
        if (res.kind !== "move") return;
        if (res.resign) finish({ winner: human, reason: "resign" });
        else apply(res.move, snapshot);
      }, wait);
    });
  }, [phase, thinking, machine, position.toPlay, moves, callEngine, size, rule, level, apply, finish, human, brain, net.status, rivalId]);

  // ---- tải mạng KataGo khi vào ván (lần đầu ~26 MB, sau đó lấy từ Cache API) ----
  useEffect(() => {
    if (brain !== "net" || phase === "setup" || net.status !== "idle") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- bật thanh tải khi bắt đầu tải mạng
    setNet({ status: "loading", loaded: 0, total: 0 });
    void engine.loadNet(NET_URL, (loaded, total) => setNet({ status: "loading", loaded, total })).then((res) => {
      if (res.kind === "net-ready") setNet((cur) => ({ ...cur, status: "ready" }));
      else {
        setNet((cur) => ({ ...cur, status: "failed" }));
        setNotice(`Chưa tải được bộ não của ${rival.name}, ván này sứ quân dùng cách nghĩ nhẹ hơn.`);
      }
    });
  }, [brain, phase, net.status, engine, rival.name]);

  // ---- đếm điểm: máy đoán quân chết, người chơi bấm để sửa ----
  useEffect(() => {
    if (phase !== "scoring" || deadReady) return;
    const token = gameToken.current;
    void callEngine({ kind: "dead", size, mode: rule, moves, seed: 7, brain: net.status === "ready" ? brain : "mcts" }).then((res) => {
      if (token !== gameToken.current) return;
      if (res.kind === "dead") setDead(res.dead);
      setDeadReady(true);
    });
  }, [phase, deadReady, callEngine, size, rule, moves, brain, net.status]);

  const scoring = phase === "scoring" || (phase === "over" && result?.reason === "score");
  const score = useMemo(() => (scoring ? scoreArea(position.board, size, dead) : null), [scoring, position.board, size, dead]);

  const toggleDead = (point: number) => {
    const group = groupAt(position.board, size, point);
    if (!group.length) return;
    setDead((cur) => (cur.includes(point) ? cur.filter((p) => !group.includes(p)) : [...cur, ...group].sort((a, b) => a - b)));
  };

  const confirmScore = () => {
    if (!score) return;
    playSound("go.score");
    finish({ winner: score.black > score.white ? BLACK : WHITE, reason: "score", black: score.black, white: score.white });
  };

  const resume = () => {
    const trimmed = [...moves];
    while (trimmed.length && trimmed[trimmed.length - 1] === PASS) trimmed.pop();
    setMoves(trimmed);
    setDead([]);
    setNotice(null);
    setPhase("playing");
  };

  const playHere = (point: number) => {
    if (!myTurn) return;
    if (point !== PASS && !isLegal(position, point)) {
      playSound("go.illegal");
      setNotice(position.board[point] !== 0 ? "Chỗ này đã có quân." : point === position.ko ? "Luật cướp (ko): chưa được bắt lại ngay, hãy đi chỗ khác một nước." : "Không được tự đặt quân vào chỗ hết khí.");
      return;
    }
    setNotice(null);
    apply(point, moves);
  };

  const reset = () => {
    gameToken.current++;
    setThinking(false);
    setMoves([]);
    setDead([]);
    setDeadReady(true);
    setResult(undefined);
    setNotice(null);
    setAnnounce("");
  };
  const start = () => {
    reset();
    const opening = machine ? botCharacter(rivalId)?.lines.open : undefined;
    if (opening) setNotice(`${rival.name}: “${opening}”`);
    setPhase("playing");
  };
  const newGame = () => {
    reset();
    setPhase("setup");
  };
  const undo = () => {
    if (!moves.length || phase === "scoring") return;
    gameToken.current++;
    setThinking(false);
    let back = 1;
    if (machine) {
      // Lùi về thế gần nhất tới lượt bạn.
      while (back < moves.length && (moves.length - back) % 2 !== (human === BLACK ? 0 : 1)) back++;
    }
    setMoves((list) => list.slice(0, Math.max(0, list.length - back)));
    setResult(undefined);
    setNotice(null);
    setPhase("playing");
  };
  const resign = () => {
    gameToken.current++;
    setThinking(false);
    finish({ winner: machine ?? opponent(position.toPlay), reason: "resign" });
  };

  const pickElement = (side: Color, e: Element) => setElements((cur) => ({ ...cur, [side]: e }));
  const pickRival = (id: string) => {
    setRivalId(id);
    const e = rivalById(id).element;
    if (mode === "ai" && e !== elements[human]) pickElement(opponent(human), e);
  };

  // Ván đã xong: xem lại từng nước; quân chết và đất chỉ vẽ ở thế cuối.
  const replayed = useReplay(moves.length, phase === "over");
  const shown = useMemo<Position>(() => (replayed.atEnd ? position : (replay(size, rule, moves.slice(0, replayed.at)) ?? position)), [replayed.atEnd, replayed.at, position, size, rule, moves]);

  const outcome = (() => {
    if (!result) return null;
    const how = { score: "Hai bên dừng tay, đếm quân và đất vây được.", capture: "Bắt được quân trước.", resign: "Bên kia đã đầu hàng." }[result.reason];
    const text = result.black !== undefined ? `${how} ${result.black} so với ${result.white} điểm.` : how;
    if (!machine) return { tone: "win" as const, title: `${names[result.winner]} thắng`, text };
    const won = result.winner === human;
    return { tone: won ? ("win" as const) : ("lose" as const), title: won ? "Thắng trận!" : `${rival.name} thắng`, text };
  })();

  /** Câu của sứ quân khi hết ván, theo việc sứ quân thắng hay thua. */
  const parting = machine && result ? botCharacter(rivalId)?.lines[result.winner === machine ? "win" : "lose"] : undefined;

  const playTabs = {
    items: MODE_TABS,
    value: mode,
    onChange: (v: string) => {
      const next = v as PlayMode;
      if (next === mode) return;
      // Ván trên máy đang dở thì đổi cách chơi là bày ván mới, để ván luyện không thành ván hai người.
      if (phase !== "setup") newGame();
      setMode(next);
    },
  };

  const netNote = mode === "ai" && rule === "full" && netAvailable ? (
    <p className="-mt-2 text-caption text-on-wood-soft">
      Trên máy tính, sứ quân dùng mạng nơ-ron học từ ván cờ người thật để đánh đúng trình đã chọn (kyu thấp hơn dan). Lần đầu cần tải khoảng {NET_SIZE_MB} MB, lần sau mở ngay.
      Mạng b18c384nbt-humanv0 của KataGo, David J Wu (lightvector), giấy phép kiểu MIT.
    </p>
  ) : null;

  const setup = (
    <div className="flex flex-col gap-4">
      <Options label="Luật" value={rule} onChange={setRule} options={(["full", "capture"] as const).map((v) => ({ value: v, label: RULE_NAME[v] }))} />
      <p className="-mt-2 text-caption text-on-wood-soft">{RULE_HINT[rule]}</p>
      <Options label="Cỡ bàn" value={size} onChange={setSize} options={SIZES.map((s) => ({ value: s, label: `${s}×${s}` }))} />
      {mode === "ai" ? (
        <>
          <RivalPicker value={rivalId} onChange={pickRival} />
          <ElementPicker label="Nguyên tố của bạn" value={elements[human]} taken={elements[opponent(human)]} onChange={(e) => pickElement(human, e)} />
          <ElementPicker label={`Nguyên tố của ${rival.name}`} value={elements[opponent(human)]} taken={elements[human]} onChange={(e) => pickElement(opponent(human), e)} />
          <Options label="Bạn đi" value={human} onChange={(v) => { setElements((cur) => ({ [v]: cur[human], [opponent(v)]: cur[opponent(human)] }) as Record<Color, Element>); setHuman(v); }}
            options={[{ value: BLACK, label: "Đi trước" }, { value: WHITE, label: `Đi sau, được cộng điểm` }]} />
          <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: levelLabel(v) }))} />
          {netNote}
        </>
      ) : (
        <>
          <ElementPicker label="Nguyên tố bên đi trước" value={elements[BLACK]} taken={elements[WHITE]} onChange={(e) => pickElement(BLACK, e)} />
          <ElementPicker label="Nguyên tố bên đi sau" value={elements[WHITE]} taken={elements[BLACK]} onChange={(e) => pickElement(WHITE, e)} />
        </>
      )}
      <Button onClick={() => { start(); setSetupOpen(false); }}>{mode === "ai" ? `Vào trận đấu ${rival.name}` : "Vào trận"}</Button>
    </div>
  );

  const side = (c: Color, tall: boolean) => (
    <PlayerCard
      key={c}
      tall={tall}
      element={elements[c]}
      color={c}
      name={names[c]}
      portrait={portrait(c)}
      captures={shown.captures[c]}
      active={phase === "playing" && position.toPlay === c}
      status={phase === "playing" && position.toPlay === c ? (machine === c && brain === "net" && net.status === "loading" ? `đang tải bộ não${net.total ? ` ${Math.round((net.loaded / net.total) * 100)}%` : ""}` : machine === c && thinking ? "đang tính" : "tới lượt") : undefined}
    />
  );

  const portrait = (c: Color) =>
    machine === c ? <Portrait id={rival.id} element={rival.element} profession={rival.profession} className="size-7 shrink-0" /> : machine ? <PlayerAvatar className="size-7 shrink-0" /> : undefined;

  return (
    <ModeScreen card fit="scroll" label="Vây Thành Kỳ">
      <ModeBanner fit
        title="Vây Thành Kỳ"
        art="/art/vay-thanh-ky/banner.webp"
        artPosition="center 40%"
        kicker="Binh pháp, bản thử"
        description={MODE_TEXT.VAY_THANH_KY}
        phoneStats={false}
        stats={[
          { label: "Đối thủ", value: mode === "online" ? "Người khác" : mode === "two" ? "Hai người" : mode === "reward" ? "Sứ quân" : rival.name },
          { label: "Nước", value: (mode === "online" || mode === "reward" ? onlineMoves : moves.length) || "–" },
        ]}
      />
      <ModeGuideTabs fit scene="VAY_THANH_KY" playTabs={playTabs}>
        {mode === "online" || mode === "reward" ? (
          <OnlinePlay key={mode} kind={mode} fit={fit} phone={phone} onMoves={setOnlineMoves} />
        ) : phase === "setup" && fit ? (
          <TqkLobby leftLabel="Đối thủ và nguyên tố"
            left={
              mode === "ai" ? (
                <>
                  <RivalPortraits value={rivalId} onChange={pickRival} />
                  <ElementPicker row label="Nguyên tố của bạn" value={elements[human]} taken={elements[opponent(human)]} onChange={(e) => pickElement(human, e)} />
                  <ElementPicker row label={`Nguyên tố của ${rival.name}`} value={elements[opponent(human)]} taken={elements[human]} onChange={(e) => pickElement(opponent(human), e)} />
                </>
              ) : (
                <>
                  <ElementPicker row label="Nguyên tố bên đi trước" value={elements[BLACK]} taken={elements[WHITE]} onChange={(e) => pickElement(BLACK, e)} />
                  <ElementPicker row label="Nguyên tố bên đi sau" value={elements[WHITE]} taken={elements[BLACK]} onChange={(e) => pickElement(WHITE, e)} />
                  <p className="text-caption text-on-wood-soft">Hai người thay phiên đặt quân trên cùng máy. Bên đi sau được cộng {KOMI} điểm bù.</p>
                </>
              )
            }
            right={
              <>
                <Options label="Luật" value={rule} onChange={setRule} options={(["full", "capture"] as const).map((v) => ({ value: v, label: RULE_NAME[v] }))} />
                <p className="-mt-2 text-caption text-on-wood-soft">{RULE_HINT[rule]}</p>
                <Options label="Cỡ bàn" value={size} onChange={setSize} options={SIZES.map((v) => ({ value: v, label: `${v}×${v}` }))} />
                {mode === "ai" && (
                  <>
                    <Options label="Bạn đi" value={human} onChange={(v) => { setElements((cur) => ({ [v]: cur[human], [opponent(v)]: cur[opponent(human)] }) as Record<Color, Element>); setHuman(v); }}
                      options={[{ value: BLACK, label: "Đi trước" }, { value: WHITE, label: "Đi sau, được cộng điểm" }]} />
                    <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: levelLabel(v) }))} />
                    {netNote}
                  </>
                )}
              </>
            }
            action={
              <>
                <p className="text-[15px]">
                  {mode === "ai" ? (
                    <>
                      <span className="font-bold text-title-on-wood">Đấu {rival.name}</span>, {LEVEL_NAME[level]}, {RULE_NAME[rule]}, bàn {size}×{size}, bạn {sideOrder(human)}
                    </>
                  ) : (
                    <>
                      <span className="font-bold text-title-on-wood">Hai người cùng máy</span>, hệ {ELEMENT_NAME[elements[BLACK]]} đấu hệ {ELEMENT_NAME[elements[WHITE]]}, {RULE_NAME[rule]}, bàn {size}×{size}
                    </>
                  )}
                </p>
                <Button size="lg" onClick={start}>Vào trận</Button>
              </>
            }
          />
        ) : phoneSetup ? (
          <div className="flex flex-col gap-4">
            <section className="ui-frame flex flex-col gap-4 p-4" aria-label={mode === "ai" ? "Đối thủ" : "Nguyên tố"}>
              {mode === "ai" ? (
                <RivalPicker value={rivalId} listRef={rivalsRef} onChange={(id) => { pickRival(id); setPrepSheet(true); }} />
              ) : (
                <>
                  <ElementPicker label="Nguyên tố bên đi trước" value={elements[BLACK]} taken={elements[WHITE]} onChange={(e) => pickElement(BLACK, e)} />
                  <ElementPicker label="Nguyên tố bên đi sau" value={elements[WHITE]} taken={elements[BLACK]} onChange={(e) => pickElement(WHITE, e)} />
                </>
              )}
            </section>
            <div className="ui-action-bar flex items-center gap-3">
              <p className="min-w-0 flex-1 text-sm">{mode === "ai" ? <><span className="font-bold text-title-on-wood">Đấu {rival.name}</span>, {LEVEL_NAME[level]}</> : "Hai người cùng máy"}, {size}×{size}</p>
              <Button className="min-h-11 shrink-0" aria-haspopup="dialog" onClick={() => setPrepSheet(true)}>Chuẩn bị</Button>
            </div>
            <BottomSheet open={prepSheet} onClose={() => setPrepSheet(false)} title={mode === "ai" ? `Đấu ${rival.name}` : "Ván hai người"}
              footer={
                <div className="flex items-center gap-3">
                  <p className="min-w-0 flex-1 text-sm text-on-wood-soft">{RULE_NAME[rule]}, bàn {size}×{size}</p>
                  <Button className="min-h-11 shrink-0" onClick={() => { setPrepSheet(false); start(); }}>Vào trận</Button>
                </div>
              }>
              <div className="flex flex-col gap-4">
                {mode === "ai" && (
                  <>
                    <ElementPicker label="Nguyên tố của bạn" value={elements[human]} taken={elements[opponent(human)]} onChange={(e) => pickElement(human, e)} />
                    <ElementPicker label={`Nguyên tố của ${rival.name}`} value={elements[opponent(human)]} taken={elements[human]} onChange={(e) => pickElement(opponent(human), e)} />
                  </>
                )}
                <Options label="Luật" value={rule} onChange={setRule} options={(["full", "capture"] as const).map((v) => ({ value: v, label: RULE_NAME[v] }))} />
                <p className="-mt-2 text-caption text-on-wood-soft">{RULE_HINT[rule]}</p>
                <Options label="Cỡ bàn" value={size} onChange={setSize} options={SIZES.map((v) => ({ value: v, label: `${v}×${v}` }))} />
                {mode === "ai" && (
                  <>
                    <Options label="Bạn đi" value={human} onChange={(v) => { setElements((cur) => ({ [v]: cur[human], [opponent(v)]: cur[opponent(human)] }) as Record<Color, Element>); setHuman(v); }}
                      options={[{ value: BLACK, label: "Đi trước" }, { value: WHITE, label: "Đi sau, được cộng điểm" }]} />
                    <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: LEVEL_NAME[v] }))} />
                  </>
                )}
              </div>
            </BottomSheet>
          </div>
        ) : phase === "setup" ? (
          <>
            <section className="ui-frame p-4 max-sm:hidden" aria-label="Chuẩn bị ván">{setup}</section>
            {phone && (
              <>
                <Button variant="secondary" aria-haspopup="dialog" onClick={() => setSetupOpen(true)} className="w-full sm:hidden">
                  Chuẩn bị ván: {mode === "ai" ? `đấu ${rival.name}, ${LEVEL_NAME[level]}` : "hai người"}, {size}×{size}
                </Button>
                <BottomSheet open={setupOpen} onClose={() => setSetupOpen(false)} title="Chuẩn bị ván">{setup}</BottomSheet>
              </>
            )}
          </>
        ) : (
          <PlayCard live={phase !== "over"} className="sm:mt-5 landscape-short:mt-0!">
            <OrnateFrame aria-label="Vùng chơi" flush className="p-2 sm:p-4 landscape-short:p-2!">
              <Arena
                left={(tall) => side(BLACK, tall)}
                right={(tall) => side(WHITE, tall)}
                board={
                  <Board
                    size={size}
                    board={shown.board}
                    elements={elements}
                    toPlay={position.toPlay}
                    lastMove={shown.lastMove}
                    interactive={myTurn}
                    onPlay={playHere}
                    onPass={rule === "full" ? () => playHere(PASS) : undefined}
                    dead={scoring && replayed.atEnd ? dead : []}
                    owner={replayed.atEnd ? (score?.owner ?? null) : null}
                    onToggleDead={phase === "scoring" && deadReady ? toggleDead : undefined}
                    label={`Bàn cờ vây ${size} nhân ${size}. Mũi tên để di chuyển, Enter đặt quân${rule === "full" ? ", P bỏ lượt" : ""}.`}
                  />
                }
                controls={
                  <>
                    <p role="status" aria-live="polite" className="min-h-5 text-center text-caption text-on-wood-soft">{notice ?? announce}</p>
                    {phase === "over" && moves.length > 0 && <ReplayBar replay={replayed} />}
                    <div className="flex flex-wrap justify-center gap-2" role="toolbar" aria-label="Thao tác">
                      {phase === "playing" && rule === "full" && (
                        <Button variant="secondary" size="icon" title="Bỏ lượt" aria-label="Bỏ lượt" disabled={!myTurn} onClick={() => playHere(PASS)} aria-keyshortcuts="P"><PassIcon className="size-5" /></Button>
                      )}
                      {phase === "scoring" && !scoreOpen && <Button size="sm" onClick={() => setScoreOpen(true)}>Xem điểm</Button>}
                      <Button variant="secondary" size="icon" title="Đi lại" aria-label="Đi lại" onClick={undo} disabled={!moves.length || phase === "scoring"}><UndoIcon className="size-5" /></Button>
                      <Button variant="secondary" size="icon" title="Ván mới" aria-label="Ván mới" onClick={newGame}><RefreshIcon className="size-5" /></Button>
                      {phase === "playing" && (
                        <SurrenderButton iconOnly size="icon" consequence={machine ? `Ván này tính là thua, ${rival.name} thắng.` : `${names[position.toPlay]} đầu hàng, bên kia thắng.`} onConfirm={resign} />
                      )}
                    </div>
                    {/* Dòng luật cuối bàn chỉ còn cho trình đọc màn hình (Shan 17/12/2026: bỏ mô tả dưới bàn). */}
                    <p className="sr-only">
                      {RULE_NAME[rule]}, bàn {size}×{size}{machine ? `, độ khó ${brain === "net" ? levelLabel(level) : LEVEL_NAME[level]}` : ""}. Bên {sideOrder(WHITE)} được cộng {KOMI} điểm bù.
                    </p>
                  </>
                }
              />

              {/* Shan 13/12/2026: đếm điểm là hộp giữa màn. Đóng hộp ("Sửa quân chết") để bấm nhóm quân trên bàn, rồi "Xem điểm" mở lại. */}
              <ResultModal
                open={phase === "scoring" && scoreOpen}
                kicker="Vây Thành Kỳ"
                title="Đếm điểm"
                onDismiss={() => setScoreOpen(false)}
                dismissLabel="Sửa quân chết"
                actions={
                  <>
                    <Button size="lg" autoFocus disabled={!deadReady} onClick={confirmScore}>Chốt điểm</Button>
                    <Button size="lg" variant="secondary" onClick={resume}>Đánh tiếp</Button>
                  </>
                }
              >
                <p className="text-caption text-on-wood-soft">
                  {deadReady ? "Quân gạch chéo là quân chết, tính cho bên kia. Muốn đổi sống hay chết thì bấm Sửa quân chết rồi bấm vào nhóm quân trên bàn." : "Đang xem quân nào đã chết…"}
                </p>
                {score && <ScoreLines score={score} names={names} />}
              </ResultModal>
              {outcome && (
                <ResultModal
                  open={!dismissed}
                  tone={outcome.tone}
                  kicker="Vây Thành Kỳ"
                  title={outcome.title}
                  onDismiss={() => setDismissed(true)}
                  dismissLabel="Xem lại ván"
                  actions={
<Button size="lg" autoFocus onClick={newGame}>Ván mới</Button>
                  }
                >
                  <p>{outcome.text}</p>
                  {parting && <p className="font-serif italic">{rival.name}: “{parting}”</p>}
                </ResultModal>
              )}
            </OrnateFrame>
          </PlayCard>
        )}
      </ModeGuideTabs>
    </ModeScreen>
  );
}
