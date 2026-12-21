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
    intro: "Cậu bé chăn trâu cầm bông lau làm cờ ở Hoa Lư, lớn lên dẹp yên mười hai sứ quân và lập nên nước Đại Cồ Việt.",
    backstory:
      "Đinh Bộ Lĩnh là con của Đinh Công Trứ, mồ côi cha từ nhỏ. Tương truyền, thuở chăn trâu ở Hoa Lư, ông được bọn trẻ trong vùng tôn làm trưởng. Lũ trẻ cầm bông lau làm cờ, theo ông tập trận như một đội quân thật.\n\nKhi nhà Ngô suy yếu, đất nước chia cho mười hai sứ quân cát cứ. Ông cùng con trai là Đinh Liễn đến nương nhờ Trần Minh Công ở Bố Hải Khẩu, được ông ấy nuôi làm con và giao cho coi quân. Từ đó, ông lần lượt thu phục và đánh dẹp các sứ quân, được gọi là Vạn Thắng Vương.\n\nNăm 968, ông lên ngôi hoàng đế, đặt quốc hiệu Đại Cồ Việt, đóng đô ở Hoa Lư. Mùa đông năm 979, ông bị Đỗ Thích giết hại cùng con trưởng Đinh Liễn.",
  }),
  dinhLien: hist({
    epithet: "Nam Việt Vương", epithetMeaning: "tước phong năm 969", faction: "hoaLu",
    factionNote: "Con trưởng của Đinh Bộ Lĩnh", lifespan: "mất năm 979",
    intro: "Con trưởng của Đinh Bộ Lĩnh, từng bị quân Ngô treo làm con tin trước thành Hoa Lư, về sau được phong Nam Việt Vương.",
    backstory:
      "Đinh Liễn theo cha từ những ngày đầu dựng nghiệp. Khi Nam Tấn Vương và Thiên Sách Vương nhà Ngô kéo quân đánh Hoa Lư, Liễn bị bắt làm con tin và bị treo lên cây sào trước thành. Cha ông vẫn không chịu hàng. Quân Ngô không hạ được Hoa Lư, đành rút về. Sau đó, ông cùng cha đến nương nhờ Trần Minh Công ở Bố Hải Khẩu.\n\nNăm 969, Đinh Liễn được phong Nam Việt Vương. Năm 978, em nhỏ là Hạng Lang được lập làm thái tử; Liễn bất bình, sai người ngầm giết Hạng Lang. Mùa đông năm 979, ông bị Đỗ Thích giết cùng cha.",
  }),
  nguyenBac: hist({
    epithet: "Định Quốc công", epithetMeaning: "tước phong năm 971", faction: "hoaLu",
    factionNote: "Khai quốc công thần nhà Đinh", lifespan: "mất năm 979",
    intro: "Người bạn thuở cờ lau của Đinh Bộ Lĩnh, khai quốc công thần được phong Định Quốc công, chết vì đứng ra bảo vệ vua nhỏ nhà Đinh.",
    backstory:
      "Tương truyền, Nguyễn Bặc là bạn từ thuở nhỏ của Đinh Bộ Lĩnh ở vùng Hoa Lư, cùng ông tập trận cờ lau rồi theo ông dẹp các sứ quân. Năm 971, khi định cấp bậc văn võ, ông được phong Định Quốc công, đứng đầu hàng công thần.\n\nMùa đông năm 979, Đỗ Thích giết vua và Đinh Liễn. Chính Nguyễn Bặc sai người bắt Đỗ Thích đem chém. Rồi khi Lê Hoàn nắm quyền nhiếp chính, ông lo Lê Hoàn sẽ hại vua nhỏ Đinh Toàn nên cùng Đinh Điền khởi binh. Quân ông thua, ông bị Lê Hoàn bắt chém. Sử gia Ngô Sĩ Liên về sau bàn rằng việc họ khởi binh không phải là làm loạn.",
  }),
  dinhDien: hist({
    epithet: "Khai quốc công thần", epithetMeaning: "", faction: "hoaLu",
    factionNote: "Tướng nhà Đinh", lifespan: "mất năm 979",
    intro: "Người bạn thuở cờ lau của Đinh Bộ Lĩnh, theo ông suốt những năm dẹp loạn mười hai sứ quân, rồi bỏ mình khi đứng ra bảo vệ vua nhỏ nhà Đinh.",
    backstory:
      "Tương truyền, Đinh Điền lớn lên cùng Đinh Bộ Lĩnh ở vùng Hoa Lư. Ông là một trong những đứa trẻ cầm bông lau làm cờ trong trò tập trận năm nào. Khi Đinh Bộ Lĩnh dấy binh, ông theo về, đi qua những năm đánh dẹp các sứ quân và có mặt từ buổi đầu dựng nước Đại Cồ Việt.\n\nMùa đông năm 979, Đinh Tiên Hoàng và con trưởng Đinh Liễn bị Đỗ Thích giết hại. Đinh Điền cùng Lê Hoàn rước Vệ Vương Đinh Toàn, khi ấy mới sáu tuổi, lên ngôi. Rồi Lê Hoàn nắm quyền nhiếp chính, xưng Phó Vương. Lo Lê Hoàn sẽ hại vua nhỏ, ông cùng Nguyễn Bặc khởi binh, nhưng thua trận và bị chém ngay giữa trận. Sử gia Ngô Sĩ Liên về sau bàn rằng việc họ khởi binh không phải là làm loạn.",
  }),
  luuCo: hist({
    epithet: "Đô hộ phủ sĩ sư", epithetMeaning: "chức coi việc hình án, phong năm 971", faction: "hoaLu",
    factionNote: "Quan nhà Đinh",
    intro: "Một trong những người theo Đinh Bộ Lĩnh từ thuở hàn vi, được giao coi việc hình án khi nhà Đinh dựng nước.",
    backstory:
      "Năm 971, khi Đinh Tiên Hoàng định cấp bậc văn võ cho triều đình mới, Lưu Cơ được giao chức Đô hộ phủ sĩ sư, coi việc hình án trong nước. Đó là dòng chính sử chép rõ nhất về ông.\n\nNgoài dòng ấy, sử chép rất ít. Truyền thuyết vùng Hoa Lư kể ông là một trong những người bạn theo Đinh Bộ Lĩnh từ thuở nhỏ, cùng ông đi qua những năm dẹp loạn trước khi dựng nước.",
  }),
  trinhTu: hist({
    epithet: "Bạn cờ lau Hoa Lư", epithetMeaning: "", faction: "hoaLu",
    factionNote: "Người theo Đinh Bộ Lĩnh",
    intro: "Người bạn thuở cờ lau được nhắc đến trong truyền thuyết Hoa Lư, theo Đinh Bộ Lĩnh dựng nghiệp dù chính sử chép rất ít về ông.",
    backstory:
      "Chính sử gần như không chép về Trịnh Tú. Tên ông còn lại qua truyền thuyết và những nơi thờ ở vùng Hoa Lư.\n\nTheo những câu chuyện ấy, ông là một trong những người bạn thuở nhỏ cùng Đinh Bộ Lĩnh cầm bông lau làm cờ tập trận, rồi theo ông dựng nghiệp. Những gì ông làm trong game là phần sáng tác, dựa trên hình ảnh người bạn trung thành ấy.",
  }),
  leHoan: hist({
    epithet: "Thập đạo tướng quân", epithetMeaning: "chỉ huy quân mười đạo, phong năm 971", faction: "hoaLu",
    factionNote: "Tướng nhà Đinh, sau là vua Lê Đại Hành", hometown: "người Ái Châu (theo Toàn thư)", lifespan: "mất năm 1005",
    intro: "Vị tướng giữ quân mười đạo của nhà Đinh, sau lên ngôi vua Lê Đại Hành và đánh lui quân Tống năm 981.",
    backstory:
      "Lê Hoàn người Ái Châu (theo Toàn thư). Thuở trẻ ông theo phò Đinh Liễn, rồi được Đinh Bộ Lĩnh tin dùng. Năm 971, ông được giao chức Thập đạo tướng quân, nắm quân mười đạo.\n\nNăm 979, vua và Đinh Liễn bị hại. Ông cùng Đinh Điền rước Vệ Vương Đinh Toàn sáu tuổi lên ngôi, rồi làm nhiếp chính, xưng Phó Vương, và đánh bại Nguyễn Bặc cùng Đinh Điền khi hai người khởi binh. Năm 980, quân Tống chuẩn bị sang đánh, tướng sĩ tôn ông lên ngôi, thái hậu khoác áo long cổn cho ông.\n\nNăm 981, ông cho đóng cọc chặn sông, sai quân trá hàng dụ rồi chém tướng Tống Hầu Nhân Bảo, đẩy lui quân Tống. Ông mất năm 1005.",
  }),

  tranLam: hist({
    epithet: "Trần Minh Công", epithetMeaning: "", faction: "tranLam",
    factionNote: "Sứ quân giữ Bố Hải Khẩu (nay vùng Kỳ Bố, Thái Bình)",
    intro: "Sứ quân Bố Hải Khẩu đã cưu mang Đinh Bộ Lĩnh, nuôi làm con và giao binh quyền, chỗ dựa đầu tiên của nghĩa quân cờ lau.",
    backstory:
      "Trần Lãm, hiệu Trần Minh Công, là một trong mười hai sứ quân sau khi nhà Ngô suy yếu, giữ vùng Bố Hải Khẩu ven biển.\n\nSử chép Đinh Bộ Lĩnh cùng con là Liễn đến nương nhờ Trần Minh Công. Quý tài người trẻ, ông nuôi Đinh Bộ Lĩnh làm con và giao cho coi quân. Nghĩa quân Hoa Lư lớn lên từ chỗ dựa ấy. Thời điểm cụ thể của việc này đến nay còn chưa thống nhất.",
  }),
  phamBachHo: hist({
    epithet: "Phạm Phòng Át", epithetMeaning: "", faction: "phamBachHo",
    factionNote: "Sứ quân giữ Đằng Châu (nay vùng Kim Động, Hưng Yên)",
    intro: "Sứ quân Đằng Châu đem quân về hàng Đinh Bộ Lĩnh, về sau làm tướng cận vệ của nhà Đinh.",
    backstory:
      "Phạm Bạch Hổ, hiệu Phạm Phòng Át, là một trong mười hai sứ quân, giữ vùng Đằng Châu bên sông.\n\nSử chép ông đem quân về hàng Đinh Bộ Lĩnh, và về sau được dùng làm Thân vệ tướng quân, coi quân cận vệ. Việc ông về hàng diễn ra thế nào, sử không chép rõ.",
  }),
  ngoXuongXi: hist({
    epithet: "Ngô sứ quân", epithetMeaning: "", faction: "ngoXuongXi",
    factionNote: "Sứ quân giữ Bình Kiều (nay vùng Triệu Sơn, Thanh Hóa)",
    intro: "Cháu nội Ngô Quyền, giữ đất Bình Kiều khi nhà Ngô tan, về sau quy phục Đinh Bộ Lĩnh.",
    backstory:
      "Ngô Xương Xí là con của Thiên Sách Vương Ngô Xương Ngập, cháu nội của Ngô Quyền. Năm 965 Nam Tấn Vương mất, nhà Ngô tan rã, ông lui về giữ đất Bình Kiều và trở thành một trong mười hai sứ quân.\n\nTheo tổng thuật hiện đại, ông về sau quy phục Đinh Bộ Lĩnh. Có truyện kể ông bị uy hiếp trong một bữa khao quân, nhưng đó chỉ là truyền thuyết.",
  }),
  ngoNhatKhanh: hist({
    epithet: "Ngô Lãm Công", epithetMeaning: "", faction: "ngoNhatKhanh",
    factionNote: "Sứ quân giữ Đường Lâm (có thuyết nói Giao Thủy)",
    intro: "Sứ quân Đường Lâm thuộc dòng họ Ngô, quy phục nhà Đinh rồi năm 980 dẫn thuyền Chiêm Thành định đánh Hoa Lư.",
    backstory:
      "Ngô Nhật Khánh, hiệu Ngô Lãm Công, được Toàn thư chép là con cháu của Ngô Quyền. Ông giữ vùng Đường Lâm, có thuyết nói là Giao Thủy, làm một trong mười hai sứ quân.\n\nTheo tổng thuật hiện đại, ông quy phục Đinh Bộ Lĩnh. Nhưng năm 980, sử chép Ngô Nhật Khánh dẫn hơn nghìn chiến thuyền Chiêm Thành vượt biển định đánh Hoa Lư. Giữa đường gặp bão, thuyền lật đắm gần hết.",
  }),
  nguyenKhoan: hist({
    epithet: "Nguyễn Thái Bình", epithetMeaning: "", faction: "nguyenKhoan",
    factionNote: "Sứ quân giữ Tam Đái (nay vùng Vĩnh Tường, Vĩnh Phúc)",
    intro: "Sứ quân giữ vùng Tam Đái, thế lực tan rã trước Đinh Bộ Lĩnh mà sử không chép rõ ra sao.",
    backstory:
      "Nguyễn Khoan, hiệu Nguyễn Thái Bình, là một trong mười hai sứ quân, giữ vùng Tam Đái.\n\nTheo tổng thuật, thế lực của ông tan rã trước sức tiến của Đinh Bộ Lĩnh. Tan rã bằng cách nào và vào lúc nào thì đến nay vẫn chưa rõ.",
  }),
  kieuCongHan: hist({
    epithet: "Kiều Tam Chế", epithetMeaning: "", faction: "kieuCongHan",
    factionNote: "Sứ quân giữ Phong Châu (nay vùng Bạch Hạc, Phú Thọ)",
    intro: "Người họ Kiều giữ Phong Châu nơi ngã ba sông, một trong những sứ quân bị Đinh Bộ Lĩnh đánh dẹp.",
    backstory:
      "Kiều Công Hãn, hiệu Kiều Tam Chế, là người họ Kiều ở Phong Châu. Ông giữ vùng ngã ba sông nơi trung du, làm một trong mười hai sứ quân.\n\nTheo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp. Trận đánh ra sao và ông mất thế nào thì chưa được xác nhận.",
  }),
  kieuThuan: hist({
    epithet: "Kiều Lệnh Công", epithetMeaning: "", faction: "kieuThuan",
    factionNote: "Sứ quân giữ Hồi Hồ (nay vùng Cẩm Khê, Phú Thọ)",
    intro: "Sứ quân giữ Hồi Hồ ở miền tây, bị Đinh Bộ Lĩnh đánh dẹp trong cuộc thống nhất.",
    backstory:
      "Kiều Thuận, hiệu Kiều Lệnh Công, là một trong mười hai sứ quân, giữ vùng Hồi Hồ ở miền tây.\n\nTheo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp. Chi tiết trận đánh đến nay chưa rõ.",
  }),
  lyKhue: hist({
    epithet: "Lý Lãng Công", epithetMeaning: "", faction: "lyKhue",
    factionNote: "Sứ quân giữ Siêu Loại (nay vùng Thuận Thành, Bắc Ninh)",
    intro: "Sứ quân giữ Siêu Loại bên sông Đuống, thế lực bị đánh dẹp trong cuộc dẹp loạn.",
    backstory:
      "Lý Khuê, hiệu Lý Lãng Công, là một trong mười hai sứ quân, giữ vùng Siêu Loại bên bờ sông Đuống.\n\nTheo tổng thuật, thế lực của ông bị đánh dẹp. Ai là người cầm quân đánh và kết cục riêng của ông thì sử không chép rõ.",
  }),
  nguyenThuTiep: hist({
    epithet: "Nguyễn Lệnh Công", epithetMeaning: "", faction: "nguyenThuTiep",
    factionNote: "Sứ quân giữ Tiên Du (nay vùng Tiên Du, Bắc Ninh)",
    intro: "Sứ quân giữ Tiên Du phía bắc, bị Đinh Bộ Lĩnh đánh dẹp trong cuộc thống nhất.",
    backstory:
      "Nguyễn Thủ Tiệp, hiệu Nguyễn Lệnh Công, là một trong mười hai sứ quân, giữ vùng Tiên Du phía bắc.\n\nTheo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp. Chi tiết trận đánh đến nay chưa rõ.",
  }),
  luDuong: hist({
    epithet: "Lữ Tá Công", epithetMeaning: "sách khác chép Lã Đường, Lã Tá Công", faction: "luDuong",
    factionNote: "Sứ quân giữ Tế Giang (nay vùng Văn Giang, Hưng Yên)",
    intro: "Sứ quân giữ Tế Giang ven sông Hồng, vùng đất về sau thuộc về Đinh Bộ Lĩnh.",
    backstory:
      "Lữ Đường, hiệu Lữ Tá Công (sách khác chép Lã Đường), là một trong mười hai sứ quân, giữ vùng Tế Giang ven sông Hồng.\n\nTheo tổng thuật, vùng đất của ông về sau thuộc về Đinh Bộ Lĩnh. Ông bị đánh dẹp hay tự theo về thì đến nay vẫn chưa chắc.",
  }),
  nguyenSieu: hist({
    epithet: "Nguyễn Hữu Công", epithetMeaning: "", faction: "nguyenSieu",
    factionNote: "Sứ quân giữ Tây Phù Liệt (nay vùng Thanh Trì, Hà Nội)",
    intro: "Sứ quân giữ Tây Phù Liệt, bị Đinh Bộ Lĩnh đánh dẹp trong cuộc dẹp loạn.",
    backstory:
      "Nguyễn Siêu, hiệu Nguyễn Hữu Công, là một trong mười hai sứ quân, giữ vùng Tây Phù Liệt.\n\nTheo tổng thuật, ông bị Đinh Bộ Lĩnh đánh dẹp. Quân số, thành lũy và năm mất của ông đều chưa rõ.",
  }),
  doCanhThac: hist({
    epithet: "Đỗ Cảnh Công", epithetMeaning: "", faction: "doCanhThac",
    factionNote: "Sứ quân giữ Đỗ Động Giang (nay vùng Thanh Oai, Hà Nội)",
    intro: "Sứ quân giữ Đỗ Động, vùng đất mà sử tổng hợp chép Đinh Bộ Lĩnh đã đánh phá được.",
    backstory:
      "Đỗ Cảnh Thạc, hiệu Đỗ Cảnh Công, là một trong mười hai sứ quân, giữ vùng Đỗ Động.\n\nSử tổng hợp chép Đinh Bộ Lĩnh đánh phá được Đỗ Động. Không có chứng cứ cho thấy đây là trận cuối cùng của cuộc dẹp loạn.",
  }),
};
