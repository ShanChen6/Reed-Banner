"use client";
import { requestJson, postJson } from "../api";
import RankRewardsPanel from "../rankRewards/RankRewardsPanel";
import { BottomSheet, FilterBar, FrameDialog, FrameInset, ModeBanner, ModeScreen, OrnateFrame, SectionTitle, StepScreen, fillPhoneHeight } from "@/components/game-ui";
import { CheckIcon, SlidersIcon, SwordsIcon, TrophyIcon, XIcon } from "@/components/ui/icons";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, SHORT_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { Alert, Button, ChoiceChip, choiceVariants } from "@/components/ui";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { HERO_PICK_GRID, heroArtUrls, HeroArt, HeroBuildBadges, HeroPickCard } from "../art/HeroPickCard";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  DESTINY_BOON_CATALOG,
  DESTINY_FOOD_MAX,
  DESTINY_ROSTER_MAX,
  DESTINY_ROSTER_MIN,
  ELEMENTS,
  MAIN_ID,
  PROFESSIONS,
  RAGE_MAX,
  companionById,
  destinyFloorFoeLevel,
  destinyRageOf,
  progressOf,
  type DestinyLeaderBuild,
  type DestinyProgress,
  type DestinyRewardOffer,
  type DestinyRulesVersion,
  type DestinyRun,
  type Element,
  type FloorRules,
  type Profession,
  type Profile,
} from "@/core";
import { cn } from "@/lib/cn";
import { ONLINE_BATTLE_KEY } from "../battle/online";
import { DIFFICULTY_NAME, ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import { CounterStar, type CounterFoe } from "../art/CounterStar";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { fold } from "../profile/roster";
import { Portrait } from "../art/portraits";
import { PhoneBuildIcons, PhoneElementFilter, PhoneHeroGrid, PhoneHeroTile, PhoneTeamStrip } from "../art/PhoneHeroPicker";
import { BoardColumns, DestinyBoardPanel } from "../leaderboard/boards";
import { useScene } from "../SceneContext";
import { describeRules, RULE_TAG } from "../trial/trial-ui";
import {
  DESTINY_BOON_TEXT,
  DESTINY_ERROR_TEXT,
  DESTINY_RARITY_NAME,
  NO_ROSTER_FILTER,
  aliveIds,
  companionsByLevel,
  filterRosterIds,
  rosterFilterActive,
  type RosterFilter,
  defaultDestinyBuild,
  destinyCompanionOptions,
  destinyTierSpans,
  formatCycleLeft,
  formatCycleRange,
  legalLeaderBuilds,
  lineupLegal,
  rewardCandidates,
  rewardTargetLimit,
} from "./destiny-ui";
import { GuideSheetButton, ModeGuideTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import ModeTierPanel from "../leaderboard/ModeTierPanel";
import { useAudio } from "../audio/AudioProvider";

interface DestinyMilestoneView {
  readonly id: string;
  readonly floor: number;
  readonly stones: number;
}

interface DestinyOverview {
  readonly supported: boolean;
  readonly cycleId: string | null;
  readonly cycle?: { readonly startAt: number; readonly endAt: number } | null;
  readonly stones: number;
  readonly progress: DestinyProgress | null;
  readonly floor: {
    readonly floor: number;
    readonly rules: FloorRules;
    readonly difficulty: string;
    /** Cấp của cả ba đối thủ; thiếu khi máy chủ còn bản cũ. */
    readonly foeLevel?: number;
    readonly foes: readonly {
      readonly id: string;
      readonly name: string;
      readonly element?: Element;
      readonly profession?: Profession;
      readonly maxHp?: number;
    }[];
  } | null;
  /** Số tầng, version luật và mốc đá của lượt leo đang xem (chưa có lượt leo thì của chu kỳ này). */
  readonly floorCount?: number;
  readonly rulesVersion?: DestinyRulesVersion | null;
  readonly milestones?: readonly DestinyMilestoneView[];
}

interface ApiResult {
  readonly ok?: boolean;
  readonly id?: string;
  readonly error?: string;
}

interface OfferText { readonly tag: string; readonly title: string; readonly body: string; readonly note?: string }

function offerText(offer: DestinyRewardOffer, run: DestinyRun): OfferText {
  switch (offer.kind) {
    case "targeted_heal": return { tag: "Hồi phục", title: "Chữa thương", body: "Một tướng còn sống hồi 50% máu tối đa." };
    case "field_medic": return { tag: "Hồi phục", title: "Quân y", body: "Tối đa ba tướng còn sống, mỗi người hồi 20% máu tối đa." };
    case "rescue": return { tag: "Hồi phục", title: "Cứu viện", body: "Một tướng đã gục đứng dậy với 30% máu và 0 năng lượng." };
    case "boon": {
      const boon = DESTINY_BOON_CATALOG[offer.boonId];
      const text = DESTINY_BOON_TEXT[offer.boonId];
      const owned = run.boons?.find(({ id }) => id === offer.boonId)?.stacks ?? 0;
      return {
        tag: `Phúc – ${DESTINY_RARITY_NAME[boon.rarity]}`,
        title: text.name,
        body: text.body,
        note: `Đang có ${owned}/${boon.maxStacks} lần. Phúc giữ tới hết lượt leo.`,
      };
    }
  }
}

const difficultyName = (d?: string) => (d ? DIFFICULTY_NAME[d as keyof typeof DIFFICULTY_NAME] ?? d : "");

function rememberBattle(id: string) {
  try { window.localStorage.setItem(ONLINE_BATTLE_KEY, id); } catch { /* server vẫn giữ matchId */ }
}

/** Thanh máu mảnh; `tone` đỏ khi dưới 30%. */
function HpBar({ hp, maxHp }: { hp: number; maxHp: number }) {
  const ratio = Math.max(0, Math.min(100, Math.round(100 * hp / Math.max(1, maxHp))));
  return (
    <div className="h-1.5 overflow-hidden rounded-lg bg-black/40" role="img" aria-label={`Máu ${ratio}%`}>
      <div className={cn("h-full", ratio < 30 ? "bg-danger" : "bg-jade")} style={{ width: `${ratio}%` }} />
    </div>
  );
}

/** Hệ, nghề (biểu tượng kèm chữ) và cấp của một tướng, dùng chung cho mọi thẻ tướng của màn. */
function FighterMeta({ element, profession, level, children }: {
  element: Element;
  profession: Profession;
  level?: number;
  children?: ReactNode;
}) {
  return (
    <span className="flex min-w-0 items-center gap-x-1 text-caption font-normal opacity-80">
      <ElementIcon element={element} className="size-3.5 shrink-0" />
      <ProfessionIcon profession={profession} className="size-3.5 shrink-0" />
      <span className="truncate">{ELEMENT_NAME[element]}, {PROFESSION_NAME[profession]}{level === undefined ? "" : `, cấp ${level}`}</span>
      {children}
    </span>
  );
}

/** Một hàng nút chọn hệ hoặc nghề của Đinh Bộ Lĩnh: biểu tượng lớn, tên nhỏ bên dưới; lựa chọn không hợp luật thì mờ. */
function BuildRow<T extends string>({ label, values, value, names, icon, allowed, onPick, badge }: {
  label: string;
  values: readonly T[];
  value: T;
  names: Readonly<Record<T, string>>;
  icon: (value: T) => ReactNode;
  allowed: (value: T) => boolean;
  onPick: (value: T) => void;
  /** Dấu nhỏ ở góc trái trên (★ khắc địch cho hàng Hệ). */
  badge?: (value: T) => ReactNode;
}) {
  return (
    <div role="group" aria-label={`${label} của Đinh Bộ Lĩnh`} className="flex flex-col gap-1.5">
      <span className="text-caption text-on-wood-soft">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => {
          const ok = allowed(v);
          return (
            <ChoiceChip key={v} selected={v === value} disabled={!ok} onClick={() => onPick(v)}
              aria-label={ok ? names[v] : `${names[v]}, không hợp luật tầng`}
              title={ok ? names[v] : `${names[v]}: không hợp luật tầng với hai tướng đang chọn`}
              className="relative min-h-14 w-[4.25rem] flex-col gap-0.5 px-1 py-1.5 pointer-coarse:min-h-14">
              {badge && <span className="absolute left-1 top-0.5 text-caption leading-none">{badge(v)}</span>}
              {icon(v)}
              <span className="whitespace-nowrap text-caption font-normal">{names[v]}</span>
            </ChoiceChip>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Thân tháp (Shan chọn bố cục ba cột như Tháp Thí Luyện, 29/11/2026): các tầng xếp dọc từ tầng 1 ở đáy lên đỉnh, cột cuộn
 * riêng. Tầng đã vượt trong lượt leo này đóng dấu ngọc, tầng sắp đánh có nhãn, tầng đã vượt ở lượt leo trước viền vàng đứt.
 * Tầng có mốc Đá Cường Hóa mang dấu ◆ (vàng là chưa nhận, ngọc là đã nhận). Bấm một tầng thì tấm tầng mở ra, ghi độ khó,
 * cấp đối thủ, trạng thái và mốc đá; dùng được cả trên điện thoại, nơi không rê chuột được.
 */
function DestinyTower({ floorCount, version, cleared, current, best, milestones, claimed, short, fill }: {
  floorCount: number;
  version: DestinyRulesVersion;
  /** Tầng cao nhất đã vượt trong lượt leo đang chạy (0 khi không có lượt leo). */
  cleared: number;
  /** Tầng sắp đánh; null khi không có lượt leo hoặc đang chờ nhận thưởng. */
  current: number | null;
  best: number;
  milestones: readonly DestinyMilestoneView[];
  claimed: readonly string[];
  /** Máy tính thấp: tầng thấp hơn. */
  short?: boolean;
  /** Điện thoại: thân tháp cao vừa phần còn lại của màn, trang không cuộn. */
  fill?: boolean;
}) {
  const spans = destinyTierSpans(floorCount, version);
  const here = current ?? (cleared > 0 ? Math.min(cleared, floorCount) : 1);
  const [picked, setPicked] = useState<number | null>(null);
  const shown = Math.max(1, Math.min(floorCount, picked ?? here));
  const listRef = useRef<HTMLUListElement>(null);
  const floorInfo = (floor: number) => {
    const milestone = milestones.find((m) => m.floor === floor) ?? null;
    const got = milestone ? claimed.includes(milestone.id) : false;
    const state = floor <= cleared ? "cleared" : floor === current ? "current" : floor <= best ? "record" : "ahead";
    const status = state === "cleared" ? "Đã vượt" : state === "current" ? "Sắp đánh" : state === "record" ? "Đã vượt ở lượt leo trước" : "Chưa tới";
    const span = spans.find((s) => floor >= s.from && floor <= s.to);
    return { milestone, got, state, status, level: destinyFloorFoeLevel(floor, floorCount), difficulty: difficultyName(span?.difficulty) } as const;
  };
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul || !fill) return;
    return fillPhoneHeight(ul);
  }, [fill]);
  // Đổi tầng thì cuộn trong cột để tầng đó nằm gần đáy, còn thấy một hai tầng bên dưới (như Tháp Thí Luyện).
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    const align = () => {
      const li = ul.querySelector<HTMLElement>(`[data-floor="${shown}"]`);
      if (!li) return;
      const below = short ? 1.5 : 2.5;
      const target = Math.max(0, li.offsetTop + li.offsetHeight + 48 * below - ul.clientHeight);
      // Mép trên khớp đầu một tầng để không có tầng bị cắt nửa ở đỉnh cột.
      const first = [...ul.children].find((el): el is HTMLElement => el instanceof HTMLElement && el.offsetTop >= target);
      ul.scrollTop = first ? first.offsetTop : target;
    };
    align();
    // Khung "vừa một màn hình" đo chiều cao sau lần vẽ đầu: cột đổi cỡ thì canh lại.
    const ro = new ResizeObserver(align);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [shown, short]);
  const rows = Array.from({ length: floorCount }, (_, i) => floorCount - i);
  return (
    <OrnateFrame aria-labelledby="destiny-tower-title" data-phone-fit={fill || undefined}
      className="flex min-w-0 flex-col gap-3 xl:min-h-0 xl:flex-1 fit-short:gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="destiny-tower-title" className={cn("ui-title-on-wood text-title", fill && "sr-only")}>Hành trình {floorCount} tầng</h2>
        <p className="text-caption text-on-wood-soft">
          {current !== null ? `Sắp đánh tầng ${current}`
            : cleared >= floorCount ? "Đã chinh phục trọn tháp"
            : cleared > 0 ? `Vừa vượt tầng ${cleared}, chờ nhận thưởng`
            : "Chưa có lượt leo"}
        </p>
      </div>
      <div className="ui-tower relative isolate flex min-h-0 flex-col overflow-hidden rounded-xl border border-frame-gold/45 xl:flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element -- tranh nền thân tháp co giãn theo cột */}
        <img src="/art/home/destiny.webp" alt="" className="ui-tower__art absolute inset-0 size-full object-cover object-[50%_40%]" />
        <ul ref={listRef} aria-label={`Tầng 1 đến ${floorCount}`}
          className="ui-tower__list ui-scroll-fade relative flex max-h-[28rem] flex-col gap-1.5 overflow-y-auto overscroll-contain p-3 xl:max-h-none xl:min-h-0 xl:flex-1">
          {rows.map((floor) => {
            const info = floorInfo(floor);
            const isShown = floor === shown;
            const label = `Tầng ${floor}, ${info.difficulty}, đối thủ cấp ${info.level}, ${info.status.toLowerCase()}` +
              (info.milestone ? `, mốc ${info.milestone.stones} Đá Cường Hóa${info.got ? " (đã nhận)" : ""}` : "");
            const gem = info.milestone && (
              <span title={`Mốc ${info.milestone.stones} Đá Cường Hóa${info.got ? ", đã nhận" : ""}`}
                className={cn("text-sm leading-none", info.got ? "text-jade" : "text-frame-gold")}>◆</span>
            );
            return (
              <li key={floor} data-floor={floor} aria-current={info.state === "current" ? "step" : undefined}>
                <button type="button" aria-pressed={isShown} aria-label={label} onClick={() => setPicked(floor)}
                  data-state={info.state === "current" ? "open" : info.state} data-selected={isShown || undefined}
                  className="ui-tower__floor w-full text-left">
                  {isShown ? (
                    <span className="flex flex-col gap-1.5 px-3.5 py-2.5">
                      <span className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate">
                          <span className="text-xl font-bold text-title-on-wood">Tầng {floor}</span>{" "}
                          <span className="text-sm text-on-wood-soft">{info.difficulty}</span>
                        </span>
                        <span className="ui-tower__tag shrink-0">{info.status}</span>
                      </span>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-on-wood">
                        <span>Đối thủ <strong className="text-frame-gold">cấp {info.level}</strong></span>
                        {info.milestone && (
                          <span className={info.got ? "text-jade" : "text-frame-gold"}>
                            ◆ {info.milestone.stones} Đá Cường Hóa{info.got ? " (đã nhận)" : ""}
                          </span>
                        )}
                      </span>
                    </span>
                  ) : (
                    <span className="flex h-10 items-center justify-between gap-2 px-3.5 fit-short:h-8">
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="font-bold">Tầng {floor}</span>
                        <span className="truncate text-caption opacity-80">{info.difficulty}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        {gem}
                        {info.state === "cleared" && <span className="ui-tower__stamp">Đã vượt</span>}
                        {info.state === "current" && <span className="ui-tower__tag">Sắp đánh</span>}
                        {info.state === "record" && <CheckIcon className="size-4 text-frame-gold" />}
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {milestones.length > 0 && (
        <p className={cn("flex flex-wrap gap-x-3 text-caption text-on-wood-soft fit-short:sr-only", fill && "sr-only")}>
          <span><span className="text-frame-gold">◆</span> mốc Đá Cường Hóa</span>
          <span><CheckIcon className="inline size-3.5 text-frame-gold" /> vượt ở lượt trước</span>
        </p>
      )}
    </OrnateFrame>
  );
}

export default function DestinyScreen() {
  const { go } = useScene();
  const { play: playSound } = useAudio();
  const [overview, setOverview] = useState<DestinyOverview | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roster, setRoster] = useState<readonly string[]>([]);
  const [active, setActive] = useState<readonly string[]>([]);
  const [build, setBuild] = useState<DestinyLeaderBuild | null>(null);
  const [offerIndex, setOfferIndex] = useState<number | null>(null);
  const [targets, setTargets] = useState<readonly string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  /** Giờ lúc tải, để tính thời gian còn lại của chu kỳ mà không đọc đồng hồ trong lúc vẽ. */
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const short = useMediaQuery(SHORT_FIT_QUERY);
  // Điện thoại (Shan chọn 16/12/2026, "nội dung chính + dải đội" theo mẫu Tháp Thí Luyện): màn đầu là thân tháp vừa
  // một màn, trên có dải chân dung đội; bấm dải mở màn chọn đội toàn phần (StepScreen). Thông tin tầng sắp đánh ở bảng
  // trượt. Nút chính dính đáy.
  const phone = useMediaQuery(PHONE_QUERY);
  const [teamOpen, setTeamOpen] = useState(false);
  /** Điện thoại: màn Ban thưởng tầng tự mở khi thắng; bấm quay lại thì về tháp, nút đáy mở lại. */
  const [rewardHidden, setRewardHidden] = useState(false);
  const [floorSheet, setFloorSheet] = useState(false);
  const [dialog, setDialog] = useState<"filter" | "leader" | "bench" | null>(null);
  // Danh sách tướng chọn vào đội, cấp cao trước, qua bộ lọc: cắt trang 12 (chọn giữ nguyên khi sang trang).
  // Hook đặt trước các return sớm.
  const rosterIds = useMemo(() => (profile ? companionsByLevel(profile) : []), [profile]);
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>(NO_ROSTER_FILTER);
  const shownRosterIds = useMemo(
    () => filterRosterIds(rosterIds, roster, rosterFilter, companionById, fold),
    [rosterIds, roster, rosterFilter],
  );
  const { areaRef: rosterArea, pageSize: rosterPageSize } = useFitPageSize(fit, 12);
  const pagedRoster = usePagedItems(shownRosterIds, rosterPageSize, 0, heroArtUrls);
  const ownedProfessions = useMemo(
    () => PROFESSIONS.filter((p) => rosterIds.some((id) => companionById(id)?.profession === p)),
    [rosterIds],
  );
  const changeFilter = (next: Partial<RosterFilter>) => {
    setRosterFilter((current) => ({ ...current, ...next }));
    pagedRoster.setPage(0);
  };

  const load = useCallback(async () => {
    const [destiny, stored] = await Promise.all([
      requestJson<DestinyOverview>("/api/destiny"),
      requestJson<{ profile?: Profile }>("/api/profile"),
    ]);
    if (!destiny || !stored?.profile) { setFailed(true); return; }
    setFailed(false);
    setOverview(destiny);
    setProfile(stored.profile);
    setLoadedAt(Date.now());
    const run = destiny.progress?.run;
    if (run?.active) {
      // Gợi ý sẵn cặp tướng còn sống đầu tiên hợp luật tầng; không có cặp nào thì lấy hai người đầu để người chơi tự đổi.
      const alive = aliveIds(run).filter((id) => id !== MAIN_ID);
      const floorRules = destiny.floor?.rules;
      let pair = alive.slice(0, 2);
      if (floorRules) {
        search: for (let i = 0; i < alive.length; i++) for (let j = i + 1; j < alive.length; j++) {
          if (legalLeaderBuilds(run, floorRules, [MAIN_ID, alive[i]!, alive[j]!]).length === 0) continue;
          pair = [alive[i]!, alive[j]!];
          break search;
        }
      }
      setActive([MAIN_ID, ...pair]);
    } else {
      // Gợi ý sẵn các tướng cấp cao nhất, vừa đủ giới hạn đội hình.
      setRoster([MAIN_ID, ...companionsByLevel(stored.profile).slice(0, DESTINY_ROSTER_MAX - 1)]);
    }
    setBuild(null);
    setOfferIndex(null);
    setTargets([]);
    setConfirmStop(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const run = overview?.progress?.run ?? null;
  const rules = overview?.floor?.rules ?? null;
  // Bước chuẩn bị: hai tướng đang chọn nằm ở hàng "Ra trận", phần còn lại cắt trang 6; tướng chọn được xếp trước.
  const companions = useMemo(() => (run && rules ? destinyCompanionOptions(run, rules, active) : []), [run, rules, active]);
  const picked = companions.filter((c) => c.selected);
  const bench = useMemo(() => {
    const rank = (c: (typeof companions)[number]) => (c.hp <= 0 ? 2 : c.reason && !c.reason.startsWith("Đã đủ") ? 1 : 0);
    return companions.filter((c) => !c.selected).sort((x, y) => rank(x) - rank(y));
  }, [companions]);
  const pagedBench = usePagedItems(bench, fit ? 2 : 6);
  // Đội hình đã khóa: cắt trang 6 để hai cột Đội hình và Chuẩn bị cao gần bằng nhau.
  const pagedSquad = usePagedItems(run?.roster ?? [], fit ? (short ? 4 : 6) : 6);
  const builds = useMemo(() => run && rules ? legalLeaderBuilds(run, rules, active) : [], [run, rules, active]);
  const chosenBuild = build ?? (run && rules ? defaultDestinyBuild(run, rules, active) : null);
  const chosenOffer = run?.offer && offerIndex !== null ? run.offer[offerIndex] : null;
  const candidates = chosenOffer && run ? rewardCandidates(run, chosenOffer) : [];
  const leaderNeedsRescue = !!run?.fighters?.[MAIN_ID] &&
    (run.fighters[MAIN_ID]!.downed || run.fighters[MAIN_ID]!.hp <= 0);

  const fail = (error?: string) => setMessage(DESTINY_ERROR_TEXT[error ?? "network"] ?? "Lệnh chưa thành. Xin tải lại trang.");
  const refreshAfter = async () => { await load(); setBusy(false); };

  const startRun = async () => {
    setBusy(true); setMessage(null);
    const result = await postJson<ApiResult>("/api/destiny/run", { rosterIds: roster });
    if (!result?.ok) { setBusy(false); fail(result?.error); return; }
    playSound("destiny.choose");
    await refreshAfter();
  };

  const startBattle = async () => {
    if (!chosenBuild) return;
    setBusy(true); setMessage(null);
    const result = await postJson<ApiResult>("/api/destiny/battles", { activeIds: active, leaderBuild: chosenBuild });
    if (!result?.id) { setBusy(false); fail(result?.error); return; }
    rememberBattle(result.id);
    go("PLAYING", { resume: "1" });
  };

  const resume = () => {
    if (!run?.matchId) return;
    rememberBattle(run.matchId);
    go("PLAYING", { resume: "1" });
  };

  const claim = async () => {
    if (!run || offerIndex === null || !chosenOffer) return;
    const limit = rewardTargetLimit(chosenOffer);
    if (targets.length < limit.min || targets.length > limit.max) {
      setMessage(limit.min === limit.max ? `Hãy chọn ${limit.min} tướng nhận.` : `Hãy chọn từ ${limit.min} đến ${limit.max} tướng nhận.`);
      return;
    }
    setBusy(true); setMessage(null); setRewardHidden(false);
    const result = await postJson<ApiResult>("/api/destiny/reward", { floor: run.floor, index: offerIndex, targetIds: targets });
    if (!result?.ok) { setBusy(false); fail(result?.error); return; }
    playSound("destiny.choose");
    await refreshAfter();
  };

  const stop = async () => {
    setBusy(true); setMessage(null);
    const result = await postJson<ApiResult>("/api/destiny/stop");
    if (!result?.ok) { setBusy(false); fail(result?.error); return; }
    await refreshAfter();
  };

  if (!overview || !profile) return (
    <ModeScreen card fit label="Tháp Thiên Mệnh">
      {failed ? (
        <div className="py-24 text-center text-on-wood-soft">
          <p role="alert">Chưa mở được cửa Tháp Thiên Mệnh. Xin tải lại trang.</p>
          <Button variant="secondary" className="mt-3 min-h-11" onClick={() => void load()}>Tải lại</Button>
        </div>
      ) : <SceneSkeleton scene="DESTINY" label="Đang tải Tháp Thiên Mệnh…" />}
    </ModeScreen>
  );

  const fighterName = (id: string) => run?.fighters?.[id]?.config.name ?? (id === MAIN_ID ? "Đinh Bộ Lĩnh" : companionById(id)?.name ?? id);
  const noActiveRun = !run?.active && run?.phase !== "reward";
  /** Điện thoại ở màn chuẩn bị (khóa đội hình hoặc chọn hai tướng trước một tầng): tháp + dải đội + nút dính đáy. */
  const rewarding = run?.phase === "reward" && !!run.offer;
  const phoneMain = phone && (noActiveRun || (run?.phase === "prepare" && !!rules) || rewarding);
  const floorCount = overview.floorCount ?? 10;
  const version: DestinyRulesVersion = overview.rulesVersion ?? (floorCount > 10 ? 2 : 1);
  const best = overview.progress?.cycleBest ?? 0;
  const cycleText = overview.cycle
    ? `Chu kỳ ${formatCycleRange(overview.cycle.startAt, overview.cycle.endAt)}` +
      (loadedAt === null ? "" : `, ${formatCycleLeft(overview.cycle.endAt, loadedAt)}`)
    : "Chu kỳ tuần";
  // Trong lượt leo: tầng đã vượt là tầng trước tầng đang đứng; đang chờ nhận thưởng thì tính cả tầng vừa thắng.
  const clearedInRun = run?.active ? (run.phase === "reward" ? run.floor : run.floor - 1) : run?.completed ? run.floor : 0;
  const currentFloor = run?.active && run.phase !== "reward" ? run.floor : null;
  const foeLevel = overview.floor?.foeLevel;
  /** Đối thủ tầng sắp đánh, để gắn ★ cho tướng khắc hệ. */
  const floorFoes: readonly CounterFoe[] = overview.floor?.foes ?? [];
  const companionMax = Math.min(DESTINY_ROSTER_MAX - 1, rosterIds.length);
  const rosterFull = roster.length >= DESTINY_ROSTER_MAX;
  const pickedCount = active.filter((id) => id !== MAIN_ID).length;
  const pickBuild = (next: Partial<DestinyLeaderBuild>) => {
    if (!chosenBuild) return;
    const wanted = { ...chosenBuild, ...next };
    setBuild(builds.find((b) => b.element === wanted.element && b.profession === wanted.profession)
      ?? builds.find((b) => (next.element ? b.element === next.element : b.profession === next.profession))
      ?? chosenBuild);
  };
  const lineupOk = !!run && !!rules && !!chosenBuild && lineupLegal(run, rules, active, chosenBuild);
  const lineupHint = !run || !rules ? null
    : pickedCount < 2 ? `Chọn thêm ${2 - pickedCount} tướng ra trận.`
    : builds.length === 0 ? "Hai tướng này không ghép được với nghề và hệ nào của Đinh Bộ Lĩnh để hợp luật tầng. Hãy đổi tướng."
    : !lineupOk ? "Nghề và hệ đang chọn của Đinh Bộ Lĩnh chưa hợp luật tầng. Hãy chọn lại."
    : null;

  const stopConfirm = run && confirmStop && (
    <Alert className="mt-4 p-3 text-sm">
      <p>
        <strong>Dừng lượt leo ở tầng {run.floor}?</strong>{" "}
        {run.phase === "battle" ? "Trận đang dở bị tính thua. " : ""}
        Lượt leo kết thúc và không tiếp tục được; kỷ lục chu kỳ (tầng {best}) và Đá Cường Hóa đã nhận vẫn giữ.
        Bạn có thể khóa đội hình mới để leo lại từ tầng 1.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => void stop()} className="min-h-11">
          {busy ? "Đang dừng…" : "Dừng lượt leo"}
        </Button>
        <Button disabled={busy} onClick={() => setConfirmStop(false)} className="min-h-11">Leo tiếp</Button>
      </div>
    </Alert>
  );

  const rosterFilterCount = (rosterFilter.element ? 1 : 0) + (rosterFilter.profession ? 1 : 0);
  const rosterFilterRows = (
    <>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo hệ">
        <span className="w-10 shrink-0 text-caption text-on-wood-soft">Hệ</span>
        {ELEMENTS.map((element) => (
          <ChoiceChip key={element} selected={rosterFilter.element === element} title={ELEMENT_NAME[element]}
            aria-label={`Hệ ${ELEMENT_NAME[element]}`} className="px-2"
            onClick={() => changeFilter({ element: rosterFilter.element === element ? null : element })}>
            <ElementIcon element={element} className="size-4" />
          </ChoiceChip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo nghề">
        <span className="w-10 shrink-0 text-caption text-on-wood-soft">Nghề</span>
        {ownedProfessions.map((profession) => (
          <ChoiceChip key={profession} selected={rosterFilter.profession === profession} title={PROFESSION_NAME[profession]}
            aria-label={`Nghề ${PROFESSION_NAME[profession]}`} className="px-2"
            onClick={() => changeFilter({ profession: rosterFilter.profession === profession ? null : profession })}>
            <ProfessionIcon profession={profession} className="size-4" />
          </ChoiceChip>
        ))}
      </div>
    </>
  );
  const rosterSearch = (
    // Ô tìm, chip và nút lọc cùng hàng thì cao bằng nhau (items-stretch, Shan yêu cầu 12/12/2026).
    <div className="flex flex-wrap items-stretch gap-1.5">
      <input type="search" value={rosterFilter.query} onChange={(e) => changeFilter({ query: e.target.value })}
        placeholder="Tìm tên…" aria-label="Tìm tướng theo tên"
        className="min-h-9 min-w-32 flex-1 rounded-control border border-frame-line bg-wood-inset px-2 text-sm text-on-wood placeholder:text-on-wood-soft pointer-coarse:min-h-11 xl:min-h-11" />
      {(fit || phone) && (
        <Button variant="secondary" type="button" className="relative min-h-11 min-w-11 px-0" aria-haspopup="dialog"
          aria-label={`Lọc hệ, nghề${rosterFilterCount > 0 ? `, đang lọc ${rosterFilterCount}` : ""}`} title="Lọc hệ, nghề"
          onClick={() => setDialog("filter")}>
          <SlidersIcon className="size-5" />
          {rosterFilterCount > 0 && (
            <span aria-hidden className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lacquer text-caption font-bold leading-none text-title-on-wood">
              {rosterFilterCount}
            </span>
          )}
        </Button>
      )}
      {rosterFilterActive(rosterFilter) && (
        <ChoiceChip selected={false} onClick={() => changeFilter(NO_ROSTER_FILTER)}>Bỏ lọc</ChoiceChip>
      )}
    </div>
  );
  const leaderRows = chosenBuild && (
    <>
      <BuildRow label="Hệ" values={ELEMENTS} value={chosenBuild.element} names={ELEMENT_NAME}
        icon={(element) => <ElementIcon element={element} className="size-5" />}
        badge={(element) => <CounterStar element={element} foes={floorFoes} />}
        allowed={(element) => builds.some((b) => b.element === element)}
        onPick={(element) => pickBuild({ element })} />
      <BuildRow label="Nghề" values={PROFESSIONS} value={chosenBuild.profession} names={PROFESSION_NAME}
        icon={(profession) => <ProfessionIcon profession={profession} className="size-5" />}
        allowed={(profession) => builds.some((b) => b.profession === profession)}
        onPick={(profession) => pickBuild({ profession })} />
    </>
  );
  // Vừa một màn hình (từ 1280px, Shan chọn 29/11/2026): ba cột cao bằng khung, mỗi cột cuộn riêng khi quá dài.
  const frameClass = "ui-scroll-fade flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto fit-short:gap-3";

  const lockButton = (
    <Button disabled={busy || roster.length < DESTINY_ROSTER_MIN || roster.length > DESTINY_ROSTER_MAX}
      onClick={() => void startRun()} className="min-h-11 w-full landscape-short:sticky landscape-short:bottom-0 landscape-short:z-10 landscape-short:shrink-0 tab-land:sticky tab-land:bottom-0 tab-land:z-10 tab-land:shrink-0">
      {busy ? "Đang khóa đội hình…" : `Khóa đội hình và bắt đầu leo`}
    </Button>
  );
  const lockPanel = noActiveRun && (
    <OrnateFrame aria-labelledby="destiny-lock-title" className={frameClass}>
      {run?.completed && (
        <Alert className="p-3 text-sm">
          <strong>Đã chinh phục trọn {run.floor} tầng.</strong> Thành tích đã ghi vào bảng công trạng chu kỳ.
          Muốn lên hạng, hãy leo lại và vượt tháp với ít lượt đánh hơn.
        </Alert>
      )}
      <SectionTitle id="destiny-lock-title" description={!run?.completed && run?.phase === "done"
        ? `Lượt leo trước dừng ở tầng ${run.floor}. Khóa đội hình mới để leo lại từ tầng 1.`
        : undefined}>
        Khóa đội hình
      </SectionTitle>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="ui-title-on-wood text-base">
          Đã chọn {Math.max(0, roster.length - 1)}/{companionMax} tướng{" "}
          <span className="text-sm font-normal text-on-wood-soft">– bạn có {rosterIds.length} tướng</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          <ChoiceChip selected={false} onClick={() => setRoster([MAIN_ID, ...rosterIds.slice(0, DESTINY_ROSTER_MAX - 1)])}>
            {rosterIds.length > companionMax ? `Chọn ${companionMax} tướng cấp cao nhất` : "Chọn tất cả"}
          </ChoiceChip>
          <ChoiceChip selected={false} disabled={roster.length <= 1} onClick={() => setRoster([MAIN_ID])}>Bỏ chọn hết</ChoiceChip>
        </div>
      </div>
      {/* Lưới 9 ô (Shan chọn 12/12/2026): Đinh Bộ Lĩnh cố định ô đầu, 8 ô tướng kèm; ô trống viền chờ. Vừa khung thì xếp hai
          hàng (Đinh Bộ Lĩnh rộng gấp đôi) để ô đứng như tranh chân dung: ba hàng làm ô bè ngang, tranh bị cắt mất tóc và cằm
          (Shan 23/12/2026). Điện thoại xoay ngang: ba cột cao theo nội dung, khung cuộn, nút khóa dính đáy khung. */}
      <ul aria-label="Đội hình đang chọn" className="ui-lineup grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1 xl:grid-cols-5 landscape-short:flex-none! landscape-short:grid-cols-3! tab-land:flex-none! tab-land:grid-cols-3!">
        <li className="xl:col-span-2 landscape-short:col-span-1! tab-land:col-span-1!">
          {/* Ô có tướng là thẻ tranh bán thân như thẻ chọn tướng (Shan 13/12/2026): icon hệ, nghề góc trái, tên dưới. */}
          <div className="ui-lineup__slot" data-state="leader" data-art="">
            <span className="ui-lineup__art"><HeroArt id={MAIN_ID} element={profile?.element} profession={profile?.profession} /></span>
            {profile && <HeroBuildBadges element={profile.element} profession={profile.profession} />}
            <span className="ui-lineup__caption">
              <strong className="ui-lineup__name">Đinh Bộ Lĩnh</strong>
              <span className="ui-lineup__meta text-frame-gold">Thủ lĩnh</span>
            </span>
          </div>
        </li>
        {Array.from({ length: DESTINY_ROSTER_MAX - 1 }, (_, i) => {
          const id = roster.filter((x) => x !== MAIN_ID)[i];
          const c = id ? companionById(id) : null;
          if (!id || !c) {
            return (
              <li key={`empty-${i}`}>
                <div className="ui-lineup__slot" data-state="empty">
                  <span aria-hidden className="ui-lineup__plus">+</span>
                  <span className="ui-lineup__meta">Ô trống</span>
                </div>
              </li>
            );
          }
          return (
            <li key={id}>
              <button type="button" onClick={() => setRoster(roster.filter((x) => x !== id))}
                aria-label={`Bỏ ${c.name} khỏi đội hình`} title={`Bỏ ${c.name} khỏi đội hình`}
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
      {/* Dòng nhắc luôn giữ chỗ, chỉ đổi chữ, để chọn đủ tướng thì nút khóa không nhảy (Shan 14/12/2026). */}
      <p className={cn("text-sm", roster.length < DESTINY_ROSTER_MIN ? "text-danger" : "text-on-wood-soft")}>
        {roster.length < DESTINY_ROSTER_MIN ? `Cần chọn thêm ${DESTINY_ROSTER_MIN - roster.length} tướng nữa.` : "Đội hình đã đủ, khóa để bắt đầu leo."}
      </p>
      {lockButton}
    </OrnateFrame>
  );

  const pickPanel = noActiveRun && (
    <OrnateFrame aria-labelledby="destiny-pick-title" className={frameClass}>
      <SectionTitle id="destiny-pick-title">Chọn tướng</SectionTitle>
      {fit || phone ? rosterSearch : (
        <FilterBar label="Lọc tướng">
          {rosterSearch}
          {rosterFilterRows}
        </FilterBar>
      )}
      {/* Tướng đã vào đội chỉ hiện ở lưới đội hình (Shan 13/12/2026: mỗi tướng một chỗ); ở đây còn tướng chưa chọn. */}
      <p className="text-caption text-on-wood-soft" role="status">
        {rosterFilterActive(rosterFilter)
          ? shownRosterIds.length === 0 ? "Không có tướng chưa chọn nào khớp bộ lọc." : `${shownRosterIds.length} tướng chưa chọn khớp bộ lọc`
          : shownRosterIds.length === 0 ? "Đã chọn hết tướng đang có." : `Còn ${shownRosterIds.length} tướng chưa chọn`}
      </p>
      <div ref={rosterArea} className="contents xl:block xl:min-h-0 xl:flex-1 xl:overflow-hidden">
      <div {...pagedRoster.listProps} style={fit ? undefined : pagedRoster.listProps.style} className={HERO_PICK_GRID}>
        {pagedRoster.pageItems.map((id) => {
          const companion = companionById(id);
          if (!companion) return null;
          return (
            <HeroPickCard key={id} id={id} name={companion.name} element={companion.element} profession={companion.profession}
              level={progressOf(profile, id).level} selected={false} disabled={rosterFull}
              title={rosterFull ? `Đã đủ ${DESTINY_ROSTER_MAX - 1} tướng, bỏ một người ở đội hình để đổi` : undefined}
              onClick={() => setRoster([...roster, id])} />
          );
        })}
      </div>
      </div>
      <PageControls paged={pagedRoster} always={fit} label="Phân trang tướng" className={cn(fit && "mt-auto")} />
    </OrnateFrame>
  );

  const squadPanel = run?.active && (
    <OrnateFrame aria-labelledby="destiny-squad-title" className={frameClass}>
      <SectionTitle id="destiny-squad-title"
        description={`${run.roster.length} tướng, lương ${run.food}/${DESTINY_FOOD_MAX}; Nộ mỗi tướng giữ qua các tầng`}>
        Đội hình
      </SectionTitle>
      <ul {...pagedSquad.listProps} className="space-y-2 fit-short:space-y-1.5">
        {pagedSquad.pageItems.map((id) => {
          const f = run.fighters?.[id];
          if (!f) return null;
          const onField = run.phase === "prepare" && active.includes(id);
          return (
            <li key={id}>
              <FrameInset className={cn("flex items-center gap-3 xl:py-2", f.downed && "opacity-70")}>
                <Portrait id={id} element={f.config.element} profession={f.config.profession} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
                    <strong className="text-on-wood">
                      {f.config.name}
                      {onField && id !== MAIN_ID && <span className="ml-1.5 text-caption font-semibold text-frame-gold">ra trận</span>}
                    </strong>
                    <span className={f.downed ? "font-semibold text-danger" : "text-on-wood-soft tabular-nums"}>
                      {f.downed ? "Đã gục" : `Máu ${f.hp}/${f.config.maxHp}`}
                    </span>
                  </div>
                  <p className="truncate text-caption text-on-wood-soft">
                    {id === MAIN_ID ? `Thủ lĩnh, cấp ${f.level}` : `${ELEMENT_NAME[f.config.element]}, ${PROFESSION_NAME[f.config.profession]}, cấp ${f.level}`}
                    {", "}
                    {f.downed ? "cần Cứu viện" : `NL ${f.energy}, Nộ ${destinyRageOf(run, id)}/${RAGE_MAX}`}
                  </p>
                  <div className="mt-1"><HpBar hp={f.hp} maxHp={f.config.maxHp} /></div>
                </div>
              </FrameInset>
            </li>
          );
        })}
      </ul>
      <PageControls paged={pagedSquad} label="Phân trang đội hình" />
      <div className={cn(fit && "mt-auto")}>
        <h3 className="ui-title-on-wood text-base">Phúc đang có</h3>
        {run.boons?.length ? (
          <ul className="mt-1.5 space-y-1.5">
            {run.boons.map((b) => (
              <li key={b.id} className="text-sm text-on-wood">
                <strong>{DESTINY_BOON_TEXT[b.id].name}</strong>{" "}
                <span className="text-frame-gold">×{b.stacks}</span>
                <span className="block text-caption text-on-wood-soft">{DESTINY_BOON_TEXT[b.id].body}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-on-wood-soft">Chưa có Phúc. Thắng một tầng để chọn Phúc hoặc hồi phục.</p>
        )}
      </div>
    </OrnateFrame>
  );

  // Màn thấp (dưới 900px): danh sách dự bị vào hộp để nút Đánh tầng không bị đẩy khỏi khung.
  const benchInDialog = fit && short;
  const benchList = (
    <>
            <ul aria-label="Tướng có thể chọn" {...pagedBench.listProps} className="grid gap-2 sm:grid-cols-2">
              {pagedBench.pageItems.map((c) => (
                <li key={c.id}>
                  <ChoiceChip size="md" selected={false} disabled={c.disabled} title={c.reason ?? undefined}
                    aria-label={c.reason ? `${c.name}, ${c.reason.toLowerCase()}` : undefined}
                    onClick={() => { setActive([...active, c.id]); setBuild(null); }}
                    className="w-full items-center justify-start gap-2.5 p-2 text-left xl:py-1.5">
                    <Portrait id={c.id} element={c.element} profession={c.profession} className="size-10 shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                        <span className="flex min-w-0 items-center gap-1"><strong className="truncate">{c.name}</strong><CounterStar element={c.element} foes={floorFoes} /></span>
                        <span className="text-caption font-normal opacity-80">{c.hp > 0 ? `Máu ${c.hp}/${c.maxHp}` : "Đã gục, cần Cứu viện"}</span>
                      </span>
                      {c.hp > 0 && <HpBar hp={c.hp} maxHp={c.maxHp} />}
                    </span>
                  </ChoiceChip>
                </li>
              ))}
            </ul>
      <PageControls paged={pagedBench} label="Phân trang tướng ra trận" className="mt-2" />
    </>
  );

  // Ban thưởng tầng: dùng chung cho khung tầng (máy tính) và màn toàn phần trên điện thoại (Shan 16/12/2026).
  const rewardBody = run?.phase === "reward" && run.offer && (
    <>
          {leaderNeedsRescue && (
            <Alert className="p-3 text-sm">Đinh Bộ Lĩnh đã gục. Phải chọn Cứu viện cho Đinh Bộ Lĩnh thì mới lên được tầng kế.</Alert>
          )}
          <div className="grid gap-2">
            {run.offer.map((offer, index) => {
              const text = offerText(offer, run);
              const blocked = leaderNeedsRescue && offer.kind !== "rescue";
              return (
                <ChoiceChip key={`${offer.kind}-${index}`} size="md" selected={offerIndex === index} disabled={blocked}
                  onClick={() => { setOfferIndex(index); setTargets([]); }}
                  className="flex-col items-start gap-0.5 p-3 text-left">
                  <span className="text-caption font-semibold uppercase tracking-wide opacity-80">{text.tag}</span>
                  <strong>{text.title}</strong>
                  <span className="text-sm font-normal">{text.body}</span>
                  {text.note && <span className="text-caption font-normal opacity-80">{text.note}</span>}
                </ChoiceChip>
              );
            })}
          </div>
          {chosenOffer && chosenOffer.kind !== "boon" && (
            <div>
              <h3 className="ui-title-on-wood mb-1.5 text-base">
                {rewardTargetLimit(chosenOffer).max > 1 ? `Chọn tướng nhận (tối đa ${rewardTargetLimit(chosenOffer).max})` : "Chọn tướng nhận"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {candidates.map((id) => {
                  const selected = targets.includes(id);
                  const max = rewardTargetLimit(chosenOffer).max;
                  const f = run.fighters?.[id];
                  return (
                    <ChoiceChip key={id} selected={selected}
                      disabled={(!selected && targets.length >= max) || (leaderNeedsRescue && id !== MAIN_ID)}
                      onClick={() => setTargets(selected ? targets.filter((x) => x !== id) : [...targets, id])}>
                      {fighterName(id)}{f && `, ${f.downed ? "đã gục" : `máu ${f.hp}/${f.config.maxHp}`}`}
                    </ChoiceChip>
                  );
                })}
              </div>
            </div>
          )}
    </>
  );
  const claimButton = (className?: string) => run && (
    <Button disabled={busy || offerIndex === null || (leaderNeedsRescue && (chosenOffer?.kind !== "rescue" || targets[0] !== MAIN_ID))}
            onClick={() => void claim()} className={className}>
            {busy ? "Đang nhận…" : `Nhận và lên tầng ${run.floor + 1}`}
          </Button>
  );

  const stagePanel = run?.active && (
    <OrnateFrame aria-labelledby="destiny-stage-title" className={frameClass}>
      {run.phase === "battle" && (
        <>
          <SectionTitle id="destiny-stage-title">Trận tầng {run.floor} đang dở</SectionTitle>
          <p className="text-sm text-on-wood">Trận được lưu trên máy chủ. Bấm Tiếp tục để vào lại đúng trận này, kể cả khi bạn mở game ở thiết bị khác.</p>
          {!confirmStop && (
            <div className="flex flex-wrap gap-2">
              <Button disabled={busy || !run.matchId} onClick={resume} className="min-h-11">Tiếp tục trận</Button>
              <Button variant="secondary" disabled={busy} onClick={() => setConfirmStop(true)} className="min-h-11">Dừng lượt leo</Button>
            </div>
          )}
          {stopConfirm}
        </>
      )}

      {run.phase === "prepare" && rules && (
        <>
          <SectionTitle id="destiny-stage-title"
            description={`Độ khó ${difficultyName(overview.floor?.difficulty)}${foeLevel ? `, đối thủ cấp ${foeLevel}` : ""}`}>
            Chuẩn bị tầng {run.floor}/{floorCount}
          </SectionTitle>

          <section aria-label="Đối thủ">
            <ul className="grid gap-2 sm:grid-cols-3">
              {(overview.floor?.foes ?? []).map((foe) => (
                <li key={foe.id} className="ui-frame-inset flex min-w-0 items-center gap-2 p-2">
                  {foe.element && foe.profession && (
                    <Portrait id={foe.id} element={foe.element} profession={foe.profession} className="size-10 shrink-0" />
                  )}
                  <span className="flex min-w-0 flex-col text-on-wood-soft">
                    <strong className="truncate text-sm text-on-wood">{foe.name}</strong>
                    {foe.element && foe.profession && (
                      <FighterMeta element={foe.element} profession={foe.profession} level={foeLevel} />
                    )}
                    {foe.maxHp !== undefined && <span className="text-caption">Máu {foe.maxHp}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="destiny-rules-title">
            <h3 id="destiny-rules-title" className="ui-title-on-wood mb-1.5 text-base">Luật tầng</h3>
            {describeRules(rules).length > 0 ? (
              <ul className="flex flex-col gap-1.5 text-sm text-on-wood">
                {describeRules(rules).map((line) => (
                  <li key={line.text} className="flex items-start gap-2">
                    <span className="ui-rule-tag shrink-0" data-kind={line.kind}>{RULE_TAG[line.kind]}</span>
                    <span>{line.text}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-on-wood-soft">Tầng này không giới hạn nghề hay hệ.</p>}
          </section>

          <section aria-labelledby="destiny-pair-title">
            <h3 id="destiny-pair-title" className="ui-title-on-wood mb-1 text-base">
              Chọn 2 tướng ra trận <span className="text-sm font-normal text-on-wood-soft">(đã chọn {pickedCount}/2)</span>
            </h3>
            <p className={cn("mb-2 text-caption text-on-wood-soft", benchInDialog && "sr-only")}><span className="font-bold text-jade">★</span> tướng có hệ khắc ít nhất một đối thủ tầng này.</p>
            <ul aria-label="Tướng ra trận đã chọn" className="mb-2 grid gap-2 sm:grid-cols-2">
              {[0, 1].map((slot) => {
                const c = picked[slot];
                return (
                  <li key={c?.id ?? `empty-${slot}`}>
                    {c ? (
                      <button type="button" aria-pressed aria-label={`Bỏ chọn ${c.name}`}
                        onClick={() => { setActive(active.filter((x) => x !== c.id)); setBuild(null); }}
                        className={choiceVariants({ className: "w-full items-center justify-start gap-2.5 p-2 text-left xl:py-1.5" })}>
                        <Portrait id={c.id} element={c.element} profession={c.profession} className="size-10 shrink-0" />
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                            <span className="flex min-w-0 items-center gap-1"><strong className="truncate">{c.name}</strong><CounterStar element={c.element} foes={floorFoes} /></span>
                            <span className="text-caption font-normal opacity-80">Máu {c.hp}/{c.maxHp}</span>
                          </span>
                          <HpBar hp={c.hp} maxHp={c.maxHp} />
                        </span>
                        <span aria-hidden className="shrink-0 self-start text-caption font-normal opacity-70">Bỏ</span>
                      </button>
                    ) : (
                      <div className="ui-frame-inset flex h-full min-h-13 items-center justify-center p-2 text-center text-caption text-on-wood-soft">
                        Chưa chọn tướng thứ {slot + 1}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {benchInDialog ? (
              <Button variant="secondary" size="sm" type="button" aria-haspopup="dialog" onClick={() => setDialog("bench")}>
                Đổi tướng ra trận ({bench.length} tướng dự bị)
              </Button>
            ) : benchList}
          </section>

          {pickedCount === 2 && chosenBuild && builds.length > 0 ? (
            <FrameInset className="flex flex-col gap-3 xl:py-2">
              <div className="flex flex-wrap items-center gap-3">
                <Portrait id={MAIN_ID} element={chosenBuild.element} profession={chosenBuild.profession} className="size-11 shrink-0 xl:size-10" />
                <div className="min-w-0 flex-1 text-sm text-on-wood">
                  <p className="flex flex-wrap items-center gap-x-1 font-semibold">
                    Đinh Bộ Lĩnh <CounterStar element={chosenBuild.element} foes={floorFoes} />
                    {!fit && <span className="font-normal text-on-wood-soft">(thủ lĩnh, đổi hệ nghề miễn phí mỗi tầng)</span>}
                  </p>
                  <FighterMeta element={chosenBuild.element} profession={chosenBuild.profession} level={run.fighters?.[MAIN_ID]?.level} />
                </div>
                {fit && (
                  <Button variant="secondary" size="sm" type="button" disabled={busy} aria-haspopup="dialog" onClick={() => setDialog("leader")}>
                    Đổi hệ, nghề
                  </Button>
                )}
              </div>
              {!fit && (
                <>
                  <p className="text-sm text-on-wood-soft">Lựa chọn bị mờ là không hợp luật tầng với hai tướng đang chọn.</p>
                  {leaderRows}
                </>
              )}
            </FrameInset>
          ) : null}
          {lineupHint && <p className="text-sm text-danger" role="status">{lineupHint}</p>}
          {!confirmStop && (
            <div className={cn("flex flex-wrap gap-2", fit && "mt-auto")}>
              <Button disabled={busy || !lineupOk} onClick={() => void startBattle()} className="min-h-11 flex-1">
                {busy ? "Đang mở trận…" : `Đánh tầng ${run.floor}`}
              </Button>
              <Button variant="secondary" disabled={busy} onClick={() => setConfirmStop(true)} className="min-h-11">Dừng lượt leo</Button>
            </div>
          )}
          {stopConfirm}
        </>
      )}

      {run.phase === "reward" && run.offer && (
        <>
          <SectionTitle id="destiny-stage-title" description="Chọn một trong ba. Ba lựa chọn này cố định cho tầng, tải lại trang không đổi.">
            Ban thưởng tầng {run.floor}
          </SectionTitle>
          {rewardBody}
          {claimButton(cn("min-h-11 self-start", fit && "mt-auto"))}
        </>
      )}
    </OrnateFrame>
  );

  // ----- Điện thoại: dải đội, màn chọn đội toàn phần, bảng trượt tầng -----
  const memberOf = (id: string) => {
    if (id === MAIN_ID) {
      const element = run?.phase === "prepare" ? chosenBuild?.element ?? profile.element : profile.element;
      const profession = run?.phase === "prepare" ? chosenBuild?.profession ?? profile.profession : profile.profession;
      return element && profession ? { id, name: "Đinh Bộ Lĩnh", element, profession } : null;
    }
    const f = run?.fighters?.[id];
    if (f) return { id, name: f.config.name, element: f.config.element, profession: f.config.profession };
    const c = companionById(id);
    return c ? { id, name: c.name, element: c.element, profession: c.profession } : null;
  };
  const stripMembers = (ids: readonly string[]) => ids.map(memberOf).filter((m) => m !== null);
  const preparing = run?.phase === "prepare" && !!rules;
  const phoneStrip = phoneMain && (
    rewarding ? (
      <PhoneTeamStrip label="Đội hình khóa" members={stripMembers(roster)} slots={DESTINY_ROSTER_MAX} action="Ban thưởng"
        onOpen={() => setRewardHidden(false)} disabled={busy} />
    ) : preparing ? (
      <PhoneTeamStrip label={`Ra trận tầng ${run!.floor}`} members={stripMembers(active)} slots={3} action="Đổi đội"
        onOpen={() => setTeamOpen(true)} disabled={busy} />
    ) : (
      <PhoneTeamStrip label="Đội hình khóa" members={stripMembers(roster)} slots={DESTINY_ROSTER_MAX} action="Chọn đội"
        onOpen={() => setTeamOpen(true)} disabled={busy} />
    )
  );
  const fightButton = run && (
    <Button disabled={busy || !lineupOk} onClick={() => void startBattle()} className="min-h-11">
      {busy ? "Đang mở trận…" : `Đánh tầng ${run.floor}`}
    </Button>
  );
  const lockPhoneButton = (
    <Button disabled={busy || roster.length < DESTINY_ROSTER_MIN || roster.length > DESTINY_ROSTER_MAX}
      onClick={() => void startRun()} className="min-h-11">
      {busy ? "Đang khóa…" : "Khóa đội và leo"}
    </Button>
  );
  const phoneBar = phoneMain && (
    <div className="ui-action-bar flex items-center gap-3 [&>*]:flex-1">
      {rewarding ? (
        <Button type="button" onClick={() => setRewardHidden(false)} className="min-h-11">Chọn ban thưởng tầng {run!.floor}</Button>
      ) : preparing ? (
        <>
          <Button variant="secondary" type="button" aria-haspopup="dialog" onClick={() => setFloorSheet(true)} className="min-h-11">
            Xem tầng {run!.floor}
          </Button>
          {fightButton}
        </>
      ) : (
        <>
          <p className="text-sm text-on-wood-soft">
            Đã chọn <strong className="text-title-on-wood tabular-nums">{Math.max(0, roster.length - 1)}/{companionMax}</strong> tướng
          </p>
          {lockPhoneButton}
        </>
      )}
    </div>
  );
  const foeList = (
    <ul className="grid gap-2 sm:grid-cols-3">
      {(overview.floor?.foes ?? []).map((foe) => (
        <li key={foe.id} className="ui-frame-inset flex min-w-0 items-center gap-2 p-2">
          {foe.element && foe.profession && (
            <Portrait id={foe.id} element={foe.element} profession={foe.profession} className="size-10 shrink-0" />
          )}
          <span className="flex min-w-0 flex-col text-on-wood-soft">
            <strong className="truncate text-sm text-on-wood">{foe.name}</strong>
            {foe.element && foe.profession && (
              <FighterMeta element={foe.element} profession={foe.profession} level={foeLevel} />
            )}
            {foe.maxHp !== undefined && <span className="text-caption">Máu {foe.maxHp}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
  const ruleList = rules && (describeRules(rules).length > 0 ? (
    <ul className="flex flex-col gap-1.5 text-sm text-on-wood">
      {describeRules(rules).map((line) => (
        <li key={line.text} className="flex items-start gap-2">
          <span className="ui-rule-tag shrink-0" data-kind={line.kind}>{RULE_TAG[line.kind]}</span>
          <span>{line.text}</span>
        </li>
      ))}
    </ul>
  ) : <p className="text-sm text-on-wood-soft">Tầng này không giới hạn nghề hay hệ.</p>);
  const boonList = run?.boons?.length ? (
    <ul className="space-y-1.5">
      {run.boons.map((b) => (
        <li key={b.id} className="text-sm text-on-wood">
          <strong>{DESTINY_BOON_TEXT[b.id].name}</strong> <span className="text-frame-gold">×{b.stacks}</span>
          <span className="block text-caption text-on-wood-soft">{DESTINY_BOON_TEXT[b.id].body}</span>
        </li>
      ))}
    </ul>
  ) : <p className="text-sm text-on-wood-soft">Chưa có Phúc. Thắng một tầng để chọn Phúc hoặc hồi phục.</p>;
  const floorSheetEl = phone && preparing && run && (
    <BottomSheet open={floorSheet} onClose={() => { setFloorSheet(false); setConfirmStop(false); }}
      title={`Tầng ${run.floor}/${floorCount}, ${difficultyName(overview.floor?.difficulty)}`}
      footer={!confirmStop && (
        <div className="flex items-center gap-2 [&>*]:flex-1">
          <Button variant="secondary" disabled={busy} onClick={() => setConfirmStop(true)} className="min-h-11">Dừng lượt leo</Button>
          <Button disabled={busy} onClick={() => { setFloorSheet(false); setTeamOpen(true); }} className="min-h-11">Chọn đội</Button>
        </div>
      )}>
      <div className="flex flex-col gap-4">
        <section aria-label="Đối thủ">{foeList}</section>
        <section aria-labelledby="destiny-sheet-rules">
          <h3 id="destiny-sheet-rules" className="ui-title-on-wood mb-1.5 text-base">Luật tầng</h3>
          {ruleList}
        </section>
        <section aria-labelledby="destiny-sheet-boons">
          <h3 id="destiny-sheet-boons" className="ui-title-on-wood mb-1.5 text-base">
            Phúc đang có <span className="text-sm font-normal text-on-wood-soft">(lương {run.food}/{DESTINY_FOOD_MAX})</span>
          </h3>
          {boonList}
        </section>
        {stopConfirm}
      </div>
    </BottomSheet>
  );
  const guideButton = <GuideSheetButton scene="DESTINY" className="flex size-11 items-center justify-center rounded-lg text-on-wood hover:text-title-on-wood" />;
  const slotClass = "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg";
  const lockStep = phone && teamOpen && noActiveRun && (
    <StepScreen title="Tháp Thiên Mệnh" subtitle={`Khóa đội hình, đã chọn ${Math.max(0, roster.length - 1)}/${companionMax} tướng`}
      onBack={() => setTeamOpen(false)} backLabel="Về thân tháp" aside={guideButton}
      toolbar={
        <>
          <ul aria-label="Đội hình đang chọn" className="grid grid-cols-9 gap-1">
            {Array.from({ length: DESTINY_ROSTER_MAX }, (_, i) => {
              const id = roster[i];
              const m = id ? memberOf(id) : null;
              if (!id || !m) return <li key={`empty-${i}`}><span aria-hidden className={cn(slotClass, "border border-dashed border-frame-line")} /></li>;
              return (
                <li key={id}>
                  {id === MAIN_ID ? (
                    <span className={cn(slotClass, "outline outline-1 outline-frame-gold")} title="Đinh Bộ Lĩnh, thủ lĩnh">
                      <Portrait id={id} element={m.element} profession={m.profession} className="size-full" />
                    </span>
                  ) : (
                    <button type="button" onClick={() => setRoster(roster.filter((x) => x !== id))} aria-label={`Bỏ ${m.name} khỏi đội hình`}
                      title={`Bỏ ${m.name}`} className={slotClass}>
                      <Portrait id={id} element={m.element} profession={m.profession} className="size-full" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <PhoneElementFilter element={rosterFilter.element} onElement={(element) => changeFilter({ element })}
            profession={rosterFilter.profession} onProfession={(profession) => changeFilter({ profession })}
            moreLabel="Tìm tên" moreCount={rosterFilter.query.trim() ? 1 : 0} onMore={() => setDialog("filter")} />
        </>
      }
      footer={
        <>
          <p aria-live="polite" data-testid="lineup-status"
            className={cn("min-w-0 flex-1 text-sm", roster.length < DESTINY_ROSTER_MIN ? "text-danger" : "text-on-wood-soft")}>
            {roster.length < DESTINY_ROSTER_MIN ? `Cần thêm ${DESTINY_ROSTER_MIN - roster.length} tướng.` : "Đội hình đã đủ."}
          </p>
          {lockPhoneButton}
        </>
      }>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-caption text-on-wood-soft" role="status">
          {shownRosterIds.length === 0 ? "" : `${shownRosterIds.length} tướng chưa chọn`}
        </p>
        <ChoiceChip selected={false} onClick={() => setRoster([MAIN_ID, ...rosterIds.slice(0, DESTINY_ROSTER_MAX - 1)])}>
          {rosterIds.length > companionMax ? `${companionMax} tướng cấp cao nhất` : "Chọn tất cả"}
        </ChoiceChip>
      </div>
      <PhoneHeroGrid label="Tướng chưa chọn"
        empty={shownRosterIds.length === 0 && (rosterFilterActive(rosterFilter) ? "Không có tướng chưa chọn nào khớp bộ lọc." : "Đã chọn hết tướng đang có.")}>
        {shownRosterIds.map((id) => {
          const c = companionById(id);
          if (!c) return null;
          return (
            <PhoneHeroTile key={id} id={id} name={c.name} element={c.element} profession={c.profession}
              meta={`Cấp ${progressOf(profile, id).level}`} disabled={rosterFull}
              reason={rosterFull ? `Đã đủ ${DESTINY_ROSTER_MAX - 1} tướng` : null}
              onClick={() => setRoster([...roster, id])} />
          );
        })}
      </PhoneHeroGrid>
    </StepScreen>
  );
  // Điện thoại (Shan 16/12/2026, "giống app"): Ban thưởng tầng là màn toàn phần, ba lựa chọn cuộn trong khung, nút Nhận
  // dính đáy, không phải cuộn cả trang.
  const rewardStep = phone && rewarding && !rewardHidden && run && (
    <StepScreen title="Tháp Thiên Mệnh" subtitle={`Ban thưởng tầng ${run.floor}, chọn một trong ba`} onBack={() => setRewardHidden(true)} backLabel="Về tháp"
      footer={claimButton("min-h-11 flex-1")}>
      <div className="flex flex-col gap-3">{rewardBody}</div>
    </StepScreen>
  );
  const prepareStep = phone && teamOpen && preparing && run && (
    <StepScreen title="Tháp Thiên Mệnh" subtitle={`Tầng ${run.floor}, chọn 2 tướng ra trận`}
      onBack={() => setTeamOpen(false)} backLabel="Về thân tháp" aside={guideButton}
      toolbar={
        <ul aria-label="Đội ra trận" className="grid grid-cols-3 gap-2">
          <li>
            <button type="button" aria-haspopup="dialog" disabled={busy || !chosenBuild || builds.length === 0} onClick={() => setDialog("leader")}
              aria-label={chosenBuild ? `Đinh Bộ Lĩnh, ${ELEMENT_NAME[chosenBuild.element]}, ${PROFESSION_NAME[chosenBuild.profession]}. Đổi hệ, nghề` : "Đinh Bộ Lĩnh"}
              className={choiceVariants({ className: "relative h-full min-h-20 w-full flex-col gap-0.5 p-1.5 font-normal" })}>
              {chosenBuild && <Portrait id={MAIN_ID} element={chosenBuild.element} profession={chosenBuild.profession} className="size-11" />}
              <span className="text-caption font-semibold">Thủ lĩnh</span>
              {chosenBuild && <PhoneBuildIcons element={chosenBuild.element} profession={chosenBuild.profession} />}
            </button>
          </li>
          {[0, 1].map((slot) => {
            const c = picked[slot];
            return (
              <li key={c?.id ?? `empty-${slot}`}>
                {c ? (
                  <button type="button" aria-label={`Bỏ chọn ${c.name}`} disabled={busy}
                    onClick={() => { setActive(active.filter((x) => x !== c.id)); setBuild(null); }}
                    className={choiceVariants({ className: "relative h-full min-h-20 w-full flex-col gap-0.5 p-1.5 font-normal" })}>
                    <Portrait id={c.id} element={c.element} profession={c.profession} className="size-11" />
                    <span className="w-full truncate text-caption font-semibold">{c.name}</span>
                    <span className="w-full"><HpBar hp={c.hp} maxHp={c.maxHp} /></span>
                  </button>
                ) : (
                  <div className="flex h-full min-h-20 items-center justify-center rounded-lg border border-dashed border-frame-line p-1.5 text-center text-caption text-on-wood-soft">
                    Tướng {slot + 1}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      }
      footer={
        <>
          <p aria-live="polite" data-testid="lineup-status" className={cn("min-w-0 flex-1 text-sm", lineupHint ? "text-danger" : "text-on-wood-soft")}>
            {lineupHint ?? "Đội ra trận đã hợp luật tầng."}
          </p>
          {fightButton}
        </>
      }>
      <p className="mb-2 text-caption text-on-wood-soft" role="status">
        {bench.length} tướng dự bị, <span className="font-bold text-jade">★</span> khắc đối thủ tầng này
      </p>
      <PhoneHeroGrid label="Tướng có thể chọn" empty={bench.length === 0 && "Không còn tướng dự bị."}>
        {bench.map((c) => (
          <PhoneHeroTile key={c.id} id={c.id} name={c.name} element={c.element} profession={c.profession}
            meta={c.hp > 0 ? `Máu ${Math.round((c.hp / c.maxHp) * 100)}%` : "Đã gục"}
            badge={<CounterStar element={c.element} foes={floorFoes} />}
            disabled={c.disabled || busy} reason={c.reason}
            onClick={() => { setActive([...active, c.id]); setBuild(null); }} />
        ))}
      </PhoneHeroGrid>
    </StepScreen>
  );

  const stats = [
    { label: "Kỷ lục chu kỳ", value: `Tầng ${best}/${floorCount}` },
  ];
  const description = `Leo ${floorCount} tầng bằng một đội hình khóa sẵn. Máu, năng lượng và lương giữ nguyên từ tầng này sang tầng sau.`;

  return (
    <ModeScreen card fit label="Tháp Thiên Mệnh">
      {fit ? (
        <ModeBanner compact title="Tháp Thiên Mệnh" tagline={`${cycleText}. ${description}`} stats={stats} />
      ) : (
        <ModeBanner title="Tháp Thiên Mệnh" kicker={cycleText} art="/art/home/destiny.webp" artPosition="center 42%"
          description={description} stats={stats} />
      )}
      <ModeGuideTabs scene="DESTINY" fit={fit} playLabel="Chinh phạt" playIcon={SwordsIcon} extraTabs={[{
        value: "board",
        label: "Công trạng tuần",
        icon: TrophyIcon,
        content: (
          <BoardColumns
            left={<><ModeTierPanel mode="destiny" /><RankRewardsPanel mode="destiny" /></>}
            right={<DestinyBoardPanel />} />
        ),
      }]}>
        {message && <Alert className="p-3 text-sm" role="alert">{message}</Alert>}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(320px,0.3fr)_minmax(0,1fr)_minmax(0,0.9fr)] tab-land:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.75fr)]! landscape-short:grid-cols-[minmax(0,1.05fr)_minmax(0,1.1fr)_minmax(0,0.8fr)]! xl:grid-rows-[minmax(0,1fr)] xl:gap-3.5">
          <div className="flex min-w-0 flex-col gap-4 xl:min-h-0">
            {phoneStrip}
            <DestinyTower floorCount={floorCount} version={version} cleared={clearedInRun} current={currentFloor} best={best}
              milestones={overview.milestones ?? []} claimed={overview.progress?.claimedMilestones ?? []} short={short}
              fill={!!phoneMain} />
          </div>
          {/* Màn hẹp: hai khung xếp chồng ở cột phải; từ 1280px mỗi khung là một cột (contents). */}
          {!phoneMain && (
            <div className="flex min-w-0 flex-col gap-4 xl:contents">
              {lockPanel}
              {pickPanel}
              {stagePanel}
              {squadPanel}
            </div>
          )}
          {phoneBar}
        </div>
      </ModeGuideTabs>
      {lockStep}
      {prepareStep}
      {rewardStep}
      {floorSheetEl}
      {(fit || phone) && (
        <FrameDialog open={dialog === "filter"} title="Lọc tướng" onClose={() => setDialog(null)}>
          <div className="flex flex-col gap-2">
            {phone && (
              <input type="search" value={rosterFilter.query} onChange={(e) => changeFilter({ query: e.target.value })}
                placeholder="Tìm tên…" aria-label="Tìm tướng theo tên"
                className="min-h-11 rounded-control border border-frame-line bg-wood-inset px-2 text-sm text-on-wood placeholder:text-on-wood-soft" />
            )}
            {rosterFilterRows}
          </div>
        </FrameDialog>
      )}
      {phone && (
        <FrameDialog open={dialog === "leader"} title="Hệ, nghề của Đinh Bộ Lĩnh" onClose={() => setDialog(null)}>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-on-wood-soft">Đổi miễn phí trước mỗi tầng. Lựa chọn bị mờ là không hợp luật tầng với hai tướng đang chọn.</p>
            {leaderRows}
          </div>
        </FrameDialog>
      )}
      {fit && (
        <>
          <FrameDialog open={dialog === "bench"} title="Chọn tướng ra trận" onClose={() => setDialog(null)}>
            <div className="flex flex-col gap-2">
              <p className="text-sm text-on-wood-soft">Đã chọn {pickedCount}/2. Bỏ một tướng ở khung chuẩn bị nếu muốn đổi người.</p>
              {benchList}
            </div>
          </FrameDialog>
          <FrameDialog open={dialog === "leader"} title="Hệ, nghề của Đinh Bộ Lĩnh" onClose={() => setDialog(null)}>
            <div className="flex flex-col gap-3">
              <p className="text-sm text-on-wood-soft">Đổi miễn phí trước mỗi tầng. Lựa chọn bị mờ là không hợp luật tầng với hai tướng đang chọn.</p>
              {leaderRows}
            </div>
          </FrameDialog>
        </>
      )}
    </ModeScreen>
  );
}
