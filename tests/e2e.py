# Kiểm thử giao diện bằng trình duyệt thật (Playwright). Chạy: python3 tests/e2e.py http://localhost:3100
import sys, json, time
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100"
res = []
def ok(name, cond, extra=""):
    res.append((name, bool(cond))); print(("PASS " if cond else "FAIL ") + name, extra)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL, wait_until="networkidle")
    samples = pg.locator("ul li button")
    # 1) mẫu 1
    t0 = time.time(); samples.nth(0).click(); pg.wait_for_selector("text=Top 3 bối cảnh gợi ý"); pg.wait_for_selector("article")
    ms = int((time.time() - t0) * 1000)
    ok("mẫu 1: có thẻ kết quả Lăng Tự Đức", "Lăng Tự Đức" in pg.locator("article").first.inner_text(), f"{ms}ms")
    ok("mẫu 1: có nhãn Bản nháp", "Bản nháp" in pg.locator("article").first.inner_text())
    ok("mẫu 1: có khung cam", pg.locator("text=Dữ liệu chưa đầy đủ").count() == 1)
    score1 = pg.locator("article").first.inner_text().split("\n")
    # 2) xóa tag -> tính lại
    before = pg.locator("article").first.inner_text()
    pg.get_by_label("Xóa tiêu chí Đối thoại").click()
    pg.wait_for_timeout(300)
    after = pg.locator("article").first.inner_text()
    ok("bấm × tính lại bảng xếp hạng", before != after)
    ok("có nút khôi phục", pg.locator("text=Đối thoại (khôi phục)").count() == 1)
    pg.locator("text=Đối thoại (khôi phục)").click(); pg.wait_for_timeout(300)
    ok("khôi phục trả lại kết quả cũ", pg.locator("article").first.inner_text() == before)
    # 3) hồ sơ chi tiết + bản đồ
    pg.get_by_text("Xem hồ sơ chi tiết").first.click(); pg.wait_for_selector("[role=dialog]")
    d = pg.locator("[role=dialog]").inner_text()
    ok("hồ sơ chi tiết có đủ 6 nhóm", all(f"{i}." in d for i in range(1, 7)))
    pg.screenshot(path="/tmp/shots/detail.png")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
    ok("Esc đóng hồ sơ", pg.locator("[role=dialog]").count() == 0)
    pg.wait_for_selector(".leaflet-marker-icon", timeout=8000)
    ok("bản đồ có 1 marker xếp hạng", pg.locator(".leaflet-marker-icon").count() == 1)
    pg.locator("#mh4").scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    pg.screenshot(path="/tmp/shots/map.png")
    # 4) mẫu 4: gợi ý chùa
    samples.nth(3).click(); pg.wait_for_selector("text=Có phải bạn muốn")
    ok("mẫu 4: hiện gợi ý 'chùa?'", pg.locator("button:has-text('chùa?')").count() == 1)
    n_before = pg.locator("li:has(button[aria-label^='Xóa tiêu chí'])").count()
    pg.locator("button:has-text('chùa?')").click(); pg.wait_for_timeout(300)
    ok("bấm gợi ý mới thêm tag", pg.locator("li:has(button[aria-label^='Xóa tiêu chí'])").count() == n_before + 1 and pg.locator("text=Có phải bạn muốn").count() == 0)
    # 5) mẫu 5: ngoài phạm vi
    samples.nth(4).click(); pg.wait_for_selector("text=Hệ thống không đưa ra gợi ý")
    ok("mẫu 5: từ chối an toàn, không có thẻ kết quả", pg.locator("article").count() == 0 and pg.locator("text=Chưa hiểu").count() == 1)
    # 6) mất mạng: chặn /api/parse
    pg.route("**/api/parse", lambda r: r.abort())
    samples.nth(1).click(); pg.wait_for_selector("text=mất kết nối mạng")
    ok("mất mạng: tự chuyển ngoại tuyến, vẫn ra kết quả", pg.locator("article").count() >= 1)
    pg.screenshot(path="/tmp/shots/offline.png", full_page=False)
    # 7) mẫu 3 (nhiều cảnh báo)
    pg.unroute("**/api/parse")
    samples.nth(2).click(); pg.wait_for_selector("article")
    ok("mẫu 3: có kết quả", pg.locator("article").count() == 1)
    ok("không có lỗi JavaScript", not errs, str(errs))
    b.close()
bad = [n for n, c in res if not c]
print(f"\nGIAO DIỆN: {len(res)-len(bad)}/{len(res)} đạt", bad)
sys.exit(1 if bad else 0)
