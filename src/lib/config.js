// Cấu hình dùng chung. Có thể đổi bằng biến môi trường (xem .env.example).
export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
export const GEMINI_MODEL = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
// include_drafts = hiện cả bản nháp (demo 19/12). published_only = chỉ hồ sơ đã xuất bản.
export const DATA_MODE = process.env.DATA_MODE === "published_only" ? "published_only" : "include_drafts";
export const MAX_QUERY_LENGTH = 300;
// Model dự phòng, thử lần lượt khi model chính quá tải/lỗi (ngăn cách bằng dấu phẩy)
export const GEMINI_FALLBACK_MODELS = (process.env.GEMINI_FALLBACK_MODELS ?? "gemini-3.6-flash,gemini-3.5-flash-lite")
  .split(",").map((x) => x.trim()).filter(Boolean);
