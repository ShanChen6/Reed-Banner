"use client";

// Nhật ký đủ cả ván (Shan 23/12/2026). Lõi chỉ giữ các việc gần nhất trong trạng thái ván để ván gửi qua mạng vẫn nhẹ, nên trình
// duyệt gom dần từng việc vào kho riêng theo ván; tải lại trang vẫn còn.

import { useEffect, useState } from "react";
import type { DtkEvent, DtkState } from "@/core/dien-trang-ky";
import { readStorage, writeStorage } from "../formation/storage";

const LOG_KEY = "reed-banner:dien-trang-ky:log:v1";
/** Quá chừng này việc thì bỏ dần việc cũ nhất, tránh đầy kho của trình duyệt. */
const LOG_MAX = 3000;

/** Ghép nhật ký đã gom với nhật ký trong ván. Việc cùng số mà khác nội dung là ván khác: bỏ bản cũ. */
export function mergeLog(kept: readonly DtkEvent[], log: readonly DtkEvent[], evSeq: number): readonly DtkEvent[] {
  const byN = new Map(kept.map((e) => [e.n, e]));
  const last = kept[kept.length - 1];
  const sameGame = !last || (last.n <= evSeq && log.every((e) => { const old = byN.get(e.n); return !old || JSON.stringify(old) === JSON.stringify(e); }));
  if (!sameGame) return log;
  const fresh = log.filter((e) => !byN.has(e.n));
  if (fresh.length === 0) return kept;
  return [...kept, ...fresh].sort((a, b) => a.n - b.n).slice(-LOG_MAX);
}

function readLog(matchId: string): readonly DtkEvent[] {
  try {
    const v = JSON.parse(readStorage(LOG_KEY) ?? "null") as { id?: unknown; log?: unknown } | null;
    return v && v.id === matchId && Array.isArray(v.log) ? (v.log as DtkEvent[]) : [];
  } catch {
    return [];
  }
}

/** `matchId`: mã ván trên máy chủ, hoặc "local" cho ván cùng máy. Chỉ nhớ một ván gần nhất. */
export function useGameLog(state: DtkState, matchId: string): readonly DtkEvent[] {
  const [log, setLog] = useState<readonly DtkEvent[]>(() => mergeLog(readLog(matchId), state.log, state.evSeq));
  const merged = mergeLog(log, state.log, state.evSeq);
  if (merged !== log) setLog(merged);
  useEffect(() => {
    writeStorage(LOG_KEY, JSON.stringify({ id: matchId, log: merged }));
  }, [matchId, merged]);
  return merged;
}
