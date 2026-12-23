"use client";

// Sảnh phòng của các chế độ đấu người (Shan 23/12/2026): Tìm trận, mở phòng công khai hoặc phòng khóa, vào phòng bằng mã, và danh
// sách phòng công khai đang chờ. Mỗi chế độ ghép các phần này vào khung sảnh của mình.

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { QUICK_BOT_AFTER_MS, type OpenRoom } from "@/core/rooms";
import { Button, ChoiceChip } from "@/components/ui";
import { LockIcon, UsersIcon } from "@/components/ui/icons";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { cn } from "@/lib/cn";
import { DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { NameAvatar } from "../AccountContext";

/** Cách mở phòng do người mở chọn. */
export type RoomKind = "public" | "locked";

const LIST_EVERY_MS = 5000;
/** Số phòng mỗi trang khi sảnh không vừa khung (điện thoại, máy tính bảng). */
const PHONE_ROOMS = 4;

export const ROOM_CODE_LENGTH = 6;

/** Đã chờ bao lâu, chữ ngắn cho một dòng phòng. */
const waited = (ms: number): string => (ms < 60_000 ? `chờ ${Math.max(1, Math.round(ms / 1000))} giây` : `chờ ${Math.floor(ms / 60_000)} phút`);

/** Chọn mở phòng công khai hay phòng khóa. */
export function RoomKindPicker({ value, onChange }: { value: RoomKind; onChange: (v: RoomKind) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="ui-title-on-wood font-bold">Khi mở phòng</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Khi mở phòng">
        <ChoiceChip selected={value === "public"} size="md" onClick={() => onChange("public")}><UsersIcon className="size-4" />Công khai</ChoiceChip>
        <ChoiceChip selected={value === "locked"} size="md" onClick={() => onChange("locked")}><LockIcon className="size-4" />Khóa, vào bằng mã</ChoiceChip>
      </div>
    </div>
  );
}

/** Hàng lệnh của sảnh: Tìm trận, Mở phòng, ô mã và Vào phòng. */
export function RoomActions({ busy, kind, onFind, onHost, onJoin }: {
  busy: boolean;
  kind: RoomKind;
  /** Bỏ trống ở chế độ có hàng chờ riêng. */
  onFind?: () => void;
  onHost: () => void;
  onJoin: (code: string) => void;
}) {
  const [code, setCode] = useState("");
  const ready = !busy && code.length === ROOM_CODE_LENGTH;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:[&>button]:flex-1">
        {onFind && <Button size="lg" disabled={busy} onClick={onFind}>Tìm trận</Button>}
        <Button size="lg" variant={onFind ? "secondary" : "primary"} disabled={busy} onClick={onHost}>{kind === "public" ? "Mở phòng công khai" : "Mở phòng khóa"}</Button>
      </div>
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) onJoin(code);
        }}
      >
        <label className="flex items-center gap-2 text-caption text-on-wood-soft">
          Mã phòng
          <input
            aria-label="Mã phòng của bạn bè"
            className="min-h-11 w-32 rounded-control border border-frame-line bg-wood-inset px-3 uppercase tracking-widest text-on-wood"
            value={code}
            maxLength={ROOM_CODE_LENGTH}
            autoComplete="off"
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          />
        </label>
        <Button type="submit" variant="secondary" disabled={!ready}>Vào phòng</Button>
      </form>
    </>
  );
}

/**
 * Phòng công khai đang chờ người, tự cập nhật mỗi 5 giây. `detail` nói luật của phòng (giờ mỗi bên, cỡ bàn...). Trong sảnh vừa khung,
 * số phòng mỗi trang theo chỗ trống.
 */
export function RoomList<R extends OpenRoom>({ url, busy, detail, onEnter, className }: {
  url: string;
  busy: boolean;
  detail?: (room: R) => ReactNode;
  onEnter: (room: R) => void;
  className?: string;
}) {
  const [rooms, setRooms] = useState<readonly R[] | null>(null);
  const [failed, setFailed] = useState<"login" | "network" | null>(null);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const { areaRef, pageSize } = useFitPageSize(fit, PHONE_ROOMS);
  const paged = usePagedItems(rooms ?? [], pageSize);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${url}?rooms=1`, { cache: "no-store" });
      const json = (await res.json()) as { rooms?: R[] };
      if (res.ok && json.rooms) {
        setRooms(json.rooms);
        setFailed(null);
      } else setFailed(res.status === 401 ? "login" : "network");
    } catch {
      setFailed("network");
    }
  }, [url]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải danh sách phòng khi mở sảnh
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, LIST_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const empty =
    failed === "login" ? "Trình danh để thấy các phòng đang chờ."
    : failed === "network" ? "Chưa tải được danh sách phòng. Đang thử lại."
    : rooms === null ? "Đang tìm các phòng đang chờ…"
    : "Chưa có phòng công khai nào. Mở một phòng để người khác vào.";

  return (
    <section className={cn("flex min-h-0 flex-1 flex-col gap-2", className)} aria-label="Phòng đang chờ">
      <div className="flex items-center justify-between gap-2">
        <h2 className="ui-title-on-wood font-bold">Phòng đang chờ{rooms?.length ? ` (${rooms.length})` : ""}</h2>
        <PageControls paged={paged} label="Trang phòng đang chờ" />
      </div>
      {!failed && rooms?.length ? (
        <div ref={areaRef} className="min-h-0 flex-1">
          <ul className="grid grid-cols-1 gap-2">
            {paged.pageItems.map((r) => (
              <li key={r.id} className="ui-frame-inset flex items-center gap-3 px-3 py-2">
                <NameAvatar name={r.host} className="size-9 shrink-0 text-base" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-on-wood">{r.host}</p>
                  <p className="truncate text-caption text-on-wood-soft tabular-nums">
                    {detail?.(r)}{detail ? ", " : ""}{r.seats[1] > 2 ? `${r.seats[0]}/${r.seats[1]} ghế, ` : ""}{waited(r.waitedMs)}
                  </p>
                </div>
                <Button size="sm" className="min-h-11 shrink-0" disabled={busy} aria-label={`Vào phòng của ${r.host}`} onClick={() => onEnter(r)}>Vào</Button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p role="status" className="grid min-h-24 flex-1 place-items-center rounded-control border border-dashed border-frame-line p-4 text-center text-on-wood-soft">{empty}</p>
      )}
    </section>
  );
}

/** Vòng chờ của phòng Tìm trận: đủ một phút thì sứ quân máy vào thay. */
export const quickWait = (waitedMs: number | null) => ({ elapsed: Math.floor(Math.min(QUICK_BOT_AFTER_MS, waitedMs ?? 0) / 1000), total: QUICK_BOT_AFTER_MS / 1000 });

/** Lời ở màn chờ theo cách mở phòng. */
export const waitingNote = (access: "public" | "locked" | "quick"): string =>
  access === "quick" ? `Vừa có người cũng Tìm trận hoặc mở phòng công khai là ghép ngay. Sau ${QUICK_BOT_AFTER_MS / 1000} giây chưa có ai thì một sứ quân vào đấu thay.`
  : access === "public" ? "Phòng công khai: ai cũng thấy trong danh sách phòng đang chờ. Bạn cũng có thể gửi mã cho bạn bè. Phòng đóng sau 30 phút."
  : "Phòng khóa: chỉ người có mã mới vào được. Gửi mã này cho bạn bè. Phòng đóng sau 30 phút.";
