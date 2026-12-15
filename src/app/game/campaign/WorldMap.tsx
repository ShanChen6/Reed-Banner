"use client";

// Bản đồ Sử ký toàn cảnh (Campaign V2 MAP-02): Hoa Lư và 12 cứ điểm sứ quân trên một tấm bản đồ chung khung
// 1536×1024 (worldAtlas.ts). Cờ đổi màu theo thế cục server đã ghi, chưa ghi thì trung tính. Chọn chương chỉ làm
// nổi các điểm của chương; bấm điểm chỉ chọn điểm (panel bên phải), không gọi API. Bản đồ luôn xem toàn cảnh, không
// phóng to (Shan bỏ zoom 28/11/2026); trên máy tính rộng tranh thu vừa khung cao cố định của cột giữa.
// Tranh nền của Shan (không chữ, không cờ) nằm dưới cùng khung tọa độ; chữ, cờ và vùng bấm luôn là SVG động.
// Tranh lỗi thì còn nền giấy dó vẽ bằng code và thành trì SVG (MAP-ART-02).

import { useEffect, useRef, useState } from "react";
import { useAudio } from "../audio/AudioProvider";
import {
  CAMPAIGN_CHAPTERS,
  chapterStatus,
  type CampaignMissionId,
  type CampaignProgressV2,
  type ChapterContent,
  type ChapterMissionStatus,
} from "@/core";
import { AtlasCorners } from "./AtlasFrame";
import { FACTION_MARKS, FLAG_ART, flagPath } from "./factionMarks";
import RotateHint from "./RotateHint";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import {
  PLACED_STRONGHOLDS,
  MIN_LABEL_PX,
  PLACE_FONT,
  WORLD_H as H,
  WORLD_STRONGHOLDS,
  WORLD_W as W,
  chapterStrongholds,
  strongholdGlyph,
  strongholdLeader,
  strongholdState,
  type StrongholdId,
  type StrongholdState,
  type WorldStronghold,
} from "./worldAtlas";

export const STATE_COLOR: Readonly<Record<StrongholdState, string>> = {
  hq: "#c0392b",
  unresolved: "#6b5a45",
  alliance: "#2e7d4f",
  submission: "#2f5fa8",
  military: "#8f241d",
  uncertain: "#c77b22",
};

export const STATE_TEXT: Readonly<Record<StrongholdState, string>> = {
  hq: "đầu não Hoa Lư",
  unresolved: "chưa có kết cục",
  alliance: "liên minh",
  submission: "quy phục",
  military: "đánh dẹp",
  uncertain: "tan rã / còn tranh luận",
};

/** Trạng thái nhiệm vụ của cả chiến dịch, theo hồ sơ server. */
export function missionStatusMap(
  campaign: CampaignProgressV2,
): ReadonlyMap<CampaignMissionId, ChapterMissionStatus> {
  const m = new Map<CampaignMissionId, ChapterMissionStatus>();
  for (const c of CAMPAIGN_CHAPTERS)
    for (const x of chapterStatus(campaign, c)) m.set(x.id, x.status);
  return m;
}

/** Tranh nền toàn cảnh, cùng khung WORLD_W × WORLD_H. */
const WORLD_ART = "/art/campaign/world-map.webp";

type ViewBox = readonly [number, number, number, number];
const FULL_VIEW: ViewBox = [0, 0, W, H];

/** Khung bao mọi cờ, thành, tên đất (cộng lề): phần tranh phải luôn thấy khi cắt tranh cho tràn khung. */
const CONTENT_BOX = (() => {
  let [x0, y0, x1, y1] = [W, H, 0, 0];
  for (const s of PLACED_STRONGHOLDS) {
    const g = strongholdGlyph(s, strongholdLeader(s));
    for (const b of [g.flag, g.city, g.label]) {
      x0 = Math.min(x0, b[0]);
      y0 = Math.min(y0, b[1]);
      x1 = Math.max(x1, b[2]);
      y1 = Math.max(y1, b[3]);
    }
  }
  const m = 24;
  return [Math.max(0, x0 - m), Math.max(0, y0 - m), Math.min(W, x1 + m), Math.min(H, y1 + m)] as const;
})();

/**
 * Tranh tràn kín khung (Shan 29/11/2026): cắt tranh theo tỉ lệ khung như object-fit: cover, dời phần cắt để mọi cứ
 * điểm còn trong khung. Khung quá dẹt hoặc quá hẹp so với các cứ điểm thì nới ra ngoài tranh; phần đó phủ tranh mờ.
 */
function coverView(aspect: number): ViewBox {
  if (!Number.isFinite(aspect) || aspect <= 0) return FULL_VIEW;
  const [cx0, cy0, cx1, cy1] = CONTENT_BOX;
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
  if (aspect >= W / H) {
    const vh = Math.max(W / aspect, cy1 - cy0);
    const vw = vh * aspect;
    const y = vh <= H ? clamp((cy0 + cy1) / 2 - vh / 2, Math.max(0, cy1 - vh), Math.min(H - vh, cy0)) : (H - vh) / 2;
    return [(W - vw) / 2, y, vw, vh];
  }
  const vw = Math.max(H * aspect, cx1 - cx0);
  const vh = vw / aspect;
  const x = vw <= W ? clamp((cx0 + cx1) / 2 - vw / 2, Math.max(0, cx1 - vw), Math.min(W - vw, cx0)) : (W - vw) / 2;
  return [x, (H - vh) / 2, vw, vh];
}

const usable = (s: ChapterMissionStatus | undefined) =>
  s !== undefined && s !== "locked" && s !== "comingSoon";

/** Số nhiệm vụ đã mở (không khóa, không "sắp có"); tăng lên là có khu vực mới để báo tiếng `atlas.unlock`. */
function unlockedMissionCount(status: ReadonlyMap<CampaignMissionId, ChapterMissionStatus>): number {
  let n = 0;
  for (const s of status.values()) if (usable(s)) n++;
  return n;
}

/** Lần trước người chơi thấy bản đồ có bao nhiêu nhiệm vụ mở (chỉ để biết có nên báo tiếng mở khu vực). */
const UNLOCK_SEEN_KEY = "co-lau:atlas-unlocked";

/** Điểm có nhiệm vụ đang mở mà chưa xong: vòng nhấp nháy. */
export function strongholdHasOpenMission(
  s: WorldStronghold,
  status: ReadonlyMap<CampaignMissionId, ChapterMissionStatus>,
): boolean {
  return s.missions.some((m) => {
    const st = status.get(m);
    return usable(st) && st !== "completed";
  });
}

/** Đường cong mượt qua các điểm của khung bản đồ. */
function smooth(points: readonly (readonly [number, number])[]): string {
  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    d += ` Q${x0},${y0} ${(x0 + x1) / 2},${(y0 + y1) / 2}`;
  }
  const [xl, yl] = points[points.length - 1]!;
  return `${d} T${xl},${yl}`;
}

// Nền giấy dó: chỉ để định hướng (núi phía tây bắc, sông chảy về biển phía đông nam), không phải bản đồ đo đạc.
const SEA = `M1536,90 L1490,230 L1450,430 L1478,620 L1446,800 L1330,925 L1220,1024 L1536,1024 Z`;
const RIVERS = [
  smooth([
    [40, 40],
    [250, 260],
    [540, 300],
    [760, 400],
    [930, 520],
    [1180, 760],
    [1300, 900],
    [1360, 990],
  ]),
  smooth([
    [600, 600],
    [760, 720],
    [800, 860],
    [960, 1024],
  ]),
  smooth([
    [930, 470],
    [1150, 470],
    [1320, 520],
    [1460, 560],
  ]),
];
const MOUNTAINS: readonly (readonly [number, number, number])[] = [
  [90, 380, 46],
  [170, 470, 40],
  [80, 620, 52],
  [210, 720, 44],
  [120, 860, 50],
  [330, 900, 40],
  [300, 560, 36],
  [520, 70, 34],
  [860, 90, 38],
  [1250, 120, 32],
  [700, 960, 30],
  [1040, 960, 28],
];

function Peaks({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g stroke="var(--map-ink)" strokeWidth={2} strokeLinejoin="round">
      {[-0.9, 0, 0.9].map((dx, i) => {
        const h = r * (i === 1 ? 1.25 : 0.9);
        const cx = x + dx * r;
        return (
          <path
            key={i}
            d={`M${cx - r * 0.8},${y} L${cx},${y - h} L${cx + r * 0.8},${y} Z`}
            fill="var(--map-paper-dark)"
          />
        );
      })}
    </g>
  );
}

function PaperBackground() {
  return (
    <g aria-hidden>
      <rect width={W} height={H} fill="var(--map-paper)" />
      <rect width={W} height={H} fill="url(#world-grain)" />
      <path
        d={SEA}
        fill="var(--map-sea)"
        stroke="var(--map-ink)"
        strokeWidth={2.4}
      />
      <path d={SEA} fill="url(#world-waves)" />
      <g fill="none" stroke="var(--map-river)" strokeLinecap="round">
        <path d={RIVERS[0]} strokeWidth={12} />
        <path d={RIVERS[1]} strokeWidth={7} />
        <path d={RIVERS[2]} strokeWidth={7} />
      </g>
      {MOUNTAINS.map(([x, y, r], i) => (
        <Peaks key={i} x={x} y={y} r={r} />
      ))}
    </g>
  );
}

/** Thành trì nhỏ: tường, cổng và mái lầu, tâm ở (0, 0). */
function City({ k }: { k: number }) {
  return (
    <g transform={`scale(${k})`} stroke="var(--map-ink)" strokeWidth={2}>
      <path d="M-40,22 L-40,-2 L40,-2 L40,22 Z" fill="#d9c497" />
      {[-34, -18, 2, 18].map((x) => (
        <rect key={x} x={x} y={-8} width={10} height={6} fill="#d9c497" />
      ))}
      <path d="M-8,22 L-8,10 Q0,2 8,10 L8,22 Z" fill="var(--map-ink)" />
      <rect x={-20} y={-20} width={40} height={18} fill="#efe2c2" />
      <path d="M-30,-18 Q0,-34 30,-18 L24,-14 L-24,-14 Z" fill="#8f2a20" />
    </g>
  );
}

/** Hình vẽ giữa cờ của một cứ điểm, tâm ở (0, 0). */
function MarkGlyph({ id }: { id: StrongholdId }) {
  const m = FACTION_MARKS[id];
  return (
    <g stroke="#f2d27c" strokeWidth={2.2} strokeLinejoin="round" fill="none">
      <path d={m.glyph} />
      {m.fill && <path d={m.fill} fill="#f2d27c" stroke="none" />}
    </g>
  );
}

/** Ký hiệu giữa cờ: tranh vẽ tay nếu có, tải lỗi hoặc chưa có thì quay về nét vẽ mã (MarkGlyph). */
function MarkArt({ id }: { id: StrongholdId }) {
  const [failed, setFailed] = useState(false);
  if (!FLAG_ART.has(id) || failed) return <MarkGlyph id={id} />;
  return (
    <image
      href={`/art/flags/co-${id}.webp`}
      x={-18}
      y={-18}
      width={36}
      height={36}
      preserveAspectRatio="xMidYMid meet"
      onError={() => setFailed(true)}
    />
  );
}

/** Lá cờ (không cán): dáng + hình vẽ theo id, nền là màu thế cục. Dùng chung cho bản đồ và ô ngoài bản đồ. */
function FlagCloth({ id, color }: { id: StrongholdId; color: string }) {
  const shape = FACTION_MARKS[id].shape;
  return (
    <>
      <path
        d={flagPath(shape)}
        fill={color}
        stroke="#d4a24c"
        strokeWidth={shape === "twin" ? 4 : 2.5}
        strokeLinejoin="round"
      />
      {shape === "twin" && (
        <path
          d="M-19,-109 L19,-109 L19,-50"
          fill="none"
          stroke="#f2d27c"
          strokeWidth={1.2}
          opacity={0.8}
        />
      )}
      <g transform="translate(0,-84)">
        <MarkArt id={id} />
      </g>
    </>
  );
}

/** Cờ nhỏ cho HTML (ô Bình Kiều, danh sách cứ điểm), cùng hình với cờ trên bản đồ. */
export function FactionFlag({
  id,
  color,
  className,
}: {
  id: StrongholdId;
  color: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="-27 -117 54 80"
      className={className}
      aria-hidden
      focusable="false"
    >
      <FlagCloth id={id} color={color} />
    </svg>
  );
}

function Banner({
  k,
  id,
  color,
}: {
  k: number;
  id: StrongholdId;
  color: string;
}) {
  return (
    <g transform={`scale(${k})`}>
      <line
        x1={0}
        y1={-120}
        x2={0}
        y2={-18}
        stroke="var(--map-ink)"
        strokeWidth={3}
      />
      <line
        x1={-27}
        y1={-114}
        x2={27}
        y2={-114}
        stroke="var(--map-ink)"
        strokeWidth={3}
      />
      <FlagCloth id={id} color={color} />
    </g>
  );
}

export default function WorldMap({
  campaign,
  chapter,
  selected,
  onSelect,
}: {
  campaign: CampaignProgressV2;
  /** Chương đang xem: các điểm của chương sáng, điểm khác giảm sáng. */
  chapter: ChapterContent;
  selected: StrongholdId | null;
  onSelect: (id: StrongholdId) => void;
}) {
  // Số px thật của một đơn vị bản đồ (tranh vừa khung, giữ tỉ lệ): để biết chữ trong SVG cao bao nhiêu px.
  const svgRef = useRef<SVGSVGElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const [pxPerUnit, setPxPerUnit] = useState(0);
  const [view, setView] = useState<ViewBox>(FULL_VIEW);
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      // Từ 1280px khung bản đồ cao cố định: tranh tràn kín khung. Màn hẹp: bản đồ cao theo tranh, giữ trọn tranh.
      const v = fit && r.height > 0 ? coverView(r.width / r.height) : FULL_VIEW;
      setView((old) => (old.every((n, i) => Math.abs(n - (v[i] ?? 0)) < 0.5) ? old : v));
      setPxPerUnit(Math.min(r.width / v[2], (r.height || r.width * (v[3] / v[2])) / v[3]));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);
  const [vx, vy, vw, vh] = view;
  const beyondArt = vx < -0.5 || vy < -0.5 || vx + vw > W + 0.5 || vy + vh > H + 0.5;
  // Chữ nhãn phải ≥ 13px thật; bản đồ nhỏ hơn mức đó thì ẩn nhãn (danh sách cứ điểm bên dưới thay thế).
  const showLabels = pxPerUnit * PLACE_FONT >= MIN_LABEL_PX - 0.2;
  const [artFailed, setArtFailed] = useState(false);
  // Điện thoại (Shan 16/12/2026, gọn bớt): danh sách cứ điểm thu lại, bấm tiêu đề để mở; chọn trên bản đồ vẫn được.
  const phone = useMediaQuery(PHONE_QUERY);
  const { play: playSound } = useAudio();
  const pick = (id: StrongholdId) => {
    playSound("atlas.select");
    onSelect(id);
  };
  const status = missionStatusMap(campaign);
  // Mở thêm nhiệm vụ so với lần xem bản đồ trước (kể cả sau khi đánh xong quay lại) thì báo tiếng; lần đầu chỉ ghi nhớ.
  const unlocked = unlockedMissionCount(status);
  useEffect(() => {
    let seen: number | null = null;
    try {
      const raw = window.localStorage.getItem(UNLOCK_SEEN_KEY);
      seen = raw === null ? null : Number(raw);
      window.localStorage.setItem(UNLOCK_SEEN_KEY, String(unlocked));
    } catch {
      return;
    }
    if (seen !== null && Number.isFinite(seen) && unlocked > seen) playSound("atlas.unlock");
  }, [unlocked, playSound]);
  const inChapter = new Set(chapterStrongholds(chapter.missions));

  const label = (s: WorldStronghold) => {
    const st = strongholdState(s, campaign.factions);
    const open = strongholdHasOpenMission(s, status);
    return `${s.place}, ${strongholdLeader(s)}, ${STATE_TEXT[st]}, ${s.missions.length} nhiệm vụ${open ? ", có nhiệm vụ đang mở" : ""}`;
  };

  return (
    <figure className="campaign-map atlas-frame flex flex-col self-start overflow-hidden xl:h-full xl:min-h-0 xl:self-stretch">
      <AtlasCorners />
      <RotateHint />
      <div ref={viewportRef} className="map-viewport relative xl:min-h-0 xl:flex-1">
        <svg
          ref={svgRef}
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          className="block h-auto w-full select-none xl:h-full"
          role="group"
          tabIndex={0}
          aria-label="Bản đồ Sử ký: Hoa Lư và 12 cứ điểm sứ quân. Tab để đi qua từng cứ điểm, Enter để chọn."
          aria-describedby="world-map-legend"
        >
          <defs>
            <pattern
              id="world-waves"
              width="44"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0,16 Q11,4 22,16 T44,16"
                fill="none"
                stroke="var(--map-sea-ink)"
                strokeWidth="2"
              />
            </pattern>
            <pattern
              id="world-grain"
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(30)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="14"
                stroke="var(--map-ink)"
                strokeWidth="0.7"
                opacity="0.16"
              />
            </pattern>
            <radialGradient id="world-vignette" cx="50%" cy="50%" r="72%">
              <stop offset="62%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#3b2410" stopOpacity="0.5" />
            </radialGradient>
            <filter
              id="world-glow"
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>

          {beyondArt && !artFailed && (
            <image
              href={WORLD_ART}
              x={vx}
              y={vy}
              width={vw}
              height={vh}
              preserveAspectRatio="xMidYMid slice"
              opacity={0.55}
              aria-hidden
            />
          )}
          <PaperBackground />
          {!artFailed && (
            <image
              href={WORLD_ART}
              width={W}
              height={H}
              preserveAspectRatio="xMidYMid slice"
              onError={() => setArtFailed(true)}
            />
          )}
          {showLabels && (
            <text
              x={1510}
              y={520}
              textAnchor="end"
              className="map-label-sea"
              aria-hidden
            >
              Biển Đông
            </text>
          )}

          {PLACED_STRONGHOLDS.map((s) => {
            const [x, y] = s.at!;
            const st = strongholdState(s, campaign.factions);
            const g = strongholdGlyph(s, strongholdLeader(s));
            const lit = inChapter.has(s.id);
            const open = strongholdHasOpenMission(s, status);
            const isSelected = s.id === selected;
            const text = label(s);
            return (
              <g
                key={s.id}
                role="button"
                tabIndex={0}
                aria-label={text}
                aria-pressed={isSelected}
                className="map-stage cursor-pointer"
                opacity={lit || isSelected ? 1 : 0.72}
                onClick={() => pick(s.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    pick(s.id);
                  }
                }}
              >
                <title>{text}</title>
                {/* Vùng bấm phủ cả cờ, thành và tên đất. */}
                <rect
                  x={Math.min(g.flag[0], g.label[0], g.city[0]) - 6}
                  y={g.flag[1] - 10}
                  width={
                    Math.max(g.flag[2], g.label[2], g.city[2]) -
                    Math.min(g.flag[0], g.label[0], g.city[0]) +
                    12
                  }
                  height={g.city[3] - g.flag[1] + 16}
                  fill="transparent"
                />
                {isSelected && (
                  <ellipse
                    cx={x}
                    cy={y - 40 * g.scale}
                    rx={80 * g.scale}
                    ry={95 * g.scale}
                    fill="#f2c14e"
                    opacity={0.4}
                    filter="url(#world-glow)"
                  />
                )}
                {open && (
                  <circle
                    cx={x}
                    cy={y}
                    r={52 * g.scale}
                    className="map-pulse"
                    fill="none"
                    stroke="#a8322b"
                    strokeWidth={4}
                  />
                )}
                {artFailed && (
                  <g transform={`translate(${x},${y})`}>
                    <City k={g.scale} />
                  </g>
                )}
                <g transform={`translate(${g.pole[0]},${g.pole[1]})`}>
                  <Banner k={g.scale} id={s.id} color={STATE_COLOR[st]} />
                </g>
                {showLabels && (
                  <>
                    <rect
                      x={g.label[0]}
                      y={g.label[1]}
                      width={g.label[2] - g.label[0]}
                      height={g.label[3] - g.label[1]}
                      rx={8}
                      className={
                        isSelected
                          ? "map-label map-label-selected"
                          : "map-label"
                      }
                    />
                    <text
                      x={g.labelX}
                      y={g.label[1] + PLACE_FONT + 2}
                      textAnchor={g.anchor}
                      fontSize={PLACE_FONT}
                      fontWeight={800}
                    >
                      {s.place}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          <rect
            x={vx}
            y={vy}
            width={vw}
            height={vh}
            fill="url(#world-vignette)"
            pointerEvents="none"
          />
          <g transform={`translate(${vx + vw - 96},${vy + 110})`} aria-hidden>
            <circle
              r={50}
              fill="var(--map-paper)"
              stroke="var(--map-ink)"
              strokeWidth={2.4}
            />
            <path d="M0,-42 L11,0 L0,42 L-11,0 Z" fill="var(--map-ink)" />
            <path d="M0,-42 L11,0 L0,0 Z" fill="#a8322b" />
            {showLabels && (
              <text y={-58} textAnchor="middle" fontSize={30} fontWeight={700}>
                B
              </text>
            )}
          </g>
        </svg>
        {/* Chú giải màu cờ: màn hẹp nằm dưới bản đồ; từ 1280px nổi ở góc dưới trái (vùng núi, không có cứ điểm) để bản đồ tràn khung
            (Shan 29/11/2026). Bình Kiều không cắm cờ, chọn ở danh sách cứ điểm (màn hẹp) hoặc trong nhiệm vụ chương. */}
        <div
          id="world-map-legend"
          className="world-strip map-legend flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-3 py-2 text-caption xl:absolute xl:left-3 xl:bottom-3 xl:grid xl:grid-cols-1 xl:gap-y-0.5 xl:rounded-lg xl:border xl:px-2.5 xl:py-1.5"
        >
          {(Object.keys(STATE_COLOR) as StrongholdState[]).map((st) => (
            <span key={st} className="flex items-center gap-1">
              <span
                aria-hidden
                className="inline-block h-3 w-2.5 rounded-lg"
                style={{ background: STATE_COLOR[st] }}
              />
              {STATE_TEXT[st]}
            </span>
          ))}
          <span className="basis-full opacity-75 max-sm:hidden xl:hidden">
            Màu cờ theo thế cục đã ghi trong hồ sơ của bạn. Vị trí là bố cục
            minh họa để định hướng, không phải tọa độ chiến trường.
          </span>
        </div>
      </div>

      {/* Màn hẹp (dưới 1280px): bản đồ nhỏ nên chọn cứ điểm từ danh sách, không cần chạm trúng lá cờ (cờ chỉ rộng 30–60px). Máy tính rộng thì bỏ danh sách, danh sách 13 cứ điểm nằm trong Hướng dẫn (Shan 28/11/2026).
          Mở sẵn vì đây là cách chọn chính khi màn hẹp; cứ điểm của chương đang xem lên đầu, cứ điểm có nhiệm vụ đang mở có chấm. */}
      <details
        open={!phone}
        className="world-strip border-t px-3 py-2 text-sm xl:hidden"
      >
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          Danh sách cứ điểm ({WORLD_STRONGHOLDS.length})
        </summary>
        <ul className="grid grid-cols-2 gap-1.5 pb-1 xl:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
          {[...WORLD_STRONGHOLDS]
            .sort(
              (x, y) =>
                Number(inChapter.has(y.id)) - Number(inChapter.has(x.id)),
            )
            .map((s) => {
              const state = strongholdState(s, campaign.factions);
              const open = strongholdHasOpenMission(s, status);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={s.id === selected}
                    aria-label={label(s)}
                    onClick={() => pick(s.id)}
                    className={`map-chip relative flex min-h-11 w-full items-center gap-2 rounded-lg border px-2 py-1 text-left ${
                      s.id === selected ? "map-chip-active" : ""
                    } ${inChapter.has(s.id) || s.id === selected ? "" : "opacity-70"}`}
                  >
                    <FactionFlag
                      id={s.id}
                      color={STATE_COLOR[state]}
                      className="h-7 w-5 shrink-0"
                    />
                    <span className="min-w-0 leading-tight">
                      <span className="block font-semibold">{s.place}</span>
                      <span className="block text-caption opacity-75">
                        {strongholdLeader(s)}
                      </span>
                    </span>
                    {open && (
                      <span
                        aria-hidden
                        title="Có nhiệm vụ đang mở"
                        className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-lacquer-hi ring-2 ring-paper-hi"
                      />
                    )}
                  </button>
                </li>
              );
            })}
        </ul>
        <p className="text-caption opacity-75">
          Chấm đỏ: cứ điểm có nhiệm vụ đang mở. Cứ điểm của chương đang xem nằm
          trên cùng.
        </p>
      </details>
    </figure>
  );
}
