"use client";

import { filterHeroes, HeroFilterRow, useHeroFilter } from "../arena/HeroFilterBar";
import { HeroPickDialog, HeroSlot } from "../arena/TeamSlots";
import { ModeBanner, ModeScreen, OrnateFrame, SectionTitle, StepScreen } from "@/components/game-ui";
import { Alert, Button, ChoiceChip, buttonVariants } from "@/components/ui";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { GiftIcon, ShieldIcon, TrophyIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

// Trấn Ải: chọn đội phòng thủ và doanh trại trước khi bắt đầu lượt chơi mới; có lượt chơi đang dở (hồ sơ trỏ tới
// trận còn mở) thì hiện tiến độ để vào lại hoặc dừng ghi điểm.

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  newSurvivalRun,
  ownsCompanion,
  profileTeam,
  progressOf,
  SURVIVAL_RESERVE_HEAL,
  survivalWave,
  type MatchView,
  type GearItem,
  SURVIVAL_TIERS,
  type SurvivalAction,
  type Profile,
} from "@/core";
import { Portrait } from "../art/portraits";
import { DIFFICULTY_NAME } from "../battle/labels";
import {
  actOnline,
  createOnline,
  fetchOnline,
  fetchProfile,
  ONLINE_BATTLE_KEY,
  ONLINE_ERROR_TEXT,
} from "../battle/online";
import RankRewardsPanel from "../rankRewards/RankRewardsPanel";
import { BoardColumns, SeasonBoardPanel } from "../leaderboard/boards";
import { SceneLink, useScene } from "../SceneContext";
import {
  EMPTY_SURVIVAL_SLOTS,
  SURVIVAL_SLOT_LABEL,
  cleanSurvivalSlots,
  suggestSurvivalSlots,
  survivalRosterPayload,
  survivalTargetSlot,
  toggleSurvivalSlot,
  validateSurvivalRosterSelection,
  type SurvivalSlots,
} from "./roster-selection";
import { GuideSheetButton, ModeGuideTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import { PhoneHeroGrid, PhoneHeroTile, PhoneTeamStrip } from "../art/PhoneHeroPicker";
import SurvivalBreakScreen from "./SurvivalBreakScreen";
import { TierLadder } from "../leaderboard/RankBoard";
import { SURVIVAL_LADDER, tierClaimNote, tierErrorNote, tierRewards } from "../arena/tiers";
import { useAudio } from "../audio/AudioProvider";

const pct = (x: number) => `${Math.round(x * 100)}%`;

const SELECTION_ERROR: Record<
  NonNullable<ReturnType<typeof validateSurvivalRosterSelection>>,
  string
> = {
  activeCount: "Chọn đủ hai phó tướng cho đội phòng thủ.",
  duplicateFighter: "Mỗi tướng chỉ được chọn vào một vị trí.",
  unownedFighter: "Có tướng chưa chiêu mộ.",
  tooManyReserves: "Doanh Trại chỉ nhận tối đa hai tướng dự bị.",
};

const SLOTS_KEY = "coLau.survival.slots";

/** Lượt chơi đang dở theo hồ sơ: id trận và view server; null là không có. */
interface OpenRun {
  readonly id: string;
  readonly view: MatchView;
}

function readSavedSlots(ownedIds: readonly string[]): SurvivalSlots | null {
  try {
    const raw = window.localStorage.getItem(SLOTS_KEY);
    return raw ? cleanSurvivalSlots(JSON.parse(raw), ownedIds) : null;
  } catch {
    return null;
  }
}

function saveSlots(slots: SurvivalSlots) {
  try {
    window.localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // Không nhớ được bản chọn thì lần sau chọn lại; không ảnh hưởng lượt chơi.
  }
}

export default function SurvivalScreen() {
  const { go } = useScene();
  const { play: playSound } = useAudio();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tierNote, setTierNote] = useState<string | null>(null);
  const [slots, setSlots] = useState<SurvivalSlots>(EMPTY_SURVIVAL_SLOTS);
  const [focus, setFocus] = useState<number | null>(null);
  const [filter, setFilter] = useHeroFilter();
  const [openRun, setOpenRun] = useState<OpenRun | null>(null);
  /** Không đọc được trận đang dở (mạng): không cho mở lượt mới để khỏi chồng lượt. */
  const [runError, setRunError] = useState(false);

  const load = useCallback(async () => {
    const result = await fetchProfile();
    if (!result.profile) {
      setLoadError(true);
      return;
    }
    const loaded = result.profile;
    let run: OpenRun | null = null;
    let failed = false;
    if (loaded.survival.run) {
      const res = await fetchOnline(loaded.survival.run);
      if (res.view?.survival && !res.view.survival.done) run = { id: loaded.survival.run, view: res.view };
      else if (res.error === "network" || res.error === "conflict") failed = true;
      if (res.outcome?.survival)
        setNotice(`Lượt chơi trước đã khép lại: ghi ${res.outcome.survival.cleared} đợt, nhận ${res.outcome.survival.gold} vàng.`);
    }
    const owned = Object.keys(loaded.companions).filter((id) => ownsCompanion(loaded, id));
    setProfile(loaded);
    setLoadError(false);
    setOpenRun(run);
    setRunError(failed);
    setSlots(
      readSavedSlots(owned) ??
        cleanSurvivalSlots([loaded.team[0] ?? "", loaded.team[1] ?? "", "", ""], owned) ??
        EMPTY_SURVIVAL_SLOTS,
    );
    setFocus(null);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const ownedIds = useMemo(
    () => (profile ? Object.keys(profile.companions).filter((id) => ownsCompanion(profile, id)) : []),
    [profile],
  );
  const ownedFighters = useMemo(() => {
    if (!profile) return [];
    return profileTeam(profile, ownedIds)
      .slice(1)
      .map((fighter) => ({
        fighter,
        id: fighter.id,
        level: progressOf(profile, fighter.id).level,
        power: fighter.maxHp + 4 * fighter.atk + 4 * fighter.def,
      }))
      .sort((a, b) => b.level - a.level || b.power - a.power || a.fighter.name.localeCompare(b.fighter.name, "vi"));
  }, [ownedIds, profile]);
  const fighterById = useMemo(() => new Map(ownedFighters.map((entry) => [entry.id, entry])), [ownedFighters]);
  const shown = useMemo(
    () => ownedFighters.filter(({ fighter }) => filterHeroes([fighter], filter.query, filter.element, filter.profession).length > 0),
    [filter, ownedFighters],
  );
  /** Bảng chọn tướng lớn đang mở (ô đích là `focus`). */
  const [picking, setPicking] = useState(false);
  // Điện thoại (Shan 16/12/2026, "nội dung chính + dải đội"): màn đầu là Lượt chơi mới và dải đội; bấm dải mở màn chọn
  // đội toàn phần (StepScreen).
  const phone = useMediaQuery(PHONE_QUERY);
  const [teamOpen, setTeamOpen] = useState(false);

  if (!profile) {
    return (
      <ModeScreen card fit="scroll" label="Trấn Ải">
        {loadError ? (
          <div className="py-24 text-center text-on-wood-soft">
            <p>Chưa mở được hồ sơ. Xin kiểm tra mạng rồi thử lại.</p>
            <Button variant="secondary" type="button" onClick={() => { setLoadError(false); void load(); }} className="mt-4">
              Tải lại hồ sơ
            </Button>
          </div>
        ) : (
          <SceneSkeleton scene="SURVIVAL" label="Đang tải Trấn Ải…" />
        )}
      </ModeScreen>
    );
  }

  const leader = profileTeam(profile, [])[0]!;
  const activeIds = slots.slice(0, 2);
  const reserveIds = slots.slice(2);
  const selectionError = validateSurvivalRosterSelection(ownedIds, activeIds, reserveIds);
  const target = survivalTargetSlot(slots, focus);
  // Xem trước đợt 1 với seed tạm; đối thủ thật do server bốc theo seed riêng của lượt chơi.
  const first = survivalWave(newSurvivalRun(profile, 0), 1);

  const changeSlots = (next: SurvivalSlots, nextFocus: number | null) => {
    setMessage(null);
    setSlots(next);
    setFocus(nextFocus);
    saveSlots(next);
  };

  const enterBattle = (id: string) => {
    try {
      window.localStorage.setItem(ONLINE_BATTLE_KEY, id);
    } catch {
      // Không lưu được thì phân cảnh trận không tự tiếp tục; người chơi vẫn bấm Tiếp tục ở đó được.
    }
    go("PLAYING", { resume: "1" });
  };

  const start = async () => {
    if (selectionError) {
      setMessage(SELECTION_ERROR[selectionError]);
      return;
    }
    setBusy(true);
    setMessage(null);
    const chosen = survivalRosterPayload(activeIds, reserveIds);
    const res = await createOnline({
      mode: "3v3",
      element: profile.element,
      profession: profile.profession,
      companions: chosen.companions,
      reserveCompanions: chosen.reserveCompanions,
      difficulty: "easy",
      survival: true,
    });
    if (!res.id) {
      setBusy(false);
      setMessage(ONLINE_ERROR_TEXT[res.error ?? "network"] ?? "Chưa bày được trận. Xin thử lại.");
      if (res.error === "survivalActive") void load();
      return;
    }
    enterBattle(res.id);
  };

  const claimTier = async (tier: string) => {
    setBusy(true);
    setTierNote(null);
    try {
      const res = await fetch("/api/survival/tier", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tier }) });
      const body = (await res.json()) as { claimed?: { tier: string; gold: number; item: GearItem | null; soldFor: number }; error?: string; profile?: Profile };
      if (body.profile) setProfile(body.profile);
      setTierNote(body.claimed ? tierClaimNote(body.claimed) : tierErrorNote(body.error, "kỷ lục số đợt"));
      if (body.claimed) playSound("ui.reward");
      // Cập nhật số vàng trên thanh đầu trang.
      if (body.claimed) void fetchProfile();
    } catch {
      setTierNote(ONLINE_ERROR_TEXT.network ?? "Mất kết nối, xin thử lại.");
    }
    setBusy(false);
  };

  const endRun = async (run: OpenRun) => {
    setBusy(true);
    setMessage(null);
    const res = await actOnline(run.id, run.view.seq, { type: "endRun" });
    if (res.outcome?.survival)
      setNotice(`Đã dừng Trấn Ải: ghi ${res.outcome.survival.cleared} đợt, nhận ${res.outcome.survival.gold} vàng${res.outcome.survival.newBest ? ", kỷ lục mới" : ""}.`);
    else if (res.error) setMessage(ONLINE_ERROR_TEXT[res.error] ?? "Chưa dừng được lượt chơi. Xin thử lại.");
    await load();
    setBusy(false);
  };

  const nextWave = async (run: OpenRun, action: SurvivalAction) => {
    setBusy(true);
    setMessage(null);
    const res = await actOnline(run.id, run.view.seq, action);
    if (res.view && !res.error) {
      enterBattle(run.id);
      return;
    }
    setMessage(ONLINE_ERROR_TEXT[res.error ?? "network"] ?? "Máy chủ chưa nhận đội hình này. Xin xem lại rồi thử lại.");
    await load();
    setBusy(false);
  };

  const slotCard = (index: number) => {
    const entry = fighterById.get(slots[index] ?? "");
    return (
      <li key={index}>
        <HeroSlot hero={entry?.fighter ?? null} meta={entry && `Cấp ${entry.level}`} empty={SURVIVAL_SLOT_LABEL[index]}
          label={entry ? `${SURVIVAL_SLOT_LABEL[index]}: đổi ${entry.fighter.name}` : `Chọn tướng vào ô ${SURVIVAL_SLOT_LABEL[index]}`}
          disabled={busy} onClick={() => { setFocus(index); setPicking(true); }} />
      </li>
    );
  };

  // Đang nghỉ giữa đợt: màn chuẩn bị đợt kế ngay tại đây (không còn khung nổi trên bàn cờ).
  const runPanel = openRun && (openRun.view.battle.winner === 0 && openRun.view.survival ? (
    <SurvivalBreakScreen
      key={openRun.view.seq}
      survival={openRun.view.survival}
      pending={busy}
      error={null}
      onRefresh={() => void load()}
      onNext={(action) => void nextWave(openRun, action)}
      onEnd={() => void endRun(openRun)}
    />
  ) : (
    <OpenRunPanel run={openRun} busy={busy} onResume={() => enterBattle(openRun.id)} />
  ));

  const startButton = (
    <Button
      size="lg"
      type="button"
      disabled={busy || selectionError !== null || runError}
      onClick={() => void start()}
      className="min-h-11"
    >
      {busy ? "Đang vào trận…" : "Bắt đầu Trấn Ải"}
    </Button>
  );
  const nextTier = SURVIVAL_LADDER.find((t) => t.min > profile.survival.best) ?? null;
  // Hai cột vừa khung: Đội phòng thủ | Lượt mới. Điện thoại: dải đội + Lượt mới, chọn đội ở màn riêng.
  const colClass = "ui-scroll-fade ui-scroll-col flex min-w-0 flex-col gap-3 xl:min-h-0 xl:overflow-y-auto fit-short:gap-2";
  const newRunPanel = !openRun && (
    <div data-phone-fit={phone || undefined} className="grid gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(16rem,0.42fr)] xl:grid-rows-[minmax(0,1fr)] xl:gap-3.5">
      {(
      <OrnateFrame className={cn(colClass, "max-sm:hidden")}>
        <SectionTitle description="Hai phó tướng ra trận, tối đa hai dự bị."
          action={
        <div className="flex flex-wrap gap-2">
          <ChoiceChip
            selected={false}
            disabled={busy || ownedFighters.length < 2}
            onClick={() => changeSlots(suggestSurvivalSlots(ownedFighters), null)}
          >
            Tự chọn đội mạnh
          </ChoiceChip>
          <ChoiceChip
            selected={false}
            disabled={busy || slots.every((id) => !id)}
            onClick={() => changeSlots(EMPTY_SURVIVAL_SLOTS, 0)}
          >
            Bỏ chọn hết
          </ChoiceChip>
        </div>}>
          Đội phòng thủ
        </SectionTitle>
        {/* Năm ô tranh; bấm ô mở bảng chọn tướng lớn (Shan chọn 24/12/2026, bỏ cột Chọn tướng). */}
        <div className="grid gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)] tab-land:grid-cols-1! tab-land:grid-rows-[repeat(2,minmax(0,1fr))]!">
          <section aria-labelledby="survival-active" className="flex min-w-0 flex-col gap-2 xl:min-h-0">
            <h3 id="survival-active" className="ui-title-on-wood text-base">Ra trận</h3>
            <ul className="ui-lineup grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1">
              <li>
                <HeroSlot leader label="Đinh Bộ Lĩnh, thủ lĩnh" hero={leader} meta="Thủ lĩnh" />
              </li>
              {slotCard(0)}
              {slotCard(1)}
            </ul>
          </section>
          <section aria-labelledby="survival-reserve" className="flex min-w-0 flex-col gap-2 xl:min-h-0">
            <h3 id="survival-reserve" className="ui-title-on-wood text-base">Dự bị</h3>
            <ul className="ui-lineup grid grid-cols-2 gap-2 tab-land:grid-cols-3 xl:min-h-0 xl:flex-1">
              {slotCard(2)}
              {slotCard(3)}
            </ul>
          </section>
        </div>
        <p className="text-caption text-on-wood-soft">
          Dự bị hồi {pct(SURVIVAL_RESERVE_HEAL)} máu mỗi lần nghỉ, thay người khi đồng đội gục.
        </p>
      </OrnateFrame>
      )}

      <div className="flex min-w-0 flex-col gap-4 xl:min-h-0">
        {(
          <div className="sm:hidden"><PhoneTeamStrip label="Đội phòng thủ" slots={5} onOpen={() => setTeamOpen(true)} disabled={busy}
            members={[leader.id, ...slots].flatMap((id) => {
              const f = id === leader.id ? leader : fighterById.get(id)?.fighter;
              return f ? [{ id: f.id, name: f.name, element: f.element, profession: f.profession }] : [];
            })} /></div>
        )}
        <OrnateFrame className={cn(colClass, "xl:flex-1")}>
          {/* Luật lượt chơi nằm ở Hướng dẫn (quy tắc 20/11/2026); khung này chỉ còn số liệu của lượt sắp mở. Đối thủ mỗi
              lượt một khác nên không vẽ chân dung đợt 1 (sẽ sai). */}
          <SectionTitle description="Đối thủ mỗi lượt chơi một khác.">Lượt chơi mới</SectionTitle>
          <dl className="grid grid-cols-2 gap-2 text-center">
            {[
              { label: "Đợt 1", value: `${first.foes.length} đối thủ` },
              { label: "Cấp, độ khó", value: `${first.level}, ${DIFFICULTY_NAME[first.difficulty]}` },
              { label: "Kỷ lục", value: `${profile.survival.best} đợt` },
              { label: "Bậc kế", value: nextTier ? `${nextTier.name}, còn ${nextTier.min - profile.survival.best} đợt` : "Đã tột bậc" },
            ].map((item) => (
              <div key={item.label} className="ui-frame-inset min-w-0 px-2 py-1.5">
                <dt className="truncate text-caption text-on-wood-soft">{item.label}</dt>
                <dd className="truncate text-sm font-bold text-title-on-wood">{item.value}</dd>
              </div>
            ))}
          </dl>
          {selectionError && (
            <Alert tone="warning" className="p-3 text-sm">
              {SELECTION_ERROR[selectionError]}
            </Alert>
          )}
          {runError && (
            <Alert tone="warning" className="p-3 text-sm">
              Chưa đọc được lượt chơi đang dở. Xin tải lại trước khi mở lượt mới.{" "}
              <Button variant="link" size="sm" onClick={() => void load()}>Tải lại</Button>
            </Alert>
          )}
          <div className="flex flex-col max-sm:hidden xl:mt-auto">{startButton}</div>
        </OrnateFrame>
      </div>
      <div className="ui-action-bar flex sm:hidden [&>*]:flex-1">{startButton}</div>
    </div>
  );
  const pickHero = (id: string) => {
    const r = toggleSurvivalSlot(slots, id, focus);
    changeSlots(r.slots, r.focus);
    if (r.slots.every(Boolean)) setPicking(false);
  };
  const teamStep = phone && teamOpen && !openRun && (
    <StepScreen title="Trấn Ải" subtitle="Chọn đội phòng thủ" onBack={() => setTeamOpen(false)} backLabel="Về lượt chơi mới"
      aside={<GuideSheetButton scene="SURVIVAL" className="flex size-11 items-center justify-center rounded-lg text-on-wood hover:text-title-on-wood" />}
      toolbar={
        <>
          <ul aria-label="Đội phòng thủ" className="grid grid-cols-5 gap-1.5">
            {[-1, 0, 1, 2, 3].map((index) => {
              const f = index < 0 ? leader : fighterById.get(slots[index] ?? "")?.fighter;
              const label = index < 0 ? "Thủ lĩnh" : index < 2 ? `Ra trận ${index + 1}` : `Dự bị ${index - 1}`;
              const isTarget = index >= 0 && target === index;
              return (
                <li key={index} className="flex flex-col items-center gap-0.5">
                  <button type="button" disabled={busy || index < 0} aria-pressed={index >= 0 ? focus === index : undefined}
                    aria-label={`${label}: ${f ? f.name : "trống"}${index >= 0 ? ". Bấm để chọn ô này" : ""}`}
                    onClick={() => setFocus(focus === index ? null : index)}
                    className={cn("relative grid aspect-square w-full place-items-center overflow-hidden rounded-lg border",
                      isTarget ? "border-frame-gold ring-1 ring-frame-gold/60" : f ? "border-transparent" : "border-dashed border-frame-line",
                      index >= 2 && f && "opacity-80")}>
                    {f ? <Portrait id={f.id} element={f.element} profession={f.profession} className="size-full" /> : <span aria-hidden className="text-on-wood-soft">+</span>}
                  </button>
                  <span className={cn("w-full truncate text-center text-caption", index < 2 ? "text-frame-gold" : "text-on-wood-soft")}>{label}</span>
                </li>
              );
            })}
          </ul>
          <HeroFilterRow filter={filter} onChange={setFilter} />
        </>
      }
      footer={
        <>
          <div aria-live="polite" data-testid="lineup-status" className="flex min-w-0 flex-1 flex-col items-start gap-1 text-sm text-on-wood-soft">
            <span>
              {target !== null ? `Bấm tướng để đặt vào ô ${SURVIVAL_SLOT_LABEL[target]}.` : "Đội đã đủ. Bấm một ô để thay người."}
            </span>
            <button type="button" disabled={busy || ownedFighters.length < 2} onClick={() => changeSlots(suggestSurvivalSlots(ownedFighters), null)}
              className="text-caption text-frame-gold underline underline-offset-2">
              Tự chọn đội mạnh
            </button>
          </div>
          <Button type="button" disabled={selectionError !== null} onClick={() => setTeamOpen(false)} className="min-h-11 shrink-0 px-5">Xong</Button>
        </>
      }>
      <p className="mb-2 text-caption text-on-wood-soft" role="status">{shown.length} tướng, bấm tướng đã chọn để rút ra</p>
      <PhoneHeroGrid label="Tướng có thể chọn" empty={shown.length === 0 && "Không có tướng khớp bộ lọc."}>
        {shown.map(({ fighter, level }) => {
          const at = slots.indexOf(fighter.id);
          return (
            <PhoneHeroTile key={fighter.id} id={fighter.id} name={fighter.name} element={fighter.element} profession={fighter.profession}
              meta={at >= 0 ? SURVIVAL_SLOT_LABEL[at] : `Cấp ${level}`} selected={at >= 0}
              disabled={busy || (at < 0 && target === null)} onClick={() => pickHero(fighter.id)} />
          );
        })}
      </PhoneHeroGrid>
    </StepScreen>
  );

  const tierPanel = (
    <OrnateFrame className="flex flex-col gap-2">
      <h3 className="font-bold text-frame-gold">Bậc Trấn Ải – kỷ lục {profile.survival.best} đợt</h3>
      <TierLadder
        tiers={SURVIVAL_LADDER}
        score={profile.survival.best}
        unit="đợt"
        label="Bậc Trấn Ải"
        rewards={tierRewards((id) => (profile.survivalTiers ?? []).includes(id), SURVIVAL_TIERS)}
        onClaim={(i) => void claimTier(SURVIVAL_TIERS[i]!.id)}
        busy={busy}
        phoneSheet={false}
      />
      {tierNote && <p role="status" className="text-sm text-jade">{tierNote}</p>}
    </OrnateFrame>
  );
  return (
    <ModeScreen card fit="scroll" label="Trấn Ải">
      <ModeBanner fit
        title="Trấn Ải"
        kicker="Giữ ải, vô hạn"
        art="/art/home/survival.webp"
        description="Đối thủ kéo đến theo đợt trên cùng một bàn cờ, mạnh dần qua từng đợt."
        stats={[
          { label: "Kỷ lục", value: `${profile.survival.best} đợt` },
          openRun
            ? { label: "Lượt đang dở", value: `Đã vượt ${openRun.view.survival!.cleared} đợt` }
            : { label: "Đinh Bộ Lĩnh", value: `Cấp ${profile.main.level}` },
        ]}
      />
      <ModeGuideTabs fit
        scene="SURVIVAL"
        playLabel="Trấn thủ"
        playIcon={ShieldIcon}
        extraTabs={[
          {
            value: "board",
            label: "Công trạng",
            icon: TrophyIcon,
            content: (
              // Hai cột chạm đáy khung (Shan chọn 12/12/2026): trái thang bậc, phải thưởng hạng và bảng mùa.
              <BoardColumns
                left={!phone && tierPanel}
                right={
                  <>
                    <RankRewardsPanel mode="survival" />
                    <SeasonBoardPanel board="survival" />
                  </>
                }
              />
            ),
          },
          // Điện thoại: phân bậc là thẻ riêng, như Tháp Thiên Mệnh (Shan 23/12/2026).
          ...(phone ? [{ value: "tiers", label: "Phân bậc", icon: GiftIcon, content: tierPanel }] : []),
        ]}
      >
        {notice && (
          <Alert tone="success" className="p-3 text-sm" role="status">
            {notice}
          </Alert>
        )}
        {message && (
          <Alert tone="error" className="p-3 text-sm" role="alert">
            {message}
          </Alert>
        )}
        {runPanel}
        {newRunPanel}
        {teamStep}
        {!phone && !openRun && (
          <HeroPickDialog open={picking} title={`Đội phòng thủ (${slots.filter(Boolean).length}/4)`} onClose={() => { setPicking(false); setFocus(null); }}
            label="Tướng" disabled={busy} isSelected={(id) => slots.includes(id)} onSelect={pickHero}
            items={ownedFighters.map(({ fighter, level }) => {
              const at = slots.indexOf(fighter.id);
              return { id: fighter.id, name: fighter.name, element: fighter.element, profession: fighter.profession, level, note: at >= 0 ? SURVIVAL_SLOT_LABEL[at] : undefined };
            })}
            note={target !== null && `, bấm tướng để đặt vào ô ${SURVIVAL_SLOT_LABEL[target]}, bấm lại để rút ra`}
            footer={<SceneLink scene="PROFILE" className={buttonVariants({ variant: "secondary" })}>Doanh Trại</SceneLink>} />
        )}
      </ModeGuideTabs>
    </ModeScreen>
  );
}

/** Lượt chơi đang đánh dở một đợt: máu ba tướng ra trận và nút vào lại trận. */
function OpenRunPanel({ run, busy, onResume }: { run: OpenRun; busy: boolean; onResume: () => void }) {
  const survival = run.view.survival!;
  const fighters = run.view.battle.sides[0].fighters;
  return (
    <OrnateFrame className="flex flex-col gap-4">
      <SectionTitle
        description={`Đồng hồ lượt vẫn chạy khi bạn rời trận; bỏ quá 24 giờ thì lượt chơi dừng ở đợt ${survival.cleared}.`}
      >
        Đang đánh dở đợt {survival.wave}, đã vượt {survival.cleared} đợt
      </SectionTitle>
      <ul className="grid gap-2 sm:grid-cols-3">
        {fighters.map((f) => {
          const ratio = f.maxHp > 0 ? Math.max(0, Math.min(100, (100 * f.hp) / f.maxHp)) : 0;
          return (
            <li key={f.id} className={cn("min-w-0 rounded-lg border border-frame-line-soft bg-wood-inset p-2", f.hp <= 0 && "opacity-70")}>
              <div className="flex items-center gap-2">
                <Portrait id={f.id} element={f.element} profession={f.profession} className={cn("size-10 shrink-0", f.hp <= 0 && "grayscale")} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-on-wood">{f.name}</p>
                  <p className={cn("text-caption", f.hp <= 0 ? "text-danger" : "text-on-wood-soft")}>
                    {f.hp <= 0 ? "Đã gục" : `Máu ${f.hp}/${f.maxHp}`}
                  </p>
                </div>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-lg bg-black/40" aria-hidden>
                <div className={cn("h-full", ratio < 30 ? "bg-danger" : "bg-jade")} style={{ width: `${ratio}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
      <Button size="lg" disabled={busy} onClick={onResume} className="min-h-11 self-start">
        Vào lại đợt {survival.wave}
      </Button>
    </OrnateFrame>
  );
}
