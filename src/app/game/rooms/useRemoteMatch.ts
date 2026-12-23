"use client";

// Ván do máy chủ làm trọng tài, phía trình duyệt: gửi lệnh, nhớ ván đang dở để tải lại trang vẫn về đúng ván, hỏi lại máy chủ khi
// ván có người khác. Dùng chung cho Tam Quân Kỳ, Vây Thành Kỳ và Điền Trang Ký; phần đồng hồ và lệnh riêng nằm ở từng chế độ.

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchProfile, PROFILE_GOLD_EVENT } from "../battle/online";
import { savedMatchId, saveMatchId } from "./savedMatch";

const POLL_MS = 1500;

export interface RemoteView {
  readonly id: string;
  readonly status: "waiting" | "playing" | "ended";
  readonly seq: number;
  readonly reward: number | null;
  readonly gold?: number;
}

type ApiResult<V> = { readonly ok: true; readonly view: V } | { readonly ok: false; readonly error: string };

export interface RemoteMatchOptions<V extends RemoteView> {
  readonly url: string;
  readonly storageKey: string;
  /** Cách chơi: mỗi cách nhớ một ván riêng. */
  readonly kind: string;
  /** Ván có người khác thì phải hỏi lại máy chủ đều đặn. */
  readonly polled: (v: V) => boolean;
  /** Không còn gì để xem: phòng đóng trước khi vào ván, hoặc mình đã rời ghế. */
  readonly gone: (v: V) => boolean;
}

export function useRemoteMatch<V extends RemoteView>({ url, storageKey, kind, polled, gone }: RemoteMatchOptions<V>) {
  const [view, setView] = useState<V | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /** Lúc nhận `view` (giờ máy), để đếm lùi đồng hồ. */
  const [receivedAt, setReceivedAt] = useState(0);
  const latest = useRef<V | null>(null);
  /** Phòng đã rời: câu trả lời về muộn của phòng này bị bỏ, không kéo người chơi vào lại màn chờ. */
  const left = useRef(new Set<string>());
  /** Đang gửi lệnh: bàn đã vẽ trước theo lệnh vừa bấm, bản cũ hỏi về giữa chừng bị bỏ. */
  const sending = useRef(false);
  const rules = useRef({ polled, gone });
  useEffect(() => {
    rules.current = { polled, gone };
  }, [polled, gone]);

  const call = useCallback(
    async (body?: Record<string, unknown>, id?: string): Promise<ApiResult<V>> => {
      try {
        const res = await fetch(body ? url : `${url}?id=${encodeURIComponent(id ?? "")}`, {
          method: body ? "POST" : "GET",
          headers: body ? { "content-type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
          cache: "no-store",
        });
        const json = (await res.json()) as { view?: V; error?: string };
        return res.ok && json.view ? { ok: true, view: json.view } : { ok: false, error: json.error ?? "network" };
      } catch {
        return { ok: false, error: "network" };
      }
    },
    [url],
  );

  const leave = useCallback(() => {
    if (latest.current) left.current.add(latest.current.id);
    latest.current = null;
    setView(null);
    setError(null);
    saveMatchId(storageKey, kind, null);
  }, [storageKey, kind]);

  const accept = useCallback(
    (r: ApiResult<V>): boolean => {
      if (!r.ok) {
        setError(r.error);
        return false;
      }
      const v = r.view;
      if (left.current.has(v.id)) return true;
      const cur = latest.current;
      // Bỏ bản cũ về muộn (hai request chồng nhau).
      if (cur && cur.id === v.id && v.seq < cur.seq) return true;
      if (rules.current.gone(v)) {
        latest.current = v;
        leave();
        // Phòng tự đóng (quá hạn, chủ phòng rời) thì nói rõ; tự mình hủy thì thôi.
        if (cur?.id === v.id && !sending.current) setError("closed");
        return true;
      }
      latest.current = v;
      setView(v);
      setReceivedAt(Date.now());
      setError(null);
      saveMatchId(storageKey, kind, v.id);
      if (v.gold !== undefined) window.dispatchEvent(new CustomEvent(PROFILE_GOLD_EVENT, { detail: v.gold }));
      // Bên kia đi nước cuối (đầu hàng, hết giờ) thì vàng cộng ở request của họ: đọc lại hồ sơ cho số vàng trên thanh đầu.
      else if (v.reward !== null && cur?.id === v.id && cur.status !== "ended" && v.status === "ended") void fetchProfile();
      return true;
    },
    [storageKey, kind, leave],
  );

  // Ván dở từ lần trước.
  useEffect(() => {
    const id = savedMatchId(storageKey, kind);
    if (!id) return;
    void call(undefined, id).then((r) => {
      if (r.ok) accept(r);
      else if (r.error === "notFound" || r.error === "notMember") saveMatchId(storageKey, kind, null);
    });
  }, [storageKey, kind, call, accept]);

  /** Hỏi lại ván đang xem. Trong lúc chờ mà đã sang ván khác hay đang gửi lệnh thì bỏ câu trả lời. */
  const refresh = useCallback(() => {
    const id = latest.current?.id;
    if (!id || sending.current) return;
    void call(undefined, id).then((r) => {
      if (latest.current?.id !== id || sending.current) return;
      if (r.ok) accept(r);
      else if (r.error === "notFound" || r.error === "notMember") {
        // Bị mời ra khỏi phòng, hay phòng không còn: về sảnh thay vì đứng mãi ở màn chờ.
        leave();
        setError("closed");
      }
    });
  }, [call, accept, leave]);

  const polling = !!view && view.status !== "ended" && polled(view);
  useEffect(() => {
    if (!polling) return;
    const timer = window.setInterval(refresh, POLL_MS);
    return () => window.clearInterval(timer);
  }, [polling, refresh]);

  const exec = useCallback(
    async (body: Record<string, unknown>): Promise<string | null> => {
      setBusy(true);
      sending.current = true;
      const r = await call(body);
      accept(r);
      sending.current = false;
      setBusy(false);
      return r.ok ? null : r.error;
    },
    [call, accept],
  );
  /** Gửi một lệnh; trả về lệnh có thành công không. */
  const run = useCallback(async (body: Record<string, unknown>) => (await exec(body)) === null, [exec]);

  /** Một nước trong ván: `ahead` là bản vẽ trước không đợi máy chủ; lệnh hỏng thì lấy lại ván từ máy chủ. */
  const send = useCallback(
    async (body: Record<string, unknown>, ahead?: V): Promise<boolean> => {
      const id = latest.current?.id;
      if (!id) return false;
      if (ahead) setView(ahead);
      const failed = await exec({ ...body, id });
      if (failed) {
        if (ahead) setView(latest.current);
        const now = await call(undefined, id);
        if (now.ok && latest.current?.id === id) {
          accept(now);
          setError(failed);
        }
      }
      return !failed;
    },
    [exec, call, accept],
  );

  /**
   * Hủy phòng đang chờ. Máy chủ từ chối (phòng đã đóng, mất mạng) thì vẫn thoát ra được; chỉ khi vừa có người vào (`started`)
   * thì ở lại và vào ván.
   */
  const cancel = useCallback(async () => {
    const id = latest.current?.id;
    if (id && (await exec({ action: "resign", id, waiting: true })) === "started") {
      setError(null);
      refresh();
      return;
    }
    leave();
  }, [exec, refresh, leave]);

  return { view, error, busy, receivedAt, run, send, refresh, leave, cancel };
}
