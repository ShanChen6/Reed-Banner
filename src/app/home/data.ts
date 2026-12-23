// Nội dung chữ của trang giới thiệu, rút từ docs/ (01-gameplay, 03-characters). Số liệu trận lấy thẳng từ src/core để không lệch.

import type { Element, Profession, TileKind } from "@/core";

/** Tính cách và hiệu ứng hay dùng theo docs/01-gameplay/nguyen-to.md mục 2. */
export const ELEMENT_TRAIT: Record<Element, { readonly role: string; readonly tags: readonly string[] }> = {
  kim: { role: "Đánh chắc, xuyên giáp", tags: ["Thủ−", "Bỏ qua Thủ", "Xuyên Khiên"] },
  moc: { role: "Đánh dai, hồi máu", tags: ["Hồi phục", "Hồi máu", "Phá ô"] },
  thuy: { role: "Khống chế", tags: ["Đóng băng", "Tẩy hiệu ứng"] },
  hoa: { role: "Sát thương lớn, thủ yếu", tags: ["Thiêu đốt", "Công+"] },
  tho: { role: "Trụ lâu, chịu đòn", tags: ["Khiên", "Phản đòn", "Thủ+"] },
  loi: { role: "Đánh nhanh, phá nhịp", tags: ["Trừ năng lượng", "Câm lặng"] },
  phong: { role: "Linh hoạt, điều khiển bàn cờ", tags: ["Lốc xoáy", "Xua tan", "Công−"] },
};

/** Ô ghép được cho gì, theo docs/01-gameplay/tai-nguyen-cong-thuc.md. */
export const TILE_GIVES: Record<TileKind, string> = {
  kiem: "Sát thương lên đối thủ",
  amDuong: "Năng lượng để tung kỹ năng",
  banhChung: "Lương thực, giữ sĩ khí cả đội",
  tim: "Hồi máu",
  vang: "Vàng cuối trận",
  sach: "Kinh nghiệm",
  trong: "Nộ của thủ lĩnh",
};

/** Nội tại nghề, docs/03-characters/ky-nang/mo-hinh-nhan-vat.md mục 4.1. */
export const PROFESSION_PERK: Record<Profession, string> = {
  xaThu: "Chuẩn bị công kích khi đồng đội phá giáp hoặc xua tan",
  satThu: "Chuẩn bị công kích khi đồng đội khống chế",
  tuongSi: "Ghép từ bốn kiếm: +30% sát thương",
  phapSu: "Năng lượng từ âm dương ×1,5",
  binhLinh: "Lương tụt chậm, sĩ khí cao thì thêm Thủ",
  ySu: "Hồi máu ×1,5, hồi tràn thành Khiên",
  muuSi: "Ghép vàng rút năng lượng đối thủ",
  quanSu: "Ghép sách giảm Công đối thủ",
};

/** Vai trò từng nghề trên trang giới thiệu, theo bảng vai trò ở docs/03-characters/danh-sach-nhan-vat.md mục 13. */
export const PROFESSION_ROLE: Record<Profession, string> = {
  tuongSi: "Dồn sát thương một mục tiêu, kết liễu",
  phapSu: "Sát thương lan cả đội địch",
  binhLinh: "Chịu đòn, khiêu khích, che đội",
  ySu: "Hồi máu, giải hiệu ứng xấu",
  muuSi: "Rút năng lượng, Câm lặng, cắt lương",
  quanSu: "Tăng đội mình, giảm đối thủ",
  xaThu: "Phá giáp, sát thương đều",
  satThu: "Kết liễu mục tiêu yếu máu",
};

/**
 * Chuỗi Hợp Kích thật của đội mặc định (Đinh Bộ Lĩnh Mộc · Tướng sĩ, Hà Vân, Mai Thanh) cho bước 3 ở Cẩm nang, lấy từ
 * `bestChains` của trang Hợp Kích; tests/game/landing.test.ts giữ cho chuỗi này còn đúng luật khi bộ máy đổi.
 */
export const LANDING_CHAIN = [
  { who: "dinhBoLinh", name: "Đinh Bộ Lĩnh", what: "dùng Trảm kích", note: "kỹ năng gây mất máu", passive: null, skill: "role_tramKich" },
  { who: "haVan", name: "Hà Vân", what: "Hỏa phá", note: "giảm Thủ mục tiêu", passive: "hoa2", skill: null },
  { who: "haVan", name: "Hà Vân", what: "Hỏa truy", note: "phá giáp, đánh thêm", passive: "hoa1", skill: null },
  { who: "dinhBoLinh", name: "Đinh Bộ Lĩnh", what: "Mộc sinh", note: "hồi máu người yếu nhất", passive: "moc1", skill: null },
] as const;

export const FAQ: readonly { readonly q: string; readonly a: string }[] = [
  {
    q: "Tôi có thể chơi Cờ Lau trên những thiết bị nào?",
    a: "Ngay trên trình duyệt, không cần cài đặt. Máy tính dùng chuột hoặc bàn phím; điện thoại vuốt để đổi ô, cầm dọc hay xoay ngang đều được.",
  },
  {
    q: "Chơi Cờ Lau có mất phí không?",
    a: "Không. Cờ Lau miễn phí. Bạn chơi ngay với thân phận lữ khách, tiến trình gắn với trình duyệt; trình danh hoặc ghi danh để giữ tiến trình trên mọi máy.",
  },
  {
    q: "Nếu đổi ô sai nước, tôi có bị phạt không?",
    a: "Không. Nước đổi không tạo bộ ghép chỉ bị trả lại. Trong trận chính thức mỗi lượt có ba mươi giây, hết giờ thì mất lượt.",
  },
  {
    q: "Ai là đối thủ của tôi trong các trận đấu?",
    a: "Tianwu, AI của Cờ Lau, điều khiển phe đối thủ. Tianwu chỉ biết đúng những gì bạn thấy trên bàn và chịu cùng một luật.",
  },
  {
    q: "Các nhân vật trong Cờ Lau có thật trong lịch sử không?",
    a: "Bối cảnh Loạn mười hai sứ quân và tên các nhân vật lịch sử là lịch sử chung. Tính cách, kỹ năng và lời thoại gán cho họ là hư cấu; các đồng đội đi cùng Đinh Bộ Lĩnh là nhân vật hư cấu.",
  },
  {
    q: "Cờ Lau hiện có những chế độ chơi nào?",
    a: "Chiến trận: Thao Luyện không cần mạng, Bình Loạn dẹp mười hai sứ quân kèm Tái đấu sứ quân, Giao Tranh trực tuyến, Tháp Thí Luyện, Tháp Thiên Mệnh, Trấn Ải, Nhật Lệnh, Quần Hùng và Viễn Chinh. Binh pháp và giải đố: Trận Đồ, Khai Lộ, Do Thám, Sử Lộ, Tầm Tướng Ký. Thêm nhiệm vụ, điểm danh và bảng công trạng. Vào chế độ nào cũng có màn Hướng dẫn trước.",
  },
];
