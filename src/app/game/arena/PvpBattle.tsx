"use client";
// Trận Thư Hùng (1vs1 và 3vs3): cùng bộ khung với Giao Tranh (sân đấu, cột tướng hai bên, bàn cờ giữa, thanh kỹ năng, phóng to
// toàn màn). Server giữ trận; màn này hỏi lại mỗi 1,5 giây (cũng là tín hiệu còn sống) và chỉ gửi ý định của người chơi.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  comboSkillCost,
  defaultSkillTarget,
  fighterSkill,
  isAdjacent,
  isWhirlCenter,
  needsCell,
  previewWhirl,
  selectableActors,
  skillTargetOptions,
  tileAt,
  TURN_MS,
  whirlStep,
  type BattleAction,
  type Pos,
  type SkillDef,
  type Whirl,
} from "@/core";
import type { PvpMatchView } from "@/server/pvp";
import { Alert, Button } from "@/components/ui";
import { FixedStage, ModeSkeleton, MODE_CONTENT_WIDTH, OrnateFrame, ResultModal, useFixedStage } from "@/components/game-ui";
import { CloudCorner } from "../art/icons";
import { BoardCrest } from "../art/tiles";
import { useAudio } from "../audio/AudioProvider";
import { BoardCells } from "../battle/BoardCells";
import { TurnClock, useStageVisible, whirlHint, type Aim, type WhirlAim } from "../battle/BattleHud";
import { ERROR_TEXT } from "../battle/labels";
import { COMBAT_PACING } from "../battle/pacing";
import { SkillBar } from "../battle/SkillBar";
import { BATTLE_PRELOAD } from "../battle/sounds";
import { TeamColumn } from "../battle/TeamColumn";
import { useBattleKeyboard } from "../battle/useBattleKeyboard";
import { PlayCard } from "../PlayCard";
import BattleStage from "../stage/BattleStage";
import { call, clockTime, errorText, viewEvents, viewState, type Json } from "./pvpApi";
import { usePvpReplay } from "./usePvpReplay";

const POLL_MS = 1500;
/** Kéo xa hơn chừng này (px) thì tính là vuốt để đổi ô. */
const SWIPE_PX = 12;
const CORNERS = ["-left-0.5 -top-0.5", "-right-0.5 -top-0.5 -scale-x-100", "-bottom-0.5 -left-0.5 -scale-y-100", "-bottom-0.5 -right-0.5 -scale-100"] as const;

export default function PvpBattle({ id, onExit }: { id: string; onExit: () => void }) {
  const { playMusic, playRotation, preload } = useAudio();
  const [view, setView] = useState<PvpMatchView | null>(null);
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<Pos | null>(null);
  const [aim, setAim] = useState<Aim>(null);
  const [aimIndex, setAimIndex] = useState(0);
  const [whirlAim, setWhirlAim] = useState<WhirlAim>(null);
  const [pendingWhirl, setPendingWhirl] = useState<Whirl | null>(null);
  const [hoverCenter, setHoverCenter] = useState<Pos | null>(null);
  const [cursor, setCursor] = useState<Pos>({ row: 3, col: 5 });
  const [showCursor, setShowCursor] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const drag = useRef<{ pos: Pos; x: number; y: number } | null>(null);
  const touch = useRef(false);
  const { state, shown, anim, floats, banner, bus, push } = usePvpReplay();
  const seen = useRef<{ seq: number; move: number } | null>(null);
  const stage = useFixedStage(state !== null);
  const stageVisible = useStageVisible();

  useEffect(() => {
    playMusic("arena");
    return () => playRotation(600);
  }, [playMusic, playRotation]);
  useEffect(() => preload(BATTLE_PRELOAD), [preload]);

  const flash = useCallback((text: string, ms = 1600) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), ms);
  }, []);

  const receive = useCallback(
    (data: Json) => {
      const v = (data.view ?? null) as PvpMatchView | null;
      // Bỏ phản hồi cũ hơn trạng thái đang có (hai lần hỏi chạy chéo nhau).
      if (!v || (seen.current && v.seq < seen.current.seq)) return;
      const lastMove = v.moves.at(-1)?.id ?? 0;
      const first = seen.current === null;
      const events = first ? [] : viewEvents(v, seen.current!.move);
      seen.current = { seq: v.seq, move: lastMove };
      setView(v);
      setOffset(v.serverNow - Date.now());
      push(viewState(v), events);
      const foe = v.bots.find((b) => b.side !== v.you.side);
      if (first && v.status === "active" && foe) flash(`${foe.name}: ${foe.lines.open}`, 3200);
    },
    [push, flash],
  );

  useEffect(() => {
    let stop = false;
    let timer = 0;
    const loop = async () => {
      const r = await call(`/api/pvp/${id}`);
      if (stop) return;
      if (r.status === 200) {
        receive(r.data);
        if ((r.data.view as PvpMatchView | undefined)?.status !== "active") return;
      } else if (r.status === 404) {
        setFailed(errorText(r.data));
        return;
      }
      timer = window.setTimeout(() => void loop(), POLL_MS);
    };
    void loop();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, [id, receive]);

  useEffect(() => {
    const t = window.setInterval(() => setClock(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);

  const replaying = shown !== null;
  const over = view !== null && view.status !== "active" && !replaying;
  const myTurn = !!state && !!view && view.status === "active" && view.clock.mine && !view.you.left && !replaying && !busy;

  const send = useCallback(
    async (action: BattleAction) => {
      setBusy(true);
      setSelected(null);
      const r = await call(`/api/pvp/${id}`, { action });
      setBusy(false);
      if (r.status === 200) receive(r.data);
      else flash(errorText(r.data));
    },
    [id, receive, flash],
  );
  /** Gửi nước đi; trả false khi chưa tới lượt (cùng kiểu với `apply` của Giao Tranh để dùng chung cột tướng). */
  const apply = useCallback(
    (action: BattleAction): boolean => {
      if (!myTurn) return false;
      void send(action);
      return true;
    },
    [myTurn, send],
  );

  /** Đội trưởng của phe đang đánh được đổi người hành động khi chưa dùng kỹ năng. */
  const selectable = useMemo(
    () => (state && view && !over && view.you.captain && !view.you.left && state.turn.side === 0 && !replaying ? selectableActors(state) : []),
    [state, view, over, replaying],
  );
  const actor = state ? state.sides[0].fighters[state.turn.side === 0 ? state.turn.actor : (view?.you.position ?? 0)]! : null;
  const skills = useMemo(() => (actor?.skills ?? []).map((sid) => fighterSkill(actor!, sid)).filter((d): d is SkillDef => !!d), [actor]);

  const aimOrCast = (def: SkillDef, whirl?: Whirl) => {
    if (!state) return;
    const choose = skillTargetOptions(state, def).length > 1;
    if (choose || needsCell(def)) {
      setPendingWhirl(whirl ?? null);
      setAim({ skill: def, choose });
      setSelected(null);
      setAimIndex(defaultSkillTarget(state, def) ?? 0);
      return;
    }
    apply({ type: "skill", skill: def.id, ...(whirl ? { whirl } : {}) });
  };

  const castSkill = (def: SkillDef) => {
    if (!myTurn || !state || !actor) return;
    if (state.turn.skillUsed) return flash(ERROR_TEXT.skillUsed);
    const cost = comboSkillCost(actor, def);
    if (actor.energy < cost) return flash(`${ERROR_TEXT.notEnoughEnergy} (${actor.energy}/${cost})`);
    setAim(null);
    setSelected(null);
    const whirl = whirlStep(def);
    if (whirl) return setWhirlAim({ skill: def, max: whirl.turns, center: null });
    aimOrCast(def);
  };

  const fireAim = (picked?: number, cell?: Pos) => {
    if (!aim) return;
    const target = picked ?? aim.target;
    if (needsCell(aim.skill) && !cell) {
      if (picked !== undefined) setAim({ ...aim, target: picked });
      return flash("Chọn một ô trên bàn cờ làm tâm");
    }
    const sent = apply({
      type: "skill",
      skill: aim.skill.id,
      ...(target !== undefined ? { target } : {}),
      ...(cell ? { cell } : {}),
      ...(pendingWhirl ? { whirl: pendingWhirl } : {}),
    });
    if (sent) {
      setAim(null);
      setPendingWhirl(null);
    }
  };

  const spinWhirl = (turns: number) => {
    if (!whirlAim?.center || Math.abs(turns) > whirlAim.max) return;
    const whirl = { center: whirlAim.center, turns };
    setWhirlAim(null);
    if (whirlAim.skill) aimOrCast(whirlAim.skill, whirl);
    else apply({ type: "whirl", whirl });
  };

  const trySwap = (from: Pos, to: Pos) => {
    setSelected(null);
    apply({ type: "swap", from, to });
  };

  const onCell = (pos: Pos) => {
    if (!myTurn || !state) return;
    if (whirlAim) {
      if (!isWhirlCenter(state.board, pos)) return flash(whirlHint({ ...whirlAim, center: null }));
      const again = whirlAim.center?.row === pos.row && whirlAim.center.col === pos.col;
      if (touch.current && !again) return setWhirlAim({ ...whirlAim, center: pos });
      const whirl = { center: pos, turns: 1 };
      setWhirlAim(null);
      setHoverCenter(null);
      if (whirlAim.skill) aimOrCast(whirlAim.skill, whirl);
      else apply({ type: "whirl", whirl });
      return;
    }
    if (aim) {
      if (aim.choose && aim.target === undefined) return flash(aim.skill.target === "ally" ? "Chọn đồng đội trước" : "Chọn đối thủ trước");
      if (needsCell(aim.skill)) fireAim(undefined, pos);
      return;
    }
    if (!selected) return setSelected(pos);
    if (selected.row === pos.row && selected.col === pos.col) return setSelected(null);
    if (isAdjacent(selected, pos)) return trySwap(selected, pos);
    setSelected(pos);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !state) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX || aim || whirlAim) return onCell(d.pos);
    if (!myTurn) return;
    const to = Math.abs(dx) > Math.abs(dy) ? { row: d.pos.row, col: d.pos.col + Math.sign(dx) } : { row: d.pos.row + Math.sign(dy), col: d.pos.col };
    if (tileAt(state.board, to)) trySwap(d.pos, to);
  };

  const switchActor = (step: 1 | -1) => {
    if (!state || selectable.length <= 1) return;
    const i = selectable.indexOf(state.turn.actor);
    void send({ type: "selectActor", fighter: selectable[(i + step + selectable.length) % selectable.length]! });
  };

  useBattleKeyboard({
    aim, aimIndex, castSkill, cursor, fireAim, myTurn, onCell, selected, setAim, setAimIndex, setCursor, setPendingWhirl,
    setSelected, setShowCursor, setWhirlAim, skills, spinWhirl, state, switchActor, trySwap, whirlAim,
  });

  if (!view || !state || !actor) {
    return (
      <div className="ui-mode-screen">
        {failed ? (
          <OrnateFrame className={`mx-auto w-full ${MODE_CONTENT_WIDTH}`}>
            <Alert role="alert">{failed}</Alert>
            <Button variant="secondary" onClick={onExit} className="mt-3">
              Về sảnh
            </Button>
          </OrnateFrame>
        ) : (
          <ModeSkeleton chrome={false} />
        )}
      </div>
    );
  }

  const frame = anim ? anim.frames[anim.i] : undefined;
  const board = frame?.board ?? shown?.board ?? state.board;
  const sides = shown?.sides ?? state.sides;
  const turnSide = shown?.side ?? state.turn.side;
  const aimingFoe = !!aim?.choose && aim.skill.target === "enemy";
  const aimingAlly = !!aim?.choose && aim.skill.target === "ally";
  const hoverRing = whirlAim && !whirlAim.center && hoverCenter && isWhirlCenter(state.board, hoverCenter) ? hoverCenter : null;
  const whirlCenter = whirlAim?.center ?? hoverRing ?? (aim && pendingWhirl ? pendingWhirl.center : null);
  const spins = whirlAim && whirlCenter ? [...new Set([1, whirlAim.max])].map((turns) => ({ turns, ...previewWhirl(state.board, { center: whirlCenter, turns }) })) : [];
  const deadline = view.clock.deadline;
  const seconds = deadline === null ? null : Math.min(TURN_MS / 1000, Math.max(0, Math.ceil((deadline - (clock + offset)) / 1000)));

  const names = (mine: boolean) => {
    const seats = view.seats.filter((x) => (x.side === view.you.side) === mine);
    const label = seats.map((x) => (x.mine ? "Bạn" : x.ai ? (x.name ? `${x.name} (Máy)` : "Máy") : (x.name ?? (mine ? "Đồng đội" : "Đối thủ")))).join(", ");
    return label || (mine ? "Phe bạn" : "Đối thủ");
  };

  const skillBar = (stacked: boolean) => (
    <SkillBar actor={actor} aim={aim} castSkill={castSkill} myTurn={myTurn} setAim={setAim} setPendingWhirl={setPendingWhirl} setSelected={setSelected}
      setWhirlAim={setWhirlAim} skills={skills} stacked={stacked} state={state} whirlAim={whirlAim} />
  );
  const column = (s: 0 | 1, inline = false) => (
    <TeamColumn title={names(s === 0)} aim={aim} aimMark={aim?.target ?? aimIndex} aimingAlly={aimingAlly} aimingFoe={aimingFoe} apply={(a) => (a.type === "selectActor" ? (void send(a), true) : apply(a))}
      arenaFoe={null} fireAim={fireAim} floats={floats} inline={inline} own={sides[s]} s={s} selectable={selectable} skillBar={skillBar} started state={state}
      turnSide={replaying ? turnSide : null} />
  );
  const turnClock = !over && (
    <TurnClock seconds={replaying ? null : seconds} mine={view.clock.mine && !view.you.left && !replaying} extra={state.turn.extra && !replaying} waiting={busy} ally={view.format === "team" && turnSide === 0} />
  );
  const notice = view.you.left
    ? "Tướng của bạn đã do máy điều khiển vì mất kết nối quá lâu."
    : view.you.streak > 0 && !over
      ? `Bạn đã bỏ ${view.you.streak} lượt liên tiếp. Bỏ thêm sẽ bị coi là phá trận và không được tính điểm.`
      : null;

  return (
    <div className={`ui-mode-screen text-on-wood ${stage ? "battle-live battle-staged" : "battle-live ui-mode-fit"}`}>
      <FixedStage fit={stage}>
        <OrnateFrame level="raised" flush className={`battle-shell ui-frame--phone-flat mx-auto flex w-full flex-col gap-2 p-0 sm:gap-3 sm:p-6 landscape-short:gap-1.5 landscape-short:p-0 ${MODE_CONTENT_WIDTH}`}>
          <h1 className="sr-only">Cờ Lau – Thư Hùng</h1>
          <PlayCard label="Trận đấu" active>
            {stageVisible && (
              <div className="play-card-sticky z-20 md:sticky md:top-16 md:-mx-1 md:rounded-xl md:bg-[color-mix(in_srgb,var(--wood-lo)_94%,transparent)] md:px-1 md:pb-1 md:backdrop-blur xl:top-[68px]">
                <BattleStage sides={[sides[0].fighters, sides[1].fighters]} actor={!over && !replaying ? { side: state.turn.side, fighter: state.turn.actor } : null} bus={bus} />
              </div>
            )}
            <div className="battle-fill flex flex-col gap-3 battle-cols:flex-row battle-cols:items-start landscape-short:flex-row landscape-short:items-start landscape-short:gap-2">
              {column(0)}
              <div className="battle-center order-2 mx-auto flex w-full min-w-0 flex-1 flex-col gap-2 battle-cols:order-none landscape-short:order-none xl:max-w-[46rem] 3xl:max-w-[56rem]">
                {turnClock}
                {notice && <p role="status" className="text-center text-caption text-warning">{notice}</p>}
                <div className="battle-board-box">
                  <div
                    className="battle-board relative mx-auto mt-3 w-full rounded-lg border border-[var(--primary)] bg-[var(--decorative-frame)] p-1 shadow-lg max-sm:-mx-1 max-sm:w-[calc(100%+0.5rem)] sm:border-2 sm:p-1.5 lg:max-w-[max(34rem,calc((100dvh-21rem)*var(--board-ratio)))]"
                    style={{ "--board-ratio": board.cols / board.rows } as React.CSSProperties}
                  >
                    <BoardCrest className="pointer-events-none absolute -top-4 left-1/2 z-10 h-8 w-40 -translate-x-1/2 md:-top-5 md:h-10 md:w-52" />
                    {CORNERS.map((c) => (
                      <CloudCorner key={c} className={`pointer-events-none absolute z-10 size-5 ${c}`} />
                    ))}
                    <div
                      role="grid"
                      aria-label="Bàn cờ"
                      className="relative grid touch-none select-none gap-px overflow-hidden rounded-lg bg-wood-inset p-0.5 sm:gap-0.5"
                      style={{ gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))` }}
                      onPointerUp={onPointerUp}
                      onPointerLeave={() => {
                        drag.current = null;
                        setHoverCenter(null);
                      }}
                    >
                      <BoardCells aim={aim} anim={anim} board={board} cursor={cursor} frame={frame} selected={selected} showCursor={showCursor}
                        spinView={spins[0]} whirlAim={whirlAim} whirlCenter={whirlCenter}
                        onPointerDown={(pos, e) => {
                          setShowCursor(false);
                          touch.current = e.pointerType === "touch";
                          drag.current = { pos, x: e.clientX, y: e.clientY };
                        }}
                        onHoverCell={(pos, kind) => whirlAim && kind !== "touch" && setHoverCenter(pos)} />
                      <div aria-hidden className="board-knots pointer-events-none absolute inset-px" style={{ backgroundSize: `calc(100% / ${board.cols}) calc(100% / ${board.rows})` }} />
                      {frame?.chain && (
                        <div key={`${anim!.id}-${anim!.i}`} className="chain-pop pointer-events-none absolute left-1/2 top-2 rounded-lg bg-primary px-3 py-1 text-sm font-bold text-primary-foreground shadow">
                          Chuỗi ×{frame.chain}
                        </div>
                      )}
                      {banner !== null && (
                        <div
                          role="status"
                          className={`turn-banner pointer-events-none absolute inset-x-3 top-1/2 z-20 rounded-lg border px-3 py-2 text-center font-serif text-base font-black uppercase tracking-[0.16em] shadow-lg sm:inset-x-10 sm:text-lg ${
                            banner === 1 ? "border-stat-hp/70 bg-danger-surface/90 text-danger shadow-danger-surface/60" : "border-frame-gold-hi/70 bg-success-surface/90 text-title-on-wood shadow-success-surface/60"
                          }`}
                          style={{ "--turn-banner-ms": `${banner === 1 ? COMBAT_PACING.enemyTurnBannerMs : COMBAT_PACING.playerTurnBannerMs}ms` } as React.CSSProperties}
                        >
                          {banner === 1 ? "Lượt đối thủ" : view.format === "team" ? "Lượt phe bạn" : "Đến lượt bạn"}
                        </div>
                      )}
                      {toast && (
                        <div role="status" className="pointer-events-none absolute inset-x-0 top-1/2 z-30 mx-auto w-fit max-w-[90%] -translate-y-1/2 rounded-lg bg-black/70 px-3 py-1.5 text-center text-sm text-white">
                          {toast}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {column(0, true)}
                {skillBar(false)}
                <div className="battle-aim-slot flex flex-wrap items-center gap-1.5 text-caption empty:hidden">
                  {whirlAim?.center &&
                    spins.map(({ turns, matched }) => (
                      <button key={turns} type="button" onClick={() => spinWhirl(turns)} className="rounded-lg bg-info px-2 py-1 font-bold text-white"
                        aria-label={`Xoay ${turns} nấc theo chiều kim đồng hồ, ${matched.size > 0 ? `ghép được ${matched.size} ô` : "không ghép được ô nào"}`}>
                        ↻{turns > 1 ? ` ×${turns}` : ""}
                        <span className="ml-1 font-normal opacity-90">{matched.size > 0 ? `ghép ${matched.size}` : "không ghép"}</span>
                      </button>
                    ))}
                </div>
                {over && reviewing && (
                  <Button className="self-center" onClick={onExit}>
                    Về sảnh
                  </Button>
                )}
              </div>
              {column(1)}
            </div>
          </PlayCard>
        </OrnateFrame>
      </FixedStage>
      <PvpResult view={view} open={over && !reviewing} onExit={onExit} onReview={() => setReviewing(true)} />
    </div>
  );
}

/** Hộp kết quả cuối trận: thắng thua, điểm hạng, vàng và cảnh cáo phá trận nếu có. */
function PvpResult({ view, open, onExit, onReview }: { view: PvpMatchView; open: boolean; onExit: () => void; onReview: () => void }) {
  const { result } = view;
  const won = view.winner === view.you.side;
  const foe = view.bots.find((b) => b.side !== view.you.side);
  const gold = (none: string) => (result && result.gold > 0 ? ` Thưởng ${result.gold} vàng.` : ` ${none}`);
  const summary = view.friendly
    ? "Trận giao hữu nên không đổi điểm hạng và không có vàng."
    : view.winner === null
      ? "Cả hai bên mất kết nối quá lâu nên trận bị hủy, không ai đổi điểm."
      : !result
        ? "Đang tính điểm…"
        : view.vsBot && !result.breaker && !result.left
          ? `Đấu máy nên không đổi điểm hạng.${gold("Trận này không có vàng vì đã đủ trần vàng hôm nay.")}`
          : result.counted
            ? `Điểm ${result.before} thành ${result.after} (${result.delta >= 0 ? "+" : ""}${result.delta}).${gold("Trận này không có vàng vì đã đủ trần vàng hôm nay, hoặc đã đấu quá nhiều trận với cùng một đối thủ.")}`
            : result.left
              ? "Tướng của bạn đã do máy điều khiển nên trận này không đổi điểm."
              : "Bạn bị tính phá trận nên trận này không đổi điểm.";
  return (
    <ResultModal
      open={open}
      tone={view.winner === null ? "neutral" : won ? "win" : "lose"}
      title={view.winner === null ? "Trận bị hủy" : won ? "Chúa công thắng!" : "Chúa công thua"}
      onDismiss={onReview}
      actions={
        <Button autoFocus onClick={onExit}>
          Về sảnh
        </Button>
      }
    >
      {view.vsBot && foe && view.winner !== null && (
        <p>
          {foe.name}: <q>{won ? foe.lines.lose : foe.lines.win}</q>
        </p>
      )}
      <p>{summary}</p>
      {result?.warned && <Alert role="alert">Bạn bị cảnh cáo phá trận. Lần sau trong tuần này bạn sẽ bị hạn chế ghép trận.</Alert>}
      {result?.banUntil && <Alert role="alert">Bạn bị hạn chế ghép trận vì phá trận, được ghép lại sau {clockTime(result.banUntil)}.</Alert>}
    </ResultModal>
  );
}
