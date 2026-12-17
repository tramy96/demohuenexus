# Huế Film Location Bank (bản demo 19/12/2026)

Đội **HUE NEXUS** · FPT School Huế · STEMPETITION 2026–2027 · Challenge 5 · Bảng THCS

Gõ một câu mô tả cảnh quay bằng tiếng Việt → AI (Gemini) bóc tách tiêu chí → thuật toán chấm điểm → Top 3 bối cảnh di sản Huế kèm lý do, nguồn và bản đồ.

## Chạy nhanh

```powershell
npm install
copy .env.example .env.local     # rồi mở .env.local điền GEMINI_API_KEY (không bắt buộc)
npm run dev                      # mở http://localhost:3000
```

Không có khóa Gemini thì web vẫn chạy bằng từ điển đồng nghĩa (chế độ ngoại tuyến).

## Lệnh hay dùng

| Lệnh | Làm gì |
|---|---|
| `npm run dev` | Chạy thử khi đang sửa code |
| `npm run build` | Đóng gói bản chính thức (kiểm tra lỗi) |
| `npm test` | 80 kiểm thử tự động (từ điển, lọc từ khóa, Gemini giả, chấm điểm, nạp dữ liệu) |
| `npm run build:data` | Đổi `data/locations.xlsx` thành `data/locations.json` và kiểm tra dữ liệu |
| `npm run lint` | Soát lỗi code |

## Tài liệu

Xem thư mục `tai-lieu/`: hướng dẫn cài đặt trên Windows, giải thích dự án, 15 câu giám khảo, kết quả chạy thử và việc chưa làm.
