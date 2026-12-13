"use client";

// Thẻ quẻ lật ra giữa bàn khi có người rút quẻ (Shan 14/12/2026 gửi tranh 18 quẻ và mặt sau). Tranh không có chữ hay viền;
// khung, tên quẻ và lời quẻ do game vẽ. Quẻ lành viền vàng đồng, quẻ dữ viền son sẫm để liếc là biết.

import { OMENS, type Omen } from "@/core/dien-trang-ky";
import { cn } from "@/lib/cn";

/** Đổi số này khi tranh thẻ đổi nội dung, để trình duyệt không giữ tranh cũ. */
const ART_V = 1;
export const OMEN_BACK = `/art/dien-trang-ky/omens/mat-sau.webp?v=${ART_V}`;
const art = (id: string) => `/art/dien-trang-ky/omens/${id}.webp?v=${ART_V}`;

/** Quẻ dữ: mất tiền, bị giam, lùi bước, thiên tai. Gọi đò sông Đáy không lành không dữ. */
function tone(o: Omen): "good" | "bad" | "plain" {
  const e = o.effect;
  switch (e.k) {
    case "lose":
    case "loseRate":
    case "repair":
    case "payEach":
    case "jail":
    case "disaster":
      return "bad";
    case "step":
      return e.by < 0 ? "bad" : "good";
    case "goto":
      return e.tile === 0 ? "good" : "plain";
    default:
      return "good";
  }
}

export function OmenCard({ id, who, className }: { id: string; who?: string; className?: string }) {
  const omen = OMENS.find((o) => o.id === id);
  if (!omen) return null;
  const t = tone(omen);
  return (
    <figure className={cn("dtk-omen", className)} data-tone={t} role="status" aria-live="polite" aria-label={`${who ? `${who} rút quẻ: ` : "Quẻ: "}${omen.title}. ${omen.text}`}>
      <div className="dtk-omen__flip">
        <div className="dtk-omen__face dtk-omen__back" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh 512px */}
          <img src={OMEN_BACK} alt="" draggable={false} />
        </div>
        <div className="dtk-omen__face dtk-omen__front" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh 512px */}
          <img src={art(omen.id)} alt="" draggable={false} />
          <figcaption>
            {who && <span className="dtk-omen__who">{who} rút quẻ</span>}
            <strong>{omen.title}</strong>
            <span>{omen.text}</span>
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
