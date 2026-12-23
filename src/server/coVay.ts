// Vây Thành Kỳ (cờ vây nguyên tố) do server làm trọng tài như Tam Quân Kỳ (src/server/tamQuanKy.ts). Mọi nước đi qua
// src/core/co-vay/match.ts để kiểm luật và đồng hồ rồi mới lưu.
// - Đấu sứ quân có thưởng (Shan chọn 23/11/2026): máy tính nước ngay trong request của người chơi. Thắng được vàng theo độ khó,
//   tối đa GO_REWARDS_PER_DAY ván có vàng mỗi ngày (giờ Việt Nam), cùng mức với Tam Quân Kỳ. Không đồng hồ, không đi lại.
// - Đấu người: phòng công khai, phòng khóa (vào bằng mã), hoặc Tìm trận (ghép người cùng luật, cùng cỡ bàn; quá QUICK_BOT_AFTER_MS
//   thì sứ quân máy vào thay). Phòng tự mở là giao hữu; thắng ván Tìm trận có GO_FIND_GOLD, chung hạn mỗi ngày (Shan 23/12/2026).
// Ván xong đủ dài thì cộng nhiệm vụ ngày đánh cờ (src/server/boardQuests.ts).
// - Chủ phòng chọn cỡ bàn, luật (đếm điểm hay bắt quân trước), đồng hồ và nguyên tố của mình. Đủ hai người mới bốc ai cầm Đen
//   (đi trước).
// - Người vào chọn nguyên tố; trùng hệ chủ phòng thì server đổi sang hệ khác để hai bên phân biệt được.
// Mọi lần ghi kèm điều kiện seq: hai request cùng lúc thì một bên báo `conflict`.

import { ELEMENTS, type Element } from "@/core/battle/elements";
import { WARLORD_ENCOUNTERS } from "@/core/campaign/warlords";
import { QUICK_BOT_AFTER_MS, ROOM_LIVE_MS, ROOM_LIST_MAX, ROOM_SEEN_EVERY_MS, parseRoomAccess, type OpenRoom, type RoomAccess } from "@/core/rooms";
import { vnDay } from "@/core/vnTime";
import {
  BLACK,
  PASS,
  GO_ONLINE_CLOCKS,
  WHITE,
  goPlay,
  goPosition,
  goResign,
  goSettle,
  goTimeLeft,
  isBoardSize,
  isElement,
  newGoMatch,
  type BoardSize,
  type Color,
  type GoMatch,
  type GoResult,
  type Level,
  type Mode,
  type Position,
} from "@/core/co-vay";
import { boardGameCounts, creditBoardGame } from "./boardQuests";
import { updateProfile, type ProfileStore } from "./profiles";

export type GoStatus = "waiting" | "playing" | "ended";

/** Ván đấu sứ quân: độ khó, sứ quân (id trong danh sách 12 sứ quân) và bên người chơi cầm. */
export interface GoAi {
  readonly level: Level;
  readonly rival: string;
  readonly human: Color;
}

export interface GoRecord {
  readonly id: string;
  readonly ownerId: string;
  /** Mã phòng, chỉ tìm được khi còn chờ người vào; "" khi đấu sứ quân. */
  readonly code: string;
  /** Phòng công khai, phòng khóa hay phòng của Tìm trận; đấu sứ quân thì "locked". */
  readonly access: RoomAccess;
  /** Tài khoản cầm Đen; "" khi máy cầm Đen. */
  readonly black: string;
  readonly white: string | null;
  readonly blackName: string;
  readonly whiteName: string;
  readonly status: GoStatus;
  readonly match: GoMatch;
  readonly seq: number;
  /** Đấu sứ quân; null khi đấu người. */
  readonly ai: GoAi | null;
  /** Vàng đã cộng khi thắng sứ quân; null là chưa xét (hoặc không có thưởng). */
  readonly reward: number | null;
  /** Ngày (giờ VN) của ván có thưởng, để đếm giới hạn mỗi ngày. */
  readonly rewardDay: string | null;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export interface GoStore {
  create(r: GoRecord): Promise<boolean>;
  get(id: string): Promise<GoRecord | null>;
  findWaiting(code: string): Promise<GoRecord | null>;
  /** Phòng công khai và phòng Tìm trận còn người chờ (cập nhật từ `since` trở đi), phòng cũ trước. */
  listOpen(since: number): Promise<GoRecord[]>;
  /** Ghi khi seq đang lưu đúng bằng `expectedSeq`. */
  save(r: GoRecord, expectedSeq: number): Promise<boolean>;
  /** Số ván đã nhận vàng (vàng > 0) của người chơi trong ngày. */
  rewardsOn(ownerId: string, day: string): Promise<number>;
}

export class MemoryGoStore implements GoStore {
  private readonly rows = new Map<string, GoRecord>();

  async create(r: GoRecord): Promise<boolean> {
    if (this.rows.has(r.id)) return false;
    this.rows.set(r.id, structuredClone(r));
    return true;
  }

  async get(id: string): Promise<GoRecord | null> {
    const r = this.rows.get(id);
    return r ? structuredClone(r) : null;
  }

  async findWaiting(code: string): Promise<GoRecord | null> {
    for (const r of this.rows.values()) if (r.code === code && r.status === "waiting") return structuredClone(r);
    return null;
  }

  async listOpen(since: number): Promise<GoRecord[]> {
    return [...this.rows.values()]
      .filter((r) => r.status === "waiting" && r.access !== "locked" && r.updatedAt >= since)
      .sort((a, b) => a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1))
      .slice(0, ROOM_LIST_MAX)
      .map((r) => structuredClone(r));
  }

  async save(r: GoRecord, expectedSeq: number): Promise<boolean> {
    const cur = this.rows.get(r.id);
    if (!cur || cur.seq !== expectedSeq) return false;
    this.rows.set(r.id, structuredClone(r));
    return true;
  }

  async rewardsOn(ownerId: string, day: string): Promise<number> {
    let n = 0;
    for (const r of this.rows.values()) if (r.ownerId === ownerId && r.rewardDay === day && (r.reward ?? 0) > 0) n++;
    return n;
  }
}

/** Vàng khi thắng sứ quân theo độ khó (cùng mức Tam Quân Kỳ). */
export const GO_GOLD: Readonly<Record<Level, number>> = { easy: 20, medium: 40, hard: 80 };
/** Vàng khi thắng người thật ở ván Tìm trận (Shan chọn 23/12/2026), chung hạn mỗi ngày với đấu sứ quân. */
export const GO_FIND_GOLD = 40;
/** Số ván thắng có vàng mỗi ngày; thắng thêm vẫn ghi nhận nhưng không có vàng. */
export const GO_REWARDS_PER_DAY = 3;
const LEVELS: readonly Level[] = ["easy", "medium", "hard"];

/** Phòng chờ quá lâu thì mã hết hạn. */
export const GO_ROOM_TTL_MS = 30 * 60_000;

/** Nước máy chọn: điểm hoặc PASS, hoặc xin thua. */
export interface GoThought {
  readonly move: number;
  readonly resign: boolean;
}

export interface GoDeps {
  readonly store: GoStore;
  readonly profiles: ProfileStore;
  /** Máy chọn nước (server truyền engine thật, test truyền bản nhanh). */
  readonly think: (pos: Position, level: Level) => GoThought;
  readonly now: number;
  readonly newId: () => string;
  readonly newCode: () => string;
  readonly nameOf: (ownerId: string) => Promise<string>;
  /** Số ngẫu nhiên trong [0, 1): bốc bên đi trước và sứ quân máy. */
  readonly rand: () => number;
}

export type GoError = "notFound" | "notMember" | "badRequest" | "ownRoom" | "started" | "conflict" | "ended" | "notYourTurn" | "illegal" | "waiting";

export interface GoView {
  readonly id: string;
  readonly status: GoStatus;
  readonly code: string | null;
  readonly access: RoomAccess;
  /** Đã chờ người vào bao lâu; chỉ có khi còn chờ. */
  readonly waitedMs: number | null;
  /** Bên của người xem; phòng còn chờ thì chưa bốc bên. */
  readonly you: Color;
  readonly names: Readonly<Record<Color, string>>;
  readonly size: BoardSize;
  readonly mode: Mode;
  readonly elements: Readonly<Record<Color, Element>>;
  readonly clockMs: number;
  readonly moves: readonly number[];
  /** Thời gian còn lại tại `serverNow`. */
  readonly timeLeft: Readonly<Record<Color, number>>;
  readonly result: GoResult | null;
  readonly seq: number;
  /** Đấu sứ quân: độ khó và sứ quân; null khi đấu người. */
  readonly ai: GoAi | null;
  /** Vàng nhận được ở ván này (null: không có thưởng hoặc chưa xong). */
  readonly reward: number | null;
  /** Thắng ván có thưởng nhưng đã đủ số ván có thưởng hôm nay. */
  readonly rewardCapped: boolean;
  /** Vàng hiện có sau khi cộng thưởng (để header cập nhật); chỉ có ở request cộng thưởng. */
  readonly gold?: number;
  readonly serverNow: number;
}

/** Phòng đang chờ trong danh sách. */
export interface GoOpenRoom extends OpenRoom {
  readonly clockMs: number;
  readonly size: BoardSize;
  readonly mode: Mode;
  readonly element: Element;
}

export type GoApiResult = { readonly ok: true; readonly view: GoView } | { readonly ok: false; readonly error: GoError };

function sideOf(r: GoRecord, owner: string): Color | null {
  if (!owner) return null;
  if (r.black === owner) return BLACK;
  if (r.white === owner) return WHITE;
  return null;
}

function view(r: GoRecord, you: Color, now: number, gold?: number): GoView {
  const m = r.match;
  // Vàng chỉ thuộc về người nhận (`ownerId`): bên thua ván Tìm trận không thấy.
  const paid = (you === BLACK ? r.black : r.white) === r.ownerId;
  const won = m.result?.winner === you && (!!r.ai || (r.access === "quick" && boardGameCounts(m.moves.length)));
  return {
    id: r.id,
    status: r.status,
    // Phòng Tìm trận không đưa mã, để không hẹn trước đối thủ của ván có vàng.
    code: r.status === "waiting" && r.access !== "quick" ? r.code : null,
    access: r.access,
    waitedMs: r.status === "waiting" ? now - r.createdAt : null,
    you,
    names: { [BLACK]: r.blackName, [WHITE]: r.whiteName } as Record<Color, string>,
    size: m.size,
    mode: m.mode,
    elements: m.elements,
    clockMs: m.clockMs,
    moves: m.moves,
    timeLeft: goTimeLeft(m, now),
    result: m.result,
    seq: r.seq,
    ai: r.ai,
    reward: paid && r.reward && r.reward > 0 ? r.reward : null,
    rewardCapped: won && r.reward === 0,
    ...(gold === undefined || !paid ? {} : { gold }),
    serverNow: now,
  };
}

/**
 * Ghi ván mới (đổi trạng thái khi đã có kết quả, xét thưởng thắng sứ quân, cộng nhiệm vụ đánh cờ) rồi cộng vàng nếu có.
 * Trả về null khi request khác đã ghi trước.
 */
async function commit(prev: GoRecord, match: GoMatch, deps: GoDeps): Promise<{ record: GoRecord; gold?: number } | null> {
  const result = match.result;
  let reward = prev.reward;
  let rewardDay = prev.rewardDay;
  // Ván Tìm trận: người thắng nhận vàng. Hạn mỗi ngày đếm theo `ownerId`, nên xong ván thì `ownerId` đổi sang người thắng.
  let ownerId = prev.ownerId;
  if (result && reward === null && (prev.ai || prev.access === "quick")) {
    const day = vnDay(deps.now);
    const winner = (result.winner === BLACK ? prev.black : prev.white) || null;
    const prize = prev.ai ? GO_GOLD[prev.ai.level] : boardGameCounts(match.moves.length) ? GO_FIND_GOLD : 0;
    ownerId = winner ?? prev.ownerId;
    const full = !!winner && prize > 0 && (await deps.store.rewardsOn(winner, day)) >= GO_REWARDS_PER_DAY;
    reward = winner && !full ? prize : 0;
    rewardDay = day;
  }
  const record: GoRecord = { ...prev, ownerId, match, status: result ? "ended" : prev.status, reward, rewardDay, seq: prev.seq + 1, updatedAt: deps.now };
  if (!(await deps.store.save(record, prev.seq))) return null;
  if (result && prev.status !== "ended") await creditBoardGame(deps.profiles, [prev.black, prev.white], match.moves.length, deps.now);
  const gold = reward ?? 0;
  if (gold > 0 && prev.reward === null) {
    const paid = await updateProfile(deps.profiles, ownerId, (p) => ({ ok: true, profile: { ...p, gold: p.gold + gold } }), deps.now);
    if (paid.ok) return { record, gold: paid.stored.profile.gold };
  }
  return { record };
}

/** Máy đi khi tới lượt máy (đấu sứ quân). Máy xin thua thì ván kết thúc ngay. */
function machineReply(match: GoMatch, ai: GoAi | null, deps: GoDeps): GoMatch {
  if (!ai || match.result) return match;
  const machine = ai.human === BLACK ? WHITE : BLACK;
  if ((match.moves.length % 2 === 0 ? BLACK : WHITE) !== machine) return match;
  const thought = deps.think(goPosition(match), ai.level);
  if (thought.resign) {
    const r = goResign(match, machine, deps.now);
    return r.ok ? r.match : match;
  }
  const r = goPlay(match, machine, thought.move, deps.now);
  if (r.ok) return r.match;
  // Phòng hờ máy trả nước không hợp lệ: bỏ lượt thay vì treo ván.
  const pass = goPlay(match, machine, PASS, deps.now);
  return pass.ok ? pass.match : match;
}

async function load(owner: string, id: unknown, deps: GoDeps): Promise<{ record: GoRecord; side: Color } | GoError> {
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return "badRequest";
  const record = await deps.store.get(id);
  if (!record) return "notFound";
  const side = sideOf(record, owner);
  return side ? { record, side } : "notMember";
}

/** Cặp hệ hai bên: trùng hệ thì bên kia đổi sang hệ khác để hai bên phân biệt được. */
const pairElements = (first: Color, a: Element, b: Element): Record<Color, Element> =>
  ({ [first]: a, [first === BLACK ? WHITE : BLACK]: a === b ? ELEMENTS.find((e) => e !== a)! : b }) as Record<Color, Element>;

/** Mở phòng rồi chờ người vào. Chủ phòng tạm ghi ở bên Đen, đủ hai người mới bốc bên. */
export async function goHost(owner: string, opts: GoRoomOptions & { access?: unknown }, deps: GoDeps): Promise<GoApiResult> {
  return openRoom(owner, opts, parseRoomAccess(opts.access), deps);
}

export interface GoRoomOptions {
  readonly size: unknown;
  readonly mode: unknown;
  readonly clock: unknown;
  readonly element: unknown;
}

async function openRoom(owner: string, opts: GoRoomOptions, access: RoomAccess, deps: GoDeps): Promise<GoApiResult> {
  const clock = GO_ONLINE_CLOCKS.find((c) => c === opts.clock);
  const mode = opts.mode === "full" || opts.mode === "capture" ? opts.mode : null;
  if (!clock || !mode || !isBoardSize(opts.size) || !isElement(opts.element)) return { ok: false, error: "badRequest" };
  const name = await deps.nameOf(owner);
  for (let i = 0; i < 5; i++) {
    const code = deps.newCode();
    if (await deps.store.findWaiting(code)) continue;
    const record: GoRecord = {
      id: deps.newId(),
      ownerId: owner,
      code,
      access,
      black: owner,
      white: null,
      blackName: name,
      whiteName: "",
      status: "waiting",
      match: newGoMatch({ size: opts.size, mode, elements: pairElements(BLACK, opts.element, opts.element), clockMs: clock * 60_000, startedAt: null }),
      seq: 0,
      ai: null,
      reward: null,
      rewardDay: null,
      createdAt: deps.now,
      updatedAt: deps.now,
    };
    if (await deps.store.create(record)) return { ok: true, view: view(record, BLACK, deps.now) };
  }
  return { ok: false, error: "conflict" };
}

/** Vào phòng đang chờ: bốc bên cho hai người, đồng hồ Đen bắt đầu chạy. Chủ phòng vừa ghi tín hiệu còn chờ thì đọc lại rồi thử tiếp. */
async function enter(owner: string, room: GoRecord, element: Element, deps: GoDeps): Promise<GoApiResult> {
  const name = await deps.nameOf(owner);
  let cur: GoRecord | null = room;
  for (let i = 0; i < 3 && cur?.status === "waiting" && deps.now - cur.createdAt <= GO_ROOM_TTL_MS; i++) {
    if (cur.ownerId === owner) return { ok: false, error: "ownRoom" };
    const hostSide: Color = deps.rand() < 0.5 ? BLACK : WHITE;
    const host = { id: cur.ownerId, name: cur.blackName };
    const guest = { id: owner, name };
    const [black, white] = hostSide === BLACK ? [host, guest] : [guest, host];
    const record: GoRecord = {
      ...cur,
      black: black.id,
      blackName: black.name,
      white: white.id,
      whiteName: white.name,
      status: "playing",
      match: { ...cur.match, elements: pairElements(hostSide, cur.match.elements[BLACK], element), turnStartedAt: deps.now },
      seq: cur.seq + 1,
      updatedAt: deps.now,
    };
    if (await deps.store.save(record, cur.seq)) return { ok: true, view: view(record, hostSide === BLACK ? WHITE : BLACK, deps.now) };
    cur = await deps.store.get(room.id);
  }
  return { ok: false, error: "started" };
}

/** Vào phòng bằng mã. */
export async function goJoin(owner: string, code: string, opts: { element: unknown }, deps: GoDeps): Promise<GoApiResult> {
  if (!isElement(opts.element)) return { ok: false, error: "badRequest" };
  const room = await deps.store.findWaiting(code);
  if (!room || room.access === "quick" || deps.now - room.createdAt > GO_ROOM_TTL_MS) return { ok: false, error: "notFound" };
  return enter(owner, room, opts.element, deps);
}

/** Vào một phòng công khai trong danh sách; phòng khóa phải có mã, phòng Tìm trận chỉ vào qua Tìm trận. */
export async function goEnter(owner: string, id: unknown, opts: { element: unknown }, deps: GoDeps): Promise<GoApiResult> {
  if (!isElement(opts.element) || typeof id !== "string" || id.length === 0 || id.length > 64) return { ok: false, error: "badRequest" };
  const room = await deps.store.get(id);
  if (!room || room.access !== "public") return { ok: false, error: "notFound" };
  return enter(owner, room, opts.element, deps);
}

const openRooms = async (owner: string, deps: GoDeps): Promise<GoRecord[]> =>
  (await deps.store.listOpen(deps.now - ROOM_LIVE_MS)).filter((r) => r.ownerId !== owner && deps.now - r.createdAt <= GO_ROOM_TTL_MS);

/** Danh sách phòng công khai đang chờ người (trừ phòng của mình). */
export async function goRooms(owner: string, deps: GoDeps): Promise<GoOpenRoom[]> {
  return (await openRooms(owner, deps))
    .filter((r) => r.access === "public")
    .map((r) => ({
      id: r.id,
      host: r.blackName,
      waitedMs: deps.now - r.createdAt,
      seats: [1, 2],
      clockMs: r.match.clockMs,
      size: r.match.size,
      mode: r.match.mode,
      element: r.match.elements[BLACK],
    }));
}

/**
 * Tìm trận: chỉ ghép phòng cùng luật và cùng cỡ bàn (đồng hồ nào cũng được), người cũng đang Tìm trận trước rồi tới phòng công
 * khai chờ lâu nhất. Không có ai thì mở phòng chờ.
 */
export async function goFind(owner: string, opts: GoRoomOptions, deps: GoDeps): Promise<GoApiResult> {
  if (!isElement(opts.element)) return { ok: false, error: "badRequest" };
  const rooms = (await openRooms(owner, deps)).filter((r) => r.match.size === opts.size && r.match.mode === opts.mode);
  for (const room of [...rooms.filter((r) => r.access === "quick"), ...rooms.filter((r) => r.access === "public")]) {
    const r = await enter(owner, room, opts.element, deps);
    if (r.ok) return r;
  }
  return openRoom(owner, opts, "quick", deps);
}

/**
 * Chủ phòng hỏi phòng đang chờ. Phòng quá hạn thì đóng. Phòng Tìm trận thì gộp với phòng mở trước (hai người cùng bấm Tìm trận
 * mỗi người một phòng), chờ đủ QUICK_BOT_AFTER_MS thì sứ quân máy vào thay. Còn lại thì ghi tín hiệu còn chờ.
 */
async function waitingTick(owner: string, record: GoRecord, deps: GoDeps): Promise<GoApiResult> {
  const close = async () => {
    const closed: GoRecord = { ...record, status: "ended", seq: record.seq + 1, updatedAt: deps.now };
    return (await deps.store.save(closed, record.seq)) ? closed : null;
  };
  const waited = deps.now - record.createdAt;
  if (waited > GO_ROOM_TTL_MS) return reread(owner, record.id, await close(), deps);
  if (record.access === "quick") {
    const { size, mode, clockMs, elements } = record.match;
    const other = (await openRooms(owner, deps)).some(
      (r) =>
        r.match.size === size &&
        r.match.mode === mode &&
        (r.access === "public" || r.createdAt < record.createdAt || (r.createdAt === record.createdAt && r.id < record.id)),
    );
    // Đóng phòng mình trước rồi mới sang phòng kia, để không ai vào phòng mình lúc mình đã đi.
    if (other) {
      if (!(await close())) return reread(owner, record.id, null, deps);
      return goFind(owner, { size, mode, clock: clockMs / 60_000, element: elements[BLACK] }, deps);
    }
    if (waited >= QUICK_BOT_AFTER_MS) return reread(owner, record.id, await machineSeat(record, deps), deps);
  }
  if (deps.now - record.updatedAt < ROOM_SEEN_EVERY_MS) return { ok: true, view: view(record, BLACK, deps.now) };
  const seen: GoRecord = { ...record, seq: record.seq + 1, updatedAt: deps.now };
  return reread(owner, record.id, (await deps.store.save(seen, record.seq)) ? seen : null, deps);
}

/** Bản vừa ghi, hoặc bản mới nhất khi lần ghi thua một request khác. */
async function reread(owner: string, id: string, written: GoRecord | null, deps: GoDeps): Promise<GoApiResult> {
  const r = written ?? (await deps.store.get(id));
  const side = r && sideOf(r, owner);
  return r && side ? { ok: true, view: view(r, side, deps.now) } : { ok: false, error: "notFound" };
}

/** Sứ quân máy vào phòng Tìm trận: thành ván đấu sứ quân có thưởng, độ khó Vừa, không đồng hồ, bên đi trước bốc ngẫu nhiên. */
async function machineSeat(room: GoRecord, deps: GoDeps): Promise<GoRecord | null> {
  const human: Color = deps.rand() < 0.5 ? BLACK : WHITE;
  const rival = WARLORD_ENCOUNTERS[Math.floor(deps.rand() * WARLORD_ENCOUNTERS.length)]!.foes[0]!;
  const ai: GoAi = { level: "medium", rival: rival.id, human };
  const { size, mode, elements } = room.match;
  const match = machineReply(newGoMatch({ size, mode, elements: pairElements(human, elements[BLACK], rival.element), clockMs: 0, startedAt: deps.now }), ai, deps);
  const record: GoRecord = {
    ...room,
    black: human === BLACK ? room.ownerId : "",
    blackName: human === BLACK ? room.blackName : "",
    white: human === WHITE ? room.ownerId : null,
    whiteName: human === WHITE ? room.blackName : "",
    status: "playing",
    match,
    ai,
    seq: room.seq + 1,
    updatedAt: deps.now,
  };
  return (await deps.store.save(record, room.seq)) ? record : null;
}

/** Xem ván; xử hết giờ nếu bên tới lượt đã cạn đồng hồ. */
export async function goGet(owner: string, id: unknown, deps: GoDeps): Promise<GoApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, side } = got;
  if (record.status === "waiting") return waitingTick(owner, record, deps);
  if (record.status !== "playing") return { ok: true, view: view(record, side, deps.now) };
  const settled = goSettle(record.match, deps.now);
  if (settled === record.match) return { ok: true, view: view(record, side, deps.now) };
  const saved = await commit(record, settled, deps);
  if (saved) return { ok: true, view: view(saved.record, side, deps.now, saved.gold) };
  const latest = await deps.store.get(record.id);
  return latest ? { ok: true, view: view(latest, side, deps.now) } : { ok: false, error: "notFound" };
}

/** Một nước của người chơi: điểm trên bàn hoặc PASS. */
export async function goMove(owner: string, id: unknown, point: number, deps: GoDeps): Promise<GoApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, side } = got;
  if (record.status === "waiting") return { ok: false, error: "waiting" };
  const r = goPlay(record.match, side, point, deps.now);
  if (!r.ok) {
    if (r.error === "ended" && record.status === "playing") await goGet(owner, id, deps);
    return { ok: false, error: r.error };
  }
  const saved = await commit(record, machineReply(r.match, record.ai, deps), deps);
  return saved ? { ok: true, view: view(saved.record, side, deps.now, saved.gold) } : { ok: false, error: "conflict" };
}

/** Bắt đầu ván đấu sứ quân có thưởng. Người chơi cầm Trắng thì máy (Đen) đi trước ngay. */
export async function goStartAi(
  owner: string,
  opts: { level: unknown; rival: unknown; human: unknown; size: unknown; mode: unknown; element: unknown; rivalElement: unknown },
  deps: GoDeps,
): Promise<GoApiResult> {
  const level = LEVELS.find((l) => l === opts.level);
  const human = opts.human === BLACK ? BLACK : opts.human === WHITE ? WHITE : null;
  const mode = opts.mode === "full" || opts.mode === "capture" ? opts.mode : null;
  if (!level || !human || !mode || !isBoardSize(opts.size) || !isElement(opts.element) || !isElement(opts.rivalElement)) return { ok: false, error: "badRequest" };
  if (typeof opts.rival !== "string" || opts.rival.length === 0 || opts.rival.length > 64) return { ok: false, error: "badRequest" };
  const ai: GoAi = { level, rival: opts.rival, human };
  const name = await deps.nameOf(owner);
  let match = newGoMatch({ size: opts.size, mode, elements: pairElements(human, opts.element, opts.rivalElement), clockMs: 0, startedAt: deps.now });
  match = machineReply(match, ai, deps);
  const record: GoRecord = {
    id: deps.newId(),
    ownerId: owner,
    code: "",
    access: "locked",
    black: human === BLACK ? owner : "",
    white: human === WHITE ? owner : null,
    blackName: human === BLACK ? name : "",
    whiteName: human === WHITE ? name : "",
    status: match.result ? "ended" : "playing",
    match,
    seq: 0,
    ai,
    reward: null,
    rewardDay: null,
    createdAt: deps.now,
    updatedAt: deps.now,
  };
  if (!(await deps.store.create(record))) return { ok: false, error: "conflict" };
  return { ok: true, view: view(record, human, deps.now) };
}

/** Đầu hàng. Chủ phòng đầu hàng khi chưa ai vào thì là hủy phòng; `onlyWaiting` là lệnh hủy phòng, vừa có người vào thì không tính thua. */
export async function goResignMatch(owner: string, id: unknown, deps: GoDeps, onlyWaiting = false): Promise<GoApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, side } = got;
  if (onlyWaiting && record.status === "playing") return { ok: false, error: "started" };
  if (record.status === "ended") return { ok: false, error: "ended" };
  if (record.status === "waiting") {
    const closed: GoRecord = { ...record, status: "ended", seq: record.seq + 1, updatedAt: deps.now };
    if (!(await deps.store.save(closed, record.seq))) return { ok: false, error: "conflict" };
    return { ok: true, view: view(closed, side, deps.now) };
  }
  const r = goResign(record.match, side, deps.now);
  if (!r.ok) return { ok: false, error: r.error };
  const saved = await commit(record, r.match, deps);
  return saved ? { ok: true, view: view(saved.record, side, deps.now, saved.gold) } : { ok: false, error: "conflict" };
}
