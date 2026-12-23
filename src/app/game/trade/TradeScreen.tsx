"use client";

// Hành Thương Ký (docs/02-game-modes/hanh-thuong-ky/gdd.md): buôn hàng giữa 13 điểm trên bản đồ Bình Loạn, mùa một tuần.
// Server giữ mọi số liệu (kim tiền, khoang, kho chung, giá); màn này chỉ hiện và gửi lệnh. Kim tiền của người khác chỉ
// có trên bảng Công trạng (lãi mùa), không hiện ở đây.

import { useCallback, useEffect, useState } from "react";
import {
  TRADE_CATEGORY_NAME,
  TRADE_ITEM_IDS,
  nextUpgrade,
  TRADE_DAILY_MILESTONES,
  TRADE_CAPACITY_LEVELS,
  TRADE_CAPACITY_MAX,
  TRADE_SPEED_LEVELS,
  TRADE_SPEED_MAX,
  type UpgradeTrack,
  TRADE_NODE_KIND_NAME,
  TRADE_TIER_NAME,
  TREASURE_PER_SLOT,
  ENCOUNTER_NAME,
  legMs,
  TRADE_PASS_MAX,
  neighbors,
  tradeEdge,
  tradeItem,
  tradeNode,
  type Cargo,
  type EncounterKind,
  type MarketQuote,
  type TradeItemId,
  type TradeNodeId,
} from "@/core/trade";
import type { SkAction } from "@/core/su-lo";
import type { OtherCaravan, TradeView } from "@/server/trade";
import { Alert, Button, ChoiceChip, ClockIcon, Input, MapIcon, Select, ShipIcon, Tabs, TrophyIcon, XIcon } from "@/components/ui";
import { QuantityField } from "@/components/ui/QuantityField";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { FrameDialog, ModeBanner, ModeScreen, OrnateFrame, SectionTitle, StepScreen, usePhoneFill } from "@/components/game-ui";
import { RANK_REWARD_GOLD, RANK_REWARD_STONES, REWARD_TIERS } from "@/core";
import { ItemIcon } from "../art/items";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { ModeGuideTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import { MODE_TEXT } from "../modeInfo";
import { BoardColumns, SeasonBoardPanel } from "../leaderboard/boards";
import RankRewardsPanel from "../rankRewards/RankRewardsPanel";
import { EncounterPanel } from "./Encounter";
import { TradeMap } from "./TradeMap";
import { fetchTrade, money, postTrade, tradeErrorText, type TradeReply } from "./client";
import { actionCue, encounterCue } from "./sounds";
import { useAudio, useMatchMusic } from "../audio/AudioProvider";

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return h > 0 ? `${h} giờ ${m} phút` : `${m}:${String(ss).padStart(2, "0")}`;
};

/** Thời gian một chặng: chặng 1–4 phút nên ghi cả giây lẻ (cấp cao đi 1 phút 48 giây). */
const legText = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  if (m === 0) return `${s} giây`;
  return s % 60 === 0 ? `${m} phút` : `${m} phút ${s % 60} giây`;
};

const cargoText = (c: Cargo) =>
  Object.entries(c)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([id, n]) => `${tradeItem(id as TradeItemId).name} ×${n}`)
    .join(", ") || "Khoang trống";

const bundleText = (b: { items: Cargo; money: number }) => [Object.keys(b.items).length ? cargoText(b.items) : "", b.money ? `${money(b.money)} kim tiền` : ""].filter(Boolean).join(" và ") || "không gì";

export default function TradeScreen() {
  const [view, setView] = useState<TradeView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<TradeNodeId | null>(null);
  const [side, setSide] = useState<SideTab>("market");
  // Gặp nạn mới thì tự mở hộp (Shan chọn 14/12/2026); đóng hộp thì nhớ hạt giống trận đó, mở lại được từ thẻ Chợ.
  const [closedEncounter, setClosedEncounter] = useState<number | null>(null);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  // Điện thoại (Shan 16/12/2026): bản đồ trên, thẻ Chợ / Đoàn hàng / Gặp đoàn dưới; nội dung thẻ cuộn trong khung vừa
  // phần còn lại của màn, trang không cuộn.
  const phone = useMediaQuery(PHONE_QUERY);
  const [mapOpen, setMapOpen] = useState(false);
  const sideRef = usePhoneFill<HTMLDivElement>(phone && view !== null, side);
  const [now, setNow] = useState(() => Date.now());
  // Lệch giờ máy so với server, để đếm ngược đúng.
  const [skew, setSkew] = useState(0);
  const { play: playSound } = useAudio();
  // Hành Thương Ký không chia ván: đã vào bản đồ buôn bán là đang chơi.
  useMatchMusic("trade", view !== null);

  const apply = useCallback((r: TradeReply, ok?: string) => {
    if (r.ok) {
      setView(r.view);
      setSkew(r.view.now - Date.now());
      setError(null);
      if (ok) setNote(ok);
    } else setError(tradeErrorText(r.error));
  }, []);

  const load = useCallback(async () => apply(await fetchTrade()), [apply]);

  useEffect(() => {
    let live = true;
    void fetchTrade().then((r) => live && apply(r));
    return () => {
      live = false;
    };
  }, [apply]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const serverNow = now + skew;
  // Tới nơi hoặc sang khung giá mới thì tải lại.
  const nextEvent = view
    ? Math.min(view.nextSlotAt, view.player.traveling && view.player.leg ? view.player.leg.arriveAt : Infinity, view.player.nextPassAt ?? Infinity)
    : Infinity;
  useEffect(() => {
    if (!Number.isFinite(nextEvent)) return;
    const id = window.setTimeout(() => void load(), Math.max(500, nextEvent - (Date.now() + skew) + 800));
    return () => window.clearTimeout(id);
  }, [nextEvent, skew, load]);

  const run = async (action: string, payload: Record<string, unknown>, ok?: string): Promise<boolean> => {
    setBusy(true);
    setNote(null);
    const r = await postTrade(action, payload);
    apply(r, ok);
    const cue = r.ok ? actionCue(action) : null;
    if (cue) playSound(cue);
    setBusy(false);
    return r.ok;
  };

  if (!view)
    return (
      <ModeScreen card fit="scroll" label="Hành Thương Ký">
        {error ? (
          <>
            <ModeBanner fit title="Hành Thương Ký" showTitle kicker="Buôn bán" description={MODE_TEXT.TRADE} />
            <Alert>{error}</Alert>
          </>
        ) : (
          <SceneSkeleton scene="TRADE" label="Đang mở sổ buôn…" />
        )}
      </ModeScreen>
    );

  const p = view.player;
  const traveling = p.traveling && p.leg !== null && serverNow < p.leg.arriveAt;
  const reachable = neighbors(p.node);

  const status = error ? <span className="text-danger">{error}</span> : note ? <span className="text-success">{note}</span> : null;

  const mapBody = (inStep: boolean) => (
    <>
      <TradeMap
        fill={inStep ? false : fit}
        here={p.node}
        leg={p.leg}
        now={serverNow}
        traveling={traveling}
        selected={selected}
        reachable={reachable}
        onSelect={(id) => setSelected(id === selected ? null : id)}
      />
      {selected !== null && selected !== p.node && (
        <NodeCard
          view={view}
          target={selected}
          traveling={traveling}
          busy={busy}
          onClose={() => setSelected(null)}
          onDepart={(to) =>
            void run("depart", { to }, `Đoàn hàng đã lên đường tới ${tradeNode(to).name}.`).then(() => {
              setSelected(null);
              setSide("market");
              setMapOpen(false);
            })
          }
        />
      )}
    </>
  );
  const mapStep = phone && mapOpen && (
    <StepScreen title="Hành Thương Ký" subtitle={traveling ? "Bản đồ, đoàn hàng đang đi" : "Bản đồ, chọn bến để xuất hành"}
      onBack={() => setMapOpen(false)} backLabel="Về chợ" card={false}>
      <div className="relative flex flex-col gap-3">
        {mapBody(true)}
        {/* Bản đồ nhỏ trên màn dọc: các bến đi thẳng tới được thành chip, chạm như chạm bến trên bản đồ. */}
        {!traveling && (selected === null || selected === p.node) && (
          <div className="flex flex-col gap-2">
            <p className="text-caption text-on-wood-soft">Đi thẳng từ {tradeNode(p.node).name} tới được:</p>
            <div role="group" aria-label="Bến đi thẳng tới được" className="flex flex-wrap gap-1.5">
              {reachable.map((id) => (
                <ChoiceChip key={id} size="sm" selected={false} onClick={() => setSelected(id)}>{tradeNode(id).name}</ChoiceChip>
              ))}
            </div>
          </div>
        )}
      </div>
    </StepScreen>
  );
  return (
    <ModeScreen card fit="scroll" label="Hành Thương Ký">
      <ModeBanner fit
        title="Hành Thương Ký"
        art="/art/campaign/world-map.webp"
        artPosition="center 70%"
        kicker={view.speed > 1 ? `Mùa từ ${view.season}, chạy thử nhanh ×${view.speed}` : `Mùa từ ${view.season}`}
        description={MODE_TEXT.TRADE}
        phoneStats={false}
        stats={[
          { label: "Kim tiền", value: money(p.money) },
          { label: "Lộ phiếu", value: p.nextPassAt ? `${p.passesLeft}/${TRADE_PASS_MAX} · +1 sau ${clock(p.nextPassAt - serverNow)}` : `${p.passesLeft}/${TRADE_PASS_MAX}` },
          { label: "Khoang", value: `${p.weight}/${p.capacity}` },
          { label: "Lãi mùa", value: `${p.score >= 0 ? "+" : ""}${money(p.score)}` },
        ]}
      />
      <ModeGuideTabs fit
        scene="TRADE"
        playLabel="Khởi hành"
        playIcon={ShipIcon}
        extraTabs={[
          {
            value: "board",
            label: "Công trạng",
            icon: TrophyIcon,
            // Hai cột như các thẻ Công trạng khác (Shan 14/12/2026: cột trái không được trống): trái mùa của bạn + thưởng cuối
            // mùa (+ thưởng chờ nhận), phải bảng mùa.
            content: (
              <BoardColumns
                left={
                  <>
                    <SeasonSummary view={view} />
                    <RankRewardsPanel mode="trade" />
                  </>
                }
                right={<SeasonBoardPanel board="trade" />}
              />
            ),
          },
        ]}
      >
        {/* Từ 1280px (Shan chọn 14/12/2026): bản đồ cả cột trái, cột phải ba thẻ Chợ / Đoàn hàng / Gặp đoàn; không cuộn khung. */}
        <div className="phone-grow flex flex-col gap-4 xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(25rem,32%)] xl:grid-rows-[minmax(0,1fr)] xl:gap-3.5">
          {/* Điện thoại (Shan chọn 16/12/2026): chợ là màn chính, bản đồ mở thành màn riêng bằng nút Bản đồ. */}
          <div className="relative flex min-w-0 flex-col gap-3 max-sm:hidden xl:min-h-0">
            {!phone && mapBody(false)}
          </div>
          <section className="ui-frame flex min-w-0 flex-col gap-3 p-3 xl:min-h-0" aria-label="Việc của đoàn hàng">
            <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" className="min-h-11 min-w-11 shrink-0 px-0 sm:hidden" aria-haspopup="dialog" aria-label="Bản đồ" title="Bản đồ" onClick={() => setMapOpen(true)}>
              <MapIcon className="size-5" />
            </Button>
            <div className="min-w-0 flex-1">
            <Tabs<SideTab>
              label="Việc của đoàn hàng"
              size="sm"
              fullWidth
              value={side}
              onChange={setSide}
              items={[
                { value: "market", label: "Chợ" },
                { value: "caravan", label: "Đoàn hàng" },
                { value: "meet", label: view.offers.length + view.met.length > 0 ? `Gặp đoàn (${view.offers.length + view.met.length})` : "Gặp đoàn" },
              ]}
            />
            </div>
            </div>
            {/* Không làm mờ mép thẻ Chợ (Shan 19/12/2026: dải mờ đáy che mất thẻ hàng, trông như ô trống). */}
            <div ref={sideRef} className="flex min-h-0 flex-1 flex-col gap-3 max-sm:overflow-y-auto max-sm:overscroll-contain">
              {side === "market" ? (
                traveling && p.leg ? (
                  <TravelPanel view={view} serverNow={serverNow} fit={fit} />
                ) : (
                  <Market
                    key={p.node}
                    fit={fit}
                    node={p.node}
                    nextSlotAt={view.nextSlotAt}
                    now={serverNow}
                    quotes={view.markets[p.node]}
                    cargo={p.cargo}
                    room={p.capacity - p.weight}
                    money={p.money}
                    busy={busy}
                    blocked={p.encounter !== null ? () => setClosedEncounter(null) : null}
                    onBuy={(item, amount) => run("buy", { item, amount }, `Đã mua ${amount} ${tradeItem(item).name}.`)}
                    onSell={(item, amount) => run("sell", { item, amount }, `Đã bán ${amount} ${tradeItem(item).name}.`)}
                  />
                )
              ) : side === "caravan" ? (
                <CaravanPanel
                  view={view}
                  now={serverNow}
                  busy={busy}
                  onClaim={() => {
                    const gold = TRADE_DAILY_MILESTONES.slice(p.dayClaimed, p.dayReached).reduce((s, m) => s + m.gold, 0);
                    void run("claimDaily", {}, `Nhận ${gold} vàng thưởng lãi hôm nay.`);
                  }}
                  onUpgrade={(track) =>
                    void run("upgrade", { track }, track === "capacity" ? `Sức chứa lên cấp ${p.level + 1}.` : `Tốc độ lên cấp ${p.speedLevel + 1}.`)
                  }
                />
              ) : (
                <Meetings view={view} busy={busy} run={run} />
              )}
            </div>
            {/* Dòng báo luôn giữ chỗ để báo mua bán, lỗi không đẩy thẻ (chống nhảy layout). */}
            <p role="status" className="min-h-5 truncate text-caption" title={error ?? note ?? undefined}>
              {status}
            </p>
          </section>
        </div>
        {p.encounter && !traveling && (
          <FrameDialog open={closedEncounter !== p.encounter.seed} title={`Gặp nạn: ${ENCOUNTER_NAME[p.encounter.kind as EncounterKind]}`} onClose={() => setClosedEncounter(p.encounter?.seed ?? null)}>
            <EncounterPanel
              key={p.encounter.seed}
              kind={p.encounter.kind as EncounterKind}
              seed={p.encounter.seed}
              busy={busy}
              onResolve={(choice, actions: SkAction[]) => {
                void (async () => {
                  setBusy(true);
                  const r = await postTrade<{ outcome: string; lost: Cargo }>("encounter", { choice, actions });
                  const text = r.ok
                    ? r.outcome === "won"
                      ? "Thắng trận, giữ trọn hàng."
                      : `${r.outcome === "toll" ? "Đã nộp mãi lộ" : "Thua trận"}, mất: ${cargoText(r.lost)}.`
                    : undefined;
                  apply(r, text);
                  const cue = r.ok ? encounterCue(r.outcome) : null;
                  if (cue) playSound(cue);
                  setBusy(false);
                })();
              }}
            />
          </FrameDialog>
        )}
      </ModeGuideTabs>
      {mapStep}
    </ModeScreen>
  );
}

type SideTab = "market" | "caravan" | "meet";

/** Cột trái Công trạng: số liệu mùa của bạn và bảng thưởng cuối mùa theo bậc hạng (vàng + Đá Cường Hóa). */
function SeasonSummary({ view }: { view: TradeView }) {
  const p = view.player;
  const gold = RANK_REWARD_GOLD.trade;
  const stones = RANK_REWARD_STONES.trade;
  return (
    <OrnateFrame className="flex flex-col gap-3">
      <SectionTitle description={<span className="max-sm:hidden">Mùa từ {view.season}. Hết mùa (thứ Hai 0 giờ) xếp theo lãi kim tiền so với vốn đầu mùa.</span>}>Mùa của bạn</SectionTitle>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Lãi mùa", `${p.score >= 0 ? "+" : ""}${money(p.score)}`],
          ["Kim tiền", money(p.money)],
          ["Chặng đã đi", String(p.legs)],
        ].map(([k, v]) => (
          <div key={k} className="ui-frame-inset flex flex-col gap-0.5 px-2 py-1.5">
            <dt className="text-caption text-on-wood-soft">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <h3 className="font-bold text-frame-gold">Thưởng cuối mùa</h3>
      <ul className="flex flex-col gap-1.5 text-sm" aria-label="Thưởng cuối mùa theo hạng">
        {REWARD_TIERS.map((t) => (
          <li key={t.tier} className="flex items-center gap-3 rounded-control border border-frame-line-soft bg-wood-inset px-3 py-2 max-sm:py-1">
            <span className="min-w-0 flex-1 font-semibold">{t.label}</span>
            <span className="tabular-nums text-frame-gold">{gold[t.tier]} vàng</span>
            <span className="flex w-24 items-center justify-end gap-1 tabular-nums">
              {(stones?.[t.tier] ?? 0) > 0 ? (
                <>
                  <ItemIcon id="stone" className="size-6" />
                  {stones?.[t.tier]} đá
                </>
              ) : (
                <span className="text-on-wood-soft">–</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-caption text-on-wood-soft max-sm:hidden">Chỉ người có lãi mới có tên trên bảng. Hàng còn trong khoang không tính vào lãi.</p>
    </OrnateFrame>
  );
}

/** Thẻ nổi góc dưới bản đồ khi bấm một bến (Shan chọn 14/12/2026): tên, đường đi, giá bán ra cao nhất, Xuất hành. */
function NodeCard({ view, target, traveling, busy, onClose, onDepart }: { view: TradeView; target: TradeNodeId; traveling: boolean; busy: boolean; onClose: () => void; onDepart: (to: TradeNodeId) => void }) {
  const p = view.player;
  const n = tradeNode(target);
  const edge = tradeEdge(p.node, target);
  const top = [...view.markets[target]].filter((q) => q.stock > 0).sort((a, b) => b.buy - a.buy).slice(0, 3);
  return (
    <section
      aria-label={`Bến ${n.name}`}
      className="flex flex-col gap-2 rounded-control border border-frame-gold ui-surface-wood p-3 text-sm shadow-lg xl:absolute xl:bottom-3 xl:left-3 xl:w-[min(24rem,calc(100%-1.5rem))]"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="ui-title-on-wood text-base font-bold">{n.name}</h3>
          <p className="text-caption text-on-wood-soft">
            {TRADE_NODE_KIND_NAME[n.kind]}
            {n.holder ? `, đất ${n.holder}` : ""}
          </p>
        </div>
        <Button size="sm" variant="ghost" className="min-w-8 px-0" aria-label="Đóng thẻ bến" onClick={onClose}>
          <XIcon />
        </Button>
      </div>
      {edge ? (
        <p>
          Đi {edge.route === "land" ? "đường bộ" : edge.route === "water" ? "đường thủy" : "đường thủy và bộ"}, {legText(legMs(edge, p.speedLevel, view.speed))}, tốn 1 lộ phiếu.
          {edge.route === "land" ? " Có thể gặp thảo khấu." : edge.sea ? " Có thể gặp sóng dữ." : " Có thể gặp giặc sông."}
        </p>
      ) : (
        <p className="text-on-wood-soft">Không có đường đi thẳng từ chỗ đoàn hàng đang đứng.</p>
      )}
      {top.length > 0 && (
        <ul className="flex flex-col gap-0.5" aria-label={`Giá bán ra ở ${n.name}, đắt nhất trước`}>
          {top.map((q) => (
            <li key={q.item} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate">{tradeItem(q.item).name}</span>
              <span className="tabular-nums text-frame-gold">{money(q.buy)}</span>
              <Change v={q.change} />
            </li>
          ))}
        </ul>
      )}
      {edge && !traveling && (
        <Button disabled={busy || p.passesLeft <= 0 || p.encounter !== null || p.weight > p.capacity} onClick={() => onDepart(target)}>
          {p.passesLeft <= 0 ? "Chờ hồi lộ phiếu" : `Xuất hành tới ${n.name}`}
        </Button>
      )}
    </section>
  );
}

/** Thẻ Chợ lúc đoàn đang đi: tiến trình và giá ở bến sắp tới để tính trước (Shan chọn 14/12/2026). */
function TravelPanel({ view, serverNow, fit }: { view: TradeView; serverNow: number; fit: boolean }) {
  const p = view.player;
  const leg = p.leg!;
  const to = tradeNode(leg.to);
  const done = Math.min(1, Math.max(0, (serverNow - leg.departAt) / (leg.arriveAt - leg.departAt)));
  const quotes = view.markets[leg.to];
  const byItem = new Map(quotes.map((q) => [q.item, q]));
  const mine = (Object.keys(p.cargo) as TradeItemId[]).filter((id) => (p.cargo[id] ?? 0) > 0);
  const others: PriceRow[] = [...quotes]
    .filter((q) => q.stock > 0 && !mine.includes(q.item))
    .sort((a, b) => b.buy - a.buy)
    .map((q) => ({ id: q.item, price: q.buy, change: q.change, note: `kho ${q.stock}` }));
  const { areaRef, pageSize } = useFitPageSize(fit, 999);
  const paged = usePagedItems(others, pageSize, 0, (o) => goodsImages(o.id));
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <p className="text-sm">
          Đang đi {tradeNode(leg.from).name} → <b>{to.name}</b>, còn <b className="tabular-nums">{clock(leg.arriveAt - serverNow)}</b>.
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-wood-lo" role="progressbar" aria-label="Chặng đường" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(done * 100)}>
          <div className="h-full rounded-full bg-frame-gold" style={{ width: `${done * 100}%` }} />
        </div>
        <p className="text-caption text-on-wood-soft">Không cần mở game, tới nơi sẽ tự dừng. Giá dưới đây là phiên hiện tại ở {to.name}.</p>
      </div>
      {mine.length > 0 && (
        <PriceRows
          title={`Hàng trong khoang, ${to.name} mua vào`}
          rows={mine.map((id) => {
            const q = byItem.get(id);
            return { id, price: q && !q.full ? q.sell : null, change: q?.change ?? 0, note: `có ${p.cargo[id]}` };
          })}
        />
      )}
      <h3 className="text-caption font-semibold text-on-wood-soft">Chợ {to.name} bán ra</h3>
      {/* Từ 1280px chia trang theo chiều cao cột, không cuộn (quy tắc danh sách dài 12/12/2026). */}
      <div ref={areaRef} className="min-h-0 xl:flex-1 xl:overflow-hidden">
        <PriceList label={`Chợ ${to.name} bán ra`} rows={paged.pageItems} />
      </div>
      {fit && <PageControls paged={paged} label="Trang giá" />}
    </div>
  );
}

type PriceRow = { id: TradeItemId; price: number | null; change: number; note: string };

function PriceRows({ title, rows }: { title: string; rows: readonly PriceRow[] }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-caption font-semibold text-on-wood-soft">{title}</h3>
      <PriceList label={title} rows={rows} />
    </div>
  );
}

function PriceList({ label, rows }: { label: string; rows: readonly PriceRow[] }) {
  return (
      <ul className="grid grid-cols-1 gap-1 text-sm" aria-label={label}>
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-2">
            <GoodsIcon id={r.id} count={null} small />
            <span className="min-w-0 flex-1 truncate">{tradeItem(r.id).name}</span>
            <span className="text-caption text-on-wood-soft tabular-nums">{r.note}</span>
            {r.price !== null ? <span className="w-14 text-right font-semibold tabular-nums text-frame-gold">{money(r.price)}</span> : <span className="w-14 text-right text-caption text-on-wood-soft">Không thu</span>}
            <Change v={r.change} />
          </li>
        ))}
      </ul>
  );
}

/** Mốc lãi trong ngày (Shan 14/12/2026): ba mốc, mốc đạt sáng lên, bấm Nhận lấy mọi mốc đạt mà chưa nhận. */
function DailyMilestones({ view, busy, onClaim }: { view: TradeView; busy: boolean; onClaim: () => void }) {
  const p = view.player;
  const ready = p.dayReached > p.dayClaimed;
  return (
    <section aria-label="Thưởng lãi hôm nay" className="ui-frame-inset flex flex-col gap-1.5 p-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-caption font-semibold text-on-wood-soft">Lãi hôm nay</h3>
        <span className={`text-sm font-semibold tabular-nums ${p.dayProfit >= 0 ? "text-success" : "text-danger"}`}>
          {p.dayProfit >= 0 ? "+" : ""}
          {money(p.dayProfit)}
        </span>
      </div>
      <ol className="grid grid-cols-3 gap-1.5">
        {TRADE_DAILY_MILESTONES.map((m, i) => {
          const claimed = i < p.dayClaimed;
          const reached = i < p.dayReached;
          return (
            <li
              key={m.profit}
              className={`flex flex-col items-center rounded-control border px-1 py-1 text-caption tabular-nums ${
                claimed ? "border-frame-line-soft opacity-60" : reached ? "border-frame-gold bg-frame-gold/15" : "border-frame-line-soft"
              }`}
            >
              <span className="text-on-wood-soft">{money(m.profit)}</span>
              <span className="font-semibold">{claimed ? "Đã nhận" : `${m.gold} vàng`}</span>
            </li>
          );
        })}
      </ol>
      {ready && (
        <Button size="sm" disabled={busy} onClick={onClaim}>
          Nhận thưởng
        </Button>
      )}
    </section>
  );
}

/** Thẻ Đoàn hàng: cấp, khoang, hàng đang chở, nâng cấp. */
function CaravanPanel({ view, now, busy, onClaim, onUpgrade }: { view: TradeView; now: number; busy: boolean; onClaim: () => void; onUpgrade: (track: UpgradeTrack) => void }) {
  const p = view.player;
  const ids = (Object.keys(p.cargo) as TradeItemId[]).filter((id) => (p.cargo[id] ?? 0) > 0);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <p className="text-caption text-on-wood-soft max-sm:hidden">Thuyền hay xe ngựa chỉ là cách đi, sức chở như nhau. Hai đường nâng cấp riêng: Sức chứa thêm ô khoang, Tốc độ đi nhanh hơn; làm lại từ đầu mỗi mùa.</p>
      {/* Điện thoại (Shan 23/12/2026): kim tiền, lộ phiếu và lãi mùa nằm ở đây thay cho dải chỉ số trên cùng màn. */}
      <dl className="grid grid-cols-3 gap-2 text-center sm:hidden">
        {[
          ["Kim tiền", money(p.money)],
          ["Lộ phiếu", `${p.passesLeft}/${TRADE_PASS_MAX}`],
          ["Lãi mùa", `${p.score >= 0 ? "+" : ""}${money(p.score)}`],
        ].map(([k, v]) => (
          <div key={k} className="ui-frame-inset flex flex-col gap-0.5 px-2 py-1.5">
            <dt className="text-caption text-on-wood-soft">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      {p.nextPassAt ? <p className="text-caption text-on-wood-soft sm:hidden">Thêm một lộ phiếu sau {clock(p.nextPassAt - now)}.</p> : null}
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Khoang", `${p.weight}/${p.capacity}`],
          // Gọn (Shan 17/12/2026): tốc độ chỉ ghi phần trăm nhanh hơn, chặng không ghi "mùa này".
          ["Tốc độ", p.speedLevel > 1 ? `+${Math.round((1 - TRADE_SPEED_LEVELS[p.speedLevel - 1]!.time) * 100)}%` : "thường"],
          ["Chặng", String(p.legs)],
        ].map(([k, v]) => (
          <div key={k} className="ui-frame-inset flex flex-col gap-0.5 px-2 py-1.5">
            <dt className="text-caption text-on-wood-soft">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="ui-scroll-fade ui-scroll-col flex min-h-24 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain">
        <h3 className="text-caption font-semibold text-on-wood-soft">Hàng đang chở</h3>
        {ids.length === 0 ? (
          <p className="text-sm text-on-wood-soft">Khoang trống.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm" aria-label="Hàng trong khoang">
            {ids.map((id) => (
              <li key={id} className="flex items-center gap-2">
                <GoodsIcon id={id} count={null} small />
                <span className="min-w-0 flex-1 truncate">{tradeItem(id).name}</span>
                <span className="tabular-nums">×{p.cargo[id]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <DailyMilestones view={view} busy={busy} onClaim={onClaim} />
      <div className="grid grid-cols-2 gap-2">
        {(["capacity", "speed"] as const).map((track) => {
          const next = nextUpgrade(p, track);
          const at = track === "capacity" ? p.level : p.speedLevel;
          const max = track === "capacity" ? TRADE_CAPACITY_MAX : TRADE_SPEED_MAX;
          const name = track === "capacity" ? "Sức chứa" : "Tốc độ";
          const gain = !next
            ? "Đã tối đa"
            : track === "capacity"
              ? `${TRADE_CAPACITY_LEVELS[next.level - 1]!.capacity} ô`
              : `+${Math.round((1 - TRADE_SPEED_LEVELS[next.level - 1]!.time) * 100)}%`;
          return (
            <Button
              key={track}
              variant="secondary"
              className="h-auto min-h-11 flex-col gap-0 py-1.5 leading-tight"
              disabled={busy || !next || p.money < next.cost}
              aria-label={next ? `Nâng ${name} lên cấp ${next.level}, ${money(next.cost)} kim tiền` : `${name} đã tối đa`}
              onClick={() => onUpgrade(track)}
            >
              <span className="font-semibold">
                {name} <span className="tabular-nums">{at}/{max}</span>
              </span>
              <span className="text-caption tabular-nums opacity-80">{next ? `${gain}, ${money(next.cost)}` : gain}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function Change({ v }: { v: number }) {
  if (v === 0) return <span className="w-14 text-right text-caption text-on-wood-soft tabular-nums">0%</span>;
  return <span className={`w-14 text-right text-caption tabular-nums ${v > 0 ? "text-danger" : "text-success"}`}>{v > 0 ? `+${v}` : v}%</span>;
}

function Market(props: {
  fit: boolean;
  node: TradeNodeId;
  nextSlotAt: number;
  now: number;
  quotes: readonly MarketQuote[];
  cargo: Cargo;
  room: number;
  money: number;
  busy: boolean;
  /** Đoàn đang gặp nạn: chợ khóa, bấm để mở lại hộp gặp nạn. */
  blocked: (() => void) | null;
  onBuy: (item: TradeItemId, amount: number) => Promise<boolean>;
  onSell: (item: TradeItemId, amount: number) => Promise<boolean>;
}) {
  const [tab, setTab] = useState<"buy" | "sell">("buy");
  const [sort, setSort] = useState<SortKey>("default");
  const [picked, setPicked] = useState<TradeItemId | null>(null);
  const [amount, setAmount] = useState(1);
  const byItem = new Map(props.quotes.map((q) => [q.item, q]));
  // Tab Bán: mọi món trong khoang, kể cả món chợ phiên này không thu (thẻ mờ).
  const ids: TradeItemId[] =
    tab === "buy" ? props.quotes.map((q) => q.item) : (Object.keys(props.cargo) as TradeItemId[]).filter((id) => (props.cargo[id] ?? 0) > 0);
  const priceOf = (id: TradeItemId) => {
    const q = byItem.get(id);
    return q ? (tab === "buy" ? q.buy : q.sell) : 0;
  };
  const sorted = [...ids].sort((a, b) => {
    if (sort === "high") return priceOf(b) - priceOf(a);
    if (sort === "low") return priceOf(a) - priceOf(b);
    if (sort === "rise") return (byItem.get(b)?.change ?? -999) - (byItem.get(a)?.change ?? -999);
    return cardRank(byItem.get(a), a) - cardRank(byItem.get(b), b);
  });
  // Từ 1280px lưới hai cột chia trang theo chiều cao cột (Shan chọn 14/12/2026); màn hẹp hiện hết.
  const { areaRef, pageSize } = useFitPageSize(props.fit, 999);
  const paged = usePagedItems(sorted, pageSize, 0, goodsImages);
  const maxOf = (id: TradeItemId) => {
    const q = byItem.get(id);
    if (!q) return 0;
    if (tab === "sell") return q.full ? 0 : props.cargo[id] ?? 0;
    const it = tradeItem(id);
    const room = it.tier === "treasure" ? props.room * TREASURE_PER_SLOT : props.room;
    return Math.max(0, Math.min(q.stock, Math.floor(props.money / q.buy), room));
  };
  const choose = (id: TradeItemId) => {
    setPicked(id);
    setAmount(1);
  };
  const pickedQuote = picked ? byItem.get(picked) : undefined;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="ui-title-on-wood truncate text-base font-bold">Chợ {tradeNode(props.node).name}</h3>
        <span className="shrink-0 text-caption text-on-wood-soft">
          {/* Đồng hồ thay chữ (Shan 16/12/2026). */}
          <ClockIcon aria-hidden className="inline size-4 align-[-0.125em]" /><span className="sr-only">Phiên đổi sau</span>{" "}
          <span className="tabular-nums">{clock(props.nextSlotAt - props.now)}</span>
        </span>
      </div>
      {props.blocked ? (
        <div className="flex flex-col items-start gap-2 rounded-control border border-frame-gold bg-wood-inset p-3 text-sm">
          <p>Đoàn hàng đang gặp nạn trên đường, xử lý xong mới mua bán được.</p>
          <Button size="sm" onClick={props.blocked}>
            Xử lý gặp nạn
          </Button>
        </div>
      ) : (
        <>
          {/* Điện thoại xoay ngang: Mua/Bán và cách xếp chung một hàng (cuộn ngang nếu chật) để còn chỗ cho thẻ hàng. */}
          <div className="flex flex-wrap items-center justify-between gap-2 landscape-short:flex-nowrap landscape-short:overflow-x-auto">
            <div className="min-w-0 max-sm:flex-1 landscape-short:shrink-0">
            <Tabs<"buy" | "sell">
              label="Mua hay bán"
              size="sm"
              value={tab}
              onChange={(t) => {
                setTab(t);
                setPicked(null);
              }}
              items={[
                { value: "buy", label: "Mua" },
                { value: "sell", label: "Bán" },
              ]}
            />
            </div>
            {/* Điện thoại: cách xếp là ô thả xuống cùng hàng Mua/Bán cho gọn (Shan 16/12/2026). */}
            <Select uiSize="sm" aria-label="Xếp thẻ hàng" className="sm:hidden" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </Select>
            <div className="flex flex-wrap gap-1 max-sm:hidden landscape-short:shrink-0 landscape-short:flex-nowrap" role="group" aria-label="Xếp thẻ hàng">
              {SORTS.map((s) => (
                <ChoiceChip key={s.value} size="sm" selected={sort === s.value} onClick={() => setSort(s.value)}>
                  {s.label}
                </ChoiceChip>
              ))}
            </div>
          </div>
          {sorted.length === 0 ? (
            <p className="my-auto py-4 text-center text-sm text-on-wood-soft">{tab === "buy" ? "Phiên này chợ chưa bày hàng." : "Khoang chưa có hàng để bán."}</p>
          ) : (
            <>
              <div ref={areaRef} className="min-h-0 xl:flex-1 xl:overflow-hidden">
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-2" aria-label={tab === "buy" ? "Hàng chợ bày" : "Hàng trong khoang"}>
                  {paged.pageItems.map((id) => (
                    <li key={id}>
                      <GoodsCard id={id} q={byItem.get(id)} tab={tab} have={props.cargo[id] ?? 0} open={picked === id} onClick={() => choose(id)} />
                    </li>
                  ))}
                </ul>
              </div>
              {props.fit && <PageControls paged={paged} label="Trang hàng" always />}
            </>
          )}
        </>
      )}
      <FrameDialog narrow reading open={picked !== null && pickedQuote !== undefined} title={picked ? `${tab === "buy" ? "Mua" : "Bán"} ${tradeItem(picked).name}` : ""} onClose={() => setPicked(null)}>
        {picked && pickedQuote && (
          <TradeBox
            id={picked}
            q={pickedQuote}
            tab={tab}
            max={maxOf(picked)}
            amount={amount}
            setAmount={setAmount}
            busy={props.busy}
            onGo={() => void (tab === "buy" ? props.onBuy : props.onSell)(picked, amount).then((ok) => ok && setPicked(null))}
          />
        )}
      </FrameDialog>
    </div>
  );
}

type SortKey = "default" | "high" | "low" | "rise";
const SORTS: readonly { value: SortKey; label: string }[] = [
  { value: "default", label: "Mặc định" },
  { value: "high", label: "Giá cao" },
  { value: "low", label: "Giá thấp" },
  { value: "rise", label: "Tăng giá" },
];

/** Xếp mặc định: đặc sản, món Hiếm, rồi theo phẩm cấp và nhóm như danh mục. */
function cardRank(q: MarketQuote | undefined, id: TradeItemId): number {
  if (!q) return 10_000 + TRADE_ITEM_IDS.indexOf(id);
  const tag = q.specialty ? 0 : q.rare ? 1 : 2;
  return tag * 1000 + TIER_ORDER[tradeItem(id).tier] * 100 + TRADE_ITEM_IDS.indexOf(id);
}
const TIER_ORDER = { treasure: 0, fine: 1, common: 2 } as const;

/** Viền ô hình theo phẩm cấp. */
const TIER_FRAME = { common: "border-frame-line", fine: "border-jade", treasure: "border-frame-gold-hi" } as const;

const goodsImages = (id: TradeItemId) => [`/art/trade/goods/${id}.webp`];

/** Ô hình món hàng: tranh Shan vẽ ở public/art/trade/goods/<id>.webp (160 px nền trong), viền theo phẩm cấp. */
function GoodsIcon({ id, count, small = false }: { id: TradeItemId; count: number | null; small?: boolean }) {
  const it = tradeItem(id);
  return (
    <span aria-hidden className={`relative grid shrink-0 place-items-center overflow-hidden rounded-control bg-wood-lo ${small ? "size-7 border" : "size-11 border-2 sm:size-14"} ${TIER_FRAME[it.tier]}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- biểu tượng tĩnh 160px, dùng lại ở mọi thẻ */}
      <img src={`/art/trade/goods/${id}.webp`} alt="" className="size-full object-contain p-0.5" draggable={false} decoding="sync" />
      {count !== null && <span className="absolute bottom-0 left-0 rounded-tr-control bg-wood/90 px-1 text-[11px] leading-tight text-on-wood tabular-nums">{count}</span>}
    </span>
  );
}

function GoodsCard({ id, q, tab, have, open, onClick }: { id: TradeItemId; q: MarketQuote | undefined; tab: "buy" | "sell"; have: number; open: boolean; onClick: () => void }) {
  const it = tradeItem(id);
  const price = q ? (tab === "buy" ? q.buy : q.sell) : null;
  const ribbon = q?.specialty ? "Đặc sản" : q?.rare ? "Hiếm" : null;
  const count = tab === "buy" ? (q?.stock ?? 0) : have;
  const label = [
    it.name,
    TRADE_TIER_NAME[it.tier],
    ribbon,
    q?.rotating ? "bày theo phiên" : null,
    price !== null ? `giá ${money(price)}` : "phiên này chợ không thu",
    tab === "buy" ? `kho ${count}` : `có ${count}`,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      disabled={!q}
      onClick={onClick}
      className={`relative flex h-full w-full items-center gap-2 overflow-hidden rounded-control border bg-wood-inset p-2 text-left text-sm transition-colors disabled:opacity-55 ${open ? "border-frame-gold-hi" : "border-frame-line-soft hover:border-frame-gold"}`}
    >
      <GoodsIcon id={id} count={count} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* Tên một dòng, dài thì cắt "…" (Shan 17/12/2026); điện thoại ô hẹp nên cho xuống hai dòng, đọc đủ tên (23/12/2026).
            Hàng bày theo phiên chỉ còn icon đồng hồ nhỏ thay dòng chữ. */}
        <b className="flex min-w-0 items-center gap-1 leading-tight sm:pr-5" title={q?.rotating ? `${it.name}, bày theo phiên` : it.name}>
          <span className="line-clamp-2 sm:line-clamp-1 sm:break-all">{it.name}</span>
          {q?.rotating && <ClockIcon aria-hidden className="size-3.5 shrink-0 text-on-wood-soft" />}
        </b>
        {price !== null ? (
          <span className="flex items-baseline justify-between gap-1">
            <span className="font-semibold tabular-nums text-frame-gold">{money(price)}</span>
            <Change v={q!.change} />
          </span>
        ) : (
          <span className="text-caption text-on-wood-soft">Không thu</span>
        )}
      </span>
      {/* Điện thoại: dải chéo đè lên tên và % giá trong ô hẹp, nên thành nhãn nằm trên đầu ô hình. */}
      {ribbon && (
        <span
          aria-hidden
          className={`absolute py-px text-center text-[11px] font-semibold leading-tight whitespace-nowrap max-sm:left-1 max-sm:top-1 max-sm:w-[3.25rem] max-sm:rounded-control sm:-right-6 sm:top-2 sm:w-24 sm:rotate-45 ${ribbon === "Hiếm" ? "bg-lacquer text-on-wood" : "bg-jade text-wood"}`}
        >
          {ribbon}
        </span>
      )}
    </button>
  );
}

function TradeBox(props: {
  id: TradeItemId;
  q: MarketQuote;
  tab: "buy" | "sell";
  max: number;
  amount: number;
  setAmount: (n: number) => void;
  busy: boolean;
  onGo: () => void;
}) {
  const it = tradeItem(props.id);
  const price = props.tab === "buy" ? props.q.buy : props.q.sell;
  const disabled = props.busy || props.max <= 0;
  const notes = [
    TRADE_CATEGORY_NAME[it.category],
    props.q.specialty ? "đặc sản nơi này, giá gốc rẻ" : null,
    props.q.rare ? "món Hiếm: chợ thường không bày, phiên này có ít hàng, giá cao" : null,
    props.q.rotating ? "bày theo phiên, phiên sau có thể không còn" : null,
    it.tier === "treasure" ? `${TREASURE_PER_SLOT} món chung một ô khoang` : null,
    props.tab === "sell" && props.q.full ? "chợ ứ, phiên này không thu thêm" : null,
  ].filter(Boolean);
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p>
        <b>{it.name}</b>: {notes.join("; ")}.
      </p>
      <QuantityField value={props.amount} max={props.max} disabled={disabled} onChange={props.setAmount} />
      <p className="flex items-baseline justify-between gap-2 border-t border-frame-line-soft pt-3">
        <span className="text-on-wood-soft">Tổng cộng ({props.amount} × {money(price)})</span>
        <b className="text-base tabular-nums text-frame-gold">{money(props.amount * price)} kim tiền</b>
      </p>
      <Button className="w-full" disabled={disabled || props.amount > props.max} onClick={props.onGo}>
        {props.tab === "buy" ? "Mua" : "Bán"}
      </Button>
    </div>
  );
}

function Meetings({ view, busy, run }: { view: TradeView; busy: boolean; run: (action: string, payload: Record<string, unknown>, ok?: string) => Promise<boolean> }) {
  const [composing, setComposing] = useState<OtherCaravan | null>(null);
  const p = view.player;
  return (
    <div className="ui-scroll-fade ui-scroll-col flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain">
      <p className="text-caption text-on-wood-soft">
        Đoàn đi cùng chặng (chiều nào cũng được) trùng giờ từ 20 giây là gặp nhau. Không cần cùng vào game, hai bên đồng ý mới đổi. Mỗi chuyến chỉ giao thương một lần; lời ngỏ tự hủy khi một bên xuất hành chặng mới.
      </p>
      {view.offers.length > 0 && (
        <ul className="flex flex-col gap-2">
          {view.offers.map((o) => (
            <li key={o.id} className="flex flex-col gap-1 rounded-control border border-frame-line-soft bg-wood-inset px-3 py-2 text-sm">
              {o.mine ? (
                <>
                  <span>
                    Bạn ngỏ với <b>{o.toName}</b>: đưa {bundleText(o.give)}, xin {bundleText(o.want)}. Đang chờ trả lời.
                  </span>
                  <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run("withdraw", { offerId: o.id }, "Đã rút lời ngỏ, hàng khóa đã về khoang.")}>
                    Rút lời ngỏ
                  </Button>
                </>
              ) : (
                <>
                  <span>
                    <b>{o.fromName}</b> ngỏ: đưa bạn {bundleText(o.give)}, xin {bundleText(o.want)}.
                  </span>
                  <span className="text-caption text-on-wood-soft">Khoang của họ: {cargoText(o.otherCargo)}</span>
                  <div className="flex gap-2">
                    <Button size="sm" disabled={busy} onClick={() => void run("respond", { offerId: o.id, accept: true }, "Đã đổi hàng.")}>
                      Đồng ý
                    </Button>
                    <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run("respond", { offerId: o.id, accept: false }, "Đã từ chối.")}>
                      Từ chối
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {view.met.length === 0 ? (
        <p className="text-sm text-on-wood-soft">Chặng vừa rồi chưa gặp đoàn nào.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {view.met.map((m) => (
            <li key={m.ownerId} className="flex flex-col gap-1 rounded-control border border-frame-line-soft bg-wood-inset px-3 py-2 text-sm">
              <span>
                <b>{m.name}</b>, khoang {m.weight}/{m.capacity}
                {m.busy ? " (đã giao thương chuyến này)" : ""}
              </span>
              {m.bot && (
                <span className="text-caption text-on-wood-soft">
                  Tính {m.bot.personality.toLowerCase()}, {m.bot.note}. Ngỏ lời thì trả lời ngay.
                </span>
              )}
              <span className="text-caption text-on-wood-soft">{cargoText(m.cargo)}</span>
              {p.canOffer && !m.busy && (
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => setComposing(composing?.ownerId === m.ownerId ? null : m)}>
                  {composing?.ownerId === m.ownerId ? "Thôi" : "Ngỏ lời"}
                </Button>
              )}
              {composing?.ownerId === m.ownerId && (
                <OfferForm
                  mine={p.cargo}
                  theirs={m.cargo}
                  busy={busy}
                  onSend={(give, want) => {
                    setComposing(null);
                    void run("offer", { to: m.ownerId, legId: m.legId, give, want }, m.bot ? `${m.name} nhận lời, đã đổi hàng.` : `Đã ngỏ lời với ${m.name}. Hàng đưa ra được khóa tới khi họ trả lời.`);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Draft = { items: Partial<Record<TradeItemId, number>>; money: number };

function BundleEditor({ label, source, value, onChange }: { label: string; source: Cargo; value: Draft; onChange: (d: Draft) => void }) {
  const ids = Object.keys(source).filter((id) => (source[id as TradeItemId] ?? 0) > 0) as TradeItemId[];
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-caption font-semibold">{label}</legend>
      {ids.map((id) => (
        <div key={id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="min-w-0 flex-1">
            {tradeItem(id).name} (có {source[id]})
          </span>
          <QuantityField
            value={value.items[id] ?? 0}
            min={0}
            max={source[id] ?? 0}
            label={`${label}: ${tradeItem(id).name}`}
            hideLabel
            showMax={false}
            onChange={(n) => onChange({ ...value, items: { ...value.items, [id]: n } })}
          />
        </div>
      ))}
      <label className="flex items-center gap-2 text-sm">
        <span className="min-w-0 flex-1">Kim tiền</span>
        <Input type="number" inputMode="numeric" min={0} className="w-28" value={value.money} onChange={(e) => onChange({ ...value, money: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
      </label>
    </fieldset>
  );
}

function OfferForm({ mine, theirs, busy, onSend }: { mine: Cargo; theirs: Cargo; busy: boolean; onSend: (give: Draft, want: Draft) => void }) {
  const [give, setGive] = useState<Draft>({ items: {}, money: 0 });
  const [want, setWant] = useState<Draft>({ items: {}, money: 0 });
  const clean = (d: Draft): Draft => ({ money: d.money, items: Object.fromEntries(Object.entries(d.items).filter(([, n]) => (n ?? 0) > 0)) });
  const empty = (d: Draft) => d.money === 0 && Object.values(d.items).every((n) => !n);
  const [side, setSide] = useState<"give" | "want">("give");
  return (
    <div className="flex flex-col gap-2 rounded-control border border-frame-line p-2">
      <div className="flex gap-2">
        <ChoiceChip selected={side === "give"} onClick={() => setSide("give")}>
          Bạn đưa
        </ChoiceChip>
        <ChoiceChip selected={side === "want"} onClick={() => setSide("want")}>
          Bạn xin
        </ChoiceChip>
      </div>
      {side === "give" ? <BundleEditor label="Hàng và kim tiền bạn đưa" source={mine} value={give} onChange={setGive} /> : <BundleEditor label="Hàng và kim tiền bạn xin" source={theirs} value={want} onChange={setWant} />}
      <p className="text-caption text-on-wood-soft">
        Đưa: {bundleText(clean(give))}. Xin: {bundleText(clean(want))}.
      </p>
      <Button size="sm" disabled={busy || (empty(give) && empty(want))} onClick={() => onSend(clean(give), clean(want))}>
        Gửi lời ngỏ
      </Button>
    </div>
  );
}
