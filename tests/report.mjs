// Sinh bảng kết quả chạy thử 5 câu mẫu (chế độ ngoại tuyến, dữ liệu thật). Chạy: node tests/report.mjs
import { readJson, SAMPLES } from "./helpers.mjs";
import { buildIndex } from "../src/lib/keywords.mjs";
import { parseOffline } from "../src/lib/parser.mjs";
import { scorePlaces } from "../src/lib/scoring.mjs";
import { selectPlaces } from "../src/lib/places.mjs";
const index = buildIndex(readJson("data/criteria-keywords.json"));
const places = selectPlaces(readJson("data/locations.json"), "include_drafts");
console.log("| # | Câu mẫu | Tiêu chí nhận ra | Chưa hiểu / gợi ý | Kết quả | Thời gian |\n|---|---|---|---|---|---|");
SAMPLES.forEach((q, i) => {
  const t0 = performance.now();
  const p = parseOffline(q, index);
  const r = scorePlaces(places, p.keywordIds, index);
  const ms = (performance.now() - t0).toFixed(1);
  const tags = p.keywordIds.map((id) => index.keywordById[id].label_vi).join(", ") || "(không có)";
  const extra = [p.unknown.length ? "chưa hiểu: " + p.unknown.join(", ") : "", p.suggestions.length ? "gợi ý: " + p.suggestions.map((s) => s.phrase + "?").join(", ") : ""].filter(Boolean).join("; ") || "-";
  let kq;
  if (!p.keywordIds.length) kq = "Từ chối an toàn, không gợi ý";
  else if (r.top.length) kq = r.top.map((t, k) => `${k + 1}. ${t.place.basic_info.name_vi.value}: ${t.score}% (đầy đủ ${t.completenessPct}%, ${t.level === "low" ? "khung cam" : t.level === "partial" ? "chip xám" : "đủ"})`).join("<br>") + `<br>+ ${r.notScored.length} nơi chưa đủ dữ liệu để chấm`;
  else kq = "Không có địa điểm nào được đề xuất";
  console.log(`| ${i + 1} | ${q} | ${tags} | ${extra} | ${kq} | ${ms} ms |`);
});
