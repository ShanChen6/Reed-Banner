// Âm thanh của Hành Thương Ký, hàm thuần để test không cần AudioContext.
// Bảng cue: docs/05-ui-ux/campaign/audio-todo/02-architecture-and-assets.md mục 5.13.

import type { CueId } from "../audio/cues";

/** Tiếng khi server nhận lệnh: mua, bán, lên đường. Lệnh khác (đổi hàng, gặp nạn...) không qua hàm này. */
export function actionCue(action: string): Extract<CueId, "trade.buy" | "trade.sell" | "trade.travel"> | null {
  switch (action) {
    case "buy":
      return "trade.buy";
    case "sell":
      return "trade.sell";
    case "depart":
      return "trade.travel";
    default:
      return null;
  }
}

/** Tiếng sau khi giải quyết gặp nạn: nộp mãi lộ là `trade.toll`; đánh trận thì trận đã có tiếng riêng nên im. */
export function encounterCue(outcome: string): Extract<CueId, "trade.toll"> | null {
  return outcome === "toll" ? "trade.toll" : null;
}
