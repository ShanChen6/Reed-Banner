// Chỉ số gốc cấp 1: theo nghề (Đinh Bộ Lĩnh, tùy tướng của sứ quân) và riêng từng tướng kèm (Shan 24/12/2026).
// Mỗi tướng lệch Máu, Công, Thủ quanh mốc của nghề và có một tới ba chỉ số riêng theo lối đánh, tổng sức mạnh giữ ngang nhau.
// Cách đặt và bảng quy đổi: docs/03-characters/chi-so-nhan-vat.md; đổi số nào thì chạy lại `pnpm sim -- --roster`.

import type { Profession } from "../battle/rules";
import type { ExtraStats } from "../battle/state";

export interface BaseStats {
  readonly maxHp: number;
  readonly atk: number;
  readonly def: number;
}

export interface HeroStats extends BaseStats {
  readonly extras: Partial<ExtraStats>;
}

const of = (maxHp: number, atk: number, def: number, extras: Partial<ExtraStats>): HeroStats => ({ maxHp, atk, def, extras });

/** Chỉ số gốc theo nghề: Đinh Bộ Lĩnh theo nghề đang chọn, và tùy tướng AI. */
export const PROFESSION_STATS: Readonly<Record<Profession, HeroStats>> = {
  tuongSi: of(500, 55, 10, { pierce: 0.15, lifesteal: 0.04, tenacity: 0.3 }),
  phapSu: of(450, 55, 8, { pierce: 0.3, tenacity: 0.15 }),
  binhLinh: of(575, 45, 14, { healing: 0.2, tenacity: 0.4 }),
  ySu: of(475, 45, 10, { healing: 0.3, tenacity: 0.1 }),
  muuSi: of(475, 50, 10, { lifesteal: 0.06, tenacity: 0.3 }),
  quanSu: of(475, 50, 10, { pierce: 0.15, healing: 0.15 }),
  xaThu: of(475, 55, 9, { pierce: 0.3, tenacity: 0.1 }),
  satThu: of(450, 58, 8, { lifesteal: 0.08, tenacity: 0.2 }),
};

/** Chỉ số gốc riêng của từng tướng kèm. */
export const HERO_STATS: Readonly<Record<string, HeroStats>> = {
  // Tướng sĩ
  tranCuong: of(515, 53, 12, { pierce: 0.3, tenacity: 0.25 }), // Trần Cương
  lyLiet: of(440, 59, 9, { pierce: 0.1, lifesteal: 0.08 }), // Lý Liệt
  lamTung: of(435, 51, 9, { lifesteal: 0.15, healing: 0.1 }), // Lâm Tùng
  hoLang: of(500, 56, 10, { lifesteal: 0.08, tenacity: 0.35 }), // Hồ Lãng
  khaSon: of(585, 52, 13, { tenacity: 0.55 }), // Kha Sơn
  tongTan: of(440, 55, 10, { pierce: 0.25, tenacity: 0.2 }), // Tống Tấn
  huaLang: of(440, 57, 9, { pierce: 0.15, lifesteal: 0.06 }), // Hứa Lăng
  nguyenBac: of(475, 56, 11, { pierce: 0.1, tenacity: 0.5 }), // Nguyễn Bặc
  phamBachHo: of(440, 58, 10, { lifesteal: 0.15 }), // Phạm Bạch Hổ
  lyKhue: of(475, 56, 10, { pierce: 0.4 }), // Lý Khuê
  doCanhThac: of(510, 55, 13, { pierce: 0.1, tenacity: 0.45 }), // Đỗ Cảnh Thạc
  // Pháp sư
  haVan: of(390, 57, 7, { pierce: 0.2 }), // Hà Vân
  daoLam: of(485, 53, 9, { healing: 0.2, tenacity: 0.3 }), // Vi Lam
  vuLoi: of(395, 56, 8, { pierce: 0.2, tenacity: 0.2 }), // Vũ Lôi
  chuNgan: of(395, 54, 9, { pierce: 0.3, tenacity: 0.25 }), // Chu Ngân
  damThao: of(395, 51, 9, { lifesteal: 0.08, healing: 0.15 }), // Đàm Thảo
  doanNham: of(470, 52, 11, { healing: 0.1, tenacity: 0.4 }), // Doãn Nham
  lieuYen: of(420, 56, 7, { lifesteal: 0.08, tenacity: 0.3 }), // Liễu Yên
  dinhLien: of(475, 55, 9, { healing: 0.1, tenacity: 0.6 }), // Đinh Liễn
  kieuCongHan: of(390, 56, 7, { pierce: 0.2 }), // Kiều Công Hãn
  luDuong: of(400, 56, 9, { pierce: 0.15, healing: 0.2 }), // Lữ Đường
  // Binh lính
  leThach: of(675, 44, 18, { tenacity: 0.45 }), // Lê Thạch
  hoangMoc: of(595, 44, 13, { healing: 0.3, tenacity: 0.15 }), // Hoàng Mộc
  caoKien: of(625, 45, 18, { pierce: 0.2 }), // Cao Kiên
  thaiHa: of(660, 46, 15, { healing: 0.2, tenacity: 0.4 }), // Thái Hà
  truongViem: of(505, 49, 12, { lifesteal: 0.12 }), // Trương Viêm
  ongChan: of(565, 46, 15, { tenacity: 0.6 }), // Ông Chấn
  manhTuong: of(525, 48, 11, { pierce: 0.15, lifesteal: 0.06 }), // Mạnh Tường
  dinhDien: of(605, 46, 16, { tenacity: 0.5 }), // Đinh Điền
  nguyenKhoan: of(600, 42, 19, { healing: 0.1, tenacity: 0.25 }), // Nguyễn Khoan
  nguyenSieu: of(545, 47, 15, { pierce: 0.1, lifesteal: 0.08 }), // Nguyễn Siêu
  // Y sư
  maiThanh: of(540, 46, 10, { healing: 0.5, tenacity: 0.2 }), // Mai Thanh
  lucDiep: of(500, 45, 9, { healing: 0.5 }), // Lục Diệp
  bachSuong: of(510, 45, 10, { healing: 0.25, tenacity: 0.45 }), // Bạch Sương
  chauNgoc: of(480, 47, 12, { pierce: 0.2, healing: 0.25 }), // Trần Ngọc
  hongDan: of(440, 49, 10, { lifesteal: 0.06, healing: 0.2 }), // Hồng Đan
  beLien: of(525, 42, 13, { healing: 0.35 }), // Mã Liên
  tieuMinh: of(430, 47, 10, { pierce: 0.1, healing: 0.3, tenacity: 0.15 }), // Tiêu Minh
  trinhTu: of(525, 45, 11, { healing: 0.5, tenacity: 0.25 }), // Trịnh Tú
  kieuThuan: of(510, 43, 11, { healing: 0.5 }), // Kiều Thuận
  // Mưu sĩ
  toKim: of(445, 50, 11, { pierce: 0.3, tenacity: 0.2 }), // Tô Kim
  ninhHoa: of(425, 52, 9, { lifesteal: 0.12 }), // Ninh Hỏa
  quachAn: of(530, 48, 12, { healing: 0.1, tenacity: 0.5 }), // Quách Ẩn
  nhanTruc: of(400, 46, 9, { lifesteal: 0.06, healing: 0.15, tenacity: 0.15 }), // Nhan Trúc
  maNhac: of(500, 47, 13, { tenacity: 0.4 }), // Mã Nhạc
  tuKinh: of(450, 53, 9, { pierce: 0.2 }), // Từ Kinh
  buiPhieu: of(420, 49, 10, { lifesteal: 0.06, tenacity: 0.45 }), // Bùi Phiêu
  luuCo: of(445, 50, 11, { pierce: 0.2, tenacity: 0.45 }), // Lưu Cơ
  ngoXuongXi: of(440, 53, 10, { pierce: 0.35 }), // Ngô Xương Xí
  nguyenThuTiep: of(445, 49, 11, { lifesteal: 0.1, healing: 0.2 }), // Nguyễn Thủ Tiệp
  // Quân sư
  phungPhong: of(500, 50, 10, { lifesteal: 0.08, tenacity: 0.35 }), // Phùng Phong
  taThach: of(535, 48, 14, { tenacity: 0.4 }), // Tạ Thạch
  macVan: of(480, 51, 10, { pierce: 0.15, tenacity: 0.3 }), // Mạc Vân
  nghiemThiet: of(475, 51, 12, { pierce: 0.3 }), // Nghiêm Thiết
  samTue: of(450, 48, 11, { healing: 0.3 }), // Sầm Tuệ
  viTrieu: of(525, 51, 10, { healing: 0.15, tenacity: 0.45 }), // Vi Triều
  tonDiem: of(475, 54, 9, { lifesteal: 0.12 }), // Tôn Diệm
  leHoan: of(450, 53, 11, { pierce: 0.2, tenacity: 0.35 }), // Lê Hoàn
  tranLam: of(510, 48, 12, { healing: 0.3, tenacity: 0.2 }), // Trần Lãm
  ngoNhatKhanh: of(420, 52, 9, { pierce: 0.15, lifesteal: 0.1 }), // Ngô Nhật Khánh
  // Xạ thủ
  bachNoLang: of(550, 56, 11, { pierce: 0.4 }), // Đoàn Cự
  thanhLamXa: of(465, 54, 9, { lifesteal: 0.06, healing: 0.3 }), // Quản Hiên
  lamGiangPhiDiep: of(530, 58, 8, { lifesteal: 0.1, tenacity: 0.35 }), // Thái Diệp
  xichDiemLuan: of(510, 58, 9, { pierce: 0.15, tenacity: 0.25 }), // Lý Diệm
  tranSonThach: of(535, 52, 13, { tenacity: 0.4 }), // Kha Thạch
  loiMinhXa: of(485, 56, 9, { pierce: 0.3, tenacity: 0.2 }), // Lương Triệt
  tatPhongLang: of(560, 57, 9, { lifesteal: 0.1, tenacity: 0.35 }), // Giáp Yến
  // Sát thủ
  bachPhongDao: of(475, 58, 9, { pierce: 0.35 }), // Phan Quyên
  docAnh: of(400, 58, 8, { lifesteal: 0.15, healing: 0.15 }), // Nông Sâm
  hanGiangKhach: of(485, 59, 9, { lifesteal: 0.1, tenacity: 0.4 }), // Âu Thu
  xichDa: of(435, 63, 7, { lifesteal: 0.15 }), // Tiết Dạ
  diaAn: of(490, 55, 12, { pierce: 0.2 }), // Cát Tàng
  loiAnh: of(440, 60, 7, { pierce: 0.3, lifesteal: 0.06 }), // Mẫn Tuyên
  voAnh: of(455, 61, 7, { pierce: 0.15, tenacity: 0.35 }), // Liễu Thiều
  // Nhân vật đặc biệt
  minhNguyet: of(535, 50, 11, { healing: 0.2, tenacity: 0.35 }), // Minh Nguyệt
  vuPhong: of(480, 52, 9, { lifesteal: 0.08, tenacity: 0.4 }), // Trần Vũ Phong
};
