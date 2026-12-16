# Huế Film Location Bank — Nguyên mẫu (prototype)

Web app gợi ý bối cảnh di sản Huế cho người làm phim. Người dùng mô tả cảnh bằng tiếng Việt, hệ thống tách tiêu chí, chấm điểm theo trọng số rồi đưa ra Top 3 kèm lý do, nguồn và bản đồ.

## Cấu trúc thư mục

| File | Vai trò | Tương ứng trong thuyết minh |
|---|---|---|
| `data.js` | Bộ từ khóa, trọng số, 18 địa điểm mẫu, 20 tình huống kiểm thử | Bài toán 1 (Dữ liệu), Mục IX, XI, XV |
| `engine.js` | Hiểu câu ở chế độ ngoại tuyến, kiểm tra kết quả AI, chấm điểm, xếp hạng | Bài toán 2, 3 (Ngôn ngữ, Matching) |
| `api/parse.js` | Chạy trên máy chủ: gọi Gemini để hiểu câu, rồi kiểm tra lại bằng bộ từ khóa | Bài toán 2, nguyên tắc AI an toàn |
| `app.js` | Giao diện gồm 7 màn: tìm, AI hiểu, kết quả, bản đồ, chi tiết, so sánh, phản hồi, cùng tab Kiểm thử | Bài toán 4 (Trải nghiệm), Mục XII |
| `index.html` | Khung trang và giao diện (CSS) | |

## Hệ thống hoạt động thế nào (để giải thích với giám khảo)

1. **Hiểu câu hỏi.** Có 2 chế độ:
   - **AI (Gemini):** AI chỉ được chọn từ khóa trong danh sách của đội và trả về JSON. Máy chủ **kiểm tra lại**, giá trị nào AI tự nghĩ ra sẽ bị loại và hiện lên màn hình.
   - **Ngoại tuyến:** dùng từ điển từ đồng nghĩa (ví dụ "chiều tà" thành "hoàng hôn"), hiểu được cả khi gõ không dấu. Không cần Internet, phù hợp cho booth Raspberry Pi.
2. **Chấm điểm** (đội đặt quy tắc, AI không tham gia):
   `Điểm = Σ(mức khớp từng nhóm × trọng số) / Σ(trọng số các nhóm người dùng có yêu cầu)`
   Nhóm nào người dùng không nhắc tới thì không tính. Nếu bằng điểm, nơi dễ tiếp cận và ít khách hơn được xếp trước.
3. **Không bịa:** nơi dưới 40% thì không đề xuất; yêu cầu ngoài dữ liệu (biển, tuyết…) thì báo "Chưa có dữ liệu"; ô nào chưa có nguồn thì hiện "Chưa có dữ liệu".

## Chạy thử trên máy

Mở `index.html` bằng trình duyệt là chạy được ở chế độ ngoại tuyến. Muốn chạy cả phần AI trên máy thì dùng `npx vercel dev`.

## Đưa lên mạng bằng Vercel (khoảng 15 phút)

1. Lấy khóa API Gemini miễn phí tại Google AI Studio (aistudio.google.com) bằng tài khoản Google. **Không chia sẻ khóa, không dán vào code.**
2. Tạo repository trên GitHub và tải toàn bộ thư mục này lên.
3. Vào vercel.com, chọn **Add New → Project**, chọn repository vừa tạo, giữ nguyên cài đặt.
4. Trong **Settings → Environment Variables**, thêm:
   - `GEMINI_API_KEY` = khóa vừa lấy
   - (tùy chọn) `GEMINI_MODEL` = tên model, mặc định `gemini-3.8-flash`. Nếu Google đổi tên model thì sửa ở đây.
5. Bấm **Redeploy**. Mở link, nếu thanh trạng thái hiện **"AI · gemini…"** màu vàng là AI đã chạy. Nếu vẫn hiện "Ngoại tuyến" thì kiểm tra lại khóa API.

## Việc đội cần làm tiếp (quan trọng)

- [ ] **Xác minh dữ liệu:** thuộc tính bối cảnh trong `data.js` chỉ là **bản nháp mẫu**. Cần đi thực địa, chỉnh lại, ghi nguồn, rồi đổi `xac_minh` thành `"đã xác minh"`. Tọa độ cũng cần kiểm tra lại trên OpenStreetMap.
- [ ] **Bổ sung ô còn trống** (`di_san`, `don_vi_quan_ly` đang để `null`) khi đã có nguồn chính thức.
- [ ] **Ảnh tự chụp:** thêm trường ảnh cho từng địa điểm, dùng ảnh do đội chụp để tránh vấn đề bản quyền.
- [ ] **Chạy tab Kiểm thử:** 2 bạn chấm độc lập rồi chép CSV vào báo cáo. Sau đó **chỉnh trọng số hoặc từ khóa**, chạy lại, và ghi lại kết quả trước/sau.
- [ ] **Hiểu code:** mỗi bạn phải giải thích được phần mình phụ trách. Giám khảo sẽ hỏi.

## Minh chứng Vibe Coding

Lưu lại cuộc trò chuyện với AI đã tạo ra bản đầu tiên này, cùng các lần đội tự sửa sau đó (lịch sử commit trên GitHub, video quay màn hình). Hãy ghi một **"Nhật ký sửa lỗi AI"** về những chỗ AI làm sai và đội đã phát hiện, sửa lại như thế nào.
