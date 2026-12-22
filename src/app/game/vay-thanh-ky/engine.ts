// Lời nhắn giữa màn chơi và luồng nghĩ của máy (sứ quân). Chạy được cả trong web worker lẫn luồng chính.
//
// Hai "bộ não", như cờ vây Shanverse (src/features/games/go/engine.ts):
// - "net": mạng KataGo kiểu người (b18c384nbt-humanv0, katago/). Mỗi độ khó là một trình độ người thật (kyu/dan),
//   máy đi như một người chơi trình đó. Chỉ dùng trên máy tính, luật đủ (Shan 15/12/2026: "AI mức độ elo").
// - "mcts": tìm kiếm cây Monte Carlo (@/core/co-vay), cho bắt quân, điện thoại, và khi mạng chưa tải được.
import { PASS, chooseMove, createRng, guessDead, isOver, replay, type BoardSize, type Level, type Mode } from "@/core/co-vay";
import type { Network } from "./katago/network";
import { analyse, chooseMove as netChoose, deadStones, type NetStyle } from "./katago/player";
import { rivalStyle, styleBias } from "./rivalStyle";

export type Brain = "net" | "mcts";

/** Trình độ người mà sứ quân bắt chước ở mỗi độ khó, và độ "tùy hứng" khi chọn nước (giống Shanverse). */
export const NET_STYLES: Record<Level, NetStyle> = {
  easy: { rank: "15k", temperature: 1 },
  medium: { rank: "5k", temperature: 0.9 },
  hard: { rank: "2d", temperature: 0.6 },
};

/** "15k" → "15 kyu", "2d" → "2 dan". */
export const rankLabel = (rank: string) => rank.replace(/(\d+)k$/, "$1 kyu").replace(/(\d+)d$/, "$1 dan");

type Common = { id: number; size: BoardSize; mode: Mode; moves: number[]; seed: number; brain: Brain };
export type EngineRequest =
  | (Common & { kind: "move"; level: Level; rival?: string })
  | (Common & { kind: "dead" })
  | { id: number; kind: "load-net"; url: string };
export type EngineResponse =
  /** `certainty`: xác suất nước mạng thấy rõ nhất, để màn chơi đặt nhịp nghĩ; MCTS không có. */
  | { id: number; kind: "move"; move: number; resign: boolean; certainty?: number }
  | { id: number; kind: "dead"; dead: number[] }
  | { id: number; kind: "net-progress"; loaded: number; total: number }
  | { id: number; kind: "net-ready" }
  | { id: number; kind: "error"; message: string };

let network: Network | null = null;

export function setNetwork(net: Network | null) {
  network = net;
}

function netMove(request: Extract<EngineRequest, { kind: "move" }>, net: Network): EngineResponse {
  const style = NET_STYLES[request.level];
  const analysis = analyse(net, request.size, request.mode, request.moves, style.rank);
  const pos = analysis.position;
  const area = pos.size * pos.size;
  // Hết hy vọng thì xin thua như người thật.
  if (analysis.winrate < 0.03 && pos.moveNumber > area * 0.4) return { id: request.id, kind: "move", move: PASS, resign: true };
  // Người chơi vừa bỏ lượt mà máy đang dẫn: bỏ lượt theo để đếm điểm.
  if (pos.passes === 1 && analysis.score > 0) return { id: request.id, kind: "move", move: PASS, resign: false };
  // Trình của độ khó do mạng giữ; tính cách sứ quân nghiêng cách chọn giữa những nước hợp trình đó.
  const rival = rivalStyle(request.rival);
  const bias = (point: number) => styleBias(rival.personality, pos, point, analysis.ownership, analysis.score);
  const move = netChoose(analysis, style.temperature * rival.temperature, createRng(request.seed), bias);
  return { id: request.id, kind: "move", move, resign: false, certainty: Math.max(...analysis.probs) };
}

export function handle(request: EngineRequest): EngineResponse {
  if (request.kind === "load-net") return { id: request.id, kind: "error", message: "load-net chỉ chạy trong worker" };
  const pos = replay(request.size, request.mode, request.moves);
  if (!pos) return { id: request.id, kind: "error", message: "illegal move record" };
  const net = request.brain === "net" && request.mode === "full" ? network : null;
  if (request.kind === "dead") {
    if (net) {
      const analysis = analyse(net, request.size, request.mode, request.moves, NET_STYLES.hard.rank);
      return { id: request.id, kind: "dead", dead: deadStones(pos, analysis.ownership, pos.toPlay) };
    }
    return { id: request.id, kind: "dead", dead: guessDead(pos, request.seed) };
  }
  if (net && !isOver(pos)) return netMove(request, net);
  const { move, resign } = chooseMove(pos, request.level, request.seed, () => performance.now());
  return { id: request.id, kind: "move", move, resign };
}
