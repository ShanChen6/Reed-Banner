// Danh sách thư trong Hòm thư; chưa có thư thì báo trống, không có nút xóa.

import { MAIL_KEEP_DAYS } from "@/core";
import { Button, MailIcon } from "@/components/ui";
import { CoinGlyph } from "../header/HeaderGold";
import { periodLabel, type Letter } from "./letters";

export function MailList({ letters, seen, busy, onRead, onDeleteAll }: {
  letters: readonly Letter[];
  seen: number;
  busy: boolean;
  onRead: (id: string) => void;
  onDeleteAll: () => void;
}) {
  if (letters.length === 0)
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <MailIcon className="size-8 text-on-wood-soft" />
        <p className="font-serif font-semibold text-on-wood">Chưa có thư nào</p>
        <p className="text-sm text-on-wood-soft">Thưởng tướng quân quên nhận sẽ được doanh trại nhận thay và gửi về đây.</p>
      </div>
    );
  return (
    <>
      <p className="text-sm text-on-wood-soft">
        Thưởng tướng quân quên nhận được doanh trại nhận thay và gửi về đây. Vàng, phiếu đã cộng sẵn; đọc xong có thể xóa thư. Thư tự xóa sau {MAIL_KEEP_DAYS} ngày.
      </p>
      <ul className="flex flex-col gap-2">
        {letters.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => onRead(l.id)} className="ui-frame-inset flex w-full items-center gap-3 px-3 py-2 text-left text-on-wood hover:border-[var(--frame-bronze-hi)]">
              <MailIcon className={`size-5 shrink-0 ${l.at > seen ? "text-[var(--lacquer)]" : "text-on-wood-soft"}`} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-serif font-semibold">{l.title}</span>
                <span className="text-caption text-on-wood-soft">Gửi ngày {periodLabel(new Date(l.at + 7 * 3600_000).toISOString().slice(0, 10))}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 font-semibold tabular-nums text-frame-gold">
                <CoinGlyph className="size-5 shrink-0" />
                {l.gold}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" disabled={busy} className="min-h-11 self-end px-6" onClick={onDeleteAll}>
        Xóa hết thư
      </Button>
    </>
  );
}
