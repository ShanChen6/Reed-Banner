// Tiểu sử hư cấu của tướng thường (42 người) và Xạ thủ, Sát thủ (14 người): ngoại hiệu, phe, xuất thân, tính cách, câu nói,
// quan hệ. Nguồn: docs/03-characters/thiet-ke-lai-nhan-vat.md và ho-so-37-tuong-thuong.md (Shan duyệt 08/11/2026).
// CHỈ là chữ để hiển thị ở tab Chi tiết: không ảnh hưởng chiêu thức, chỉ số, mở khóa hay giá bán. Mọi nhân vật ở đây là
// HƯ CẤU của game, không phải người có trong sử. `id` không đổi khi đổi tên hiển thị (ở roster.ts).

import { HISTORICAL_LORE } from "./historyLore";
import { ALL_COMPANIONS } from "./roster";

/** 13 phe: nghĩa quân Hoa Lư và 12 sứ quân. `id` trùng id cứ điểm trên bản đồ Sử ký (ký hiệu cờ ở public/art/flags/co-<id>.webp). */
export type FactionId =
  | "hoaLu" | "tranLam" | "phamBachHo" | "ngoXuongXi" | "ngoNhatKhanh" | "nguyenKhoan" | "kieuCongHan"
  | "kieuThuan" | "lyKhue" | "nguyenThuTiep" | "luDuong" | "nguyenSieu" | "doCanhThac";

export interface Faction {
  readonly id: FactionId;
  readonly name: string;
}

export const FACTIONS: Readonly<Record<FactionId, Faction>> = {
  hoaLu: { id: "hoaLu", name: "Nghĩa quân Hoa Lư" },
  tranLam: { id: "tranLam", name: "Bố Hải" },
  phamBachHo: { id: "phamBachHo", name: "Đằng Châu" },
  ngoXuongXi: { id: "ngoXuongXi", name: "Bình Kiều" },
  ngoNhatKhanh: { id: "ngoNhatKhanh", name: "Đường Lâm" },
  nguyenKhoan: { id: "nguyenKhoan", name: "Tam Đái" },
  kieuCongHan: { id: "kieuCongHan", name: "Phong Châu" },
  kieuThuan: { id: "kieuThuan", name: "Hồi Hồ" },
  lyKhue: { id: "lyKhue", name: "Siêu Loại" },
  nguyenThuTiep: { id: "nguyenThuTiep", name: "Tiên Du" },
  luDuong: { id: "luDuong", name: "Tế Giang" },
  nguyenSieu: { id: "nguyenSieu", name: "Tây Phù Liệt" },
  doCanhThac: { id: "doCanhThac", name: "Đỗ Động" },
};

export interface CharacterLore {
  /** Ngoại hiệu (dân gian gọi), ví dụ "Đảm Hỏa". Xạ thủ, Sát thủ: tên hiệu cũ của họ. */
  readonly epithet: string;
  /** Nghĩa ngắn của ngoại hiệu; rỗng nếu tên hiệu đủ rõ. */
  readonly epithetMeaning: string;
  readonly faction: FactionId;
  /** Câu ngắn nói rõ xuất thân quân ngũ, ví dụ "Lính Siêu Loại, theo về Hoa Lư". */
  readonly factionNote: string;
  readonly age?: number;
  readonly hometown?: string;
  /** Lời giới thiệu 1–2 câu hiện ngay; đoạn đầy đủ (`backstory`, đoạn cách nhau bằng dòng trống) nằm sau nút Xem. */
  readonly intro?: string;
  readonly backstory: string;
  readonly personality?: string;
  readonly quote?: string;
  /** Nhân vật có thật (historyLore.ts): chữ tóm theo sổ nguồn, không có tính cách hay câu nói bịa. */
  readonly historical?: true;
  /** Năm mất theo sử, ví dụ "mất năm 979"; chỉ nhân vật có thật. */
  readonly lifespan?: string;
}

export const CHARACTER_LORE: Readonly<Record<string, CharacterLore>> = {
  haVan: { epithet: "Đảm Hỏa", epithetMeaning: "gánh lửa, nhận phần nặng", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư (cờ lau)", age: 25, hometown: "làng đúc đồng ven sông",
    intro: "Cô thợ đúc mang lửa lò làng mình theo cờ lau, thành người “gọi lửa” của nghĩa quân Hoa Lư.",
    backstory: "Hà Vân là con gái một nhà thợ đúc đồng ven sông. Cô lớn lên giữa tiếng bễ thổi của cha và tiếng khung cửi của mẹ, quen từ nhỏ việc canh lửa sao cho đồng chảy đều mà không cháy khuôn. Cả làng sống nhờ lò lửa ấy: lưỡi cày, nồi đồng, chiếc trống cho đình đều từ tay nhà cô mà ra.\n\nKhi cờ lau dựng lên, nghĩa quân cần giáo, cần trống đồng, cần cả người biết giữ lửa giữa trận. Hà Vân nhận phần việc ấy. Cô mang mồi lửa lò làng theo trong một chiếc lư nhỏ, và mỗi lần đội quân cần lửa, người ta lại gọi tên cô.",
    personality: "điềm tĩnh, kín tiếng, ít cười; thói quen lau lư hương mỗi sáng.",
    quote: "Lửa lò nuôi được cả làng, lửa trận thì tôi xin nhận phần nặng." },
  leThach: { epithet: "Thủ Thổ", epithetMeaning: "giữ đất", faction: "hoaLu", factionNote: "Dân binh trong nghĩa quân Hoa Lư", age: 30, hometown: "làng ven đê",
    intro: "Người đắp đê của một làng nghèo, nghe tin cờ lau thì dẫn cả lớp thanh niên làng đi theo, đứng đâu là thành lũy ở đó.",
    backstory: "Lê Thạch sinh ra ở một làng ven đê, nơi năm nào cũng phải giành ruộng với nước lũ. Anh quen tay vác đất đắp bờ từ khi còn bé. Có năm nước lên cao, anh một mình ở lại giữ kho thóc của làng suốt ba ngày đêm, đến khi nước rút thì kho vẫn khô.\n\nNghe tin ở Hoa Lư có người dựng cờ lau, anh gom thanh niên trong làng, mỗi người một chiếc thuổng, một cây giáo tre, rồi lên đường. Trong nghĩa quân, anh là người đắp lũy, giữ cổng, đứng ở chỗ khó nhất mà không than một lời.",
    personality: "chắc nịch, ít nói, bền bỉ; có thói quen đặt tay lên đất trước trận.",
    quote: "Đất còn thì lũy còn. Ta đứng đây." },
  maiThanh: { epithet: "Thanh Hồ", epithetMeaning: "hồ trong, thuốc trong hồ lô", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư, lo việc chữa trị", age: 22, hometown: "thuyền thuốc trên sông",
    intro: "Cô thầy thuốc lớn lên trên thuyền thuốc, theo nghĩa quân vì không chịu nổi cảnh người ngã xuống mà không ai chữa.",
    backstory: "Mai Thanh là con nhà thầy thuốc đò, cả tuổi thơ trôi trên con thuyền chở thuốc dọc sông. Cô thuộc tên từng loại lá mọc ven bờ, biết lá nào cầm máu, lá nào hạ sốt. Mỗi mùa lũ, thuyền nhà cô lại cập từng xóm để chữa cho người bị thương.\n\nMùa loạn, số người ngã xuống nhiều hơn số lá thuốc cô hái được. Mai Thanh quyết định theo nghĩa quân Hoa Lư, mang theo chiếc hồ lô đựng thuốc. Từ đó, sau mỗi trận, người ta lại thấy cô đi giữa hàng lính, nhắc từng người uống nước.",
    personality: "dịu dàng, quả quyết, hay nhắc người khác uống nước; thuộc tên mọi loại lá.",
    quote: "Vết thương nào cũng có thuốc. Cứ để tôi lo." },
  toKim: { epithet: "Toán Lương", epithetMeaning: "tính từng hạt lương", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư, lo lương thảo", age: 35, hometown: "chợ bến sông",
    intro: "Con nhà buôn chợ bến, người lo cho nghĩa quân có lương ăn trước khi có giáo cầm.",
    backstory: "Tô Kim lớn lên ở một chợ bến sông, nơi thuyền buôn các vùng ghé lại đổi thóc lấy muối. Anh giỏi tính toán từ bé, nhớ được giá từng thúng gạo và đường đi của từng chuyến thuyền. Người trong chợ nói anh đếm nhẩm còn nhanh hơn người khác lật sổ.\n\nKhi nghĩa quân Hoa Lư thiếu lương, anh đem cả sổ sách và mối buôn của nhà ra giúp. Nhờ anh, kho lương cờ lau ít khi cạn. Anh hay nói đùa rằng giáo mác chỉ đánh được một trận, còn thóc gạo mới thắng được cả cuộc chiến.",
    personality: "lanh lợi, hơi kiêu, tính toán; hay đếm nhẩm khi suy nghĩ.",
    quote: "Thóc nào đi đường nào, tôi đếm đủ." },
  phungPhong: { epithet: "Báo Phong", epithetMeaning: "báo gió trước trận", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư, trinh sát đưa tin", age: 40, hometown: "vùng núi gió",
    intro: "Người đưa tin vùng núi, đọc gió đoán mây, theo cờ lau để dẫn đường và báo gió trước mỗi trận.",
    backstory: "Phùng Phong sống cả đời ở vùng núi lộng gió. Anh làm nghề đưa tin giữa các làng trên núi, dùng tiếng sáo trúc để báo hiệu từ đỉnh này sang đỉnh khác. Nhìn mây, nghe gió, anh đoán được trời mưa hay nắng sớm hơn mọi người cả ngày.\n\nNghĩa quân Hoa Lư cần người thuộc đường núi và biết đọc thời tiết trước mỗi lần hành quân. Phùng Phong nhận lời. Ở bất cứ trận nào, anh luôn là người ngước nhìn trời trước tiên, rồi mới nói khẽ: gió đã đổi, quân ta xuất phát.",
    personality: "từ tốn, quan sát, ít nói; thường ngước nhìn trời trước khi mở lời.",
    quote: "Gió đã đổi. Quân ta xuất phát." },
  tranCuong: { epithet: "Bất Hạ Môn", epithetMeaning: "cổng không bao giờ hạ", faction: "lyKhue", factionNote: "Lính Siêu Loại, theo về Hoa Lư", age: 38, hometown: "thành lũy tre vùng Siêu Loại",
    intro: "Đội trưởng giữ cổng thành Siêu Loại, đưa em gái sang Hoa Lư để nàng có nơi yên ổn mà chữa người.",
    backstory: "Trần Cương lớn lên bên lò rèn của gia đình ở thành lũy tre vùng Siêu Loại, cầm đại đao từ năm mười lăm tuổi. Anh làm đội trưởng giữ cổng thành, và cánh cổng anh giữ chưa từng bị phá lần nào. Người trong thành gọi anh là Bất Hạ Môn, cái cổng không bao giờ hạ.\n\nKhi vùng Siêu Loại đổi chủ, anh không còn cổng để giữ. Em gái anh, Trần Ngọc, là thầy thuốc giỏi, muốn mở một trạm chữa không phân biệt phe nào. Trần Cương đưa em sang Hoa Lư, và từ đó đứng gác cho em cũng như từng đứng gác cho thành.",
    personality: "nghiêm, ít nói, trọng quy củ; mỗi sáng mài đao trước khi ăn.",
    quote: "Cổng ta giữ chưa từng hở một lần." },
  lyLiet: { epithet: "Cuồng Hỏa", epithetMeaning: "lửa dữ", faction: "phamBachHo", factionNote: "Lính Đằng Châu, theo về Hoa Lư", age: 35, hometown: "chợ bến Đằng Châu",
    intro: "Người lính giữ chợ bến Đằng Châu, nóng như lửa nhưng chưa bao giờ nuốt lời, theo về Hoa Lư cùng em gái.",
    backstory: "Lý Liệt từng là lính giữ chợ bến Đằng Châu. Anh nổi tiếng nóng tính, gặp kẻ ăn hiếp tiểu thương là xông vào can ngay, chẳng cần biết đối phương là ai. Người trong chợ vừa sợ vừa quý anh, đặt cho anh ngoại hiệu Cuồng Hỏa.\n\nMột đêm, bến chợ bốc cháy trong lúc các phe tranh nhau. Em gái anh, Lý Diệm, giữ kho lương đến sáng. Sau đêm đó, hai anh em quyết theo về Hoa Lư, vì không ai trong họ muốn thấy bến chợ cháy thêm lần nữa.",
    personality: "nóng, thẳng, dễ bực nhưng không nuốt lời; hay bẻ khớp ngón tay.",
    quote: "Cháy thì cháy cho ra lửa." },
  daoLam: { epithet: "Mặc Lam", epithetMeaning: "mực xanh của người ghi chép", faction: "nguyenThuTiep", factionNote: "Lính Tiên Du, theo về Hoa Lư", age: 24, hometown: "chân núi Tiên Du",
    intro: "Cô gái giữ sách thẻ tre của quân Tiên Du, theo anh trai về Hoa Lư vì nơi mới cần người biết ghi chép.",
    backstory: "Vi Lam là người đọc chú và giữ sách trong đội quân vùng Tiên Du. Cô ghi mọi điều vào những thẻ tre buộc dây, từ lời thề trước trận đến tên những người đã ngã xuống. Tính cô nhút nhát, nhưng nếu ai ép cô ghi sai thì cô bướng không chịu.\n\nAnh trai cô, Vi Triều, theo về Hoa Lư trước và nhắn rằng nơi mới cần người biết chữ. Vi Lam gói sách thẻ tre lên đường. Ở Hoa Lư, cô vẫn giữ thói quen cũ: gặp câu hay là chép lại, để khi trí nhớ đã mệt thì chữ còn nhớ giúp.",
    personality: "ham đọc, nhút nhát, bướng khi bị ép sai; hay chép lại câu hay.",
    quote: "Chữ nhớ giúp ta, khi trí nhớ đã mệt." },
  vuLoi: { epithet: "Thiên Cảnh", epithetMeaning: "trời nhắc nhở", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 32, hometown: "miếu thần sấm đầu làng",
    intro: "Người trông miếu thần sấm, theo cờ lau khi dân làng cần người cầu mưa giữa mùa hạn.",
    backstory: "Vũ Lôi là người trông ngôi miếu thờ thần sấm ở đầu làng. Mỗi năm anh vẫn giữ tục làm lễ xin mưa, đứng trước dân với dáng nghiêm trang ít khi cười. Nhưng người làng biết anh rất hiền, ai có việc khó cũng tìm đến anh.\n\nNăm ấy hạn hán kéo dài, ruộng nứt nẻ, dân làng đòi phải có người ra giúp việc lớn. Vũ Lôi theo cờ lau, mang theo những nghi lễ cũ của miếu. Anh vẫn tin rằng trời không giận ai, trời chỉ nhắc con người đừng quên nhau.",
    personality: "nghiêm, ít cười, khi đứng trước dân thì rất hiền.",
    quote: "Trời không giận ai, chỉ nhắc nhở." },
  hoangMoc: { epithet: "Hồ Tử", epithetMeaning: "chàng trai của đầm", faction: "kieuThuan", factionNote: "Lính Hồi Hồ, theo về Hoa Lư", age: 22, hometown: "ven đầm Hồi Hồ",
    intro: "Chàng lính trẻ quen chèo xuồng chặt lau ở đầm Hồi Hồ, theo cờ lau để được thấy thế giới ngoài đầm.",
    backstory: "Hoàng Mộc lớn lên ven đầm Hồi Hồ, cả ngày chèo xuồng chặt lau với cây giản sắt mà ông cậu Lâm Tùng rèn cho. Anh hồn nhiên, nhanh nhảu, đi đâu cũng hay quên đường, và mê nhất là món cơm lam nướng bên bờ đầm.\n\nNghe chuyện nghĩa quân cờ lau, anh nằng nặc đòi đi theo vì muốn biết thế gian rộng tới đâu. Ông cậu cứng đầu không yên tâm nên cũng đi cùng. Từ đó hai cậu cháu ra trận bên nhau, người trẻ thì xông lên trước, người già thì đứng chắn phía sau.",
    personality: "hồn nhiên, nhanh nhảu, hay quên đường; mê ăn cơm lam.",
    quote: "Đầm lớn lắm, nhưng thế gian còn lớn hơn." },
  caoKien: { epithet: "Trực Mâu", epithetMeaning: "mâu thẳng, lòng gọn", faction: "ngoXuongXi", factionNote: "Lính Bình Kiều, theo về Hoa Lư", age: 36, hometown: "thành Bình Kiều",
    intro: "Lính giáo giữ thành Bình Kiều nhiều năm, theo về Hoa Lư khi thấy người bạn cũ phía bên kia vẫn nhớ tên mình.",
    backstory: "Cao Kiên làm lính giáo canh cổng thành Bình Kiều suốt nhiều năm. Anh chịu đựng giỏi, giữ lời, chẳng bao giờ khoe công. Tối nào anh cũng ngồi lau cây giáo dài, như một cách giữ mình khỏi quên việc của người lính.\n\nTrong một lần giao tranh, anh gặp lại người bạn cũ nay đã ở phía Hoa Lư. Người ấy vẫn gọi đúng tên anh như ngày nào. Cao Kiên suy nghĩ suốt nhiều đêm, rồi quyết định theo về, vì anh hiểu rằng nơi còn giữ nghĩa cũ mới là nơi đáng để giữ.",
    personality: "chịu đựng, giữ lời, ít khoe; thói quen lau giáo mỗi tối.",
    quote: "Giáo dài, nhưng lòng phải ngắn gọn." },
  lucDiep: { epithet: "Hồi Xuân", epithetMeaning: "chữa lành", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 24, hometown: "núi thuốc phía Hoa Lư",
    intro: "Cô gái hái thuốc trên núi phía Hoa Lư, theo cờ lau để mang thảo dược tới nơi người lính cần.",
    backstory: "Lục Diệp sinh ra trong một nhà hái thuốc trên ngọn núi gần Hoa Lư. Cô thuộc từng chiếc lá, vừa đi vừa ngắt lá đưa lên mũi ngửi, và có thể kể công dụng của mỗi loại không cần nghĩ. Cô ham học, hay quên cả bản thân khi chăm người khác.\n\nKhi nghĩa quân cờ lau đóng quân gần núi, Lục Diệp thấy nhiều người lính bị thương mà thiếu thuốc. Cô gùi thảo dược xuống núi và ở lại luôn. Với cô, mỗi chiếc lá là một lời hứa chữa lành.",
    personality: "dịu, ham học, hay quên bản thân; vừa đi vừa ngắt lá ngửi.",
    quote: "Lá nào cũng là một lời hứa chữa lành." },
  bachSuong: { epithet: "Sương Phủ", epithetMeaning: "sương phủ lên vết thương", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 29, hometown: "vùng sương mù ven núi",
    intro: "Người làm hương xông ở vùng đồi sương, theo cờ lau sau mùa dịch mà không ai đến cứu làng cô.",
    backstory: "Bạch Sương sống ở vùng đồi quanh năm sương phủ. Cô làm hương xông và thuốc giải cảm cho dân trong vùng, tính nhẹ nhàng, hay đứng lặng nhìn ra xa như đang tìm thứ gì trong sương.\n\nCó năm làng cô bị cảm dịch, người ốm la liệt mà chẳng có ai đến giúp. Chỉ có một nhóm lính cờ lau đi qua, dừng lại chia thuốc và gạo. Bạch Sương nhớ ơn ấy, theo nghĩa quân từ hôm đó, mang khói hương của mình xoa dịu những vết thương sau trận.",
    personality: "nhẹ nhàng, mơ hồ, quan sát; thường nhìn xa.",
    quote: "Sương mỏng, nhưng che được nhiều vết thương." },
  ninhHoa: { epithet: "Tiếu Diện", epithetMeaning: "mặt cười giấu cái cau mày", faction: "nguyenSieu", factionNote: "Lính Tây Phù Liệt, chưa theo về; đi cùng Hoa Lư vì nhiệm vụ riêng", age: 37, hometown: "vùng Tây Phù Liệt",
    intro: "Quân sư giữ lũy của Tây Phù Liệt, đi cùng Hoa Lư theo một thỏa thuận tạm, cười nói liến thoắng để giấu nỗi lo.",
    backstory: "Ninh Hỏa là quân sư của một đội lũy vùng Tây Phù Liệt, chuyên bày mưu giữ thành. Ông nói nhanh, hay đùa, và luôn phe phẩy chiếc quạt để giấu cái cau mày mỗi khi gặp chuyện khó. Người ta gọi ông là Tiếu Diện, gương mặt luôn cười.\n\nÔng chưa thật sự theo về Hoa Lư, chỉ vào đội theo một thỏa thuận tạm vì nhiệm vụ riêng. Vợ ông, thầy thuốc Hồng Đan, đã sang phía Hoa Lư từ trước. Ông vẫn nói lũy cao đến đâu thì người giữ vẫn là người, và có lẽ chính ông cũng đang tìm đường về.",
    personality: "nhanh, nói liến thoắng, hay đùa; dùng quạt để giấu cái cau mày.",
    quote: "Lũy cao đến đâu, người giữ vẫn là người." },
  quachAn: { epithet: "Nhàn Điếu", epithetMeaning: "cần câu nhàn", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 52, hometown: "bờ sông yên tĩnh",
    intro: "Ẩn sĩ câu cá ven sông, được dân tìm hỏi mỗi khi có chuyện, ra giúp cờ lau khi người học trò cũ tìm đến.",
    backstory: "Quách Ẩn sống ẩn bên một khúc sông yên tĩnh, ngày ngày ngồi câu cá. Dân quanh vùng gặp chuyện khó thường mang đến hỏi ông, và ông luôn trả lời bằng những câu nói bóng gió mà ngẫm kỹ mới thấy đúng.\n\nÔng đã định không dính vào thời loạn. Nhưng một ngày, người học trò cũ tìm đến bờ sông, kể chuyện cờ lau và xin ông ra giúp. Quách Ẩn cuốn cần câu, theo nghĩa quân làm mưu sĩ. Ông vẫn câu cá mỗi lúc rảnh, vì theo ông, cá chỉ cắn câu khi người ta không vội.",
    personality: "thong dong, hóm, nói bóng; câu cá để nghĩ.",
    quote: "Cá cắn lúc ta không vội, như thế sự." },
  taThach: { epithet: "Địa Thế", epithetMeaning: "địa thế không biết dối", faction: "doCanhThac", factionNote: "Lính Đỗ Động, theo về Hoa Lư", age: 46, hometown: "vùng đầm Đỗ Động",
    intro: "Người cầm gậy chỉ huy đồn Đỗ Động, am tường sông đầm, theo về Hoa Lư vì muốn địa thế được dùng cho đúng.",
    backstory: "Tạ Thạch từng cầm gậy chỉ huy một đồn lính vùng đầm Đỗ Động. Ông hiểu từng con lạch, từng gò đất trong vùng, có thể ngồi hàng giờ nhìn tấm bản đồ vẽ trên da mà không nói một lời.\n\nSau khi Đỗ Động bị phá, Tạ Thạch theo về Hoa Lư. Ông không theo vì sợ, mà vì thấy địa thế trong tay người dùng sai chỉ làm chết thêm người. Ông hay nói địa thế không biết nói, nhưng cũng không bao giờ biết dối.",
    personality: "chắc, ít nói, từng trải; thích nhìn bản đồ lâu.",
    quote: "Địa thế không biết nói, nhưng không biết dối." },
  macVan: { epithet: "Viễn Âm", epithetMeaning: "tiếng đi xa hơn lời nói", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 30, hometown: "vùng núi nhiều sấm",
    intro: "Người thổi tù và báo hiệu của các làng núi, theo cờ lau để thổi nhịp tiến quân cho cả đội.",
    backstory: "Mạc Vân lớn lên ở vùng núi nhiều sấm sét. Cô là người thổi tù và báo hiệu cho các làng, giỏi đọc dấu hiệu của trời, nghe tiếng sấm xa là biết mưa sẽ đến từ phía nào.\n\nKhi nghĩa quân cờ lau đi qua, Mạc Vân xin theo để thổi tù và cho đội quân. Tiếng tù và của cô vang qua mấy quả đồi, báo cho các cánh quân cùng tiến cùng lui. Cô hay nói tiếng tù và đi xa hơn tiếng người, nên cô chẳng bao giờ phải nói to.",
    personality: "mạnh mẽ, thẳng, vui; thích thử gió trước khi nói.",
    quote: "Tiếng tù và đi xa hơn tiếng nói." },
  lamTung: { epithet: "Cô Tùng", epithetMeaning: "cây tùng lẻ bên đầm", faction: "kieuThuan", factionNote: "Lính Hồi Hồ, theo về Hoa Lư", age: 30, hometown: "ven đầm Hồi Hồ",
    intro: "Người đốn lim bên đầm Hồi Hồ, theo cờ lau chỉ vì không nỡ để đứa cháu nhỏ đi một mình.",
    backstory: "Lâm Tùng là người đốn lim ở bãi lau sậy ven đầm Hồi Hồ. Nhờ sức khỏe và cái đầu lạnh, anh được chọn làm lính canh bờ đầm. Lúc nghĩ ngợi, anh hay ngồi chẻ củi, mỗi nhát rìu đều đặn như nhịp thở.\n\nĐứa cháu Hoàng Mộc của anh một mực đòi theo cờ lau. Lâm Tùng không nỡ để thằng nhỏ đi một mình nên cũng theo về Hoa Lư. Anh không nói nhiều về lý tưởng, chỉ biết rằng rừng dạy anh đứng vững, và anh sẽ đứng vững trước mặt cháu mình.",
    personality: "trầm, kiên nhẫn, thương người nhỏ; hay ngồi chẻ củi khi nghĩ ngợi.",
    quote: "Rừng không dạy ta chạy, chỉ dạy ta đứng." },
  hoLang: { epithet: "Nghịch Lưu", epithetMeaning: "ngược dòng", faction: "luDuong", factionNote: "Lính Tế Giang, theo về Hoa Lư", age: 33, hometown: "bến sông Tế Giang",
    intro: "Con nhà chài ở bến Tế Giang, theo thuyền lương Hoa Lư vì tin ở đâu có lương, ở đó có chỗ đứng.",
    backstory: "Hồ Lãng là con nhà chài trên bến sông Tế Giang. Anh quen đâm cá bằng đinh ba từ nhỏ, rồi thành lính thủy giữ bến. Tính anh phóng khoáng, hay cười, ghét bị gò bó, và lúc nào cũng có sẵn một câu hò đò trên môi.\n\nThời loạn, bến vắng thuyền, dân đói. Một hôm, thuyền chở lương của Hoa Lư cập bến và chia gạo cho dân. Hồ Lãng theo luôn đoàn thuyền ấy. Anh nói nước chảy xuôi thì để nước chảy, còn anh thì đi ngược dòng cho tới khi bến quê có thuyền trở lại.",
    personality: "phóng khoáng, hay cười, ghét bị trói buộc; thích hát đò.",
    quote: "Nước chảy xuôi, ta đi ngược." },
  khaSon: { epithet: "Bất Thoái", epithetMeaning: "núi không lùi", faction: "nguyenKhoan", factionNote: "Lính Tam Đái, theo về Hoa Lư", age: 40, hometown: "chân núi Tam Đái",
    intro: "Thợ đẽo đá chân núi Tam Đái cầm rìu ra trận, ít lời nhưng không bao giờ lùi, theo em trai về Hoa Lư.",
    backstory: "Kha Sơn vốn là thợ đẽo đá dưới chân núi Tam Đái, đôi tay to như cái cối. Khi loạn lạc, anh đổi búa đẽo đá lấy cây rìu trận và vào đồn lính. Anh chậm chạp, ít nói, nhưng tốt bụng, lúc rảnh thích đứng nhìn núi rất lâu.\n\nKhi Tam Đái tan, em trai anh là Kha Thạch rời đồn theo về Hoa Lư. Kha Sơn không nói gì nhiều, chỉ xách rìu đi theo. Trong trận, anh đứng như một quả núi, không bao giờ lùi bước.",
    personality: "chậm, chắc, ít lời, tốt bụng; thích đứng nhìn núi.",
    quote: "Núi không lùi, ta cũng vậy." },
  tongTan: { epithet: "Nộ Lôi", epithetMeaning: "sấm giận", faction: "kieuCongHan", factionNote: "Lính Phong Châu, theo về Hoa Lư", age: 42, hometown: "ngã ba sông vùng Phong Châu",
    intro: "Lính kiếm lâu năm của Phong Châu, theo về Hoa Lư vì tin thời mới cần người dạy lính chứ không chỉ người chém.",
    backstory: "Tống Tấn là lính kiếm lâu năm ở vùng ngã ba sông Phong Châu. Anh từng dạy cả một lớp lính trẻ cách giữ nhịp khi tiến quân, nghiêm khắc với học trò nhưng hiền khô với trẻ con trong làng.\n\nThấy thế cục đổi thay, anh tin rằng đội quân mới cần những người biết dạy lính, không chỉ cần những người biết chém. Tống Tấn theo về Hoa Lư. Tính anh nóng như sấm, đã nói là làm, và chưa bao giờ rút lại lời mình.",
    personality: "nóng nhưng giữ lời, nghiêm với học trò, hiền với trẻ con.",
    quote: "Sấm đã nổ thì không thu lại." },
  huaLang: { epithet: "Khinh Phong", epithetMeaning: "gió nhẹ, không chờ ai", faction: "ngoNhatKhanh", factionNote: "Lính Đường Lâm, theo về Hoa Lư", age: 28, hometown: "làng gốm nhà đá ong vùng Đường Lâm",
    intro: "Con gái nhà thợ gốm Đường Lâm, học kiếm từ ông ngoại, theo về Hoa Lư để gió trên đường làng thôi mang tiếng binh đao.",
    backstory: "Hứa Lăng là con gái một nhà thợ gốm ở làng nhà đá ong vùng Đường Lâm. Nàng học kiếm từ ông ngoại, người từng giữ cổng làng thời trước. Nàng nhanh nhẹn, lém lỉnh, nói thẳng mà vẫn khéo, đi đâu cũng huýt sáo.\n\nNhững năm loạn, đường làng nàng quen thuộc toàn tiếng ngựa và tiếng giáo. Hứa Lăng theo về Hoa Lư với một mong muốn giản dị: ngày nào đó gió trên đường làng chỉ còn mang mùi đất nung, không còn mang tiếng binh đao.",
    personality: "nhanh nhẹn, lém lỉnh, thẳng nhưng tế nhị; hay huýt sáo.",
    quote: "Gió không chờ ai, ta cũng không." },
  chuNgan: { epithet: "Định Tâm", epithetMeaning: "tâm vững, tay không run", faction: "ngoXuongXi", factionNote: "Lính Bình Kiều, theo về Hoa Lư", age: 45, hometown: "thành Bình Kiều",
    intro: "Thầy khắc bùa bạc thành Bình Kiều, theo về Hoa Lư vì cho rằng thanh kiếm bạc không nên chỉ giữ cho một dòng họ.",
    backstory: "Chu Ngân là thầy khắc bùa bạc ở thành Bình Kiều, chuyên khắc chữ và hoa văn lên vật dụng trong thành để cầu bình an. Ông làm gì cũng cẩn thận, nói chậm, việc gì cũng kiểm lại ba lần.\n\nCàng sống lâu trong thành, ông càng thấy những thanh kiếm bạc mình khắc chỉ được dùng để giữ quyền cho một dòng họ. Ông theo về Hoa Lư, mang theo bộ dao khắc. Ông bảo bùa chỉ sáng khi người cầm không run, và ông muốn khắc cho những bàn tay vững vàng hơn.",
    personality: "cẩn thận, chuộng chữ, nói chậm; hay kiểm lại ba lần.",
    quote: "Bùa chỉ sáng khi người cầm không run." },
  damThao: { epithet: "Thảo Tâm", epithetMeaning: "lòng thật như cây rừng", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 26, hometown: "núi tre phía Hoa Lư",
    intro: "Người hái thuốc kiêm thầy cúng rừng, quen dẫn dân qua rừng mỗi mùa lũ, theo cờ lau vì thương người lạc đường.",
    backstory: "Đàm Thảo sống trên núi tre phía Hoa Lư. Cô vừa hái thuốc vừa làm thầy cúng rừng, mỗi mùa lũ lại dẫn dân làng băng rừng tới chỗ cao. Cô hiền, hay mơ màng, và có thói quen nói chuyện với cây như với người quen.\n\nKhi nghĩa quân cờ lau cần người dẫn đường rừng, Đàm Thảo nhận lời. Cô thương những người lạc giữa thời loạn cũng như thương người lạc trong rừng. Cô tin cây không lừa ai, ngay cả khi vừa đi qua bão.",
    personality: "hiền, mơ màng, quan sát tỉ mỉ; nói chuyện với cây.",
    quote: "Cây không lừa ai, kể cả khi đi qua bão." },
  doanNham: { epithet: "Địa Ức", epithetMeaning: "đất nhớ mọi bước chân", faction: "doCanhThac", factionNote: "Lính Đỗ Động, theo về Hoa Lư", age: 50, hometown: "vùng đầm Đỗ Động",
    intro: "Thầy cúng đất đầm Đỗ Động, đọc được mạch nước và chân đồi, theo về Hoa Lư để đưa người học trò trẻ khỏi chỗ nguy.",
    backstory: "Doãn Nham là thầy cúng đất ở vùng đầm Đỗ Động. Ông đọc được mạch nước ngầm và thế chân đồi, biết chỗ nào đắp lũy thì vững, chỗ nào đất sắp sụt. Ông nói chuyện từ tốn, hay ví von, và đôi khi lẩm cẩm khi kể chuyện xưa.\n\nKhi Đỗ Động lâm nguy, ông lo nhất cho người học trò trẻ của mình. Doãn Nham dắt học trò theo về Hoa Lư. Ông vẫn nói đất nhớ mọi bước chân, kể cả bước chân của ông, nên đi đâu ông cũng bước rất nhẹ.",
    personality: "từ tốn, hay ví von, hơi lẩm cẩm khi kể chuyện cũ.",
    quote: "Đất nhớ mọi bước chân, kể cả bước chân của ta." },
  lieuYen: { epithet: "Hồi Phong", epithetMeaning: "gió mang về", faction: "ngoNhatKhanh", factionNote: "Lính Đường Lâm, theo về Hoa Lư", age: 27, hometown: "vùng Đường Lâm",
    intro: "Cô gái múa phất trần trong lễ cầu mùa ở Đường Lâm, theo về Hoa Lư với hy vọng tìm lại người chị thất lạc.",
    backstory: "Liễu Yên lớn lên bên mái đình cổ vùng Đường Lâm, chuyên múa phất trần trong lễ cầu mùa mỗi năm. Cô dịu dàng, giữ kẽ, hay mơ mộng, và trước khi nói điều gì thường dừng lại nghe gió.\n\nNhững năm loạn lạc đã làm hai chị em cô lạc nhau. Liễu Yên theo về Hoa Lư vì nghĩa quân đi qua nhiều vùng, biết đâu sẽ gặp lại chị. Cô tin gió từng mang chị em cô đi xa, thì gió cũng sẽ mang họ về với nhau.",
    personality: "dịu dàng, giữ kẽ, hay mơ; thói quen nghe gió trước khi nói.",
    quote: "Gió từng mang chị em ta đi, gió cũng sẽ mang về." },
  thaiHa: { epithet: "Nhẫn Hải", epithetMeaning: "kiên nhẫn như biển", faction: "tranLam", factionNote: "Lính Bố Hải, đi cùng Hoa Lư theo lời kết minh", age: 44, hometown: "cửa biển Bố Hải",
    intro: "Lính chèo thuyền hộ tống của Bố Hải, sang giúp Hoa Lư khi hai bên kết minh, cũng vì con trai đã đi trước.",
    backstory: "Thái Hà là lính chèo thuyền hộ tống ở cửa biển Bố Hải, đôi tay chai sạn như mái chèo gỗ. Ông bình thản, ít nói, có thói quen ngồi đếm từng con sóng vỗ vào mạn thuyền.\n\nKhi Bố Hải kết minh với nghĩa quân cờ lau, ông được cử sang giúp Hoa Lư. Nhưng ông đi còn vì con trai mình, Thái Diệp, đã sang trước làm trinh sát bến sông. Ông bảo biển dạy ông kiên nhẫn, chứ chưa bao giờ dạy ông lùi.",
    personality: "bình thản, thương con, nói ít; có thói quen đếm sóng.",
    quote: "Biển dạy ta kiên nhẫn, không dạy ta lùi." },
  truongViem: { epithet: "Dạ Tiếu", epithetMeaning: "cười trong đêm gác", faction: "nguyenSieu", factionNote: "Lính Tây Phù Liệt, theo về Hoa Lư", age: 29, hometown: "vùng Tây Phù Liệt",
    intro: "Lính lũy Tây Phù Liệt nóng tính, hay đùa, theo về Hoa Lư cùng người đồng đội cũ vì chán gác lũy mà không biết bảo vệ ai.",
    backstory: "Trương Viêm là lính gác lũy ở vùng Tây Phù Liệt. Anh ồn ào, vui nhộn, thật bụng, những đêm gác dài lại kể chuyện tếu cho cả đội cười. Người ta gọi anh là Dạ Tiếu, kẻ cười giữa đêm.\n\nCàng gác lâu, anh càng không biết mình đang bảo vệ ai. Khi Tây Phù Liệt bị dẹp, anh theo về Hoa Lư cùng một người đồng đội cũ. Anh vẫn giữ thói quen cũ, vì theo anh gác đêm mà không biết cười thì lạnh lắm.",
    personality: "ồn ào, vui nhộn, thật bụng; thích kể chuyện tục.",
    quote: "Gác đêm thì phải biết cười, không thì lạnh." },
  ongChan: { epithet: "Nhịp Quân", epithetMeaning: "người giữ nhịp cho quân", faction: "kieuCongHan", factionNote: "Lính Phong Châu, theo về Hoa Lư", age: 41, hometown: "vùng núi Phong Châu",
    intro: "Người giữ nhịp trống trận của quân Phong Châu, theo về Hoa Lư vì tin đội quân mới cần một nhịp mới.",
    backstory: "Ông Chấn là người giữ nhịp tiến quân cho cả đội lính vùng núi Phong Châu. Ông đánh trống trận khi cần, tay kia cầm roi sắt, giọng nói to như tiếng trống. Ông thô ráp, thật thà, nhưng rất trọng nghĩa.\n\nKhi Phong Châu đổi chủ, ông theo về Hoa Lư. Ông tin đội quân mới cần một nhịp mới, và ông muốn là người gõ nhịp ấy. Ông vẫn nói trống đánh đúng nhịp thì lính sẽ bước đúng đường.",
    personality: "thô, thật thà, trọng nghĩa; nói to.",
    quote: "Trống đánh đúng nhịp thì lính bước đúng đường." },
  manhTuong: { epithet: "Truy Phong", epithetMeaning: "đuổi theo gió", faction: "ngoNhatKhanh", factionNote: "Lính Đường Lâm, theo về Hoa Lư", age: 25, hometown: "làng Đường Lâm",
    intro: "Lính trẻ nhanh chân nhất làng Đường Lâm, chuyên báo tin và phóng lao, theo về Hoa Lư để thấy thế giới rộng hơn mái làng.",
    backstory: "Mạnh Tường là lính trẻ ở làng Đường Lâm, nổi tiếng nhanh chân nhất vùng. Anh chuyên chạy báo tin và phóng lao, lúc rảnh thì thách cả làng thi chạy. Anh hăng hái, tự tin hơi quá, nhưng tốt bụng.\n\nAnh theo về Hoa Lư vì muốn thấy thế giới rộng hơn mái đình làng mình. Đi đâu anh cũng chạy trước đoàn quân, rồi quay lại báo tin với nụ cười rạng rỡ. Anh bảo đã chạy nhanh hơn gió thì còn gì phải lo.",
    personality: "hăng hái, tự tin quá mức, tốt bụng; thích thi chạy.",
    quote: "Chạy nhanh hơn gió thì còn lo gì." },
  chauNgoc: { epithet: "Nhất Châm", epithetMeaning: "một mũi kim đúng chỗ", faction: "lyKhue", factionNote: "Lính Siêu Loại, theo về Hoa Lư", age: 30, hometown: "thành lũy tre vùng Siêu Loại",
    intro: "Thầy thuốc quân của Siêu Loại, giỏi châm cứu, theo anh trai sang Hoa Lư để mở trạm chữa không phân phe.",
    backstory: "Trần Ngọc là thầy thuốc quân ở thành lũy tre vùng Siêu Loại, giỏi châm cứu cho lính bị thương. Cô điềm tĩnh, làm việc chính xác đến mức có người thấy cô lạnh lùng. Trước khi dùng, cô luôn đếm lại từng cây kim.\n\nCô mơ mở một trạm chữa bệnh không phân biệt phe nào, ai bị thương cũng được chữa. Khi Siêu Loại đổi chủ, anh trai cô là Trần Cương đưa cô sang Hoa Lư để thực hiện mong ước ấy. Cô tin một mũi kim đúng chỗ hơn trăm lời an ủi.",
    personality: "điềm tĩnh, chính xác, đôi khi lạnh; luôn đếm kim trước khi dùng.",
    quote: "Một mũi kim đúng chỗ hơn trăm lời an ủi." },
  hongDan: { epithet: "Văn Hỏa", epithetMeaning: "lửa nhỏ nấu thuốc", faction: "phamBachHo", factionNote: "Lính Đằng Châu, theo về Hoa Lư", age: 31, hometown: "chợ bến Đằng Châu",
    intro: "Thầy thuốc chữa bỏng cho thợ lò Đằng Châu, theo quân y về Hoa Lư dù chồng vẫn ở phía bên kia.",
    backstory: "Hồng Đan là thầy thuốc ở chợ bến Đằng Châu, chuyên chữa bỏng và đau xương cho thợ lò. Cô thẳng tính, thương người, hơi ngang bướng, và hay sắc thuốc lâu hơn cần thiết vì sợ thuốc chưa đủ đậm.\n\nKhi đội quân y Hoa Lư đi qua, cô theo họ, dù chồng cô là quân sư Ninh Hỏa vẫn ở phía bên kia. Cô tin việc chữa người không nên chờ ai đồng ý. Cô vẫn đợi một ngày chồng mình cũng tìm đường sang.",
    personality: "thẳng, thương người, hơi ngang bướng; hay nấu thuốc quá lâu.",
    quote: "Thuốc sắc lửa nhỏ, lòng chữa lửa lớn." },
  beLien: { epithet: "Vô Kỳ", epithetMeaning: "không cờ, chữa mọi phe", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 23, hometown: "quê Tam Đái",
    intro: "Con gái một mưu sĩ Tam Đái, chọn nghề thuốc theo mẹ, rời cha sang cờ lau vì không muốn chữa người chỉ để họ đánh nhau tiếp.",
    backstory: "Mã Liên là con gái của mưu sĩ Mã Nhạc ở Tam Đái. Cô lớn lên bên mẹ làm thuốc nên chọn nghề y thay vì nghề mưu như cha. Cô kín đáo, cứng đầu, tử tế, và hiếm khi nói về cha mình.\n\nỞ đồn cũ, cô chữa cho người lính lành lặn chỉ để họ lại ra trận đánh nhau. Mã Liên rời cha sang với cờ lau, nơi cô có thể chữa cho bất cứ ai. Cô nói cô chữa người, không hỏi họ thuộc cờ nào.",
    personality: "kín đáo, cứng đầu, tử tế; ít khi nói chuyện cha.",
    quote: "Tôi chữa người, không hỏi họ thuộc cờ nào." },
  tieuMinh: { epithet: "Thiên Lý Y", epithetMeaning: "thầy thuốc đi ngàn dặm", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 27, hometown: "thầy thuốc dạo qua các làng",
    intro: "Thầy thuốc rong đi khắp các làng, từng chữa cho cả hai phía, theo cờ lau vì thấy đội này thật lòng lo cho người bệnh.",
    backstory: "Tiêu Minh là thầy thuốc rong, đeo túi thuốc đi hết làng này sang làng khác. Cô hoạt bát, nói nhiều, cười lớn, và đã từng chữa cho cả người của phe này lẫn phe kia mà không hỏi han gì.\n\nĐi nhiều, cô thấy đội quân nào cũng nói lo cho dân, nhưng ít đội để người bệnh ở lại phía sau mà vẫn có người chăm. Nghĩa quân cờ lau thì làm được. Tiêu Minh theo họ từ đó, vẫn đi khắp nơi như cũ, nhưng giờ đã có một nơi để trở về.",
    personality: "hoạt bát, nói nhiều, giản dị; cười lớn.",
    quote: "Đi nhiều mới biết bệnh nào cũng có nhà." },
  nhanTruc: { epithet: "Vô Ngôn", epithetMeaning: "kế hay không nói ra", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 34, hometown: "làng trúc",
    intro: "Người chép sổ của làng trúc, giỏi tính kế đường rừng, theo cờ lau để lo giấy tờ và đường tiếp tế.",
    backstory: "Nhan Trúc là người chép sổ cho cả làng trúc, giỏi tính toán những con đường xuyên rừng. Cô tỉ mỉ, mềm mỏng, khó đoán, và có thói quen chép lại những câu hay nghe được vào cuốn sổ riêng.\n\nNghĩa quân cờ lau cần người lo giấy tờ và đường tiếp tế qua rừng. Nhan Trúc nhận việc ấy. Kế của cô thường lặng lẽ, ít ai hay, cho đến khi lương thực đã tới nơi. Cô tin kế hay nhất là kế không cần nói ra.",
    personality: "tỉ mỉ, mềm mỏng, khó đoán; thích chép lại những câu hay.",
    quote: "Kế hay nhất là kế không phải nói ra." },
  maNhac: { epithet: "Hồi Thủ", epithetMeaning: "ngoái đầu vì thương con", faction: "nguyenKhoan", factionNote: "Lính Tam Đái, chưa theo về, đi cùng đội vì lệnh", age: 48, hometown: "chân núi Tam Đái",
    intro: "Thầy bói, quân sư đồn Tam Đái, đi cùng đội vì lệnh; con gái đã sang cờ lau, ông giả vờ không quan tâm.",
    backstory: "Mã Nhạc là thầy bói kiêm quân sư của đồn Tam Đái, chuyên gieo quẻ chọn ngày xuất quân. Ông thận trọng, khá mê tín, và việc gì cũng hỏi quẻ trước.\n\nCon gái ông, Mã Liên, đã rời đồn sang cờ lau. Ông đi cùng đội Hoa Lư theo lệnh, chưa thật sự theo về, và luôn tỏ ra không quan tâm đến con. Nhưng người trong đội để ý rằng mỗi lần gieo quẻ, ông đều lén hỏi thêm một quẻ cho con gái.",
    personality: "thận trọng, mê tín, thương con nhưng cứng miệng.",
    quote: "Quẻ nói đi, nhưng lòng cha vẫn ngoái lại." },
  tuKinh: { epithet: "Trắc Lộ", epithetMeaning: "đo từng con đường", faction: "kieuCongHan", factionNote: "Lính Phong Châu, theo về Hoa Lư", age: 39, hometown: "vùng núi Phong Châu",
    intro: "Người vẽ đường núi cho quân Phong Châu, theo về Hoa Lư vì muốn bản đồ của mình được dùng cho việc lớn hơn.",
    backstory: "Từ Kinh là người vẽ bản đồ đường núi cho đội lính vùng Phong Châu, tự vệ bằng cây cửu tiết tiên luôn đeo bên hông. Ông nghiêm khắc, cầu toàn, thích đo đạc mọi thứ, từ độ dốc của con đèo đến bề ngang con suối.\n\nÔng theo về Hoa Lư vì muốn những tấm bản đồ ông dày công vẽ được dùng cho một việc lớn hơn là giữ một góc núi. Ông hay nói con đường ngắn nhất là con đường mình đã tự đo.",
    personality: "nghiêm, hay dò, cầu toàn; thích đo mọi thứ.",
    quote: "Đường ngắn nhất là đường ta đã đo." },
  buiPhieu: { epithet: "Thanh Sổ", epithetMeaning: "sổ sách rõ ràng", faction: "ngoNhatKhanh", factionNote: "Lính Đường Lâm, theo về Hoa Lư", age: 33, hometown: "vùng Đường Lâm",
    intro: "Thư lại giữ sổ thuế và lương của đồn Đường Lâm, theo về Hoa Lư vì muốn sổ sách của mình có ích cho người.",
    backstory: "Bùi Phiêu là thư lại của đồn Đường Lâm, giữ chiếc tráp đựng sổ thuế và sổ lương. Anh khéo léo, hay cười nhẹ, nói chắc từng chữ, và ghét nhất là nợ nần không rõ ràng.\n\nNhiều năm ghi sổ, anh thấy thóc thu được chỉ đổ vào kho riêng của người cầm quyền. Bùi Phiêu theo về Hoa Lư, mang theo tráp sổ, muốn từng con số mình ghi có ích cho người dân. Anh tin sổ rõ thì lòng mới yên.",
    personality: "khéo, hay cười nhẹ, nói chắc từng chữ; ghét nợ.",
    quote: "Sổ rõ thì lòng yên." },
  nghiemThiet: { epithet: "Thiết Kỷ", epithetMeaning: "kỷ luật sắt", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 44, hometown: "quê gần Hoa Lư",
    intro: "Người giữ kỷ luật của nghĩa quân Hoa Lư, mặt lúc nào cũng nghiêm, trong lòng vẫn nhớ người bạn cũ ở Bình Kiều.",
    backstory: "Nghiêm Thiết quê ở gần Hoa Lư, từng làm đội trưởng trong thành trước khi theo cờ lau. Trong nghĩa quân, ông là người giữ kỷ luật, lúc nào cũng mang theo lệnh bài, ít khi khen ai.\n\nÍt người biết ông vẫn nhớ một người bạn cũ ở Bình Kiều, cả hai từng cùng cầm giáo canh thành. Ông không kể chuyện ấy, chỉ giữ gương mặt nghiêm như thường lệ. Ông tin quân kỷ là sợi dây giữ cả đội khỏi tan rã.",
    personality: "nghiêm, ngay, ít khen; luôn mang theo lệnh bài.",
    quote: "Quân kỷ là sợi dây giữ cả đội khỏi tan." },
  samTue: { epithet: "Tĩnh Thủy", epithetMeaning: "nước lặng, đọc được trước", faction: "kieuThuan", factionNote: "Lính Hồi Hồ, theo về Hoa Lư", age: 36, hometown: "đầm Hồi Hồ",
    intro: "Người cầm cờ lệnh của đội lau sậy Hồi Hồ, đọc được địa hình đầm, theo về Hoa Lư để đưa hiểu biết ấy vào thế trận chung.",
    backstory: "Sầm Tuệ là người cầm cờ lệnh của đội lính lau sậy vùng đầm Hồi Hồ. Cô đọc được địa hình đầm như đọc lòng bàn tay, biết chỗ nào nước sâu, chỗ nào bùn lún. Cô bình tĩnh, quả quyết, và hay vén tóc khi suy nghĩ.\n\nCô theo về Hoa Lư vì muốn những hiểu biết về đầm nước được dùng trong thế trận lớn. Cô thường nhắc đồng đội rằng nước lặng chưa chắc đã yên, phải đọc nó trước khi bước xuống.",
    personality: "bình tĩnh, quả quyết, hay suy xét; thường vén tóc khi nghĩ.",
    quote: "Nước lặng chưa chắc yên, ta đọc nó trước." },
  viTrieu: { epithet: "Chính Cổ", epithetMeaning: "trống đúng nhịp", faction: "nguyenThuTiep", factionNote: "Lính Tiên Du, theo về Hoa Lư", age: 31, hometown: "chân núi Tiên Du",
    intro: "Người cầm trống lệnh của quân Tiên Du, theo về Hoa Lư cùng em gái để đưa nhịp trống vào thế trận lớn hơn.",
    backstory: "Vi Triều là người cầm trống lệnh trong đội quân Tiên Du, giữ nhịp giỏi đến mức cả đội bước theo anh như một. Anh nhanh nhẹn, vui tính, thương em, và có tật gõ nhịp lên bất cứ thứ gì trong tầm tay.\n\nAnh theo về Hoa Lư trước, rồi nhắn em gái Vi Lam sang theo. Anh muốn đưa nhịp trống của mình vào một thế trận lớn hơn. Anh tin trống đúng nhịp thì quân đúng bước.",
    personality: "nhanh, vui, thương em; hay gõ nhịp lên mọi thứ.",
    quote: "Trống đúng nhịp, quân đúng bước." },
  tonDiem: { epithet: "Hỏa Lệnh", epithetMeaning: "lệnh ban thì lửa cũng nghe", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 33, hometown: "làng đúc",
    intro: "Người cầm cờ lệnh của đội thợ đúc, quen điều hành thợ bên lò lửa, theo cờ lau vì nghĩa quân cần người điều phối giỏi.",
    backstory: "Tôn Diệm lớn lên ở một làng đúc, quen cầm cờ lệnh điều hành cả đội thợ quanh lò lửa. Cô quyết đoán, sôi nổi, hơi gắt khi mệt, và trước mỗi buổi họp lại cẩn thận bó gọn chồng thẻ tre ghi việc.\n\nThấy nghĩa quân cờ lau đông người mà thiếu người điều phối, cô theo họ. Từ đó, từ việc đúc giáo đến việc chia quân, việc gì qua tay cô cũng chạy đúng hẹn. Cô hay nói lệnh đã ban thì lửa cũng phải nghe.",
    personality: "quyết đoán, sôi nổi, gắt khi mệt; hay bó thẻ tre trước khi họp.",
    quote: "Lệnh đã ban thì lửa cũng phải nghe." },
  bachNoLang: { epithet: "Bạch Nỏ Lang", epithetMeaning: "", faction: "ngoXuongXi", factionNote: "Lính Bình Kiều, theo về Hoa Lư", age: 52, hometown: "thành lũy đất ở Bình Kiều",
    intro: "Lão xạ thủ từng giữ lũy Bình Kiều suốt một mùa vây, nay mang hộp tên đồng về Hoa Lư, chỉ xin được giữ lũy.",
    backstory: "Đoàn Cự là xạ thủ trấn thành lâu năm của Bình Kiều. Có một mùa thành bị vây, ông đứng trên lũy từ đầu đến cuối, đếm từng mũi tên còn lại trong hộp và không để phí phát nào. Đến ngày cổng vỡ, ông là một trong số ít người còn sống sót. Người trong thành gọi ông là Bạch Nỏ Lang.\n\nKhi Bình Kiều đổi chủ, ông mang hộp tên đồng sang Hoa Lư. Ông không xin chức tước gì, chỉ xin được giao một đoạn lũy để giữ. Tối nào ông cũng lau nỏ và đếm lại tên, như thể mùa vây năm ấy chưa từng kết thúc.",
    personality: "kiệm lời, kỷ luật, khó gần; mỗi tối lau nỏ và đếm lại tên trong hộp.",
    quote: "Một mũi tên, một kẻ địch. Đừng bắt ta bắn hai lần." },
  thanhLamXa: { epithet: "Thanh Lâm Xạ", epithetMeaning: "", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 27, hometown: "bản làng trong rừng tre phía tây Hoa Lư",
    intro: "Người dẫn đường núi tre, từng đưa hàng trăm người chạy loạn qua rừng không sót một ai, nay mở đường cho các đạo quân cờ lau.",
    backstory: "Quản Hiên sống ở một bản làng giữa rừng tre phía tây Hoa Lư. Chị thuộc từng lối mòn, từng khe suối, và chỉ cần nhìn lá tre là biết đường nào dẫn ra suối, đường nào vào ngõ cụt.\n\nMùa loạn, chị dẫn hàng trăm người chạy loạn băng rừng mà không để lạc ai. Cây cung tre dài trên vai chỉ được giương lên khi có kẻ đuổi theo. Nghe chuyện ấy, nghĩa quân Hoa Lư tìm đến mời chị làm người mở đường cho các đạo quân đi rừng. Chị nhận lời, và trước mỗi chuyến đi lại tết lại bím tóc thật chặt.",
    personality: "mềm mỏng khi nói chuyện, tuyệt đối bình tĩnh lúc kéo cung; hay tết lại bím tóc trước khi lên đường.",
    quote: "Rừng không hại ai. Chỉ người lạc lối mới sợ rừng." },
  lamGiangPhiDiep: { epithet: "Lam Giang Phi Diệp", epithetMeaning: "", faction: "tranLam", factionNote: "Lính Bố Hải, đi cùng Hoa Lư theo lời kết minh", age: 19, hometown: "bến sông Bố Hải",
    intro: "Chàng trinh sát trẻ lớn lên trên bến Bố Hải, đọc dòng chảy từ khi chưa biết chữ, theo cha sang Hoa Lư khi hai bên kết minh.",
    backstory: "Thái Diệp là con trai của Thái Hà, lớn lên trên bến sông Bố Hải. Cậu đọc được dòng chảy và dấu thuyền từ khi chưa biết chữ, nhìn mặt nước là biết thuyền nào vừa đi qua.\n\nCậu làm trinh sát cho quân Bố Hải, chọn phi tiêu lá liễu thay cho nỏ để luồn qua những lối hẹp ven bờ. Khi Bố Hải kết minh với cờ lau, cậu sang Hoa Lư trước, rồi cha cậu cũng theo sang. Cậu nhanh nhẹn, ham thắng, hơi liều, và luôn muốn tới nơi trước cả dòng nước.",
    personality: "nhanh nhẹn, ham thắng, hơi liều; hay ngồi đếm thuyền trên sông.",
    quote: "Nước chảy đâu, tin tới đó. Tôi tới trước nước." },
  xichDiemLuan: { epithet: "Xích Diệm Luân", epithetMeaning: "", faction: "phamBachHo", factionNote: "Lính Đằng Châu, theo về Hoa Lư", age: 26, hometown: "chợ bến Đằng Châu",
    intro: "Nữ hộ vệ giữ kho lương Đằng Châu qua một đêm hỏa hoạn, theo anh trai Lý Liệt về Hoa Lư.",
    backstory: "Lý Diệm là em gái của Lý Liệt, từng làm hộ vệ kho lương ở Đằng Châu. Chị quyết liệt, thẳng tính, giữ lời, và lúc nào cũng đeo chùm chìa khóa kho bằng đồng bên hông.\n\nMột đêm, kho lương bốc cháy giữa lúc các phe tranh nhau. Chị cầm phi luân đứng giữ cửa kho đến sáng, cứu được gần nửa số lương của cả vùng. Sau đêm đó, chị cùng anh trai theo về Hoa Lư. Chị nói lửa đã cháy một lần, lần này chị sẽ đứng chắn trước nó.",
    personality: "quyết liệt, thẳng tính, giữ lời; luôn đeo chùm chìa kho đồng bên hông.",
    quote: "Lửa đã cháy một lần. Lần này ta đứng trước nó." },
  tranSonThach: { epithet: "Trấn Sơn Thạch", epithetMeaning: "", faction: "nguyenKhoan", factionNote: "Lính Tam Đái, theo về Hoa Lư", age: 24, hometown: "làng đá dưới chân đèo Tam Đái",
    intro: "Chàng trai giữ lối đèo Tam Đái, từng một mình ném đá chặn quân cướp cho dân làng rút, theo anh trai Kha Sơn về Hoa Lư.",
    backstory: "Kha Thạch là em trai của Kha Sơn, sống ở làng đá dưới chân đèo Tam Đái. Anh được giao giữ lối đèo cho làng. Có lần quân cướp tràn qua, anh một mình nhặt đá ném chặn đường để dân làng kịp rút lên núi.\n\nTừ hôm đó, anh luôn mang theo túi đan mây bọc da đựng những viên phi hoàng thạch tự tay đẽo dẹt. Khi Tam Đái tan, anh rời đồn theo về Hoa Lư, và người anh trai ít lời cũng lặng lẽ đi theo. Anh chất phác, kiên nhẫn, lúc nghỉ lại ngồi đẽo đá.",
    personality: "chất phác, kiên nhẫn, ít khi nổi giận; hay đẽo đá lúc nghỉ.",
    quote: "Đá nhỏ mà trúng chỗ thì núi cũng phải dừng." },
  loiMinhXa: { epithet: "Lôi Minh Xạ", epithetMeaning: "", faction: "kieuCongHan", factionNote: "Lính Phong Châu, theo về Hoa Lư", age: 29, hometown: "xóm núi gần ngã ba Bạch Hạc",
    intro: "Người truyền tin miền núi Phong Châu, chạy suốt đêm qua triền dốc để quân lệnh tới đúng nơi.",
    backstory: "Lương Triệt là người truyền tin ở xóm núi gần ngã ba Bạch Hạc, quen chạy suốt đêm qua những triền dốc để đưa quân lệnh. Phi châm bản lớn được chọn làm vũ khí vì gọn, đủ bảo vệ bức tin trong người mà không làm chậm bước chân.\n\nChiếc chuông đồng cũ đeo bên hông là dấu để các trạm nhận ra Lương Triệt trong mưa đêm, nhưng khi đang rình địch thì chuông không bao giờ kêu. Khi Phong Châu đổi chủ, Lương Triệt theo về Hoa Lư, vẫn giữ một nguyên tắc: tin tới nơi rồi mới được nghỉ.",
    personality: "chính xác, cẩn trọng, nói ngắn gọn như đọc lệnh; không bao giờ để chuông kêu khi đang rình.",
    quote: "Tin tới nơi, người mới được nghỉ." },
  tatPhongLang: { epithet: "Tật Phong Lăng", epithetMeaning: "", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 23, hometown: "trạm ngựa trên đèo gió",
    intro: "Nữ kỵ trạm trên đèo gió, dùng dải lụa hiệu báo tin khi gió át cả tiếng trống, theo cờ lau để các trạm ngựa thôi bị đốt.",
    backstory: "Giáp Yến là nữ kỵ trạm ở một trạm ngựa trên đèo cao. Khi gió lớn át cả tiếng trống, chị dùng dải lụa hiệu nhiều màu để báo tin từ đỉnh đèo này sang đỉnh đèo khác. Qua nhiều năm luyện, dải lụa trong tay chị có thể vươn ra quất như roi.\n\nThời loạn, quân cướp nhiều lần đốt các trạm ngựa trên núi. Chị theo cờ lau để những trạm ấy được yên. Chị phóng khoáng, vui tính, không chịu ngồi yên, và hay hát vang mỗi khi phi ngựa qua đèo.",
    personality: "phóng khoáng, vui tính, không chịu đứng yên; hay hát khi cưỡi ngựa.",
    quote: "Gió đổi hướng thì lụa đổi màu. Nhìn kỹ mà theo." },
  bachPhongDao: { epithet: "Bạch Phong Đao", epithetMeaning: "", faction: "lyKhue", factionNote: "Lính Siêu Loại, theo về Hoa Lư", age: 30, hometown: "thành Siêu Loại",
    intro: "Nữ cận vệ phủ Siêu Loại, giữ nửa chiếc ấn đồng của người chủ cũ, rời thành đi tìm nửa còn lại rồi ở lại Hoa Lư.",
    backstory: "Phan Quyên là nữ cận vệ trong phủ Siêu Loại. Chị quan sát rất lâu trước khi rút dao, và mỗi động tác đều không thừa. Bên hông phải chị luôn có một vỏ dao để trống, không ai biết vì sao.\n\nChị giữ nửa chiếc ấn đồng, kỷ vật của người chủ cũ. Khi thành đổi chủ, chị mang nửa ấn ấy đi tìm nửa còn lại. Con đường dẫn chị tới Hoa Lư, và chị ở lại đó. Chị tin nhìn đủ lâu thì chỉ cần ra tay một lần.",
    personality: "trầm tĩnh, kiệm động tác, khó đoán; vỏ dao bên hông phải luôn để trống.",
    quote: "Nhìn đủ lâu thì chỉ cần ra tay một lần." },
  docAnh: { epithet: "Độc Ảnh", epithetMeaning: "", faction: "kieuThuan", factionNote: "Lính Hồi Hồ, theo về Hoa Lư", age: 33, hometown: "rừng già Hồi Hồ",
    intro: "Trinh sát rừng già Hồi Hồ, biết từng lá thuốc lá độc, theo về Hoa Lư để dẫn đường qua những cánh rừng sâu.",
    backstory: "Nông Sâm là trinh sát rừng ở vùng rừng già Hồi Hồ, biết từng loại lá thuốc và lá độc của miền tây. Hộp kim nhỏ là dấu nghề, còn lọ thảo mộc bên hông vừa để chữa vết thương vừa để tẩm kim.\n\nNông Sâm trầm lặng, tỉ mỉ, ít tin người lạ, và có thói quen đưa lá lên ngửi trước khi bước tiếp. Khi Hồi Hồ bị dẹp, Nông Sâm theo về Hoa Lư, vì nghĩa quân cần người dẫn đường qua rừng sâu, nơi một chiếc lá có thể cứu người hoặc giết người.",
    personality: "trầm lặng, tỉ mỉ, ít tin người lạ; hay ngửi lá cây trước khi bước tiếp.",
    quote: "Rừng có thuốc thì cũng có độc. Biết phân biệt mới sống được." },
  hanGiangKhach: { epithet: "Hàn Giang Khách", epithetMeaning: "", faction: "luDuong", factionNote: "Lính Tế Giang, theo về Hoa Lư", age: 36, hometown: "bến đò Tế Giang",
    intro: "Nữ giang hồ ven sông Tế Giang giấu thân phận sau dáng vẻ mệt mỏi, nay canh bến đò cho Hoa Lư.",
    backstory: "Âu Thu là một nữ giang hồ sống ven sông Tế Giang. Chị mặc áo tơi, đội nón rộng vành, giấu thân phận sau dáng vẻ mệt mỏi. Một lưỡi dao ẩn buộc dưới cẳng tay phải là thứ duy nhất chị không bao giờ tháo ra.\n\nKhi Tế Giang về với Hoa Lư, chị nhận việc canh bến đò. Ngày ngày chị ngồi uống trà nhìn sông, và chỉ ra tay khi có kẻ làm hại người đi đò. Ngoài mặt chị lạnh nhạt, nhưng ai từng được chị cứu đều biết chị trọng nghĩa hơn ai hết.",
    personality: "lạnh nhạt bên ngoài, trọng nghĩa bên trong; hay ngồi uống trà nhìn sông.",
    quote: "Sông lặng không có nghĩa là không có sóng ngầm." },
  xichDa: { epithet: "Xích Dạ", epithetMeaning: "", faction: "nguyenSieu", factionNote: "Lính Tây Phù Liệt, theo về Hoa Lư", age: 31, hometown: "xóm ven thành Tây Phù Liệt",
    intro: "Kẻ đột kích đêm của Tây Phù Liệt, hai tay hai đao ra đòn lệch nhịp, theo về Hoa Lư cùng người đồng đội cũ.",
    backstory: "Tiết Dạ là kẻ đột kích đêm của quân Tây Phù Liệt. Trên vai Tiết Dạ còn một mảnh vải cháy xém từ trận đốt trại năm nào. Hai thanh đao giống hệt nhau, nhưng hai tay ra đòn lệch nhịp, khiến đối thủ không đoán được đường đao.\n\nTiết Dạ nóng nảy, liều lĩnh, nhưng rất trung thành với đồng đội, và đêm nào chưa mài đao thì không ngủ được. Khi Tây Phù Liệt bị dẹp, Tiết Dạ theo về Hoa Lư cùng một người đồng đội cũ. Với Tiết Dạ, đêm càng tối thì đao càng sáng.",
    personality: "nóng nảy, liều lĩnh, rất trung thành với đồng đội; không ngủ được nếu chưa mài đao.",
    quote: "Đêm càng tối, đao càng sáng." },
  diaAn: { epithet: "Địa Ẩn", epithetMeaning: "", faction: "doCanhThac", factionNote: "Lính Đỗ Động, theo về Hoa Lư", age: 25, hometown: "vùng đồi đá Đỗ Động",
    intro: "Trinh sát công sự Đỗ Động, leo vách đá và luồn qua chân lũy không ai hay, theo về Hoa Lư sau khi Đỗ Động bị phá.",
    backstory: "Cát Tàng là trinh sát công sự ở vùng đồi đá Đỗ Động, quen bám vách đá và luồn qua chân lũy địch mà không ai hay. Bộ găng ba vuốt trên tay trông như móng thú săn, nhưng thật ra chỉ là dụng cụ của người leo đá giỏi nhất vùng.\n\nCát Tàng kiên nhẫn, ít nói, quan sát rất lâu, và lúc nghỉ luôn tìm chỗ cao nhất để ngồi. Sau khi Đỗ Động bị phá, Cát Tàng theo về Hoa Lư, mang theo sợi dây móc chưa từng tuột tay. Với Cát Tàng, bức tường nào cũng có kẽ, chỉ cần đợi.",
    personality: "kiên nhẫn, im lặng, quan sát lâu; thích ngồi trên chỗ cao nhất.",
    quote: "Tường nào cũng có kẽ. Chỉ cần đợi." },
  loiAnh: { epithet: "Lôi Ảnh", epithetMeaning: "", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 22, hometown: "xóm thợ rèn Hoa Lư",
    intro: "Nữ truyền tin đột kích, con nhà thợ rèn Hoa Lư, đeo phù hiệu đồng nứt từ trận đầu tiên của cờ lau.",
    backstory: "Mẫn Tuyên là con gái một nhà thợ rèn ở Hoa Lư. Cô làm truyền tin đột kích cho nghĩa quân, đeo trước ngực chiếc phù hiệu đồng đã nứt từ trận đánh đầu tiên của cờ lau.\n\nCô không mang nỏ vì muốn chạy nhanh hơn mọi người. Thứ duy nhất cô mang theo là một chiếc hộp ám khí đóng kín do cha rèn cho, chỉ mở ra khi đường lui đã bị chặn. Cô nhanh nhảu, tò mò, hay cười, và lúc rảnh thích tháo tung mọi đồ vật để xem bên trong.",
    personality: "nhanh nhảu, tò mò, hay cười; thích tháo lắp đồ đạc.",
    quote: "Mở hộp ra thì đừng hỏi ta đã cảnh báo chưa." },
  voAnh: { epithet: "Vô Ảnh", epithetMeaning: "", faction: "hoaLu", factionNote: "Nghĩa quân Hoa Lư", age: 27, hometown: "các làng hội hè ven sông",
    intro: "Nữ nhạc công lang bạt, dùng tiếng sáo làm hiệu liên lạc giữa các làng mùa loạn, nay thổi sáo cho cờ lau.",
    backstory: "Liễu Thiều là nữ nhạc công lang bạt qua các làng hội hè ven sông. Mùa loạn, cô dùng tiếng sáo trúc làm hiệu liên lạc giữa các làng, mỗi điệu sáo là một lời nhắn. Chiếc vòng sợi lau đeo ở đai là quà của một đứa trẻ ở Hoa Lư.\n\nVẻ thư thái của cô che giấu một thứ âm công sắc và ngắn, đủ làm kẻ địch choáng váng trước khi kịp rút gươm. Cô hay đùa, khó nắm bắt, và đến làng mới nào cũng thổi một bài trước. Cô thường bảo kẻ địch hãy nghe hết bài rồi hãy đánh.",
    personality: "thư thái, hay đùa, khó nắm bắt; thổi sáo mỗi khi đến một làng mới.",
    quote: "Nghe hết bài này rồi hãy đánh." },
};

/**
 * Hai nhân vật đặc biệt hư cấu (không thuộc ALL_COMPANIONS). Chữ tóm từ hồ sơ đã duyệt docs/03-characters/minh-nguyet.md
 * và vu-phong.md; sửa một nơi thì sửa cả hai.
 */
export const SPECIAL_LORE: Readonly<Record<string, CharacterLore>> = {
  minhNguyet: { epithet: "Vạn Tượng Hành Giả", epithetMeaning: "người đi đường thông muôn nghề", faction: "hoaLu", factionNote: "Lữ khách, đồng hành cùng nghĩa quân Hoa Lư", age: 25, hometown: "không rõ quê, đi khắp xóm ven sông và đường núi",
    intro: "Nữ lữ khách đi qua bao xóm sông đường núi, học đủ tám nghề vì mỗi chuyến đi buộc nàng phải biết thêm một nghề.",
    backstory: "Minh Nguyệt đi qua những xóm ven sông và những con đường núi. Trên đường, nàng học cách giữ lương như người lính, chăm người bị thương như thầy thuốc, đọc thế trận như quân sư, và tự bảo vệ mình như một người cầm kiếm. Nàng không học tám nghề để đứng trên ai: mỗi nghề là lời giải cho một tình huống mà chuyến đi buộc nàng đối diện.\n\nMặt ngọc giọt nước trên cổ là kỷ vật nàng không bao giờ rời. Khi gặp nghĩa quân Hoa Lư, nàng đi cùng họ một chặng đường. Nàng ấm áp, nhanh trí, nhưng hay ôm hết việc về mình thay vì nhờ đồng đội.",
    personality: "ấm áp, nhanh trí, hơi tinh nghịch khi nghỉ; vào trận thì gọn và biết giữ sức. Hay nhận quá nhiều việc về mình thay vì nhờ đồng đội.",
    quote: "Mỗi người một sở trường. Để ta nối chúng lại." },
  vuPhong: { epithet: "Vân Du Tử", epithetMeaning: "kẻ rong chơi trên mây", faction: "hoaLu", factionNote: "Kẻ rong ruổi, không thuộc cờ hiệu nào, giúp Hoa Lư theo ý mình", age: 28, hometown: "không rõ quê, theo gió qua bến sông, chân núi, chợ phiên",
    intro: "Kẻ rong chơi không thuộc cờ hiệu nào, giúp ai cần rồi đi tiếp trước khi bị mời ở lại.",
    backstory: "Trần Vũ Phong không thuộc về một trại, một cờ hiệu nào. Anh đi theo gió và mây qua các bến sông, chân núi, chợ phiên. Ai cần người dẫn đường, một cánh tay giữ đò hay một lời gỡ rối thì anh giúp, rồi lặng lẽ đi tiếp trước khi bị mời ở lại. Người đi đường đặt cho anh danh xưng Vân Du Tử, nghe như đùa mà anh cũng nhận luôn.\n\nHình xăm trên người là cách anh ghi nhớ: mỗi vùng là một chặng đường, một lời hứa, hoặc một người đã gặp. Anh giúp Hoa Lư theo ý mình, chứ không vì lệnh ai. Anh chỉ nghiêm mặt lại khi thấy người yếu thế bị ép.",
    personality: "nhàn nhã, hay cười nửa miệng, câu nào cũng chừa đường lui; quan sát rất kỹ, nhớ mặt và nhớ ơn. Chỉ nghiêm lại khi có người yếu thế bị ép.",
    quote: "Gió đổi chiều thì ta đổi đường, chứ không đổi ý." },
};

/** Mức chắc chắn: `chot` hiển thị cho người chơi; `goiMo` chỉ ghi nội bộ để viết thoại, có thể đổi. */
export type RelationLevel = "chot" | "goiMo";

/**
 * Một mối quan hệ giữa hai nhân vật. `aIs` là người A là gì của B, `bIs` là người B là gì của A.
 * Quan hệ nằm ở bảng riêng, hồ sơ từng người không viết cứng: thêm nhân vật mới chỉ là thêm dòng, không sửa hồ sơ cũ.
 */
export interface Relation {
  readonly code: string;
  readonly a: string;
  readonly b: string;
  readonly aIs: string;
  readonly bIs: string;
  readonly level: RelationLevel;
}

export const RELATIONS: readonly Relation[] = [
  { code: "R1", a: "tranCuong", b: "chauNgoc", aIs: "Anh", bIs: "Em gái", level: "chot" },
  { code: "R2", a: "thaiHa", b: "lamGiangPhiDiep", aIs: "Cha", bIs: "Con trai", level: "chot" },
  { code: "R3", a: "khaSon", b: "tranSonThach", aIs: "Anh", bIs: "Em trai", level: "chot" },
  { code: "R4", a: "lyLiet", b: "xichDiemLuan", aIs: "Anh", bIs: "Em gái", level: "chot" },
  { code: "R5", a: "hongDan", b: "ninhHoa", aIs: "Vợ", bIs: "Chồng", level: "chot" },
  { code: "R6", a: "maNhac", b: "beLien", aIs: "Cha", bIs: "Con gái", level: "chot" },
  { code: "R7", a: "viTrieu", b: "daoLam", aIs: "Anh", bIs: "Em gái", level: "goiMo" },
  { code: "R8", a: "lieuYen", b: "voAnh", aIs: "Chị em", bIs: "Chị em", level: "goiMo" },
  { code: "R9", a: "doanNham", b: "diaAn", aIs: "Thầy", bIs: "Học trò", level: "goiMo" },
  { code: "R10", a: "quachAn", b: "hanGiangKhach", aIs: "Thầy", bIs: "Học trò", level: "goiMo" },
  { code: "R11", a: "nghiemThiet", b: "caoKien", aIs: "Bạn cũ", bIs: "Bạn cũ", level: "goiMo" },
  { code: "R12", a: "lamTung", b: "hoangMoc", aIs: "Cậu", bIs: "Cháu", level: "goiMo" },
  { code: "R13", a: "tongTan", b: "loiMinhXa", aIs: "Thầy", bIs: "Học trò", level: "goiMo" },
  { code: "R14", a: "damThao", b: "lucDiep", aIs: "Chị em họ", bIs: "Chị em họ", level: "goiMo" },
  { code: "R15", a: "xichDa", b: "truongViem", aIs: "Đồng đội cũ", bIs: "Đồng đội cũ", level: "goiMo" },
  // Nhân vật có thật: chỉ quan hệ sử chép (S01 mục 967, S12 mục 969).
  { code: "H1", a: "dinhBoLinh", b: "dinhLien", aIs: "Cha", bIs: "Con trưởng", level: "chot" },
  { code: "H2", a: "tranLam", b: "dinhBoLinh", aIs: "Cha nuôi", bIs: "Con nuôi", level: "chot" },
];

/** Tiểu sử của mọi nhân vật: hư cấu (CHARACTER_LORE, SPECIAL_LORE) hoặc có thật (HISTORICAL_LORE). */
export function loreOf(id: string): CharacterLore | undefined {
  return CHARACTER_LORE[id] ?? SPECIAL_LORE[id] ?? HISTORICAL_LORE[id];
}

export interface RelatedPerson {
  readonly id: string;
  readonly name: string;
  /** Người kia là gì của nhân vật đang xem ("Em gái", "Cha"…). */
  readonly role: string;
}

/** Người liên quan đến `id`. Mặc định chỉ mức `chot` (phần người chơi thấy); `goiMo` cho công cụ nội bộ. */
export function relatedTo(id: string, levels: readonly RelationLevel[] = ["chot"]): readonly RelatedPerson[] {
  const nameOf = (x: string) => (x === "dinhBoLinh" ? "Đinh Bộ Lĩnh" : ALL_COMPANIONS.find((c) => c.id === x)?.name ?? x);
  const out: RelatedPerson[] = [];
  for (const r of RELATIONS) {
    if (!levels.includes(r.level)) continue;
    if (r.a === id) out.push({ id: r.b, name: nameOf(r.b), role: r.bIs });
    else if (r.b === id) out.push({ id: r.a, name: nameOf(r.a), role: r.aIs });
  }
  return out;
}
