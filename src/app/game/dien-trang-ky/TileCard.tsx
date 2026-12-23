"use client";

import type { ReactNode } from "react";
import {
  BOAT_FARE,
  FAIR_RATE,
  FESTIVAL_RATE,
  JAIL_BAIL,
  JAIL_TRIES,
  LEVEL_NAME,
  REGION_TILES,
  SCENIC_RENT,
  TILES,
  colorHex,
  colorOf,
  holdsRegion,
  rentOf,
  scenicCount,
  type DtkState,
} from "@/core/dien-trang-ky";
import { XIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { REGION_COLOR, SCENIC_COLOR, regionName } from "./Board";
import { House } from "./House";
import { money } from "./text";

const SPECIAL_HELP = {
  start: "Đi qua nhận lương vòng.",
  boat: `Trả ${BOAT_FARE} quan tiền đò để tới một ô bất kỳ.`,
  festival: "Mở hội trên một ô đất của mình: tô ô đó gấp đôi tới khi mở hội nơi khác.",
  jail: `Bị giam: mỗi lượt đổ thử, ra đôi thì ra; hoặc nộp ${JAIL_BAIL} quan chuộc ra ngay. Đổ hỏng ${JAIL_TRIES} lần thì cũng được ra.`,
  omen: "Rút một quẻ thời loạn.",
  poll: "Nộp một phần mười tiền mặt.",
  tribute: "Nộp cống theo số bậc nhà đang có.",
  market: "Được mua một ô đất trống bất kỳ theo giá gốc.",
} as const;

/** Thông tin một ô người chơi bấm xem (Shan 23/12/2026): thẻ riêng, tách khỏi xúc xắc và lệnh của lượt; bấm X hay chỗ khác để cất. */
export function TileCard({ state, tile, onClose, action, className }: { state: DtkState; tile: number; onClose: () => void; /** Nút chọn ô này (điện thoại). */ action?: ReactNode; className?: string }) {
  const t = TILES[tile]!;
  const plot = state.plots[tile];
  const ownerSeat = plot?.owner ?? null;
  const owner = ownerSeat !== null ? state.players[ownerSeat]! : null;
  const rows: [string, ReactNode][] = [];
  if (t.kind === "land" || t.kind === "scenic") {
    if (t.kind === "land") rows.push(["Dãy đất", `${regionName(t.region)}, ${REGION_TILES[t.region]!.length} ô`]);
    rows.push(["Giá đất", money(t.price)]);
    rows.push(["Chủ", owner ? owner.name : "Còn trống"]);
    if (owner && plot) {
      rows.push(["Đang có", t.kind === "scenic" ? `${scenicCount(state, ownerSeat!)} danh thắng` : `${LEVEL_NAME[plot.level]}${holdsRegion(state, tile, ownerSeat!) ? ", hùng cứ" : ""}`]);
      rows.push(["Tô hiện tại", (plot.ruin ?? 0) > 0 ? `đang sửa, còn ${plot.ruin} lượt` : money(rentOf(state, tile))]);
    }
    if (state.festival === tile) rows.push(["Hội Cờ Lau", `tô nhân ${FESTIVAL_RATE.toLocaleString("vi-VN")}`]);
    if (state.fairs?.includes(tile)) rows.push(["Lễ hội nhỏ", `tô nhân ${FAIR_RATE.toLocaleString("vi-VN")}`]);
  }
  return (
    <section data-tile-card aria-label={`Thông tin ô ${t.name}`} className={cn("ui-frame-inset flex flex-col gap-2 p-3 text-left", className)}
      style={{ borderTop: `4px solid ${t.kind === "land" ? REGION_COLOR[t.region] : t.kind === "scenic" ? SCENIC_COLOR : "var(--frame-gold)"}` }}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="flex min-w-0 items-center gap-2 font-serif text-lg font-bold text-title-on-wood">
          {owner && plot && plot.level > 0 && <House level={plot.level} element={owner.element} color={colorHex(colorOf(state, ownerSeat!))} className="size-9" />}
          <span className="min-w-0">{t.name}</span>
        </h3>
        <button type="button" onClick={onClose} aria-label="Đóng thông tin ô" title="Đóng" className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-lg text-on-wood-soft hover:text-on-wood">
          <XIcon className="size-5" />
        </button>
      </div>
      {rows.length > 0 ? (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-on-wood-soft">{k}</dt>
              <dd className="text-right font-semibold text-on-wood tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        t.kind !== "land" && t.kind !== "scenic" && <p className="text-sm text-on-wood-soft">{SPECIAL_HELP[t.kind]}</p>
      )}
      {t.kind === "scenic" && <p className="text-caption text-on-wood-soft">Không xây nhà. Giữ 1, 2, 3, 4 danh thắng thì tô mỗi nơi là {SCENIC_RENT.slice(1).join(", ")} quan.</p>}
      {action}
    </section>
  );
}
