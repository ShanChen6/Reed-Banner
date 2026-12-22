import type { BattleEvent, BattleState } from "@/core";
import type { PvpMatchView } from "@/server/pvp";
import { ERROR_TEXT } from "../battle/labels";

export type Json = Record<string, unknown>;

/** Gọi API Thư Hùng; mất mạng thì trả `status` 0 thay vì ném lỗi. */
export async function call(url: string, body?: unknown): Promise<{ status: number; data: Json }> {
  try {
    const res = await fetch(url, {
      ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
      headers: { "content-type": "application/json" },
      cache: "no-store",
    });
    return { status: res.status, data: (await res.json().catch(() => ({}))) as Json };
  } catch {
    return { status: 0, data: { error: "network" } };
  }
}

export const ERROR_NAME: Record<string, string> = {
  network: "Tin báo đứt quãng, chưa liên lạc được máy chủ. Xin kiểm tra mạng; ván vẫn chạy trong lúc tải lại.",
  inMatch: "Đang có một trận dở. Xin vào lại trận đó.",
  badFormat: "Thể thức này chưa mở.",
  banned: "Bạn đang bị hạn chế ghép trận vì phá trận.",
  needHeroes: "Đấu 3vs3 xếp hạng cần từ 7 tướng trở lên (kể cả Đinh Bộ Lĩnh), vì sáu lượt cấm vẫn phải chừa tướng cho bạn chọn.",
  conflict: "Máy chủ đang bận. Xin thử lại sau giây lát.",
  notYourTurn: "Chưa đến lượt bạn.",
  notCaptain: "Chỉ đội trưởng mới đổi được người hành động.",
  left: "Bạn đã mất kết nối quá lâu, tướng của bạn do máy điều khiển.",
  battleOver: "Trận đã kết thúc.",
  rejected: "Nước đi không hợp lệ.",
  badAction: "Nước đi không hợp lệ.",
  notFound: "Không tìm thấy trận này.",
};

export const clockTime = (ms: number) => new Date(ms).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

export const errorText = (data: Json): string => {
  if (data.error === "banned" && typeof data.until === "number") return `Bạn bị hạn chế ghép trận vì phá trận, được ghép lại sau ${clockTime(data.until)}.`;
  const detail = typeof data.detail === "string" ? data.detail : "";
  if (detail in ERROR_TEXT) return ERROR_TEXT[detail as keyof typeof ERROR_TEXT];
  return ERROR_NAME[String(data.error)] ?? "Có trục trặc chưa rõ. Xin thử lại.";
};

/** Đảo mọi chỉ số phe trong trạng thái hoặc sự kiện. */
const flip = <T,>(v: T): T => JSON.parse(JSON.stringify(v), (k, x) => ((k === "side" || k === "winner") && (x === 0 || x === 1) ? 1 - x : x)) as T;

const swapPair = <T,>(pair: readonly [T, T]): [T, T] => [pair[1], pair[0]];

/**
 * Trạng thái trận theo góc nhìn của người xem: phe mình luôn là phe 0 như mọi màn trận khác, dù trên server ngồi phe nào.
 */
export function viewState(v: PvpMatchView): BattleState {
  const state = { ...v.battle, boardRng: 0, aiRng: 0 } as BattleState;
  if (v.you.side === 0) return state;
  const f = flip(state);
  return {
    ...f,
    sides: swapPair(f.sides),
    lastActors: swapPair(f.lastActors),
    ...(f.comboState ? { comboState: { ...f.comboState, sideTurns: swapPair(f.comboState.sideTurns) } } : {}),
  } as BattleState;
}

/** Sự kiện của các lần ra tay sau `after`, theo góc nhìn của người xem. */
export function viewEvents(v: PvpMatchView, after: number): BattleEvent[] {
  const events = v.moves.filter((m) => m.id > after).flatMap((m) => m.events);
  return v.you.side === 0 ? [...events] : flip(events);
}
