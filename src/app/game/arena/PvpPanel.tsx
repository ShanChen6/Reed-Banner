"use client";

// Quần Hùng, Đấu người (PvP 1vs1): vào hàng đợi, chờ ghép, đánh trực tiếp với người khác. Server có thẩm quyền; client hỏi
// lại mỗi 1,5 giây (cũng là tín hiệu còn sống) và chỉ gửi ý định. Luật ở docs/02-game-modes/future/quan-hung-pvp-truc-tiep.md.

import { useCallback, useContext, useEffect, useState } from "react";
import { ARENA_MODE_NAME, ARENA_TIERS, MAIN_ID, PVP_BOT_AFTER_MS, PVP_TEAM_SOLO_MS, type Element, type GearItem, type Profession } from "@/core";
import type { PvpOverview } from "@/server/pvp";
import type { PvpOpenRoom, PvpRoomView } from "@/server/pvpRooms";
import { Alert, Button, Select } from "@/components/ui";
import { FrameInset, OptionRow, OrnateFrame, RoomCode, SectionTitle, Skeleton } from "@/components/game-ui";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";
import PvpDraftScreen from "./PvpDraft";
import LeaderBuildPicker from "./LeaderBuildPicker";
import { TierLadder } from "../leaderboard/RankBoard";
import { TIERS, tierClaimNote, tierErrorNote, tierRewards } from "./tiers";
import { fetchProfile } from "../battle/online";
import { AccountContext, PlayerAvatar } from "../AccountContext";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import { RoomActions, RoomKindPicker, RoomList, type RoomKind } from "../rooms/RoomLobby";
import { WaitingHall } from "../WaitingHall";
import { call, clockTime, ERROR_NAME, errorText, type Json } from "./pvpApi";
import { useAudio } from "../audio/AudioProvider";

const POLL_MS = 1500;
const OVERVIEW_POLL_MS = 2000;

/** Dò xem Đấu người có đang mở không (cờ tính năng) và đã đăng nhập chưa. */
export async function probePvp(): Promise<{ available: boolean; busy: boolean }> {
  const r = await call("/api/pvp");
  if (r.status !== 200) return { available: false, busy: false };
  const o = r.data as unknown as PvpOverview;
  return { available: true, busy: !!o.matchId || !!o.draftId || !!o.queue };
}

/**
 * Sảnh Thư Hùng. Trận bắt đầu thì gọi `onMatch` để màn Quần Hùng nhường cả màn cho trận (PvpBattle), như Giao Tranh.
 */
export default function PvpPanel({ onBusyChange, onMatch }: { onBusyChange?: (busy: boolean) => void; onMatch: (id: string) => void }) {
  const [overview, setOverview] = useState<PvpOverview | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [inRoom, setInRoom] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  /** Nghề và hệ chọn cho trận kế tiếp; chưa chọn thì lấy theo hồ sơ. */
  const [pick, setPick] = useState<{ element?: Element; profession?: Profession }>({});

  const refresh = useCallback(async () => {
    const r = await call("/api/pvp");
    if (r.status === 200) {
      const o = r.data as unknown as PvpOverview;
      setOverview(o);
      if (o.matchId) onMatch(o.matchId);
      setDraftId((cur) => cur ?? o.draftId);
    } else if (r.data.error === "network") setMessage(errorText(r.data));
  }, [onMatch]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu máy chủ khi vào màn
    void refresh();
    const id = window.setInterval(() => void refresh(), OVERVIEW_POLL_MS);
    return () => window.clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    onBusyChange?.(!!draftId || !!overview?.queue);
  }, [draftId, overview?.queue, onBusyChange]);

  const queue = async (format: "duel" | "team" = "duel") => {
    setBusy(true);
    const r = await call("/api/pvp", { action: "queue", format, element: pick.element ?? overview?.build.element, profession: pick.profession ?? overview?.build.profession });
    setBusy(false);
    if (r.status === 200) {
      setMessage("");
      const o = r.data as unknown as PvpOverview;
      setOverview(o);
      if (o.matchId) onMatch(o.matchId);
      if (o.draftId) setDraftId(o.draftId);
    } else setMessage(errorText(r.data));
  };

  const leave = async () => {
    setBusy(true);
    const r = await call("/api/pvp", { action: "leave" });
    setBusy(false);
    if (r.status === 200) setOverview(r.data as unknown as PvpOverview);
  };

  if (inRoom || overview?.room) {
    return (
      <PvpRoom
        onMatch={(id) => {
          setInRoom(false);
          onMatch(id);
        }}
        onExit={() => {
          setInRoom(false);
          void refresh();
        }}
      />
    );
  }

  if (draftId) {
    return (
      <PvpDraftScreen
        id={draftId}
        onMatch={(id) => {
          setDraftId(null);
          onMatch(id);
        }}
        onExit={() => {
          setDraftId(null);
          void refresh();
        }}
      />
    );
  }

  const o = overview;
  const teamShort = !!o && o.heroCount.have < o.heroCount.need;
  // Ba cột vừa một màn (Shan 13/12/2026): 1vs1 | 3vs3 xếp hạng | Phòng 3vs3; đang ghép thì chỉ hiện khung chờ.
  return (
    <div className="flex flex-col gap-4 xl:min-h-0 xl:flex-1">
      {message && <Alert role="alert">{message}</Alert>}
      {o?.banUntil && <Alert role="alert">Bạn bị hạn chế ghép trận vì phá trận, được ghép lại sau {clockTime(o.banUntil)}.</Alert>}
      {!o?.banUntil && !!o?.breakCount && (
        <Alert role="status">Bạn đã bị tính phá trận {o.breakCount} lần trong tuần này. Phá trận thêm sẽ bị hạn chế ghép trận.</Alert>
      )}
      {o?.queue ? (
        <PvpQueue queue={o.queue} build={{ element: pick.element ?? o.build.element, profession: pick.profession ?? o.build.profession }} busy={busy} onLeave={() => void leave()} />
      ) : (
      <>
      {/* Điện thoại: ba hàng gọn, bấm hàng mở bảng trượt đủ chỉ số và tùy chọn (Shan 16/12/2026). */}
      <div className="flex flex-col gap-2 sm:hidden">
        <OptionRow
          title="1vs1"
          summary={o ? `Điểm ${o.ratings.duel.rating}, ${o.ratings.duel.wins} thắng, ${o.ratings.duel.losses} thua` : "Mỗi bên chỉ có Đinh Bộ Lĩnh"}
          action={<Button size="sm" className="min-h-11 px-4" disabled={busy || !o || !!o.banUntil} onClick={() => void queue()}>Tìm</Button>}
          detail={
            <div className="flex flex-col gap-3">
              <p className="text-sm text-on-wood-soft">Mỗi bên chỉ có Đinh Bộ Lĩnh, mỗi lượt 30 giây.</p>
              <dl className="grid grid-cols-2 gap-2 text-center">
                <PvpStat label="Điểm" value={o?.ratings.duel.rating ?? "–"} />
                <PvpStat label="Đánh" value={o ? `${o.ratings.duel.wins} thắng, ${o.ratings.duel.losses} thua` : "–"} />
                <PvpStat label="Tha mất mạng" value={o ? `${o.forgiveLeft} lần` : "–"} />
                <PvpStat label="Vàng còn" value={o?.goldLeft ?? "–"} />
              </dl>
              {o && (
                <LeaderBuildPicker compact element={pick.element ?? o.build.element} profession={pick.profession ?? o.build.profession}
                  onChange={(next) => setPick(next)} disabled={busy} note="Cấp và trang bị theo Doanh Trại. Nghề và hệ khóa khi vào trận." />
              )}
            </div>
          }
          detailFooter={<Button size="lg" className="w-full" disabled={busy || !o || !!o.banUntil} onClick={() => void queue()}>Tìm đối thủ 1vs1</Button>}
        />
        <OptionRow
          title="3vs3 xếp hạng"
          summary={teamShort ? `Cần từ ${o.heroCount.need} tướng, bạn có ${o.heroCount.have}` : o ? `Điểm ${o.ratings.team.rating}, ${o.ratings.team.wins} thắng, ${o.ratings.team.losses} thua` : "Mỗi phe cấm 3 tướng"}
          action={<Button size="sm" className="min-h-11 px-4" disabled={busy || !o || !!o.banUntil || teamShort} onClick={() => void queue("team")}>Tìm</Button>}
          detail={
            <div className="flex flex-col gap-3">
              <p className="text-sm text-on-wood-soft">Ghép đủ sáu người thì cấm chọn tướng, mỗi phe cấm 3 tướng. Điểm tính riêng.</p>
              <dl className="grid grid-cols-2 gap-2 text-center">
                <PvpStat label="Điểm" value={o?.ratings.team.rating ?? "–"} />
                <PvpStat label="Đánh" value={o ? `${o.ratings.team.wins} thắng, ${o.ratings.team.losses} thua` : "–"} />
              </dl>
              {teamShort && <p className="text-sm text-on-wood-soft">Cần từ {o.heroCount.need} tướng trở lên, bạn đang có {o.heroCount.have}.</p>}
            </div>
          }
        />
        <OptionRow
          title="Phòng 3vs3"
          summary="Giao hữu với bạn bè, không tính điểm"
          action={<Button size="sm" variant="secondary" className="min-h-11 px-4" disabled={busy || !o || !!o.banUntil} onClick={() => setInRoom(true)}>Vào phòng</Button>}
        />
      </div>
      <div className="grid gap-4 max-sm:hidden lg:grid-cols-3 xl:min-h-0 xl:flex-1">
        <OrnateFrame className="flex min-w-0 flex-col gap-3">
          <SectionTitle description="Mỗi bên chỉ có Đinh Bộ Lĩnh, mỗi lượt 30 giây.">1vs1</SectionTitle>
          <dl className="grid grid-cols-2 gap-2 text-center" aria-label={`Thành tích ${ARENA_MODE_NAME.pvp} 1vs1`}>
            <PvpStat label="Điểm" value={o?.ratings.duel.rating ?? "–"} />
            <PvpStat label="Đánh" value={o ? `${o.ratings.duel.wins} thắng, ${o.ratings.duel.losses} thua` : "–"} />
            <PvpStat label="Tha mất mạng" value={o ? `${o.forgiveLeft} lần` : "–"} title="Lượt mất mạng được tha hôm nay" />
            <PvpStat label="Vàng còn" value={o?.goldLeft ?? "–"} title="Vàng còn nhận được hôm nay" />
          </dl>
          {o && (
            <LeaderBuildPicker
              compact
              element={pick.element ?? o.build.element}
              profession={pick.profession ?? o.build.profession}
              onChange={(next) => setPick(next)}
              disabled={busy}
              note="Cấp và trang bị theo Doanh Trại. Nghề và hệ khóa khi vào trận."
            />
          )}
          <Button size="lg" className="mt-auto" disabled={busy || !o || !!o.banUntil} onClick={() => void queue()}>
            Tìm đối thủ 1vs1
          </Button>
        </OrnateFrame>
        <OrnateFrame className="flex min-w-0 flex-col gap-3">
          <SectionTitle description="Ghép đủ sáu người thì cấm chọn tướng, mỗi phe cấm 3 tướng. Điểm tính riêng.">3vs3 xếp hạng</SectionTitle>
          <dl className="grid grid-cols-2 gap-2 text-center" aria-label={`Thành tích ${ARENA_MODE_NAME.pvp} 3vs3`}>
            <PvpStat label="Điểm" value={o?.ratings.team.rating ?? "–"} />
            <PvpStat label="Đánh" value={o ? `${o.ratings.team.wins} thắng, ${o.ratings.team.losses} thua` : "–"} />
          </dl>
          {teamShort && <p className="text-sm text-on-wood-soft">Cần từ {o.heroCount.need} tướng trở lên, bạn đang có {o.heroCount.have}.</p>}
          <Button size="lg" className="mt-auto" disabled={busy || !o || !!o.banUntil || teamShort} onClick={() => void queue("team")}>
            Tìm trận 3vs3
          </Button>
        </OrnateFrame>
        <OrnateFrame className="flex min-w-0 flex-col gap-3">
          <SectionTitle description="Giao hữu với bạn bè, mỗi người một tướng, chỗ trống để máy. Không tính điểm, không có vàng.">Phòng 3vs3</SectionTitle>
          <Button size="lg" variant="secondary" className="mt-auto" disabled={busy || !o || !!o.banUntil} onClick={() => setInRoom(true)}>
            Lập hoặc vào phòng
          </Button>
        </OrnateFrame>
      </div>
      </>
      )}
    </div>
  );
}

/** Màn chờ ghép trận: người chơi đứng bên trái, bên phải là chỗ đang dò, vòng giờ đầy là tướng máy vào đấu. */
function PvpQueue({ queue, build, busy, onLeave }: { queue: NonNullable<PvpOverview["queue"]>; build: { element: Element; profession: Profession }; busy: boolean; onLeave: () => void }) {
  const account = useContext(AccountContext);
  const team = queue.format === "team";
  const total = (team ? PVP_TEAM_SOLO_MS : PVP_BOT_AFTER_MS) / 1000;
  const me = { key: "me", art: <PlayerAvatar className="size-full" />, name: account?.name ?? "Bạn", note: `${ELEMENT_NAME[build.element]}, ${PROFESSION_NAME[build.profession]}` };
  const empty = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => ({ key: `${prefix}${i}` }));
  return (
    <WaitingHall
      title={team ? "Đang ghép đội 3vs3" : "Đang tìm đối thủ 1vs1"}
      note={team ? `Đủ sáu người thì vào cấm chọn tướng. Sau ${total} giây, máy điền chỗ trống.` : `Tìm người có điểm gần bạn. Sau ${total} giây, một tướng máy vào đấu.`}
      mine={team ? [me, ...empty("ally", 2)] : [me]}
      foes={empty("foe", team ? 3 : 1)}
      wait={{ elapsed: Math.floor(queue.waitedMs / 1000), total }}
    >
      <Button variant="secondary" size="lg" disabled={busy} onClick={onLeave}>
        Thôi tìm
      </Button>
    </WaitingHall>
  );
}

function PvpStat({ label, value, title }: { label: string; value: string | number; title?: string }) {
  return (
    <FrameInset title={title}>
      <dt className="text-caption text-on-wood-soft">{label}</dt>
      <dd className="text-base font-bold text-title-on-wood tabular-nums">{value}</dd>
    </FrameInset>
  );
}

// ---------------------------------------------------------------------------------------------------------------------

/**
 * Bậc hạng Đấu người ở thẻ Bảng xếp hạng: một dải chung cho 1vs1 và 3vs3 xếp hạng, tính theo điểm hạng cao hơn của hai
 * thể thức. Cùng mốc và thưởng với Quần Hùng; mỗi bậc nhận một lần, nhận rồi nút khóa.
 */
export function PvpTierPanel() {
  const { play: playSound } = useAudio();
  const [overview, setOverview] = useState<PvpOverview | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void call("/api/pvp").then((r) => live && r.status === 200 && setOverview(r.data as unknown as PvpOverview));
    return () => {
      live = false;
    };
  }, []);

  if (!overview) return null;
  const claims = overview.tierClaims ?? [];
  const { duel, team } = overview.ratings;
  const score = Math.max(duel.rating, team.rating);

  const claim = async (tier: string) => {
    setBusy(true);
    setNote(null);
    const r = await call("/api/pvp", { action: "claimTier", tier });
    setBusy(false);
    if (r.status !== 200) return setNote(errorText(r.data));
    const next = r.data as unknown as PvpOverview & {
      claimed?: { tier: string; gold: number; item: GearItem | null; soldFor: number };
      claimError?: string;
    };
    setOverview(next);
    if (next.claimed) {
      setNote(tierClaimNote(next.claimed));
      playSound("ui.reward");
      void fetchProfile();
    } else setNote(tierErrorNote(next.claimError));
  };

  return (
    <OrnateFrame className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-bold text-frame-gold">Bậc hạng {ARENA_MODE_NAME.pvp}</h3>
        <p className="text-caption text-on-wood-soft">
          Điểm xét bậc <strong className="text-title-on-wood">{score}</strong>, 1vs1 {duel.rating}, 3vs3 {team.rating}
        </p>
      </div>
      <TierLadder
        tiers={TIERS}
        score={score}
        label={`Bậc hạng ${ARENA_MODE_NAME.pvp}`}
        rewards={tierRewards((id) => claims.includes(id))}
        onClaim={(i) => void claim(ARENA_TIERS[i]!.id)}
        busy={busy}
      />
      {note && <p role="status" className="text-sm text-jade">{note}</p>}
      <p className="text-caption text-on-wood-soft">
        Một dải chung cho 1vs1 và 3vs3 xếp hạng, tính theo điểm hạng cao hơn của hai thể thức. Lần đầu đạt mỗi bậc nhận vàng và
        một món trang bị hệ của Đinh Bộ Lĩnh, mỗi bậc một lần; tụt bậc không mất thưởng đã nhận.
      </p>
    </OrnateFrame>
  );
}

// ---------------------------------------------------------------------------------------------------------------------

const ROOM_ERROR: Record<string, string> = {
  notFound: "Không có phòng với mã này.",
  inRoom: "Bạn đang ở một phòng khác.",
  inMatch: "Đang có một trận dở. Xin vào lại trận đó.",
  full: "Phòng đã đủ người.",
  closed: "Phòng đã đóng.",
  started: "Phòng đã bắt đầu trận.",
  notHost: "Chỉ chủ phòng làm được việc này.",
  notMember: "Bạn không còn ở trong phòng này.",
  badHero: "Bạn không chọn được tướng này.",
  badBuild: "Nghề hoặc hệ không hợp lệ.",
  heroTaken: "Phe này đã có tướng đó.",
  dblTaken: "Đinh Bộ Lĩnh đã có người chọn trong phòng.",
  badSlot: "Chỗ không hợp lệ.",
  slotTaken: "Chỗ đã có người.",
  needHero: "Mọi người cần chọn tướng trước khi bắt đầu.",
  needHumans: "Mỗi phe cần ít nhất một người thật.",
  needFull: "Còn chỗ trống. Xin bật máy điền chỗ hoặc chờ thêm người.",
  conflict: "Máy chủ đang bận. Xin thử lại sau giây lát.",
};

const roomError = (data: Json): string => ROOM_ERROR[String(data.error)] ?? ERROR_NAME[String(data.error)] ?? "Có trục trặc chưa rõ. Xin thử lại.";

/** Phòng giao hữu 3vs3: mở phòng công khai hoặc khóa, vào từ danh sách hoặc bằng mã, chọn tướng, chủ phòng bắt đầu. */
function PvpRoom({ onMatch, onExit }: { onMatch: (matchId: string) => void; onExit: () => void }) {
  const [room, setRoom] = useState<PvpRoomView | null>(null);
  const [roomKind, setRoomKind] = useState<RoomKind>("public");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [looked, setLooked] = useState(false);
  const [pick, setPick] = useState<{ element?: Element; profession?: Profession }>({});

  const apply = useCallback(
    (r: { status: number; data: Json }) => {
      if (r.status === 200) {
        const v = r.data.room as PvpRoomView;
        setRoom(v);
        setMessage("");
        if (v.matchId) onMatch(v.matchId);
        return true;
      }
      setMessage(roomError(r.data));
      return false;
    },
    [onMatch],
  );

  const poll = useCallback(async () => {
    const r = await call("/api/pvp/rooms");
    setLooked(true);
    if (r.status === 200) apply(r);
    else if (r.status === 404 || r.status === 403) setRoom(null);
  }, [apply]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải phòng hiện tại khi vào màn
    void poll();
    const id = window.setInterval(() => void poll(), POLL_MS);
    return () => window.clearInterval(id);
  }, [poll]);

  const act = async (body: Json) => {
    setBusy(true);
    const r = await call("/api/pvp/rooms", body);
    setBusy(false);
    return apply(r);
  };

  const leave = async () => {
    setBusy(true);
    await call("/api/pvp/rooms", { action: "leave" });
    setBusy(false);
    setRoom(null);
    onExit();
  };

  if (!looked)
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">Đang tải…</span>
        <Skeleton className="h-40" />
        <Skeleton className="h-12 w-48" />
      </div>
    );

  if (!room || room.status === "closed") {
    return (
      <div className="flex flex-col gap-4 xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-2 xl:grid-rows-[minmax(0,1fr)_auto]">
        <OrnateFrame className="flex flex-col gap-4">
          <SectionTitle description="Giao hữu 3vs3, mỗi người một tướng, mỗi phe ba chỗ. Không tính điểm, không có vàng.">Phòng 3vs3</SectionTitle>
          <RoomKindPicker value={roomKind} onChange={setRoomKind} />
          <p className="text-sm text-on-wood-soft">Phòng công khai hiện trong danh sách cho ai cũng vào được. Phòng khóa chỉ người có mã mới vào.</p>
          {message && <Alert role="alert">{message}</Alert>}
        </OrnateFrame>
        <OrnateFrame className="flex min-h-0 flex-col gap-4">
          <RoomList<PvpOpenRoom> url="/api/pvp/rooms" busy={busy} onEnter={(r) => void act({ action: "join", code: r.code })} />
        </OrnateFrame>
        <div className="ui-frame ui-frame--plain flex flex-wrap items-center justify-between gap-3 p-4 xl:col-span-2 xl:py-3">
          <RoomActions busy={busy} kind={roomKind} onHost={() => void act({ action: "create", access: roomKind })} onJoin={(code) => void act({ action: "join", code })} />
          <Button variant="secondary" disabled={busy} onClick={onExit}>Quay lại</Button>
        </div>
      </div>
    );
  }

  const mine = room.slots.find((x) => x.mine);
  const myHero = mine?.hero ?? null;
  const chosen = room.heroes.find((h) => h.id === myHero?.id);
  const side = (from: number, label: string) => (
    <div className="flex flex-col gap-2">
      <p className="font-bold text-title-on-wood">{label}</p>
      {room.slots.slice(from, from + 3).map((x) => (
        <FrameInset key={x.slot} className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-on-wood">
              {x.occupied ? `${x.name ?? "Hào kiệt"}${x.host ? " (chủ phòng)" : ""}${x.mine ? ", bạn" : ""}` : "Chỗ trống"}
            </p>
            {x.hero && (
              <p className="text-sm text-on-wood-soft">
                {x.hero.name}, cấp {x.hero.level}, {PROFESSION_NAME[x.hero.profession as keyof typeof PROFESSION_NAME] ?? x.hero.profession}, {ELEMENT_NAME[x.hero.element]}
              </p>
            )}
            {x.occupied && !x.hero && <p className="text-sm text-on-wood-soft">Chưa chọn tướng</p>}
          </div>
          {!x.occupied && room.you.slot !== null && (
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => void act({ action: "move", slot: x.slot })}>
              Ngồi đây
            </Button>
          )}
        </FrameInset>
      ))}
    </div>
  );

  return (
    <OrnateFrame className="flex flex-col gap-4">
      <SectionTitle description="Đưa mã này cho bạn bè để họ vào phòng. Rời màn quá 3 phút sẽ mất chỗ. Mất mạng rồi vào lại trong 3 phút vẫn về phòng này.">
        Phòng 3vs3
      </SectionTitle>
      <RoomCode code={room.code} />
      {message && <Alert role="alert">{message}</Alert>}
      <div className="grid gap-3 md:grid-cols-2">
        {side(0, "Phe thứ nhất")}
        {side(3, "Phe thứ hai")}
      </div>
      <div className="flex flex-wrap items-end gap-3" role="group" aria-label="Chọn tướng">
        <label className="flex flex-col gap-1 text-sm text-on-wood-soft">
          Tướng của bạn
          <Select
            value={myHero?.id ?? ""}
            disabled={busy}
            onChange={(e) => e.target.value && void act({ action: "hero", hero: e.target.value, element: pick.element, profession: pick.profession })}
          >
            <option value="">Chọn tướng</option>
            {room.heroes.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}, cấp {h.level}
              </option>
            ))}
          </Select>
        </label>
        {myHero?.id === MAIN_ID && chosen && (
          <>
            <div className="flex flex-col gap-1 text-sm text-on-wood-soft">
              Nghề
              <ProfessionDropdown label="Nghề Đinh Bộ Lĩnh" allLabel={null} showLabel value={pick.profession ?? myHero.profession}
                onChange={(profession) => {
                  if (!profession) return;
                  setPick((p) => ({ ...p, profession }));
                  void act({ action: "hero", hero: myHero.id, element: pick.element ?? myHero.element, profession });
                }} />
            </div>
            <div className="flex flex-col gap-1 text-sm text-on-wood-soft">
              Hệ
              <ElementDropdown label="Hệ Đinh Bộ Lĩnh" allLabel={null} showLabel alignEnd value={pick.element ?? myHero.element}
                onChange={(element) => {
                  if (!element) return;
                  setPick((p) => ({ ...p, element }));
                  void act({ action: "hero", hero: myHero.id, element, profession: pick.profession ?? myHero.profession });
                }} />
            </div>
          </>
        )}
      </div>
      <p className="text-sm text-on-wood-soft">Cấp và trang bị theo hồ sơ của từng tướng. Mỗi trận chỉ một người được chọn Đinh Bộ Lĩnh.</p>
      {room.you.host ? (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-h-11 items-center gap-2 text-on-wood">
            <input type="checkbox" checked={room.fillAi} disabled={busy} onChange={(e) => void act({ action: "fill", fillAi: e.target.checked })} />
            Chỗ trống do máy điều khiển
          </label>
          <label className="flex min-h-11 items-center gap-2 text-on-wood">
            <input type="checkbox" checked={room.access === "public"} disabled={busy} onChange={(e) => void act({ action: "access", access: e.target.checked ? "public" : "locked" })} />
            Phòng công khai
          </label>
          <Button size="lg" disabled={busy || room.startBlock !== null} onClick={() => void act({ action: "start" })}>
            Bắt đầu trận
          </Button>
          {room.startBlock && <p className="text-sm text-on-wood-soft">{ROOM_ERROR[room.startBlock]}</p>}
        </div>
      ) : (
        <p role="status" className="text-on-wood-soft">Chờ chủ phòng bắt đầu trận.</p>
      )}
      <div>
        <Button variant="secondary" disabled={busy} onClick={() => void leave()}>
          Rời phòng
        </Button>
      </div>
    </OrnateFrame>
  );
}
