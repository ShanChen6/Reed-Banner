"use client";

// Màn chọn chế độ Trận Đồ (Shan 18/11/2026): thẻ Bày trận (chơi thường, mặc định), Tranh kỳ (xếp hạng), Chiến tích, Hướng dẫn
// (tên theo việc và icon, Shan 13/12/2026). Mỗi bậc có ảnh
// thumbnail cố định (V2-02). Thẻ xếp hạng gọn: đồng hồ kỳ, số người thắng, ván của mình và thưởng dự kiến. Chiến tích gộp
// thưởng chờ nhận, bảng xếp hạng từng bậc (kiểu bục vinh danh) kèm thang thưởng, bảng thưởng theo hạng và bộ sưu tập địa danh.

import { ModeBanner, OptionRow, usePhoneFill } from "@/components/game-ui";
import { Tabs, buttonVariants } from "@/components/ui";
import { CrownIcon, MapIcon, SlidersIcon, TrophyIcon } from "@/components/ui/icons";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "../audio/AudioProvider";
import { REWARD_GOLD, REWARD_TIERS, RULESETS, rewardGold, type Ruleset } from "@/core/binh-phap";
import { SceneLink } from "../SceneContext";
import CustomForm from "./CustomForm";
import LevelCard from "./LevelCard";
import { MAP_POOL } from "./maps";
import type { LevelOverview, Overview } from "./rankedClient";
import { ModeGuideTabs } from "../ModeGuide";
import { formatRemaining } from "./time";
import { RankBoard } from "../leaderboard/RankBoard";
import { BoardColumns } from "../leaderboard/boards";
import FormationTierPanel from "./FormationTierPanel";

type PlayTab = "practice" | "ranked";
/** Tên thẻ theo việc (Shan 13/12/2026): chơi thường là Bày trận, xếp hạng là Tranh kỳ. */
const TAB_NAME = { practice: "Bày trận", ranked: "Tranh kỳ" } as const;
const TIER_LABEL = Object.fromEntries(REWARD_TIERS.map((t) => [t.tier, t.label])) as Record<string, string>;
const CADENCE = { day: "Kỳ theo ngày", week: "Kỳ theo tuần" } as const;

/**
 * Thời gian hiện tại theo giờ server (ms), cập nhật mỗi 20 giây; 0 trước khi chạy ở client (tránh lệch hydration). Gọi
 * `onExpire` một lần cho mỗi kỳ vừa hết để tải lại bảng.
 */
function useServerNow(overview: Overview | null, onExpire: () => void): number {
  const [now, setNow] = useState(0);
  const offset = useRef(0);
  const fired = useRef<Set<number>>(new Set());
  useEffect(() => {
    offset.current = overview?.now ? overview.now - Date.now() : 0;
    setNow(Date.now() + offset.current);
  }, [overview]);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now() + offset.current), 20_000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (now === 0) return;
    for (const l of overview?.levels ?? []) {
      if (l.endsAt <= now && !fired.current.has(l.endsAt)) {
        fired.current.add(l.endsAt);
        onExpire();
      }
    }
  }, [now, overview, onExpire]);
  return now;
}

function progressOf(l: LevelOverview): number {
  const m = l.mine;
  if (!m) return 0;
  if (m.status === "won") return 1;
  const playable = m.puzzle.cells.filter((c) => !c.blocked).length;
  return playable === 0 ? 0 : m.puzzle.coveredCount / playable;
}

function RankedCard({ l, now, busy, canPlay, onPlay }: { l: LevelOverview; now: number; busy: boolean; canPlay: boolean; onPlay: (level: string) => void }) {
  const rules = RULESETS.find((r) => r.id === l.level);
  const m = l.mine;
  const reveal = progressOf(l);
  const reward = m?.status === "won" && m.rank ? rewardGold(l.level, m.rank, l.winners) : null;
  const top = REWARD_GOLD[l.level]?.top1;
  const action = !m ? "Chơi" : m.status === "playing" ? "Tiếp tục" : "Xem ván";
  const size = rules?.randomSize ? `cỡ ${rules.randomSize.min}–${rules.randomSize.max}` : `${rules?.width}×${rules?.height}`;
  const chips = (
  <ul className="flex flex-wrap gap-1.5 text-caption" aria-label="Thông tin kỳ">
    <li className="rounded-full bg-black/40 px-2.5 py-1 text-on-wood-soft">{size}</li>
    <li className="rounded-full bg-black/40 px-2.5 py-1 text-on-wood-soft">
      Còn <b className="text-title-on-wood">{now ? formatRemaining(l.endsAt - now) : "…"}</b>
    </li>
    <li className="rounded-full bg-black/40 px-2.5 py-1 text-on-wood-soft">{l.winners} người đã thắng</li>
    {top !== undefined && <li className="rounded-full bg-frame-gold/15 px-2.5 py-1 font-semibold text-frame-gold">Nhất {top} vàng</li>}
  </ul>
  );
  const status = (
    <>
    {!m ? (
      <p className="text-sm text-on-wood-soft">Mỗi kỳ một ván, cả kỳ cùng một bản đồ.</p>
    ) : m.status === "playing" ? (
      <div className="flex flex-col gap-1">
        <p className="text-sm">Đang chơi dở, khai thông {Math.round(reveal * 100)}%</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-black/40" aria-hidden>
          <div className="h-full bg-frame-gold" style={{ width: `${reveal * 100}%` }} />
        </div>
      </div>
    ) : m.status === "won" ? (
      <div className="rounded-lg border border-frame-gold/50 bg-frame-gold/15 px-3 py-2">
        <p className="text-sm">
          Đã thắng <b>{m.score} điểm</b>
          {m.rank ? (
            <>
              , hạng <b>{m.rank}/{l.winners}</b>
            </>
          ) : null}
        </p>
        {reward && (
          <p className="text-caption text-on-wood-soft">
            {TIER_LABEL[reward.tier]}, dự kiến <b className="text-frame-gold">{reward.gold} vàng</b> khi kỳ khép lại
          </p>
        )}
      </div>
    ) : (
      <p className="text-sm text-on-wood-soft">Đã thua kỳ này, không vào bảng.</p>
    )}
    </>
  );
  const playButton = (className: string) => (
    <button type="button" disabled={busy || !canPlay} onClick={() => onPlay(l.level)} className={buttonVariants({ className })}>
      {canPlay ? action : "Trình danh để chơi"}
    </button>
  );
  const time = now ? formatRemaining(l.endsAt - now) : "…";
  const summary = !m
    ? `${size}, còn ${time}${top !== undefined ? `, nhất ${top} vàng` : ""}`
    : m.status === "playing"
      ? `Đang chơi dở, khai thông ${Math.round(reveal * 100)}%`
      : m.status === "won"
        ? `Đã thắng ${m.score} điểm${m.rank ? `, hạng ${m.rank}/${l.winners}` : ""}`
        : "Đã thua kỳ này";
  return (
    <li className="h-full min-w-0 xl:min-h-0">
      {/* Điện thoại (Shan 16/12/2026, "thẻ gọn, chi tiết bấm mở"): một hàng gọn, bấm mở bảng trượt đủ thông tin kỳ. */}
      <OptionRow
        className="sm:hidden"
        title={rules?.name}
        summary={summary}
        action={playButton("min-h-11 px-4")}
        detail={
          <div className="flex flex-col gap-3">
            <p className="text-sm text-on-wood-soft">{CADENCE[l.cadence]}</p>
            {chips}
            {status}
          </div>
        }
        detailFooter={playButton("min-h-12 w-full px-4")}
      />
      <div className="home-mode ui-frame flex h-full flex-col max-sm:hidden xl:min-h-0">
        <LevelCard level={l.level} ranked name={rules?.name} caption={CADENCE[l.cadence]} fill />
        <div className="flex flex-1 flex-col gap-3 p-4 xl:flex-none">
          <h3 className="sr-only">{rules?.name}</h3>
          {chips}
          {status}
          {playButton("mt-auto min-h-12 px-4")}
        </div>
      </div>
    </li>
  );
}

function PracticeCard({ rules, best, onStart }: { rules: Ruleset; best: number; onStart: (r: Ruleset) => void }) {
  return (
    <li className="h-full xl:min-h-0">
      <button type="button" aria-label={`${rules.name}: chơi thường. ${rules.blurb}`} onClick={() => onStart(rules)} className="home-mode ui-frame flex h-full w-full flex-col overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frame-gold max-sm:flex-row max-sm:before:hidden max-sm:after:hidden max-sm:[&>.ui-frame-corner]:hidden">
        {/* Điện thoại (Shan 23/12/2026: tranh tràn qua viền thẻ): tranh nhỏ bên trái, chữ bên phải, viền một nét; bốn bậc vừa một màn. */}
        <span aria-hidden className="relative w-24 shrink-0 self-stretch sm:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh theo khung thẻ */}
          <img src={`/art/formation/levels/${rules.id}.webp`} alt="" className="absolute inset-0 size-full object-cover" />
        </span>
        <LevelCard level={rules.id} name={rules.name} caption="Bản đồ đổi mỗi ván" fill className="max-sm:hidden" />
        <span className="flex shrink-0 flex-col gap-1 p-4 max-sm:min-w-0 max-sm:flex-1 max-sm:shrink max-sm:gap-0.5 max-sm:px-3 max-sm:py-2">
          <span className="font-serif text-lg leading-tight font-bold text-title-on-wood sm:hidden">{rules.name}</span>
          {/* Mô tả và thông số giữ cao cố định từ 1280px để tên bậc trên ảnh thẳng hàng giữa bốn thẻ (Shan 13/12/2026). */}
          <span className="text-[15px] leading-snug text-on-wood/90 max-sm:text-sm xl:line-clamp-3 xl:min-h-[3lh]">{rules.blurb}</span>
          <span className="text-sm text-on-wood-soft max-sm:hidden xl:line-clamp-2 xl:min-h-[2lh]">
            {rules.randomSize ? `cỡ ngẫu nhiên ${rules.randomSize.min}–${rules.randomSize.max}` : `${rules.width}×${rules.height}`}, {rules.professions.length} nghề × {rules.elements.length} hệ{rules.obstaclePercent > 0 ? ", có chướng ngại" : ""}
            {best ? `, điểm cao nhất ${best}` : ""}
          </span>
        </span>
      </button>
    </li>
  );
}

function Collection({ collected }: { collected: readonly string[] }) {
  // Một hàng gọn (Shan 14/12/2026: cột trái Chiến tích còn cuộn); cách thêm địa danh để ở title và Hướng dẫn.
  return (
    <p className="ui-frame ui-frame--plain flex items-center justify-between gap-3 px-4 py-2.5 text-[15px] xl:min-h-fit!" title="Khai thông trọn một sa bàn để thêm địa danh (Bày trận hay Tranh kỳ đều tính).">
      <span>
        Bộ sưu tập địa danh: <b className="text-title-on-wood">{collected.length}/{MAP_POOL.length}</b>
      </span>
      <SceneLink scene="QUESTS" className={buttonVariants({ variant: "secondary", size: "sm", className: "shrink-0" })}>Xem trong Nhiệm vụ</SceneLink>
    </p>
  );
}

export default function ModeScreen({
  overview,
  rankedEnabled,
  best,
  busy,
  note,
  collection,
  onPlayRanked,
  onClaim,
  onStart,
  onExpire,
}: {
  overview: Overview | null;
  /** Cờ xếp hạng từ server, dùng khi overview chưa tải xong để dãy thẻ không xếp lại. */
  rankedEnabled: boolean;
  best: Record<string, number>;
  busy: boolean;
  note: string;
  collection: readonly string[];
  onPlayRanked: (level: string) => void;
  onClaim: (level: string, period: string) => void;
  onStart: (rules: Ruleset) => void;
  onExpire: () => void;
}) {
  const rankedOn = overview?.enabled === true;
  const [tab, setTab] = useState<PlayTab>("practice");
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const [customOpen, setCustomOpen] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const practiceRef = usePhoneFill<HTMLUListElement>(phone && tab === "practice");
  const [boardLevel, setBoardLevel] = useState<string | null>(null);
  // Vào Trận Đồ mặc định ở Bày trận; xếp hạng tắt thì chỉ còn Bày trận, Chiến tích (bộ sưu tập) và Hướng dẫn. Thẻ Hướng
  // dẫn (và bảng trượt trên điện thoại) do ModeGuideTabs lo.
  const active: PlayTab = !rankedOn && tab === "ranked" ? "practice" : tab;
  const now = useServerNow(overview, onExpire);
  const pending = (overview?.levels ?? []).flatMap((l) => l.claimable);
  // Năm giây cuối của một kỳ: mõ điểm từng giây (`now` cập nhật mỗi 20 giây nên hẹn giờ theo phần còn lại tại thời điểm đó).
  const { play: playSound } = useAudio();
  useEffect(() => {
    if (now === 0) return;
    const timers: number[] = [];
    for (const l of overview?.levels ?? []) {
      const remain = l.endsAt - now;
      for (let k = 5; k >= 1; k--) {
        const delay = remain - k * 1000;
        if (delay > 0 && delay <= 20_000) timers.push(window.setTimeout(() => playSound("formation.tick"), delay));
      }
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [now, overview, playSound]);
  // Bản đồ mẫu trên thẻ chơi thường đổi mỗi ngày (chỉ để trang trí; ván thật chọn bản đồ ngẫu nhiên).

  const gate = (
    <>
      {overview?.failed && (
        <div role="alert" className="ui-frame ui-frame--plain flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="max-w-xl text-[15px]">Chưa mở được chế độ xếp hạng. Xin kiểm tra mạng rồi thử lại; thẻ Bày trận vẫn chơi được.</p>
          <button type="button" onClick={onExpire} className={buttonVariants({ className: "flex min-h-12 items-center px-6" })}>Thử lại</button>
        </div>
      )}
      {!overview?.canPlay && !overview?.failed && (
        <div role="note" className="ui-frame ui-frame--plain flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="max-w-xl text-[15px]">Chế độ xếp hạng chỉ dành cho tài khoản đã ghi danh. Bày trận vẫn chơi thoải mái, không cần trình danh.</p>
          <SceneLink scene="LOGIN" className={buttonVariants({ className: "flex min-h-12 items-center px-6" })}>Trình danh</SceneLink>
        </div>
      )}
    </>
  );

  // Chiến tích hai cột chạm đáy như mọi thẻ Công trạng (Shan 12/12/2026): trái thưởng chờ, bậc, bộ sưu tập; phải bảng hạng.
  const showBoard = rankedOn && overview?.canPlay === true && overview.levels.length > 0;
  const boardOf = showBoard ? (boardLevel ?? overview.levels[0]!.level) : null;
  const recordLeft = (
    <>
      {rankedOn && gate}
      <p role="status" aria-live="polite" className={note ? "text-[15px] text-title-on-wood" : "sr-only"}>{note}</p>
      {rankedOn && overview?.canPlay && pending.length > 0 && (
        <section aria-label="Thưởng chờ nhận" className="ui-frame border-frame-gold p-4">
          <h2 className="mb-2 font-serif text-xl font-bold text-title-on-wood">Thưởng chờ nhận</h2>
          <ul className="flex flex-col gap-2">
            {pending.map((c) => (
              <li key={`${c.level}-${c.period}`} className="flex flex-wrap items-center justify-between gap-2 text-[15px]">
                <span>
                  {RULESETS.find((r) => r.id === c.level)?.name}, kỳ {c.period}: hạng {c.rank}/{c.winners} ({TIER_LABEL[c.tier]}), <b>{c.gold} vàng</b>{c.tickets ? <>, {c.tickets} phiếu Tầm Tướng Ký</> : null}
                </span>
                <button type="button" onClick={() => onClaim(c.level, c.period)} className={buttonVariants({ className: "min-h-11 px-5" })}>Nhận</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {rankedOn && overview?.canPlay && <FormationTierPanel />}
      <Collection collected={collection} />
    </>
  );
  const recordRight = showBoard && boardOf && (
    <>
      <Tabs
        label="Bậc"
        value={boardOf}
        onChange={setBoardLevel}
        size="sm"
        items={overview.levels.map((l) => ({ value: l.level, label: RULESETS.find((r) => r.id === l.level)?.name ?? l.level }))}
      />
      {overview.levels.filter((l) => l.level === boardOf).map((l) => (
        // Shan 14/12/2026: khung bảng cố định theo cột, chỉ danh sách hạng cuộn bên trong.
        <div key={l.level} className="ui-frame flex flex-col gap-4 p-4 xl:min-h-0 xl:flex-1">
          <p className="text-sm text-on-wood-soft">{CADENCE[l.cadence]}, còn {now ? formatRemaining(l.endsAt - now) : "…"}, {l.winners} người đã thắng</p>
          <RankBoard
            fill
            entries={l.top.slice(0, 20).map((r) => ({ rank: r.rank, name: r.name, avatar: r.avatar, mine: r.mine, score: `${r.score} đ`, detail: `${r.turns} nước`, reward: rewardGold(l.level, r.rank, l.winners)?.gold ?? null }))}
            mine={
              l.mine?.status === "won" && l.mine.rank
                ? { rank: l.mine.rank, score: `${l.mine.score} đ`, reward: rewardGold(l.level, l.mine.rank, l.winners)?.gold ?? null }
                : { rank: null, score: null }
            }
          />
        </div>
      ))}
    </>
  );
  const record = (
    <section aria-label="Chiến tích" className="flex flex-col gap-4 xl:min-h-0 xl:flex-1">
      {recordRight ? <BoardColumns left={recordLeft} right={recordRight} /> : recordLeft}
    </section>
  );

  return (
    <>
      <ModeBanner
        fit
        title="Trận Đồ"
        kicker="Bày quân lệnh, lộ bản đồ"
        art="/art/home/tran-do.webp"
        description="Bày quân tướng theo nghề và hệ để khai thông toàn bộ sa bàn. Mỗi ô khai thông lộ một mảnh bản đồ thời Loạn 12 sứ quân."
      />

      <ModeGuideTabs
        fit
        scene="FORMATION"
        playTabs={{
          items: [
            { value: "practice", label: TAB_NAME.practice, icon: MapIcon },
            // Đang tải (overview null) thì theo cờ server, để dãy thẻ không xếp lại khi dữ liệu về.
            ...((overview === null && rankedEnabled) || rankedOn ? [{ value: "ranked", label: TAB_NAME.ranked, icon: CrownIcon }] : []),
          ],
          value: active,
          onChange: (next) => setTab(next as PlayTab),
        }}
        extraTabs={[
          {
            value: "record",
            label: "Chiến tích",
            icon: TrophyIcon,
            badge: overview?.canPlay && pending.length > 0
              ? <span role="img" aria-label={`${pending.length} thưởng chờ nhận`} className="ml-1.5 inline-block size-2 rounded-full bg-lacquer-hi align-middle" />
              : undefined,
            content: record,
          },
        ]}
      >
      {active === "ranked" && rankedOn && (
        <section aria-label={TAB_NAME.ranked} className="flex flex-col gap-4 xl:min-h-0 xl:flex-1">
          <p className="max-w-3xl text-sm text-on-wood-soft max-sm:hidden">
            Mỗi kỳ mỗi bậc một ván, cùng một bản đồ cho mọi người. Thắng mới có hạng: điểm cao hơn, rồi ít nước hơn, rồi nộp sớm hơn. Bảng và thưởng ở thẻ Chiến tích.
          </p>
          {gate}
          <p role="status" aria-live="polite" className={note ? "text-[15px] text-title-on-wood" : "sr-only"}>{note}</p>
          {overview && overview.levels.length > 0 && (
            <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3 xl:min-h-0 xl:flex-1">
              {overview.levels.map((l) => (
                <RankedCard key={l.level} l={l} now={now} busy={busy} canPlay={overview.canPlay} onPlay={onPlayRanked} />
              ))}
            </ul>
          )}
        </section>
      )}

      {active === "practice" && (
        <section aria-label={TAB_NAME.practice} className="flex flex-col gap-4 xl:min-h-0 xl:flex-1">
          {/* Vừa khung (Shan 13/12/2026): bốn bậc một hàng cao hết khung, Tùy chỉnh là nút mở hộp cạnh dòng mô tả. */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="max-w-2xl text-sm text-on-wood-soft">Chơi bao nhiêu ván tùy thích. Bản đồ và chướng ngại ngẫu nhiên mỗi ván.</p>
            {(fit || phone) && (
              <button type="button" aria-haspopup="dialog" onClick={() => setCustomOpen(true)} className={buttonVariants({ variant: "secondary", size: "sm", className: "gap-2" })}>
                <SlidersIcon className="size-4" />Tùy chỉnh
              </button>
            )}
          </div>
          {/* Điện thoại (Shan 16/12/2026): bốn thẻ gọn, danh sách tự cuộn vừa phần còn lại của màn. */}
          <ul ref={practiceRef} className="ui-scroll-fade grid gap-4 max-sm:gap-3 max-sm:overflow-y-auto max-sm:overscroll-contain sm:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-4">
            {RULESETS.map((r) => (
              <PracticeCard key={r.id} rules={r} best={best[r.id] ?? 0} onStart={onStart} />
            ))}
          </ul>
          <CustomForm onStart={onStart} dialog={fit || phone ? { open: customOpen, onClose: () => setCustomOpen(false) } : undefined} />
        </section>
      )}

      </ModeGuideTabs>
    </>
  );
}
