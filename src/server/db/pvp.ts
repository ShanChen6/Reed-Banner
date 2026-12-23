// Lưu Quần Hùng online (PvP) vào Postgres bằng Drizzle. Neon HTTP không có transaction tương tác, nên mọi bước tranh chấp
// (ghép trận, ghi trận, tính điểm) đều là một câu lệnh có điều kiện.

import { and, asc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import type { PvpDraft, PvpFormat, PvpPlayerResult, PvpState } from "@/core";
import { migrateLegacyIds, PVP_ELO_START } from "@/core";
import { ROOM_LIST_MAX, parseRoomAccess } from "@/core/rooms";
import type { PvpDraftRecord, PvpDraftStatus, PvpMatchRecord, PvpMatchStatus, PvpQueueRow, PvpRatingRow, PvpResultInput, PvpSettled, PvpStore } from "../pvp";
import { pvpDaily, pvpDrafts, pvpMatches, pvpPairs, pvpQueue, pvpRatings, pvpRoomMembers, pvpRooms } from "./schema";
import type { PvpRoomRecord, PvpRoomSlot, PvpRoomStatus } from "../pvpRooms";
import type { Db } from "./store";

const toMatch = (r: typeof pvpMatches.$inferSelect): PvpMatchRecord => ({
  id: r.id,
  format: r.format as PvpFormat,
  state: migrateLegacyIds(r.state as PvpState),
  seq: r.seq,
  status: r.status as PvpMatchStatus,
  owners: r.owners as string[],
  results: (r.results as PvpSettled[] | null) ?? null,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
  settledAt: r.settledAt,
});

const toRoom = (r: typeof pvpRooms.$inferSelect): PvpRoomRecord => ({
  ...r,
  status: r.status as PvpRoomStatus,
  access: parseRoomAccess(r.access),
  slots: migrateLegacyIds(r.slots as PvpRoomSlot[]),
});

const toQueue = (r: typeof pvpQueue.$inferSelect): PvpQueueRow => ({ ...r, format: r.format as PvpFormat });

export class DrizzlePvpStore implements PvpStore {
  constructor(private readonly db: Db) {}

  async rating(ownerId: string, format: PvpFormat): Promise<PvpRatingRow> {
    const [r] = await this.db.select().from(pvpRatings).where(and(eq(pvpRatings.ownerId, ownerId), eq(pvpRatings.format, format))).limit(1);
    if (r) return { ...r, format };
    return { ownerId, format, rating: PVP_ELO_START, wins: 0, losses: 0, forgiveDay: "", forgiveUsed: 0, breakWeek: "", breakCount: 0, banUntil: 0, updatedAt: 0 };
  }

  async applyResult(ownerId: string, format: PvpFormat, i: PvpResultInput): Promise<void> {
    const win = i.counted && i.won ? 1 : 0;
    const loss = i.counted && !i.won ? 1 : 0;
    await this.db
      .insert(pvpRatings)
      .values({
        ownerId,
        format,
        rating: Math.max(0, PVP_ELO_START + i.delta),
        wins: win,
        losses: loss,
        forgiveDay: i.day,
        forgiveUsed: i.forgiven,
        updatedAt: i.now,
      })
      .onConflictDoUpdate({
        target: [pvpRatings.ownerId, pvpRatings.format],
        set: {
          rating: sql`greatest(0, ${pvpRatings.rating} + ${i.delta})`,
          wins: sql`${pvpRatings.wins} + ${win}`,
          losses: sql`${pvpRatings.losses} + ${loss}`,
          forgiveUsed: sql`case when ${pvpRatings.forgiveDay} = ${i.day} then ${pvpRatings.forgiveUsed} + ${i.forgiven} else ${i.forgiven} end`,
          forgiveDay: i.day,
          updatedAt: i.now,
        },
      });
  }

  async enqueue(row: PvpQueueRow): Promise<void> {
    await this.db
      .insert(pvpQueue)
      .values({ ...row, matchId: null })
      .onConflictDoUpdate({
        target: pvpQueue.ownerId,
        set: { format: row.format, rating: row.rating, enqueuedAt: row.enqueuedAt, lastSeen: row.lastSeen, matchId: null },
      });
  }

  async dequeue(ownerId: string): Promise<void> {
    await this.db.delete(pvpQueue).where(eq(pvpQueue.ownerId, ownerId));
  }

  async queueOf(ownerId: string): Promise<PvpQueueRow | null> {
    const [r] = await this.db.select().from(pvpQueue).where(eq(pvpQueue.ownerId, ownerId)).limit(1);
    return r ? toQueue(r) : null;
  }

  async touch(ownerId: string, now: number): Promise<void> {
    await this.db.update(pvpQueue).set({ lastSeen: now }).where(eq(pvpQueue.ownerId, ownerId));
  }

  async waiting(format: PvpFormat, since: number): Promise<PvpQueueRow[]> {
    const rows = await this.db
      .select()
      .from(pvpQueue)
      .where(and(eq(pvpQueue.format, format), isNull(pvpQueue.matchId), gte(pvpQueue.lastSeen, since)))
      .orderBy(asc(pvpQueue.enqueuedAt), asc(pvpQueue.ownerId));
    return rows.map(toQueue);
  }

  async claimGroup(owners: readonly string[], matchId: string): Promise<boolean> {
    // Một câu lệnh: chỉ cập nhật những người còn chờ; đủ cả nhóm bị cập nhật thì mới là đã ghép.
    const rows = await this.db
      .update(pvpQueue)
      .set({ matchId })
      .where(and(inArray(pvpQueue.ownerId, [...owners]), isNull(pvpQueue.matchId)))
      .returning({ ownerId: pvpQueue.ownerId });
    if (rows.length === owners.length) return true;
    // Có người đã bị ghép chỗ khác: trả những người đã giữ về trạng thái chờ.
    if (rows.length > 0) await this.db.update(pvpQueue).set({ matchId: null }).where(and(inArray(pvpQueue.ownerId, rows.map((r) => r.ownerId)), eq(pvpQueue.matchId, matchId)));
    return false;
  }

  async createMatch(r: PvpMatchRecord): Promise<void> {
    await this.db.insert(pvpMatches).values({
      id: r.id,
      format: r.format,
      state: r.state,
      seq: r.seq,
      status: r.status,
      owners: r.owners,
      results: r.results,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      settledAt: r.settledAt,
    });
  }

  async getMatch(id: string): Promise<PvpMatchRecord | null> {
    const [r] = await this.db.select().from(pvpMatches).where(eq(pvpMatches.id, id)).limit(1);
    return r ? toMatch(r) : null;
  }

  async saveMatch(r: PvpMatchRecord, expectedSeq: number): Promise<boolean> {
    const rows = await this.db
      .update(pvpMatches)
      .set({ state: r.state, seq: r.seq, status: r.status, updatedAt: r.updatedAt })
      .where(and(eq(pvpMatches.id, r.id), eq(pvpMatches.seq, expectedSeq)))
      .returning({ id: pvpMatches.id });
    return rows.length === 1;
  }

  async createDraft(r: PvpDraftRecord): Promise<void> {
    await this.db.insert(pvpDrafts).values({ id: r.id, state: r.state, seq: r.seq, status: r.status, owners: r.owners, matchId: r.matchId, createdAt: r.createdAt, updatedAt: r.updatedAt });
  }

  async getDraft(id: string): Promise<PvpDraftRecord | null> {
    const [r] = await this.db.select().from(pvpDrafts).where(eq(pvpDrafts.id, id)).limit(1);
    return r ? { id: r.id, state: migrateLegacyIds(r.state as PvpDraft), seq: r.seq, status: r.status as PvpDraftStatus, owners: r.owners as string[], matchId: r.matchId, createdAt: r.createdAt, updatedAt: r.updatedAt } : null;
  }

  async saveDraft(r: PvpDraftRecord, expectedSeq: number): Promise<boolean> {
    const rows = await this.db
      .update(pvpDrafts)
      .set({ state: r.state, seq: r.seq, status: r.status, matchId: r.matchId, updatedAt: r.updatedAt })
      .where(and(eq(pvpDrafts.id, r.id), eq(pvpDrafts.seq, expectedSeq)))
      .returning({ id: pvpDrafts.id });
    return rows.length === 1;
  }

  async claimSettle(id: string, results: readonly PvpPlayerResult[], now: number): Promise<boolean> {
    const rows = await this.db
      .update(pvpMatches)
      .set({ settledAt: now, results: [...results] })
      .where(and(eq(pvpMatches.id, id), isNull(pvpMatches.settledAt)))
      .returning({ id: pvpMatches.id });
    return rows.length === 1;
  }

  async finalizeResults(id: string, results: readonly PvpSettled[]): Promise<void> {
    await this.db.update(pvpMatches).set({ results: [...results] }).where(eq(pvpMatches.id, id));
  }

  async goldToday(ownerId: string, day: string): Promise<number> {
    const [r] = await this.db.select({ gold: pvpDaily.gold }).from(pvpDaily).where(and(eq(pvpDaily.ownerId, ownerId), eq(pvpDaily.day, day))).limit(1);
    return r?.gold ?? 0;
  }

  async addGold(ownerId: string, day: string, amount: number): Promise<void> {
    if (amount <= 0) return;
    await this.db
      .insert(pvpDaily)
      .values({ ownerId, day, gold: amount })
      .onConflictDoUpdate({ target: [pvpDaily.ownerId, pvpDaily.day], set: { gold: sql`${pvpDaily.gold} + ${amount}` } });
  }

  async pairMatches(ownerId: string, opponentId: string, day: string): Promise<number> {
    const [r] = await this.db
      .select({ matches: pvpPairs.matches })
      .from(pvpPairs)
      .where(and(eq(pvpPairs.day, day), eq(pvpPairs.ownerId, ownerId), eq(pvpPairs.opponentId, opponentId)))
      .limit(1);
    return r?.matches ?? 0;
  }

  async recordPair(a: string, b: string, day: string): Promise<void> {
    for (const [ownerId, opponentId] of [[a, b], [b, a]] as const) {
      await this.db
        .insert(pvpPairs)
        .values({ day, ownerId, opponentId, matches: 1 })
        .onConflictDoUpdate({ target: [pvpPairs.day, pvpPairs.ownerId, pvpPairs.opponentId], set: { matches: sql`${pvpPairs.matches} + 1` } });
    }
  }

  async recordBreak(ownerId: string, format: PvpFormat, week: string, now: number): Promise<number> {
    const [r] = await this.db
      .insert(pvpRatings)
      .values({ ownerId, format, rating: PVP_ELO_START, breakWeek: week, breakCount: 1, updatedAt: now })
      .onConflictDoUpdate({
        target: [pvpRatings.ownerId, pvpRatings.format],
        set: {
          breakCount: sql`case when ${pvpRatings.breakWeek} = ${week} then ${pvpRatings.breakCount} + 1 else 1 end`,
          breakWeek: week,
          updatedAt: now,
        },
      })
      .returning({ count: pvpRatings.breakCount });
    return r?.count ?? 1;
  }

  async setBan(ownerId: string, format: PvpFormat, until: number, now: number): Promise<void> {
    await this.db
      .insert(pvpRatings)
      .values({ ownerId, format, rating: PVP_ELO_START, banUntil: until, updatedAt: now })
      .onConflictDoUpdate({ target: [pvpRatings.ownerId, pvpRatings.format], set: { banUntil: until, updatedAt: now } });
  }

  async createRoom(room: PvpRoomRecord): Promise<boolean> {
    const rows = await this.db
      .insert(pvpRooms)
      .values({ code: room.code, host: room.host, status: room.status, access: room.access, slots: room.slots, fillAi: room.fillAi, matchId: room.matchId, seq: room.seq, createdAt: room.createdAt, updatedAt: room.updatedAt })
      .onConflictDoNothing()
      .returning({ code: pvpRooms.code });
    return rows.length === 1;
  }

  async getRoom(code: string): Promise<PvpRoomRecord | null> {
    const [r] = await this.db.select().from(pvpRooms).where(eq(pvpRooms.code, code)).limit(1);
    return r ? toRoom(r) : null;
  }

  async listOpenRooms(since: number): Promise<PvpRoomRecord[]> {
    const rows = await this.db
      .select()
      .from(pvpRooms)
      .where(and(eq(pvpRooms.status, "open"), eq(pvpRooms.access, "public"), gte(pvpRooms.updatedAt, since)))
      .orderBy(asc(pvpRooms.createdAt))
      .limit(ROOM_LIST_MAX);
    return rows.map(toRoom);
  }

  async saveRoom(room: PvpRoomRecord, expectedSeq: number): Promise<boolean> {
    const rows = await this.db
      .update(pvpRooms)
      .set({ host: room.host, status: room.status, access: room.access, slots: room.slots, fillAi: room.fillAi, matchId: room.matchId, seq: room.seq, updatedAt: room.updatedAt })
      .where(and(eq(pvpRooms.code, room.code), eq(pvpRooms.seq, expectedSeq)))
      .returning({ code: pvpRooms.code });
    return rows.length === 1;
  }

  async roomCodeOf(ownerId: string): Promise<string | null> {
    const [r] = await this.db.select({ code: pvpRoomMembers.code }).from(pvpRoomMembers).where(eq(pvpRoomMembers.ownerId, ownerId)).limit(1);
    return r?.code ?? null;
  }

  async setMember(ownerId: string, code: string): Promise<boolean> {
    await this.db.insert(pvpRoomMembers).values({ ownerId, code }).onConflictDoNothing();
    return (await this.roomCodeOf(ownerId)) === code;
  }

  async clearMember(ownerId: string, code: string): Promise<void> {
    await this.db.delete(pvpRoomMembers).where(and(eq(pvpRoomMembers.ownerId, ownerId), eq(pvpRoomMembers.code, code)));
  }

  async attachMatch(ownerId: string, format: PvpFormat, matchId: string, now: number): Promise<void> {
    await this.db
      .insert(pvpQueue)
      .values({ ownerId, format, rating: 0, enqueuedAt: now, lastSeen: now, matchId })
      .onConflictDoUpdate({ target: pvpQueue.ownerId, set: { format, matchId, lastSeen: now } });
  }
}
