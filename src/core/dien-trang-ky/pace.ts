// Nhịp diễn lại nhật ký ván: màn chơi diễn theo các mốc này (src/app/game/dien-trang-ky/usePlayback.ts), máy chủ cộng thời gian
// diễn vào giờ của người kế tiếp để đồng hồ không chạy khi họ còn đang xem lượt trước (Shan 23/12/2026).

import { BOARD_SIZE } from "./board";
import type { DtkEvent } from "./game";

export const ROLL_FRAMES = 7;
export const ROLL_FRAME_MS = 70;
export const AFTER_ROLL_MS = 260;
export const HOP_MS = 150;
/** Quân đứng yên ở ô đích một nhịp rồi mới hiện việc xảy ra ở ô đó. */
export const LAND_MS = 320;
/** Đi xa (đò, quẻ về Hoa Lư) thì nhảy nhanh hơn để cả quãng không quá chừng này. */
export const MOVE_MAX_MS = 1500;
export const PAUSE_MS = 520;
/** Thẻ quẻ lật ra giữa bàn: đủ lâu để xem tranh và đọc lời quẻ. */
export const OMEN_MS = 2200;
/** Lùi xa (bị giải vào ngục) thì đặt thẳng, không đi lùi cả vòng. */
export const BACK_JUMP = 6;
/** Bảng thứ tự đi hiện đầu ván. */
export const OPENING_MS = 3200;

/** Việc đáng dừng một nhịp cho người xem đọc. */
export const PAUSE_ON: ReadonlySet<DtkEvent["k"]> = new Set<DtkEvent["k"]>(["buy", "build", "rent", "buyout", "pay", "gain", "sell", "out", "jailed", "freed", "disaster", "festival", "freeBuild", "salary", "blessUsed", "monopoly"]);

export const moveDistance = (e: Extract<DtkEvent, { k: "move" }>): number => (e.back ? e.from - e.to + BOARD_SIZE : e.to - e.from + BOARD_SIZE) % BOARD_SIZE;
export const hopMs = (dist: number): number => Math.min(HOP_MS, Math.floor(MOVE_MAX_MS / Math.max(1, dist)));

/** Diễn một sự kiện mất bao lâu. */
export function eventMs(e: DtkEvent): number {
  if (e.k === "roll") return ROLL_FRAMES * ROLL_FRAME_MS + AFTER_ROLL_MS;
  if (e.k === "move") {
    const dist = moveDistance(e);
    return (dist === 0 || (e.back && dist > BACK_JUMP) ? 300 : dist * hopMs(dist)) + LAND_MS;
  }
  if (e.k === "omen") return OMEN_MS;
  return PAUSE_ON.has(e.k) ? PAUSE_MS : 0;
}

/** Diễn các sự kiện sau sự kiện số `after` mất bao lâu. */
export const showMs = (log: readonly DtkEvent[], after: number): number => log.reduce((n, e) => (e.n > after ? n + eventMs(e) : n), 0);
