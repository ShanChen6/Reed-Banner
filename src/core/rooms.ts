// Phòng chờ của các chế độ đấu người (Shan 23/12/2026): phòng công khai hiện trong danh sách, phòng khóa phải có mã, còn "quick"
// là phòng do nút Tìm trận mở khi chưa có phòng nào để vào. Dùng chung cho máy chủ và giao diện.

export type RoomAccess = "locked" | "public" | "quick";

/** Tìm trận chờ chừng này mà chưa có ai thì sứ quân máy vào đấu thay (Shan chọn 23/12/2026). */
export const QUICK_BOT_AFTER_MS = 60_000;

/** Người mở phòng vắng quá mốc này thì phòng không còn hiện trong danh sách. Thẻ chạy nền chỉ hỏi máy chủ mỗi phút một lần. */
export const ROOM_LIVE_MS = 90_000;

/** Ghi tín hiệu còn chờ tối đa một lần mỗi khoảng này. */
export const ROOM_SEEN_EVERY_MS = 15_000;

/** Số phòng nhiều nhất trong một danh sách. */
export const ROOM_LIST_MAX = 30;

/** Cách mở phòng do người chơi chọn; phòng "quick" chỉ máy chủ tạo. */
export const parseRoomAccess = (v: unknown): "locked" | "public" => (v === "public" ? "public" : "locked");

/** Một phòng trong danh sách phòng công khai. */
export interface OpenRoom {
  readonly id: string;
  readonly host: string;
  readonly waitedMs: number;
  /** Số người đang ngồi trên số chỗ. */
  readonly seats: readonly [number, number];
}
