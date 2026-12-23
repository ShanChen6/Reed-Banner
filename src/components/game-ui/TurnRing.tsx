import type { CSSProperties } from "react";

/** Còn bao nhiêu giây thì vòng giờ đổi đỏ và hiện số. */
export const TURN_URGENT_SECONDS = 10;

/**
 * Vòng thời gian chạy quanh thẻ (Shan 23/12/2026): đặt trong thẻ `relative`, viền vàng rút dần theo giờ còn lại, đỏ khi gần
 * hết. `left`, `total` cùng đơn vị giây.
 */
export function TurnRing({ left, total }: { left: number; total: number }) {
  const part = Math.min(1, Math.max(0, left / total));
  return <span aria-hidden data-slot="turn-ring" data-urgent={left <= TURN_URGENT_SECONDS || undefined} className="ui-turn-ring" style={{ "--turn-left": part } as CSSProperties} />;
}

/** Vòng rút đều trong `ms` mili giây rồi hết, cho lượt đang diễn lại của nhà khác hay của máy; đổi `key` để chạy lại từ đầu. */
export function TurnRun({ ms }: { ms: number }) {
  return <span aria-hidden data-slot="turn-run" className="ui-turn-ring ui-turn-ring--run" style={{ animationDuration: `${ms}ms` }} />;
}
