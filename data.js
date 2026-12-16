/* =========================================================
   HUẾ FILM LOCATION BANK — DỮ LIỆU MẪU + BỘ TỪ KHÓA
   ---------------------------------------------------------
   File này là "trái tim" của hệ thống. Đội có thể sửa trực tiếp:
   - TAXONOMY: bộ từ khóa (tag) + các từ đồng nghĩa người dùng hay gõ.
   - GROUPS: trọng số chấm điểm (tổng = 100).
   - LOCATIONS: hồ sơ từng địa điểm.
   LƯU Ý: Các thuộc tính bối cảnh dưới đây là DỮ LIỆU MẪU, đội cần
   khảo sát thực địa, xác minh, rồi đổi "xac_minh" thành "đã xác minh".
   Tọa độ là gần đúng, cần kiểm tra lại trên OpenStreetMap.
   ========================================================= */

const TAXONOMY = {
  phong_cach: {
    label: "Phong cách",
    tags: {
      "cổ kính": ["cổ kính", "cổ xưa", "xưa cũ", "rêu phong", "phong rêu", "trầm mặc", "hoài cổ", "thời xưa", "ngày xưa", "lâu đời", "cổ điển", "xưa", "truyền thống"],
      "cung đình": ["cung đình", "hoàng cung", "cung điện", "nhà vua", "vua", "hoàng gia", "triều đình", "triều nguyễn", "hoàng thành", "hoàng tộc", "lăng tẩm", "lăng"],
      "tâm linh": ["tâm linh", "chùa", "ngôi chùa", "thiền", "phật", "đền", "miếu", "tôn giáo", "nhà sư", "linh thiêng"],
      "làng quê": ["làng quê", "làng", "nông thôn", "thôn quê", "đồng quê", "dân dã", "mộc mạc", "bình dị"],
      "kiến trúc Pháp": ["kiến trúc pháp", "kiểu pháp", "người pháp", "thời pháp", "pháp thuộc", "thuộc địa", "đông tây", "châu âu", "giao thoa"],
      "đô thị": ["đô thị", "thành phố", "phố", "đường phố", "hiện đại", "sầm uất", "chợ"],
      "học đường": ["học đường", "trường học", "sân trường", "lớp học", "học trò", "học sinh", "mái trường"],
      "thiên nhiên hoang sơ": ["hoang sơ", "hoang dã", "nguyên sơ", "thiên nhiên", "hẻo lánh"]
    }
  },
  canh_quan: {
    label: "Cảnh quan",
    tags: {
      "cây xanh": ["cây xanh", "nhiều cây", "cây cối", "cổ thụ", "cây cổ thụ", "bóng mát", "xanh mát", "cây", "rừng"],
      "mặt nước": ["mặt nước", "sông nước", "bờ sông", "bên sông", "ven sông", "bờ hồ", "bên hồ", "hồ sen", "nước", "sông", "hồ", "ao", "đầm", "suối", "bến", "đầm phá", "phá tam giang"],
      "rừng thông": ["rừng thông", "đồi thông", "thông"],
      "đồi núi": ["đồi núi", "đồi cao", "trên cao", "nhìn xuống", "toàn cảnh", "đồi", "núi", "dốc"],
      "đồng lúa": ["đồng lúa", "cánh đồng", "ruộng lúa", "đồng ruộng", "ruộng", "lúa"],
      "vườn": ["nhà vườn", "khu vườn", "vườn", "hoa", "sen", "cây cảnh"],
      "kiến trúc gạch đá": ["bậc thang", "bậc đá", "tường thành", "tường rêu", "gạch", "đá", "cổng", "tường"],
      "không gian rộng": ["không gian rộng", "rộng lớn", "mênh mông", "bao la", "khoáng đạt", "quảng trường", "sân rộng", "rộng"]
    }
  },
  khong_khi: {
    label: "Không khí",
    tags: {
      "yên tĩnh": ["yên tĩnh", "tĩnh lặng", "yên bình", "thanh bình", "bình yên", "vắng lặng", "tĩnh mịch", "êm đềm", "thư thái", "im lặng"],
      "trang nghiêm": ["trang nghiêm", "uy nghi", "uy nghiêm", "nghiêm trang", "trang trọng", "oai nghiêm"],
      "lãng mạn": ["lãng mạn", "thơ mộng", "mơ mộng", "tình tứ"],
      "u buồn": ["u buồn", "buồn", "cô đơn", "hoài niệm", "man mác", "u tịch", "trầm mặc", "sâu lắng"],
      "nhộn nhịp": ["nhộn nhịp", "đông vui", "náo nhiệt", "sôi động", "tấp nập", "ồn ào", "đông đúc"],
      "hùng vĩ": ["hùng vĩ", "kỳ vĩ", "hoành tráng", "đồ sộ", "bề thế", "choáng ngợp"]
    }
  },
  loai_canh: {
    label: "Loại cảnh",
    tags: {
      "đối thoại": ["nói chuyện", "trò chuyện", "đối thoại", "tâm sự", "gặp nhau", "gặp gỡ", "trao đổi"],
      "tình cảm": ["tình cảm", "hẹn hò", "tỏ tình", "cầu hôn", "cặp đôi", "đôi lứa", "chia tay", "tình yêu"],
      "lịch sử / cổ trang": ["cổ trang", "lịch sử", "dã sử", "triều đại", "phim xưa", "cung đấu"],
      "gia đình": ["gia đình", "bữa cơm", "ông bà", "cha mẹ", "con cháu", "sinh hoạt", "đời thường"],
      "nghi lễ": ["nghi lễ", "lễ hội", "tế lễ", "nghi thức", "đám cưới", "rước", "cúng", "tế", "lễ"],
      "nhân vật đơn": ["một mình", "độc thoại", "suy tư", "đơn độc", "cô độc", "chiêm nghiệm", "nhân vật đơn"],
      "đám đông": ["đông người", "đám đông", "tập thể", "quần chúng", "nhiều người", "đoàn người", "diễu hành"],
      "hành động": ["hành động", "rượt đuổi", "đánh nhau", "võ thuật", "chiến đấu", "giao chiến", "đấu trường", "đuổi bắt"]
    }
  },
  thoi_gian: {
    label: "Thời gian",
    tags: {
      "bình minh": ["bình minh", "sáng sớm", "rạng đông", "sớm mai", "mặt trời mọc", "buổi sáng"],
      "ban ngày": ["ban ngày", "buổi trưa", "giữa trưa", "trưa", "nắng"],
      "buổi chiều": ["buổi chiều", "xế chiều", "chiều"],
      "hoàng hôn": ["hoàng hôn", "chiều tà", "mặt trời lặn", "tà dương", "chạng vạng", "ráng chiều"],
      "ban đêm": ["ban đêm", "buổi tối", "về đêm", "lên đèn", "đêm", "tối"]
    }
  },
  quy_mo: {
    label: "Quy mô đoàn/nhân vật",
    tags: {
      "nhỏ (1–3 người)": [],
      "vừa (4–15 người)": [],
      "lớn (trên 15 người)": ["quy mô lớn", "hoành tráng"]
    }
  },
  san_xuat: {
    label: "Điều kiện sản xuất",
    tags: {
      "dễ tiếp cận": ["dễ tiếp cận", "dễ đi lại", "dễ đi", "gần trung tâm", "thuận tiện", "gần"],
      "ít khách": ["ít khách", "vắng khách", "ít người", "vắng", "không đông"]
    }
  },
  trong_ngoai: {
    label: "Trong/ngoài",
    tags: {
      "trong nhà": ["trong nhà", "nội thất", "trong phòng", "bên trong"],
      "ngoài trời": ["ngoài trời", "ngoại cảnh"]
    }
  }
};

/* Trọng số = quy tắc của hệ thống, do con người đặt, AI không được tự đổi. */
const GROUPS = [
  { key: "loai_canh",   label: "Loại cảnh",              w: 25, fields: ["loai_canh"] },
  { key: "phong_cach",  label: "Phong cách hình ảnh",    w: 20, fields: ["phong_cach"] },
  { key: "canh_quan",   label: "Cảnh quan",              w: 15, fields: ["canh_quan"] },
  { key: "thoi_gian",   label: "Thời gian",              w: 10, fields: ["thoi_gian"] },
  { key: "quy_mo",      label: "Nhân vật / quy mô",      w: 10, fields: ["quy_mo"] },
  { key: "san_xuat",    label: "Điều kiện sản xuất",     w: 10, fields: ["san_xuat"] },
  { key: "khac",        label: "Yêu cầu khác",           w: 10, fields: ["khong_khi", "trong_ngoai"] }
];

/* Những thứ người dùng có thể hỏi nhưng kho dữ liệu CHƯA có → hệ thống phải nói thật. */
const OUT_OF_SCOPE = ["bãi biển", "biển", "tuyết", "sa mạc", "thác nước", "thác", "hang động", "cao ốc", "nhà cao tầng", "sân bay", "núi tuyết", "nhà ga", "bệnh viện"];

const SRC_TT = { ten: "Trung tâm Bảo tồn Di tích Cố đô Huế", url: "https://hueworldheritage.org.vn" };
const SRC_UNESCO = { ten: "UNESCO – Complex of Huế Monuments", url: "https://whc.unesco.org/en/list/678" };
const SRC_OSM = { ten: "OpenStreetMap (tọa độ)", url: "https://www.openstreetmap.org" };
const UNESCO = "Thuộc Quần thể Di tích Cố đô Huế (UNESCO, 1993)";

const LOCATIONS = [
  {
    id: "ngo-mon", ten: "Ngọ Môn – Hoàng thành (Đại Nội)", loai: "Cung điện, thành quách",
    lat: 16.4669, lng: 107.5791, dia_chi: "Trung tâm Kinh thành Huế",
    mo_ta: "Cổng chính và không gian Hoàng thành với sân rộng, lầu gác, hồ và hào nước bao quanh.",
    phong_cach: ["cung đình", "cổ kính"], canh_quan: ["kiến trúc gạch đá", "không gian rộng", "mặt nước"],
    khong_khi: ["trang nghiêm", "hùng vĩ"], loai_canh: ["lịch sử / cổ trang", "nghi lễ", "đám đông"],
    thoi_gian: ["ban ngày", "hoàng hôn", "ban đêm"], quy_mo: ["vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời", "trong nhà"], tiep_can: "dễ", khach: "cao", tieng_on: "trung bình",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Lượng khách tham quan rất đông ban ngày; cần xin phép và bố trí giờ quay phù hợp.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  },
  {
    id: "lang-tu-duc", ten: "Lăng Tự Đức (Khiêm Lăng)", loai: "Lăng tẩm",
    lat: 16.4335, lng: 107.5657, dia_chi: "Phía tây nam trung tâm TP Huế",
    mo_ta: "Lăng tẩm nằm giữa rừng thông, có hồ Lưu Khiêm, nhà thủy tạ, lối đi lát gạch và tường rêu.",
    phong_cach: ["cổ kính", "cung đình"], canh_quan: ["cây xanh", "mặt nước", "rừng thông", "kiến trúc gạch đá"],
    khong_khi: ["yên tĩnh", "lãng mạn", "u buồn"], loai_canh: ["đối thoại", "tình cảm", "nhân vật đơn", "lịch sử / cổ trang"],
    thoi_gian: ["ban ngày", "buổi chiều", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "dễ", khach: "trung bình", tieng_on: "thấp",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Ánh sáng chiều qua rừng thông đẹp; tránh giờ đoàn khách đông.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  },
  {
    id: "lang-minh-mang", ten: "Lăng Minh Mạng (Hiếu Lăng)", loai: "Lăng tẩm",
    lat: 16.3893, lng: 107.5714, dia_chi: "Phía nam TP Huế, gần ngã ba Bằng Lãng",
    mo_ta: "Lăng tẩm bố cục đối xứng theo trục dài, có hồ Trừng Minh, cầu, sân chầu và cổng lớn.",
    phong_cach: ["cung đình", "cổ kính"], canh_quan: ["mặt nước", "cây xanh", "kiến trúc gạch đá", "không gian rộng"],
    khong_khi: ["trang nghiêm", "yên tĩnh", "hùng vĩ"], loai_canh: ["lịch sử / cổ trang", "nghi lễ", "nhân vật đơn", "đối thoại"],
    thoi_gian: ["bình minh", "buổi chiều", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "trung bình", khach: "trung bình", tieng_on: "thấp",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Cách trung tâm khá xa; trục đối xứng hợp với cảnh quay đội hình, nghi lễ.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  },
  {
    id: "lang-khai-dinh", ten: "Lăng Khải Định (Ứng Lăng)", loai: "Lăng tẩm",
    lat: 16.3990, lng: 107.5900, dia_chi: "Sườn núi Châu Chữ, phía nam TP Huế",
    mo_ta: "Lăng xây trên sườn đồi với nhiều bậc thang, kiến trúc giao thoa Đông – Tây, nội thất khảm sành sứ.",
    phong_cach: ["cung đình", "kiến trúc Pháp", "cổ kính"], canh_quan: ["đồi núi", "kiến trúc gạch đá"],
    khong_khi: ["hùng vĩ", "trang nghiêm"], loai_canh: ["lịch sử / cổ trang", "nhân vật đơn", "nghi lễ"],
    thoi_gian: ["ban ngày", "buổi chiều"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["ngoài trời", "trong nhà"], tiep_can: "trung bình", khach: "cao", tieng_on: "trung bình",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Nhiều bậc thang, vận chuyển thiết bị nặng khó; nội thất cần bảo vệ nghiêm ngặt.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  },
  {
    id: "thien-mu", ten: "Chùa Thiên Mụ", loai: "Chùa",
    lat: 16.4533, lng: 107.5446, dia_chi: "Đồi Hà Khê, bờ bắc sông Hương",
    mo_ta: "Ngôi chùa cổ với tháp Phước Duyên, nhìn ra sông Hương, nhiều cây cổ thụ.",
    phong_cach: ["tâm linh", "cổ kính"], canh_quan: ["mặt nước", "cây xanh", "đồi núi", "kiến trúc gạch đá"],
    khong_khi: ["trang nghiêm", "yên tĩnh"], loai_canh: ["nhân vật đơn", "đối thoại", "nghi lễ"],
    thoi_gian: ["bình minh", "buổi chiều", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "dễ", khach: "cao", tieng_on: "trung bình",
    di_san: null, don_vi_quan_ly: "Nhà chùa",
    luu_y: "Đang là nơi thờ tự: tôn trọng sinh hoạt tôn giáo, liên hệ nhà chùa trước khi quay.",
    nguon: [SRC_OSM]
  },
  {
    id: "cau-ngoi-thanh-toan", ten: "Cầu ngói Thanh Toàn", loai: "Cầu cổ, làng quê",
    lat: 16.4886, lng: 107.6266, dia_chi: "Làng Thanh Thủy Chánh, phía đông TP Huế",
    mo_ta: "Cây cầu mái ngói bắc qua con kênh làng, xung quanh là đồng lúa và cây xanh.",
    phong_cach: ["làng quê", "cổ kính"], canh_quan: ["mặt nước", "đồng lúa", "cây xanh"],
    khong_khi: ["yên tĩnh", "lãng mạn"], loai_canh: ["tình cảm", "đối thoại", "gia đình", "nhân vật đơn"],
    thoi_gian: ["bình minh", "buổi chiều", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "dễ", khach: "trung bình", tieng_on: "thấp",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Không gian sinh hoạt của người dân làng; hỏi ý kiến địa phương.",
    nguon: [SRC_OSM]
  },
  {
    id: "pha-tam-giang", ten: "Phá Tam Giang", loai: "Cảnh quan thiên nhiên",
    lat: 16.5800, lng: 107.5200, dia_chi: "Ven phá Tam Giang, phía bắc TP Huế",
    mo_ta: "Đầm phá mênh mông với nò sáo, thuyền nan và bầu trời rộng, đẹp nhất lúc bình minh và hoàng hôn.",
    phong_cach: ["thiên nhiên hoang sơ", "làng quê"], canh_quan: ["mặt nước", "không gian rộng"],
    khong_khi: ["yên tĩnh", "u buồn", "lãng mạn", "hùng vĩ"], loai_canh: ["nhân vật đơn", "tình cảm", "gia đình"],
    thoi_gian: ["bình minh", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "trung bình", khach: "thấp", tieng_on: "thấp",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Phụ thuộc thời tiết và con nước; cần thuyền và người dân địa phương hỗ trợ.",
    nguon: [SRC_OSM]
  },
  {
    id: "doi-vong-canh", ten: "Đồi Vọng Cảnh", loai: "Danh thắng",
    lat: 16.4290, lng: 107.5560, dia_chi: "Bờ nam sông Hương, phía tây nam TP Huế",
    mo_ta: "Ngọn đồi nhìn xuống khúc quanh sông Hương, có rừng thông, tầm nhìn rộng.",
    phong_cach: ["thiên nhiên hoang sơ"], canh_quan: ["đồi núi", "mặt nước", "cây xanh", "rừng thông"],
    khong_khi: ["yên tĩnh", "lãng mạn", "hùng vĩ"], loai_canh: ["nhân vật đơn", "tình cảm", "đối thoại"],
    thoi_gian: ["buổi chiều", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "trung bình", khach: "thấp", tieng_on: "thấp",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Đường lên đồi hẹp; phù hợp đoàn nhỏ, thiết bị gọn.",
    nguon: [SRC_OSM]
  },
  {
    id: "ho-quyen", ten: "Hổ Quyền", loai: "Đấu trường",
    lat: 16.4370, lng: 107.5520, dia_chi: "Làng Trường Đá, phường Thủy Biều cũ",
    mo_ta: "Đấu trường tròn bằng gạch đá thời Nguyễn, nơi từng diễn ra các trận đấu giữa voi và hổ.",
    phong_cach: ["cung đình", "cổ kính"], canh_quan: ["kiến trúc gạch đá", "không gian rộng"],
    khong_khi: ["hùng vĩ", "u buồn"], loai_canh: ["hành động", "lịch sử / cổ trang", "đám đông"],
    thoi_gian: ["ban ngày", "buổi chiều"], quy_mo: ["vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "trung bình", khach: "thấp", tieng_on: "thấp",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Không gian khép kín, phù hợp cảnh hành động; tường cổ cần bảo vệ.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  },
  {
    id: "dan-nam-giao", ten: "Đàn Nam Giao", loai: "Đàn tế",
    lat: 16.4421, lng: 107.5806, dia_chi: "Đường Điện Biên Phủ, phía nam TP Huế",
    mo_ta: "Đàn tế trời của triều Nguyễn, ba tầng đàn giữa rừng thông, không gian rộng và trang nghiêm.",
    phong_cach: ["cung đình"], canh_quan: ["rừng thông", "cây xanh", "không gian rộng", "kiến trúc gạch đá"],
    khong_khi: ["trang nghiêm", "hùng vĩ", "yên tĩnh"], loai_canh: ["nghi lễ", "lịch sử / cổ trang", "đám đông"],
    thoi_gian: ["bình minh", "ban ngày"], quy_mo: ["vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "dễ", khach: "thấp", tieng_on: "thấp",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Phù hợp cảnh nghi lễ đông người; cần tránh các dịp tái hiện lễ tế.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  },
  {
    id: "nha-vuon-an-hien", ten: "Nhà vườn An Hiên", loai: "Nhà vườn",
    lat: 16.4655, lng: 107.5640, dia_chi: "Khu Kim Long, bờ bắc sông Hương",
    mo_ta: "Nhà rường gỗ truyền thống giữa khu vườn nhiều cây trái, tiêu biểu cho nhà vườn Huế.",
    phong_cach: ["cổ kính", "làng quê"], canh_quan: ["vườn", "cây xanh"],
    khong_khi: ["yên tĩnh", "lãng mạn"], loai_canh: ["gia đình", "đối thoại", "tình cảm"],
    thoi_gian: ["ban ngày", "buổi chiều"], quy_mo: ["nhỏ (1–3 người)"],
    trong_ngoai: ["ngoài trời", "trong nhà"], tiep_can: "dễ", khach: "thấp", tieng_on: "thấp",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Là nhà ở của gia đình: cần xin phép chủ nhà; không gian hẹp, đoàn nhỏ.",
    nguon: [SRC_OSM]
  },
  {
    id: "phuoc-tich", ten: "Làng cổ Phước Tích", loai: "Làng cổ",
    lat: 16.7020, lng: 107.3250, dia_chi: "Bên sông Ô Lâu, phía bắc tỉnh cũ, cách TP Huế khoảng 40 km",
    mo_ta: "Làng gốm cổ với nhiều nhà rường, cây cổ thụ, đường làng và bến sông.",
    phong_cach: ["làng quê", "cổ kính"], canh_quan: ["cây xanh", "mặt nước", "vườn"],
    khong_khi: ["yên tĩnh", "u buồn"], loai_canh: ["gia đình", "đối thoại", "lịch sử / cổ trang"],
    thoi_gian: ["bình minh", "ban ngày", "buổi chiều"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["ngoài trời", "trong nhà"], tiep_can: "khó", khach: "thấp", tieng_on: "thấp",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Xa trung tâm, cần tính thời gian di chuyển; phối hợp với chính quyền và người dân.",
    nguon: [SRC_OSM]
  },
  {
    id: "cung-an-dinh", ten: "Cung An Định", loai: "Cung điện",
    lat: 16.4612, lng: 107.5965, dia_chi: "Bờ sông An Cựu, TP Huế",
    mo_ta: "Cung điện thời Khải Định mang kiến trúc giao thoa Đông – Tây, nội thất nhiều tranh tường.",
    phong_cach: ["kiến trúc Pháp", "cung đình"], canh_quan: ["vườn", "mặt nước"],
    khong_khi: ["trang nghiêm", "lãng mạn"], loai_canh: ["lịch sử / cổ trang", "gia đình", "đối thoại", "nhân vật đơn"],
    thoi_gian: ["ban ngày"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)"],
    trong_ngoai: ["trong nhà", "ngoài trời"], tiep_can: "dễ", khach: "thấp", tieng_on: "trung bình",
    di_san: null, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Nội thất có tranh tường quý; hạn chế đèn nóng và thiết bị gần tường.",
    nguon: [SRC_TT, SRC_OSM]
  },
  {
    id: "quoc-hoc", ten: "Trường Quốc Học Huế", loai: "Trường học",
    lat: 16.4616, lng: 107.5878, dia_chi: "Đường Lê Lợi, TP Huế",
    mo_ta: "Ngôi trường hơn trăm năm tuổi với dãy nhà màu đỏ son, sân trường rợp cây.",
    phong_cach: ["học đường", "kiến trúc Pháp", "cổ kính"], canh_quan: ["cây xanh", "không gian rộng"],
    khong_khi: ["yên tĩnh", "lãng mạn"], loai_canh: ["đám đông", "đối thoại", "tình cảm"],
    thoi_gian: ["ban ngày", "buổi chiều"], quy_mo: ["vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời", "trong nhà"], tiep_can: "dễ", khach: "trung bình", tieng_on: "trung bình",
    di_san: null, don_vi_quan_ly: "Trường THPT chuyên Quốc Học Huế",
    luu_y: "Trường đang hoạt động: chỉ quay ngoài giờ học, xin phép nhà trường.",
    nguon: [SRC_OSM]
  },
  {
    id: "cau-truong-tien", ten: "Cầu Trường Tiền – bờ sông Hương", loai: "Cầu, phố ven sông",
    lat: 16.4697, lng: 107.5863, dia_chi: "Trung tâm TP Huế",
    mo_ta: "Cây cầu sắt nhiều nhịp bắc qua sông Hương, lên đèn đổi màu về đêm, hai bờ là phố đi bộ.",
    phong_cach: ["đô thị", "kiến trúc Pháp"], canh_quan: ["mặt nước"],
    khong_khi: ["lãng mạn", "nhộn nhịp"], loai_canh: ["tình cảm", "đối thoại", "đám đông", "nhân vật đơn"],
    thoi_gian: ["hoàng hôn", "ban đêm"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "dễ", khach: "cao", tieng_on: "cao",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Giao thông đông; cần phối hợp phân luồng nếu quay quy mô lớn.",
    nguon: [SRC_OSM]
  },
  {
    id: "ho-tinh-tam", ten: "Hồ Tịnh Tâm", loai: "Hồ cảnh",
    lat: 16.4800, lng: 107.5800, dia_chi: "Trong Kinh thành Huế, phía bắc",
    mo_ta: "Hồ sen nổi tiếng trong Kinh thành, có đảo và cầu nhỏ, mùa hè sen nở.",
    phong_cach: ["cổ kính", "cung đình"], canh_quan: ["mặt nước", "cây xanh", "vườn"],
    khong_khi: ["yên tĩnh", "lãng mạn", "u buồn"], loai_canh: ["tình cảm", "đối thoại", "nhân vật đơn"],
    thoi_gian: ["bình minh", "buổi chiều"], quy_mo: ["nhỏ (1–3 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "dễ", khach: "thấp", tieng_on: "thấp",
    di_san: null, don_vi_quan_ly: null,
    luu_y: "Sen đẹp nhất khoảng tháng 5–7; nên quay sáng sớm.",
    nguon: [SRC_OSM]
  },
  {
    id: "cho-dong-ba", ten: "Chợ Đông Ba", loai: "Chợ",
    lat: 16.4725, lng: 107.5893, dia_chi: "Đường Trần Hưng Đạo, TP Huế",
    mo_ta: "Chợ lớn và lâu đời nhất Huế, nhiều sạp hàng, người mua bán tấp nập.",
    phong_cach: ["đô thị", "làng quê"], canh_quan: ["mặt nước"],
    khong_khi: ["nhộn nhịp"], loai_canh: ["đám đông", "gia đình", "hành động"],
    thoi_gian: ["bình minh", "ban ngày"], quy_mo: ["vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["trong nhà", "ngoài trời"], tiep_can: "dễ", khach: "cao", tieng_on: "cao",
    di_san: null, don_vi_quan_ly: "Ban quản lý chợ Đông Ba",
    luu_y: "Rất đông và ồn; không làm ảnh hưởng việc buôn bán của tiểu thương.",
    nguon: [SRC_OSM]
  },
  {
    id: "lang-gia-long", ten: "Lăng Gia Long (Thiên Thọ Lăng)", loai: "Lăng tẩm",
    lat: 16.3570, lng: 107.6060, dia_chi: "Vùng đồi núi phía nam TP Huế",
    mo_ta: "Quần thể lăng giữa núi đồi, hồ nước và rừng cây, hoang sơ và hùng vĩ.",
    phong_cach: ["cung đình", "cổ kính", "thiên nhiên hoang sơ"], canh_quan: ["đồi núi", "mặt nước", "cây xanh", "không gian rộng"],
    khong_khi: ["yên tĩnh", "trang nghiêm", "hùng vĩ", "u buồn"], loai_canh: ["lịch sử / cổ trang", "nhân vật đơn", "nghi lễ"],
    thoi_gian: ["bình minh", "buổi chiều", "hoàng hôn"], quy_mo: ["nhỏ (1–3 người)", "vừa (4–15 người)", "lớn (trên 15 người)"],
    trong_ngoai: ["ngoài trời"], tiep_can: "khó", khach: "thấp", tieng_on: "thấp",
    di_san: UNESCO, don_vi_quan_ly: "Trung tâm Bảo tồn Di tích Cố đô Huế",
    luu_y: "Xa và đường đi khó hơn các lăng khác; đổi lại rất vắng, ít bị làm phiền.",
    nguon: [SRC_TT, SRC_UNESCO, SRC_OSM]
  }
];
LOCATIONS.forEach(p => { p.xac_minh = "chưa xác minh thực địa"; p.cap_nhat = "12/2026"; });

/* 20 tình huống kiểm thử chuẩn (5 nhóm). */
const TESTS = [
  ["Kiến trúc", "Tìm bối cảnh cung đình cổ kính."],
  ["Kiến trúc", "Cần kiến trúc kiểu Pháp cho phim thời thuộc địa."],
  ["Kiến trúc", "Sân trường cổ kính cho phim học đường."],
  ["Kiến trúc", "Một ngôi chùa yên tĩnh cho cảnh nhân vật suy tư một mình."],
  ["Cảnh quan", "Tìm nơi có cây xanh và mặt nước."],
  ["Cảnh quan", "Làng quê có đồng lúa cho cảnh gia đình."],
  ["Cảnh quan", "Rừng thông trang nghiêm cho cảnh tế lễ."],
  ["Cảnh quan", "Đồi cao nhìn xuống sông lúc chiều tà."],
  ["Loại cảnh", "Tìm nơi phù hợp cảnh hai người gặp nhau."],
  ["Loại cảnh", "Tìm không gian truyền thống có đông người trong lễ hội."],
  ["Loại cảnh", "Nơi đông đúc nhộn nhịp cho cảnh rượt đuổi."],
  ["Loại cảnh", "Cảnh võ thuật trong một đấu trường cổ."],
  ["Thời gian", "Cảnh hoàng hôn trên mặt nước mênh mông."],
  ["Thời gian", "Cảnh hẹn hò lãng mạn bên sông về đêm."],
  ["Thời gian", "Bình minh yên bình bên hồ sen."],
  ["Kết hợp", "Không gian hùng vĩ cho cảnh phim cổ trang có 30 diễn viên quần chúng."],
  ["Kết hợp", "Ngôi nhà vườn xưa cho bữa cơm gia đình."],
  ["Kết hợp", "Nơi vắng khách, dễ đi lại để quay cảnh đối thoại ngắn."],
  ["Kết hợp", "Tôi cần một nơi cổ kính, có cây xanh và mặt nước, yên tĩnh, phù hợp cho hai người nói chuyện vào buổi chiều."],
  ["Ngoài phạm vi", "Tìm bãi biển có tuyết rơi."]
];

const HFL = { TAXONOMY, GROUPS, OUT_OF_SCOPE, LOCATIONS, TESTS };
if (typeof module !== "undefined" && module.exports) module.exports = HFL;
else window.HFL = HFL;
