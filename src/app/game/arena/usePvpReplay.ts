"use client";
// Diễn lại nước đi của trận Thư Hùng: server gửi trạng thái mới kèm sự kiện của những lần ra tay chưa xem, ở đây chạy hoạt
// ảnh đổi ô, xóa ô, đòn đánh, số máu rồi mới hiện trạng thái cuối. Nước đi tới dồn dập thì xếp hàng, diễn lần lượt.

import { useCallback, useEffect, useRef, useState } from "react";
import type { BattleEvent, BattleState } from "@/core";
import { useAudio } from "../audio/AudioProvider";
import { eventFrames, type Frame } from "../battle/animation";
import { prefersReducedMotion, type Float } from "../battle/FighterCard";
import { floatsDuration, floatsFor } from "../battle/floats";
import { sidesAfterEvents } from "../battle/heldSides";
import { COMBAT_PACING } from "../battle/pacing";
import { frameCue, soundsForEvents, type CuePlay } from "../battle/sounds";
import { createCueBus, stageCues } from "../stage/director";

interface Shown {
  readonly board: BattleState["board"];
  readonly sides: BattleState["sides"];
  /** Phe đang được diễn. */
  readonly side: 0 | 1;
}

export interface PvpReplay {
  /** Trạng thái đã diễn xong; null khi chưa có trận. */
  readonly state: BattleState | null;
  /** Bàn cờ, chỉ số và phe đang diễn; null khi không diễn. */
  readonly shown: Shown | null;
  readonly anim: { readonly frames: readonly Frame[]; readonly i: number; readonly id: number } | null;
  readonly floats: Float[];
  /** Băng báo đổi lượt giữa bàn. */
  readonly banner: 0 | 1 | null;
  readonly bus: ReturnType<typeof createCueBus>;
  readonly push: (next: BattleState, events: readonly BattleEvent[]) => void;
}

/** Tách chuỗi sự kiện thành từng đoạn theo phe đang đi. */
function bySide(first: 0 | 1, events: readonly BattleEvent[]): { side: 0 | 1; events: BattleEvent[] }[] {
  const out: { side: 0 | 1; events: BattleEvent[] }[] = [{ side: first, events: [] }];
  for (const e of events) {
    if (e.type === "turnStart" && e.side !== out.at(-1)!.side) out.push({ side: e.side, events: [] });
    out.at(-1)!.events.push(e);
  }
  return out;
}

export function usePvpReplay(): PvpReplay {
  const { play: playSound } = useAudio();
  const [bus] = useState(createCueBus);
  const [state, setState] = useState<BattleState | null>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const [anim, setAnim] = useState<PvpReplay["anim"]>(null);
  const [floats, setFloats] = useState<Float[]>([]);
  const [banner, setBanner] = useState<0 | 1 | null>(null);
  const last = useRef<BattleState | null>(null);
  const queue = useRef<{ next: BattleState; events: readonly BattleEvent[] }[]>([]);
  const running = useRef(false);
  const alive = useRef(true);
  const ids = useRef(1);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

  const cues = useCallback(
    (list: readonly CuePlay[]) => {
      for (const c of list) window.setTimeout(() => playSound(c.id, { rate: c.rate }), c.delay ?? 0);
    },
    [playSound],
  );

  const perform = useCallback(
    async (before: BattleState, next: BattleState, events: readonly BattleEvent[]) => {
      const calm = prefersReducedMotion();
      let board = before.board;
      let sides = before.sides;
      const batches = bySide(before.turn.side, events);
      if (next.winner === null && batches.at(-1)!.side !== next.turn.side) batches.push({ side: next.turn.side, events: [] });
      for (const [index, batch] of batches.entries()) {
        if (index > 0) {
          await wait(COMBAT_PACING.turnPauseMs);
          if (!alive.current) return;
          setShown({ board, sides, side: batch.side });
          setBanner(batch.side);
          await wait(batch.side === 1 ? COMBAT_PACING.enemyTurnBannerMs : COMBAT_PACING.playerTurnBannerMs);
          if (!alive.current) return;
          setBanner(null);
        }
        setShown({ board, sides, side: batch.side });
        const stage = stageCues(before, batch.events);
        const sounds = soundsForEvents(before, batch.events, 0);
        bus.emit(stage.start);
        cues(sounds.start);
        const frames = eventFrames(board, batch.events);
        const id = ids.current++;
        for (const [i, frame] of frames.entries()) {
          const ms = calm ? Math.min(frame.ms, 220) : frame.ms;
          setAnim({ frames: calm ? frames.map((f) => ({ ...f, anims: {} })) : frames, i, id });
          const cue = frameCue(frame.sound);
          if (cue) playSound(cue.id, { rate: cue.rate });
          await wait(ms);
          if (!alive.current) return;
        }
        board = frames.at(-1)?.board ?? board;
        sides = sidesAfterEvents(sides, batch.events, next);
        setAnim(null);
        setShown({ board, sides, side: batch.side });
        bus.emit(stage.end);
        cues(sounds.end);
        const numbers = floatsFor(batch.events, () => ids.current++);
        if (numbers.length > 0) {
          const gone = new Set(numbers.map((f) => f.id));
          setFloats((f) => [...f, ...numbers]);
          const ms = floatsDuration(numbers);
          window.setTimeout(() => setFloats((f) => f.filter((x) => !gone.has(x.id))), ms);
          if (!calm && index < batches.length - 1) await wait(ms);
          if (!alive.current) return;
        }
      }
    },
    [bus, cues, playSound],
  );

  const push = useCallback(
    (next: BattleState, events: readonly BattleEvent[]) => {
      queue.current.push({ next, events });
      if (running.current) return;
      running.current = true;
      void (async () => {
        for (let job = queue.current.shift(); job; job = queue.current.shift()) {
          const before = last.current;
          if (before && job.events.length > 0) await perform(before, job.next, job.events);
          if (!alive.current) break;
          last.current = job.next;
          setState(job.next);
          setShown(null);
          setBanner(null);
        }
        running.current = false;
      })();
    },
    [perform],
  );

  return { state, shown, anim, floats, banner, bus, push };
}
