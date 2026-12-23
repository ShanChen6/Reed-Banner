"use client";

import { BottomSheet, FrameDialog, ModeBanner, ModeScreen, OrnateFrame, SectionTitle, StepScreen, fillPhoneHeight } from "@/components/game-ui";
import { Alert, Button, Tabs, XIcon, choiceVariants } from "@/components/ui";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";
import { CheckIcon, FlagIcon, RefreshIcon, SwordsIcon, TrophyIcon } from "@/components/ui/icons";

// Quần Hùng: điểm và thành tích, đội phòng thủ (bản chụp đội 3vs3 đang chọn), 3 đối thủ đang bày.
// Đánh dùng đội 3vs3 đang chọn ở hồ sơ; đối thủ do AI điều khiển.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ARENA_DIFFICULTY, ARENA_MODE_NAME, ARENA_TIERS as CORE_ARENA_TIERS, ARENA_WIN_GOLD, MAIN_ID, arenaTeam, companionById, ownsCompanion, progressOf, teamPower, type ArenaMember, type Element } from "@/core";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { HeroArt, HeroBuildBadges } from "../art/HeroPickCard";
import { Portrait } from "../art/portraits";
import { DIFFICULTY_NAME, ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import {
  createOnline,
  fetchArena,
  fetchProfile,
  ONLINE_BATTLE_KEY,
  ONLINE_ERROR_TEXT,
  type ArenaResponse,
} from "../battle/online";
import RankRewardsPanel from "../rankRewards/RankRewardsPanel";
import { BoardColumns, SeasonBoardPanel } from "../leaderboard/boards";
import { useScene } from "../SceneContext";
import { GuideSheetButton, ModeGuideTabs, type ModePlayTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import { PhoneElementFilter, PhoneHeroGrid, PhoneHeroTile, PhoneTeamStrip } from "../art/PhoneHeroPicker";
import PvpBattle from "./PvpBattle";
import PvpPanel, { probePvp } from "./PvpPanel";
import HeroGrid from "./HeroGrid";
import { TierBadge, TierLadder, tierIndex } from "../leaderboard/RankBoard";
import { TIERS, tierClaimNote, tierErrorNote, tierRewards } from "./tiers";
import { PvpTierPanel } from "./PvpPanel";
import { useProfile } from "../profile/useProfile";
import { useAudio } from "../audio/AudioProvider";

const ATTACK_KEY = "coLau.arena.attack";


/** Thành viên đội đối thủ: chân dung, tên một dòng, hệ nghề chỉ icon (Shan 13/12/2026). */
function Members({ list }: { list: readonly ArenaMember[] }) {
  return (
    <ul className="flex flex-col gap-1.5 max-sm:flex-row max-sm:gap-2">
      {list.map((m, i) => (
        <li key={`${m.id}-${i}`} className="ui-frame-inset flex items-center gap-2 p-1.5 max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none">
          <Portrait id={m.id} element={m.element} profession={m.profession} className="size-9 shrink-0" />
          <div className="min-w-0 text-caption max-sm:sr-only">
            <p className="truncate text-sm font-semibold text-on-wood">{m.name}</p>
            <p className="flex items-center gap-1 text-on-wood-soft">
              <ElementIcon element={m.element} className="size-3.5" />
              <ProfessionIcon profession={m.profession} className="size-3.5" />
              <span className="sr-only">{ELEMENT_NAME[m.element]}, {PROFESSION_NAME[m.profession]},</span>
              cấp {m.level}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Đội phòng thủ một hàng chân dung; tên và cấp hiện khi rê chuột. */
function MemberIcons({ list }: { list: readonly ArenaMember[] }) {
  return (
    <ul className="flex gap-2">
      {list.map((m, i) => (
        <li key={`${m.id}-${i}`} title={`${m.name}, cấp ${m.level}`}>
          <Portrait id={m.id} element={m.element} profession={m.profession} className="size-11" />
          <span className="sr-only">{m.name}, cấp {m.level}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ArenaScreen() {
  const { go } = useScene();
  const { play: playSound } = useAudio();
  const [data, setData] = useState<ArenaResponse | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [boardMode, setBoardMode] = useState<"ghost" | "pvp">("ghost");
  // Dấu tích "đã cập nhật" trên nút đội phòng thủ tự trở lại icon làm mới sau vài giây.
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(t);
  }, [notice]);
  const [tierNote, setTierNote] = useState<string | null>(null);

  /** Thư Hùng (PvP) chỉ hiện khi máy chủ bật cờ; đang có trận dở hoặc đang chờ ghép thì mở sẵn. */
  const [pvpOpen, setPvpOpen] = useState(false);
  const [pvpProbed, setPvpProbed] = useState(false);
  const [mode, setMode] = useState<"ghost" | "pvp">("ghost");
  const [pvpBusy, setPvpBusy] = useState(false);
  /** Trận Thư Hùng đang đánh: chiếm cả màn như Giao Tranh. */
  const [pvpMatch, setPvpMatch] = useState<string | null>(null);
  /** Hộp chọn tướng ra trận (thay khung mở rộng, Shan 13/12/2026). */
  const [picking, setPicking] = useState(false);
  /** Hai tướng đi cùng Đinh Bộ Lĩnh khi đánh bóng ma; null là chưa chọn, lấy theo đội 3vs3 ở Doanh Trại. */
  const [picks, setPicks] = useState<readonly string[] | null>(null);
  const { profile, loadError: profileError } = useProfile();
  const owned = useMemo(
    () => (profile ? Object.keys(profile.companions).filter((id) => ownsCompanion(profile, id) && companionById(id)) : []),
    [profile],
  );
  const savedPicks = useMemo(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem(ATTACK_KEY) ?? "null") as unknown;
      return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string" && owned.includes(id)).slice(0, 2) : null;
    } catch {
      return null;
    }
  }, [owned]);
  const lineup = picks ?? (savedPicks && savedPicks.length === 2 ? savedPicks : profile ? profile.team.filter((id) => owned.includes(id)).slice(0, 2) : []);
  const choosePicks = (next: readonly string[]) => {
    setPicks(next);
    try {
      window.localStorage.setItem(ATTACK_KEY, JSON.stringify(next));
    } catch {
      // Không nhớ được thì lần sau lấy theo Doanh Trại.
    }
  };
  const attackPower = profile && lineup.length === 2 ? teamPower(arenaTeam(profile, lineup)) : 0;
  const heroes = useMemo(
    () =>
      profile
        ? owned
            .map((id) => {
              const c = companionById(id)!;
              return { id, name: c.name, element: c.element, profession: c.profession, level: progressOf(profile, id).level };
            })
            .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name, "vi"))
        : [],
    [owned, profile],
  );

  // Điện thoại (Shan 16/12/2026, "nội dung chính + dải đội"): màn đầu là đối thủ và đội phòng thủ, trên có dải đội ra
  // trận; bấm dải mở màn chọn đội toàn phần (StepScreen).
  const phone = useMediaQuery(PHONE_QUERY);
  const [teamOpen, setTeamOpen] = useState(false);
  const [heroElement, setHeroElement] = useState<Element | null>(null);
  const [defenseOpen, setDefenseOpen] = useState(false);
  const offersRef = useRef<HTMLUListElement>(null);
  const offersReady = data?.offers !== undefined;
  useLayoutEffect(() => {
    const ul = offersRef.current;
    if (!ul || !phone || !offersReady) return;
    return fillPhoneHeight(ul, 160);
  }, [phone, offersReady]);

  useEffect(() => {
    void fetchArena().then(setData);
    void probePvp().then((p) => {
      setPvpOpen(p.available);
      setPvpProbed(true);
      if (p.available && p.busy) setMode("pvp");
    });
  }, []);

  // Chờ đủ hồ sơ (dải đội, đội ra trận) và thẻ Thư Hùng rồi mới bày màn: hiện từng phần thì phần đến sau đẩy phần đã hiện.
  const ready = (profile !== null || profileError) && pvpProbed;
  if (data?.rating === undefined || !ready) {
    return (
      <ModeScreen card fit="scroll" label="Quần Hùng">
        {data && data.rating === undefined ? (
          <p role="alert" className="py-24 text-center text-on-wood-soft">Chưa mở được Quần Hùng. Xin tải lại trang.</p>
        ) : (
          <SceneSkeleton scene="ARENA" label="Đang tải Quần Hùng…" />
        )}
      </ModeScreen>
    );
  }

  const left = data.attacksLeft ?? 0;
  const offers = data.offers ?? [];

  const claimTier = async (tier: string) => {
    setBusy(`tier-${tier}`);
    setTierNote(null);
    const next = await fetchArena("claimTier", tier);
    setBusy(null);
    if (next.rating === undefined) return setMessage(ONLINE_ERROR_TEXT[next.error ?? "network"] ?? "Có trục trặc chưa rõ. Xin thử lại.");
    setData(next);
    if (next.claimed) {
      setTierNote(tierClaimNote(next.claimed));
      playSound("ui.reward");
      void fetchProfile();
    } else setTierNote(tierErrorNote(next.claimError));
  };

  const command = async (action: "defend" | "refresh") => {
    setBusy(action);
    setMessage(null);
    setNotice(null);
    const next = await fetchArena(action);
    setBusy(null);
    if (next.rating === undefined)
      return setMessage(ONLINE_ERROR_TEXT[next.error ?? "network"] ?? "Có trục trặc chưa rõ. Xin thử lại.");
    setData(next);
    if (action === "defend") setNotice("Đã cập nhật đội phòng thủ.");
    // Đổi đối thủ: các đội phòng thủ (bóng của người chơi khác) hiện ra.
    else if ((next.offers ?? []).length > 0) playSound("arena.ghost");
  };

  const attack = async (index: number) => {
    setBusy(`attack${index}`);
    setMessage(null);
    setNotice(null);
    const res = await createOnline({
      mode: "3v3",
      element: "moc",
      profession: "tuongSi",
      companions: lineup,
      difficulty: "hard",
      arena: index,
    });
    if (!res.id) {
      setBusy(null);
      setMessage(
        ONLINE_ERROR_TEXT[res.error ?? "network"] ?? "Chưa bày được trận. Xin thử lại.",
      );
      if (res.error === "arenaGone") void fetchArena().then(setData);
      return;
    }
    try {
      window.localStorage.setItem(ONLINE_BATTLE_KEY, res.id);
    } catch {
      // Không lưu được thì phân cảnh trận không tự tiếp tục.
    }
    go("PLAYING", { resume: "1" });
  };

  // Hai cách đấu là hai thẻ ngang hàng Công trạng, Hướng dẫn (thay thẻ "Chơi", 21/11/2026). Đang có trận Thư Hùng dở thì
  // giữ ở thẻ đó. Chưa bật Thư Hùng thì chỉ còn thẻ Phá Doanh.
  const shown = pvpOpen ? mode : "ghost";
  const playTabs: ModePlayTabs = {
    items: [
      { value: "ghost", label: ARENA_MODE_NAME.ghost, icon: FlagIcon },
      ...(pvpOpen ? [{ value: "pvp", label: ARENA_MODE_NAME.pvp, icon: SwordsIcon }] : []),
    ],
    value: shown,
    onChange: (next) => {
      if (next === "pvp") setMode("pvp");
      else if (!pvpBusy) setMode("ghost");
    },
  };

  const defenseBody = (
    <>
              <div className="flex flex-wrap items-center gap-3">
                {data.defense && <MemberIcons list={data.defense.members} />}
                {/* Nút icon (Shan 14/12/2026): cập nhật xong icon đổi thành dấu tích, không thêm dòng báo làm đẩy thẻ. */}
                <Button variant="secondary" size="sm" type="button" disabled={busy !== null} onClick={() => void command("defend")}
                  className="ml-auto min-w-11 px-0" aria-label="Cập nhật đội phòng thủ theo Doanh Trại" title={notice ?? "Cập nhật đội phòng thủ theo Doanh Trại"}>
                  {notice ? <CheckIcon className="size-5 text-jade" /> : <RefreshIcon className={cn("size-5", busy === "defend" && "animate-spin")} />}
                </Button>
                <span role="status" className="sr-only">{notice}</span>
              </div>
              <dl className="grid grid-cols-3 gap-2 text-center">
                <Stat label="Đánh" value={`${data.wins ?? 0} thắng, ${data.losses ?? 0} thua`} />
                <Stat label="Bị đánh" value={`${data.defenseWins ?? 0} giữ, ${data.defenseLosses ?? 0} mất`} />
                <Stat label="Thắng được" value={`+${ARENA_WIN_GOLD} vàng`} />
              </dl>
    </>
  );
  if (pvpMatch) return <PvpBattle key={pvpMatch} id={pvpMatch} onExit={() => setPvpMatch(null)} />;

  return (
    <ModeScreen card fit="scroll" label="Quần Hùng">
      <ModeBanner fit
        title="Quần Hùng"
        kicker={ARENA_MODE_NAME[shown]}
        art="/art/home/arena.webp"
        description={
          shown === "pvp"
            ? "Đấu trực tiếp với hào kiệt khác, mỗi lượt 30 giây. Thắng cộng điểm hạng Thư Hùng, thua trừ điểm."
            : `Phá doanh trại của hào kiệt khác: đánh đội phòng thủ do máy điều khiển ở mức ${DIFFICULTY_NAME[ARENA_DIFFICULTY]}. Thắng cộng điểm, thua trừ điểm.`
        }
        stats={[
          { label: "Điểm", value: data.rating },
          { label: "Hạng", value: data.rank != null ? `#${data.rank}` : "–" },
          { label: "Bậc", value: TIERS[tierIndex(TIERS, data.rating)]!.name },
          { label: "Lượt hôm nay", value: `${left}/${data.attacksPerDay ?? 0}` },
        ]}
      />
      <ModeGuideTabs fit
        scene="ARENA"
        playTabs={playTabs}
        extraTabs={[
          {
            value: "board",
            label: "Công trạng",
            icon: TrophyIcon,
            content: (
              // Hai cột như Chiến tích Trận Đồ (Shan chọn 14/12/2026): trái thang bậc, phải thưởng hạng và bảng mùa, mỗi cột chạm
              // đáy khung. Có Thư Hùng thì thẻ con chọn cách đấu, mỗi lần một thang bậc để cột không phải cuộn.
              <BoardColumns
                left={
                  <>
                    {pvpOpen && (
                      <Tabs
                        label="Cách đấu"
                        value={boardMode}
                        onChange={setBoardMode}
                        size="sm"
                        items={[{ value: "ghost", label: ARENA_MODE_NAME.ghost }, { value: "pvp", label: ARENA_MODE_NAME.pvp }]}
                      />
                    )}
                    {boardPair(
                      boardMode === "pvp" && pvpOpen,
                      <OrnateFrame className="flex flex-col gap-2">
                        <h2 className="font-bold text-frame-gold">Bậc {ARENA_MODE_NAME.ghost}</h2>
                        <TierLadder
                          tiers={TIERS}
                          score={data.rating}
                          label="Bậc hạng Quần Hùng"
                          rewards={tierRewards((id) => (data.tierClaims ?? []).includes(id))}
                          onClaim={(i) => void claimTier(CORE_ARENA_TIERS[i]!.id)}
                          busy={busy !== null}
                        />
                        {tierNote && <p role="status" className="text-sm text-jade">{tierNote}</p>}
                        <p className="text-caption text-on-wood-soft">Lần đầu đạt mỗi bậc nhận vàng và một món trang bị hệ của Đinh Bộ Lĩnh, mỗi bậc một lần; tụt bậc không mất thưởng đã nhận.</p>
                      </OrnateFrame>,
                      pvpOpen ? <PvpTierPanel /> : null,
                    )}
                  </>
                }
                right={boardPair(
                  boardMode === "pvp" && pvpOpen,
                  <>
                    <RankRewardsPanel mode="arena" />
                    <SeasonBoardPanel
                      board="arena"
                      title={pvpOpen ? `Công trạng mùa ${ARENA_MODE_NAME.ghost}` : undefined}
                      myExtra={<TierBadge tier={TIERS[tierIndex(TIERS, data.rating)]!} index={tierIndex(TIERS, data.rating)} size="sm" />}
                    />
                  </>,
                  pvpOpen ? (
                    <>
                      <RankRewardsPanel mode="pvp" />
                      <SeasonBoardPanel board="pvp" title={`Công trạng mùa ${ARENA_MODE_NAME.pvp}`} />
                    </>
                  ) : null,
                )}
              />
            ),
          },
        ]}
      >
        {pvpBusy && shown === "pvp" && <p role="note" className="text-caption text-on-wood-soft">Đang có trận {ARENA_MODE_NAME.pvp} dở, đánh xong mới sang được {ARENA_MODE_NAME.ghost}.</p>}
        {shown === "pvp" ? <PvpPanel onBusyChange={setPvpBusy} onMatch={setPvpMatch} /> : (
          <>

      {/* Phá Doanh vừa một màn (Shan 13/12/2026): trái đội ta (thẻ tranh, đổi tướng mở hộp) và đội phòng thủ, phải ba đối thủ. */}
      <div className="grid gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Cửa sổ thấp: thẻ tướng giữ đủ cao để thấy mặt, cột trái tự cuộn. */}
        <div className="ui-scroll-fade flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto">
          {profile && (
            <OrnateFrame className="flex flex-col gap-3 max-sm:hidden xl:min-h-[19rem] xl:flex-1 landscape-short:flex-none! tab-land:flex-none!">
              <SectionTitle
                description="Bấm ô trống để chọn tướng, bấm tướng để bỏ."
                action={<span className="text-sm text-on-wood-soft">Lực chiến <strong className="text-title-on-wood tabular-nums">{attackPower || "–"}</strong></span>}
              >
                Đội ra trận
              </SectionTitle>
              <ul aria-label="Đội ra trận" className="ui-lineup grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1 landscape-short:flex-none! tab-land:flex-none!">
                <li>
                  <div className="ui-lineup__slot" data-state="leader" data-art="">
                    <span className="ui-lineup__art"><HeroArt id={MAIN_ID} element={profile.element} profession={profile.profession} /></span>
                    <HeroBuildBadges element={profile.element} profession={profile.profession} />
                    <span className="ui-lineup__caption">
                      <strong className="ui-lineup__name">Đinh Bộ Lĩnh</strong>
                      <span className="ui-lineup__meta text-frame-gold">Thủ lĩnh</span>
                    </span>
                  </div>
                </li>
                {[0, 1].map((slot) => {
                  const id = lineup[slot];
                  const c = id ? companionById(id) : null;
                  if (!id || !c) {
                    return (
                      <li key={`empty-${slot}`}>
                        <button type="button" onClick={() => setPicking(true)} className="ui-lineup__slot" data-state="empty">
                          <span aria-hidden className="ui-lineup__plus">+</span>
                          <span className="ui-lineup__meta">Chọn tướng</span>
                        </button>
                      </li>
                    );
                  }
                  return (
                    <li key={id}>
                      <button type="button" onClick={() => choosePicks(lineup.filter((x) => x !== id))}
                        aria-label={`Bỏ ${c.name} khỏi đội ra trận`} title={`Bỏ ${c.name} khỏi đội ra trận`}
                        className="ui-lineup__slot" data-state="filled" data-art="">
                        <span className="ui-lineup__art"><HeroArt id={id} element={c.element} profession={c.profession} /></span>
                        <HeroBuildBadges element={c.element} profession={c.profession} />
                        <XIcon aria-hidden className="ui-lineup__remove" />
                        <span className="ui-lineup__caption">
                          <strong className="ui-lineup__name">{c.name}</strong>
                          <span className="ui-lineup__meta">Cấp {progressOf(profile, id).level}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPicking(true)}>Đổi tướng ({owned.length})</Button>
                <Button variant="secondary" size="sm" onClick={() => choosePicks(profile.team.filter((id) => owned.includes(id)).slice(0, 2))}>
                  Theo Doanh Trại
                </Button>
                <Button variant="secondary" size="sm" disabled={heroes.length < 2} onClick={() => choosePicks(heroes.slice(0, 2).map((h) => h.id))}>
                  Cấp cao nhất
                </Button>
              </div>
            </OrnateFrame>
          )}
          {profile && (
            <div className="sm:hidden"><PhoneTeamStrip label={`Đội ra trận, lực chiến ${attackPower || "chưa đủ"}`} slots={3} action="Đổi đội"
              onOpen={() => setTeamOpen(true)}
              members={[MAIN_ID, ...lineup].flatMap((id) => {
                const c = id !== MAIN_ID ? companionById(id) : null;
                return [{ id, name: c?.name ?? "Đinh Bộ Lĩnh", element: c?.element ?? profile.element, profession: c?.profession ?? profile.profession }];
              })} /></div>
          )}

          {profile && (
            <button type="button" aria-haspopup="dialog" onClick={() => setDefenseOpen(true)}
              className="ui-frame-inset flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm sm:hidden">
              <span className="font-semibold text-title-on-wood">Đội phòng thủ</span>
              <span className="text-on-wood-soft">
                {data.defense ? <>Lực chiến <strong className="tabular-nums text-title-on-wood">{data.defense.power}</strong>, </> : null}
                {data.wins ?? 0} thắng, {data.losses ?? 0} thua
              </span>
            </button>
          )}
          {(
            <OrnateFrame className="flex flex-col gap-3 max-sm:hidden">
              <SectionTitle
                description="Người khác đánh với bản chụp đội này."
                action={data.defense ? <span className="text-sm text-on-wood-soft">Lực chiến <strong className="text-title-on-wood tabular-nums">{data.defense.power}</strong></span> : undefined}
              >
                Đội phòng thủ
              </SectionTitle>
              {defenseBody}
            </OrnateFrame>
          )}
        </div>

        {(
        <OrnateFrame className="flex min-w-0 flex-col gap-3 xl:min-h-0" data-phone-fit={phone || undefined}>
          <SectionTitle
            description={phone ? undefined : "Đối thủ gần điểm và lực chiến của bạn. Điểm càng cao, thắng càng nhiều điểm."}
            action={
              <Button variant="secondary" size="sm" type="button" disabled={busy !== null} onClick={() => void command("refresh")}>
                {busy === "refresh" ? "Đang tìm…" : "Đổi đối thủ"}
              </Button>
            }
          >
            Chọn đối thủ
          </SectionTitle>
          {message && (
            <Alert tone="error" className="p-3 text-sm">
              {message}
            </Alert>
          )}
          {left <= 0 && (
            <Alert tone="warning" className="p-3 text-sm">
              Hôm nay đã hết lượt. Lượt mới lúc 0 giờ.
            </Alert>
          )}
          {/* Điện thoại (Shan 16/12/2026, "danh sách tự cuộn + gọn bớt"): mỗi đối thủ một hàng (tên, đội, nút Đánh),
              danh sách cuộn trong khung vừa phần còn lại của màn. */}
          <ul ref={offersRef} aria-label="Đối thủ" className="ui-scroll-fade grid gap-3 max-sm:gap-2 max-sm:overflow-y-auto max-sm:overscroll-contain md:grid-cols-3 xl:min-h-0 xl:flex-1">
            {offers.map((o, i) => (
              <li key={`${o.name}-${i}`} className="ui-frame-inset flex min-w-0 flex-col gap-2 p-3 max-sm:flex-row max-sm:items-center max-sm:p-2">
                {/* Gọn (Shan 13/12/2026): chỉ tên và đội hình; điểm, lực chiến đọc ở title. Bỏ nhãn so sức (làm lệch thẻ). */}
                <div className="flex min-w-0 flex-col gap-2 max-sm:flex-1 max-sm:gap-1">
                  <p className="truncate text-base font-bold text-on-wood max-sm:text-sm" title={`${o.name}: ${o.rating} điểm, lực chiến ${o.power}`}>{o.name}</p>
                  <Members list={o.members} />
                </div>
                <Button
                  type="button"
                  disabled={busy !== null || left <= 0 || lineup.length < 2}
                  onClick={() => void attack(i)}
                  className="mt-auto min-h-11 max-sm:mt-0 max-sm:shrink-0 max-sm:px-4"
                >
                  {busy === `attack${i}` ? "Đang vào trận…" : "Đánh"}
                </Button>
              </li>
            ))}
          </ul>
        </OrnateFrame>
        )}
      </div>
      {phone && (
        <BottomSheet open={defenseOpen} onClose={() => setDefenseOpen(false)}
          title={data.defense ? `Đội phòng thủ, lực chiến ${data.defense.power}` : "Đội phòng thủ"}>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-on-wood-soft">Người khác đánh với bản chụp đội này.</p>
            {defenseBody}
          </div>
        </BottomSheet>
      )}
      {profile && phone && teamOpen && (
        <StepScreen title="Quần Hùng" subtitle={`Đội ra trận, lực chiến ${attackPower || "chưa đủ"}`} onBack={() => setTeamOpen(false)}
          backLabel="Về chọn đối thủ"
          aside={<GuideSheetButton scene="ARENA" className="flex size-11 items-center justify-center rounded-lg text-on-wood hover:text-title-on-wood" />}
          toolbar={
            <>
              <ul aria-label="Đội ra trận" className="grid grid-cols-3 gap-2">
                {[MAIN_ID, lineup[0], lineup[1]].map((id, slot) => {
                  const c = id && id !== MAIN_ID ? companionById(id) : null;
                  if (slot === 0) {
                    return (
                      <li key="leader" className={choiceVariants({ className: "pointer-events-none h-full min-h-20 w-full flex-col gap-0.5 p-1.5 font-normal" })}>
                        <Portrait id={MAIN_ID} element={profile.element} profession={profile.profession} className="size-11" />
                        <span className="text-caption font-semibold">Thủ lĩnh</span>
                      </li>
                    );
                  }
                  return (
                    <li key={id ?? `empty-${slot}`}>
                      {id && c ? (
                        <button type="button" aria-label={`Bỏ ${c.name} khỏi đội ra trận`} onClick={() => choosePicks(lineup.filter((x) => x !== id))}
                          className={choiceVariants({ className: "relative h-full min-h-20 w-full flex-col gap-0.5 p-1.5 font-normal" })}>
                          <Portrait id={id} element={c.element} profession={c.profession} className="size-11" />
                          <span className="w-full truncate text-caption font-semibold">{c.name}</span>
                        </button>
                      ) : (
                        <div className="flex h-full min-h-20 items-center justify-center rounded-lg border border-dashed border-frame-line p-1.5 text-center text-caption text-on-wood-soft">
                          Tướng {slot}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <PhoneElementFilter element={heroElement} onElement={setHeroElement} />
            </>
          }
          footer={
            <>
              <div aria-live="polite" data-testid="lineup-status" className="flex min-w-0 flex-1 flex-col items-start gap-1 text-sm text-on-wood-soft">
                <span>Đã chọn {lineup.length}/2 tướng</span>
                <button type="button" disabled={heroes.length < 2} onClick={() => choosePicks(heroes.slice(0, 2).map((h) => h.id))}
                  className="text-caption text-frame-gold underline underline-offset-2">
                  Cấp cao nhất
                </button>
              </div>
              <Button type="button" disabled={lineup.length < 2} onClick={() => setTeamOpen(false)} className="min-h-11 shrink-0 px-5">Xong</Button>
            </>
          }>
          <PhoneHeroGrid label="Tướng ra trận" empty={heroes.length === 0 && "Chưa có tướng nào."}>
            {heroes.filter((h) => !heroElement || h.element === heroElement).map((h) => {
              const on = lineup.includes(h.id);
              const full = lineup.length >= 2 && !on;
              return (
                <PhoneHeroTile key={h.id} id={h.id} name={h.name} element={h.element} profession={h.profession} meta={`Cấp ${h.level}`}
                  selected={on} disabled={full} reason={full ? "Bỏ bớt một tướng để đổi" : null}
                  onClick={() => choosePicks(on ? lineup.filter((x) => x !== h.id) : [...lineup, h.id].slice(0, 2))} />
              );
            })}
          </PhoneHeroGrid>
        </StepScreen>
      )}
      {profile && (
        <FrameDialog open={picking} title={`Chọn tướng ra trận (${lineup.length}/2)`} onClose={() => setPicking(false)}>
          <HeroGrid
            label="Tướng ra trận"
            items={heroes.map((h) => ({ ...h, blocked: lineup.length >= 2 && !lineup.includes(h.id) ? "Bỏ bớt một tướng để đổi" : null }))}
            selected={null}
            isSelected={(id) => lineup.includes(id)}
            onSelect={(id) => {
              const next = lineup.includes(id) ? lineup.filter((x) => x !== id) : [...lineup, id].slice(0, 2);
              choosePicks(next);
              if (next.length === 2 && !lineup.includes(id)) setPicking(false);
            }}
          />
        </FrameDialog>
      )}
          </>
        )}
      </ModeGuideTabs>
    </ModeScreen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="ui-frame-inset p-2">
      <dt className="text-caption tracking-wide text-on-wood-soft uppercase">{label}</dt>
      <dd className="text-caption font-bold text-on-wood tabular-nums">{value}</dd>
    </div>
  );
}

/**
 * Hai bộ nội dung Công trạng (Phá Doanh, Thư Hùng) cùng dựng sẵn, chỉ ẩn bộ không chọn: đổi thẻ không phải chờ tải bảng nên
 * không nhảy layout (Shan báo 14/12/2026). Bộ ẩn đặt trước để bộ đang hiện là con cuối, giãn chạm đáy theo `.ui-board-cols`.
 */
function boardPair(showPvp: boolean, ghost: ReactNode, pvp: ReactNode): ReactNode {
  const wrap = (key: string, on: boolean, node: ReactNode) => (
    <div key={key} className="ui-board-mode" style={on ? undefined : { display: "none" }}>
      {node}
    </div>
  );
  if (pvp === null) return ghost;
  return showPvp ? [wrap("ghost", false, ghost), wrap("pvp", true, pvp)] : [wrap("pvp", false, pvp), wrap("ghost", true, ghost)];
}
