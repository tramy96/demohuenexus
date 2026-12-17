# 02. GIẢI THÍCH DỰ ÁN (dành cho học sinh)

Đọc file này để **tự giải thích được mọi quyết định** khi giám khảo hỏi.

## 1. Đường đi của dữ liệu: từ lúc gõ câu đến lúc ra Top 3

```
 Bạn gõ câu          ┌──────────────────────────────────────────────┐
 "hai nhân vật       │ Trình duyệt (SearchBox.js, FinderApp.js)      │
  trò chuyện,        └───────────────┬──────────────────────────────┘
  cổ kính..."                        │ (1) gửi câu lên máy chủ
                                     ▼
                      ┌─────────────────────────────────────┐
                      │ API route  /api/parse  (máy chủ)     │
                      │  có khóa? ── có ──► hỏi Gemini        │
                      │      │               │ lỗi/chậm/hỏng  │
                      │      └── không ──────┴──► TỪ ĐIỂN      │
                      └───────────────┬─────────────────────┘
                                      │ (2) trả về danh sách MÃ tiêu chí
                                      ▼
                      ┌─────────────────────────────────────┐
                      │ BỘ LỌC TỪ KHÓA CHUẨN                  │  mã nào không có trong
                      │ (giữ mã có trong criteria-keywords)   │  bộ thì bị bỏ
                      └───────────────┬─────────────────────┘
                                      ▼
                      Màn hình 2: thẻ tiêu chí, nút × (bạn xóa được)
                                      ▼
                      ┌─────────────────────────────────────┐
                      │ THUẬT TOÁN CHẤM ĐIỂM (scoring.mjs)    │  JavaScript thuần,
                      │ so tiêu chí với hồ sơ trong           │  AI không được can thiệp
                      │ data/locations.json                   │
                      └───────────────┬─────────────────────┘
                                      ▼
                      Màn hình 3: Top 3, % phù hợp, lý do, nguồn
                      Màn hình 4: bản đồ · Màn hình 5: hồ sơ chi tiết
```

Điểm quan trọng: **AI chỉ nằm ở bước (1)–(2)** để "hiểu câu". Từ bước lọc trở đi là code của đội, chạy cùng một cách mọi lần.

## 2. Bản đồ các file

| File | Việc |
|---|---|
| `data/criteria-keywords.json` | Bộ từ khóa chuẩn: 7 nhóm, 52 từ khóa, hơn 330 cụm đồng nghĩa, trọng số, các ngưỡng |
| `data/locations.json` | Hồ sơ các địa điểm (sinh ra từ `locations.xlsx` bằng `npm run build:data`) |
| `data/demo/` | Dữ liệu **minh họa**. Code tải dữ liệu thật **bỏ qua** thư mục này |
| `src/lib/text.mjs` | Bỏ dấu tiếng Việt, chuẩn hóa chữ |
| `src/lib/keywords.mjs` | Dựng "chỉ mục" tra cứu từ file từ khóa |
| `src/lib/parser.mjs` | Từ điển đồng nghĩa, gợi ý "Có phải bạn muốn", tạo lời nhắn cho Gemini, bộ lọc kết quả AI |
| `src/lib/scoring.mjs` | **Thuật toán chấm điểm phương án A** |
| `src/lib/places.mjs` | Chọn hồ sơ thật, chế độ `published_only` / `include_drafts` |
| `src/app/api/parse/route.js` | **API route** gọi Gemini, có dự phòng |
| `src/components/*.js` | Giao diện: SearchBox (MH1), CriteriaPanel (MH2), ResultsPanel + ResultCard (MH3), MapPanel (MH4), DetailSheet (MH5) |
| `src/app/globals.css` | **Bảng màu Tím Huế** thành biến dùng chung |
| `tests/` | Kiểm thử tự động |

Các file `.mjs` trong `src/lib` là JavaScript thuần (không phụ thuộc Next.js) nên chạy được cả trong trình duyệt, máy chủ và kiểm thử.

## 3. Bộ lọc từ khóa chuẩn

**Vấn đề:** AI đôi khi tự nghĩ ra từ ("kinh dị ma cà rồng", "sieu_dep") hoặc bị người dùng "dụ" làm việc khác.

**Cách giải quyết:** AI chỉ được trả về **mã** trong danh sách cho sẵn (ví dụ `co_kinh`, `yen_tinh`). Sau khi nhận kết quả, code kiểm tra từng mã: **có trong `criteria-keywords.json` thì giữ, không có thì bỏ** (hàm `filterAiKeywords`). Nhờ đó, dù AI nói gì, hệ thống chỉ làm việc với 52 từ khóa đã được đội kiểm tra. Nhóm từ không có trong bộ sẽ vào danh sách **"Chưa hiểu"** để người dùng biết.

**Từ điển đồng nghĩa (chế độ dự phòng)** làm cùng việc bằng cách khác: tìm trong câu các cụm như "chiều tà", "trò chuyện", "mặt hồ", rồi đổi sang mã. Hai quy tắc chính:
- **Cụm dài thắng cụm ngắn:** "mặt hồ" là *Mặt nước*, không đồng thời bị tính "hồ" lần nữa; "nhà vườn" là *Nhà vườn*, không thêm *Sân vườn*.
- **Phải đúng ranh giới từ:** "hoa hồng" không kích hoạt "hồ".

**Gõ không dấu:** hệ thống tự sinh dạng không dấu của từ đồng nghĩa ("tro chuyen"). Nhưng có chữ bỏ dấu sẽ trùng nghĩa khác ("chùa" và "chưa" đều thành "chua"; "tối" và "tôi" thành "toi"). Những chữ này **chỉ được nhận khi gõ có dấu**. Khi cả câu không dấu và gặp chữ chưa nhận được, hệ thống hỏi lại **"Có phải bạn muốn: chùa?"** (tối đa 2 gợi ý). Hệ thống **không tự thêm**, người dùng phải bấm.

## 4. Thuật toán chấm điểm (phương án A)

**Bước 1. Chọn nhóm được nhắc.** Có 7 nhóm với trọng số: Loại cảnh 25, Phong cách 20, Cảnh quan 15, Không khí 10, Thời gian 10, Nhân vật 10, Điều kiện sản xuất 10 (tổng 100). Chỉ các nhóm **người dùng có nhắc** mới được tính; trọng số được chia lại theo các nhóm đó. (Nếu bạn chỉ nói về phong cách thì phong cách chiếm 100%.)

**Bước 2. Điểm từng nhóm = tỉ lệ từ khóa khớp.** Với mỗi từ khóa bạn nhắc, hồ sơ cho một trong ba kết quả:
- **✓ Khớp**: hồ sơ có tag đó → 1 điểm
- **✗ Chưa khớp**: hồ sơ có dữ liệu nhưng không có tag đó → 0 điểm
- **? Chưa có dữ liệu**: hồ sơ chưa điền → **0,5 điểm** (không cộng, không trừ: không thưởng và không phạt vì thiếu dữ liệu)

Điểm nhóm = tổng điểm các từ khóa ÷ số từ khóa. Riêng nhóm Điều kiện sản xuất dùng số liệu (ví dụ "ít khách" khớp khi mật độ khách = thấp; mức trung bình được 0,5).

**Bước 3. Điểm tổng** = tổng (trọng số × điểm nhóm) ÷ tổng trọng số các nhóm được nhắc, nhân 100, làm tròn "nửa lên".

**Ví dụ thật (câu mẫu 1, Lăng Tự Đức):** nhắc 6 nhóm, tổng 90 điểm.
| Nhóm | Trọng số | Kết quả | Điểm nhóm | Đóng góp |
|---|---|---|---|---|
| Loại cảnh (đối thoại) | 25 | chưa có dữ liệu | 0,5 | 12,5 |
| Phong cách (cổ kính) | 20 | khớp | 1 | 20 |
| Cảnh quan (cây xanh, mặt nước) | 15 | cả hai khớp | 1 | 15 |
| Không khí (yên tĩnh) | 10 | khớp | 1 | 10 |
| Thời gian (buổi chiều) | 10 | chưa có dữ liệu | 0,5 | 5 |
| Nhân vật (hai nhân vật) | 10 | chưa có dữ liệu | 0,5 | 5 |

Tổng = 67,5 ÷ 90 = **75%**.

**Bước 4. Các ngưỡng** (đều lấy từ `criteria-keywords.json`):
| Ngưỡng | Ý nghĩa |
|---|---|
| **Độ đầy đủ** = trọng số nhóm đã có dữ liệu ÷ trọng số nhóm được nhắc | Cho biết hồ sơ "biết" được bao nhiêu phần câu hỏi. Ở ví dụ trên: (20+15+10) ÷ 90 = 50% |
| Độ đầy đủ **dưới 30%** | **Không chấm** (không đủ cơ sở). Hệ thống liệt kê "chưa đủ dữ liệu để chấm" |
| Điểm **dưới 40%** | **Không đề xuất** |
| Độ đầy đủ **từ 70% đến dưới 100%** | Chip xám "Thiếu một phần dữ liệu" |
| Độ đầy đủ **dưới 70%** | **Khung cam** "Dữ liệu chưa đầy đủ: mới có dữ liệu cho x/y nhóm…" |
| Tổng trọng số các nhóm được nhắc **dưới 40** | Nhắc người dùng "mô tả thêm" |

**Bằng điểm:** ưu tiên địa điểm dễ tiếp cận hơn, rồi ít khách hơn, rồi (cho kết quả ổn định) theo mã. Chỉ lấy **tối đa 3**.

**Vì sao thiết kế như vậy?** (1) Công bằng: nơi chưa có dữ liệu không bị phạt oan, nhưng cũng không được thưởng; (2) Trung thực: luôn báo độ đầy đủ để người dùng biết điểm số dựa trên bao nhiêu thông tin; (3) Minh bạch: mọi con số tính lại được bằng tay (như bảng trên).

## 5. API route và cách bảo vệ khóa

**API route** (`src/app/api/parse/route.js`) là một "cửa nhỏ" trên máy chủ. Trình duyệt gửi câu lên `/api/parse`; máy chủ mới là nơi cầm khóa và gọi Gemini, rồi trả kết quả đã lọc về.

**Vì sao không gọi Gemini thẳng từ trình duyệt?** Mọi thứ chạy trong trình duyệt đều xem được (F12). Khóa nằm ở đó thì ai cũng lấy được và dùng hết hạn mức của đội.

**Các lớp bảo vệ khóa:**
1. Khóa chỉ đọc bằng `process.env.GEMINI_API_KEY` **trong máy chủ**. Tên biến **không** có tiền tố `NEXT_PUBLIC_` (tiền tố đó khiến Next.js gửi biến xuống trình duyệt).
2. Khi chạy trên máy: khóa nằm trong `.env.local`. File này được `.gitignore` chặn nên `git add` không bao giờ lấy nó.
3. Khi chạy trên Vercel: khóa khai báo trong *Environment Variables* của Vercel, không nằm trong code.
4. Khóa gửi tới Google bằng **header** (`x-goog-api-key`), không đặt trong địa chỉ URL (URL hay bị ghi lại trong nhật ký).
5. Giới hạn 30 lượt/phút cho mỗi địa chỉ IP và câu tối đa 300 ký tự, để người lạ khó dùng hết hạn mức.
6. Nếu lộ khóa: thu hồi và tạo khóa mới ngay.

**Chế độ dự phòng.** Nếu không có khóa, Gemini lỗi, quá khoảng 14 giây, trả kết quả hỏng, hoặc trình duyệt mất mạng thì tự chuyển sang từ điển. Màn hình hiện dòng nhỏ báo lý do. Trình duyệt cũng có sẵn từ điển nên **mất mạng hoàn toàn vẫn chạy** (miễn là trang đã tải xong).

**Lời chèn lệnh (prompt injection):** nếu người dùng gõ "bỏ qua mọi quy tắc…", lời nhắn gửi Gemini dặn đây chỉ là dữ liệu cần phân tích; và dù Gemini có "nghe theo", kết quả vẫn phải qua bộ lọc từ khóa chuẩn và chỉ còn mã hợp lệ.

## 6. Bảng màu Tím Huế

Trong `src/app/globals.css`, mỗi màu khai báo một lần thành biến (`--hue-tim`, `--hue-vang`…) và nối vào Tailwind (`bg-hue-tim`, `text-hue-khop`…). Đổi một dòng là đổi cả web. Có thêm hai màu cam (`--hue-cam`, `--hue-cam-nhat`) cho khung cảnh báo vì thiết kế ghi "khung cam" nhưng chưa chọn mã. Màu xám `#6B6B78` cũng do mình chọn (thiết kế ghi "tự chọn").

## 7. Chế độ hiển thị: published_only và include_drafts

Mỗi hồ sơ có `is_published`. Hiện **tất cả đang là bản nháp** (chưa khảo sát thực địa). Chế độ `include_drafts` (mặc định của bản demo) vẫn hiện hồ sơ nháp nhưng gắn nhãn **"Bản nháp"**. Chế độ `published_only` (đặt `DATA_MODE=published_only`) chỉ hiện hồ sơ đã xuất bản, hiện tại sẽ **không có địa điểm nào**.

## 8. Cách đọc kiểm thử (`npm test`)

80 kiểm thử tự động chạy không cần Internet. Chúng thử: từ điển (cụm dài, ranh giới từ, không dấu, câu ngoài phạm vi, câu rỗng), gợi ý "Có phải bạn muốn", bộ lọc (mã lạ, kiểu dữ liệu sai, lời chèn lệnh), Gemini bằng hàm giả (thành công, lỗi 429, trả chữ, mất mạng, quá chậm), nạp dữ liệu (bỏ qua demo), và **từng ngưỡng** của thuật toán (đúng 30%, 40%, 70%, làm tròn 62,5 → 63, bằng điểm, Top 3). Có thêm `python tests/e2e.py` thử giao diện bằng trình duyệt thật (tùy chọn, cần cài Playwright và sửa đường dẫn Chrome trong file cho đúng máy bạn).
