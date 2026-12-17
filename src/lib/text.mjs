// Hàm xử lý chữ tiếng Việt: chuẩn hóa, bỏ dấu, kiểm tra có dấu hay không.

// Bỏ dấu từng ký tự nhưng GIỮ NGUYÊN độ dài chuỗi,
// để vị trí trong chuỗi có dấu và chuỗi không dấu luôn khớp nhau.
export function stripDiacritics(text) {
  return Array.from(text.normalize("NFC"))
    .map((ch) => {
      if (ch === "đ") return "d";
      if (ch === "Đ") return "D";
      const base = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return base.length === 1 ? base : ch;
    })
    .join("");
}

// Chuẩn hóa: NFC, chữ thường, gộp khoảng trắng
export function normalize(text) {
  return String(text ?? "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Câu có chứa chữ có dấu tiếng Việt không? (đ, â, ê, ô, ơ, ư, dấu thanh...)
export function hasDiacritics(text) {
  const t = text.normalize("NFC");
  return stripDiacritics(t) !== t;
}

export const isLetterOrDigit = (ch) => !!ch && /[\p{L}\p{N}]/u.test(ch);
