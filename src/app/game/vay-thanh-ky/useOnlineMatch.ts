"use client";

// Ván Vây Thành Kỳ do server làm trọng tài (src/server/coVay.ts): đấu sứ quân có thưởng và đấu người. Phía trình duyệt: các lệnh
// của chế độ và đồng hồ đếm lùi. Phần gửi lệnh, nhớ ván dở và hỏi lại server nằm ở rooms/useRemoteMatch.ts.

import { useEffect, useState } from "react";
import type { Element } from "@/core";
import { BLACK, WHITE, type BoardSize, type Color, type Level, type Mode } from "@/core/co-vay";
import type { GoView } from "@/server/coVay";
import { savedMatchKind } from "../rooms/savedMatch";
import { useRemoteMatch } from "../rooms/useRemoteMatch";

export type { GoView };
/** Ván do server làm trọng tài: đấu sứ quân có thưởng hoặc đấu người. */
export type ServerKind = "reward" | "online";

export const GO_API = "/api/go";
const ONLINE_KEY = "reed-banner:vay-thanh-ky:online:v1";

export const SERVER_ERROR: Readonly<Record<string, string>> = {
  loginRequired: "Cần trình danh để chơi ván có thưởng hoặc đấu người.",
  featureDisabled: "Ván trên máy chủ đang tạm đóng.",
  closed: "Phòng đã đóng.",
  notFound: "Không thấy phòng này, hoặc phòng đã hết hạn.",
  ownRoom: "Đây là phòng của bạn. Gửi mã cho người khác để họ vào.",
  started: "Phòng này đã có người vào.",
  notMember: "Bạn không ở trong ván này.",
  conflict: "Có lệnh khác chạy cùng lúc. Xin thử lại.",
  ended: "Ván đã kết thúc.",
  notYourTurn: "Chưa tới lượt bạn.",
  illegal: "Nước đi không hợp lệ. Bàn cờ đã cập nhật lại.",
  waiting: "Đang chờ người vào phòng.",
  badRequest: "Lệnh không hợp lệ. Xin tải lại trang rồi thử lại.",
  network: "Chưa liên lạc được máy chủ. Xin thử lại.",
};

/** Ván dở trên máy chủ (để màn mở đúng chế độ khi tải lại trang); null khi không có. */
export const savedOnline = (): ServerKind | null => {
  const kind = savedMatchKind(ONLINE_KEY);
  return kind === "reward" || kind === "online" ? kind : null;
};

interface RoomSetup {
  readonly size: BoardSize;
  readonly mode: Mode;
  readonly clock: number;
  readonly element: Element;
}

// Đấu sứ quân: máy đáp ngay trong request, không có đồng hồ nên không cần hỏi lại server.
const polled = (v: GoView) => !v.ai;
const gone = (v: GoView) => v.status === "ended" && !v.result;

export function useOnlineMatch(kind: ServerKind) {
  const m = useRemoteMatch<GoView>({ url: GO_API, storageKey: ONLINE_KEY, kind, polled, gone });
  const { view, receivedAt, run, refresh } = m;
  const [clockNow, setClockNow] = useState(0);

  const toMove: Color = view && view.moves.length % 2 ? WHITE : BLACK;
  const myTurn = !!view && view.status === "playing" && !view.result && toMove === view.you;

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
    startAi: (opts: { level: Level; rival: string; human: Color; size: BoardSize; mode: Mode; element: Element; rivalElement: Element }) => run({ action: "ai", ...opts }),
    host: (opts: RoomSetup & { access: "locked" | "public" }) => run({ action: "host", ...opts }),
    find: (opts: RoomSetup) => run({ action: "find", ...opts }),
    enter: (id: string, element: Element) => run({ action: "enter", id, element }),
    join: (code: string, element: Element) => run({ action: "join", code, element }),
    move: (point: number) => m.send({ action: "move", point }),
    resign: () => m.send({ action: "resign" }),
    cancel: m.cancel,
    leave: m.leave,
  };
}
