"use client";

// Sử ký trong game (CAMP-08.02). Hai khối:
// - MissionSources: panel "Sử liệu" ở khung chi tiết nhiệm vụ — nhãn, mốc có ghi chép, điểm còn tranh luận, sứ quân
//   liên quan, nguồn kèm đường dẫn, và phần nào là cơ chế game.
// - WarlordCodex: "Sứ quân ký" 12 hồ sơ, mở dần theo tiến độ server ghi để không lộ nội dung chưa tới.
// Mọi câu ở đây là tóm tắt của sổ nguồn (docs/02-game-modes/campaign/history-sources.md), không phải lời nhân vật hay trích
// nguyên văn.

import { useState, type ReactNode } from "react";
import {
  BASIS_LABEL,
  historySource,
  missionHistory,
  warlordCodex,
  campaignFactionView,
  missionLabel,
  type CampaignMissionId,
  type CampaignProgressV2,
  type HistoryConfidence,
  type HistorySource,
  type WarlordCodexEntry,
} from "@/core";
import { cn } from "@/lib/cn";
import { HeroArt } from "../art/HeroPickCard";
import { BasisBadge } from "./StoryBeats";
import { METHOD_TEXT } from "./RouteSummary";

const CONFIDENCE_TEXT: Readonly<Record<HistoryConfidence, string>> = {
  high: "cao",
  medium: "vừa",
  mediumLow: "vừa đến thấp",
  low: "thấp",
};

const KIND_TEXT: Readonly<Record<HistorySource["kind"], string>> = {
  officialHistory: "chính sử",
  synthesis: "sử tổng hợp",
  modernSummary: "tổng thuật hiện đại",
};

const CERTAINTY_TEXT = {
  recorded: "địa danh có sử chép",
  traditional: "định vị theo truyền thống",
  disputed: "vị trí còn tranh luận",
  fictional: "địa điểm do game dựng",
} as const;

/** Liên kết ra trang ngoài: mở thẻ mới, không cho trang đích điều khiển trang game. */
function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer external"
      referrerPolicy="no-referrer"
      className="text-info underline decoration-info/50 underline-offset-2 hover:text-on-wood focus-visible:ring-2 focus-visible:ring-info focus-visible:outline-none"
    >
      {children}
      <span aria-hidden> ↗</span>
      <span className="sr-only"> (mở trang ngoài trong thẻ mới)</span>
    </a>
  );
}

function SourceList({ sources }: { sources: readonly HistorySource[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {sources.map((s) => (
        <li key={s.id} className="text-caption text-on-wood-soft">
          <span className="font-mono text-on-wood-soft/80">{s.id}</span>{" "}
          <ExternalLink href={s.url}>{s.title}</ExternalLink>
          <span className="block text-on-wood-soft">
            {s.publisher}, {KIND_TEXT[s.kind]}, chỗ cần xem: {s.locator}
          </span>
          <span className="block text-on-wood-soft/80">Giới hạn: {s.limits}</span>
        </li>
      ))}
    </ul>
  );
}

export function MissionSources({ nodeId, children }: { nodeId: CampaignMissionId; children?: ReactNode }) {
  const h = missionHistory(nodeId);
  return (
    <details className="rounded-lg border border-info/40 bg-info/10 p-2 text-sm">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg font-semibold text-info focus-visible:ring-2 focus-visible:ring-info focus-visible:outline-none">
        Sử liệu
        <span className="text-caption font-normal text-on-wood-soft">
          ghi chú nguồn, sự kiện và phần game dựng
        </span>
      </summary>
      <div className="mt-2 flex flex-col gap-3">
        {children}
        <p className="text-caption text-on-wood-soft">
          Đây là ghi chú nguồn của game, tóm tắt theo sổ nguồn, không phải lời
          nhân vật và không phải trích nguyên văn.
        </p>

        <section aria-label="Loại nội dung">
          <h3 className="mb-1 text-caption font-semibold text-info">
            Nhiệm vụ này gồm
          </h3>
          <ul className="flex flex-col gap-1">
            {h.basis.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2 text-caption text-on-wood-soft"
              >
                <BasisBadge basis={b} />
                <span>{BASIS_LABEL[b].hint}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-caption text-on-wood-soft">
            Địa danh: {h.location.name} ({CERTAINTY_TEXT[h.location.certainty]})
            {h.location.modernRegion
              ? `, ngày nay: ${h.location.modernRegion}`
              : ""}
          </p>
        </section>

        {h.claims.length > 0 && (
          <section aria-label="Mốc có ghi chép">
            <h3 className="mb-1 text-caption font-semibold text-info">
              Sự kiện theo sổ nguồn
            </h3>
            <ul className="flex flex-col gap-1.5">
              {h.claims.map((c) => (
                <li key={c.id} className="rounded-lg bg-wood-inset p-2 text-caption">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    {c.basis.map((b) => (
                      <BasisBadge key={b} basis={b} />
                    ))}
                    <span className="text-on-wood-soft/80">
                      {c.id}, độ tin cậy {CONFIDENCE_TEXT[c.confidence]},
                      nguồn {c.sources.join(", ")}
                    </span>
                  </div>
                  <p className="text-on-wood">{c.summary}</p>
                  <p className="mt-0.5 text-on-wood-soft">Lưu ý: {c.caveat}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {h.unresolved.length > 0 && (
          <section aria-label="Điểm còn tranh luận">
            <h3 className="mb-1 text-caption font-semibold text-danger">
              Còn tranh luận hoặc chưa rõ
            </h3>
            <ul className="flex flex-col gap-1.5">
              {h.unresolved.map((u) => (
                <li key={u.id} className="rounded-lg bg-wood-inset p-2 text-caption">
                  <p className="text-on-wood">
                    <span className="text-on-wood-soft/80">{u.id}, </span>
                    {u.question}
                  </p>
                  <p className="mt-0.5 text-on-wood-soft">
                    Game chọn: {u.decision}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {h.warlords.length > 0 && (
          <section aria-label="Sứ quân liên quan">
            <h3 className="mb-1 text-caption font-semibold text-info">
              Sứ quân liên quan
            </h3>
            <ul className="flex flex-col gap-1.5">
              {h.warlords.map((w) => (
                <li key={w.id} className="rounded-lg bg-wood-inset p-2 text-caption">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    {w.outcomeBasis.map((b) => (
                      <BasisBadge key={b} basis={b} />
                    ))}
                    <span className="font-semibold text-title-on-wood">
                      {w.name}
                    </span>
                    <span className="text-on-wood-soft">({w.title})</span>
                  </div>
                  <p className="text-on-wood-soft">{w.outcome}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {h.sources.length > 0 && (
          <section aria-label="Nguồn tham khảo">
            <h3 className="mb-1 text-caption font-semibold text-info">
              Nguồn tham khảo
            </h3>
            <SourceList sources={h.sources} />
          </section>
        )}

        <section aria-label="Phần do game dựng">
          <h3 className="mb-1 text-caption font-semibold text-on-wood">
            Phần do game dựng
          </h3>
          <ul className="list-disc pl-5 text-caption text-on-wood-soft">
            {h.fiction.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      </div>
    </details>
  );
}

const GROUP_TEXT = {
  alliance: "Liên minh",
  submission: "Theo về (quy phục)",
  military: "Đánh dẹp",
  uncertain: "Tan rã / còn tranh luận",
} as const;

/** Kết cục một hồ sơ; chưa qua nhiệm vụ thì không lộ. */
const outcomeText = (e: WarlordCodexEntry) =>
  e.stage === "resolved" ? GROUP_TEXT[e.resolution.group] : "chưa có kết cục";

/** Các dòng của một hồ sơ, dùng chung cho cột phải (máy tính) và mục gập (màn hẹp). */
function RecordLines({ entry, campaign, wide = false }: { entry: WarlordCodexEntry; campaign: CampaignProgressV2; wide?: boolean }) {
  const { record: w, resolution: r, stage, location } = entry;
  const view = campaignFactionView(campaign.factions, w.faction);
  const lines: { label: string; body: ReactNode }[] = [
    { label: "Danh hiệu", body: `${w.title}${w.aliases.length > 0 ? ` (còn chép: ${w.aliases.join(", ")})` : ""}` },
    { label: "Vùng", body: `${location.name}${location.modernRegion ? `, ngày nay: ${location.modernRegion}` : ""}` },
    { label: "Nhiệm vụ", body: missionLabel(r.mission) },
    {
      label: "Kết cục",
      body:
        stage === "resolved" ? (
          <>
            {w.outcome} <span className="opacity-80">(game kể: {METHOD_TEXT[r.settlement] ?? r.settlement})</span>
          </>
        ) : (
          "Chưa hiện: đi qua nhiệm vụ để mở."
        ),
    },
    ...(view.resolved ? [{ label: "Độ tin cậy", body: CONFIDENCE_TEXT[r.confidence] }] : []),
    {
      label: "Nguồn",
      body: (
        <span className={cn("flex flex-wrap gap-x-2", wide && "flex-col")}>
          {w.sources.map((id) => {
            const src = historySource(id);
            return src ? (
              <ExternalLink key={id} href={src.url}>
                {wide ? src.title : id}
              </ExternalLink>
            ) : null;
          })}
        </span>
      ),
    },
  ];
  return (
    <dl className={cn("grid grid-cols-[auto_1fr] text-on-wood-soft", wide ? "gap-x-4 gap-y-2 text-sm" : "mt-1 gap-x-2 gap-y-0.5 text-caption")}>
      {lines.map((l) => (
        <div key={l.label} className="contents">
          <dt className="opacity-80">{l.label}</dt>
          <dd className={cn(wide && "text-on-wood")}>{l.body}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Sứ quân ký. Máy tính (`fit`): lưới sứ quân bên trái, hồ sơ người đang chọn ở cột phải (Shan 23/12/2026: mở từng mục gập
 * làm ô bên cạnh giãn theo và hàng cuối bị nút trang che). Màn hẹp: mục gập như cũ, trang cuộn.
 */
export default function WarlordCodex({
  campaign,
  ledger,
  fit = false,
}: {
  campaign: CampaignProgressV2;
  /** Sổ thế cục, chỉ hiện ở màn hẹp; máy tính đã có số từng nhóm trên lưới và chi tiết ở cột phải. */
  ledger?: ReactNode;
  fit?: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  // Chỉ liệt kê hồ sơ đã mở (không hiện hàng khóa "W01 … W12 chưa gặp", Shan yêu cầu 07/11/2026).
  const opened = warlordCodex(campaign).filter((e) => e.stage !== "unknown");
  const current = opened.find((e) => e.record.id === picked) ?? opened[0];
  const title = (
    <div>
      <h2 className="font-semibold text-frame-gold">Sứ quân ký – {opened.length}/12 hồ sơ đã mở</h2>
      <p className="text-caption text-on-wood-soft">Hồ sơ mở khi nhiệm vụ của sứ quân đó mở; kết cục chỉ hiện khi bạn đã đi qua.</p>
    </div>
  );
  const frame = "rounded-lg border border-frame-line-soft bg-wood-inset p-3 text-sm";
  if (!current)
    return (
      <section aria-label="Sứ quân ký" className={cn("flex flex-col gap-2", frame)}>
        {title}
        <p className="ui-frame-inset p-3 text-center text-on-wood-soft">
          Chưa có hồ sơ sứ quân nào. Hồ sơ đầu tiên mở khi bạn tới nhiệm vụ của một sứ quân.
        </p>
      </section>
    );
  if (!fit)
    return (
      <div className="flex flex-col gap-3">
        {ledger}
        <section aria-label="Sứ quân ký" className={cn("flex flex-col gap-2", frame)}>
          {title}
          <ol className="grid items-start gap-2 sm:grid-cols-2">
            {opened.map((e) => (
              <li key={e.record.id} className="rounded-lg border border-frame-line-soft bg-wood-inset p-2">
                <details>
                  <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-1.5 font-semibold text-on-wood focus-visible:ring-2 focus-visible:ring-frame-gold focus-visible:outline-none">
                    {e.record.name}
                    <span className="text-caption font-normal text-on-wood-soft">
                      {e.location.name}, {outcomeText(e)}
                    </span>
                  </summary>
                  <RecordLines entry={e} campaign={campaign} />
                </details>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  const groups = (Object.keys(GROUP_TEXT) as (keyof typeof GROUP_TEXT)[]).map((g) => ({
    id: g,
    n: opened.filter((e) => e.stage === "resolved" && e.resolution.group === g).length,
  }));
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-3">
      <section aria-label="Sứ quân ký" className={cn("flex min-h-0 flex-col gap-3", frame)}>
        {title}
        <ul aria-label="Thế cục 12 vùng" className="grid grid-cols-4 gap-2 text-caption">
          {groups.map((g) => (
            <li key={g.id} className="rounded-lg border border-frame-line-soft px-2 py-1.5 text-on-wood-soft">
              <span className="text-base font-bold text-on-wood tabular-nums">{g.n}</span> {GROUP_TEXT[g.id].toLowerCase()}
            </li>
          ))}
        </ul>
        <ol className="grid min-h-0 flex-1 auto-rows-[minmax(0,8.5rem)] grid-cols-3 gap-2">
          {opened.map((e) => {
            const on = e === current;
            return (
              <li key={e.record.id} className="min-h-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPicked(e.record.id)}
                  className={cn(
                    "flex size-full min-h-0 items-stretch overflow-hidden rounded-lg border text-left transition-colors",
                    on ? "border-frame-gold-hi bg-wood-hi" : "border-frame-line-soft bg-wood-lo hover:border-frame-gold",
                  )}
                >
                  <span className="aspect-square h-full shrink-0 overflow-hidden"><HeroArt id={e.record.faction} /></span>
                  <span className="flex min-w-0 flex-col justify-center gap-0.5 px-2.5">
                    <strong className="truncate text-on-wood">{e.record.name}</strong>
                    <span className="truncate text-caption text-on-wood-soft">{e.location.name}</span>
                    <span className="truncate text-caption text-on-wood-soft">{outcomeText(e)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <section aria-label={`Hồ sơ ${current.record.name}`} aria-live="polite" className={cn("flex min-h-0 flex-col gap-3 overflow-y-auto", frame)}>
        <div className="flex items-center gap-3">
          <span className="size-36 shrink-0 overflow-hidden rounded-lg border border-frame-line fit-short:size-20"><HeroArt id={current.record.faction} /></span>
          <div className="min-w-0">
            <h3 className="ui-title-on-wood text-title">{current.record.name}</h3>
            <p className="text-on-wood-soft">{current.location.name}, {outcomeText(current)}</p>
          </div>
        </div>
        <RecordLines entry={current} campaign={campaign} wide />
      </section>
    </div>
  );
}
