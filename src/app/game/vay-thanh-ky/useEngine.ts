"use client";

// Gọi máy nghĩ nước đi trong web worker; trình duyệt không chạy được worker thì nghĩ ngay trên luồng chính.
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { EngineRequest, EngineResponse } from "./engine";

function onMainThread(request: EngineRequest): Promise<EngineResponse> {
  if (request.kind === "load-net") return Promise.resolve({ id: request.id, kind: "error", message: "không có worker" });
  return import("./engine").then(
    ({ handle }) =>
      new Promise((resolve) => {
        // Để chữ "đang nghĩ" kịp hiện trước khi luồng chính bận.
        window.setTimeout(() => resolve(handle(request)), 30);
      }),
  );
}

type Pending = { request: EngineRequest; resolve: (r: EngineResponse) => void; onProgress?: (loaded: number, total: number) => void };

/** Gọi máy nghĩ (`call`) và tải mạng KataGo (`loadNet`, chỉ chạy trong worker). */
export function useVtkEngine() {
  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, Pending>());
  const nextId = useRef(1);

  useEffect(() => {
    let created: Worker | null = null;
    const waiting = pending.current;
    try {
      created = new Worker(new URL("./vtk.worker.ts", import.meta.url), { type: "module", name: "vay-thanh-ky" });
      created.onmessage = (event: MessageEvent<EngineResponse>) => {
        const entry = waiting.get(event.data.id);
        if (!entry) return;
        if (event.data.kind === "net-progress") {
          entry.onProgress?.(event.data.loaded, event.data.total);
          return;
        }
        waiting.delete(event.data.id);
        entry.resolve(event.data);
      };
      created.onerror = (event) => {
        event.preventDefault();
        created?.terminate();
        worker.current = null;
        const left = [...waiting.values()];
        waiting.clear();
        for (const entry of left) void onMainThread(entry.request).then(entry.resolve);
      };
      worker.current = created;
    } catch {
      worker.current = null;
    }
    return () => {
      created?.terminate();
      worker.current = null;
      waiting.clear();
    };
  }, []);

  const send = useCallback((request: EngineRequest, onProgress?: Pending["onProgress"]): Promise<EngineResponse> => {
    const current = worker.current;
    if (!current) return onMainThread(request);
    return new Promise((resolve) => {
      pending.current.set(request.id, { request, resolve, onProgress });
      current.postMessage(request);
    });
  }, []);
  const call = useCallback((body: EngineRequestBody) => send({ ...body, id: nextId.current++ } as EngineRequest), [send]);
  const loadNet = useCallback(
    (url: string, onProgress?: Pending["onProgress"]) => send({ id: nextId.current++, kind: "load-net", url }, onProgress),
    [send],
  );
  return useMemo(() => ({ call, loadNet }), [call, loadNet]);
}

/** Lệnh gửi máy, chưa có id (giữ phân biệt "move" và "dead"). */
type WithoutId<R> = R extends unknown ? Omit<R, "id"> : never;
type EngineRequestBody = WithoutId<Exclude<EngineRequest, { kind: "load-net" }>>;
