// Tiểu sử ngắn trong tab Chi tiết: ngoại hiệu (hoặc tước hiệu), phe, xuất thân, tính cách, câu nói và người liên quan
// (chỉ mức đã chốt). Tướng thường, Xạ thủ, Sát thủ là hư cấu (lore.ts); Đinh Bộ Lĩnh, tướng lịch sử và sứ quân là người có
// thật, chữ tóm theo sổ nguồn (historyLore.ts). Nhân vật chưa có tiểu sử thì không hiện gì.

import { useState } from "react";
import { FACTIONS, loreOf, relatedTo, type Element, type Profession } from "@/core";
import { FrameDialog } from "@/components/game-ui";
import { HeroArt } from "../art/HeroPickCard";
import { FLAG_ART } from "../campaign/factionMarks";

export default function Biography({
  id,
  name,
  element,
  profession,
  heroOpener,
}: {
  id: string;
  name: string;
  element: Element;
  profession: Profession;
  /** Hàm sang tướng có tên trong Quan hệ; null nếu chưa có tướng ấy (khi đó tên chỉ là chữ). */
  heroOpener?: (id: string) => (() => void) | null;
}) {
  const [open, setOpen] = useState(false);
  const lore = loreOf(id);
  if (!lore) return null;
  const faction = FACTIONS[lore.faction];
  const people = relatedTo(id);
  // Một dòng phụ thay cho các mảnh rời (Shan 22/12/2026): phe, tuổi và quê, năm mất.
  const origin = lore.age !== undefined && lore.hometown ? `khoảng ${lore.age} tuổi, ${lore.hometown}` : lore.hometown;
  const meta = [lore.factionNote, origin, lore.lifespan]
    .filter((x): x is string => !!x)
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
    .join(". ");
  const story = lore.backstory.split(/\n\n+/);
  const flag = FLAG_ART.has(lore.faction) && (
    // eslint-disable-next-line @next/next/no-img-element -- ký hiệu cờ 256px, trang trí.
    <img src={`/art/flags/co-${faction.id}.webp`} alt="" className="size-6 shrink-0 object-contain" draggable={false} />
  );
  const note = lore.historical
    ? "Nhân vật có trong sử. Tiểu sử tóm theo sử sách; nghề, nguyên tố và chiêu thức là phần sáng tác của game."
    : "Nhân vật hư cấu của game, không phải người có trong sử.";
  return (
    <section aria-label="Tiểu sử" className="barracks-inset flex flex-col gap-2 rounded-lg p-3">
      <p>
        <span className="font-serif text-lg font-bold text-title-on-wood">{lore.epithet}</span>
        {lore.epithetMeaning && <span className="text-sm text-[var(--on-wood-soft)]">, {lore.epithetMeaning}</span>}
      </p>
      <p className="flex items-start gap-2 text-sm text-[var(--on-wood-soft)]">
        {flag}
        <span>{meta}.</span>
      </p>
      <p className="leading-relaxed">{lore.intro ?? story[0]}</p>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="barracks-btn min-h-9 pointer-coarse:min-h-11 self-start rounded-lg px-3 text-sm"
      >
        Xem chi tiết
      </button>
      <p className="text-caption text-[var(--on-wood-soft)]">{note}</p>

      {/* Hộp giấy dó giữa màn (Shan 22/12/2026): đọc trọn tiểu sử, tính cách, câu nói, quan hệ. */}
      <FrameDialog open={open} title={name} reading onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-3 rounded-lg border border-frame-bronze bg-paper-card p-4 text-ink sm:p-5">
          <div className="flex items-center gap-3">
            <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-frame-bronze bg-paper-deep">
              <HeroArt id={id} element={element} profession={profession} />
            </div>
            <div className="min-w-0">
              <p className="font-serif text-xl font-bold">{lore.epithet}</p>
              {lore.epithetMeaning && <p className="text-sm text-ink-soft first-letter:uppercase">{lore.epithetMeaning}</p>}
              <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-soft">
                {flag}
                <span>{meta}.</span>
              </p>
            </div>
          </div>
          {lore.intro && <p className="font-serif text-[17px] leading-relaxed italic">{lore.intro}</p>}
          {story.map((para, i) => (
            <p key={i} className="leading-relaxed">
              {para}
            </p>
          ))}
          {lore.personality && (
            <p className="leading-relaxed">
              <span className="font-semibold">Tính cách: </span>
              {lore.personality}
            </p>
          )}
          {lore.quote && <blockquote className="border-l-2 border-frame-bronze pl-3 font-serif italic">“{lore.quote}”</blockquote>}
          {people.length > 0 && (
            <div>
              <h3 className="font-semibold">Quan hệ</h3>
              <ul className="mt-1 flex flex-wrap gap-1.5 text-sm">
                {people.map((p) => {
                  const openHero = heroOpener?.(p.id);
                  const text = <>{p.role}: <span className="font-semibold">{p.name}</span></>;
                  return (
                    <li key={p.id} className="flex items-center">
                      {openHero ? (
                        <button
                          type="button"
                          onClick={openHero}
                          className="min-h-9 pointer-coarse:min-h-11 rounded-full border border-frame-bronze bg-paper-hi px-3 hover:bg-paper"
                          title={`Xem ${p.name}`}
                        >
                          {text}
                        </button>
                      ) : (
                        <span className="px-1">{text}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <p className="text-caption text-ink-soft">{note}</p>
        </div>
      </FrameDialog>
    </section>
  );
}
