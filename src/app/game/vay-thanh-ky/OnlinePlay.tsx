"use client";

// Vây Thành Kỳ do server làm trọng tài (kiểm luật, đồng hồ, tự đếm điểm khi hai bên cùng bỏ lượt), hai cách chơi:
// - "reward": đấu sứ quân có thưởng (Shan chọn 23/11/2026). Máy đáp ngay trong request, không đồng hồ, không đi lại; thắng được
//   vàng theo độ khó, tối đa REWARDS_PER_DAY ván có vàng mỗi ngày.
// - "online": đấu người qua Tìm trận, phòng công khai hoặc phòng khóa; bên đi trước bốc ngẫu nhiên, mỗi người tự chọn nguyên tố.

import { useEffect, useMemo, useRef, useState } from "react";
import type { Element } from "@/core";
import { BLACK, GO_ONLINE_CLOCKS, PASS, WHITE, isLegal, newGame, play, playInPlace, type BoardSize, type Color, type Level, type Mode, type Position } from "@/core/co-vay";
import { Button, PassIcon, RefreshIcon } from "@/components/ui";
import { BottomSheet, OrnateFrame, ResultModal, RoomCode, SurrenderButton } from "@/components/game-ui";
import { NameAvatar, PlayerAvatar } from "../AccountContext";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME } from "../battle/labels";
import { PlayCard } from "../PlayCard";
import { ReplayBar, useReplay } from "../Replay";
import { RoomActions, RoomKindPicker, RoomList, quickWait, waitingNote, type RoomKind } from "../rooms/RoomLobby";
import { WaitingHall } from "../WaitingHall";
import type { GoOpenRoom } from "@/server/coVay";
import { LEVEL_NAME, LEVELS, Options, RivalPicker, RivalPortraits, TqkLobby, rivalById } from "../tam-quan-ky/parts";
import { Board } from "./Board";
import { Arena, ElementPicker, PlayerCard, RULE_HINT, RULE_NAME, SIZES, ScoreLines, sideOrder } from "./parts";
import { GO_API, SERVER_ERROR, useOnlineMatch, type ServerKind } from "./useOnlineMatch";
import { useAudio, useMatchMusic } from "../audio/AudioProvider";
import { clockTickDue } from "../tam-quan-ky/sounds";
import { RESULT_AFTER_SCORE_MS, goMoveSounds, goResultCue, playInTurn } from "./sounds";

/** Vàng thắng sứ quân theo độ khó và số ván có vàng mỗi ngày; khớp GO_GOLD, GO_REWARDS_PER_DAY ở src/server/coVay.ts. */
const GOLD: Record<Level, number> = { easy: 20, medium: 40, hard: 80 };
const REWARDS_PER_DAY = 3;
/** Vàng thắng một ván Tìm trận; khớp GO_FIND_GOLD. */
const FIND_GOLD = 40;

interface Props {
  readonly kind: ServerKind;
  /** Từ 1280px: sảnh chờ hai cột vừa khung (Shan 13/12/2026). */
  readonly fit: boolean;
  readonly phone: boolean;
  readonly onMoves: (n: number) => void;
}

function positionOf(size: BoardSize, mode: Mode, moves: readonly number[]): Position {
  const pos = newGame(size, mode);
  for (const m of moves) if (playInPlace(pos, m) < 0) break;
  return pos;
}

export function OnlinePlay({ kind, fit, phone, onMoves }: Props) {
  const s = useOnlineMatch(kind);
  const { play: playSound } = useAudio();
  const view = s.view;
  const [rule, setRule] = useState<Mode>("full");
  const [size, setSize] = useState<BoardSize>(9);
  const [clock, setClock] = useState<number>(20);
  const [element, setElement] = useState<Element>("hoa");
  const [rivalId, setRivalId] = useState<string>(rivalById(undefined).id);
  const [rivalElement, setRivalElement] = useState<Element>(rivalById(undefined).element);
  const [human, setHuman] = useState<Color>(BLACK);
  const [level, setLevel] = useState<Level>("medium");
  const [roomKind, setRoomKind] = useState<RoomKind>("public");
  const [pending, setPending] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);

  const moves = useMemo(() => (view ? [...view.moves] : []), [view]);
  const last = useMemo(() => (view ? positionOf(view.size, view.mode, moves) : null), [view, moves]);
  const replayed = useReplay(moves.length, view?.result != null);
  const live = useMemo(() => (last && pending !== null && isLegal(last, pending) ? play(last, pending).position : last), [last, pending]);
  const shown = useMemo(() => (view && live && !replayed.atEnd ? positionOf(view.size, view.mode, moves.slice(0, replayed.at)) : live), [view, live, moves, replayed.atEnd, replayed.at]);
  const result = view?.result ?? null;
  const waiting = view?.status === "waiting";
  useMatchMusic("vay_thanh_ky", view?.status === "playing" && !result);
  const canMove = !!view && s.myTurn && pending === null && !s.busy && !result;

  useEffect(() => onMoves(moves.length), [moves.length, onMoves]);
  const viewId = view?.id ?? null;
  // Server ghi thêm nước (của mình hay đối thủ): tiếng của nước cuối; hết ván thì `go.win`/`go.lose` (đếm điểm có `go.score` trước). Lần đầu nạp ván chỉ ghi nhớ.
  const heard = useRef<{ id: string | null; n: number; over: boolean } | null>(null);
  useEffect(() => {
    if (!view) return;
    const prev = heard.current;
    const over = !!view.result;
    if (prev && prev.id === view.id) {
      if (moves.length > prev.n) playInTurn(goMoveSounds(positionOf(view.size, view.mode, moves.slice(0, -1)), moves[moves.length - 1]!), playSound);
      if (over && !prev.over && view.result) {
        const score = view.result.reason === "score";
        if (score) playSound("go.score");
        const cue = goResultCue(view.result.winner, view.you);
        window.setTimeout(() => playSound(cue), score ? RESULT_AFTER_SCORE_MS : 400);
      }
    }
    heard.current = { id: view.id, n: moves.length, over };
  }, [view, moves, playSound]);
  // Còn 10 giây cuối trong lượt của bạn thì mỗi giây gõ một tiếng.
  const myClockMs = view && view.clockMs > 0 && s.myTurn && !view.result ? s.timeLeft(view.you) : null;
  const lastClock = useRef<number | null>(null);
  useEffect(() => {
    if (myClockMs !== null && lastClock.current !== null && clockTickDue(lastClock.current, myClockMs)) playSound("go.clock");
    lastClock.current = myClockMs;
  }, [myClockMs, playSound]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mở lại hộp kết quả cho mỗi ván mới
    setDismissed(false);
  }, [viewId]);

  const send = async (point: number) => {
    if (!canMove || !last) return;
    if (point !== PASS && !isLegal(last, point)) {
      playSound("go.illegal");
      setNotice(last.board[point] !== 0 ? "Chỗ này đã có quân." : point === last.ko ? "Luật cướp (ko): chưa được bắt lại ngay." : "Không được tự đặt quân vào chỗ hết khí.");
      return;
    }
    setNotice(null);
    setPending(point);
    await s.move(point);
    setPending(null);
  };

  const aiRival = view?.ai ? rivalById(view.ai.rival) : null;
  const names = (c: Color): string => {
    if (!view) return "";
    if (c === view.you) return "Bạn";
    if (aiRival) return aiRival.name;
    return view.names[c] || "Đang chờ người vào";
  };

  const outcome = (() => {
    if (!result || !view) return null;
    const how = {
      score: result.score ? `Hai bên dừng tay, đếm điểm: ${result.score.black} so với ${result.score.white}.` : "Đếm điểm.",
      capture: "Bắt được quân trước.",
      resign: result.winner === view.you ? (aiRival ? `${aiRival.name} xin thua.` : "Bên kia đã đầu hàng.") : "Bạn đã đầu hàng.",
      timeout: "Bên kia hết giờ.",
    }[result.reason];
    const won = result.winner === view.you;
    return { tone: won ? ("win" as const) : ("lose" as const), title: won ? "Thắng trận!" : `${names(result.winner)} thắng`, text: how };
  })();

  const errorLine = s.error && <p role="alert" className="font-semibold text-[var(--lacquer-hi)]">{SERVER_ERROR[s.error] ?? SERVER_ERROR.network}</p>;
  const ruleAndSize = (
    <>
      <Options label="Luật" value={rule} onChange={setRule} options={(["full", "capture"] as const).map((v) => ({ value: v, label: RULE_NAME[v] }))} />
      <p className="-mt-2 text-caption text-on-wood-soft">{RULE_HINT[rule]}</p>
      <Options label="Cỡ bàn" value={size} onChange={setSize} options={SIZES.map((v) => ({ value: v, label: `${v}×${v}` }))} />
    </>
  );
  const rival = rivalById(rivalId);

  const startAi = () => void s.startAi({ level, rival: rivalId, human, size, mode: rule, element, rivalElement }).then((ok) => ok && setSetupOpen(false));
  const online = kind === "online";
  const onlineNote = (
    <p className="text-caption text-on-wood-soft">
      Đủ hai người thì bốc ngẫu nhiên bên đi trước, bên đi sau được cộng điểm bù. Hai người chọn trùng hệ thì người vào sau đổi sang hệ khác. Tìm trận chỉ ghép người chọn cùng luật và cùng cỡ bàn,
      thắng được {FIND_GOLD} vàng, tính chung {REWARDS_PER_DAY} ván có vàng mỗi ngày với Đoạt bảo. Phòng tự mở là giao hữu.
    </p>
  );
  const clockPicker = <Options label="Đồng hồ mỗi bên" value={clock} onChange={setClock} options={GO_ONLINE_CLOCKS.map((m) => ({ value: m, label: `${m} phút` }))} />;
  const roomSetup = { size, mode: rule, clock, element };
  const rooms = (
    <RoomList<GoOpenRoom> url={GO_API} busy={s.busy} onEnter={(r) => void s.enter(r.id, element)}
      detail={(r) => `${RULE_NAME[r.mode]}, ${r.size}×${r.size}, hệ ${ELEMENT_NAME[r.element]}, ${r.clockMs / 60_000} phút`} />
  );
  const roomActions = (
    <RoomActions busy={s.busy} kind={roomKind} onFind={() => void s.find(roomSetup)} onHost={() => void s.host({ ...roomSetup, access: roomKind })} onJoin={(code) => void s.join(code, element)} />
  );

  const setup =
    !online ? (
      <div className="flex flex-col gap-4">
        {ruleAndSize}
        <RivalPicker value={rivalId} onChange={(id) => { setRivalId(id); setRivalElement(rivalById(id).element); }} />
        <ElementPicker label="Nguyên tố của bạn" value={element} taken={rivalElement} onChange={setElement} />
        <ElementPicker label={`Nguyên tố của ${rival.name}`} value={rivalElement} taken={element} onChange={setRivalElement} />
        <Options label="Bạn đi" value={human} onChange={setHuman} options={[{ value: BLACK, label: "Đi trước" }, { value: WHITE, label: "Đi sau, được cộng điểm" }]} />
        <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: `${LEVEL_NAME[v]}, ${GOLD[v]} vàng` }))} />
        <p className="text-caption text-on-wood-soft">
          Ván chạy trên máy chủ: không đi lại, không giới hạn giờ. Thắng được vàng theo độ khó, tối đa {REWARDS_PER_DAY} ván có vàng mỗi ngày.
        </p>
        <Button disabled={s.busy} onClick={startAi}>
          Vào trận đấu {rival.name}
        </Button>
        {errorLine}
      </div>
    ) : (
      <div className="flex flex-col gap-4">
        <ElementPicker label="Nguyên tố của bạn" value={element} onChange={setElement} />
        {ruleAndSize}
        {clockPicker}
        <RoomKindPicker value={roomKind} onChange={setRoomKind} />
        {onlineNote}
        <div className="flex flex-wrap items-center gap-3">{roomActions}</div>
        {/* Điện thoại: danh sách phòng nằm ngay ở sảnh, không giấu trong bảng trượt. */}
        {!phone && rooms}
        {errorLine}
      </div>
    );

  if ((!view || !shown) && fit) {
    return kind === "reward" ? (
      <TqkLobby leftLabel="Đối thủ và nguyên tố"
        left={
          <>
            <RivalPortraits value={rivalId} onChange={(id) => { setRivalId(id); setRivalElement(rivalById(id).element); }} />
            <ElementPicker row label="Nguyên tố của bạn" value={element} taken={rivalElement} onChange={setElement} />
            <ElementPicker row label={`Nguyên tố của ${rival.name}`} value={rivalElement} taken={element} onChange={setRivalElement} />
          </>
        }
        right={
          <>
            {ruleAndSize}
            <Options label="Bạn đi" value={human} onChange={setHuman} options={[{ value: BLACK, label: "Đi trước" }, { value: WHITE, label: "Đi sau, được cộng điểm" }]} />
            <Options label="Độ khó" value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: `${LEVEL_NAME[v]}, ${GOLD[v]} vàng` }))} />
            <p className="text-caption text-on-wood-soft">
              Ván chạy trên máy chủ: không đi lại, không giới hạn giờ. Thắng được vàng theo độ khó, tối đa {REWARDS_PER_DAY} ván có vàng mỗi ngày.
            </p>
            {errorLine}
          </>
        }
        action={
          <>
            <p className="text-[15px]">
              <span className="font-bold text-title-on-wood">Đấu {rival.name}</span>, {LEVEL_NAME[level]}, {GOLD[level]} vàng nếu thắng, {RULE_NAME[rule]}, bàn {size}×{size}, bạn {sideOrder(human)}
            </p>
            <Button size="lg" disabled={s.busy} onClick={startAi}>Vào trận đấu {rival.name}</Button>
          </>
        }
      />
    ) : (
      <TqkLobby leftLabel="Nguyên tố, luật và phòng"
        left={
          <>
            <ElementPicker row label="Nguyên tố của bạn" value={element} onChange={setElement} />
            {ruleAndSize}
            <div className="flex flex-wrap gap-x-10 gap-y-4">
              {clockPicker}
              <RoomKindPicker value={roomKind} onChange={setRoomKind} />
            </div>
            {onlineNote}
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

  if (!view || !shown) {
    return (
      <>
        <section className="ui-frame p-4 max-sm:hidden" aria-label="Chuẩn bị ván">{setup}</section>
        {phone && (
          <>
            {/* Điện thoại (Shan 17/12/2026: nút đứng trơ sát hàng thẻ như bị đè): bọc khung như các thẻ khác. */}
            <section className="phone-grow ui-frame flex flex-col items-center justify-center gap-3 p-4 text-center sm:hidden" aria-label="Chuẩn bị ván">
              <p className="font-serif text-lg font-bold text-title-on-wood">{kind === "reward" ? `Đấu ${rival.name}, ${LEVEL_NAME[level]}` : "Đấu người"}</p>
              <Button aria-haspopup="dialog" onClick={() => setSetupOpen(true)} className="w-full">Chuẩn bị ván</Button>
              {kind === "online" && <div className="mt-2 flex min-h-0 w-full flex-1 flex-col text-left">{rooms}{errorLine}</div>}
            </section>
            <BottomSheet open={setupOpen} onClose={() => setSetupOpen(false)} title="Chuẩn bị ván">{setup}</BottomSheet>
          </>
        )}
      </>
    );
  }

  if (waiting) {
    return (
      <WaitingHall
        title={view.access === "quick" ? "Đang tìm đối thủ" : "Chờ đối thủ vào phòng"}
        note={waitingNote(view.access)}
        wait={view.access === "quick" ? quickWait(view.waitedMs) : undefined}
        mine={[{ key: "me", art: <PlayerAvatar className="size-full" />, name: "Bạn", note: `Hệ ${ELEMENT_NAME[view.elements[view.you]]}` }]}
        foes={[{ key: "foe", note: `${RULE_NAME[view.mode]}, ${view.size}×${view.size}` }]}
      >
        {view.code && <RoomCode code={view.code} testId="vtk-room-code" />}
        <Button variant="secondary" disabled={s.busy} onClick={() => void s.cancel()}>{view.access === "quick" ? "Thôi tìm" : "Hủy phòng"}</Button>
        {errorLine}
      </WaitingHall>
    );
  }

  const side = (c: Color, tall: boolean) => (
    <PlayerCard
      key={c}
      tall={tall}
      element={view.elements[c]}
      color={c}
      name={names(c)}
      captures={shown.captures[c]}
      active={!result && shown.toPlay === c}
      status={!result && shown.toPlay === c ? (aiRival && c !== view.you && s.busy ? "đang nghĩ" : "tới lượt") : undefined}
      portrait={c === view.you ? <PlayerAvatar className="size-7 shrink-0" /> : aiRival ? <Portrait id={aiRival.id} element={aiRival.element} profession={aiRival.profession} className="size-7 shrink-0" /> : <NameAvatar name={names(c)} className="size-7 shrink-0 text-sm" />}
      clock={view.clockMs > 0 ? s.timeLeft(c) : undefined}
    />
  );

  const prize = view.ai ? GOLD[view.ai.level] : view.access === "quick" ? FIND_GOLD : 0;
  /** Ván Tìm trận mà hết giờ chờ vẫn vắng người: sứ quân vào thay. */
  const stoodIn = aiRival && view.access === "quick" ? `Chưa có ai vào nên ${aiRival.name} vào đấu thay.` : "";

  const nameMap = { [BLACK]: names(BLACK), [WHITE]: names(WHITE) } as Record<Color, string>;

  return (
    <PlayCard className="sm:mt-5 landscape-short:mt-0!">
      <OrnateFrame aria-label="Vùng chơi" flush className="p-2 sm:p-4">
        <Arena
          left={(tall) => side(BLACK, tall)}
          right={(tall) => side(WHITE, tall)}
          board={
            <Board
              size={view.size}
              board={shown.board}
              elements={view.elements}
              toPlay={view.you}
              lastMove={shown.lastMove}
              interactive={canMove}
              onPlay={(p) => void send(p)}
              onPass={view.mode === "full" ? () => void send(PASS) : undefined}
              dead={(replayed.atEnd && result?.score?.dead) || []}
              label={`Bàn cờ vây ${view.size} nhân ${view.size}, ${aiRival ? `đấu ${aiRival.name}` : "đấu người"}.`}
            />
          }
          controls={
            <>
              <p role="status" aria-live="polite" className="min-h-5 text-center text-caption text-on-wood-soft">{notice ?? (moves.length < 4 ? stoodIn : "")}</p>
              {result && moves.length > 0 && <ReplayBar replay={replayed} />}
              {s.error && <p role="alert" className="text-caption font-semibold text-[var(--lacquer-hi)]">{SERVER_ERROR[s.error] ?? SERVER_ERROR.network}</p>}
              <div className="flex flex-wrap justify-center gap-2" role="toolbar" aria-label="Thao tác">
                {!result && view.mode === "full" && (
                  <Button variant="secondary" size="icon" title="Bỏ lượt" aria-label="Bỏ lượt" disabled={!canMove} onClick={() => void send(PASS)}><PassIcon className="size-5" /></Button>
                )}
                {!result && <SurrenderButton iconOnly size="icon" consequence={`Ván này tính là thua, ${aiRival ? aiRival.name : "người kia"} thắng.`} onConfirm={() => void s.resign()} />}
                {result && <Button variant="secondary" size="icon" title="Ván mới" aria-label="Ván mới" onClick={s.leave}><RefreshIcon className="size-5" /></Button>}
              </div>
              <p className="sr-only">
                {prize ? `Thắng được ${prize} vàng.` : "Đấu người, giao hữu."} {RULE_NAME[view.mode]}, bàn {view.size}×{view.size}.
              </p>
            </>
          }
        />

        {outcome && (
          <ResultModal open={!dismissed} tone={outcome.tone} kicker={aiRival ? `Vây Thành Kỳ, đấu ${aiRival.name}` : "Vây Thành Kỳ, đấu người"} title={outcome.title} onDismiss={() => setDismissed(true)} dismissLabel="Xem lại ván"
            actions={<Button size="lg" autoFocus onClick={s.leave}>Ván mới</Button>}>
            <p>{outcome.text}</p>
            {result?.score && <ScoreLines score={result.score} names={nameMap} />}
            {view.reward !== null && <p className="font-semibold">Nhận {view.reward} vàng.</p>}
            {view.rewardCapped && <p>Hôm nay đã nhận đủ {REWARDS_PER_DAY} ván có vàng. Mai thắng tiếp sẽ có vàng.</p>}
          </ResultModal>
        )}
      </OrnateFrame>
    </PlayCard>
  );
}
