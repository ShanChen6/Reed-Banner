// Lối đánh của sứ quân ở Vây Thành Kỳ (Shan 23/12/2026: kết hợp mạng của Shanverse với tính cách nhân vật).
// Mạng KataGo kiểu người quyết định những nước hợp trình độ; tính cách chỉ nghiêng cách chọn giữa chính những nước đó, nên
// trình (kyu, dan) của độ khó vẫn giữ. Tính cách còn quyết định nhịp nghĩ: nước ép buộc đáp nhanh, thế khó thì nghĩ lâu.

import { geometry, opponent, play, type Position } from "@/core/co-vay";
import { botCharacter, type PersonalityId } from "@/core/ai/personality";

export interface RivalStyle {
  readonly personality: PersonalityId;
  /** Nhân độ tùy hứng của độ khó: liều lĩnh thì cao, lão luyện thì thấp. */
  readonly temperature: number;
  /** Nhân thời gian nghĩ. */
  readonly pace: number;
}

const STYLES: Readonly<Record<PersonalityId, Omit<RivalStyle, "personality">>> = {
  manhCong: { temperature: 1, pace: 0.75 },
  thuThanh: { temperature: 0.95, pace: 1.15 },
  muuPha: { temperature: 1, pace: 1.1 },
  tichLuc: { temperature: 0.95, pace: 1.2 },
  lieuLinh: { temperature: 1.2, pace: 0.7 },
  laoLuyen: { temperature: 0.85, pace: 1.3 },
  hoChu: { temperature: 0.95, pace: 1 },
  tuyCo: { temperature: 1, pace: 1 },
};

export function rivalStyle(rivalId: string | undefined): RivalStyle {
  const personality = (rivalId && botCharacter(rivalId)?.personality) || "tuyCo";
  return { personality, ...STYLES[personality] };
}

/** Số ô đi ngang dọc từ `point` tới quân gần nhất (tối đa 5; bàn trống thì 5). */
function distanceToStone(pos: Position, point: number): number {
  const { size, board } = pos;
  const x = point % size;
  const y = Math.floor(point / size);
  let best = 5;
  for (let p = 0; p < board.length; p++) if (board[p] !== 0) best = Math.min(best, Math.abs((p % size) - x) + Math.abs(Math.floor(p / size) - y));
  return best;
}

/**
 * Hệ số ưa thích (khoảng 0,6 tới 2) của tính cách với nước `point`. `ownership` là đất mạng đoán cho bên đang đi (+1 là đất
 * mình), `score` là điểm dẫn của bên đang đi.
 */
export function styleBias(personality: PersonalityId, pos: Position, point: number, ownership: Float32Array, score: number): number {
  const me = pos.toPlay;
  const foe = opponent(me);
  let mine = 0;
  let theirs = 0;
  for (const q of geometry(pos.size).nb.subarray(point * 4, point * 4 + 4)) {
    if (q < 0) continue;
    if (pos.board[q] === me) mine++;
    else if (pos.board[q] === foe) theirs++;
  }
  const captured = theirs > 0 ? play(pos, point).captured : 0;
  switch (personality) {
    case "manhCong":
      return captured ? 2 : theirs ? 1.6 : 1;
    case "lieuLinh":
      return captured ? 1.8 : ownership[point]! < -0.3 ? 1.6 : theirs ? 1.3 : 0.9;
    case "thuThanh":
      return ownership[point]! > 0.2 ? 1.5 : mine ? 1.4 : ownership[point]! < -0.3 ? 0.6 : 1;
    case "hoChu":
      return mine ? 1.6 : 1;
    case "muuPha":
      return ownership[point]! < -0.2 ? 1.8 : 1;
    case "tichLuc":
      return distanceToStone(pos, point) >= 3 ? 1.7 : captured ? 1.1 : 0.9;
    case "tuyCo":
      return score > 5 ? styleBias("thuThanh", pos, point, ownership, 0) : score < -5 ? styleBias("lieuLinh", pos, point, ownership, 0) : 1;
    case "laoLuyen":
      return 1;
  }
}

/**
 * Nghĩ bao lâu (ms) trước khi đặt quân. `certainty` là xác suất của nước mạng thấy rõ nhất: gần 1 là nước ép buộc nên đáp
 * nhanh; thấp là thế mở, nghĩ tới chừng 3 giây. Vài nước đầu đi theo thói quen nên nhanh. `roll` trong [0, 1) cho nhịp khỏi đều.
 */
export function thinkMs(style: RivalStyle, moveNumber: number, certainty: number, roll: number): number {
  const open = 1 - Math.min(1, Math.max(0, certainty));
  const base = moveNumber < 6 ? 700 : 700 + 1700 * open;
  return Math.round(Math.min(3200, base * style.pace * (0.85 + 0.3 * roll)));
}
