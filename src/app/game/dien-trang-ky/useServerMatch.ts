"use client";

// Ván Điền Trang Ký trên máy chủ (src/server/dienTrangKy.ts), phía trình duyệt: các lệnh của chế độ và giờ của quyết định đang chờ.
// Lệnh trong ván được vẽ ngay bằng cùng bộ luật với máy chủ (Shan 23/12/2026: tiền và đất phải đổi tức thời), máy chủ trả về thì
// diễn tiếp phần của các nhà sau. Phần gửi lệnh, nhớ ván dở và hỏi lại nằm ở rooms/useRemoteMatch.ts.

import { useEffect, useState } from "react";
import type { Element } from "@/core";
import { act, type DtkAction, type DtkColor } from "@/core/dien-trang-ky";
import type { DtkView } from "@/server/dienTrangKy";
import { savedMatchKind } from "../rooms/savedMatch";
import { useRemoteMatch } from "../rooms/useRemoteMatch";

export type { DtkView };
export type ServerKind = "ai" | "room";

export const DTK_API = "/api/tycoon";
const SAVE_KEY = "reed-banner:dien-trang-ky:server:v1";

export const SERVER_ERROR: Readonly<Record<string, string>> = {
  loginRequired: "Cần trình danh để đấu sứ quân có thưởng hoặc đấu người.",
  featureDisabled: "Ván trên máy chủ đang tạm đóng.",
  closed: "Phòng đã đóng, hoặc bạn đã được mời ra.",
  notFound: "Không thấy phòng này, hoặc phòng đã hết hạn.",
  notMember: "Bạn không ở trong ván này.",
  notHost: "Chỉ chủ phòng làm được việc này.",
  full: "Phòng đã đủ bốn ghế.",
  started: "Phòng đã khai cuộc.",
  conflict: "Có lệnh khác chạy cùng lúc. Xin thử lại.",
  ended: "Ván đã kết thúc.",
  notYourTurn: "Chưa tới lượt bạn.",
  illegal: "Lệnh không hợp lệ. Bàn đã cập nhật lại.",
  waiting: "Phòng cần ít nhất hai ghế mới khai cuộc được.",
  colorTaken: "Màu này đã có người chọn. Xin chọn màu khác.",
  badRequest: "Lệnh không hợp lệ. Xin tải lại trang rồi thử lại.",
  network: "Chưa liên lạc được máy chủ. Xin thử lại.",
};

/** Ván dở trên máy chủ (để màn mở đúng cách chơi khi tải lại trang). */
export const savedServerKind = (): ServerKind | null => {
  const kind = savedMatchKind(SAVE_KEY);
  return kind === "ai" || kind === "room" ? kind : null;
};

const polled = (v: DtkView) => v.kind === "room";
const gone = (v: DtkView) => v.you < 0 || (v.status === "ended" && !v.state);

export function useServerMatch(kind: ServerKind) {
  const m = useRemoteMatch<DtkView>({ url: DTK_API, storageKey: SAVE_KEY, kind, polled, gone });
  const { view, receivedAt, run, send } = m;
  const [clockNow, setClockNow] = useState(0);

  const ticking = view?.turnLeftMs !== null && view?.turnLeftMs !== undefined;
  useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [ticking]);
  const turnLeft = view?.turnLeftMs == null ? null : Math.max(0, view.turnLeftMs - Math.max(0, clockNow - receivedAt));

  return {
    view,
    error: m.error,
    busy: m.busy,
    turnLeft,
    startAi: (element: Element, color: DtkColor, rivals: readonly string[]) => run({ action: "ai", element, color, rivals }),
    host: (element: Element, access: "locked" | "public") => run({ action: "host", element, access }),
    find: (element: Element) => run({ action: "find", element }),
    enter: (id: string, element: Element) => run({ action: "enter", id, element }),
    join: (code: string, element: Element) => run({ action: "join", code, element }),
    setColor: (color: DtkColor) => send({ action: "color", color }),
    addBot: (rival: string) => send({ action: "addBot", rival }),
    removeSeat: (index: number) => send({ action: "removeSeat", index }),
    start: () => send({ action: "start" }),
    act: (move: DtkAction) => {
      const next = view?.state ? act(view.state, view.you, move) : null;
      return send({ action: "act", move }, view && next?.ok ? { ...view, state: next.state } : undefined);
    },
    resign: () => send({ action: "resign" }),
    cancel: m.cancel,
    leave: m.leave,
  };
}
