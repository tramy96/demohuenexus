# 03. 15 CÂU GIÁM KHẢO CÓ THỂ HỎI VÀ GỢI Ý TRẢ LỜI

Gợi ý là khung ý. Hãy nói bằng lời của mình và dẫn chứng bằng demo. **Luôn nói thật về giới hạn**, giám khảo đánh giá cao sự trung thực.

**1. Sản phẩm của em giải quyết vấn đề gì?**
Đoàn làm phim tìm bối cảnh theo cảm xúc ("cổ kính, yên tĩnh, buổi chiều"), còn dữ liệu di sản lưu theo kiểu hành chính ("di tích nào, năm nào"). Một đoàn quay 10 tập trong 12 ngày phải gửi công văn tới 14 đơn vị. Sản phẩm biến dữ liệu di sản thành dữ liệu bối cảnh có cấu trúc để gợi ý trong vài giây.

**2. AI làm gì trong sản phẩm? Nó có quyết định kết quả không?**
Không. AI chỉ "phiên dịch" câu tiếng Việt thành các mã tiêu chí. Điểm số do thuật toán JavaScript với trọng số cố định tính, AI không thay đổi được. Đây là nguyên tắc 1 của đội.

**3. AI có thể bịa ra tiêu chí hay địa điểm không?**
AI không được tạo địa điểm, chỉ chọn mã trong danh sách 52 từ khóa. Mọi mã AI trả về phải qua bộ lọc từ khóa chuẩn: không có trong bộ là bị bỏ. Thông tin địa điểm đến từ hồ sơ có nguồn, không từ AI.

**4. Nếu mất mạng hoặc Gemini lỗi thì sao?**
Web tự chuyển sang từ điển đồng nghĩa và hiện dòng nhỏ báo lý do. Em đã thử 5 tình huống: không có khóa, khóa sai, mất mạng, Gemini lỗi 500, Gemini trả kết quả hỏng hoặc quá thời gian chờ (tối đa khoảng 14 giây). Cả 5 đều không làm demo đứng. *(Em thử bằng Gemini giả; lúc demo nên thử cả bằng khóa thật.)*

**5. Làm sao bảo vệ khóa API?**
Khóa chỉ nằm trong máy chủ (`.env.local` khi chạy máy, Environment Variables trên Vercel), tên biến không có `NEXT_PUBLIC_` nên không bao giờ gửi xuống trình duyệt. `.gitignore` chặn `.env.local` để không lên GitHub. Em gọi Gemini từ API route phía máy chủ, gửi khóa bằng header. Có giới hạn 30 lượt/phút mỗi IP. Nếu lộ thì thu hồi và tạo khóa mới.

**6. Tại sao trọng số Loại cảnh là 25% còn Không khí chỉ 10%?**
Đội chọn dựa trên việc: loại cảnh quyết định *quay được hay không* (cảnh đối thoại cần chỗ ngồi, cảnh đám đông cần sân rộng), còn không khí là cảm nhận có thể thay đổi bằng ánh sáng, góc máy. Đây là lựa chọn của đội, không phải quy chuẩn. Trọng số nằm trong một file JSON nên chỉnh được sau khi lấy ý kiến của người làm phim. *(Hãy nói đúng lý do mà đội thật sự đã chọn; nếu khác, hãy dùng lý do của đội.)*

**7. Địa điểm chưa có dữ liệu thì chấm thế nào? Có công bằng không?**
Từ khóa chưa có dữ liệu được 0,5 điểm: không cộng, không trừ. Thêm nữa, hệ thống tính "độ đầy đủ": dưới 30% thì **không chấm** (không đủ cơ sở), dưới 70% hiện khung cam cảnh báo. Người dùng luôn thấy điểm dựa trên bao nhiêu thông tin.

**8. Vì sao demo chỉ ra một địa điểm?** *(rất có thể bị hỏi)*
Vì hiện mới Lăng Tự Đức có đủ dữ liệu tiêu chí điện ảnh. Năm hồ sơ còn lại mới có thông tin từ tài liệu (địa chỉ, năm xây, xếp hạng), còn phần "đặc điểm điện ảnh" cần đội khảo sát và tự đánh giá, nên chưa thể chấm. Em không để AI hay em tự đoán thay. Hệ thống nói rõ "chưa đủ dữ liệu để chấm". *(Tốt nhất trước 19/12 điền thêm ít nhất 2–3 nơi, xem tài liệu 04.)*

**9. Dữ liệu di sản lấy từ đâu? Có đáng tin không?**
Từ UNESCO, Trung tâm Bảo tồn, báo chí, cẩm nang du lịch... Mỗi thông tin gắn nguồn, mức độ tin cậy và trạng thái kiểm chứng (chưa có dữ liệu / theo tài liệu / đối chiếu nhiều nguồn / đội đánh giá / xác minh thực địa). Chỗ các nguồn nói khác nhau (ví dụ số nhà Cung An Định, năm khởi công Lăng Minh Mạng) đều được ghi chú, không tự chọn. Hiện tất cả là **bản nháp**, có nhãn "Bản nháp".

**10. Độ ồn và lượng khách đo thế nào?**
Chặng khảo sát thực địa: đo độ ồn bằng app điện thoại 60 giây × 3 lần lấy trung bình, đếm khách 15 phút, ít nhất 2 ca (sáng ngày thường, chiều cuối tuần), phân loại theo ca tệ nhất. Mốc 50/65 dB tham khảo QCVN 26:2025/BNNMT, đội tự chọn. App điện thoại chưa hiệu chuẩn nên số đo cách mốc dưới 2 dB ghi "sát ngưỡng". *(Chưa đo thật nên các ô này hiện đang trống.)*

**11. Em đo "độ chính xác" của sản phẩm thế nào?**
Hiện có 80 kiểm thử tự động cho từ điển, bộ lọc và từng ngưỡng của thuật toán, cộng kiểm thử giao diện. Cơ chế phản hồi người dùng (Phù hợp / Khá phù hợp / Chưa phù hợp) và bộ 20 tình huống chuẩn là hướng phát triển ở chặng B. *(Chưa có số liệu "độ chính xác" thật, đừng nêu số bịa.)*

**12. Điểm khác với tìm kiếm Google hay hỏi ChatGPT?**
(1) Dữ liệu có cấu trúc riêng về bối cảnh điện ảnh Huế mà Google không có; (2) kết quả giải thích được: thấy từng tiêu chí Khớp/Chưa khớp/Chưa có dữ liệu và nguồn; (3) không bịa: thiếu dữ liệu thì nói thiếu; (4) chạy được khi mất mạng.

**13. Sản phẩm giúp gì cho văn hóa, du lịch và giáo dục địa phương?**
Đơn giản hóa khâu tìm bối cảnh giúp thu hút đoàn phim, mỗi phim quay ở Huế là một kênh quảng bá du lịch. Về giáo dục: học sinh khảo sát thực địa, số hóa thông tin di tích, là mô hình liên môn STEM + Lịch sử + Văn hóa địa phương; có thể mở rộng thành học liệu số.

**14. Nếu phát triển tiếp thì làm gì?**
Giai đoạn 2: chuyển dữ liệu sang Supabase (PostGIS, pgvector) để tìm theo nghĩa ("trầm mặc", "u tịch"), thêm ảnh thực tế, so sánh 2–3 địa điểm, thu thập phản hồi, mô hình Booth Raspberry Pi in phiếu có QR, đa ngôn ngữ.

**15. Chi phí và quyền riêng tư thì sao?**
Web chạy trên Vercel và dữ liệu là file JSON nên chi phí thấp; chỉ gọi Gemini khi có người tìm kiếm, và có giới hạn lượt. Hệ thống không yêu cầu đăng nhập và không lưu câu hỏi của người dùng trên máy chủ của đội (máy chủ chỉ chuyển câu cho Gemini để phân tích; hãy xem chính sách của Google về dữ liệu gửi qua API). Giới hạn: câu gửi Gemini sẽ do Google xử lý. *(Kiểm tra gói/hạn mức Gemini của khóa đội dùng trước khi nêu con số.)*

---
### Mẹo trả lời
- Câu nào em không chắc: *"Phần này đội chưa làm/chưa đo, đây là kế hoạch..."*. Đừng đoán.
- Mở demo bằng câu mẫu 1, rồi bấm × để cho thấy "con người làm chủ", rồi câu mẫu 5 để cho thấy từ chối an toàn.
- Chuẩn bị sẵn một tab chạy bản ngoại tuyến (tắt Wi-Fi) để chứng minh "demo không bao giờ đứng".
