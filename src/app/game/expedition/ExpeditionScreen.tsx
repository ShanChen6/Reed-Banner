"use client";

// Viễn Chinh: chọn sa bàn và bậc, chia 6 tướng làm hai đạo, rồi điều quân trên sa bàn. Mọi luật chạy ở server
// (/api/expedition); màn này chỉ hiển thị và gửi ý định. Luật: docs/02-game-modes/expedition/01-vien-chinh-gdd.md.

import { filterHeroes, HeroFilterRow, useHeroFilter } from "../arena/HeroFilterBar";
import { IconDropdown } from "@/components/ui/IconDropdown";
import { requestJson, postJson } from "../api";
import { useCallback, useEffect, useMemo, useState, type RefCallback } from "react";
import { ModeBanner, ModeScreen, StepScreen, SurrenderButton } from "@/components/game-ui";
import { Alert, Button, choiceVariants, XIcon } from "@/components/ui";
import { FlagIcon, LockIcon, MapIcon } from "@/components/ui/icons";
import { HeroArt, HeroBuildBadges } from "../art/HeroPickCard";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import {
  EXPEDITION_PINCER_HP,
  EXPEDITION_REINFORCE_PER_DAY,
  EXPEDITION_VILLAGE_HEAL,
  EXPEDITION_GRANARY_FOOD,
  MAIN_ID,
  companionById,
  EXPEDITION_WATCHTOWER_SIGHT,
  expeditionEdgeDays,
  expeditionEdgeKey,
  expeditionEdgeKind,
  expeditionEndingName,
  expeditionNeighbors,
  type ArmyIndex,
  type Element,
  type ExpeditionMap,
  type ExpeditionNodeKind,
  type ExpeditionResult,
  type ExpeditionRun,
  type ExpeditionTier,
  type Profession,
  type Profile,
} from "@/core";
import { ElementIcon, FoodIcon, ProfessionIcon } from "../art/icons";
import { CounterStar } from "../art/CounterStar";
import { Portrait } from "../art/portraits";
import { ONLINE_BATTLE_KEY } from "../battle/online";
import { DIFFICULTY_NAME, ELEMENT_NAME, SLOT_NAME, TIER_COLOR_NAME } from "../battle/labels";
import { useScene } from "../SceneContext";
import { GuideSheetButton, ModeGuideTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import { PhoneHeroGrid, PhoneHeroTile, PhoneTeamStrip } from "../art/PhoneHeroPicker";
import { PlayCard } from "../PlayCard";
import HeroGrid from "../arena/HeroGrid";

/** Hộp thoại xác nhận rút khỏi viễn chinh. */
const ABANDON_TEXT = "Lượt viễn chinh kết thúc ngay và tính là thua; trận đang dở (nếu có) cũng tính thua.";

interface TierView {
  readonly tier: ExpeditionTier;
  readonly name: string;
  readonly level: number;
  readonly firstGold: number;
  readonly repeatGold: number;
  readonly unlocked: boolean;
  readonly stars: number;
  readonly bestDays: number | null;
}

type MapView = ExpeditionMap & { readonly tiers: readonly TierView[] };

interface FoePreview {
  readonly id: string;
  readonly name: string;
  readonly element: Element;
  readonly profession: Profession;
  readonly level: number;
  readonly maxHp: number;
  readonly hpRatio: number;
}

interface EncounterPreview {
  readonly node: string;
  readonly difficulty: keyof typeof DIFFICULTY_NAME;
  readonly power: number;
  readonly pincer: boolean;
  readonly foes: readonly FoePreview[];
  readonly mode?: "chase" | "counter" | "gate";
  readonly objective?: { readonly type: "hold" | "escort"; readonly turns: number } | { readonly type: "gate"; readonly fighter: number };
}

/** Kịch bản của lượt (Cửa Biển), server gửi: không có đường bị phá chưa lộ, lịch con nước chỉ khi đã biết. */
/** Kịch bản của sa bàn (server gửi chỉ những khối sa bàn có). */
interface ScenarioView {
  /** Có bốn kết thúc riêng (Cửa Biển). */
  readonly endings: boolean;
  readonly brokenRoads: boolean;
  readonly village?: string;
  readonly home?: string;
  /** Tên việc hộ tống (Rút dân, Giải cứu tù binh…) và người được đưa về. */
  readonly refugeeTitle?: string;
  readonly refugeeNoun?: string;
  /** Sa bàn thường: hệ số vàng khi thắng mà xong nhiệm vụ. */
  readonly missionGold?: number;
  readonly chaseUnless?: string;
  readonly market?: string;
  readonly counterAfterDays?: number;
  readonly reinforcementDays?: readonly number[];
  readonly reinforcementLabel?: string;
  readonly tideDays?: readonly number[] | null;
  readonly tideRevealedBy?: string;
  readonly holdNodes?: readonly string[];
  readonly holdTurns?: number;
  readonly gate?: boolean;
  readonly gateSkipFrom?: string | null;
  readonly chase?: EncounterPreview;
  readonly counter?: EncounterPreview & { readonly army: ArmyIndex };
}

interface Overview {
  readonly enabled: boolean;
  readonly maps: readonly MapView[];
  readonly run: Omit<ExpeditionRun, "seed"> | null;
  readonly runsLeft: number;
  readonly runsPerDay: number;
  readonly encounters: Readonly<Record<string, readonly [EncounterPreview, EncounterPreview]>>;
  /** Ô đang thấy (ngoài sương mù), server tính. */
  readonly visible: readonly string[];
  readonly scenario: ScenarioView | null;
}

interface ApiResult {
  readonly ok?: boolean;
  readonly kind?: "moved" | "battle" | "blocked";
  readonly reason?: "broken" | "tide";
  readonly id?: string;
  readonly error?: string;
}

const ERROR_TEXT: Record<string, string> = {
  runActive: "Đang có một lượt viễn chinh. Xin đi tiếp hoặc rút quân trước.",
  tierLocked: "Bậc này chưa mở: xin thắng bậc trước của sa bàn này.",
  duplicate: "Mỗi tướng chỉ đi một đạo.",
  notOwned: "Có tướng chưa chiêu mộ.",
  badArmy: "Đạo Chính cần 2 tướng đi cùng Đinh Bộ Lĩnh, Biệt Đạo cần 3 tướng.",
  notAdjacent: "Chỉ tiến được sang ô kề vị trí của đạo quân.",
  armyDown: "Cả đạo đang gục. Xin cho đạo này nghỉ (đạo kia tiến quân hoặc đóng quân) để hồi sức.",
  notMarching: "Lượt viễn chinh đã kết thúc hoặc đang có trận.",
  conflict: "Quân tình vừa đổi ở nơi khác. Đang tải lại.",
  dailyLimit: "Hôm nay đã hết lượt xuất quân. Lượt mới mở lúc 0 giờ (giờ Việt Nam).",
  featureDisabled: "Viễn Chinh chưa mở.",
  roadBroken: "Đường này đã bị phá. Xin đi đường khác.",
  highTide: "Cửa nước đang lên. Chờ ngày nước rút.",
  counterPending: "Giặc đang phản công Chợ: đạo giữ chợ phải đánh trước.",
};

const BLOCK_TEXT = {
  broken: "Đường bị phá! Đạo quân đứng yên và mất ngày này. Từ giờ đường hiện là bị phá.",
  tide: "Cửa nước đang lên! Đạo quân đứng yên và mất ngày này. Đã biết lịch con nước.",
} as const;

const KIND_NAME: Record<ExpeditionNodeKind, string> = {
  camp: "Trại",
  outpost: "Đồn",
  watchtower: "Chòi canh",
  granary: "Kho lương",
  fort: "Lũy",
  village: "Làng",
  citadel: "Thành đích",
  bridge: "Cầu",
  shoal: "Bãi cạn",
};

const KIND_TEXT: Record<ExpeditionNodeKind, string> = {
  camp: "Trại xuất phát. Không có địch.",
  outpost: "Đồn nhỏ, 2 địch.",
  watchtower: `Chòi canh, 2 địch. Chiếm được: vén sương mù mọi ô trong ${EXPEDITION_WATCHTOWER_SIGHT} bước.`,
  granary: `Kho lương có lính giữ, 2 địch. Chiếm được: cả hai đạo thêm ${EXPEDITION_GRANARY_FOOD} lương.`,
  fort: "Lũy, 3 địch.",
  village: `Làng. Lần đầu ghé: cả đạo hồi ${Math.round(EXPEDITION_VILLAGE_HEAL * 100)}% máu (kể cả người gục) và thêm lương.`,
  citadel: "Thành đích, 3 địch, tướng giữ thành máu ×1,5. Chiếm được là thắng viễn chinh.",
  bridge: "Cầu, 3 địch. Trận giữ cầu: cầm cự đủ lượt (hoặc hạ hết) là chiếm được, chặn thuyền viện của giặc.",
  shoal: "Bãi cạn, không có địch. Đứng chờ con nước được; ngày nước rút đi được cửa nước vào thành.",
};

const ARMY_NAME = ["Đạo Chính", "Biệt Đạo"] as const;
const ARMY_COLOR = ["#e0a33a", "#5fb3c9"] as const;



function Stars({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={className} aria-label={`${n} sao`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? "text-frame-gold" : "text-on-wood-soft/40"}>★</span>
      ))}
    </span>
  );
}

function HpBar({ ratio }: { ratio: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  return (
    <div className="h-1.5 overflow-hidden rounded-lg bg-wood-inset">
      <div className={`h-full ${pct > 50 ? "bg-jade" : pct > 0 ? "bg-frame-gold" : "bg-danger"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Lượt viễn chinh đã xem bảng kết quả (lưu id lượt gần nhất trên trình duyệt). */
const RESULT_SEEN_KEY = "coLau.expedition.resultSeen";

function resultSeen(runId: string): boolean {
  try {
    return window.localStorage.getItem(RESULT_SEEN_KEY) === runId;
  } catch {
    return false;
  }
}

function markResultSeen(runId: string) {
  try {
    window.localStorage.setItem(RESULT_SEEN_KEY, runId);
  } catch {
    /* không lưu được thì lần sau vẫn hiện kết quả, không hỏng gì */
  }
}

export default function ExpeditionScreen() {
  const { go } = useScene();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Chuẩn bị
  const [mapId, setMapId] = useState<string>("aiBac");
  const [tier, setTier] = useState<ExpeditionTier>(1);
  const [main, setMain] = useState<readonly string[]>([]);
  const [second, setSecond] = useState<readonly string[]>([]);
  const [setup, setSetup] = useState(false);
  // Đang đi
  const [army, setArmy] = useState<ArmyIndex>(0);
  const [target, setTarget] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [o, p] = await Promise.all([requestJson<Overview>("/api/expedition"), requestJson<{ profile?: Profile }>("/api/profile")]);
    if (!o || !p?.profile) {
      setFailed(true);
      return;
    }
    setFailed(false);
    setOverview(o);
    setProfile(p.profile);
    setTarget(null);
    // Bảng kết quả chỉ hiện ở lần vào đầu tiên sau khi lượt kết thúc; vào lại thì về màn chọn sa bàn.
    if (o.run?.result) {
      if (resultSeen(o.run.id)) {
        setSetup(true);
        setMapId(o.run.map);
      } else markResultSeen(o.run.id);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const owned = useMemo(
    () => (profile ? Object.keys(profile.companions).filter((id) => companionById(id)).sort() : []),
    [profile],
  );

  const fail = (error?: string) => setMessage(ERROR_TEXT[error ?? ""] ?? "Lệnh chưa thành. Xin tải lại trang.");

  const act = async (url: string, body?: unknown) => {
    setBusy(true);
    setMessage(null);
    setNotice(null);
    const r = await postJson<ApiResult>(url, body);
    if (!r?.ok) {
      fail(r?.error);
      if (r?.error === "conflict") await load();
      setBusy(false);
      return null;
    }
    if (r.kind === "battle" && r.id) {
      try {
        window.localStorage.setItem(ONLINE_BATTLE_KEY, r.id);
      } catch {
        /* server vẫn giữ id trận trong lượt viễn chinh */
      }
      go("PLAYING", { resume: "1" });
      return r;
    }
    await load();
    if (r.kind === "blocked" && r.reason) setNotice(BLOCK_TEXT[r.reason]);
    setBusy(false);
    return r;
  };

  if (!overview || !profile)
    return (
      <ModeScreen card fit="scroll" label="Viễn Chinh">
        {failed ? (
          <div className="py-24 text-center text-on-wood-soft">
            <p role="alert">Chưa mở được sa bàn Viễn Chinh. Xin tải lại trang.</p>
            <Button variant="secondary" className="mt-3" onClick={() => void load()}>Tải lại</Button>
          </div>
        ) : (
          <SceneSkeleton scene="EXPEDITION" label="Đang tải sa bàn…" />
        )}
      </ModeScreen>
    );

  const run = overview.run;
  const active = run && (run.phase === "march" || run.phase === "battle");
  const mapOf = (id: string) => overview.maps.find((m) => m.id === id)!;

  return (
    <ModeScreen card fit="scroll" label="Viễn Chinh">
      <ModeBanner fit
        title="Viễn Chinh"
        kicker="Hai đạo quân trên sa bàn"
        art="/art/home/campaign.webp"
        description="Chia sáu tướng làm hai đạo. Mỗi ngày một đạo tiến một ô, đạo kia nghỉ hồi sức. Giặc tăng viện theo ngày; đứng kề ô bị đánh thì hai đạo giáp công. Chiếm thành đích trước khi hết ngày."
      />
      <ModeGuideTabs fit scene="EXPEDITION" playLabel="Hành quân" playIcon={MapIcon}>

      {message && <Alert>{message}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}

      {active && run ? (
        <PlayCard live label="Sa bàn Viễn Chinh" className="exp-play">
        <RunView
          run={run}
          map={mapOf(run.map)}
          encounters={overview.encounters}
          visible={overview.visible}
          scenario={overview.scenario}
          army={army}
          setArmy={(a) => { setArmy(a); setTarget(null); }}
          target={target}
          setTarget={setTarget}
          busy={busy}
          onMarch={(to) => void act("/api/expedition/march", { army, to })}
          onCamp={() => void act("/api/expedition/camp")}
          onScout={() => void act("/api/expedition/scout", { army })}
          onCounter={(a) => void act("/api/expedition/march", { army: a, to: run.armies[a].at })}
          onAbandon={() => void act("/api/expedition/abandon")}
          onResume={() => void act("/api/expedition/march", { army: run.battle?.army ?? 0, to: run.battle?.node ?? "" })}
        />
        </PlayCard>
      ) : run?.result && !setup ? (
        <ResultView run={run} map={mapOf(run.map)} result={run.result} onNew={() => setSetup(true)} />
      ) : (
        <SetupView
          maps={overview.maps}
          mapId={mapId}
          setMapId={(id) => { setMapId(id); setTier(1); }}
          tier={tier}
          setTier={setTier}
          owned={owned}
          profile={profile}
          main={main}
          second={second}
          setMain={setMain}
          setSecond={setSecond}
          busy={busy}
          runsLeft={overview.runsLeft}
          runsPerDay={overview.runsPerDay}
          onStart={async () => {
            const r = await act("/api/expedition/run", { map: mapId, tier, main, second });
            if (r) { setSetup(false); setArmy(0); }
          }}
        />
      )}
      </ModeGuideTabs>
    </ModeScreen>
  );
}

// ——— Chuẩn bị ———

type ArmyFilter = "all" | "free" | "main" | "second";
const ARMY_FILTERS: readonly { readonly value: ArmyFilter; readonly label: string }[] = [
  { value: "all", label: "Mọi tướng" },
  { value: "free", label: "Chưa chia" },
  { value: "main", label: "Đạo Chính" },
  { value: "second", label: "Biệt Đạo" },
];

function SetupView(props: {
  maps: readonly MapView[];
  mapId: string;
  setMapId: (id: string) => void;
  tier: ExpeditionTier;
  setTier: (t: ExpeditionTier) => void;
  owned: readonly string[];
  profile: Profile;
  main: readonly string[];
  second: readonly string[];
  setMain: (ids: readonly string[]) => void;
  setSecond: (ids: readonly string[]) => void;
  busy: boolean;
  runsLeft: number;
  runsPerDay: number;
  onStart: () => void;
}) {
  const { maps, mapId, tier, owned, profile, main, second, setMain, setSecond } = props;
  const map = maps.find((m) => m.id === mapId) ?? maps[0]!;
  const info = map.tiers.find((t) => t.tier === tier)!;
  const ready = main.length === 2 && second.length === 3 && info.unlocked && props.runsLeft > 0;
  // Điện thoại (Shan 16/12/2026, "nội dung chính + dải đội"): màn đầu là sa bàn và bậc, dưới có dải hai đạo quân; bấm
  // dải mở màn chia quân toàn phần (StepScreen). Nút Xuất quân dính đáy.
  const phone = useMediaQuery(PHONE_QUERY);
  const [teamOpen, setTeamOpen] = useState(false);
  const [phoneFilter, setPhoneFilter] = useHeroFilter();

  const [armyFilter, setArmyFilter] = useState<ArmyFilter>("all");
  // Lưới tướng: cấp cao trước, rồi theo tên.
  const heroes = useMemo(
    () =>
      owned
        .map((id) => {
          const c = companionById(id)!;
          return { id, name: c.name, element: c.element, profession: c.profession, level: profile.companions[id]?.level ?? 1 };
        })
        .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name, "vi")),
    [owned, profile],
  );
  /** Tự chia: năm tướng cấp cao nhất, hai người đầu đi Đạo Chính, ba người sau đi Biệt Đạo. */
  const autoSplit = () => {
    const top = heroes.slice(0, 5).map((h) => h.id);
    setMain(top.slice(0, 2));
    setSecond(top.slice(2, 5));
  };

  // Bấm một tướng: chưa đi → Đạo Chính (nếu còn chỗ) → Biệt Đạo (nếu còn chỗ) → bỏ.
  const cycle = (id: string) => {
    if (main.includes(id)) {
      setMain(main.filter((x) => x !== id));
      if (second.length < 3) setSecond([...second, id]);
    } else if (second.includes(id)) setSecond(second.filter((x) => x !== id));
    else if (main.length < 2) setMain([...main, id]);
    else if (second.length < 3) setSecond([...second, id]);
  };

  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const runsNote = props.runsLeft > 0
    ? `Hôm nay còn ${props.runsLeft}/${props.runsPerDay} lượt xuất quân.`
    : "Hôm nay đã hết lượt xuất quân, mở lại lúc 0 giờ.";
  const whereOf = (id: string): ArmyIndex | null => (main.includes(id) ? 0 : second.includes(id) ? 1 : null);
  const heroGrid = (
    <HeroGrid
      fit={fit}
      label="Tướng đi viễn chinh"
      remember="expedition"
      items={heroes}
      selected={null}
      isSelected={(id) => main.includes(id) || second.includes(id)}
      onSelect={cycle}
      cardStyle={(id) => {
        const where = whereOf(id);
        return where === null ? undefined : { borderColor: ARMY_COLOR[where] };
      }}
      badge={(id) => {
        const where = whereOf(id);
        return where === null ? null : (
          // Thẻ chữ nhật hẹp: góc phải chỉ ghi chữ đầu của đạo quân (Chính, Biệt), tên đủ đọc qua title.
          <span title={ARMY_NAME[where]} style={{ color: ARMY_COLOR[where] }}>{ARMY_NAME[where].split(" ")[1]}</span>
        );
      }}
      extraFilter={{
        node: (
          <IconDropdown showLabel alignEnd className="hero-filter__pick" label="Lọc theo đạo quân" value={armyFilter} onChange={setArmyFilter}
            options={ARMY_FILTERS.map((f) => ({ ...f, icon: <FlagIcon style={{ color: f.value === "main" ? ARMY_COLOR[0] : f.value === "second" ? ARMY_COLOR[1] : undefined }} /> }))} />
        ),
        matches: (id) =>
          armyFilter === "all" ? true
          : armyFilter === "free" ? !main.includes(id) && !second.includes(id)
          : armyFilter === "main" ? main.includes(id)
          : second.includes(id),
      }}
    />
  );

  // Ba cột vừa một màn từ 1280px (Shan chọn 13/12/2026): sa bàn và bậc | hai đạo quân thẻ tranh, Xuất quân | chọn tướng.
  if (fit) {
    const slot = (a: ArmyIndex, id: string | undefined, key: string) => {
      if (!id) {
        return (
          <li key={key}>
            <div className="ui-lineup__slot" data-state="empty">
              <span aria-hidden className="ui-lineup__plus">+</span>
              <span className="ui-lineup__meta">Ô trống</span>
            </div>
          </li>
        );
      }
      if (id === MAIN_ID) {
        return (
          <li key={key}>
            <div className="ui-lineup__slot" data-state="leader" data-art="">
              <span className="ui-lineup__art"><HeroArt id={MAIN_ID} element={profile.element} profession={profile.profession} /></span>
              <HeroBuildBadges element={profile.element} profession={profile.profession} />
              <span className="ui-lineup__caption">
                <strong className="ui-lineup__name">Đinh Bộ Lĩnh</strong>
                <span className="ui-lineup__meta text-frame-gold">Thủ lĩnh</span>
              </span>
            </div>
          </li>
        );
      }
      const c = companionById(id)!;
      return (
        <li key={key}>
          <button type="button" onClick={() => (a === 0 ? setMain(main.filter((x) => x !== id)) : setSecond(second.filter((x) => x !== id)))}
            aria-label={`Bỏ ${c.name} khỏi ${ARMY_NAME[a]}`} title={`Bỏ ${c.name} khỏi ${ARMY_NAME[a]}`}
            className="ui-lineup__slot" data-state="filled" data-art="">
            <span className="ui-lineup__art"><HeroArt id={id} element={c.element} profession={c.profession} /></span>
            <HeroBuildBadges element={c.element} profession={c.profession} />
            <XIcon aria-hidden className="ui-lineup__remove" />
            <span className="ui-lineup__caption">
              <strong className="ui-lineup__name">{c.name}</strong>
              <span className="ui-lineup__meta">Cấp {profile.companions[id]?.level ?? 1}</span>
            </span>
          </button>
        </li>
      );
    };
    return (
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)] gap-4 landscape-short:gap-2">
        <section className="ui-frame flex min-h-0 flex-col gap-3 p-4 landscape-short:gap-2 landscape-short:p-2.5" aria-labelledby="exp-maps-title">
          <h2 id="exp-maps-title" className="font-serif text-xl font-bold landscape-short:sr-only">Sa bàn</h2>
          <ul className="ui-scroll-fade ui-scroll-col flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
            {maps.map((m) => {
              const best = Math.max(0, ...m.tiers.filter((t) => t.stars > 0).map((t) => t.tier));
              return (
                <li key={m.id}>
                  <button type="button" aria-pressed={m.id === map.id} onClick={() => props.setMapId(m.id)} title={m.blurb}
                    className={choiceVariants({ className: "w-full items-stretch justify-start gap-3 overflow-hidden p-0 text-left font-normal" })}>
                    <span aria-hidden className="block w-24 shrink-0 bg-no-repeat opacity-90" style={mapArtStyle(m)} />
                    <span className="flex min-w-0 flex-col justify-center py-2 pr-2">
                      <strong className="truncate font-serif text-base">{m.name}</strong>
                      <span className="flex items-center gap-1 text-caption opacity-80">
                        <ElementIcon element={m.element} className="size-3.5" />
                        <span className="sr-only">Chiến địa hệ {ELEMENT_NAME[m.element]},</span>
                        {m.days} ngày{best > 0 ? `, thắng bậc ${best}` : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <h3 className="font-semibold text-frame-gold">Bậc</h3>
          <div className="flex flex-wrap gap-2">
            {map.tiers.map((t) => (
              <button key={t.tier} type="button" disabled={!t.unlocked} aria-pressed={t.tier === tier} onClick={() => props.setTier(t.tier)}
                title={t.unlocked ? `Cấp gợi ý ${t.level}, lần đầu ${t.firstGold} vàng + món ${TIER_COLOR_NAME[(t.tier + 2) as 3 | 4 | 5]}${t.bestDays !== null ? `, nhanh nhất ${t.bestDays} ngày` : ""}` : "Thắng bậc trước để mở"}
                className={choiceVariants({ className: "gap-1 text-sm" })}>
                <strong>{t.name}</strong>
                {t.stars > 0 && <Stars n={t.stars} />}
                {!t.unlocked && <LockIcon className="size-3.5" />}
              </button>
            ))}
          </div>
          <p className="text-caption text-on-wood-soft">
            {info.unlocked ? `Cấp gợi ý ${info.level}, lần đầu ${info.firstGold} vàng + món ${TIER_COLOR_NAME[(info.tier + 2) as 3 | 4 | 5]}.` : "Thắng bậc trước để mở."}
          </p>
        </section>

        <section className="ui-frame flex min-h-0 flex-col gap-3 p-4 landscape-short:gap-2 landscape-short:p-2.5" aria-labelledby="exp-armies-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="exp-armies-title" className="font-serif text-xl font-bold landscape-short:sr-only">Hai đạo quân</h2>
            <div className="flex gap-2 landscape-short:w-full landscape-short:[&>*]:flex-1 landscape-short:[&>*]:whitespace-nowrap landscape-short:[&>*]:px-1">
              <Button variant="secondary" size="sm" disabled={heroes.length < 5} onClick={autoSplit}>Tự chia theo cấp</Button>
              <Button variant="secondary" size="sm" disabled={main.length + second.length === 0} onClick={() => { setMain([]); setSecond([]); }}>Bỏ chia hết</Button>
            </div>
          </div>
          {([0, 1] as const).map((a) => {
            const ids = a === 0 ? [MAIN_ID, ...main] : [...second];
            return (
              <div key={a} className="flex min-h-0 flex-1 flex-col gap-1.5">
                <h3 className="text-sm font-semibold" style={{ color: ARMY_COLOR[a] }}>{ARMY_NAME[a]}, {ids.length}/3</h3>
                <ul aria-label={ARMY_NAME[a]} className="ui-lineup grid min-h-0 flex-1 grid-cols-3 gap-2 landscape-short:auto-rows-[minmax(0,1fr)]">
                  {[0, 1, 2].map((i) => slot(a, ids[i], `${a}-${ids[i] ?? `empty-${i}`}`))}
                </ul>
              </div>
            );
          })}
          {owned.length < 5 && <p className="text-sm text-danger">Cần ít nhất 5 tướng ngoài Đinh Bộ Lĩnh.</p>}
          <Button variant="primary" size="lg" className="shrink-0 landscape-short:min-h-11 landscape-short:py-1" disabled={props.busy || !ready} onClick={props.onStart}>
            {props.busy ? "Đang xuất quân…" : <>Xuất quân<span className="landscape-short:sr-only">: {map.name}, {info.name}</span></>}
          </Button>
          <p className={`text-center text-sm ${props.runsLeft > 0 ? "text-on-wood-soft" : "text-danger"}`}>{runsNote}</p>
        </section>

        <section className="ui-frame flex min-h-0 flex-col gap-3 p-4 landscape-short:gap-2 landscape-short:p-2.5" aria-labelledby="exp-heroes-title">
          <h2 id="exp-heroes-title" className="font-serif text-xl font-bold landscape-short:sr-only">Chọn tướng</h2>
          <p className="text-caption text-on-wood-soft landscape-short:sr-only">Bấm tướng: vào Đạo Chính, bấm lần nữa sang Biệt Đạo, lần ba bỏ ra.</p>
          {heroGrid}
        </section>
      </div>
    );
  }

  return (
    <>
      <section data-phone-fit={phone || undefined} className="ui-frame p-4 sm:p-5">
        <h2 className="font-serif text-xl font-bold">{phone ? "Chọn sa bàn" : "1. Chọn sa bàn"}</h2>
        {/* Điện thoại: sa bàn là một dải vuốt ngang, mỗi thẻ gần hết bề ngang, để phần chia đạo quân lên gần (21/11/2026). */}
        <div className="relative mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:thin] md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {maps.map((m) => {
            const best = Math.max(0, ...m.tiers.filter((t) => t.stars > 0).map((t) => t.tier));
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === map.id}
                onClick={() => props.setMapId(m.id)}
                className={choiceVariants({ className: "w-[78%] shrink-0 snap-start flex-col items-stretch justify-start overflow-hidden p-0 text-left font-normal md:w-auto" })}
              >
                <span aria-hidden className="block aspect-[5/2] w-full bg-no-repeat opacity-90 max-sm:aspect-[3/1]" style={mapArtStyle(m)} />
                <span className="block p-3">
                <span className="flex items-center gap-2">
                  <MapGlyph className="size-5 shrink-0 text-[var(--frame-gold)]" />
                  <strong className="font-serif text-lg">{m.name}</strong>
                  {best > 0 && <span className="ml-auto text-caption font-semibold">Đã thắng bậc {best}</span>}
                </span>
                <span className="mt-1 block text-sm opacity-80 max-sm:hidden">{m.blurb}</span>
                <span className="mt-2 block text-caption opacity-80 max-sm:mt-1">
                  Chiến địa hệ {ELEMENT_NAME[m.element]}, {m.days} ngày, chuẩn {m.parDays} ngày
                </span>
                </span>
              </button>
            );
          })}
        </div>
        <h3 className="mt-4 font-semibold text-frame-gold">Bậc</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {map.tiers.map((t) => (
            <button
              key={t.tier}
              type="button"
              disabled={!t.unlocked}
              aria-pressed={t.tier === tier}
              onClick={() => props.setTier(t.tier)}
              className={choiceVariants({ className: "flex-col items-start gap-0.5 text-left text-sm" })}
            >
              <span><strong>{t.name}</strong> <Stars n={t.stars} className="ml-1" /></span>
              <span className="block text-caption font-normal opacity-80 max-sm:hidden">
                {t.unlocked ? `Cấp gợi ý ${t.level}, lần đầu ${t.firstGold} vàng + món ${TIER_COLOR_NAME[(t.tier + 2) as 3 | 4 | 5]}` : "Thắng bậc trước để mở"}
              </span>
              {t.bestDays !== null && <span className="block text-caption font-normal max-sm:hidden">Nhanh nhất {t.bestDays} ngày</span>}
            </button>
          ))}
        </div>
        <p className="mt-2 text-caption text-on-wood-soft sm:hidden">
          {info.unlocked ? `Cấp gợi ý ${info.level}, lần đầu ${info.firstGold} vàng + món ${TIER_COLOR_NAME[(info.tier + 2) as 3 | 4 | 5]}${info.bestDays !== null ? `, nhanh nhất ${info.bestDays} ngày` : ""}.` : "Thắng bậc trước để mở."}
        </p>
      </section>
      {(
        <div className="flex flex-col gap-4 sm:hidden">
          <PhoneTeamStrip label="Hai đạo quân" slots={6} action="Chia quân" onOpen={() => setTeamOpen(true)}
            members={[MAIN_ID, ...main, ...second].map((id) => {
              const c = id === MAIN_ID ? null : companionById(id);
              return { id, name: c?.name ?? "Đinh Bộ Lĩnh", element: c?.element ?? profile.element, profession: c?.profession ?? profile.profession };
            })} />
        </div>
      )}
      {(
        <div className="ui-action-bar flex flex-col gap-1 sm:hidden">
            <Button variant="primary" disabled={props.busy || !ready} onClick={props.onStart} className="min-h-11">
              {props.busy ? "Đang xuất quân…" : `Xuất quân: ${map.name}, ${info.name}`}
            </Button>
            <span className={`text-center text-caption ${props.runsLeft > 0 ? "text-on-wood-soft" : "text-danger"}`}>{runsNote}</span>
        </div>
      )}
      {phone && teamOpen && (
        <StepScreen title="Viễn Chinh" subtitle={`${map.name}, ${info.name}, chia hai đạo quân`} onBack={() => setTeamOpen(false)}
          backLabel="Về chọn sa bàn"
          aside={<GuideSheetButton scene="EXPEDITION" className="flex size-11 items-center justify-center rounded-lg text-on-wood hover:text-title-on-wood" />}
          toolbar={
            <>
              {([0, 1] as const).map((a) => {
                const ids = a === 0 ? [MAIN_ID, ...main] : [...second];
                return (
                  <div key={a} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 text-sm font-semibold" style={{ color: ARMY_COLOR[a] }}>{ARMY_NAME[a]}</span>
                    <ul aria-label={ARMY_NAME[a]} className="grid flex-1 grid-cols-3 gap-1.5">
                      {[0, 1, 2].map((i) => {
                        const id = ids[i];
                        const c = id && id !== MAIN_ID ? companionById(id) : null;
                        if (!id) return <li key={`empty-${i}`}><span aria-hidden className="block h-12 rounded-lg border border-dashed border-frame-line" /></li>;
                        const name = c?.name ?? "Đinh Bộ Lĩnh";
                        const body = (
                          <>
                            <Portrait id={id} element={c?.element ?? profile.element} profession={c?.profession ?? profile.profession} className="size-10 shrink-0" />
                            <span className="sr-only">{name}</span>
                          </>
                        );
                        return (
                          <li key={id}>
                            {id === MAIN_ID ? (
                              <span title={name} className="flex h-12 items-center justify-center rounded-lg bg-black/40 outline outline-1 outline-frame-gold">{body}</span>
                            ) : (
                              <button type="button" aria-label={`Bỏ ${name} khỏi ${ARMY_NAME[a]}`}
                                onClick={() => (a === 0 ? setMain(main.filter((x) => x !== id)) : setSecond(second.filter((x) => x !== id)))}
                                title={`Bỏ ${name}`} className="relative flex h-12 w-full items-center justify-center rounded-lg bg-black/40">
                                {body}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              <HeroFilterRow filter={phoneFilter} onChange={setPhoneFilter} />
            </>
          }
          footer={
            <>
              <div aria-live="polite" data-testid="lineup-status" className="flex min-w-0 flex-1 flex-col items-start gap-1 text-sm text-on-wood-soft">
                <span>{owned.length < 5 ? "Cần ít nhất 5 tướng ngoài Đinh Bộ Lĩnh." : "Bấm tướng: Đạo Chính, lần nữa Biệt Đạo, lần ba bỏ ra."}</span>
                <button type="button" disabled={heroes.length < 5} onClick={autoSplit} className="text-caption text-frame-gold underline underline-offset-2">
                  Tự chia theo cấp
                </button>
              </div>
              <Button type="button" disabled={main.length !== 2 || second.length !== 3} onClick={() => setTeamOpen(false)} className="min-h-11 shrink-0 px-5">Xong</Button>
            </>
          }>
          <PhoneHeroGrid label="Tướng đi viễn chinh" empty={heroes.length === 0 && "Chưa có tướng nào."}>
            {filterHeroes(heroes, phoneFilter.query, phoneFilter.element, phoneFilter.profession).map((h) => {
              const where = whereOf(h.id);
              return (
                <PhoneHeroTile key={h.id} id={h.id} name={h.name} element={h.element} profession={h.profession}
                  meta={where === null ? `Cấp ${h.level}` : <span style={{ color: ARMY_COLOR[where] }}>{ARMY_NAME[where]}</span>}
                  selected={where !== null} onClick={() => cycle(h.id)} />
              );
            })}
          </PhoneHeroGrid>
        </StepScreen>
      )}

      {(
      <section className="ui-frame p-4 max-sm:hidden sm:p-5">
        <h2 className="font-serif text-xl font-bold">2. Chia hai đạo quân</h2>
        <p className="mt-1 text-sm text-on-wood-soft">
          Bấm tướng để đưa vào Đạo Chính (đi cùng Đinh Bộ Lĩnh, 2 chỗ), bấm lần nữa để chuyển sang Biệt Đạo (3 chỗ, người
          đầu là thống lĩnh), bấm lần ba để bỏ ra. Tìm theo tên, lọc theo đạo quân, hệ, nghề; tướng xếp theo cấp. Chỉ số và
          trang bị được chụp lúc xuất quân.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" disabled={heroes.length < 5} onClick={autoSplit}>
            Tự chia theo cấp
          </Button>
          <Button variant="secondary" size="sm" disabled={main.length + second.length === 0} onClick={() => { setMain([]); setSecond([]); }}>
            Bỏ chia hết
          </Button>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {([0, 1] as const).map((a) => {
            const ids = a === 0 ? [MAIN_ID, ...main] : second;
            const size = 3;
            return (
              <div key={a} className="ui-frame-inset p-3">
                <h3 className="font-semibold" style={{ color: ARMY_COLOR[a] }}>{ARMY_NAME[a]}, {ids.length}/{size}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ids.map((id) => {
                    const c = id === MAIN_ID ? null : companionById(id);
                    const element = c?.element ?? profile.element;
                    const profession = c?.profession ?? profile.profession;
                    return (
                      <span key={id} className="flex items-center gap-1.5 rounded-lg bg-wood-hi py-1 pl-2 pr-1 text-sm">
                        <Portrait id={id} element={element} profession={profession} className="size-7" />
                        {c?.name ?? "Đinh Bộ Lĩnh"}
                        {id !== MAIN_ID && (
                          <button
                            type="button"
                            aria-label={`Bỏ ${c?.name ?? id} khỏi ${ARMY_NAME[a]}`}
                            onClick={() => (a === 0 ? setMain(main.filter((x) => x !== id)) : setSecond(second.filter((x) => x !== id)))}
                            className="grid size-7 place-items-center rounded-lg text-on-wood-soft hover:bg-black/40 hover:text-on-wood pointer-coarse:size-9"
                          >
                            <XIcon />
                          </button>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3">{heroGrid}</div>
        {owned.length < 5 && <p className="mt-2 text-sm text-danger">Cần ít nhất 5 tướng ngoài Đinh Bộ Lĩnh.</p>}
        <div className="ui-action-bar mt-4 flex flex-wrap items-center gap-3 max-sm:!-mx-4 max-sm:!px-4">
          <Button variant="primary" disabled={props.busy || !ready} onClick={props.onStart}>
            {props.busy ? "Đang xuất quân…" : `Xuất quân: ${map.name}, ${info.name}`}
          </Button>
          <span className={`text-sm ${props.runsLeft > 0 ? "text-on-wood-soft" : "text-danger"}`}>{runsNote}</span>
        </div>
      </section>
      )}
    </>
  );
}

// ——— Sa bàn ———

function NodeGlyph({ kind, x, y }: { kind: ExpeditionNodeKind; x: number; y: number }) {
  const s = 2.1;
  switch (kind) {
    case "camp":
      return <path d={`M${x - s} ${y + s} L${x} ${y - s} L${x + s} ${y + s} Z`} fill="currentColor" />;
    case "village":
      return <path d={`M${x - s} ${y + s * 0.8} V${y - s * 0.1} L${x} ${y - s} L${x + s} ${y - s * 0.1} V${y + s * 0.8} Z`} fill="currentColor" />;
    case "granary":
      return <ellipse cx={x} cy={y} rx={s} ry={s * 0.8} fill="currentColor" />;
    case "outpost":
      return <rect x={x - s * 0.7} y={y - s} width={s * 1.4} height={s * 2} fill="currentColor" />;
    case "watchtower":
      return <path d={`M${x - s * 0.9} ${y + s} L${x - s * 0.45} ${y - s * 0.5} H${x - s * 0.9} L${x} ${y - s * 1.2} L${x + s * 0.9} ${y - s * 0.5} H${x + s * 0.45} L${x + s * 0.9} ${y + s} Z`} fill="currentColor" />;
    case "fort":
      return <path d={`M${x - s} ${y + s} V${y - s} h${s * 0.6} v${s * 0.6} h${s * 0.8} v${-s * 0.6} h${s * 0.6} V${y + s} Z`} fill="currentColor" />;
    case "citadel":
      return <path d={`M${x - s * 1.3} ${y + s} V${y - s * 0.4} L${x} ${y - s * 1.4} L${x + s * 1.3} ${y - s * 0.4} V${y + s} Z`} fill="currentColor" />;
    case "bridge":
      return <path d={`M${x - s * 1.2} ${y + s * 0.6} Q${x} ${y - s * 1.4} ${x + s * 1.2} ${y + s * 0.6} M${x - s * 0.6} ${y - s * 0.1} V${y + s * 0.6} M${x + s * 0.6} ${y - s * 0.1} V${y + s * 0.6}`} fill="none" stroke="currentColor" strokeWidth={0.6} />;
    case "shoal":
      return <path d={`M${x - s * 1.2} ${y + s * 0.2} q${s * 0.6} ${-s * 0.6} ${s * 1.2} 0 t${s * 1.2} 0 M${x - s * 1.2} ${y + s * 0.9} q${s * 0.6} ${-s * 0.6} ${s * 1.2} 0 t${s * 1.2} 0`} fill="none" stroke="currentColor" strokeWidth={0.5} />;
  }
}

/**
 * Tranh riêng của từng sa bàn (5:3, `public/art/expedition/<id>.webp`, vẽ theo docs/06-art/prompts/vien-chinh-sa-ban.md).
 * Sa bàn chưa có tranh thì tạm lấy một vùng của bản đồ tổng Bình Loạn (`ExpeditionMap.art`). Tranh hiện có dựng bằng
 * `scripts/expedition-map-art.ts` từ chính ô và đường của sa bàn nên công trình nằm đúng chỗ ô.
 */
const EXPEDITION_MAP_IMAGES: Partial<Record<ExpeditionMap["id"], string>> = {
  // Cả sáu sa bàn là tranh vẽ tay (18/11/2026), tọa độ ô trong maps.ts đã dời khớp công trình trên tranh.
  aiBac: "/art/expedition/ai-bac.webp",
  thuongDu: "/art/expedition/thuong-du.webp",
  cuaBien: "/art/expedition/cua-bien.webp",
  chauTho: "/art/expedition/nga-ba-song.webp",
  kinhThanh: "/art/expedition/kinh-thanh.webp",
  quanDao: "/art/expedition/quan-dao.webp",
};
const WORLD_ART = "/art/campaign/world-map.webp";
const WORLD_W = 1536;
const WORLD_H = 1024;

/** Ảnh nền của một sa bàn, phủ đúng khung 100 × 60 của SVG. */
function MapArt({ map }: { map: ExpeditionMap }) {
  const own = EXPEDITION_MAP_IMAGES[map.id];
  if (own) return <image href={own} x={0} y={0} width={100} height={60} preserveAspectRatio="xMidYMid slice" />;
  const art = map.art;
  const k = 100 / art.w;
  return (
    <image
      href={WORLD_ART}
      x={-art.x * k}
      y={-art.y * k}
      width={WORLD_W * k}
      height={WORLD_H * k}
      preserveAspectRatio="none"
    />
  );
}

/** Nền CSS cho thẻ chọn sa bàn: cùng tranh với sa bàn. */
export function mapArtStyle(map: ExpeditionMap): React.CSSProperties {
  const own = EXPEDITION_MAP_IMAGES[map.id];
  if (own) return { backgroundImage: `url(${own})`, backgroundSize: "cover", backgroundPosition: "center" };
  const art = map.art;
  const h = art.w * 0.6;
  return {
    backgroundImage: `url(${WORLD_ART})`,
    // Thẻ thấp hơn khung 5:3 nên giữ tỉ lệ tranh và lấy dải giữa vùng tranh theo chiều dọc.
    backgroundSize: `${(WORLD_W / art.w) * 100}% auto`,
    backgroundPosition: `${(art.x / (WORLD_W - art.w)) * 100}% ${((art.y + h / 2) / WORLD_H) * 100}%`,
  };
}

const LABEL_HALO = { paintOrder: "stroke", stroke: "#1b1411", strokeWidth: 0.7, strokeLinejoin: "round" } as const;

/** Tên ô; ô sát mép trái/phải thì canh chữ vào trong để không bị cắt. */
function NodeLabel({ x, y, text }: { x: number; y: number; text: string }) {
  const anchor = x < 12 ? "start" : x > 88 ? "end" : "middle";
  const tx = anchor === "start" ? Math.max(0.6, x - 3) : anchor === "end" ? Math.min(99.4, x + 3) : x;
  return <text x={tx} y={y} textAnchor={anchor} fontSize="2.2" fill="#f3dfae" style={LABEL_HALO}>{text}</text>;
}

/** Sa bàn vẽ theo khung 100 × 60; các ô có toạ độ trong khung đó. */
const SAND_H = 60;
const SAND_H_MIN = 44;
const SAND_H_MAX = 82;

/** Góc sa bàn không có ô nào, để đặt tên ải và ngày mà không che ô, cờ hay chữ. Ưu tiên góc dưới bên phải. */
function tagCorner(map: MapView): "br" | "tr" | "bl" {
  const free = (corner: "br" | "bl") => !map.nodes.some((n) => (corner === "br" ? n.x > 60 : n.x < 40) && n.y > 44);
  return free("br") ? "br" : free("bl") ? "bl" : "tr";
}

function SandTable(props: {
  run: Omit<ExpeditionRun, "seed">;
  map: MapView;
  seen: ReadonlySet<string>;
  army: ArmyIndex;
  target: string | null;
  reachable: readonly string[];
  setArmy: (a: ArmyIndex) => void;
  setTarget: (id: string | null) => void;
}) {
  const { run, seen, army, target, reachable } = props;
  // Sa bàn lấp kín khung chứa (Shan 23/12/2026: phóng to còn nhiều chỗ trống): đo tỉ lệ khung rồi kéo tranh và dời các ô
  // theo chiều dọc cho khớp; chữ, cờ, ký hiệu giữ nguyên hình. Quá lệch thì dừng ở mức còn tự nhiên.
  const [h, setH] = useState(SAND_H);
  // Khung hẹp (điện thoại): phóng ô, cờ và chữ lên quanh tâm ô để đọc và chạm được (Shan 23/12/2026).
  const [zoom, setZoom] = useState(1);
  const fill = useCallback<RefCallback<HTMLDivElement>>((box) => {
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (box.clientWidth > 0 && box.clientHeight > 0) {
        setZoom(Math.round(Math.min(1.35, Math.max(1, 560 / box.clientWidth)) * 100) / 100);
        setH(Math.round(Math.min(SAND_H_MAX, Math.max(SAND_H_MIN, (100 * box.clientHeight) / box.clientWidth)) * 10) / 10);
      }
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const map = useMemo(
    () => ({ ...props.map, nodes: props.map.nodes.map((n) => ({ ...n, y: (n.y * h) / SAND_H })) }),
    [props.map, h],
  );
  const byId = (id: string) => map.nodes.find((n) => n.id === id)!;
  const around = (n: { x: number; y: number }) => (zoom === 1 ? undefined : `translate(${n.x} ${n.y}) scale(${zoom}) translate(${-n.x} ${-n.y})`);
  const selected = run.armies[army];
  const canFight = (a: ArmyIndex) => run.armies[a].ids.some((id) => (run.armies[a].fighters[id]?.hp ?? 0) > 0);
  const citadel = byId(map.citadel);
  const fogId = `exp-fog-${map.id}`;
  return (
    <div ref={fill} className="exp-sand-box">
    <svg viewBox={`0 0 100 ${h}`} className="exp-sand" role="group" aria-label={`Sa bàn ${map.name}`}>
      <defs>
        <radialGradient id={`${fogId}-hole`}>
          <stop offset="45%" stopColor="#000" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <filter id={`${fogId}-cloud`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.86  0 0 0 0 0.79  0 0 0 0 0.66  0 0 0 0.9 0.15" />
        </filter>
        <mask id={`${fogId}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height={h}>
          <rect width="100" height={h} fill="#fff" />
          {map.nodes.filter((n) => seen.has(n.id)).map((n) => (
            <circle key={n.id} cx={n.x} cy={n.y} r={10} fill={`url(#${fogId}-hole)`} />
          ))}
        </mask>
      </defs>
      <g transform={`scale(1 ${h / SAND_H})`}><MapArt map={map} /></g>
      {/* Đường đi: chỉ vẽ đường có ít nhất một đầu đã thấy; phần chạy vào sương bị sương phủ. */}
      {map.edges.map(([a, b, kind]) => {
        if (!seen.has(a) && !seen.has(b)) return null;
        const na = byId(a);
        const nb = byId(b);
        const broken = run.knownBroken?.includes(expeditionEdgeKey(a, b)) ?? false;
        const hot = !broken && ((a === selected.at && reachable.includes(b)) || (b === selected.at && reachable.includes(a)));
        const wet = kind === "water" || kind === "tide";
        const base = broken ? "#e06a4f" : wet ? "#7fd0e6" : kind === "marsh" ? "#9fc47a" : "#f3dfae";
        const mx = (na.x + nb.x) / 2;
        const my = (na.y + nb.y) / 2;
        return (
          <g key={`${a}-${b}`}>
            <line
              x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
              stroke={hot ? ARMY_COLOR[army] : base}
              strokeOpacity={hot ? 1 : 0.85}
              strokeWidth={hot ? 0.75 : 0.5}
              strokeDasharray={kind === "tide" ? "0.4 0.7" : wet || kind === "marsh" || broken ? "1.4 0.9" : hot ? undefined : "0.9 0.6"}
              style={{ filter: "drop-shadow(0 0 0.4px #1b1411)" }}
            />
            {broken && <text x={mx} y={my + 0.9} textAnchor="middle" fontSize="2.6" fontWeight="bold" fill="#e06a4f" style={LABEL_HALO}>✕</text>}
            {kind === "tide" && !broken && <text x={mx} y={my + 0.8} textAnchor="middle" fontSize="2.2" fill="#7fd0e6" style={LABEL_HALO}>≈</text>}
          </g>
        );
      })}
      {/* Sương mù: phủ cả sa bàn, khoét lỗ mờ quanh các ô đang thấy. */}
      <g mask={`url(#${fogId}-mask)`} pointerEvents="none">
        <rect width="100" height={h} fill="#2a2118" fillOpacity="0.72" />
        <rect width="100" height={h} filter={`url(#${fogId}-cloud)`} opacity="0.55" />
      </g>
      {!seen.has(citadel.id) && (
        <g aria-label={`${citadel.name}: thành đích, chưa trinh sát`} opacity={0.85} transform={around(citadel)}>
          <circle cx={citadel.x} cy={citadel.y} r={3.6} fill="#1b1411aa" stroke="#e06a4f" strokeWidth={0.4} strokeDasharray="0.8 0.6" />
          <text x={citadel.x} y={citadel.y + 1.1} textAnchor="middle" fontSize="3.2" fontWeight="bold" fill="#e06a4f">?</text>
          <NodeLabel x={citadel.x} y={citadel.y + 6.4} text={citadel.name} />
        </g>
      )}
      {map.nodes.filter((n) => seen.has(n.id)).map((n) => {
        const can = reachable.includes(n.id);
        const done = run.nodes[n.id]?.cleared === true;
        const damaged = !done && (run.nodes[n.id]?.foeHp?.length ?? 0) > 0;
        const color = done ? "#8fd39a" : n.kind === "citadel" ? "#ff8a6a" : n.kind === "village" ? "#f0d77f" : "#f3dfae";
        const r = n.kind === "citadel" ? 3.6 : 2.8;
        return (
          <g
            key={n.id}
            role="button"
            tabIndex={0}
            aria-label={`${n.name} (${KIND_NAME[n.kind]}${done ? ", đã chiếm" : ""})`}
            onClick={() => props.setTarget(n.id)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") props.setTarget(n.id); }}
            className="cursor-pointer focus:outline-none"
            style={{ color }}
            transform={around(n)}
          >
            <circle cx={n.x} cy={n.y} r={4.2} fill="transparent" />
            <circle cx={n.x} cy={n.y} r={r} fill="#1b1411cc" stroke={target === n.id ? "#fff" : can ? ARMY_COLOR[army] : color} strokeWidth={target === n.id || can ? 0.8 : 0.4} />
            <g transform={`translate(${n.x} ${n.y}) scale(0.8) translate(${-n.x} ${-n.y})`}>
              <NodeGlyph kind={n.kind} x={n.x} y={n.y} />
            </g>
            {damaged && <circle cx={n.x + r * 0.8} cy={n.y - r * 0.8} r={0.8} fill="#e06a4f" />}
            <NodeLabel x={n.x} y={n.y + r + 2.6} text={n.name} />
          </g>
        );
      })}
      {run.armies.map((a, i) => {
        const n = byId(a.at);
        // Hai cờ cùng hướng phải, cờ Chính cao hơn cờ Biệt để đứng chung một ô vẫn đọc được.
        const px = n.x + (i === 0 ? -1.4 : 1.4);
        const top = Math.max(0.4, n.y - (i === 0 ? 10 : 6.8));
        return (
          <g key={i} onClick={() => props.setArmy(i as ArmyIndex)} className="cursor-pointer" opacity={canFight(i as ArmyIndex) ? 1 : 0.45} transform={around(n)}>
            <line x1={px} y1={n.y - 2.2} x2={px} y2={top} stroke="#1b1411" strokeWidth={0.5} />
            <path d={`M${px} ${top} h7 l-1.2 1.5 l1.2 1.5 h-7 Z`} fill={ARMY_COLOR[i]} stroke={army === i ? "#fff" : "#1b1411"} strokeWidth={0.3} />
            <text x={px + 3.2} y={top + 2.15} textAnchor="middle" fontSize="1.9" fill="#1b1411" fontWeight="bold">{i === 0 ? "Chính" : "Biệt"}</text>
            {run.refugees === i && (
              <text x={px + 8} y={top + 2.15} fontSize="1.9" fill="#f0d77f" style={LABEL_HALO} aria-label="đang hộ tống">⚑ hộ tống</text>
            )}
          </g>
        );
      })}
    </svg>
    </div>
  );
}

function RunView(props: {
  run: Omit<ExpeditionRun, "seed">;
  map: MapView;
  encounters: Overview["encounters"];
  visible: readonly string[];
  scenario: ScenarioView | null;
  army: ArmyIndex;
  setArmy: (a: ArmyIndex) => void;
  target: string | null;
  setTarget: (id: string | null) => void;
  busy: boolean;
  onMarch: (to: string) => void;
  onCamp: () => void;
  onScout: () => void;
  onCounter: (army: ArmyIndex) => void;
  onAbandon: () => void;
  onResume: () => void;
}) {
  const { run, map, encounters, army, target, scenario } = props;
  const seen = new Set(props.visible);
  const selected = run.armies[army];
  const reachable = run.phase === "march" ? expeditionNeighbors(map, selected.at) : [];
  const node = target && seen.has(target) ? map.nodes.find((n) => n.id === target) : undefined;
  const nameOf = (id: string) => map.nodes.find((n) => n.id === id)?.name ?? id;
  // Đạo mang dân rời làng tới ô không có trận khi đồn chặn chưa chiếm: gặp truy binh (server đã tính sẵn).
  const hasFight = (id: string) => !!encounters[id];
  const chase = node && scenario?.chase && run.refugees === army && !hasFight(node.id) ? scenario.chase : undefined;
  const noun = scenario?.refugeeNoun ?? "đoàn dân";
  const preview = chase ?? (target ? encounters[target]?.[army] : undefined);
  const roadKind = node && reachable.includes(node.id) ? expeditionEdgeKind(map, selected.at, node.id) : undefined;
  const roadBroken = !!node && !!run.knownBroken?.includes(expeditionEdgeKey(selected.at, node.id));
  const tideClosed = roadKind === "tide" && !!scenario?.tideDays && !scenario.tideDays.includes(run.day);
  const counter = scenario?.counter;
  const cleared = (id: string) => run.nodes[id]?.cleared === true;
  const canFight = (a: ArmyIndex) => run.armies[a].ids.some((id) => (run.armies[a].fighters[id]?.hp ?? 0) > 0);
  const reinforce = Math.round(EXPEDITION_REINFORCE_PER_DAY * (run.day - 1) * 100);
  const tierInfo = map.tiers.find((t) => t.tier === run.tier)!;
  // Vừa một màn từ 1280px (Shan 13/12/2026): sa bàn chiếm cả cột trái theo chiều cao, hai đạo quân gọn lên đầu cột phải.
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const compact = useMediaQuery(PHONE_QUERY) || fit;
  // Hai đạo quân: dưới sa bàn ở màn hẹp (Shan 21/11/2026), đầu cột phải khi vừa khung; máu đọc ở title.
  const armies = (
        <div className={fit ? "grid grid-cols-2 gap-2" : "grid gap-4 max-sm:order-4 max-sm:grid-cols-2 max-sm:gap-2 sm:grid-cols-2"}>
          {run.armies.map((a, i) => {
            const at = map.nodes.find((n) => n.id === a.at);
            // Đối thủ đạo này sẽ gặp ở ô đang chọn (đạo đang chọn có thể gặp truy binh), để gắn ★ khắc hệ.
            const armyFoes = (i === army ? preview : target ? encounters[target]?.[i as ArmyIndex] : undefined)?.foes ?? [];
            return (
              <button
                key={i}
                type="button"
                aria-pressed={army === i}
                onClick={() => props.setArmy(i as ArmyIndex)}
                className={fit ? "ui-frame block w-full p-3 text-left" : "ui-frame p-4 sm:p-5 block w-full text-left"}
                style={{ borderColor: army === i ? ARMY_COLOR[i] : undefined }}
              >
                <div className="flex items-baseline justify-between">
                  <strong style={{ color: ARMY_COLOR[i] }}>{ARMY_NAME[i]}</strong>
                  <span className="flex items-center gap-1 text-caption text-on-wood-soft" title={`${a.food} lương, tại ${at?.name}`}><FoodIcon className="size-3.5" />{a.food}{!compact && `, tại ${at?.name}`}</span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {a.ids.map((id) => {
                    const f = a.fighters[id]!;
                    return (
                      <div key={id} className="flex items-center gap-2" title={`${f.config.name}: ${f.hp <= 0 ? "gục" : `${f.hp}/${f.config.maxHp} máu`}`}>
                        <Portrait id={id} element={f.config.element} profession={f.config.profession} className="size-7" />
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-1 text-caption"><span className="flex min-w-0 items-center gap-1"><span className="truncate">{f.config.name}</span><CounterStar element={f.config.element} foes={armyFoes} /></span>{(!fit || f.hp <= 0) && <span className={f.hp <= 0 ? "text-danger" : "text-on-wood-soft"}>{f.hp <= 0 ? "Gục" : `${f.hp}/${f.config.maxHp}`}</span>}</div>
                          <HpBar ratio={f.hp / f.config.maxHp} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {!canFight(i as ArmyIndex) && <p className="mt-2 text-caption text-danger">{fit ? "Cả đạo đang gục." : "Cả đạo đang gục, cần nghỉ để hồi sức."}</p>}
              </button>
            );
          })}
        </div>
  );

  return (
    <section className="exp-run grid gap-5 max-sm:gap-3 lg:grid-cols-[1.6fr_1fr] xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)] xl:grid-rows-[minmax(0,1fr)]">
      <div className="exp-main space-y-4 max-sm:contents xl:flex xl:min-h-0 xl:flex-col xl:space-y-0">
        {/* Sa bàn ôm sát khung; tên ải và ngày nằm ở góc trống của tranh (Shan 23/12/2026). */}
        <div className="exp-map relative overflow-hidden rounded-xl border-[1.5px] border-frame-line bg-wood-lo max-sm:order-1">
          <div className="exp-map-tag" data-corner={tagCorner(map)}>
          <h2 className="font-serif text-base font-bold sm:text-lg">{map.name}, {tierInfo.name}</h2>
          <p className="text-caption sm:text-sm">
            Ngày <strong className="text-frame-gold">{run.day}</strong>/{map.days}<span className="max-sm:hidden">, chuẩn {map.parDays} ngày</span>
            {reinforce > 0 && <><span className="max-sm:hidden">, giặc tăng viện</span> <strong className="text-danger">+{reinforce}%</strong></>}
          </p>
          </div>
          <SandTable
            run={run}
            map={map}
            seen={seen}
            army={army}
            target={target}
            reachable={reachable}
            setArmy={props.setArmy}
            setTarget={props.setTarget}
          />
          {/* Cách chọn đạo, ký hiệu đường và trinh sát nằm ở thẻ Hướng dẫn (Shan 20/11/2026: gợi ý đưa vào Hướng dẫn). */}
        </div>
        {!fit && armies}
      </div>

      {/* Cột phải: thông tin ô đang chọn và lệnh; toàn màn hình mà quá dài thì chỉ cột này cuộn (Shan 21/11/2026).
          Thanh cuộn nằm trong khe chừa sẵn ngoài mép phải nên hiện ra không bóp hẹp các thẻ (Shan 23/12/2026). */}
      <div className="exp-side space-y-4 max-sm:contents xl:flex xl:min-h-0 xl:flex-col xl:gap-3 xl:space-y-0 xl:overflow-y-auto xl:[scrollbar-gutter:stable] xl:-mr-[10px]">
        {fit && armies}
        {counter && run.phase === "march" && (
          <div className="ui-frame p-4 max-sm:order-2 sm:p-5 border-danger/60">
            <h3 className="font-serif text-lg font-bold text-danger">Giặc phản công {nameOf(scenario?.market ?? "")}</h3>
            <p className="mt-1 text-sm text-on-wood-soft">
              {ARMY_NAME[counter.army]} đang giữ {nameOf(scenario?.market ?? "")} phải đánh trước: cầm cự{" "}
              {counter.objective && "turns" in counter.objective ? counter.objective.turns : 6} lượt (hoặc hạ hết) là giữ được,
              thêm lương{scenario?.village ? " và đưa dân về đây được" : ""}. Thua thì rút khỏi kho.
            </p>
            <Button variant="primary" className="mt-3" disabled={props.busy || !canFight(counter.army)} onClick={() => props.onCounter(counter.army)}>
              {ARMY_NAME[counter.army]} giữ {nameOf(scenario?.market ?? "")}
            </Button>
          </div>
        )}
        {scenario && <div className="max-sm:order-5 xl:order-1"><MissionPanel run={run} scenario={scenario} nameOf={nameOf} /></div>}
        {/* Điện thoại: ô đang chọn và nút tiến quân ngay dưới sa bàn, chạm ô là thấy ngay (Shan 17/12/2026: "không hành
            động được" vì thẻ ô nằm tận cuối trang); lệnh chung dính đáy. */}
        {run.phase === "battle" && run.battle ? (
          <div className="ui-frame p-4 max-sm:order-2 sm:p-5">
            <h3 className="font-serif text-lg font-bold">Trận đang đánh</h3>
            <p className="mt-1 text-sm text-on-wood-soft">
              {ARMY_NAME[run.battle.army]} đánh {map.nodes.find((n) => n.id === run.battle!.node)?.name}.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="primary" disabled={props.busy} onClick={props.onResume}>Vào trận</Button>
              <SurrenderButton size="md" label="Rút khỏi viễn chinh" disabled={props.busy} consequence={ABANDON_TEXT} onConfirm={props.onAbandon} />
            </div>
          </div>
        ) : (
          <div className="ui-frame p-4 max-sm:order-2 max-sm:p-3 sm:p-5">
            {node ? (
              <>
                <h3 className="flex items-center gap-2 font-serif text-lg font-bold">
                  {node.name} <span className="text-caption font-normal text-on-wood-soft">{KIND_NAME[node.kind]}{cleared(node.id) ? ", đã chiếm" : ""}</span>
                </h3>
                <p className="mt-1 text-sm text-on-wood-soft">{KIND_TEXT[node.kind]}</p>
                {chase && (
                  <p className="mt-2 rounded-lg bg-danger-surface p-2 text-caption text-on-wood">
                    Truy binh đuổi {noun} vì {nameOf(scenario?.chaseUnless ?? "")} chưa chiếm: rời {nameOf(scenario?.village ?? "")} là vào
                    trận hộ tống (giữ {chase.objective && "turns" in chase.objective ? chase.objective.turns : 6} lượt hoặc hạ hết). Thua thì {noun} bị bắt lại.
                  </p>
                )}
                {!chase && preview && run.refugees === army && (
                  <p className="mt-2 rounded-lg bg-danger-surface p-2 text-caption text-on-wood">Đạo này đang hộ tống {noun}: thua trận này thì {noun} bị bắt lại.</p>
                )}
                {preview?.objective?.type === "hold" && (
                  <p className="mt-2 text-caption text-frame-gold">
                    Trận giữ: cầm cự {preview.objective.turns} lượt của bạn (hoặc hạ hết) là thắng
                    {scenario?.reinforcementLabel && !run.reinforcementsCut ? `, chặn được ${scenario.reinforcementLabel}` : ""}.
                  </p>
                )}
                {preview?.mode === "gate" && (
                  <p className="mt-2 text-caption text-frame-gold">
                    Phase 1 phá cổng: hạ Cổng thành là qua (lính giữ còn lại theo sang trận sau).
                    {scenario?.gateSkipFrom ? ` Đánh vào từ ${nameOf(scenario.gateSkipFrom)} thì bỏ qua cổng.` : ""}
                  </p>
                )}
                {preview && (
                  <div className="mt-2 space-y-1.5">
                    <p className="text-caption text-on-wood-soft">
                      AI {DIFFICULTY_NAME[preview.difficulty]}, cấp {preview.foes[0]?.level}
                      {preview.pincer && <span className="ml-2 rounded-lg bg-jade/15 px-1.5 py-0.5 text-jade">Giáp công: máu địch −{Math.round((1 - EXPEDITION_PINCER_HP) * 100)}%</span>}
                    </p>
                    {preview.foes.map((f, i) => (
                      <div key={`${f.id}-${i}`} className="flex items-center gap-2 rounded-lg bg-wood-inset p-1.5">
                        <Portrait id={f.id} element={f.element} profession={f.profession} className="size-8" level={f.level} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 text-sm">
                            <strong className="truncate">{f.name}</strong>
                            <ElementIcon element={f.element} className="size-3.5" />
                            <ProfessionIcon profession={f.profession} className="size-3.5" />
                            <span className="ml-auto text-caption text-on-wood-soft">{Math.round(f.maxHp * f.hpRatio)} máu</span>
                          </div>
                          <HpBar ratio={f.hpRatio} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {reachable.includes(node.id) && expeditionEdgeDays(map, selected.at, node.id) > 1 && (
                  <p className="mt-2 text-caption text-info">Vượt nước: đi mất {expeditionEdgeDays(map, selected.at, node.id)} ngày, đạo kia nghỉ cả {expeditionEdgeDays(map, selected.at, node.id)} ngày.</p>
                )}
                {roadKind === "tide" && (
                  <p className="mt-2 text-caption text-info">
                    Cửa nước: {scenario?.tideDays ? `nước rút các ngày ${scenario.tideDays.join(", ")}${tideClosed ? "; hôm nay nước đang lên" : "; hôm nay đi được"}.` : `chưa rõ con nước (chiếm ${nameOf(scenario?.tideRevealedBy ?? "")} hoặc đưa dân về để biết). Đi trúng ngày nước lên thì mất ngày.`}
                  </p>
                )}
                {roadBroken ? (
                  <p className="mt-3 text-caption text-danger">Đường từ {nameOf(selected.at)} tới đây đã bị phá.</p>
                ) : reachable.includes(node.id) ? (
                  <Button variant="primary" className="mt-3" disabled={props.busy || !canFight(army) || tideClosed || !!counter} onClick={() => props.onMarch(node.id)}>
                    {chase ? `${ARMY_NAME[army]} đưa dân đi, đánh truy binh` : preview ? `${ARMY_NAME[army]} tấn công` : `${ARMY_NAME[army]} tiến quân`}
                  </Button>
                ) : (
                  <p className="mt-3 text-caption text-on-wood-soft">{ARMY_NAME[army]} chưa tới được ô này (chỉ đi sang ô kề).</p>
                )}
              </>
            ) : (
              <p className="text-sm text-on-wood-soft">Chọn một ô trên sa bàn để xem địch và tiến quân.</p>
            )}
          </div>
        )}

        {run.phase === "march" && (
          <div className={fit ? "ui-frame sticky bottom-0 z-10 order-2 mt-auto flex shrink-0 flex-wrap gap-2 p-3" : "ui-frame p-4 sm:p-5 flex flex-wrap gap-2 max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:order-6 max-sm:justify-center max-sm:p-2"}>
            {/* Vừa khung: lệnh gọn một hàng, tên đủ đọc ở title (Shan 13/12/2026). */}
            <Button variant="secondary" size={compact ? "sm" : undefined} title={`${ARMY_NAME[army]} trinh sát`} disabled={props.busy || !!counter} onClick={props.onScout}>
              {compact ? "Trinh sát" : `${ARMY_NAME[army]} trinh sát`}
            </Button>
            <Button variant="secondary" size={compact ? "sm" : undefined} title="Đóng quân: cả hai đạo nghỉ 1 ngày" disabled={props.busy || !!counter} onClick={props.onCamp}>
              {compact ? "Đóng quân" : "Đóng quân (cả hai đạo nghỉ 1 ngày)"}
            </Button>
            <SurrenderButton size={compact ? "sm" : "md"} label={compact ? "Rút quân" : "Rút khỏi viễn chinh"} disabled={props.busy} consequence={ABANDON_TEXT} onConfirm={props.onAbandon} />
          </div>
        )}
      </div>
    </section>
  );
}

function MissionPanel({ run, scenario, nameOf }: { run: Omit<ExpeditionRun, "seed">; scenario: ScenarioView; nameOf: (id: string) => string }) {
  const rows: { done: boolean; text: string; label: string }[] = [];
  if (scenario.village && scenario.home) {
    const home = nameOf(scenario.home);
    const market = scenario.market && run.market?.status === "held" ? ` hoặc ${nameOf(scenario.market)}` : "";
    const noun = scenario.refugeeNoun ?? "đoàn dân";
    const Noun = `${noun[0]!.toUpperCase()}${noun.slice(1)}`;
    rows.push({
      label: scenario.refugeeTitle ?? "Rút dân",
      ...(run.refugees === "saved"
        ? { done: true, text: `Đã đưa ${noun} về.` }
        : run.refugees === "lost"
          ? { done: false, text: `${Noun} đã bị bắt lại.` }
          : run.refugees === 0 || run.refugees === 1
            ? { done: false, text: `${ARMY_NAME[run.refugees]} đang hộ tống ${noun}, đưa về ${home}${market}.` }
            : { done: false, text: `Tới ${nameOf(scenario.village)} nhận ${noun}, đưa về ${home}${market}.` }),
    });
  }
  if (scenario.reinforcementDays) {
    const label = scenario.reinforcementLabel ?? "viện binh";
    const holdAt = (scenario.holdNodes ?? []).map(nameOf).join(", ");
    const next = scenario.reinforcementDays.find((d) => d >= run.day);
    rows.push({
      label: `Chặn ${label}`,
      ...(run.reinforcementsCut
        ? { done: true, text: `Đã giữ ${holdAt}, ${label} bị chặn.` }
        : {
            done: false,
            text: next
              ? `${label[0]!.toUpperCase()}${label.slice(1)} tới cuối ngày ${next}${run.arrivals ? ` (đã tới ${run.arrivals} lần)` : ""}.${holdAt ? ` Giữ ${holdAt} để chặn.` : ""}`
              : `${label[0]!.toUpperCase()}${label.slice(1)} đã tới ${run.arrivals ?? 0} lần.`,
          }),
    });
  }
  if (scenario.tideRevealedBy)
    rows.push({
      label: "Cửa nước",
      ...(scenario.tideDays
        ? { done: true, text: `Nước rút các ngày ${scenario.tideDays.join(", ")}.` }
        : { done: false, text: `Chưa rõ con nước: chiếm ${nameOf(scenario.tideRevealedBy)}${scenario.village ? " hoặc đưa dân về" : ""}.` }),
    });
  if (scenario.market)
    rows.push({
      label: nameOf(scenario.market),
      ...(run.market?.status === "held"
        ? { done: true, text: "Đã giữ được trước đợt phản công." }
        : run.market?.status === "lost"
          ? { done: false, text: "Giặc đã chiếm lại." }
          : run.market?.status === "due"
            ? { done: false, text: "Giặc đang phản công." }
            : run.market
              ? { done: false, text: `Giặc sẽ phản công cuối ngày ${run.market.taken + (scenario.counterAfterDays ?? 0)}; cần một đạo đứng giữ.` }
              : { done: false, text: `Chiếm được thì ${scenario.counterAfterDays ?? 0} ngày sau giặc phản công.` }),
    });
  if (scenario.gate)
    rows.push({
      label: "Cổng thành",
      ...(Object.values(run.nodes).some((n) => n?.gateDown)
        ? { done: true, text: "Cổng đã sụp." }
        : { done: false, text: `Phải phá cổng trước khi đánh tướng giữ thành${scenario.gateSkipFrom ? `, trừ khi đánh vào từ ${nameOf(scenario.gateSkipFrom)}` : ""}.` }),
    });
  if (scenario.brokenRoads)
    rows.push({ label: "Đường bị phá", done: false, text: `Đã biết ${run.knownBroken?.length ?? 0} đường. Trinh sát để phát hiện trước.` });
  return (
    <div className="ui-frame p-4 sm:p-5">
      <h3 className="font-serif text-lg font-bold">{scenario.endings || scenario.missionGold ? "Nhiệm vụ" : "Luật sa bàn"}</h3>
      <ul className="mt-2 space-y-1 text-sm">
        {rows.map((r) => (
          <li key={r.label} className="flex gap-2">
            <span className={r.done ? "text-jade" : "text-on-wood-soft/70"} aria-hidden>{r.done ? "✔" : "○"}</span>
            <span><strong>{r.label}:</strong> {r.text}</span>
          </li>
        ))}
      </ul>
      {scenario.endings && (
        <p className="mt-2 text-caption text-on-wood-soft">Chiếm thành sau khi rút dân và cắt viện là Toàn thắng. Chưa chiếm được thành mà đã làm đủ hai việc đó là Giữ dân: có ít vàng nhưng chưa tính qua bậc.</p>
      )}
      {!scenario.endings && scenario.missionGold && (
        <p className="mt-2 text-caption text-on-wood-soft">
          Nhiệm vụ không bắt buộc: chiếm thành sau khi xong {scenario.village && scenario.reinforcementDays ? "cả hai việc hộ tống và chặn viện" : "nhiệm vụ"} thì
          vàng thưởng ×{String(scenario.missionGold).replace(".", ",")}.
        </p>
      )}
      {run.log && run.log.length > 0 && (
        <ol className="mt-3 space-y-0.5 border-t border-frame-line-soft pt-2 text-caption text-on-wood-soft">
          {run.log.map((line, i) => <li key={i}>{line}</li>)}
        </ol>
      )}
    </div>
  );
}

// ——— Kết thúc ———

function ResultView({ run, map, result, onNew }: { run: Omit<ExpeditionRun, "seed">; map: MapView; result: ExpeditionResult; onNew: () => void }) {
  const tierName = map.tiers.find((t) => t.tier === run.tier)?.name;
  const reason = run.endReason === "timeout" ? "Hết ngày hành quân mà chưa chiếm được thành." : run.endReason === "abandoned" ? "Đã rút quân." : "";
  return (
    <section className="ui-frame p-4 sm:p-5 text-center">
      <h2 className={`font-serif text-2xl font-bold ${result.won || result.ending ? "text-frame-gold" : "text-danger"}`}>
        {result.ending
          ? `${expeditionEndingName(result.ending)}${result.won ? `: đã chiếm ${map.nodes.find((n) => n.id === map.citadel)?.name}!` : ": chưa chiếm được thành, nhưng đã cứu dân và chặn viện."}`
          : result.won
            ? `Đã chiếm ${map.nodes.find((n) => n.id === map.citadel)?.name}!`
            : "Viễn chinh thất bại"}
      </h2>
      <p className="mt-1 text-sm text-on-wood-soft">{map.name}, {tierName}, {result.days} ngày</p>
      {result.won || result.ending ? (
        <>
          <Stars n={result.stars} className="mt-2 block text-3xl" />
          <p className="mt-1 text-caption text-on-wood-soft">
            {result.ending
              ? `★★★ toàn thắng, ★★ chiếm trại trong ${map.parDays} ngày, ★ chiếm trại muộn hoặc giữ dân`
              : `★ chiếm thành, ★ xong trong ${map.parDays} ngày, ★ không thua trận nào`}
          </p>
          <p className="mt-3 font-semibold text-frame-gold">
            +{result.gold} vàng{result.firstClear ? " (thắng lần đầu)" : ""}{result.mission ? ", xong nhiệm vụ" : ""}
            {result.item && `, ${SLOT_NAME[result.item.slot]} phẩm ${TIER_COLOR_NAME[result.item.tier]} hệ ${ELEMENT_NAME[result.item.element]}`}
            {result.bonusItem && `, thưởng toàn thắng: ${SLOT_NAME[result.bonusItem.slot]} phẩm ${TIER_COLOR_NAME[result.bonusItem.tier]}`}
            {result.soldFor > 0 && `, túi đầy, món thưởng bán được ${result.soldFor} vàng`}
          </p>
          {!result.won && result.ending && (
            <p className="mt-1 text-caption text-on-wood-soft">Giữ dân chưa tính là qua bậc: phải chiếm thành mới mở bậc sau.</p>
          )}
        </>
      ) : (
        <p className="mt-3 text-sm text-on-wood-soft">{reason} Vàng, kinh nghiệm và đồ rơi của từng trận vẫn được giữ.</p>
      )}
      <Button variant="primary" className="mt-4" onClick={onNew}>Viễn chinh mới</Button>
    </section>
  );
}

/** Icon chung trước tên mọi sa bàn (Shan 19/11/2026): tấm bản đồ gấp ba, thay cho icon hệ của từng chiến địa. */
function MapGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round">
      <path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20z" fill="currentColor" fillOpacity={0.15} />
      <path d="M8.5 4v13.5M15.5 6.5V20" />
      <path d="M11 10.5l1.6 1.6M12.6 10.5 11 12.1" />
    </svg>
  );
}
