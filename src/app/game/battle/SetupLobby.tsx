"use client";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { Select, Button, buttonVariants, choiceVariants } from "@/components/ui";
import { FrameDialog, HoverCard } from "@/components/game-ui";

// Màn chờ trước trận: xem hai đội, chọn nguyên tố, nghề, trang bị mẫu và độ khó rồi vào trận. Luôn là nền
// sơn mài tối (không theo giao diện sáng/tối) để chữ màu phẩm trang bị đọc được.

import {
  characterSkills,
  PROFESSION_COMBO,
  MAIN_SLOT_UNLOCK,
  GEAR_SETS,
  GEAR_SLOTS,
  getGearSet,
  PASSIVES,
  PROFESSIONS,
  SKILLS,
  TIERS,
  type Difficulty,
  type Element,
  type Fighter,
  type Profession,
  type Tier,
} from "@/core";
import { SceneLink } from "../SceneContext";
import { ELEMENT_TRAIT, PROFESSION_PERK } from "../../home/data";
import { GearIcon, SetEmblem } from "../art/gear";
import { CounterStar, type CounterFoe } from "../art/CounterStar";
import { ElementIcon, LeaderFlag, ProfessionIcon } from "../art/icons";
import { stageBackdropUrl } from "../art/portrait-data";
import { Portrait } from "../art/portraits";
import { ActiveSkillCard, fighterPassives, PassiveCard, passiveDef } from "./SkillDetails";
import { PassiveIcon } from "../art/passives";
import { SkillIcon } from "../art/skills";
import { DIFFICULTY_NAME, ELEMENT_NAME, PROFESSION_NAME, TIER_CLASS, TIER_COLOR_NAME } from "./labels";

export type LobbyMode = "practice" | "progress";

export interface LobbyGear {
  readonly tier: 0 | Tier;
  readonly set: string | null;
}

const chip = (on: boolean) =>
  choiceVariants({ size: "sm", className: `rounded-full${on ? " is-selected" : ""}` });

/** Ô một kỹ năng hoặc bị động trong hàng biểu tượng. */
const SKILL_CELL = "flex size-full flex-col items-center gap-1 rounded-lg border border-frame-line-soft bg-wood-inset p-1.5 text-center hover:border-frame-gold";

function Row({ title, hint, className, children }: { title: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("grid gap-1.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-3", className)}>
      <h3 className="text-sm font-bold tracking-wide text-frame-gold sm:pt-3">
        {title}
        {hint && <span className="block text-caption font-normal text-on-wood-soft">{hint}</span>}
      </h3>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Thông tin nhanh một tướng trong thế trận: chỉ số vào trận, sáu chiêu và bốn bị động (Shan 23/12/2026: xem được phó tướng trước khi đánh). */
function FighterBrief({ fighter: f }: { fighter: Fighter }) {
  const skills = (f.skills ?? []).map((id) => SKILLS[id]).filter((d) => d !== undefined);
  return (
    <div className="flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-2 p-2 text-left">
      <div className="flex items-center gap-3">
        <Portrait id={f.id} element={f.element} profession={f.profession} level={f.level} className="size-12 shrink-0" />
        <div className="min-w-0">
          <p className="truncate font-serif text-base font-bold text-title-on-wood">{f.name}</p>
          <p className="flex items-center gap-1 text-caption text-on-wood-soft">
            {f.level !== undefined && <>Cấp {f.level},</>} <ProfessionIcon profession={f.profession} className="size-4" /> {PROFESSION_NAME[f.profession]}, <ElementIcon element={f.element} className="size-4" /> {ELEMENT_NAME[f.element]}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-1.5 text-center">
        {([["Máu", f.maxHp], ["Công", f.atk], ["Thủ", f.def]] as const).map(([label, value]) => (
          <div key={label} className="rounded-lg bg-wood-inset px-2 py-1">
            <dt className="text-caption text-on-wood-soft">{label}</dt>
            <dd className="font-bold tabular-nums">{Math.round(value)}</dd>
          </div>
        ))}
      </dl>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-frame-line-soft pt-2">
        {skills.map((def) => (
          <li key={def.id} className="flex min-w-0 items-center gap-1.5"><SkillIcon def={def} className="size-7 shrink-0" /><span className="truncate">{def.name}</span></li>
        ))}
        {fighterPassives(f, f.comboPassive).map(({ passive }) => (
          <li key={passive.id} className="flex min-w-0 items-center gap-1.5 text-on-wood-soft"><PassiveIcon id={passive.id} name={passiveDef(passive).name} className="size-7 shrink-0" /><span className="truncate">{passiveDef(passive).name}</span></li>
        ))}
      </ul>
    </div>
  );
}

function TeamRow({ fighters, label, align, foes = [], action }: {
  fighters: readonly Fighter[];
  label: string;
  align: "start" | "end";
  /** Đội bên kia, để gắn ★ cho người khắc hệ. */
  foes?: readonly CounterFoe[];
  /** Nút cạnh nhãn phe (đổi phó tướng). */
  action?: React.ReactNode;
}) {
  return (
    <div className={`flex min-w-0 flex-1 flex-col items-center gap-2 ${align === "end" ? "sm:items-end" : "sm:items-start"}`}>
      <div className="flex items-center gap-3 sm:min-h-9"><span className="text-kicker text-on-wood max-sm:text-caption max-sm:tracking-wide">{label}</span>{action}</div>
      <div className={`flex gap-1.5 sm:gap-2 ${align === "end" ? "sm:flex-row-reverse" : ""}`}>
        {fighters.map((f, i) => (
          <div key={f.id} className="flex w-11 flex-col items-center gap-0.5 text-center sm:w-24 [@media(min-width:1280px)_and_(min-height:880px)]:w-32">
            <HoverCard label={`Xem ${f.name}`} content={<FighterBrief fighter={f} />} className="relative rounded-full">
              <Portrait id={f.id} element={f.element} profession={f.profession} level={f.level} className="size-11 sm:size-16 [@media(min-width:1280px)_and_(min-height:880px)]:size-24" />
              <span className="absolute -top-1 -right-1 flex" title={PROFESSION_NAME[f.profession]}>
                <ProfessionIcon profession={f.profession} className="size-4 sm:size-5" />
              </span>
              <span className="absolute -bottom-1 -left-1 flex" title={ELEMENT_NAME[f.element]}>
                <ElementIcon element={f.element} className="size-4 sm:size-5" />
              </span>
              {i === 0 && (
                <span className="absolute -left-1 -top-1" title="Thủ lĩnh">
                  <LeaderFlag className="size-5" />
                </span>
              )}
            </HoverCard>
            {/* Điện thoại hai đội đứng một hàng nên chỉ còn ảnh; tên và chỉ số xem khi chạm vào tướng. */}
            <span className="flex w-full items-center justify-center gap-0.5 text-caption font-semibold">
              <span className="truncate max-sm:sr-only">{f.name}</span>
              <CounterStar element={f.element} foes={foes} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SetupLobby({
  online,
  mode,
  onMode,
  level,
  elements,
  element,
  onElement,
  profession,
  onProfession,
  gear,
  onGear,
  difficulties,
  difficulty,
  onDifficulty,
  teams,
  pending,
  canReturn,
  onStart,
  onResume,
  onReturn,
  teamPanel,
  notice,
}: {
  online: boolean;
  mode: LobbyMode;
  onMode: (m: LobbyMode) => void;
  /** Cấp nhân vật chính theo hồ sơ (Tiến trình, Chơi online). */
  level: number;
  elements: readonly Element[];
  element: Element;
  onElement: (e: Element) => void;
  profession: Profession;
  onProfession: (p: Profession) => void;
  gear: LobbyGear;
  onGear: (g: LobbyGear) => void;
  difficulties: readonly Difficulty[];
  difficulty: Difficulty;
  onDifficulty: (d: Difficulty) => void;
  /** Hai đội theo lựa chọn hiện tại. */
  teams: readonly [readonly Fighter[], readonly Fighter[]];
  pending: boolean;
  /** Có trận chơi thử đang dở để quay lại. */
  canReturn: boolean;
  onStart: () => void;
  onResume?: () => void;
  onReturn: () => void;
  /** Khối chọn phó tướng (Giao Tranh), mở trong hộp từ nút "Đổi phó tướng". */
  teamPanel?: React.ReactNode;
  /** Lời báo khi không mở lại được trận dở. */
  notice?: string | null;
}) {
  const [picking, setPicking] = useState(false);
  const practice = mode === "practice";
  const leader = teams[0][0];
  const stage = stageBackdropUrl(element);
  return (
    <div className="lobby-fit relative mx-auto flex w-full flex-col gap-4 text-on-wood">
      {/* Banner: tranh sân khấu theo hệ đang chọn, đổi hệ là đổi nền (Shan 18/11/2026). Hai đội đứng ngay trên banner để cả
          sảnh vừa một màn hình máy tính (Shan 23/12/2026). */}
      <header className="relative isolate flex flex-col justify-center overflow-hidden rounded-lg border border-frame-line">
        {stage && (
          <>
            {/* Tranh nền trang trí, không cần tối ưu qua next/image. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={stage} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
            <div aria-hidden className="ui-mode-banner-shade absolute inset-0 -z-10" />
          </>
        )}
        <div className="flex flex-col gap-3 p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="ui-title-on-wood font-serif text-xl font-bold sm:text-2xl">Chuẩn bị xuất trận</h2>
                {teamPanel && <Button variant="secondary" size="sm" type="button" onClick={() => setPicking(true)} className="min-h-11 shrink-0 sm:hidden">Đổi phó tướng</Button>}
              </div>
              {!online && (
                <p className="mt-1 text-sm text-on-wood">
                  {practice
                    ? "Cả hai đội cấp 30, mọi kỹ năng cấp tối đa, mặc trang bị mẫu. Không lưu gì, cứ thử thoải mái."
                    : "Đội theo hồ sơ lưu trên trình duyệt này; thắng thua đều nhận kinh nghiệm, vàng và đồ rơi."}
                </p>
              )}
            </div>
            {!online && (
              <div className="flex shrink-0 flex-wrap gap-2" role="radiogroup" aria-label="Chế độ">
                {(["practice", "progress"] as const).map((m) => (
                  <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => onMode(m)} className={`${chip(mode === m)} min-h-11 backdrop-blur-sm`}>
                    {m === "practice" ? "Luyện tập, tối đa" : `Tiến trình, cấp ${level}`}
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* Thế trận: hai phe hai bên, huy hiệu VS ở giữa. */}
          <section aria-label="Thế trận" className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 sm:gap-3">
            <TeamRow fighters={teams[0]} label="Phe bạn" align="start" foes={teams[1]}
              action={teamPanel && (
                <Button variant="secondary" size="sm" type="button" onClick={() => setPicking(true)} className="min-h-9 pointer-coarse:min-h-11 max-sm:hidden">Đổi phó tướng</Button>
              )} />
            <span aria-hidden className="mx-auto grid size-8 place-items-center rounded-full border-2 border-frame-gold bg-lacquer font-serif text-sm font-bold sm:size-12 sm:text-lg text-paper-hi shadow-lg">VS</span>
            <TeamRow fighters={teams[1]} label="Đối thủ" align="end" />
          </section>
        </div>
      </header>
      {notice && <p role="status" className="ui-frame-inset rounded-lg px-3 py-2 text-sm text-on-wood">{notice}</p>}
      {teamPanel && <FrameDialog open={picking} tall title="Đổi phó tướng" onClose={() => setPicking(false)}
        footer={<>
          <span className="text-caption text-on-wood-soft max-sm:hidden">Tuyển thêm tướng hoặc xem kỹ từng người:</span>
          <SceneLink scene="SHOP" className={buttonVariants({ variant: "secondary" })}>Cửa Hàng</SceneLink>
          <SceneLink scene="PROFILE" className={buttonVariants({ variant: "secondary" })}>Doanh Trại</SceneLink>
        </>}>{teamPanel}</FrameDialog>}

      <div className="lobby-columns grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="lobby-leader" className="lobby-leader ui-frame-inset flex flex-1 flex-col gap-4 rounded-lg p-3 sm:p-4">
            <h3 id="lobby-leader" className="ui-title-on-wood font-serif text-lg font-bold max-sm:sr-only">Chủ tướng</h3>
            <Row title="Nguyên tố" className="max-[1279.98px]:hidden">
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Nguyên tố chủ tướng">
                {elements.map((e) => (
                  <button key={e} type="button" role="radio" aria-checked={element === e} onClick={() => onElement(e)} title={ELEMENT_TRAIT[e].role} className={`${chip(element === e)} min-h-11 gap-1.5`}>
                    <ElementIcon element={e} className="size-6" />
                    {ELEMENT_NAME[e]}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-caption text-on-wood-soft">
                Bị động thủ lĩnh <span className="font-semibold text-on-wood">{PASSIVES[element].name}</span>, {ELEMENT_TRAIT[element].role}
              </p>
            </Row>

            <Row title="Nghề" className="max-[1279.98px]:hidden">
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Nghề chủ tướng">
                {PROFESSIONS.map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={profession === p} onClick={() => onProfession(p)} title={PROFESSION_PERK[p]} className={`${chip(profession === p)} min-h-11 gap-1.5`}>
                    <ProfessionIcon profession={p} className="size-6" />
                    {PROFESSION_NAME[p]}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-caption text-on-wood-soft">{PROFESSION_PERK[profession]}</p>
            </Row>

            {/* Hệ, nghề chọn ở thẻ bên phải: ở đây chỉ còn lời tả của lựa chọn đang có. */}
            <dl className="flex flex-col gap-2 text-sm max-sm:hidden min-[1280px]:hidden">
              <div>
                <dt className="flex items-center gap-1.5 font-semibold text-title-on-wood"><ElementIcon element={element} className="size-5" /> {ELEMENT_NAME[element]}, {PASSIVES[element].name}</dt>
                <dd className="text-on-wood-soft">{ELEMENT_TRAIT[element].role}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 font-semibold text-title-on-wood"><ProfessionIcon profession={profession} className="size-5" /> {PROFESSION_NAME[profession]}</dt>
                <dd className="text-on-wood-soft">{PROFESSION_PERK[profession]}</dd>
              </div>
            </dl>

            <Row title="Kỹ năng">
              {/* Chỉ bày biểu tượng: rê chuột hoặc chạm vào để đọc mô tả (Shan 23/12/2026: mô tả bên dưới bị trùng). */}
              <ul className="grid grid-cols-5 gap-1.5 min-[1280px]:grid-cols-10">
                {characterSkills(profession, element).map((def) => {
                  const locked = !practice && level < MAIN_SLOT_UNLOCK[def.slot!]!;
                  return (
                    <li key={def.id}>
                      <HoverCard label={`${def.name}${locked ? `, mở ở cấp ${MAIN_SLOT_UNLOCK[def.slot!]}` : ""}`} className={`${SKILL_CELL} ${locked ? "opacity-45" : ""}`}
                        content={<ul><ActiveSkillCard def={def} /></ul>}>
                        <SkillIcon def={def} className="size-10" />
                        <span className="line-clamp-2 w-full text-caption leading-tight">{def.name}</span>
                      </HoverCard>
                    </li>
                  );
                })}
                {fighterPassives({ profession, element }, PROFESSION_COMBO[profession]).map(({ passive }) => {
                  const d = passiveDef(passive);
                  return (
                    <li key={passive.id}>
                      <HoverCard label={`Bị động ${d.name}`} className={SKILL_CELL} content={<ul><PassiveCard passive={passive} /></ul>}>
                        <PassiveIcon id={passive.id} name={d.name} className="size-10" />
                        <span className="line-clamp-2 w-full text-caption leading-tight">{d.name}</span>
                      </HoverCard>
                    </li>
                  );
                })}
              </ul>
            </Row>
          </section>

          {practice && !online && (
            <section aria-labelledby="lobby-gear" className="ui-frame-inset flex flex-col gap-3 rounded-lg p-3 sm:p-4">
              <h3 id="lobby-gear" className="ui-title-on-wood font-serif text-lg font-bold">Trang bị mẫu</h3>
              <Row title="Phẩm">
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Phẩm trang bị">
                  {([0, ...TIERS] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={gear.tier === t}
                      onClick={() => onGear({ ...gear, tier: t })}
                      className={`${chip(gear.tier === t)} ${gear.tier === t || t === 0 ? "" : TIER_CLASS[t]}`}
                    >
                      {t === 0 ? "Không" : TIER_COLOR_NAME[t]}
                    </button>
                  ))}
                </div>
              </Row>
              {gear.tier !== 0 && (
                <Row title="Bộ">
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Bộ trang bị">
                    {[null, ...GEAR_SETS.map((g) => g.id)].map((id) => (
                      <button
                        key={id ?? "none"}
                        type="button"
                        role="radio"
                        aria-checked={gear.set === id}
                        onClick={() => onGear({ ...gear, set: id })}
                        className={`${chip(gear.set === id)} inline-flex items-center gap-1`}
                      >
                        {id && <SetEmblem set={id} className="size-4" />}
                        {id ? `Bộ ${getGearSet(id)!.name}` : "Không bộ"}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-9 gap-1" aria-hidden>
                    {GEAR_SLOTS.map((slot) => (
                      <GearIcon key={slot} slot={slot} element={element} tier={gear.tier as Tier} set={gear.set ?? undefined} profession={profession} className="aspect-square size-full max-w-12" />
                    ))}
                  </div>
                </Row>
              )}
              <p className="text-caption text-on-wood-soft">Cả hai đội mặc đủ 9 món cùng hệ; đối thủ không có thưởng bộ.</p>
            </section>
          )}
        </div>

        {/* Thẻ ra trận cao bằng cột trái (Shan 23/12/2026), nút Vào trận nằm ở đáy thẻ. */}
        <aside aria-label="Ra trận" className="ui-frame-inset order-first flex flex-col gap-3 rounded-lg p-3 sm:p-4 lg:order-none">
          {leader && (
            <div className="flex items-center gap-3">
              <Portrait id={leader.id} element={leader.element} profession={leader.profession} level={leader.level} className="size-16 shrink-0" />
              <div className="min-w-0">
                <p className="text-caption text-frame-gold">Thủ lĩnh</p>
                <p className="truncate font-serif text-lg font-bold text-title-on-wood">{leader.name}</p>
                <p className="flex items-center gap-1 text-caption text-on-wood-soft">
                  <ElementIcon element={element} className="size-4" /> {ELEMENT_NAME[element]}, <ProfessionIcon profession={profession} className="size-4" /> {PROFESSION_NAME[profession]}
                </p>
              </div>
            </div>
          )}
          {/* Điện thoại, máy tính bảng (Shan 23 và 24/12/2026): nguyên tố, nghề, độ khó là ba ô thả xuống thay vì bày hết. */}
          <div className="grid grid-cols-2 gap-1.5 min-[1280px]:hidden">
            <ElementDropdown label="Nguyên tố chủ tướng" allLabel={null} showLabel elements={elements} value={element} onChange={(e) => e && onElement(e)} />
            <ProfessionDropdown label="Nghề chủ tướng" allLabel={null} showLabel value={profession} onChange={(p) => p && onProfession(p)} />
            <Select aria-label="Độ khó" value={difficulty} onChange={(e) => onDifficulty(e.target.value as Difficulty)} className="col-span-2 min-h-11 w-full text-sm">
              {difficulties.map((d) => <option key={d} value={d}>Độ khó: {DIFFICULTY_NAME[d]}</option>)}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5 max-[1279.98px]:hidden">
            <span className="text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase">Độ khó</span>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Độ khó">
              {difficulties.map((d) => (
                <button key={d} type="button" role="radio" aria-checked={difficulty === d} onClick={() => onDifficulty(d)} className={`${chip(difficulty === d)} min-h-11 justify-center`}>
                  {DIFFICULTY_NAME[d]}
                </button>
              ))}
            </div>
          </div>
          <Button variant="primary" type="button" onClick={onStart} disabled={pending} className="flex min-h-12 lg:mt-auto w-full items-center justify-center gap-2 text-lg shadow-lg transition">
            {pending ? (
              <>
                <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Đang tạo trận…
              </>
            ) : (
              "Vào trận"
            )}
          </Button>
          {canReturn && (
            <Button variant="secondary" type="button" onClick={onReturn} className="w-full">
              Quay lại trận đang đánh
            </Button>
          )}
          {onResume && (
            <Button variant="secondary" type="button" onClick={onResume} disabled={pending} className="w-full">
              Tiếp tục trận dở
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
