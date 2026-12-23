"use client";

// Tường lửa của máy chủ (Vercel Bot Protection) định kỳ kiểm tra lại trình duyệt, chỉ qua được khi MỞ TRANG. Game đổi màn
// không tải lại trang nên lệnh gọi /api bị chặn (429, header x-vercel-mitigated: challenge) và mọi màn báo mất tín hiệu
// (Shan 23/12/2026). Ở đây nhận ra trường hợp đó, báo rõ và cho tải lại; màn không có ván đang đánh thì tự tải lại.

import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import type { Scene } from "./scene";

const RELOAD_KEY = "co-lau:challenge-reload";
const RELOAD_GAP_MS = 5 * 60_000;
/** Màn chỉ xem: tải lại không mất gì. Màn có ván thì để người chơi tự bấm. */
const SAFE_SCENES: ReadonlySet<Scene> = new Set<Scene>(["MENU", "PROFILE", "SHOP", "QUESTS", "LEADERBOARD", "COMBOS"]);

let blocked = false;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

/** Trả lời này do tường lửa chặn chứ không phải do game. */
export function isChallenge(status: number, headers: Pick<Headers, "get">): boolean {
  return (status === 429 || status === 403) && headers.get("x-vercel-mitigated") !== null;
}

if (typeof window !== "undefined") {
  const original = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const res = await original(...args);
    const now = isChallenge(res.status, res.headers);
    if (now !== blocked && (now || res.ok)) {
      blocked = now;
      for (const fn of listeners) fn();
    }
    return res;
  };
}

function reloadedRecently(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_GAP_MS) return true;
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    return false;
  } catch {
    return true; // không ghi nhớ được thì không tự tải lại, tránh lặp vô hạn
  }
}

export default function ConnectionGuard({ scene }: { scene: Scene }) {
  const isBlocked = useSyncExternalStore(subscribe, () => blocked, () => false);
  useEffect(() => {
    if (isBlocked && SAFE_SCENES.has(scene) && !reloadedRecently()) window.location.reload();
  }, [isBlocked, scene]);
  if (!isBlocked) return null;
  return (
    <div role="alert" className="ui-frame fixed inset-x-3 top-3 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-on-wood">
      <span className="min-w-0 flex-1 basis-56">Máy chủ cần kiểm tra lại trình duyệt. Hãy tải lại trang, tiến trình đã lưu vẫn còn.</span>
      <Button type="button" className="min-h-11" onClick={() => window.location.reload()}>Tải lại</Button>
    </div>
  );
}
