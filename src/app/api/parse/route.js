// API route: POST /api/parse  { "query": "..." }
// Chạy ở MÁY CHỦ nên khóa GEMINI_API_KEY không bao giờ gửi xuống trình duyệt.
//
// Thứ tự xử lý:
//   1. Có khóa -> hỏi Gemini (tối đa khoảng 14 giây, thử cả model dự phòng) -> lọc bằng bộ từ khóa chuẩn
//   2. Không có khóa / Gemini lỗi / quá chậm / trả kết quả hỏng -> dùng từ điển đồng nghĩa
// Dù thế nào cũng trả về kết quả dùng được. Demo không bao giờ đứng.
import { criteria } from "@/lib/data";
import { buildIndex } from "@/lib/keywords.mjs";
import { parseOffline, callGeminiChain } from "@/lib/parser.mjs";
import { GEMINI_MODEL, GEMINI_FALLBACK_MODELS, MAX_QUERY_LENGTH } from "@/lib/config";

export const maxDuration = 30; // giây: đủ cho tối đa 14 giây chờ Gemini + thời gian dự phòng

const index = buildIndex(criteria);

// Giới hạn đơn giản: mỗi địa chỉ IP tối đa 30 lượt / phút (tránh ai đó dùng hết hạn mức của đội)
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 30;
}

export async function POST(request) {
  let query = "";
  try {
    const body = await request.json();
    query = typeof body?.query === "string" ? body.query.trim().slice(0, MAX_QUERY_LENGTH) : "";
  } catch {
    return Response.json({ error: "Yêu cầu không hợp lệ" }, { status: 400 });
  }
  if (!query) return Response.json({ error: "Câu mô tả đang trống" }, { status: 400 });

  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const limited = tooMany(ip);

  const apiKey = process.env.GEMINI_API_KEY;
  const offline = (reason, code = null) => Response.json({ source: "offline", reason, code, model: null, ...parseOffline(query, index) });

  if (!apiKey) return offline("no_key");
  if (limited) return offline("gemini_error");

  const baseUrl = process.env.GEMINI_API_BASE || undefined; // chỉ dùng khi kiểm thử với máy chủ giả
  const models = [...new Set([GEMINI_MODEL, ...GEMINI_FALLBACK_MODELS])];
  const r = await callGeminiChain({ query, index, apiKey, models, baseUrl });
  if (!r.ok) {
    // Ghi lỗi vào nhật ký của máy chủ (xem ở Vercel > Logs). Không ghi khóa.
    console.error("[Gemini lỗi]", r.model, r.reason, r.detail || "");
    const reason = r.reason === "timeout" ? "timeout" : r.reason === "bad_json" ? "bad_json" : r.reason === "network" ? "network" : "gemini_error";
    return offline(reason, r.reason);
  }
  return Response.json({
    source: "gemini",
    reason: null,
    model: r.model,
    keywordIds: r.keywordIds,
    unknown: r.unknown,
    suggestions: [],
  });
}
