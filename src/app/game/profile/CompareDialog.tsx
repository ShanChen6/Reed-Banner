"use client";

// So sánh hai tướng (Shan 24/12/2026): bảy chỉ số cạnh nhau và hai hình chồng trên cùng biểu đồ sáu trục. "Đang có" tính cả
// cấp và trang bị; "Gốc cấp 1" để so hai người khi cấp và đồ còn chênh nhau.

import { useState } from "react";
import { companionById, EXTRA_STATS, MAIN_ID, mainCharacter, type FighterConfig, type Profile } from "@/core";
import { FrameDialog } from "@/components/game-ui";
import { Button, ChoiceChip } from "@/components/ui";
import { HeroPickDialog } from "../arena/TeamSlots";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME, EXTRA_NAME, extraText, PROFESSION_NAME } from "../battle/labels";
import { fighterOf, nameOf, rosterOf } from "./roster";
import StatRadar from "./StatRadar";

type Basis = "now" | "base";

const baseOf = (profile: Profile, id: string): FighterConfig =>
  id === MAIN_ID ? mainCharacter(profile.element, profile.profession) : companionById(id)!;

export default function CompareDialog({ profile, id, onClose }: { profile: Profile; id: string; onClose: () => void }) {
  const roster = rosterOf(profile);
  // Mở ra là có ngay người để so: đồng đội đang ra trận, không thì chủ tướng.
  const [other, setOther] = useState(() => [...profile.team, MAIN_ID, ...roster.map((r) => r.id)].find((x) => x !== id && roster.some((r) => r.id === x)) ?? null);
  const [basis, setBasis] = useState<Basis>("now");
  const [picking, setPicking] = useState(false);
  const at = (hero: string) => (basis === "now" ? fighterOf(profile, hero) : baseOf(profile, hero));
  const left = at(id);
  const right = other ? at(other) : null;

  const rows: readonly { readonly name: string; readonly of: (f: FighterConfig) => number; readonly text: (f: FighterConfig) => string }[] = [
    { name: "Máu", of: (f) => f.maxHp, text: (f) => String(f.maxHp) },
    { name: "Công", of: (f) => f.atk, text: (f) => String(f.atk) },
    { name: "Thủ", of: (f) => f.def, text: (f) => String(f.def) },
    ...EXTRA_STATS.map((stat) => ({ name: EXTRA_NAME[stat], of: (f: FighterConfig) => f.extras?.[stat] ?? 0, text: (f: FighterConfig) => extraText(stat, f) })),
  ];

  return (
    <FrameDialog open reading title="So sánh tướng" onClose={onClose}>
      {right && other ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Head fighter={left} level={basis === "now" ? left.level : 1} tone="gold" />
            <Head fighter={right} level={basis === "now" ? right.level : 1} tone="jade" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label="So theo" className="flex gap-1.5">
              <ChoiceChip selected={basis === "now"} onClick={() => setBasis("now")}>Đang có</ChoiceChip>
              <ChoiceChip selected={basis === "base"} onClick={() => setBasis("base")}>Gốc cấp 1</ChoiceChip>
            </div>
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setPicking(true)}>Đổi tướng</Button>
          </div>
          <div className="grid items-center gap-3 sm:grid-cols-2">
            <StatRadar fighter={left} other={right} />
            <table className="w-full text-[15px] tabular-nums">
              <caption className="sr-only">Chỉ số của {left.name} và {right.name}</caption>
              <thead className="sr-only">
                <tr><th scope="col">{left.name}</th><th scope="col">Chỉ số</th><th scope="col">{right.name}</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const gap = r.of(left) - r.of(right);
                  return (
                    <tr key={r.name} className="border-t border-frame-line-soft first:border-t-0">
                      <td className={`w-1/4 py-1.5 font-serif font-bold ${gap > 0 ? "text-success" : gap < 0 ? "text-on-wood-soft" : "text-title-on-wood"}`}>{r.text(left)}</td>
                      <th scope="row" className="py-1.5 text-center text-sm font-normal text-on-wood-soft">{r.name}</th>
                      <td className={`w-1/4 py-1.5 text-right font-serif font-bold ${gap < 0 ? "text-success" : gap > 0 ? "text-on-wood-soft" : "text-title-on-wood"}`}>{r.text(right)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-on-wood-soft">Chưa có tướng khác để so sánh.</p>
      )}
      <HeroPickDialog
        open={picking}
        title={`So sánh ${nameOf(id)} với`}
        label="Tướng để so sánh"
        items={roster.filter((r) => r.id !== id).map(({ id: hero, name, element, profession, level }) => ({ id: hero, name, element, profession, level }))}
        selected={other}
        onSelect={(hero) => {
          setOther(hero);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </FrameDialog>
  );
}

function Head({ fighter: f, level = 1, tone }: { fighter: FighterConfig; level?: number; tone: "gold" | "jade" }) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 rounded-lg border-2 bg-wood-inset p-2 ${tone === "gold" ? "border-frame-gold-hi" : "border-jade"}`}>
      <Portrait id={f.id} element={f.element} profession={f.profession} className="size-12 shrink-0" />
      <div className="min-w-0">
        <p className="font-serif leading-tight font-bold text-title-on-wood">{f.name}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-caption text-on-wood-soft">
          Cấp {level}
          <ProfessionIcon profession={f.profession} className="size-4" /><span className="sr-only">{PROFESSION_NAME[f.profession]}</span>
          <ElementIcon element={f.element} className="size-4" /><span className="sr-only">{ELEMENT_NAME[f.element]}</span>
        </p>
      </div>
    </div>
  );
}
