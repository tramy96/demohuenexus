// Chọn địa điểm để đưa vào hệ thống.
// - Chỉ lấy dữ liệu THẬT (data_origin = "real"); dữ liệu minh họa (id "demo-...") luôn bị bỏ qua.
// - Hai chế độ hiển thị (Thiet_ke.md mục 8):
//     published_only : chỉ hồ sơ đã xuất bản (is_published = true)
//     include_drafts : thêm cả bản nháp, mỗi hồ sơ nháp có nhãn "Bản nháp" (dùng cho demo 19/12)
export const DATA_MODES = ["published_only", "include_drafts"];

export function selectPlaces(raw, mode = "include_drafts") {
  const m = DATA_MODES.includes(mode) ? mode : "include_drafts";
  return (raw?.places || [])
    .filter((p) => p?.record?.data_origin === "real" && !String(p.id).startsWith("demo-"))
    .filter((p) => (m === "published_only" ? p.record.is_published === true : true))
    .map((p) => ({ ...p, isDraft: p.record.is_published !== true }));
}
