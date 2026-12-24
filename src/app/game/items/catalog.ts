// Danh mục vật phẩm dùng chung cho Cửa Hàng (quầy Vật phẩm) và Kho đồ (kệ Vật phẩm), Shan 19/11/2026. Số liệu đọc từ
// @/core (giá, mức chứa, kinh nghiệm mỗi cuốn); ở đây chỉ gom tên, mô tả và cách mua để hai màn hiện giống nhau.

import {
  CAMPAIGN_FOOD_MAX,
  ENHANCE_BONUS,
  ENHANCE_MAX,
  ENHANCE_MILESTONES,
  FOOD_PRICE,
  ITEM_STACK_MAX,
  SHOP_ITEM_PRICE,
  XP_BOOK_XP,
  type Profile,
  type ProfileAction,
} from "@/core";
import { TTK_MAX_TICKETS } from "@/core/tam-tuong-ky";
import type { ItemArtId } from "../art/items";

export interface ItemDef {
  readonly id: ItemArtId;
  readonly name: string;
  /** Đơn vị đếm: phần, viên, cuốn. */
  readonly unit: string;
  readonly text: string;
  /** Nơi dùng, hiện ở Kho đồ. */
  readonly use: string;
  readonly price: number;
  readonly have: (p: Profile) => number;
  readonly max: number;
  readonly buy: (amount: number) => ProfileAction;
}

export const ITEMS: readonly ItemDef[] = [
  {
    id: "food",
    name: "Lương thực",
    unit: "phần",
    text: "Mang vào trận Bình Loạn kế tiếp. Từ 70 trở lên quân Hăng hái, dưới 30 là Đói, hết lương sát thương giảm mạnh.",
    use: "Tự dùng ở trận Bình Loạn kế tiếp.",
    price: FOOD_PRICE,
    have: (p) => p.campaign.supply,
    max: CAMPAIGN_FOOD_MAX,
    buy: (amount) => ({ type: "buyFood", amount }),
  },
  {
    id: "stone",
    name: "Đá Cường Hóa",
    unit: "viên",
    text: `Cường hóa trang bị: mỗi cấp +${Math.round(ENHANCE_BONUS * 100)}% chỉ số của món, tối đa +${ENHANCE_MAX}, ${ENHANCE_MILESTONES.map((m) => `mốc +${m.level} thưởng thêm ${Math.round(m.bonus * 100)}%`).join(", ")}. Cũng nhận khi leo Tháp Thí Luyện, Tháp Thiên Mệnh.`,
    use: "Chọn một món trong Kho đồ, khung Cường hóa.",
    price: SHOP_ITEM_PRICE.stone,
    have: (p) => p.stones,
    max: ITEM_STACK_MAX,
    buy: (amount) => ({ type: "buyItem", item: "stone", amount }),
  },
  {
    id: "xpBook",
    name: "Sách kinh nghiệm",
    unit: "cuốn",
    text: `Mỗi cuốn +${XP_BOOK_XP} kinh nghiệm cho một tướng quân; lên cấp vẫn nhận điểm kỹ năng như thường.`,
    use: "Thẻ Tổng quan của tướng ở Doanh Trại.",
    price: SHOP_ITEM_PRICE.xpBook,
    have: (p) => p.xpBooks ?? 0,
    max: ITEM_STACK_MAX,
    buy: (amount) => ({ type: "buyItem", item: "xpBook", amount }),
  },
];

/**
 * Phiếu Tầm Tướng Ký (Shan 23/12/2026: có icon trong Kho đồ và Cửa Hàng, bán bằng vàng). Cũng nhận từ nhiệm vụ,
 * điểm danh, thưởng hạng. Cửa Hàng chỉ bày cho người đã vào chế độ. Số phiếu đọc từ hồ sơ Tầm Tướng Ký, chưa vào chế độ lần nào thì 0.
 */
export const TTK_TICKET_ITEM: ItemDef = {
  id: "ttkTicket",
  name: "Phiếu Tầm Tướng Ký",
  unit: "phiếu",
  text: `Mỗi lượt Hợp nguyên ở Tầm Tướng Ký tốn một phiếu, giữ tối đa ${TTK_MAX_TICKETS} phiếu. Cũng nhận khi nhận đủ nhiệm vụ ngày, nhiệm vụ tuần Thắng 15 trận, mốc điểm danh tháng và thưởng hạng.`,
  use: "Tầm Tướng Ký, Hợp nguyên.",
  price: SHOP_ITEM_PRICE.ttkTicket,
  have: (p) => p.tamTuongKy?.tickets ?? 0,
  max: TTK_MAX_TICKETS,
  buy: (amount) => ({ type: "buyItem", item: "ttkTicket", amount }),
};

/** Kệ Vật phẩm ở Kho đồ: hàng mua được và phiếu Tầm Tướng Ký. */
export const BAG_ITEMS: readonly ItemDef[] = [...ITEMS, TTK_TICKET_ITEM];
