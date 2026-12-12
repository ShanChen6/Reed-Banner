"use client";

// Footer của màn game: chỉ ở Chiến trường và các màn thông tin (xem FOOTER_SCENES), không bao giờ trong lúc đang chơi.
// Gọn (Shan chọn hướng gọn 07/11/2026): hai cột cùng khổ với nội dung phía trên (MODE_CONTENT_WIDTH): trái là nhận diện,
// liên kết và lưu ý (căn theo đầu thư cuộn); phải là thư cuộn liên hệ, trên điện thoại thư cuộn lên trước (ContactBlock), chỉ có MỘT khối liên hệ trong cả dự án (Shan chốt 07/11/2026: để ở
// footer màn game). Liên kết ngoài đang khóa: vẫn hiện, bấm không chuyển trang (xem footerLinks.ts).

import Link from "next/link";
import { LogoMark } from "./art/logo";
import { MODE_CONTENT_WIDTH } from "@/components/game-ui";
import ContactBlock from "./ContactBlock";
import { buildLabel, footerLinks, socialLinks, type FooterLink } from "./footerLinks";
import type { Scene } from "./scene";

/** Các phân cảnh có footer. Màn đã vừa một màn hình (Cửa Hàng từ 12/12/2026) thì bỏ footer để khung cao bằng cửa sổ. */
export const FOOTER_SCENES: ReadonlySet<Scene> = new Set<Scene>(["MENU", "QUESTS", "TIERS", "COMBOS", "LEADERBOARD", "ACCOUNT"]);

const LINK =
  "inline-flex min-h-11 items-center rounded-lg px-1 hover:text-title-on-wood focus-visible:outline-2 focus-visible:outline-frame-gold-hi";

function item(l: FooterLink) {
  // Đang khóa hoặc chưa có địa chỉ: nút không làm gì (không chuyển trang, không thông báo).
  if (l.href === null)
    return (
      <button type="button" aria-disabled="true" className={`${LINK} cursor-pointer`}>
        {l.label}
      </button>
    );
  if (l.external)
    return (
      <a href={l.href} target="_blank" rel="noopener noreferrer" className={LINK}>
        {l.label}
      </a>
    );
  return (
    <Link href={l.href} className={LINK}>
      {l.label}
    </Link>
  );
}

/**
 * `compact`: màn thông tin (không phải Chiến trường). Trên điện thoại chỉ hiện một dòng liên kết nhỏ, thư cuộn và bảng
 * liên kết đầy đủ chỉ ở Chiến trường (quy tắc điện thoại 21/11/2026). Từ 640px vẫn hiện footer đầy đủ.
 */
export default function GameFooter({ compact = false }: { compact?: boolean }) {
  const links = footerLinks();
  const build = buildLabel();
  return (
    <>
    {compact && (
      <footer className="border-t border-frame-line-soft bg-wood-lo px-3 py-2 text-caption text-on-wood-soft sm:hidden">
        <nav aria-label="Liên kết" className="flex flex-wrap items-center justify-center gap-x-3">
          <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-on-wood hover:text-title-on-wood">Cờ Lau</Link>
          {links.slice(0, 3).map((l) => (
            <span key={l.label}>{item(l)}</span>
          ))}
        </nav>
      </footer>
    )}
    <footer className={`${compact ? "max-sm:hidden " : ""}border-t border-frame-line-soft bg-wood-lo px-4 py-6 text-caption text-on-wood-soft sm:px-6`}>
      <div className={`mx-auto grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)] lg:items-start lg:gap-12 ${MODE_CONTENT_WIDTH}`}>
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:pt-6">
          {/* Bấm logo hoặc tên về trang chủ (/). */}
          <Link href="/" title="Về trang chủ" className="flex w-fit items-center gap-4 rounded-lg hover:[&_p:first-child]:text-title-on-wood focus-visible:outline-2 focus-visible:outline-frame-gold-hi">
            <LogoMark className="size-14" />
            <div>
              <p className="font-serif text-2xl font-bold text-on-wood">Cờ Lau</p>
              <p className="mt-0.5 text-base">Trò chơi nhỏ thuộc ShanVerse</p>
            </div>
          </Link>
          <nav aria-label="Liên kết" className="border-y border-frame-line-soft py-3">
            <ul className="-mx-1 grid grid-cols-2 gap-x-4 text-base sm:grid-cols-3">
              {links.map((l) => (
                <li key={l.label}>{item(l)}</li>
              ))}
            </ul>
          </nav>
          <p className="max-w-md leading-relaxed">
            Bối cảnh và tên nhân vật lịch sử là lịch sử chung; tính cách, kỹ năng và lời thoại trong game là hư cấu.
            {build && <span className="whitespace-nowrap">, bản {build}</span>}
          </p>
        </div>
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <ContactBlock links={socialLinks()} />
        </div>
      </div>
    </footer>
    </>
  );
}
