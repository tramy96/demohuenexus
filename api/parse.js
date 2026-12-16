/* =========================================================
   API /api/parse — chạy trên máy chủ Vercel (không chạy trong trình duyệt)
   Nhận câu mô tả cảnh phim -> nhờ Gemini tách thành tiêu chí JSON
   -> KIỂM TRA lại bằng bộ từ khóa (AI chỉ được chọn từ danh sách).
   Khóa API nằm trong biến môi trường GEMINI_API_KEY, không bao giờ gửi xuống trình duyệt.
   ========================================================= */
const H = require("../data.js");
const E = require("../engine.js");

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const hits = new Map(); // giới hạn lượt hỏi đơn giản theo IP (mỗi phút)

function buildPrompt(q) {
  const lists = Object.entries(H.TAXONOMY)
    .filter(([f]) => f !== "quy_mo")
    .map(([f, g]) => `- "${f}" (${g.label}): ${Object.keys(g.tags).map(t => `"${t}"`).join(", ")}`)
    .join("\n");
  return `Bạn là bộ phận phân tích yêu cầu tìm bối cảnh quay phim tại Huế.
Nhiệm vụ: đọc câu của người dùng và trả về JSON. KHÔNG trả lời gì khác, KHÔNG gợi ý địa điểm.

Với mỗi trường dưới đây, CHỈ được chọn giá trị nằm trong danh sách cho sẵn (chép đúng chính tả).
Nếu câu không nhắc tới trường nào thì để mảng rỗng []. Không suy diễn quá những gì câu nói.
${lists}
- "so_nguoi": số người/nhân vật trong cảnh nếu câu có nói (số nguyên), không nói thì null.
- "ngoai_pham_vi": những yêu cầu về cảnh quan/địa điểm mà KHÔNG có trong các danh sách trên (ví dụ "bãi biển", "tuyết"), dạng mảng chuỗi ngắn.

Ví dụ: "nơi cổ kính, có hồ, hai người nói chuyện lúc chiều tà" ->
{"phong_cach":["cổ kính"],"canh_quan":["mặt nước"],"khong_khi":[],"loai_canh":["đối thoại"],"thoi_gian":["hoàng hôn"],"san_xuat":[],"trong_ngoai":[],"so_nguoi":2,"ngoai_pham_vi":[]}

Câu của người dùng: """${q}"""`;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Chỉ nhận POST" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "Máy chủ chưa cấu hình GEMINI_API_KEY" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0] || "local";
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (list.length >= 15) return res.status(429).json({ error: "Hỏi quá nhanh, thử lại sau 1 phút" });
  list.push(now); hits.set(ip, list);

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const q = String(body?.q || "").trim().slice(0, 400);
  if (!q) return res.status(400).json({ error: "Thiếu câu hỏi" });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: buildPrompt(q) }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    if (!r.ok) return res.status(502).json({ error: "Gemini lỗi " + r.status });
    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    let raw; try { raw = JSON.parse(text); } catch { return res.status(502).json({ error: "AI trả về không phải JSON" }); }
    const crit = E.sanitize(raw); // bước kiểm chứng: bỏ mọi giá trị ngoài bộ từ khóa
    return res.status(200).json({ crit, raw, model: MODEL });
  } catch (e) {
    return res.status(500).json({ error: "Không gọi được AI: " + e.message });
  }
};
