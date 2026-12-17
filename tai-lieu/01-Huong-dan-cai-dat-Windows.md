# 01. HƯỚNG DẪN TỪNG BƯỚC TRÊN WINDOWS

Làm theo thứ tự. Mỗi bước có cách kiểm tra. Nếu một bước lỗi, **dừng lại**, chụp màn hình lỗi và hỏi, đừng làm tiếp.

> **Về độ tuổi:** GitHub yêu cầu từ 13 tuổi. Google AI Studio (nơi lấy khóa Gemini) và Vercel cũng có điều khoản độ tuổi riêng, thường cao hơn. Hãy đọc điều khoản; nếu chưa đủ tuổi, nhờ thầy cô hoặc phụ huynh lập tài khoản và tạo khóa. **Khóa API là bí mật của người đứng tên tài khoản.**

---

## Bước 1. Cài Node.js và Git

Mở **PowerShell** (Start, gõ `PowerShell`, Enter).

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
winget install Microsoft.VisualStudioCode
```
(`winget` là công cụ cài phần mềm có sẵn của Windows 10/11. Nếu máy không có winget, tải bộ cài từ nodejs.org, git-scm.com, code.visualstudio.com.)

**Đóng PowerShell, mở lại**, rồi kiểm tra:
```powershell
node -v      # phải ra v20 trở lên (ví dụ v22.x.x)
npm -v       # ra một số phiên bản
git --version
```
Nếu `npm -v` báo "running scripts is disabled": chạy `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, gõ `Y`, rồi thử lại.

Khai báo tên cho Git (một lần duy nhất):
```powershell
git config --global user.name "Ten Cua Ban"
git config --global user.email "email@cua-ban.com"
git config --global init.defaultBranch main
```

## Bước 2. Giải nén dự án

1. Chép file `hue-film-location-bank.zip` vào `C:\Dev` (tạo thư mục này nếu chưa có). **Tránh** thư mục có dấu tiếng Việt, dấu cách hoặc nằm trong OneDrive.
2. Chuột phải file zip → **Extract All…** (hoặc `Expand-Archive C:\Dev\hue-film-location-bank.zip -DestinationPath C:\Dev`).
3. Vào thư mục dự án:
```powershell
cd C:\Dev\hue-film-location-bank
dir
```
Phải thấy `package.json`, `src`, `data`, `tai-lieu`. Nếu chỉ thấy một thư mục con cùng tên, hãy `cd` vào thư mục con đó.

## Bước 3. Cài thư viện và kiểm thử

```powershell
npm install
npm test
npm run build
```
- `npm install`: tải các thư viện về thư mục `node_modules` (vài phút, cần Internet).
- `npm test`: phải kết thúc bằng **`KẾT QUẢ: 80 đạt, 0 lỗi`**.
- `npm run build`: phải kết thúc bằng bảng `Route (app)` và không có chữ "Error".

**Nếu `npm install` hoặc `npm run build` báo thiếu module kiểu `@tailwindcss/oxide-win32...` hoặc `lightningcss-win32...`:** xóa và cài lại:
```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json
npm install
```

## Bước 4. Chạy trên máy

Tạo file chứa khóa (có thể bỏ qua để chạy chế độ ngoại tuyến):
```powershell
Copy-Item .env.example .env.local
notepad .env.local
```
Trong Notepad, sửa dòng `GEMINI_API_KEY=` thành `GEMINI_API_KEY=khóa-của-bạn` (không có dấu cách, không có dấu nháy), lưu lại.

Lấy khóa: vào **aistudio.google.com** → *Get API key* → tạo khóa. **Không gửi khóa qua chat, không chụp màn hình khóa, không dán vào code.**

```powershell
npm run dev
```
Mở trình duyệt vào **http://localhost:3000**. Bấm câu mẫu số 1. Dưới phần "Hệ thống hiểu bạn cần gì" sẽ có dòng:
- `Phân tích bằng AI Gemini (gemini-3.8-flash).` → AI đang chạy.
- `Đang dùng từ điển đồng nghĩa (chế độ ngoại tuyến) vì …` → không dùng được Gemini, nhưng web vẫn chạy. Dòng sau chữ "vì" cho biết lý do (chưa có khóa, mất mạng, Gemini lỗi…).

Dừng chạy: bấm `Ctrl + C` trong PowerShell.

**Nếu khóa đúng mà vẫn ra "ngoại tuyến vì Gemini báo lỗi":** nhờ thầy cô kiểm tra khóa còn hiệu lực, và kiểm tra tên model trong trang tài liệu của Google (xem `tai-lieu/04`, mục "Việc chưa làm"); có thể đổi bằng dòng `GEMINI_MODEL=...` trong `.env.local`. Sau khi sửa `.env.local` phải dừng và chạy lại `npm run dev`.

## Bước 5. Đưa lên GitHub

1. Vào github.com → **New repository**. Tên `hue-film-location-bank`, chọn **Private**, **không** tick "Add a README / .gitignore / license". Bấm Create.
2. Trong PowerShell, ở thư mục dự án:
```powershell
git init
git add .
git status
```
**Đọc kỹ `git status`:** phải **không** thấy `.env.local` và `node_modules`. Phải thấy `src/`, `data/`, `tai-lieu/`, `.env.example`. Nếu thấy `.env.local` → dừng lại, đừng commit.
```powershell
git check-ignore -v .env.local    # phải in ra một dòng (nghĩa là đang được chặn)
git commit -m "Ban demo Hue Film Location Bank"
git branch -M main
git remote add origin https://github.com/TEN-TAI-KHOAN/hue-film-location-bank.git
git push -u origin main
```
(Thay `TEN-TAI-KHOAN` bằng tên GitHub thật. Lần push đầu sẽ mở trình duyệt để đăng nhập.)

**Lỡ đẩy khóa lên GitHub?** Xóa file không đủ. Vào Google AI Studio, **xóa khóa cũ và tạo khóa mới ngay**.

## Bước 6. Triển khai lên Vercel

1. Vào **vercel.com** → đăng nhập bằng GitHub → **Add New… → Project** → chọn repo `hue-film-location-bank` → **Import**.
2. Framework tự nhận là **Next.js**. Giữ nguyên các mặc định.
3. Mở mục **Environment Variables**, thêm:

| Name | Value | Bắt buộc? |
|---|---|---|
| `GEMINI_API_KEY` | khóa của bạn | Nên có (không có thì chạy chế độ từ điển) |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Không |
| `DATA_MODE` | `include_drafts` | Không (mặc định đã là include_drafts) |

   Không đặt tên có chữ `NEXT_PUBLIC_` cho khóa, vì như vậy khóa sẽ lộ ra trình duyệt.
4. Bấm **Deploy**, đợi vài phút. Vercel cho một địa chỉ dạng `https://hue-film-location-bank-xxxx.vercel.app`.
5. Mở địa chỉ trên **điện thoại**, thử 5 câu mẫu. Kiểm tra dòng trạng thái như Bước 4.
6. **Sau này sửa biến môi trường** (Settings → Environment Variables) thì phải **Redeploy** (Deployments → ⋯ → Redeploy) thì thay đổi mới có tác dụng.
7. Cập nhật code: sửa trên máy → `git add .` → `git commit -m "..."` → `git push`. Vercel tự triển khai lại.

## Bước 7. Cập nhật dữ liệu địa điểm

1. Sửa `locations.xlsx` (theo `Huong-dan-nhap-du-lieu.md` của đội).
2. Lưu đè thành `data\locations.xlsx`.
3. `npm run build:data` → xem báo cáo (dòng `✗` là lỗi cần sửa).
4. `npm test` rồi `npm run dev` kiểm tra, sau đó `git add .`, `git commit`, `git push`.

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `'node' is not recognized` | Chưa đóng/mở lại PowerShell sau khi cài, hoặc chưa cài Node |
| `Port 3000 is in use` | Có cửa sổ khác đang chạy. Đóng nó, hoặc `npm run dev -- -p 3001` |
| Web ra trang trắng sau khi sửa code | Xem lỗi đỏ trong PowerShell; `Ctrl+C` rồi `npm run dev` lại |
| Bản đồ xám, không có nền | Máy chưa có Internet hoặc mạng chặn openstreetmap.org. Điểm đánh dấu vẫn hiện |
| Kết quả chỉ có 1 địa điểm | Bình thường với dữ liệu hiện tại, xem `tai-lieu/04` |
