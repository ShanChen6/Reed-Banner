// Web worker để máy nghĩ nước đi mà màn chơi không bị đứng. Màn chơi xin thì worker tải (và cất vào Cache API)
// mạng KataGo kiểu người, như cờ vây Shanverse (src/features/games/go/go.worker.ts).
import { handle, setNetwork, type EngineRequest, type EngineResponse } from "./engine";
import { Network } from "./katago/network";

const CACHE_NAME = "co-lau-vtk-net";

const post = (response: EngineResponse) => self.postMessage(response);

async function download(url: string, id: number): Promise<ArrayBuffer> {
  let cache: Cache | null = null;
  try {
    cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(url);
    if (hit) return await hit.arrayBuffer();
  } catch {
    cache = null; // Trình duyệt chặn Cache API (chế độ ẩn danh): cứ tải thẳng.
  }
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`tải mạng lỗi (${response.status})`);
  const total = Number(response.headers.get("content-length")) || 0;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  let lastReport = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (loaded - lastReport > 512 * 1024) {
      lastReport = loaded;
      post({ id, kind: "net-progress", loaded, total });
    }
  }
  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  if (cache) {
    try {
      await cache.put(url, new Response(bytes.slice().buffer, { headers: { "content-type": "application/octet-stream" } }));
      // Bỏ bản cất theo địa chỉ cũ để không chiếm ổ đĩa của người chơi.
      const current = new URL(url, self.location.href).href;
      for (const saved of await cache.keys()) if (saved.url !== current) await cache.delete(saved);
    } catch {
      // Không cất được: lần sau tải lại.
    }
  }
  return bytes.buffer;
}

let loading: Promise<Network> | null = null;

self.onmessage = async (event: MessageEvent<EngineRequest>) => {
  const request = event.data;
  try {
    if (request.kind === "load-net") {
      loading ??= download(request.url, request.id).then((buffer) => Network.load(buffer));
      setNetwork(await loading);
      post({ id: request.id, kind: "net-ready" });
      return;
    }
    post(handle(request));
  } catch (error) {
    if (request.kind === "load-net") loading = null;
    post({ id: request.id, kind: "error", message: String(error) });
  }
};
