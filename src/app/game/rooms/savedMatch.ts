// Nhớ ván trên máy chủ đang dở của một chế độ, mỗi cách chơi một ván: phòng Luận kỳ đang chờ không được hiện sang thẻ Đoạt bảo
// (Shan 23/12/2026: đổi thẻ mà vẫn kẹt trong màn chờ). Bản lưu cũ chỉ có một ván cho cả chế độ.

import { readStorage, writeStorage } from "../formation/storage";

interface Saved {
  readonly last: string;
  readonly ids: Readonly<Record<string, string>>;
}

export function parseSavedMatches(raw: string | null): Saved | null {
  try {
    const v = JSON.parse(raw ?? "null") as { last?: unknown; ids?: unknown; id?: unknown; kind?: unknown } | null;
    if (!v) return null;
    if (typeof v.id === "string" && typeof v.kind === "string") return { last: v.kind, ids: { [v.kind]: v.id } };
    if (typeof v.last !== "string" || !v.ids || typeof v.ids !== "object") return null;
    const ids = Object.fromEntries(Object.entries(v.ids).filter((e): e is [string, string] => typeof e[1] === "string"));
    return Object.keys(ids).length > 0 ? { last: v.last in ids ? v.last : Object.keys(ids)[0]!, ids } : null;
  } catch {
    return null;
  }
}

/** Cách chơi có ván dở, ưu tiên cách vừa chơi gần nhất; null khi không có ván nào. */
export const savedMatchKind = (key: string): string | null => parseSavedMatches(readStorage(key))?.last ?? null;

export const savedMatchId = (key: string, kind: string): string | null => parseSavedMatches(readStorage(key))?.ids[kind] ?? null;

/** Ghi ván dở của một cách chơi; `id` null là xóa. */
export function saveMatchId(key: string, kind: string, id: string | null): void {
  const cur = parseSavedMatches(readStorage(key));
  const ids: Record<string, string> = { ...cur?.ids };
  if (id) ids[kind] = id;
  else delete ids[kind];
  const kinds = Object.keys(ids);
  writeStorage(key, kinds.length > 0 ? JSON.stringify({ last: id ? kind : cur!.last in ids ? cur!.last : kinds[0]!, ids }) : null);
}
