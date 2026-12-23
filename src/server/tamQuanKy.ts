// Tam Quân Kỳ trên server (Shan chốt 23/11/2026, "Server làm trọng tài"): mọi nước đi của ván có thưởng và ván online đều qua đây,
// server kiểm luật và đồng hồ (src/core/tam-quan-ky/match.ts) rồi mới lưu. Luật ở docs/02-game-modes/tam-quan-ky/gdd.md.
// - Đấu sứ quân có thưởng: máy tính nước ngay trong request của người chơi. Thắng được vàng theo độ khó, tối đa
//   TQK_REWARDS_PER_DAY ván có thưởng mỗi ngày (giờ Việt Nam). Không có đi lại.
// - Online 1vs1: phòng công khai (hiện trong danh sách), phòng khóa (vào bằng mã), hoặc Tìm trận (vào phòng công khai chờ lâu
//   nhất, không có thì mở phòng "quick"; thắng ván Tìm trận có TQK_FIND_GOLD; quá QUICK_BOT_AFTER_MS thì sứ quân máy vào thay, ván thành đấu sứ quân có thưởng).
//   Đủ hai người mới bốc phe, Đỏ đi trước (Shan 23/12/2026). Bắt buộc có đồng hồ; hết giờ xử khi có request tới.
// Mọi lần ghi kèm điều kiện seq như các kho khác: hai request cùng lúc thì một bên báo `conflict` để trình duyệt hỏi lại.

import {
  RED,
  BLUE,
  newTqkMatch,
  tqkMachine,
  tqkPlay,
  tqkPosition,
  tqkResign,
  tqkSettle,
  tqkTimeLeft,
  TQK_ONLINE_CLOCKS,
  type Color,
  type Level,
  type Move,
  type Position,
  type Result,
  type TqkMatch,
  type TqkMatchMode,
} from "@/core/tam-quan-ky";
import { WARLORD_ENCOUNTERS } from "@/core/campaign/warlords";
import { QUICK_BOT_AFTER_MS, ROOM_LIVE_MS, ROOM_LIST_MAX, ROOM_SEEN_EVERY_MS, parseRoomAccess, type OpenRoom, type RoomAccess } from "@/core/rooms";
import { vnDay } from "@/core/vnTime";
import { boardGameCounts, creditBoardGame } from "./boardQuests";
import { updateProfile, type ProfileStore } from "./profiles";

export type TqkStatus = "waiting" | "playing" | "ended";

export interface TqkRecord {
  readonly id: string;
  /** Người tạo ván (đấu sứ quân: người chơi; online: chủ phòng). */
  readonly ownerId: string;
  /** Mã phòng online; null khi đấu sứ quân. */
  readonly code: string | null;
  /** Phòng công khai, phòng khóa hay phòng của Tìm trận; đấu sứ quân thì "locked". */
  readonly access: RoomAccess;
  readonly red: string | null;
  readonly blue: string | null;
  readonly redName: string;
  readonly blueName: string;
  readonly status: TqkStatus;
  readonly match: TqkMatch;
  readonly seq: number;
  /** Vàng đã cộng khi thắng sứ quân; null là chưa xét (hoặc không có thưởng). */
  readonly reward: number | null;
  /** Ngày (giờ VN) của ván có thưởng, để đếm giới hạn mỗi ngày. */
  readonly rewardDay: string | null;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export interface TqkStore {
  create(r: TqkRecord): Promise<boolean>;
  get(id: string): Promise<TqkRecord | null>;
  /** Phòng online đang chờ người vào theo mã. */
  findWaiting(code: string): Promise<TqkRecord | null>;
  /** Phòng công khai và phòng Tìm trận còn người chờ (cập nhật từ `since` trở đi), phòng cũ trước. */
  listOpen(since: number): Promise<TqkRecord[]>;
  /** Ghi khi seq đang lưu đúng bằng `expectedSeq`. */
  save(r: TqkRecord, expectedSeq: number): Promise<boolean>;
  /** Số ván đã nhận vàng (vàng > 0) của người chơi trong ngày. */
  rewardsOn(ownerId: string, day: string): Promise<number>;
}

export class MemoryTqkStore implements TqkStore {
  private readonly rows = new Map<string, TqkRecord>();

  async create(r: TqkRecord): Promise<boolean> {
    if (this.rows.has(r.id)) return false;
    this.rows.set(r.id, structuredClone(r));
    return true;
  }

  async get(id: string): Promise<TqkRecord | null> {
    const r = this.rows.get(id);
    return r ? structuredClone(r) : null;
  }

  async findWaiting(code: string): Promise<TqkRecord | null> {
    for (const r of this.rows.values()) if (r.code === code && r.status === "waiting") return structuredClone(r);
    return null;
  }

  async listOpen(since: number): Promise<TqkRecord[]> {
    return [...this.rows.values()]
      .filter((r) => r.status === "waiting" && r.access !== "locked" && r.updatedAt >= since)
      .sort((a, b) => a.createdAt - b.createdAt || (a.id < b.id ? -1 : 1))
      .slice(0, ROOM_LIST_MAX)
      .map((r) => structuredClone(r));
  }

  async save(r: TqkRecord, expectedSeq: number): Promise<boolean> {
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

/** Vàng khi thắng sứ quân theo độ khó. */
export const TQK_GOLD: Readonly<Record<Level, number>> = { easy: 20, medium: 40, hard: 80 };
/** Vàng khi thắng người thật ở ván Tìm trận (Shan chọn 23/12/2026), chung hạn mỗi ngày với đấu sứ quân. Phòng tự mở không có vàng. */
export const TQK_FIND_GOLD = 40;
/** Số ván thắng có vàng mỗi ngày; thắng thêm vẫn ghi nhận nhưng không có vàng. */
export const TQK_REWARDS_PER_DAY = 3;
/** Phòng online chờ quá lâu thì mã hết hạn. */
export const TQK_ROOM_TTL_MS = 30 * 60_000;

export interface TqkDeps {
  readonly store: TqkStore;
  readonly profiles: ProfileStore;
  readonly now: number;
  readonly newId: () => string;
  readonly newCode: () => string;
  readonly nameOf: (ownerId: string) => Promise<string>;
  /** Số ngẫu nhiên trong [0, 1): bốc phe và sứ quân máy. */
  readonly rand: () => number;
  /** Máy chọn nước (server truyền engine thật, test truyền bản nhanh). */
  readonly think: (pos: Position, level: Level) => Move | null;
}

export type TqkError =
  | "notFound"
  | "notMember"
  | "badRequest"
  | "ownRoom"
  | "started"
  | "conflict"
  | "ended"
  | "notYourTurn"
  | "illegal"
  | "waiting";

export interface TqkView {
  readonly id: string;
  readonly mode: TqkMatchMode;
  readonly status: TqkStatus;
  readonly code: string | null;
  readonly access: RoomAccess;
  /** Đã chờ người vào bao lâu; chỉ có khi còn chờ. */
  readonly waitedMs: number | null;
  /** Phe của người xem; phòng còn chờ thì chưa bốc phe, chưa có nghĩa. */
  readonly you: Color;
  readonly names: Readonly<Record<Color, string>>;
  readonly rival: string;
  readonly level: Level | null;
  readonly clockMs: number;
  readonly moves: readonly Move[];
  /** Thời gian còn lại tại `serverNow`. */
  readonly timeLeft: Readonly<Record<Color, number>>;
  readonly result: Result | null;
  readonly seq: number;
  /** Vàng nhận được ở ván này (null: không có thưởng hoặc chưa xong). */
  readonly reward: number | null;
  /** Thắng ván có thưởng nhưng đã đủ số ván có thưởng hôm nay. */
  readonly rewardCapped: boolean;
  /** Vàng hiện có sau khi cộng thưởng (để header cập nhật); chỉ có ở request cộng thưởng. */
  readonly gold?: number;
  readonly serverNow: number;
}

/** Phòng đang chờ trong danh sách. */
export interface TqkOpenRoom extends OpenRoom {
  readonly clockMs: number;
}

export type TqkResult = { readonly ok: true; readonly view: TqkView } | { readonly ok: false; readonly error: TqkError };

const LEVELS: readonly Level[] = ["easy", "medium", "hard"];

function sideOf(r: TqkRecord, owner: string): Color | null {
  if (r.red === owner) return RED;
  if (r.blue === owner) return BLUE;
  return null;
}

function view(r: TqkRecord, you: Color, now: number, gold?: number): TqkView {
  const pos = tqkPosition(r.match);
  // Vàng chỉ thuộc về người nhận (`ownerId`): bên thua ván Tìm trận không thấy.
  const paid = (you === RED ? r.red : r.blue) === r.ownerId;
  const won = pos.result?.winner === you && (r.match.mode === "ai" || (r.access === "quick" && boardGameCounts(r.match.moves.length)));
  return {
    id: r.id,
    mode: r.match.mode,
    status: r.status,
    // Phòng Tìm trận không đưa mã: người vào chỉ qua Tìm trận, để không hẹn trước đối thủ của ván có vàng.
    code: r.status === "waiting" && r.access !== "quick" ? r.code : null,
    access: r.access,
    waitedMs: r.status === "waiting" ? now - r.createdAt : null,
    you,
    names: { r: r.redName, b: r.blueName },
    rival: r.match.rival,
    level: r.match.level,
    clockMs: r.match.clockMs,
    moves: r.match.moves,
    timeLeft: tqkTimeLeft(r.match, pos, now),
    result: pos.result,
    seq: r.seq,
    reward: paid && r.reward && r.reward > 0 ? r.reward : null,
    rewardCapped: won && r.reward === 0,
    ...(gold === undefined || !paid ? {} : { gold }),
    serverNow: now,
  };
}

/**
 * Ghi ván mới (đổi trạng thái khi đã có kết quả, xét thưởng thắng sứ quân) rồi cộng vàng nếu có. Trả về false khi request khác
 * đã ghi trước.
 */
async function commit(prev: TqkRecord, match: TqkMatch, deps: TqkDeps): Promise<{ record: TqkRecord; gold?: number } | null> {
  const result = tqkPosition(match).result;
  let reward = prev.reward;
  let rewardDay = prev.rewardDay;
  // Người nhận vàng: đấu sứ quân là người chơi, ván Tìm trận là người thắng. Hạn mỗi ngày đếm theo `ownerId`, nên ván Tìm trận
  // xong thì `ownerId` đổi sang người thắng.
  let ownerId = prev.ownerId;
  if (result && reward === null && (match.mode === "ai" || prev.access === "quick")) {
    const day = vnDay(deps.now);
    const winner = result.winner === RED ? prev.red : result.winner === BLUE ? prev.blue : null;
    const prize = match.mode === "ai" ? TQK_GOLD[match.level!] : boardGameCounts(match.moves.length) ? TQK_FIND_GOLD : 0;
    ownerId = winner ?? prev.ownerId;
    const full = !!winner && prize > 0 && (await deps.store.rewardsOn(winner, day)) >= TQK_REWARDS_PER_DAY;
    reward = winner && !full ? prize : 0;
    rewardDay = day;
  }
  const record: TqkRecord = { ...prev, ownerId, match, status: result ? "ended" : prev.status, reward, rewardDay, seq: prev.seq + 1, updatedAt: deps.now };
  if (!(await deps.store.save(record, prev.seq))) return null;
  // Ván vừa xong (ván chưa ai vào rồi hủy phòng không đi qua đây): cộng nhiệm vụ ngày đánh cờ cho người chơi thật.
  if (result && prev.status !== "ended") await creditBoardGame(deps.profiles, [prev.red, prev.blue], match.moves.length, deps.now);
  const gold = reward ?? 0;
  if (gold > 0 && prev.reward === null) {
    const paid = await updateProfile(deps.profiles, ownerId, (p) => ({ ok: true, profile: { ...p, gold: p.gold + gold } }), deps.now);
    if (paid.ok) return { record, gold: paid.stored.profile.gold };
  }
  return { record };
}

/** Máy đi khi tới lượt máy (đấu sứ quân). */
function machineReply(match: TqkMatch, deps: TqkDeps): TqkMatch {
  const machine = tqkMachine(match);
  if (!machine || match.level === null) return match;
  const pos = tqkPosition(match);
  if (pos.result || pos.toMove !== machine) return match;
  const move = deps.think(pos, match.level);
  if (!move) return match;
  const r = tqkPlay(match, machine, move, deps.now);
  return r.ok ? r.match : match;
}

async function load(owner: string, id: unknown, deps: TqkDeps): Promise<{ record: TqkRecord; side: Color } | TqkError> {
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return "badRequest";
  const record = await deps.store.get(id);
  if (!record) return "notFound";
  const side = sideOf(record, owner);
  return side ? { record, side } : "notMember";
}

/** Bắt đầu ván đấu sứ quân có thưởng. Người chơi cầm Xanh thì máy (Đỏ) đi trước ngay. */
export async function tqkStartAi(owner: string, opts: { level: unknown; rival: unknown; human: unknown }, deps: TqkDeps): Promise<TqkResult> {
  const level = LEVELS.find((l) => l === opts.level);
  const human = opts.human === BLUE ? BLUE : opts.human === RED ? RED : null;
  if (!level || !human || typeof opts.rival !== "string" || opts.rival.length > 64) return { ok: false, error: "badRequest" };
  const name = await deps.nameOf(owner);
  let match = newTqkMatch({ mode: "ai", level, rival: opts.rival, human, clockMs: 0, startedAt: deps.now });
  match = machineReply(match, deps);
  const record: TqkRecord = {
    id: deps.newId(),
    ownerId: owner,
    code: null,
    access: "locked",
    red: human === RED ? owner : null,
    blue: human === BLUE ? owner : null,
    redName: human === RED ? name : "",
    blueName: human === BLUE ? name : "",
    status: "playing",
    match,
    seq: 0,
    reward: null,
    rewardDay: null,
    createdAt: deps.now,
    updatedAt: deps.now,
  };
  if (!(await deps.store.create(record))) return { ok: false, error: "conflict" };
  return { ok: true, view: view(record, human, deps.now) };
}

/** Mở phòng online rồi chờ người vào. Chủ phòng tạm ghi ở phe Đỏ, đủ hai người mới bốc phe. */
export async function tqkHost(owner: string, opts: { clock: unknown; rival: unknown; access?: unknown }, deps: TqkDeps): Promise<TqkResult> {
  return openRoom(owner, opts, parseRoomAccess(opts.access), deps);
}

async function openRoom(owner: string, opts: { clock: unknown; rival: unknown }, access: RoomAccess, deps: TqkDeps): Promise<TqkResult> {
  const clock = TQK_ONLINE_CLOCKS.find((c) => c === opts.clock);
  if (!clock || typeof opts.rival !== "string" || opts.rival.length > 64) return { ok: false, error: "badRequest" };
  const name = await deps.nameOf(owner);
  for (let i = 0; i < 5; i++) {
    const code = deps.newCode();
    if (await deps.store.findWaiting(code)) continue;
    const record: TqkRecord = {
      id: deps.newId(),
      ownerId: owner,
      code,
      access,
      red: owner,
      blue: null,
      redName: name,
      blueName: "",
      status: "waiting",
      match: newTqkMatch({ mode: "online", level: null, rival: opts.rival, human: RED, clockMs: clock * 60_000, startedAt: null }),
      seq: 0,
      reward: null,
      rewardDay: null,
      createdAt: deps.now,
      updatedAt: deps.now,
    };
    if (await deps.store.create(record)) return { ok: true, view: view(record, RED, deps.now) };
  }
  return { ok: false, error: "conflict" };
}

/** Vào phòng đang chờ: bốc phe cho hai người, đồng hồ Đỏ bắt đầu chạy. Chủ phòng vừa ghi tín hiệu còn chờ thì đọc lại rồi thử tiếp. */
async function enter(owner: string, room: TqkRecord, deps: TqkDeps): Promise<TqkResult> {
  const name = await deps.nameOf(owner);
  let cur: TqkRecord | null = room;
  for (let i = 0; i < 3 && cur?.status === "waiting" && deps.now - cur.createdAt <= TQK_ROOM_TTL_MS; i++) {
    if (cur.ownerId === owner) return { ok: false, error: "ownRoom" };
    const hostRed = deps.rand() < 0.5;
    const host = { id: cur.ownerId, name: cur.redName };
    const guest = { id: owner, name };
    const [red, blue] = hostRed ? [host, guest] : [guest, host];
    const record: TqkRecord = {
      ...cur,
      red: red.id,
      redName: red.name,
      blue: blue.id,
      blueName: blue.name,
      status: "playing",
      match: { ...cur.match, human: hostRed ? RED : BLUE, turnStartedAt: deps.now },
      seq: cur.seq + 1,
      updatedAt: deps.now,
    };
    if (await deps.store.save(record, cur.seq)) return { ok: true, view: view(record, hostRed ? BLUE : RED, deps.now) };
    cur = await deps.store.get(room.id);
  }
  return { ok: false, error: "started" };
}

/** Vào phòng online bằng mã. */
export async function tqkJoin(owner: string, code: string, deps: TqkDeps): Promise<TqkResult> {
  const room = await deps.store.findWaiting(code);
  if (!room || room.access === "quick" || deps.now - room.createdAt > TQK_ROOM_TTL_MS) return { ok: false, error: "notFound" };
  return enter(owner, room, deps);
}

/** Vào một phòng công khai trong danh sách; phòng khóa phải có mã, phòng Tìm trận chỉ vào qua Tìm trận. */
export async function tqkEnter(owner: string, id: unknown, deps: TqkDeps): Promise<TqkResult> {
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return { ok: false, error: "badRequest" };
  const room = await deps.store.get(id);
  if (!room || room.access !== "public") return { ok: false, error: "notFound" };
  return enter(owner, room, deps);
}

const openRooms = async (owner: string, deps: TqkDeps): Promise<TqkRecord[]> =>
  (await deps.store.listOpen(deps.now - ROOM_LIVE_MS)).filter((r) => r.ownerId !== owner && deps.now - r.createdAt <= TQK_ROOM_TTL_MS);

/** Danh sách phòng công khai đang chờ người (trừ phòng của mình). */
export async function tqkRooms(owner: string, deps: TqkDeps): Promise<TqkOpenRoom[]> {
  return (await openRooms(owner, deps)).filter((r) => r.access === "public").map((r) => ({ id: r.id, host: r.redName, waitedMs: deps.now - r.createdAt, seats: [1, 2], clockMs: r.match.clockMs }));
}

/** Tìm trận: ghép với người cũng đang Tìm trận trước, rồi tới phòng công khai chờ lâu nhất; đồng hồ nào cũng được. Không có ai thì mở phòng chờ. */
export async function tqkFind(owner: string, opts: { clock: unknown; rival: unknown }, deps: TqkDeps): Promise<TqkResult> {
  const rooms = await openRooms(owner, deps);
  for (const room of [...rooms.filter((r) => r.access === "quick"), ...rooms.filter((r) => r.access === "public")]) {
    const r = await enter(owner, room, deps);
    if (r.ok) return r;
  }
  return openRoom(owner, opts, "quick", deps);
}

/**
 * Chủ phòng hỏi phòng đang chờ. Phòng quá hạn thì đóng. Phòng Tìm trận thì gộp với phòng mở trước (hai người cùng bấm Tìm trận
 * mỗi người một phòng), chờ đủ QUICK_BOT_AFTER_MS thì sứ quân máy vào thay. Còn lại thì ghi tín hiệu còn chờ.
 */
async function waitingTick(owner: string, record: TqkRecord, deps: TqkDeps): Promise<TqkResult> {
  const close = async () => {
    const closed: TqkRecord = { ...record, status: "ended", seq: record.seq + 1, updatedAt: deps.now };
    return (await deps.store.save(closed, record.seq)) ? closed : null;
  };
  const waited = deps.now - record.createdAt;
  if (waited > TQK_ROOM_TTL_MS) return reread(owner, record.id, await close(), deps);
  if (record.access === "quick") {
    const older = (await openRooms(owner, deps)).filter((r) => r.access === "public" || r.createdAt < record.createdAt || (r.createdAt === record.createdAt && r.id < record.id));
    // Đóng phòng mình trước rồi mới sang phòng kia, để không ai vào phòng mình lúc mình đã đi.
    if (older.length > 0) {
      if (!(await close())) return reread(owner, record.id, null, deps);
      return tqkFind(owner, { clock: record.match.clockMs / 60_000, rival: record.match.rival }, deps);
    }
    if (waited >= QUICK_BOT_AFTER_MS) return reread(owner, record.id, await machineSeat(record, deps), deps);
  }
  if (deps.now - record.updatedAt < ROOM_SEEN_EVERY_MS) return { ok: true, view: view(record, RED, deps.now) };
  const seen: TqkRecord = { ...record, seq: record.seq + 1, updatedAt: deps.now };
  return reread(owner, record.id, (await deps.store.save(seen, record.seq)) ? seen : null, deps);
}

/** Bản vừa ghi, hoặc bản mới nhất khi lần ghi thua một request khác. */
async function reread(owner: string, id: string, written: TqkRecord | null, deps: TqkDeps): Promise<TqkResult> {
  const r = written ?? (await deps.store.get(id));
  const side = r && sideOf(r, owner);
  return r && side ? { ok: true, view: view(r, side, deps.now) } : { ok: false, error: "notFound" };
}

/** Sứ quân máy vào phòng Tìm trận: thành ván đấu sứ quân có thưởng, độ khó Vừa, không đồng hồ, phe bốc ngẫu nhiên. */
async function machineSeat(room: TqkRecord, deps: TqkDeps): Promise<TqkRecord | null> {
  const human: Color = deps.rand() < 0.5 ? RED : BLUE;
  const rivals = WARLORD_ENCOUNTERS;
  const rival = rivals[Math.floor(deps.rand() * rivals.length)]!.foes[0]!.id;
  const match = machineReply(newTqkMatch({ mode: "ai", level: "medium", rival, human, clockMs: 0, startedAt: deps.now }), deps);
  const record: TqkRecord = {
    ...room,
    red: human === RED ? room.ownerId : null,
    redName: human === RED ? room.redName : "",
    blue: human === BLUE ? room.ownerId : null,
    blueName: human === BLUE ? room.redName : "",
    status: "playing",
    match,
    seq: room.seq + 1,
    updatedAt: deps.now,
  };
  return (await deps.store.save(record, room.seq)) ? record : null;
}

/** Xem ván; xử hết giờ nếu bên tới lượt đã cạn đồng hồ. */
export async function tqkGet(owner: string, id: unknown, deps: TqkDeps): Promise<TqkResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, side } = got;
  if (record.status === "waiting") return waitingTick(owner, record, deps);
  if (record.status !== "playing") return { ok: true, view: view(record, side, deps.now) };
  const settled = tqkSettle(record.match, deps.now);
  if (settled === record.match) return { ok: true, view: view(record, side, deps.now) };
  const saved = await commit(record, settled, deps);
  if (!saved) {
    const again = await deps.store.get(record.id);
    return again ? { ok: true, view: view(again, side, deps.now) } : { ok: false, error: "notFound" };
  }
  return { ok: true, view: view(saved.record, side, deps.now, saved.gold) };
}

/** Một nước đi của người chơi; đấu sứ quân thì máy đáp luôn trong cùng request. */
export async function tqkMove(owner: string, id: unknown, move: Move, deps: TqkDeps): Promise<TqkResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, side } = got;
  if (record.status === "waiting") return { ok: false, error: "waiting" };
  const r = tqkPlay(record.match, side, move, deps.now);
  if (!r.ok) {
    // Hết giờ trước khi kịp đi: ghi kết quả rồi báo ván đã xong.
    if (r.error === "ended" && record.status === "playing") await tqkGet(owner, id, deps);
    return { ok: false, error: r.error };
  }
  const saved = await commit(record, machineReply(r.match, deps), deps);
  if (!saved) return { ok: false, error: "conflict" };
  return { ok: true, view: view(saved.record, side, deps.now, saved.gold) };
}

/** Đầu hàng. Chủ phòng đầu hàng khi chưa ai vào thì là hủy phòng; `onlyWaiting` là lệnh hủy phòng, vừa có người vào thì không tính thua. */
export async function tqkResignMatch(owner: string, id: unknown, deps: TqkDeps, onlyWaiting = false): Promise<TqkResult> {
  const got = await load(owner, id, deps);
  if (typeof got === "string") return { ok: false, error: got };
  const { record, side } = got;
  if (onlyWaiting && record.status === "playing") return { ok: false, error: "started" };
  if (record.status === "ended") return { ok: false, error: "ended" };
  if (record.status === "waiting") {
    const closed: TqkRecord = { ...record, status: "ended", seq: record.seq + 1, updatedAt: deps.now };
    if (!(await deps.store.save(closed, record.seq))) return { ok: false, error: "conflict" };
    return { ok: true, view: view(closed, side, deps.now) };
  }
  const r = tqkResign(record.match, side, deps.now);
  if (!r.ok) return { ok: false, error: r.error };
  const saved = await commit(record, r.match, deps);
  if (!saved) return { ok: false, error: "conflict" };
  return { ok: true, view: view(saved.record, side, deps.now, saved.gold) };
}
