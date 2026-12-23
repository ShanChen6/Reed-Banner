// Điền Trang Ký trên server (Shan chốt 27/11/2026): server làm trọng tài, mọi lệnh qua src/core/dien-trang-ky để kiểm luật,
// xúc xắc xác định theo seed lưu trong ván. Hai cách chơi:
// - Đấu sứ quân: một người với 1–3 sứ quân máy; máy đi ngay trong request của người chơi.
// - Phòng mã: chủ phòng mở phòng 2–4 ghế, người khác vào bằng mã, chủ phòng thêm sứ quân máy vào ghế trống rồi khai cuộc.
//   Mỗi quyết định có DTK_TURN_MS; quá giờ thì máy đi thay một bước theo timeoutAction (chỉ đổ và đi, không mua bán),
//   quá giờ AWAY_AFTER lần liền thì cứ thế đi thay tới khi người đó ra lệnh lại.
// - Phòng công khai hiện trong danh sách; phòng khóa vào bằng mã; Tìm trận vào phòng đang chờ, không có thì mở phòng "quick":
//   đủ bốn người thì tự khai cuộc, quá QUICK_BOT_AFTER_MS thì sứ quân máy lấp ghế trống rồi khai cuộc (Shan 23/12/2026).
// Thưởng (Shan chốt): vàng theo thứ hạng trong ván, không có xếp hạng mùa. Mỗi tài khoản tối đa DTK_REWARDS_PER_DAY ván có
// vàng mỗi ngày (giờ Việt Nam). Ván cùng máy chạy ở trình duyệt, không có thưởng.
// Mọi lần ghi kèm điều kiện seq: hai request cùng lúc thì một bên báo `conflict`.

import { ELEMENTS, type Element } from "@/core/battle/elements";
import { WARLORD_ENCOUNTERS } from "@/core/campaign/warlords";
import {
  BOARD_SIZE,
  DTK_GOLD,
  DTK_REWARDS_PER_DAY,
  LORD_STYLE,
  MAX_PLAYERS,
  MIN_PLAYERS,
  act,
  aliveSeats,
  DTK_TURN_MS,
  OPENING_MS,
  showMs,
  chooseAction,
  timeoutAction,
  concludeByAssets,
  newDtk,
  randomFreeColor,
  seatOrder,
  resign,
  type DtkAction,
  type DtkState,
  freeColor,
  isDtkColor,
  type DtkColor,
} from "@/core/dien-trang-ky";
import { createRng } from "@/core/rng";
import { QUICK_BOT_AFTER_MS, ROOM_LIVE_MS, ROOM_LIST_MAX, ROOM_SEEN_EVERY_MS, parseRoomAccess, type OpenRoom, type RoomAccess } from "@/core/rooms";
import { vnDay } from "@/core/vnTime";
import { updateProfile, type ProfileStore } from "./profiles";

export type DtkStatus = "waiting" | "playing" | "ended";
export type DtkKind = "ai" | "room";

export interface DtkSeatInfo {
  /** Tài khoản người ngồi; null là máy. */
  readonly account: string | null;
  readonly name: string;
  readonly element: Element;
  /** Id sứ quân khi máy ngồi. */
  readonly bot: string | null;
  /** Màu nhà; mỗi phòng mỗi màu một ghế. Phòng lưu trước khi có màu thì thiếu. */
  readonly color?: DtkColor;
}

export interface DtkRecord {
  readonly id: string;
  readonly ownerId: string;
  /** Mã phòng, chỉ tìm được khi còn chờ; "" khi đấu sứ quân. */
  readonly code: string;
  /** Phòng công khai, phòng khóa hay phòng của Tìm trận; đấu sứ quân thì "locked". */
  readonly access: RoomAccess;
  readonly kind: DtkKind;
  readonly status: DtkStatus;
  readonly seats: readonly DtkSeatInfo[];
  readonly state: DtkState | null;
  readonly seq: number;
  /** Lúc quyết định hiện tại bắt đầu (đếm giờ phòng mã). */
  readonly turnStartedAt: number;
  /** Số lần quá giờ liền của từng ghế. */
  readonly idle: readonly number[];
  /** Vàng đã cộng theo tài khoản khi xong ván; null là chưa xét. */
  readonly rewards: Readonly<Record<string, number>> | null;
  readonly rewardDay: string | null;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export interface DtkStore {
  create(r: DtkRecord): Promise<boolean>;
  get(id: string): Promise<DtkRecord | null>;
  findWaiting(code: string): Promise<DtkRecord | null>;
  /** Phòng công khai và phòng Tìm trận còn người chờ (cập nhật từ `since` trở đi), phòng cũ trước. */
  listOpen(since: number): Promise<DtkRecord[]>;
  save(r: DtkRecord, expectedSeq: number): Promise<boolean>;
  /** Số ván có vàng (> 0) của tài khoản trong ngày. */
  rewardsOn(ownerId: string, day: string): Promise<number>;
  /** Ghi vàng từng tài khoản của một ván (để đếm giới hạn ngày). */
  addRewards(matchId: string, day: string, rewards: Readonly<Record<string, number>>): Promise<void>;
}

export class MemoryDtkStore implements DtkStore {
  private readonly rows = new Map<string, DtkRecord>();
  private readonly paid: { matchId: string; ownerId: string; day: string; gold: number }[] = [];

  async create(r: DtkRecord): Promise<boolean> {
    if (this.rows.has(r.id)) return false;
    this.rows.set(r.id, structuredClone(r));
    return true;
  }

  async get(id: string): Promise<DtkRecord | null> {
    const r = this.rows.get(id);
    return r ? structuredClone(r) : null;
  }

  async findWaiting(code: string): Promise<DtkRecord | null> {
    for (const r of this.rows.values()) if (r.code === code && r.status === "waiting") return structuredClone(r);
    return null;
  }

  async listOpen(since: number): Promise<DtkRecord[]> {
    return [...this.rows.values()]
      .filter((r) => r.status === "waiting" && r.access !== "locked" && r.updatedAt >= since)
      .sort((a, b) => a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1))
      .slice(0, ROOM_LIST_MAX)
      .map((r) => structuredClone(r));
  }

  async save(r: DtkRecord, expectedSeq: number): Promise<boolean> {
    const cur = this.rows.get(r.id);
    if (!cur || cur.seq !== expectedSeq) return false;
    this.rows.set(r.id, structuredClone(r));
    return true;
  }

  async rewardsOn(ownerId: string, day: string): Promise<number> {
    return this.paid.filter((p) => p.ownerId === ownerId && p.day === day && p.gold > 0).length;
  }

  async addRewards(matchId: string, day: string, rewards: Readonly<Record<string, number>>): Promise<void> {
    for (const [ownerId, gold] of Object.entries(rewards)) {
      if (!this.paid.some((p) => p.matchId === matchId && p.ownerId === ownerId)) this.paid.push({ matchId, ownerId, day, gold });
    }
  }
}

export const DTK_ROOM_TTL_MS = 30 * 60_000;
/** Quá giờ chừng này lần liền thì máy đi thay luôn. */
const AWAY_AFTER = 2;
/** Chốt an toàn số bước máy đi trong một request. */
const BOT_STEPS = 4000;

export const DTK_RIVALS = WARLORD_ENCOUNTERS.filter((w) => w.id in LORD_STYLE).map((w) => ({ id: w.id, name: w.foes[0]!.name, element: w.foes[0]!.element }));

export interface DtkDeps {
  readonly store: DtkStore;
  readonly profiles: ProfileStore;
  readonly now: number;
  readonly newId: () => string;
  readonly newCode: () => string;
  readonly newSeed: () => number;
  readonly nameOf: (ownerId: string) => Promise<string>;
}

export type DtkApiError = "notFound" | "notMember" | "badRequest" | "notHost" | "full" | "started" | "conflict" | "ended" | "notYourTurn" | "illegal" | "waiting" | "colorTaken";

export interface DtkView {
  readonly id: string;
  readonly kind: DtkKind;
  readonly status: DtkStatus;
  readonly code: string | null;
  readonly access: RoomAccess;
  /** Đã chờ khai cuộc bao lâu; chỉ có khi còn chờ. */
  readonly waitedMs: number | null;
  readonly host: boolean;
  /** Ghế của người xem. */
  readonly you: number;
  readonly seats: readonly { readonly name: string; readonly element: Element; readonly bot: string | null; readonly human: boolean; readonly color: DtkColor }[];
  readonly state: DtkState | null;
  readonly seq: number;
  /** Phòng mã: thời gian còn lại của quyết định hiện tại tại `serverNow`; null khi không đếm giờ. */
  readonly turnLeftMs: number | null;
  /** Vàng người xem nhận ở ván này (null: chưa xong hoặc không có). */
  readonly reward: number | null;
  /** Đã đủ số ván có vàng hôm nay nên hạng này không có vàng. */
  readonly rewardCapped: boolean;
  readonly gold?: number;
  readonly serverNow: number;
}

export type DtkApiResult = { readonly ok: true; readonly view: DtkView } | { readonly ok: false; readonly error: DtkApiError };

const isElement = (v: unknown): v is Element => typeof v === "string" && (ELEMENTS as readonly string[]).includes(v);
const seatOf = (r: DtkRecord, owner: string): number => (owner ? r.seats.findIndex((s) => s.account === owner) : -1);
/** Ghế kèm màu: phòng cũ chưa lưu màu thì lấp màu trống. */
function seatsWithColor(seats: readonly DtkSeatInfo[]): DtkSeatInfo[] {
  const out: DtkSeatInfo[] = [];
  for (const s of seats) out.push({ ...s, color: s.color && !out.some((o) => o.color === s.color) ? s.color : freeColor([...out.map((o) => o.color), ...seats.map((x) => x.color)]) });
  return out;
}
const coreSeats = (seats: readonly DtkSeatInfo[]) => seatsWithColor(seats).map(({ name, element, bot, color }) => ({ name, element, bot, color }));

function view(r: DtkRecord, you: number, now: number, gold?: number): DtkView {
  const account = r.seats[you]?.account ?? "";
  const reward = r.rewards ? (r.rewards[account] ?? 0) : null;
  const rank = r.state?.ranking?.indexOf(you) ?? -1;
  const due = r.state ? (DTK_GOLD[r.seats.length]?.[rank] ?? 0) : 0;
  const timed = r.kind === "room" && r.status === "playing" && r.state !== null && r.seats[r.state.turn]?.account !== null;
  return {
    id: r.id,
    kind: r.kind,
    status: r.status,
    code: r.status === "waiting" && r.access !== "quick" ? r.code : null,
    access: r.access,
    waitedMs: r.status === "waiting" ? now - r.createdAt : null,
    host: r.ownerId === account,
    you,
    seats: seatsWithColor(r.seats).map((s) => ({ name: s.name, element: s.element, bot: s.bot, human: s.account !== null, color: s.color! })),
    state: r.state,
    seq: r.seq,
    turnLeftMs: timed ? Math.min(DTK_TURN_MS, Math.max(0, DTK_TURN_MS - (now - r.turnStartedAt))) : null,
    reward: reward && reward > 0 ? reward : null,
    rewardCapped: reward === 0 && due > 0,
    ...(gold === undefined ? {} : { gold }),
    serverNow: now,
  };
}

/** Ghế máy hoặc người đã vắng thì máy đi; dừng khi tới lượt người thật phải quyết. Hết người thật thì chốt ván. */
function runMachines(r: DtkRecord, state: DtkState, idle: readonly number[]): DtkState {
  let s = state;
  for (let i = 0; i < BOT_STEPS && s.phase.k !== "ended"; i++) {
    const humansLeft = aliveSeats(s).some((seat) => r.seats[seat]!.account !== null);
    if (!humansLeft) return concludeByAssets(s);
    const seat = s.turn;
    const info = r.seats[seat]!;
    if (info.account !== null && (idle[seat] ?? 0) < AWAY_AFTER) return s;
    const next = act(s, seat, info.account === null ? chooseAction(s) : timeoutAction(s));
    if (!next.ok) return s;
    s = next.state;
  }
  return s.phase.k === "ended" ? s : concludeByAssets(s);
}

/** Ghi bản mới; xong ván thì chia vàng theo hạng (có giới hạn ngày) rồi cộng vào hồ sơ. */
async function commit(prev: DtkRecord, next: Omit<DtkRecord, "seq" | "updatedAt">, deps: DtkDeps, viewer: string): Promise<{ record: DtkRecord; gold?: number } | null> {
  let rewards = next.rewards;
  let rewardDay = next.rewardDay;
  const ended = next.state?.phase.k === "ended";
  if (ended && rewards === null && next.state) {
    const day = vnDay(deps.now);
    const table = DTK_GOLD[next.seats.length] ?? [];
    const out: Record<string, number> = {};
    for (const [seat, info] of next.seats.entries()) {
      if (!info.account) continue;
      const due = table[next.state.ranking!.indexOf(seat)] ?? 0;
      out[info.account] = due > 0 && (await deps.store.rewardsOn(info.account, day)) < DTK_REWARDS_PER_DAY ? due : 0;
    }
    rewards = out;
    rewardDay = day;
  }
  const record: DtkRecord = { ...next, status: ended ? "ended" : next.status, rewards, rewardDay, seq: prev.seq + 1, updatedAt: deps.now };
  if (!(await deps.store.save(record, prev.seq))) return null;
  if (!rewards || prev.rewards !== null) return { record };
  await deps.store.addRewards(record.id, rewardDay!, rewards);
  let gold: number | undefined;
  for (const [account, amount] of Object.entries(rewards)) {
    if (amount <= 0) continue;
    const paid = await updateProfile(deps.profiles, account, (p) => ({ ok: true, profile: { ...p, gold: p.gold + amount } }), deps.now);
    if (paid.ok && account === viewer) gold = paid.stored.profile.gold;
  }
  return { record, ...(gold === undefined ? {} : { gold }) };
}

async function load(owner: string, id: unknown, deps: DtkDeps): Promise<{ record: DtkRecord; seat: number } | DtkApiError> {
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return "badRequest";
  const record = await deps.store.get(id);
  if (!record) return "notFound";
  const seat = seatOf(record, owner);
  return seat >= 0 ? { record, seat } : "notMember";
}

async function saved(owner: string, prev: DtkRecord, next: Omit<DtkRecord, "seq" | "updatedAt">, deps: DtkDeps): Promise<DtkApiResult> {
  const done = await commit(prev, next, deps, owner);
  if (!done) return { ok: false, error: "conflict" };
  return { ok: true, view: view(done.record, seatOf(done.record, owner), deps.now, done.gold) };
}

/** Ghế máy: giữ đúng hệ của sứ quân, lấy màu nhà còn trống. */
function botSeat(id: unknown, taken: readonly (DtkColor | undefined)[]): DtkSeatInfo | null {
  const rival = DTK_RIVALS.find((r) => r.id === id);
  if (!rival) return null;
  return { account: null, name: rival.name, element: rival.element, bot: rival.id, color: freeColor(taken) };
}

const optColor = (v: unknown): DtkColor | undefined | false => (v === undefined || v === null ? undefined : isDtkColor(v) ? v : false);

/** Đấu sứ quân: người chơi ngồi ghế đầu, 1–3 sứ quân máy. */
export async function dtkStartAi(owner: string, opts: { element: unknown; rivals: unknown; color?: unknown }, deps: DtkDeps): Promise<DtkApiResult> {
  const color = optColor(opts.color);
  if (!isElement(opts.element) || !Array.isArray(opts.rivals) || color === false) return { ok: false, error: "badRequest" };
  const ids = opts.rivals as unknown[];
  if (ids.length < MIN_PLAYERS - 1 || ids.length > MAX_PLAYERS - 1 || new Set(ids).size !== ids.length) return { ok: false, error: "badRequest" };
  const seats: DtkSeatInfo[] = [{ account: owner, name: await deps.nameOf(owner), element: opts.element, bot: null, color: freeColor([], color) }];
  for (const id of ids) {
    const s = botSeat(id, seats.map((x) => x.color));
    if (!s) return { ok: false, error: "badRequest" };
    seats.push(s);
  }
  const seed = deps.newSeed();
  const ordered = seatOrder(seats.length, seed).map((i) => seats[i]!);
  const state = newDtk({ seats: coreSeats(ordered), seed });
  const record: DtkRecord = {
    id: deps.newId(),
    ownerId: owner,
    code: "",
    access: "locked",
    kind: "ai",
    status: "playing",
    seats: ordered,
    state,
    seq: 0,
    turnStartedAt: deps.now,
    idle: ordered.map(() => 0),
    rewards: null,
    rewardDay: null,
    createdAt: deps.now,
    updatedAt: deps.now,
  };
  // Máy bốc được lượt đầu thì đi luôn tới lượt người.
  const ready: DtkRecord = { ...record, state: runMachines(record, state, record.idle) };
  if (!(await deps.store.create(ready))) return { ok: false, error: "conflict" };
  return { ok: true, view: view(ready, seatOf(ready, owner), deps.now) };
}

/** Mở phòng mã: chủ phòng ngồi ghế đầu. Màu nhà chia ngẫu nhiên lúc vào phòng và không đổi (Shan 14/12/2026). */
export async function dtkHost(owner: string, opts: { element: unknown; access?: unknown }, deps: DtkDeps): Promise<DtkApiResult> {
  return openRoom(owner, opts, parseRoomAccess(opts.access), deps);
}

async function openRoom(owner: string, opts: { element: unknown }, access: RoomAccess, deps: DtkDeps): Promise<DtkApiResult> {
  if (!isElement(opts.element)) return { ok: false, error: "badRequest" };
  const name = await deps.nameOf(owner);
  for (let i = 0; i < 5; i++) {
    const code = deps.newCode();
    if (await deps.store.findWaiting(code)) continue;
    const record: DtkRecord = {
      id: deps.newId(),
      ownerId: owner,
      code,
      access,
      kind: "room",
      status: "waiting",
      seats: [{ account: owner, name, element: opts.element, bot: null, color: randomFreeColor([], deps.newSeed()) }],
      state: null,
      seq: 0,
      turnStartedAt: deps.now,
      idle: [0],
      rewards: null,
      rewardDay: null,
      createdAt: deps.now,
      updatedAt: deps.now,
    };
    if (await deps.store.create(record)) return { ok: true, view: view(record, 0, deps.now) };
  }
  return { ok: false, error: "conflict" };
}

/** Vào phòng bằng mã. */
export async function dtkJoin(owner: string, code: string, opts: { element: unknown }, deps: DtkDeps): Promise<DtkApiResult> {
  if (!isElement(opts.element)) return { ok: false, error: "badRequest" };
  const room = await deps.store.findWaiting(code);
  if (!room || room.access === "quick" || deps.now - room.createdAt > DTK_ROOM_TTL_MS) return { ok: false, error: "notFound" };
  return enter(owner, room, opts.element, deps);
}

/** Vào một phòng công khai trong danh sách; phòng khóa phải có mã, phòng Tìm trận chỉ vào qua Tìm trận. */
export async function dtkEnter(owner: string, id: unknown, opts: { element: unknown }, deps: DtkDeps): Promise<DtkApiResult> {
  if (!isElement(opts.element) || typeof id !== "string" || id.length === 0 || id.length > 64) return { ok: false, error: "badRequest" };
  const room = await deps.store.get(id);
  if (!room || room.access !== "public") return { ok: false, error: "notFound" };
  return enter(owner, room, opts.element, deps);
}

/** Ngồi vào ghế trống. Phòng Tìm trận đủ người thì khai cuộc luôn. Có request khác ghi trước thì đọc lại rồi thử tiếp. */
async function enter(owner: string, room: DtkRecord, element: Element, deps: DtkDeps): Promise<DtkApiResult> {
  const name = await deps.nameOf(owner);
  let cur: DtkRecord | null = room;
  for (let i = 0; i < 3 && cur?.status === "waiting" && deps.now - cur.createdAt <= DTK_ROOM_TTL_MS; i++) {
    const mine = seatOf(cur, owner);
    if (mine >= 0) return { ok: true, view: view(cur, mine, deps.now) };
    if (cur.seats.length >= MAX_PLAYERS) return { ok: false, error: "full" };
    const taken = seatsWithColor(cur.seats).map((s) => s.color);
    const seat: DtkSeatInfo = { account: owner, name, element, bot: null, color: randomFreeColor(taken, deps.newSeed()) };
    const next: DtkRecord = { ...cur, seats: [...cur.seats, seat], idle: [...cur.idle, 0] };
    const r = await saved(owner, cur, cur.access === "quick" && next.seats.length >= MAX_PLAYERS ? opened(next, deps) : next, deps);
    if (r.ok || r.error !== "conflict") return r;
    cur = await deps.store.get(room.id);
  }
  return { ok: false, error: "started" };
}

const openRooms = async (owner: string, deps: DtkDeps): Promise<DtkRecord[]> =>
  (await deps.store.listOpen(deps.now - ROOM_LIVE_MS)).filter((r) => seatOf(r, owner) < 0 && r.seats.length < MAX_PLAYERS && deps.now - r.createdAt <= DTK_ROOM_TTL_MS);

/** Phòng đang chờ trong danh sách. */
export interface DtkOpenRoom extends OpenRoom {
  /** Số ghế sứ quân máy trong phòng. */
  readonly bots: number;
}

/** Danh sách phòng công khai còn ghế (trừ phòng mình đang ngồi). */
export async function dtkRooms(owner: string, deps: DtkDeps): Promise<DtkOpenRoom[]> {
  return (await openRooms(owner, deps))
    .filter((r) => r.access === "public")
    .map((r) => ({
      id: r.id,
      host: r.seats.find((s) => s.account === r.ownerId)?.name ?? "",
      waitedMs: deps.now - r.createdAt,
      seats: [r.seats.length, MAX_PLAYERS],
      bots: r.seats.filter((s) => s.account === null).length,
    }));
}

/** Tìm trận: ngồi cùng người cũng đang Tìm trận trước, rồi tới phòng công khai chờ lâu nhất. Không có ai thì mở phòng chờ. */
export async function dtkFind(owner: string, opts: { element: unknown }, deps: DtkDeps): Promise<DtkApiResult> {
  if (!isElement(opts.element)) return { ok: false, error: "badRequest" };
  const rooms = await openRooms(owner, deps);
  for (const room of [...rooms.filter((r) => r.access === "quick"), ...rooms.filter((r) => r.access === "public")]) {
    const r = await enter(owner, room, opts.element, deps);
    if (r.ok) return r;
  }
  return openRoom(owner, opts, "quick", deps);
}

/** Sứ quân máy lấp ghế trống của phòng Tìm trận, bốc ngẫu nhiên. */
function withMachines(record: DtkRecord, deps: DtkDeps): DtkRecord {
  const rng = createRng(deps.newSeed() >>> 0 || 1);
  const seats = seatsWithColor(record.seats);
  const pool = DTK_RIVALS.filter((r) => !seats.some((s) => s.bot === r.id));
  while (seats.length < MAX_PLAYERS && pool.length > 0) {
    const [pick] = pool.splice(rng.int(0, pool.length - 1), 1);
    seats.push(botSeat(pick!.id, seats.map((s) => s.color)) as DtkSeatInfo & { color: DtkColor });
  }
  return { ...record, seats, idle: seats.map(() => 0) };
}

/** Khai cuộc: xáo ghế để người đi trước và thứ tự lượt ngẫu nhiên (Shan 14/12/2026). Ghế tìm theo tài khoản nên an toàn. */
function opened(record: DtkRecord, deps: DtkDeps): DtkRecord {
  const seed = deps.newSeed();
  const seats = seatOrder(record.seats.length, seed).map((i) => record.seats[i]!);
  const state = newDtk({ seats: coreSeats(seats), seed });
  const next: DtkRecord = { ...record, seats, status: "playing", state, idle: seats.map(() => 0) };
  const moved = runMachines(next, state, next.idle);
  return { ...next, state: moved, turnStartedAt: deps.now + OPENING_MS + showMs(moved.log, 0) };
}

/**
 * Người trong phòng hỏi phòng đang chờ. Phòng quá hạn thì đóng. Phòng Tìm trận còn một mình thì gộp với phòng mở trước hoặc
 * phòng công khai; chờ đủ QUICK_BOT_AFTER_MS thì máy lấp ghế và khai cuộc. Còn lại thì ghi tín hiệu còn chờ.
 */
async function waitingTick(owner: string, record: DtkRecord, seat: number, deps: DtkDeps): Promise<DtkApiResult> {
  const waited = deps.now - record.createdAt;
  const write = async (next: DtkRecord): Promise<DtkApiResult> => {
    const r = await saved(owner, record, next, deps);
    if (r.ok || r.error !== "conflict") return r;
    const latest = await deps.store.get(record.id);
    const at = latest ? seatOf(latest, owner) : -1;
    return latest && at >= 0 ? { ok: true, view: view(latest, at, deps.now) } : { ok: false, error: "notFound" };
  };
  if (waited > DTK_ROOM_TTL_MS) return write({ ...record, status: "ended" });
  if (record.access === "quick") {
    const alone = record.seats.length === 1;
    if (alone && (await openRooms(owner, deps)).some((r) => r.access === "public" || r.createdAt < record.createdAt || (r.createdAt === record.createdAt && r.id < record.id))) {
      const closed = await write({ ...record, status: "ended" });
      if (!closed.ok || closed.view.status !== "ended") return closed;
      return dtkFind(owner, { element: record.seats[0]!.element }, deps);
    }
    if (waited >= QUICK_BOT_AFTER_MS) return write(opened(withMachines(record, deps), deps));
  }
  // Phòng công khai chỉ còn hiện khi chủ phòng còn đó, vì chỉ chủ phòng khai cuộc được.
  const counts = record.access === "quick" || record.ownerId === owner;
  if (!counts || deps.now - record.updatedAt < ROOM_SEEN_EVERY_MS) return { ok: true, view: view(record, seat, deps.now) };
  return write(record);
}

/** Chủ phòng thêm sứ quân máy vào ghế trống. */
export async function dtkAddBot(owner: string, id: unknown, rival: unknown, deps: DtkDeps): Promise<DtkApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record } = got;
  if (record.status !== "waiting") return { ok: false, error: "started" };
  if (record.ownerId !== owner) return { ok: false, error: "notHost" };
  if (record.seats.length >= MAX_PLAYERS) return { ok: false, error: "full" };
  if (record.seats.some((s) => s.bot === rival)) return { ok: false, error: "badRequest" };
  const seat = botSeat(rival, seatsWithColor(record.seats).map((s) => s.color));
  if (!seat) return { ok: false, error: "badRequest" };
  return saved(owner, record, { ...record, seats: [...record.seats, seat], idle: [...record.idle, 0] }, deps);
}

/** Chủ phòng mời một ghế ra (máy hoặc người), trừ ghế chủ phòng. Người trong phòng tự rời bằng `dtkResign`. */
export async function dtkRemoveSeat(owner: string, id: unknown, index: unknown, deps: DtkDeps): Promise<DtkApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record } = got;
  if (record.status !== "waiting") return { ok: false, error: "started" };
  if (record.ownerId !== owner) return { ok: false, error: "notHost" };
  if (typeof index !== "number" || !Number.isInteger(index) || index <= 0 || index >= record.seats.length) return { ok: false, error: "badRequest" };
  return saved(owner, record, { ...record, seats: record.seats.filter((_, i) => i !== index), idle: record.idle.filter((_, i) => i !== index) }, deps);
}

/** Người trong phòng chờ đổi màu nhà của mình; màu ghế khác đang giữ thì không lấy được (Shan 14/12/2026: vào phòng nhận màu ngẫu nhiên, đổi được nhưng không trùng). */
export async function dtkSetColor(owner: string, id: unknown, color: unknown, deps: DtkDeps): Promise<DtkApiResult> {
  if (!isDtkColor(color)) return { ok: false, error: "badRequest" };
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, seat } = got;
  if (record.status !== "waiting") return { ok: false, error: "started" };
  const seats = seatsWithColor(record.seats);
  if (seats.some((s, i) => i !== seat && s.color === color)) return { ok: false, error: "colorTaken" };
  return saved(owner, record, { ...record, seats: seats.map((s, i) => (i === seat ? { ...s, color } : s)) }, deps);
}

export async function dtkStart(owner: string, id: unknown, deps: DtkDeps): Promise<DtkApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record } = got;
  if (record.status !== "waiting") return { ok: false, error: "started" };
  if (record.ownerId !== owner) return { ok: false, error: "notHost" };
  if (record.seats.length < MIN_PLAYERS) return { ok: false, error: "waiting" };
  return saved(owner, record, opened(record, deps), deps);
}

/** Giờ của quyết định kế tiếp chỉ bắt đầu sau khi màn chơi diễn xong các việc vừa xảy ra. */
const nextTurnAt = (next: DtkState, prev: DtkState, deps: DtkDeps): number => deps.now + showMs(next.log, prev.evSeq);

/** Xem ván. Phòng mã: quyết định quá giờ thì máy đi thay. */
export async function dtkGet(owner: string, id: unknown, deps: DtkDeps): Promise<DtkApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, seat } = got;
  if (record.status === "waiting") return waitingTick(owner, record, seat, deps);
  const s = record.state;
  if (record.kind !== "room" || record.status !== "playing" || !s || s.phase.k === "ended") return { ok: true, view: view(record, seat, deps.now) };
  const turnSeat = s.turn;
  if (record.seats[turnSeat]!.account === null || deps.now - record.turnStartedAt < DTK_TURN_MS) return { ok: true, view: view(record, seat, deps.now) };
  const idle = record.idle.map((n, i) => (i === turnSeat ? n + 1 : n));
  const step = act(s, turnSeat, timeoutAction(s));
  const state = runMachines(record, step.ok ? step.state : s, idle);
  const r = await saved(owner, record, { ...record, state, idle, turnStartedAt: nextTurnAt(state, s, deps) }, deps);
  if (r.ok || r.error !== "conflict") return r;
  const latest = await deps.store.get(record.id);
  return latest ? { ok: true, view: view(latest, seat, deps.now) } : { ok: false, error: "notFound" };
}

/** Đọc lệnh từ body; lệnh lạ trả null. */
export function parseDtkAction(v: unknown): DtkAction | null {
  if (!v || typeof v !== "object") return null;
  const a = v as Record<string, unknown>;
  const int = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x < 64 ? x : null);
  switch (a.t) {
    case "roll":
    case "pay":
    case "buyout":
    case "bail":
    case "skip":
    case "bankrupt":
      return { t: a.t };
    case "buy":
    case "build": {
      const level = int(a.level);
      return level === null ? null : { t: a.t, level };
    }
    case "pick": {
      const tile = int(a.tile);
      return tile === null ? null : { t: a.t, tile };
    }
    case "sell": {
      if (!Array.isArray(a.tiles) || a.tiles.length === 0 || a.tiles.length > BOARD_SIZE) return null;
      const tiles = a.tiles.map(int);
      return tiles.every((t): t is number => t !== null) ? { t: a.t, tiles } : null;
    }
    default:
      return null;
  }
}

export async function dtkAct(owner: string, id: unknown, action: DtkAction, deps: DtkDeps): Promise<DtkApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, seat } = got;
  if (record.status === "waiting" || !record.state) return { ok: false, error: "waiting" };
  if (record.status === "ended") return { ok: false, error: "ended" };
  const r = act(record.state, seat, action);
  if (!r.ok) return { ok: false, error: r.error };
  const idle = record.idle.map((n, i) => (i === seat ? 0 : n));
  const state = runMachines(record, r.state, idle);
  return saved(owner, record, { ...record, state, idle, turnStartedAt: nextTurnAt(state, record.state, deps) }, deps);
}

/**
 * Rời ván. Phòng chờ: chủ phòng rời là đóng phòng, người khác rời là trả ghế. Đang chơi: như phá sản, đất về trống,
 * hạng theo lúc rời.
 */
export async function dtkResign(owner: string, id: unknown, deps: DtkDeps, onlyWaiting = false): Promise<DtkApiResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, seat } = got;
  if (onlyWaiting && record.status === "playing") return { ok: false, error: "started" };
  if (record.status === "ended") return { ok: false, error: "ended" };
  if (record.status === "waiting" || !record.state) {
    // Phòng Tìm trận không có chủ thật: người mở rời thì người kế tiếp giữ phòng.
    const heir = record.access === "quick" ? record.seats.find((s) => s.account !== null && s.account !== owner)?.account : null;
    if (record.ownerId === owner && !heir) return saved(owner, record, { ...record, status: "ended" }, deps);
    const next = { ...record, ownerId: record.ownerId === owner ? heir! : record.ownerId, seats: record.seats.filter((_, i) => i !== seat), idle: record.idle.filter((_, i) => i !== seat) };
    const done = await commit(record, next, deps, owner);
    if (!done) return { ok: false, error: "conflict" };
    // Người vừa rời không còn ghế: trả bản xem phòng đã đóng với họ.
    return { ok: true, view: { ...view(done.record, 0, deps.now), status: "ended", you: -1, host: false } };
  }
  const r = resign(record.state, seat);
  if (!r.ok) return { ok: false, error: r.error };
  const state = runMachines(record, r.state, record.idle);
  return saved(owner, record, { ...record, state, turnStartedAt: nextTurnAt(state, record.state, deps) }, deps);
}
