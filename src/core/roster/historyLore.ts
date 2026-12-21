// Tiểu sử nhân vật có thật: Đinh Bộ Lĩnh, 6 tướng lịch sử và 12 sứ quân. Chữ tóm theo sổ nguồn của game
// (docs/02-game-modes/campaign/history-sources.md, warlord-matrix.md, docs/02-game-modes/su-lo/nguon-su.md), không trích
// nguyên văn. Điều sử không chép (tính cách, lời nói, trận cuối) thì không viết; chỗ chỉ có truyền thuyết hoặc tổng thuật
// hiện đại thì ghi rõ. Nghề, nguyên tố, chiêu thức là lớp game, không suy ra từ đây. Không có tính cách và câu nói bịa.

import type { CharacterLore } from "./lore";

const hist = (l: Omit<CharacterLore, "historical">): CharacterLore => ({ ...l, historical: true });

export const HISTORICAL_LORE: Readonly<Record<string, CharacterLore>> = {
  dinhBoLinh: hist({
    epithet: "Vạn Thắng Vương", epithetMeaning: "danh xưng khi dẹp các sứ quân", faction: "hoaLu",
    factionNote: "Thủ lĩnh nghĩa quân Hoa Lư (cờ lau)", hometown: "người động Hoa Lư, châu Đại Hoàng", lifespan: "mất năm 979",
    backstory:
      "Con của Đinh Công Trứ, mồ côi cha từ nhỏ. Tương truyền thuở chăn trâu ở Hoa Lư, ông được bọn trẻ trong vùng tôn làm trưởng, cầm bông lau làm cờ tập trận. " +
      "Khi nhà Ngô suy và đất nước chia cho mười hai sứ quân, ông cùng con là Liễn đến nương Trần Minh Công ở Bố Hải Khẩu, được nuôi làm con và giao coi quân. " +
      "Từ đó ông lần lượt thu phục và đánh dẹp các sứ quân. Năm 968 ông lên ngôi hoàng đế, đặt quốc hiệu Đại Cồ Việt, đóng đô ở Hoa Lư. " +
      "Mùa đông năm 979 ông bị Đỗ Thích giết cùng con trưởng Đinh Liễn.",
  }),
  dinhLien: hist({
    epithet: "Nam Việt Vương", epithetMeaning: "tước phong năm 969", faction: "hoaLu",
    factionNote: "Con trưởng của Đinh Bộ Lĩnh", lifespan: "mất năm 979",
    backstory:
      "Theo cha từ những ngày đầu. Khi Nam Tấn Vương và Thiên Sách Vương nhà Ngô đánh Hoa Lư, Liễn bị giữ làm con tin, bị treo trên cây sào trước thành mà cha vẫn không chịu hàng; " +
      "quân Ngô không hạ được Hoa Lư phải rút. Sau đó ông cùng cha nương Trần Minh Công. Năm 969 ông được phong Nam Việt Vương. " +
      "Năm 978 em nhỏ Hạng Lang được lập làm thái tử; Liễn bất bình, sai người giết Hạng Lang. Mùa đông năm 979 ông bị Đỗ Thích giết cùng cha.",
  }),
  nguyenBac: hist({
    epithet: "Định Quốc công", epithetMeaning: "tước phong năm 971", faction: "hoaLu",
    factionNote: "Khai quốc công thần nhà Đinh", lifespan: "mất năm 979",
    backstory:
      "Tương truyền là bạn từ thuở cờ lau của Đinh Bộ Lĩnh ở vùng Hoa Lư, theo ông dẹp các sứ quân. Năm 971, khi định cấp bậc văn võ, ông được phong Định Quốc công. " +
      "Năm 979, sau khi Đỗ Thích giết vua, chính Nguyễn Bặc sai người bắt Đỗ Thích đem chém. Ngờ Lê Hoàn sẽ hại vua nhỏ Đinh Toàn, ông cùng Đinh Điền khởi binh, " +
      "thua trận và bị Lê Hoàn bắt chém. Sử gia Ngô Sĩ Liên bàn rằng việc họ khởi binh không phải là làm loạn.",
  }),
  dinhDien: hist({
    epithet: "Khai quốc công thần", epithetMeaning: "", faction: "hoaLu",
    factionNote: "Tướng nhà Đinh", lifespan: "mất năm 979",
    backstory:
      "Tương truyền là bạn từ thuở nhỏ của Đinh Bộ Lĩnh ở Hoa Lư và theo ông dựng nghiệp. Năm 979, sau khi vua bị hại, ông cùng Lê Hoàn rước Vệ Vương Đinh Toàn lên ngôi. " +
      "Rồi khi Lê Hoàn nhiếp chính, ông cùng Nguyễn Bặc ngờ Lê Hoàn có ý hại vua nhỏ nên khởi binh, và bị chém tại trận.",
  }),
  luuCo: hist({
    epithet: "Đô hộ phủ sĩ sư", epithetMeaning: "chức coi việc hình án, phong năm 971", faction: "hoaLu",
    factionNote: "Quan nhà Đinh",
    backstory:
      "Năm 971, khi Đinh Tiên Hoàng định cấp bậc văn võ, Lưu Cơ được giao chức Đô hộ phủ sĩ sư. Ngoài dòng này sử chép rất ít về ông; " +
      "truyền thuyết vùng Hoa Lư kể ông là một trong những người bạn theo Đinh Bộ Lĩnh từ thuở nhỏ.",
  }),
  trinhTu: hist({
    epithet: "Bạn cờ lau Hoa Lư", epithetMeaning: "", faction: "hoaLu",
    factionNote: "Người theo Đinh Bộ Lĩnh",
    backstory:
      "Chính sử gần như không chép về Trịnh Tú. Ông được biết qua truyền thuyết và nơi thờ ở vùng Hoa Lư, " +
      "kể là một trong những người bạn từ thuở nhỏ cùng Đinh Bộ Lĩnh tập trận cờ lau rồi theo ông dựng nghiệp.",
  }),
  leHoan: hist({
    epithet: "Thập đạo tướng quân", epithetMeaning: "chỉ huy quân mười đạo, phong năm 971", faction: "hoaLu",
    factionNote: "Tướng nhà Đinh, sau là vua Lê Đại Hành", hometown: "người Ái Châu (theo Toàn thư)", lifespan: "mất năm 1005",
    backstory:
      "Thuở trẻ theo phò Đinh Liễn, rồi được Đinh Bộ Lĩnh tin dùng; năm 971 được giao chức Thập đạo tướng quân. Năm 979 vua và Đinh Liễn bị hại; ông cùng Đinh Điền rước Vệ Vương Đinh Toàn sáu tuổi lên ngôi " +
      "rồi nhiếp chính, xưng Phó Vương, đánh bại Nguyễn Bặc và Đinh Điền. Năm 980, khi nhà Tống sắp sang đánh, tướng sĩ tôn ông lên ngôi; thái hậu khoác áo long cổn cho ông. " +
      "Năm 981 ông đóng cọc chặn sông, cho quân trá hàng dụ chém tướng Tống Hầu Nhân Bảo, đẩy lui quân Tống. Ông mất năm 1005.",
  }),

  tranLam: hist({
    epithet: "Trần Minh Công", epithetMeaning: "", faction: "tranLam",
    factionNote: "Sứ quân giữ Bố Hải Khẩu (nay vùng Kỳ Bố, Thái Bình)",
    backstory:
      "Một trong mười hai sứ quân sau khi nhà Ngô suy. Sử chép Đinh Bộ Lĩnh cùng con là Liễn đến nương Trần Minh Công; ông quý tài, nuôi làm con và giao cho coi quân. " +
      "Nghĩa quân Hoa Lư lớn lên từ chỗ dựa này. Thời điểm cụ thể còn chưa thống nhất.",
  }),
  phamBachHo: hist({
    epithet: "Phạm Phòng Át", epithetMeaning: "", faction: "phamBachHo",
    factionNote: "Sứ quân giữ Đằng Châu (nay vùng Kim Động, Hưng Yên)",
    backstory:
      "Một trong mười hai sứ quân. Sử chép ông đem quân về hàng Đinh Bộ Lĩnh, sau được dùng làm Thân vệ tướng quân. Chi tiết việc về hàng còn chưa rõ.",
  }),
  ngoXuongXi: hist({
    epithet: "Ngô sứ quân", epithetMeaning: "", faction: "ngoXuongXi",
    factionNote: "Sứ quân giữ Bình Kiều (nay vùng Triệu Sơn, Thanh Hóa)",
    backstory:
      "Con của Thiên Sách Vương Ngô Xương Ngập, cháu Ngô Quyền. Khi Nam Tấn Vương mất năm 965, nhà Ngô tan, ông giữ đất Bình Kiều làm một sứ quân. " +
      "Theo tổng thuật hiện đại, ông quy phục Đinh Bộ Lĩnh; chuyện khao quân để uy hiếp chỉ là truyền thuyết.",
  }),
  ngoNhatKhanh: hist({
    epithet: "Ngô Lãm Công", epithetMeaning: "", faction: "ngoNhatKhanh",
    factionNote: "Sứ quân giữ Đường Lâm (có thuyết nói Giao Thủy)",
    backstory:
      "Toàn thư chép ông là con cháu của Ngô Quyền. Theo tổng thuật hiện đại, ông quy phục Đinh Bộ Lĩnh. " +
      "Năm 980 sử chép Ngô Nhật Khánh dẫn hơn nghìn thuyền Chiêm Thành theo cửa biển định đánh Hoa Lư, nhưng gặp bão, thuyền lật đắm gần hết.",
  }),
  nguyenKhoan: hist({
    epithet: "Nguyễn Thái Bình", epithetMeaning: "", faction: "nguyenKhoan",
    factionNote: "Sứ quân giữ Tam Đái (nay vùng Vĩnh Tường, Vĩnh Phúc)",
    backstory:
      "Một trong mười hai sứ quân, giữ vùng Tam Đái. Theo tổng thuật, thế lực của ông tan rã trước Đinh Bộ Lĩnh; cách và lúc tan rã chưa rõ.",
  }),
  kieuCongHan: hist({
    epithet: "Kiều Tam Chế", epithetMeaning: "", faction: "kieuCongHan",
    factionNote: "Sứ quân giữ Phong Châu (nay vùng Bạch Hạc, Phú Thọ)",
    backstory:
      "Người họ Kiều ở Phong Châu, một trong mười hai sứ quân, giữ nơi ngã ba sông vùng trung du. Theo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp; trận đánh và cái chết cụ thể chưa được xác nhận.",
  }),
  kieuThuan: hist({
    epithet: "Kiều Lệnh Công", epithetMeaning: "", faction: "kieuThuan",
    factionNote: "Sứ quân giữ Hồi Hồ (nay vùng Cẩm Khê, Phú Thọ)",
    backstory:
      "Một trong mười hai sứ quân, giữ vùng Hồi Hồ ở miền tây. Theo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp; chi tiết trận đánh chưa rõ.",
  }),
  lyKhue: hist({
    epithet: "Lý Lãng Công", epithetMeaning: "", faction: "lyKhue",
    factionNote: "Sứ quân giữ Siêu Loại (nay vùng Thuận Thành, Bắc Ninh)",
    backstory:
      "Một trong mười hai sứ quân, giữ Siêu Loại bên bờ sông Đuống. Theo tổng thuật, thế lực của ông bị đánh dẹp; ai cầm quân đánh và kết cục riêng của ông chưa rõ.",
  }),
  nguyenThuTiep: hist({
    epithet: "Nguyễn Lệnh Công", epithetMeaning: "", faction: "nguyenThuTiep",
    factionNote: "Sứ quân giữ Tiên Du (nay vùng Tiên Du, Bắc Ninh)",
    backstory:
      "Một trong mười hai sứ quân, giữ vùng Tiên Du phía bắc. Theo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp; chi tiết trận đánh chưa rõ.",
  }),
  luDuong: hist({
    epithet: "Lữ Tá Công", epithetMeaning: "sách khác chép Lã Đường, Lã Tá Công", faction: "luDuong",
    factionNote: "Sứ quân giữ Tế Giang (nay vùng Văn Giang, Hưng Yên)",
    backstory:
      "Một trong mười hai sứ quân, giữ vùng Tế Giang ven sông Hồng. Theo tổng thuật, vùng đất của ông về với Đinh Bộ Lĩnh; ông bị đánh hay tự theo về vẫn còn chưa chắc.",
  }),
  nguyenSieu: hist({
    epithet: "Nguyễn Hữu Công", epithetMeaning: "", faction: "nguyenSieu",
    factionNote: "Sứ quân giữ Tây Phù Liệt (nay vùng Thanh Trì, Hà Nội)",
    backstory:
      "Một trong mười hai sứ quân, giữ vùng Tây Phù Liệt. Theo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp; quân số, thành lũy và năm mất chưa rõ.",
  }),
  doCanhThac: hist({
    epithet: "Đỗ Cảnh Công", epithetMeaning: "", faction: "doCanhThac",
    factionNote: "Sứ quân giữ Đỗ Động Giang (nay vùng Thanh Oai, Hà Nội)",
    backstory:
      "Một trong mười hai sứ quân, giữ vùng Đỗ Động. Sử tổng hợp chép Đinh Bộ Lĩnh phá được Đỗ Động; không có chứng cứ đây là trận cuối của cuộc dẹp loạn.",
  }),
};
