"use client";

// Quầy Vật phẩm của Cửa Hàng (Shan 15/12/2026): lưới ô như Kho đồ, bấm một ô mở hộp chi tiết (mô tả, đang có, nút mua
// theo gói). Danh mục ở ../items/catalog.ts; lương còn ghi tinh thần theo mức lương (moraleOf, MORALE_DAMAGE của @/core).
// Bó Tầm Tướng Ký (7 đơn vị nguyên tố, giá tăng dần trong tuần) mua qua API Tầm Tướng Ký, chỉ hiện khi chế độ đang mở.

import { useEffect, useState } from "react";
import { MORALE_DAMAGE, moraleOf, type Morale, type Profile, type ProfileAction } from "@/core";
import { TTK_BUNDLE_UNITS, TTK_SHOP_PRICE_MAX, TTK_SHOP_STEP } from "@/core/tam-tuong-ky";
import { FrameDialog } from "@/components/game-ui";
import { Button, Select } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ItemIcon, type ItemArtId } from "../art/items";
import { ITEMS, TTK_TICKET_ITEM, type ItemDef } from "../items/catalog";
import { buyBundleApi, ERROR_TEXT as TTK_ERROR, fetchRanked, newRequestId, type TtkRankedView } from "../tam-tuong-ky/client";
import { SceneLink } from "../SceneContext";
import { ShopCell, ShopGrid } from "./ShopGrid";

const MORALE_NAME: Record<Morale, string> = { eager: "Hăng hái", normal: "Bình thường", hungry: "Đói", starving: "Cạn lương" };

const damageText = (m: Morale) => {
  const pct = Math.round((MORALE_DAMAGE[m] - 1) * 100);
  return pct === 0 ? "sát thương giữ nguyên" : `sát thương ${pct > 0 ? "+" : ""}${pct}%`;
};

/** Loại hàng cho ô lọc: hàng dùng ngoài trận (lương, đá, sách) và hàng chế độ (gói nguyên tố Tầm Tướng Ký). */
type Kind = "all" | "camp" | "mode";

type Entry = { readonly kind: "item"; readonly id: ItemArtId; readonly item: ItemDef } | { readonly kind: "ttk"; readonly id: "ttkBundle" };

export default function ItemsStore({
  profile,
  busy,
  onAction,
  onGold,
}: {
  profile: Profile;
  busy: boolean;
  onAction: (a: ProfileAction) => void;
  /** Bó Tầm Tướng Ký trừ vàng ở server: báo số vàng mới để thanh vàng cập nhật. */
  onGold: (gold: number) => void;
}) {
  const [kind, setKind] = useState<Kind>("all");
  const [open, setOpen] = useState<ItemArtId | null>(null);
  const [ttk, setTtk] = useState<TtkRankedView | null>(null);

  // Chế độ tắt hoặc chưa đăng nhập thì API trả lỗi: ô gói không hiện.
  useEffect(() => {
    let live = true;
    void fetchRanked().then((r) => {
      if (live && r.ok) setTtk(r.view);
    });
    return () => {
      live = false;
    };
  }, []);

  const entries: Entry[] = [
    ...ITEMS.map((item): Entry => ({ kind: "item", id: item.id, item })),
    ...(ttk ? [{ kind: "ttk", id: "ttkBundle" } as const] : []),
    // Phiếu Tầm Tướng Ký không bán: ô chỉ cho xem số đang có và cách nhận (Shan 23/12/2026).
    ...(profile.tamTuongKy ? [{ kind: "item", id: "ttkTicket", item: TTK_TICKET_ITEM } as const] : []),
  ].filter((e) => kind === "all" || (kind === "mode") === (e.kind === "ttk" || e.id === "ttkTicket"));
  const current = entries.find((e) => e.id === open) ?? null;

  return (
    <section aria-label="Vật phẩm" className="flex flex-col gap-3 text-sm xl:min-h-0 xl:flex-1">
      <div className="ui-filter-sticky flex flex-wrap items-center gap-2" role="group" aria-label="Lọc hàng">
        <span className="text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase">Lọc</span>
        <Select uiSize="sm" aria-label="Loại vật phẩm" active={kind !== "all"} value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
          <option value="all">Mọi vật phẩm</option>
          <option value="camp">Quân nhu (lương, đá, sách)</option>
          <option value="mode">Hàng chế độ</option>
        </Select>
      </div>
      <ShopGrid
        items={entries}
        keyOf={(e) => e.id}
        label="Vật phẩm bày bán"
        pageLabel="Trang vật phẩm"
        renderCell={(e) => {
          if (e.kind === "ttk")
            return (
              <ShopCell
                label={`Gói nguyên tố Tầm Tướng Ký, ${ttk?.shop.price ?? 0} vàng, đang có ${ttk?.units ?? 0} đơn vị`}
                selected={open === e.id}
                onClick={() => setOpen(e.id)}
                icon={<ItemIcon id="ttkBundle" className="size-full" />}
                count={`×${ttk?.units ?? 0}`}
              />
            );
          const n = e.item.have(profile);
          return (
            <ShopCell
              label={e.item.buy ? `${e.item.name}, ${e.item.price} vàng một ${e.item.unit}, đang có ${n}` : `${e.item.name}, không bán, đang có ${n}`}
              selected={open === e.id}
              onClick={() => setOpen(e.id)}
              icon={<ItemIcon id={e.id} className="size-full" />}
              count={`×${n}`}
            />
          );
        }}
      />
      <FrameDialog
        narrow
        open={current !== null}
        title={current?.kind === "ttk" ? "Gói nguyên tố Tầm Tướng Ký" : (current?.item.name ?? "")}
        onClose={() => setOpen(null)}
      >
        {current?.kind === "item" && <ItemDetail item={current.item} profile={profile} busy={busy} onAction={onAction} />}
        {current?.kind === "ttk" && ttk && <BundleDetail view={ttk} gold={profile.gold} onView={(v) => { setTtk(v); onGold(v.gold); }} />}
      </FrameDialog>
    </section>
  );
}

function ItemDetail({ item, profile, busy, onAction }: { item: ItemDef; profile: Profile; busy: boolean; onAction: (a: ProfileAction) => void }) {
  const have = item.have(profile);
  const buy = item.buy;
  if (!buy)
    return (
      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-center gap-3">
          <ItemIcon id={item.id} className="size-20 shrink-0" />
          <p className="text-on-wood tabular-nums">
            Không bán ở Cửa Hàng
            <br />
            <span className="text-caption text-on-wood-soft">
              Đang có <b className="text-on-wood">{have}</b>/{item.max} {item.unit}
            </span>
          </p>
        </div>
        <p className="text-on-wood-soft">{item.text}</p>
        <p className="text-caption text-on-wood-soft">
          Dùng ở <SceneLink scene="TAM_TUONG_KY" className="ui-link text-frame-gold underline underline-offset-2">Tầm Tướng Ký</SceneLink>.
        </p>
      </div>
    );
  const room = item.max - have;
  const affordable = Math.floor(profile.gold / item.price);
  // Gói mua: 1, 10 và vừa đầy (lương) — bỏ gói trùng hoặc vượt chỗ trống.
  const packs = [1, 10, ...(item.id === "food" ? [room] : [])].filter((n, i, a) => n > 0 && n <= room && a.indexOf(n) === i);
  const morale = item.id === "food" ? moraleOf(have) : null;
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center gap-3">
        <ItemIcon id={item.id} className="size-20 shrink-0" />
        <p className="text-on-wood tabular-nums">
          {item.price} vàng / {item.unit}
          <br />
          <span className="text-caption text-on-wood-soft">
            Đang có <b className="text-on-wood">{have}</b>
            {item.id === "food" && `/${item.max}`}
          </span>
        </p>
      </div>
      <p className="text-on-wood-soft">{item.text}</p>
      <p className="text-caption text-on-wood-soft">Dùng ở: {item.use}</p>
      {morale && (
        <p className={cn("text-caption", morale === "eager" ? "text-frame-gold" : morale === "normal" ? "text-on-wood-soft" : "text-danger")}>
          {MORALE_NAME[morale]}, {damageText(morale)}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        {room <= 0 ? (
          <span className="col-span-2 text-caption text-on-wood-soft">Đã đầy.</span>
        ) : (
          packs.map((n) => (
            <Button
              key={n}
              type="button"
              variant={n === 1 ? "primary" : "secondary"}
              disabled={busy || affordable < n}
              title={affordable < n ? `Cần ${n * item.price} vàng` : undefined}
              aria-label={`Mua ${n} ${item.unit} ${item.name}, ${n * item.price} vàng`}
              onClick={() => onAction(buy(n))}
              className="tabular-nums"
            >
              {item.id === "food" && n === room && n > 10 ? "Đầy" : `Mua ${n}`} – {n * item.price}
            </Button>
          ))
        )}
      </div>
    </div>
  );
}

function BundleDetail({ view, gold, onView }: { view: TtkRankedView; gold: number; onView: (v: TtkRankedView) => void }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const price = view.shop.price;
  const buy = () => {
    setBusy(true);
    setNote(null);
    void buyBundleApi(newRequestId()).then((r) => {
      setBusy(false);
      if (r.view) onView(r.view);
      setNote(r.ok ? `Đã mua 1 gói: +${TTK_BUNDLE_UNITS} vào túi nguyên tố.` : (TTK_ERROR[r.error] ?? TTK_ERROR.network ?? "Chưa mua được."));
    });
  };
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center gap-3">
        <ItemIcon id="ttkBundle" className="size-20 shrink-0" />
        <p className="text-on-wood tabular-nums">
          {price} vàng / gói
          <br />
          <span className="text-caption text-on-wood-soft">
            Đang có <b className="text-on-wood">{view.units}</b> đơn vị, tuần này đã mua {view.shop.bought} gói
          </span>
        </p>
      </div>
      <p className="text-on-wood-soft">
        Mỗi gói {TTK_BUNDLE_UNITS} đơn vị nguyên tố tự chọn để ghép ở Tầm Tướng Ký, Đoạt tướng. Không giới hạn số gói; giá tăng {TTK_SHOP_STEP} vàng mỗi gói, tối đa{" "}
        {TTK_SHOP_PRICE_MAX}, sang tuần về giá đầu.
      </p>
      <Button type="button" className="w-full tabular-nums" disabled={busy || gold < price} title={gold < price ? `Cần ${price} vàng` : undefined} onClick={buy}>
        Mua 1 gói – {price} vàng
      </Button>
      {note && <p role="status" className="text-caption text-on-wood-soft">{note}</p>}
      <p className="text-caption text-on-wood-soft">
        Dùng ở <SceneLink scene="TAM_TUONG_KY" className="ui-link text-frame-gold underline underline-offset-2">Tầm Tướng Ký</SceneLink>.
      </p>
    </div>
  );
}
