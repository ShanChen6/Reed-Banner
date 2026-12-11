// Âm thanh của trận đánh: ánh xạ thuần từ sự kiện core (`BattleEvent`) và khung hoạt ảnh sang cue, để test không cần AudioContext.
// Bảng cue: docs/05-ui-ux/campaign/audio-todo/02-architecture-and-assets.md mục 5.3.
//
// Trận đấu chỉ có bốn loại tiếng (Shan chốt 04/12/2026): nhạc nền, thắng/thua, xóa ô, ra kỹ năng. `start` phát khi bàn cờ bắt đầu chạy
// (ra kỹ năng), `end` phát khi lô kết thúc (thắng/thua). Tiếng xóa ô theo từng khung hoạt ảnh (`frameCue`).

import type { BattleEvent, BattleState } from "@/core";
import { BATTLE_CUES, type CueId } from "../audio/cues";
import type { FrameSound } from "./animation";

export interface CuePlay {
  readonly id: CueId;
  /** Chờ bao lâu (ms) sau khi lô bắt đầu. */
  readonly delay?: number;
  readonly rate?: number;
}

export interface BattleSounds {
  readonly start: readonly CuePlay[];
  readonly end: readonly CuePlay[];
}

/**
 * Tiếng cho một khung hoạt ảnh bàn cờ: chỉ lúc xóa ô, mọi cỡ và mọi tầng combo chung một tiếng `battle.match` (Shan chốt 04/12/2026:
 * tách theo số ô và tầng nghe hỗn loạn). Đổi ô và đổi sai im.
 */
export function frameCue(sound: FrameSound | undefined): CuePlay | null {
  return sound?.kind === "clear" ? { id: "battle.match" } : null;
}

/**
 * Cue cho một lô sự kiện. Trận đấu chỉ có bốn loại tiếng (Shan chốt 04/12/2026): nhạc nền, thắng/thua, xóa ô (`frameCue`) và ra kỹ năng.
 * Ra kỹ năng (cả tuyệt chiêu) là `battle.skill.<hệ>` của người thi triển, phát khi bàn bắt đầu chạy; kết trận là `battle.win`/`battle.lose`.
 * Đòn đánh, sát thương, hồi, hiệu ứng, gục, đổi lượt đều im. `playerSide` để chọn thắng hay thua.
 */
export function soundsForEvents(before: BattleState, events: readonly BattleEvent[], playerSide: 0 | 1 = 0): BattleSounds {
  const start: CuePlay[] = [];
  const end: CuePlay[] = [];
  for (const e of events) {
    if (e.type === "skill") {
      const f = before.sides[e.side]?.fighters[e.fighter];
      if (f && !start.some((c) => c.id === `battle.skill.${f.element}`)) start.push({ id: `battle.skill.${f.element}` });
    } else if (e.type === "end" && !end.length) end.push({ id: e.winner === playerSide ? "battle.win" : "battle.lose", delay: 900 });
  }
  return { start, end };
}

/** Cue cần tải sẵn khi vào trận. */
export const BATTLE_PRELOAD: readonly CueId[] = [...BATTLE_CUES.filter((id) => id.startsWith("battle.skill.")), "battle.match", "battle.win", "battle.lose"];
