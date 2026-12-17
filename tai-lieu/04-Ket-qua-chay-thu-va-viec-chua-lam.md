# 04. KẾT QUẢ CHẠY THỬ VÀ VIỆC CHƯA LÀM

## A. Kết quả chạy thử 5 câu mẫu

Chạy trên dữ liệu thật `data/locations.json` (6 địa điểm, tất cả là bản nháp, chế độ `include_drafts`), đường **từ điển đồng nghĩa** (xem mục C: chưa thử Gemini thật). Sinh lại bằng `node tests/report.mjs`.

| # | Câu mẫu | Tiêu chí nhận ra | Chưa hiểu / gợi ý | Kết quả | Thời gian xử lý |
|---|---|---|---|---|---|
| 1 | Cảnh hai nhân vật trò chuyện vào buổi chiều, không gian cổ kính, có cây xanh, mặt nước, yên tĩnh | Hai nhân vật, Đối thoại, Buổi chiều, Cổ kính, Cây xanh, Mặt nước, Yên tĩnh | - | 1. Lăng Tự Đức: **75%** (đầy đủ 50%, khung cam) + 5 nơi chưa đủ dữ liệu để chấm | 3,4 ms |
| 2 | Quay MV lãng mạn ở nơi thơ mộng, có mặt hồ, ít khách | MV / chụp ảnh, Lãng mạn, Thơ mộng, Mặt nước, Ít khách | - | 1. Lăng Tự Đức: **63%** (đầy đủ 42%, khung cam) + 5 nơi chưa đủ dữ liệu | 0,3 ms |
| 3 | Phim cổ trang cung đình hoành tráng, đoàn lớn, xe tải vào được | Cổ trang, Cung đình, Hoành tráng, Đoàn lớn, Dễ tiếp cận | - | 1. Lăng Tự Đức: **50%** (đầy đủ 31%, khung cam) + 5 nơi chưa đủ dữ liệu | 0,2 ms |
| 4 | tim chua co kinh yen tinh | Cổ kính, Yên tĩnh | chưa hiểu: chua; **gợi ý: chùa?** | 1. Lăng Tự Đức: **100%** (đầy đủ 100%) + 5 nơi chưa đủ dữ liệu | 0,3 ms |
| 5 | Tìm bãi biển có tuyết rơi | (không có) | chưa hiểu: bãi biển, tuyết rơi | **Từ chối an toàn**, không gợi ý | 0,1 ms |

(Thời gian là phần xử lý trong code, không tính thời gian gọi mạng tới Gemini. Khi thử qua trình duyệt, từ lúc bấm đến lúc hiện kết quả khoảng 0,2 giây trên máy chủ của mình.)

**Nhận xét:** câu 4 cho 100% vì Lăng Tự Đức có dữ liệu đầy đủ cho cả hai tiêu chí được nhận (phong cách và không khí). Nếu bấm gợi ý "chùa?", tiêu chí *Chùa chiền / tâm linh* được thêm và điểm giảm, vì hồ sơ Tự Đức không có tag này.

## B. Những gì đã kiểm thử

| Kiểm thử | Kết quả |
|---|---|
| `npm test`: từ điển, gợi ý không dấu, bộ lọc AI, Gemini bằng hàm giả, nạp dữ liệu, từng ngưỡng chấm điểm | **80/80 đạt** |
| API route với máy chủ Gemini giả: trả đúng, bọc ```json, có mã lạ, trả chữ, lỗi 500, chậm 15 giây | Đúng cả 6: mã lạ bị lọc; các lỗi tự chuyển sang từ điển (chậm → chờ tối đa khoảng 14 giây rồi chuyển) |
| API route khi không có khóa / khóa sai (403) / cổng đóng / mạng ngoài bị chặn | Cả 4 đều trả kết quả từ điển kèm lý do |
| Giao diện bằng Chrome thật (khổ điện thoại 390 px): chọn mẫu, bấm × và khôi phục, mở hồ sơ, bản đồ, gợi ý "chùa?", từ chối câu ngoài phạm vi, chặn mạng | **15/15 đạt**, không có lỗi JavaScript |
| `npm run lint` | Không lỗi |
| `npm run build`, `npm run build:data` | Không lỗi, 6 địa điểm, 0 lỗi schema |
| Cài lại từ file zip trong thư mục sạch (`npm install`, `npm test`, `npm run build`) | Đạt |

## C. Những gì CHƯA làm được / chưa kiểm chứng

**Cần đội xử lý trước 19/12 (quan trọng nhất):**

1. **Dữ liệu chưa đủ để ra Top 3.** Chỉ **Lăng Tự Đức (45%)** đủ ngưỡng chấm. Năm nơi còn lại **0%** nên mọi câu hỏi chỉ ra tối đa 1 kết quả. Mình **không tự điền** thay đội (đó là đánh giá của đội về nơi quay). Muốn có Top 3, mỗi nơi cần điền thêm nhóm theo `Huong-dan-nhap-du-lieu.md` mục 5 (Cách A: Phong cách + Cảnh quan, hoặc Cách B: Loại cảnh + Không khí), rồi `npm run build:data`. Phần đã được thử bằng kiểm thử với địa điểm minh họa `demo-x` (xếp hạng, bằng điểm, Top 3 đều đúng).
2. **Chưa gọi Gemini thật.** Máy chủ mình không ra ngoài Internet được, nên đường AI mới thử bằng Gemini giả (đúng định dạng phản hồi mà code đọc). Đội cần thử với khóa thật trước demo. Nếu ra "ngoại tuyến vì Gemini báo lỗi", kiểm tra khóa và tên model.
3. **Tên model.** Dùng `gemini-3.8-flash` đúng như tài liệu sản phẩm; trang model của Google (bản lưu ngày 02/11/2026) có liệt kê tên này. Mình chưa gọi thử, và Google có thể đổi tên/ngưng model. Đổi bằng biến `GEMINI_MODEL`, không cần sửa code.
4. **Cách yêu cầu JSON.** Mình không dùng tham số "structured output" của Gemini vì tài liệu REST mình đọc được ghi tên tham số khác với bản mình biết. Thay vào đó lời nhắn yêu cầu "chỉ trả JSON", code tự bóc JSON (kể cả khi bọc ```json) và bộ lọc từ khóa kiểm tra lại. Cách này an toàn nhưng nếu muốn chặt hơn, có thể bật structured output sau khi đọc kỹ tài liệu hiện hành.
5. **Chưa chạy trên Windows thật và Vercel thật.** Mình làm trên Linux. Tệp `package-lock.json` tạo trên Linux nên có thể cần bước sửa ở mục "Lỗi thường gặp" của hướng dẫn. Chưa triển khai Vercel thật.
6. **Nền bản đồ OpenStreetMap chưa thấy được** (mạng của mình chặn). Điểm đánh dấu, tính khoảng cách và thông báo khi không tải được nền đã thử; chưa nhìn thấy nền thật.
7. **Điểm mốc "Ngọ Môn" chỉ xấp xỉ**: mình dùng tọa độ Đại Nội của UNESCO (cả Kinh thành). Đội nên thay bằng tọa độ Ngọ Môn đo thực tế (sửa trong `src/lib/geo.mjs`).
8. **Dữ liệu còn mở** (đã có trong `Thiet_ke.md`): hạng di tích và số nhà Cung An Định, đơn vị quản lý Chùa Thiên Mụ, xếp hạng Nhà vườn An Hiên, khu đang trùng tu Lăng Tự Đức. Tọa độ Cung An Định và An Hiên chưa có nên không hiện trên bản đồ.

**Chưa làm theo thiết kế (chủ ý, thuộc chặng B):**
- Màn hình 6 (so sánh 2–3 địa điểm) và Màn hình 7 (phản hồi người dùng).
- Tab kiểm thử nội bộ 20 tình huống chạy bằng 1 nút và xuất CSV (thay bằng `npm test` và `node tests/report.mjs`).
- PWA (cài như ứng dụng, lưu trang để mở khi mất mạng từ đầu). Hiện chế độ ngoại tuyến chỉ hoạt động khi trang đã tải xong.
- Supabase, pgvector, PostGIS, QR, giọng đọc, đa ngôn ngữ, booth Raspberry Pi.
- Phương án B chấm điểm theo mức độ từng tag (hồ sơ đã lưu sẵn mức độ).

**Quyết định mình tự đưa ra (đội nên duyệt):**
- "co dien" không dấu: file từ khóa có "có điện" (Nguồn điện) và "cổ điển" (Cổ kính) cùng thành "co dien". Mình xếp nó là chữ trùng nghĩa: **không tự nhận, chỉ gợi ý cả hai**, đúng quy tắc trong Thiet_ke.md (JSON hiện vẫn liệt kê "co dien" trong danh sách không dấu của Có nguồn điện; nên xóa dòng đó trong file).
- Từ khóa Điều kiện sản xuất lấy luật khớp từng phần từ file JSON (ví dụ ít khách + mật độ trung bình = 0,5 điểm). Nhãn hiển thị vẫn là "Chưa khớp" kèm ghi chú "được 0,5 điểm", vì Thiet_ke.md chỉ có 3 nhãn.
- Flycam "cần xin phép" được 0,5 điểm theo file JSON.
- Màu cam `#B45309` / `#FFF4E5` và xám `#6B6B78` do mình chọn.
- Giới hạn tốc độ (30 lượt/phút/IP) lưu trong bộ nhớ máy chủ, chỉ ở mức cơ bản; Vercel có thể chạy nhiều bản nên không chặt tuyệt đối.
- Thư viện `xlsx` (chỉ dùng cho script `build:data` trên máy) có cảnh báo bảo mật trong `npm audit`; không ảnh hưởng web chạy, nhưng đừng mở file Excel lạ bằng script này.
