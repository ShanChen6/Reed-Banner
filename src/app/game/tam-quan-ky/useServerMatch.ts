"use client";

// Ván Tam Quân Kỳ do server làm trọng tài (src/server/tamQuanKy.ts), phía trình duyệt: các lệnh của chế độ và đồng hồ đếm lùi
// giữa hai lần hỏi. Phần gửi lệnh, nhớ ván dở và hỏi lại server nằm ở rooms/useRemoteMatch.ts.

import { useEffect, useState } from "react";
import type { Color, Level, Move } from "@/core/tam-quan-ky";
import type { TqkView } from "@/server/tamQuanKy";
import { savedMatchKind } from "../rooms/savedMatch";
import { useRemoteMatch } from "../rooms/useRemoteMatch";

export type { TqkView };
export type ServerKind = "reward" | "online";

export const TQK_API = "/api/tam-quan-ky";
const SERVER_KEY = "reed-banner:tam-quan-ky:server:v1";

export const SERVER_ERROR: Readonly<Record<string, string>> = {
  loginRequired: "Cần trình danh để chơi ván có thưởng và đấu người.",
  featureDisabled: "Chế độ này đang tạm đóng.",
  closed: "Phòng đã đóng.",
  notFound: "Không thấy phòng này, hoặc phòng đã hết hạn.",
  ownRoom: "Đây là phòng của bạn. Gửi mã cho người khác để họ vào.",
  started: "Phòng này đã có người vào.",
  notMember: "Bạn không ở trong ván này.",
  conflict: "Có lệnh khác chạy cùng lúc. Xin thử lại.",
  ended: "Ván đã kết thúc.",
  notYourTurn: "Chưa tới lượt bạn.",
  illegal: "Nước đi không hợp lệ. Sa bàn đã cập nhật lại.",
  waiting: "Đang chờ người vào phòng.",
  badRequest: "Lệnh không hợp lệ. Xin tải lại trang rồi thử lại.",
  network: "Chưa liên lạc được máy chủ. Xin thử lại.",
};

/** Loại ván server đang dở (để màn mở đúng chế độ khi tải lại trang). */
export const savedServerKind = (): ServerKind | null => {
  const kind = savedMatchKind(SERVER_KEY);
  return kind === "reward" || kind === "online" ? kind : null;
};

// Online: hỏi cả khi tới lượt mình, vì bên kia có thể đầu hàng hay hết giờ bất cứ lúc nào.
const polled = (v: TqkView) => v.mode === "online";
const gone = (v: TqkView) => v.status === "ended" && !v.result;

export function useServerMatch(kind: ServerKind) {
  const m = useRemoteMatch<TqkView>({ url: TQK_API, storageKey: SERVER_KEY, kind, polled, gone });
  const { view, receivedAt, run, refresh } = m;
  /** Giờ máy, cập nhật mỗi 250ms khi đồng hồ chạy. */
  const [clockNow, setClockNow] = useState(0);

  const toMove: Color = view && view.moves.length % 2 ? "b" : "r";
  const myTurn = !!view && view.status === "playing" && !view.result && toMove === view.you;

  // Đồng hồ chạy giữa hai lần hỏi server; tới 0 thì hỏi lại để server xử hết giờ.
  const ticking = !!view && view.status === "playing" && !view.result && view.clockMs > 0;
  useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [ticking]);
  const timeLeft = (c: Color) => {
    if (!view) return 0;
    const base = view.timeLeft[c];
    return ticking && c === toMove ? Math.max(0, base - Math.max(0, clockNow - receivedAt)) : base;
  };
  const expired = ticking && timeLeft(toMove) <= 0;
  useEffect(() => {
    if (expired) refresh();
  }, [expired, refresh]);

  return {
    view,
    error: m.error,
    busy: m.busy,
    myTurn,
    timeLeft,
    startAi: (level: Level, rival: string, human: Color) => run({ action: "ai", level, rival, human }),
    host: (clock: number, rival: string, access: "locked" | "public") => run({ action: "host", clock, rival, access }),
    find: (clock: number, rival: string) => run({ action: "find", clock, rival }),
    enter: (id: string) => run({ action: "enter", id }),
    join: (code: string) => run({ action: "join", code }),
    move: (move: Move) => m.send({ action: "move", move }),
    resign: () => m.send({ action: "resign" }),
    cancel: m.cancel,
    leave: m.leave,
  };
}
