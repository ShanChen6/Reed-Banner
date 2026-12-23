"use client";

// Bảng xếp hạng kiểu bục vinh danh (Shan 18/11/2026, theo mẫu Đấu Trường Ngày): ba hạng đầu đứng trên bục (hạng 1 ở
// giữa, cao nhất), từ hạng 4 là các dòng có huy hiệu số và ảnh đại diện, thanh "hạng của bạn" dính đáy khung khi cuộn.
// Dải bậc hạng (Đồng → Huyền Thoại) dùng cho chế độ có điểm hạng lâu dài như Quần Hùng.

import { useContext, useId, useState, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui";
import { BottomSheet } from "@/components/game-ui";
import { cn } from "@/lib/cn";
import { AccountContext } from "../AccountContext";

export interface RankEntry {
  readonly rank: number;
  readonly name: string;
  /** Chân dung tướng làm ảnh đại diện; không có thì chữ cái đầu tên. */
  readonly avatar?: string | null;
  readonly mine?: boolean;
  /** Số chính bên phải (điểm, tầng…). */
  readonly score: ReactNode;
  /** Dòng phụ dưới tên. */
  readonly detail?: ReactNode;
  /** Thưởng cuối kỳ của hạng này (vàng), hiện cùng hàng với hạng và điểm. */
  readonly reward?: number | null;
}

/** Chip thưởng cuối kỳ cạnh điểm: đồng xu và số vàng. */
export function RewardChip({ gold, className }: { gold: number; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border border-frame-gold/50 bg-frame-gold/15 px-2 py-0.5 text-caption font-bold tabular-nums text-frame-gold", className)} title={`Thưởng cuối kỳ ${gold} vàng`}>
      <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
        <circle cx="8" cy="8" r="6.5" fill="#e9c25a" stroke="#8a6214" strokeWidth="1.2" />
        <rect x="6" y="6" width="4" height="4" fill="none" stroke="#8a6214" strokeWidth="1.1" />
      </svg>
      <span className="sr-only">Thưởng </span>{gold}<span className="sr-only"> vàng</span>
    </span>
  );
}

const MEDAL = {
  1: { ring: "#e9c25a", deep: "#8a6214", label: "Hạng nhất" },
  2: { ring: "#c9d2dc", deep: "#5d6a78", label: "Hạng nhì" },
  3: { ring: "#d58c55", deep: "#7a3f1a", label: "Hạng ba" },
} as const;

const AVATAR_TONES = ["#8f2d22", "#2f5a7a", "#3f6b3a", "#6a4a8a", "#7a5a2a", "#2f6b6b", "#8a3a5a"];

/**
 * Ảnh đại diện: chân dung tướng tài khoản đã chọn (Shan 23/12/2026), chưa chọn thì chữ cái đầu tên trên nền màu theo tên;
 * viền vàng, bạc, đồng cho ba hạng đầu. Dòng của mình dùng đúng ảnh trên header, kể cả ảnh tải lên.
 */
function RankAvatar({ name, avatar, mine, rank, size = "md" }: { name: string; avatar?: string | null; mine?: boolean; rank: number; size?: "sm" | "md" | "lg" }) {
  const account = useContext(AccountContext);
  const photo = (mine ? account?.avatarUrl : null) ?? avatar;
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  const tone = AVATAR_TONES[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % AVATAR_TONES.length]!;
  const medal = rank <= 3 ? MEDAL[rank as 1 | 2 | 3] : null;
  const box = size === "lg" ? "size-20 text-3xl" : size === "md" ? "size-14 text-xl" : "size-10 text-base";
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full font-black text-white shadow-md", box)}
      style={{
        background: `radial-gradient(circle at 35% 30%, ${tone}, #1b1411 120%)`,
        boxShadow: `0 0 0 3px ${medal?.ring ?? "var(--color-frame-line)"}, 0 0 0 5px ${medal?.deep ?? "transparent"}`,
      }}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- chân dung nhỏ tĩnh hoặc ảnh data: của chính mình
        <img src={photo} alt="" loading="lazy" decoding="async" className="size-full rounded-full object-cover" referrerPolicy="no-referrer" />
      ) : letter}
    </span>
  );
}

/** Huy hiệu số hạng: ba hạng đầu là huy chương có dải lụa, còn lại là số nghiêng. */
export function RankMedal({ rank, className }: { rank: number; className?: string }) {
  const medal = rank <= 3 ? MEDAL[rank as 1 | 2 | 3] : null;
  if (!medal) return <span className={cn("w-10 shrink-0 text-center text-2xl font-black italic tabular-nums text-on-wood-soft", className)}>{rank}</span>;
  return (
    <svg viewBox="0 0 40 44" className={cn("h-11 w-10 shrink-0", className)} role="img" aria-label={medal.label}>
      <path d="M10 0h8l4 14-6 4zM30 0h-8l-4 14 6 4z" fill={rank === 1 ? "#b03a2e" : rank === 2 ? "#2f5a8a" : "#3f6b3a"} />
      <circle cx="20" cy="27" r="14" fill={medal.ring} stroke={medal.deep} strokeWidth="2.5" />
      <circle cx="20" cy="27" r="10" fill="none" stroke={medal.deep} strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
      <text x="20" y="32.5" textAnchor="middle" fontSize="15" fontWeight="900" fill={medal.deep}>{rank}</text>
    </svg>
  );
}

/** Bục ba hạng đầu: hạng 2 bên trái, hạng 1 ở giữa và cao nhất, hạng 3 bên phải. */
function Podium({ entries }: { entries: readonly RankEntry[] }) {
  const byRank = (r: number) => entries.find((e) => e.rank === r);
  const order = [2, 1, 3];
  const height = { 1: "h-20", 2: "h-14", 3: "h-10" } as const;
  return (
    <ol className="grid grid-cols-3 items-end gap-2 sm:gap-4" aria-label="Ba hạng đầu">
      {order.map((r) => {
        const e = byRank(r);
        const medal = MEDAL[r as 1 | 2 | 3];
        return (
          <li key={r} className={cn("flex min-w-0 flex-col items-center gap-1.5 text-center", !e && "opacity-40")}>
            {r === 1 && (
              <svg viewBox="0 0 32 18" className="h-5 w-9" aria-hidden>
                <path d="M2 16 4 4l7 6 5-9 5 9 7-6 2 12z" fill="#e9c25a" stroke="#8a6214" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            )}
            {e ? <RankAvatar name={e.name} avatar={e.avatar} mine={e.mine} rank={r} size={r === 1 ? "lg" : "md"} /> : <span className="size-14 rounded-full border-2 border-dashed border-frame-line" aria-hidden />}
            <p className={cn("w-full truncate font-bold", r === 1 ? "text-base text-title-on-wood" : "text-sm text-on-wood", e?.mine && "text-frame-gold")}>
              {e ? e.name : "Còn trống"}
              {e?.mine && <span className="sr-only"> (bạn)</span>}
            </p>
            {e && (
              <p className="flex flex-wrap items-center justify-center gap-1">
                <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-caption font-bold tabular-nums text-on-wood">{e.score}</span>
                {e.reward != null && <RewardChip gold={e.reward} />}
              </p>
            )}
            {e?.detail && <p className="text-caption text-on-wood-soft">{e.detail}</p>}
            <div
              className={cn("relative mt-1 grid w-full place-items-center rounded-t-lg border-x-2 border-t-2", height[r as 1 | 2 | 3])}
              style={{ background: `linear-gradient(180deg, ${medal.ring}cc, ${medal.deep}cc)`, borderColor: medal.ring }}
            >
              <span className="text-2xl font-black text-white drop-shadow" aria-label={medal.label}>{r}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Dòng từ hạng 4: huy hiệu số, ảnh đại diện, tên, điểm bên phải; dòng của mình sáng viền vàng. */
function RankLine({ e }: { e: RankEntry }) {
  return (
    <li className={cn(
      "flex items-center gap-3 rounded-lg border px-3 py-2",
      e.mine ? "border-frame-gold bg-frame-gold/15" : "border-frame-line-soft bg-wood-inset",
    )}>
      <RankMedal rank={e.rank} />
      <RankAvatar name={e.name} avatar={e.avatar} mine={e.mine} rank={e.rank} size="sm" />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-semibold", e.mine ? "text-frame-gold" : "text-on-wood")}>
          {e.name}
          {e.mine && " (bạn)"}
        </p>
        {e.detail && <p className="truncate text-caption text-on-wood-soft">{e.detail}</p>}
      </div>
      {e.reward != null && <RewardChip gold={e.reward} />}
      <span className="shrink-0 rounded-full bg-black/40 px-3 py-1 text-sm font-bold tabular-nums text-title-on-wood">{e.score}</span>
    </li>
  );
}

/** Số hạng bảng luôn có chỗ: bục ba hạng đầu và các dòng tới hạng 10; thiếu người thì hiện ô trống (Shan 19/11/2026). */
const BOARD_SLOTS = 10;

/** Dòng hạng chưa có người: giữ chỗ để bảng luôn đủ 10 hạng. */
function EmptyLine({ rank }: { rank: number }) {
  return (
    // Điện thoại ẩn hàng trống (bảng vừa một màn, Shan 16/12/2026); bục 1–3 và dòng "Bạn" vẫn giữ.
    <li className="flex items-center gap-3 rounded-lg border border-dashed border-frame-line-soft px-3 py-2 opacity-60 max-sm:hidden">
      <RankMedal rank={rank} />
      <span aria-hidden className="size-8 shrink-0 rounded-full border-2 border-dashed border-frame-line" />
      <span className="flex-1 text-on-wood-soft">Còn trống</span>
    </li>
  );
}

/**
 * Bảng công trạng: bục ba hạng đầu, các dòng hạng 4 trở đi luôn đủ tới hạng 10 (ô trống khi chưa có người). Bảng có
 * hơn 10 người (top 20, 50) thì danh sách cuộn trong khung cao đúng 7 dòng, nên mỗi lúc chỉ thấy 10 người. Thanh hạng
 * của mình dính đáy. `mine` null là chưa có tên trên bảng; `myExtra` gắn thêm vào thanh (ví dụ huy hiệu bậc hạng).
 */
/** Câu mời khi bảng còn trống (Shan 27/11/2026: không bơm máy vào bảng xếp hạng). */
export const BOARD_INVITE = "Bảng còn trống, chưa ai ghi danh. Chúa công hãy là người đầu tiên lưu tên.";

export function RankBoard({
  entries,
  mine,
  myExtra,
  fill = false,
}: {
  entries: readonly RankEntry[];
  mine?: { readonly rank: number | null; readonly score: ReactNode; readonly reward?: number | null } | null;
  myExtra?: ReactNode;
  /** Từ 1280px bảng lấp chiều cao khung cha: bục và dòng "Bạn" đứng yên, chỉ danh sách hạng 4 trở đi cuộn bên trong. */
  fill?: boolean;
}) {
  const rest = entries.filter((e) => e.rank > 3);
  const taken = new Set(rest.map((e) => e.rank));
  const empties = Array.from({ length: BOARD_SLOTS - 3 }, (_, i) => i + 4).filter((r) => !taken.has(r));
  const lines = [...rest.map((e) => ({ rank: e.rank, e })), ...empties.map((rank) => ({ rank, e: null }))].sort((a, b) => a.rank - b.rank);
  const meEntry = entries.find((e) => e.mine);
  const myRank = mine?.rank ?? meEntry?.rank ?? null;
  const myScore = mine?.score ?? meEntry?.score ?? null;
  const myReward = mine?.reward ?? meEntry?.reward ?? null;
  return (
    <div className={cn("flex flex-col gap-3", fill && "xl:min-h-0 xl:flex-1")}>
      {entries.length === 0 && <p className="text-center text-sm text-on-wood-soft">{BOARD_INVITE}</p>}
      <Podium entries={entries.filter((e) => e.rank <= 3)} />
      <ol
        className={cn(
          "flex flex-col gap-1.5",
          lines.length > BOARD_SLOTS - 3 && "barracks-scroll max-h-[calc(7*3.5rem)] overflow-y-auto overscroll-contain pr-1",
          // Điện thoại: danh sách hạng 4 trở đi cuộn trong bốn hàng để cả bảng vừa một màn.
          "max-sm:max-h-[calc(4*3.5rem)] max-sm:overflow-y-auto max-sm:overscroll-contain",
          fill && "ui-scroll-fade ui-scroll-col xl:max-h-none xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:overscroll-contain",
        )}
        aria-label={lines.length > BOARD_SLOTS - 3 ? `Hạng 4 tới ${lines.at(-1)!.rank}, cuộn để xem thêm` : "Hạng 4 tới 10"}
      >
        {lines.map((l) => (l.e ? <RankLine key={l.rank} e={l.e} /> : <EmptyLine key={l.rank} rank={l.rank} />))}
      </ol>
      {(mine !== undefined || meEntry) && (
        <div role="status" className="sticky bottom-2 z-10 flex items-center gap-3 rounded-xl border-2 border-frame-gold bg-wood-lo/95 px-3 py-2 shadow-2xl backdrop-blur">
          {myRank !== null ? <RankMedal rank={myRank} /> : <span className="w-10 text-center text-xl font-black text-on-wood-soft">–</span>}
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-title-on-wood">Bạn</p>
            <p className="text-caption text-on-wood-soft">{myRank !== null ? `Đứng thứ ${myRank}` : "Chưa có tên trên bảng"}</p>
          </div>
          {myExtra}
          {myReward != null && <RewardChip gold={myReward} className="text-sm" />}
          {myScore !== null && <span className="shrink-0 rounded-full bg-black/40 px-3 py-1 text-sm font-bold tabular-nums text-title-on-wood">{myScore}</span>}
        </div>
      )}
    </div>
  );
}

export interface Tier {
  readonly name: string;
  /** Điểm tối thiểu để vào bậc. */
  readonly min: number;
  readonly color: string;
}

/** Khiên bậc hạng: màu theo bậc, số sao theo thứ bậc. */
export function TierBadge({ tier, index, size = "md", dim = false }: { tier: Tier; index: number; size?: "sm" | "md"; dim?: boolean }) {
  const box = size === "md" ? "h-12 w-11" : "h-8 w-7";
  // Id riêng từng khiên: trùng id với khiên trong khối đang ẩn (display: none) thì trình duyệt không tô được màu.
  const fill = useId();
  return (
    <svg viewBox="0 0 44 50" className={cn(box, "shrink-0", dim && "opacity-45 grayscale")} role="img" aria-label={`Bậc ${tier.name}`}>
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor={tier.color} />
          <stop offset="1" stopColor={tier.color} stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <path d="M22 2 40 9v15c0 12-8 20-18 24C12 44 4 36 4 24V9z" fill={`url(#${fill})`} stroke="#2b1d14" strokeWidth="2.5" />
      <path d="M22 8 34 13v11c0 8-5 14-12 17-7-3-12-9-12-17V13z" fill="none" stroke="#2b1d14" strokeWidth="1" opacity="0.5" />
      {Array.from({ length: Math.min(index + 1, 5) }, (_, i) => {
        const n = Math.min(index + 1, 5);
        const x = 22 + (i - (n - 1) / 2) * 6;
        return <path key={i} d={`M${x} 20l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z`} fill="#fff8e0" stroke="#2b1d14" strokeWidth="0.6" />;
      })}
    </svg>
  );
}

/** Bậc đang đứng của một số điểm (bậc cuối có `min` nhỏ hơn hoặc bằng điểm). */
export function tierIndex(tiers: readonly Tier[], score: number): number {
  let at = 0;
  tiers.forEach((t, i) => {
    if (score >= t.min) at = i;
  });
  return at;
}

/** Thưởng một bậc trên dải bậc hạng: số vàng và trạng thái nhận. */
export interface TierReward {
  readonly gold: number;
  readonly claimed: boolean;
  /** Thưởng kèm ngoài vàng (ví dụ món trang bị), hiện dưới số vàng. */
  readonly extra?: ReactNode;
}

/**
 * Dải bậc hạng: thanh tiến độ tới bậc kế ở trên, dưới là danh sách mỗi bậc một hàng (khiên, tên và mốc, thưởng, nút
 * bên phải), bậc đang đứng sáng viền. Có `rewards` thì nút: đạt mốc mà chưa nhận thì Nhận thưởng; đã nhận thì khóa
 * "Đã nhận"; chưa đạt thì khóa, ghi điểm còn thiếu.
 */
export function TierLadder({ tiers, score, label, rewards, onClaim, busy = false, unit = "điểm", locked = false, collapsible = false, phoneSheet = !collapsible }: {
  tiers: readonly Tier[];
  score: number;
  label: string;
  /** Đơn vị của điểm xét bậc, hiện trong mốc và "Còn N …" (điểm hạng hoặc đợt). */
  unit?: string;
  rewards?: readonly TierReward[];
  onClaim?: (index: number) => void;
  busy?: boolean;
  /** Chưa vào chế độ lần nào: mọi nút nhận khóa, kể cả bậc đã đạt mốc. */
  locked?: boolean;
  /**
   * Điện thoại gọn lại: chỉ hiện bậc đang đứng, bậc chờ nhận và bậc kế, các bậc khác mở bằng nút "Xem cả N bậc" (rà soát điện thoại
   * 21/11/2026: Ban Thưởng bảy dải sáu bậc dài gần 4.700px).
   */
  collapsible?: boolean;
  /**
   * Điện thoại (Shan 16/12/2026, "bảng chính, bậc vào bảng trượt"): chỉ hiện dải tiến độ thành một nút, bấm mở bảng
   * trượt đủ sáu bậc. Mặc định bật, trừ khi đã dùng `collapsible` (màn Cấp bậc).
   */
  phoneSheet?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [sheet, setSheet] = useState(false);
  const at = tierIndex(tiers, score);
  const next = tiers[at + 1];
  const from = tiers[at]!.min;
  const ratio = next ? Math.max(0, Math.min(1, (score - from) / (next.min - from))) : 1;
  // Gọn lại thì giữ: bậc đang đứng (đã đạt), bậc đạt mốc chưa nhận, và bậc đầu tiên chưa đạt.
  const firstOpen = tiers.findIndex((t) => score < t.min);
  const keep = (i: number) => {
    const reached = score >= tiers[i]!.min;
    if (reached && (i === at || (rewards?.[i] && !rewards[i]!.claimed))) return true;
    return i === firstOpen;
  };
  const folded = collapsible && !expanded;
  const hidden = collapsible ? tiers.filter((_, i) => !keep(i)).length : 0;
  const pendingCount = rewards ? tiers.filter((t, i) => score >= t.min && rewards[i] && !rewards[i]!.claimed).length : 0;
  const meter = (
      <div className="flex min-w-0 flex-1 items-center gap-2 text-caption text-on-wood-soft">
        <span className="shrink-0 font-semibold text-on-wood">{tiers[at]!.name}</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/40" role="meter" aria-label="Tiến độ tới bậc kế" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(ratio * 100)}>
          <div className="h-full bg-frame-gold" style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="shrink-0 tabular-nums">{next ? `${score}/${next.min}, ${next.name}` : `${score}, bậc cao nhất`}</span>
      </div>
  );
  const list = (inSheet: boolean) => (
      <ol className="flex flex-col gap-1.5 fit-short:gap-1">
        {tiers.map((t, i) => {
          const reached = score >= t.min;
          const current = i === at && reached;
          const r = rewards?.[i];
          return (
            <li key={t.name} aria-current={current ? "step" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-3 py-2 fit-short:py-1 tab-land:py-1",
                !inSheet && folded && !keep(i) && "max-sm:hidden",
                current ? "border-frame-gold bg-frame-gold/15" : "border-frame-line-soft bg-wood-inset",
              )}>
              <TierBadge tier={t} index={i} size="sm" dim={!reached} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className={cn("font-bold", reached ? "text-title-on-wood" : "text-on-wood-soft")}>{t.name}</span>
                  <span className="text-caption tabular-nums text-on-wood-soft">từ {t.min} {unit}</span>
                </p>
                {r && (
                  <p className="text-caption text-on-wood">
                    <span className="tabular-nums">{r.gold} vàng</span>
                    {r.extra && <span className="font-semibold">, {r.extra}</span>}
                  </p>
                )}
              </div>
              {r ? (
                /* Một nút cho cả thưởng bậc: đạt mốc mới bấm được, nhận một lần rồi khóa hẳn. */
                <button
                  type="button"
                  disabled={busy || locked || r.claimed || !reached}
                  onClick={() => onClaim?.(i)}
                  aria-label={r.claimed ? `Bậc ${t.name}: đã nhận thưởng` : locked ? `Bậc ${t.name}: chưa vào chế độ` : !reached ? `Bậc ${t.name}: chưa đạt mốc` : `Nhận thưởng bậc ${t.name}`}
                  className={buttonVariants({
                    variant: r.claimed || locked || !reached ? "secondary" : "primary",
                    size: "sm",
                    className: cn("w-24 shrink-0 px-2 text-caption whitespace-nowrap sm:w-28", r.claimed && "text-jade"),
                  })}
                >
                  {r.claimed ? "✓ Đã nhận" : locked ? "Chưa mở" : !reached ? `Còn ${t.min - score} ${unit}` : "Nhận thưởng"}
                </button>
              ) : (
                i < at && <span className="text-caption font-bold text-jade" aria-label="Đã đạt">✓</span>
              )}
            </li>
          );
        })}
      </ol>
  );
  return (
    <section aria-label={label} className="flex flex-col gap-2">
      {phoneSheet ? (
        <>
          <div className="flex items-center gap-2 max-sm:hidden">{meter}</div>
          <button type="button" aria-haspopup="dialog" onClick={() => setSheet(true)} aria-label={`${label}: xem cả ${tiers.length} bậc${pendingCount ? `, ${pendingCount} bậc chờ nhận thưởng` : ""}`}
            className="ui-frame-inset flex min-h-12 items-center gap-2 rounded-lg px-3 sm:hidden">
            {meter}
            {pendingCount > 0 && <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-danger" />}
            <span aria-hidden className="shrink-0 text-frame-gold">›</span>
          </button>
          <div className="max-sm:hidden">{list(false)}</div>
          <BottomSheet open={sheet} onClose={() => setSheet(false)} title={label}>
            {sheet && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">{meter}</div>
                {list(true)}
              </div>
            )}
          </BottomSheet>
        </>
      ) : (
        <>
          {meter}
          {list(false)}
        </>
      )}
      {collapsible && hidden > 0 && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}
          className="min-h-11 self-start text-sm font-semibold text-frame-gold underline-offset-4 hover:underline sm:hidden">
          {expanded ? "Thu gọn" : `Xem cả ${tiers.length} bậc`}
        </button>
      )}
    </section>
  );
}
