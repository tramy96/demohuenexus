// Máy chủ Gemini GIẢ dùng để kiểm thử đường AI và đường dự phòng (không cần khóa thật).
// Hành vi chọn theo nội dung câu hỏi:  "#ok" trả JSON đúng, "#fence" bọc ```json, "#junk" có mã lạ,
// "#bad" trả chữ không phải JSON, "#500" lỗi máy chủ, "#slow" chậm 15 giây.
import http from "node:http";
const port = Number(process.argv[2] || 4010);
http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const prompt = JSON.parse(body || "{}")?.contents?.[0]?.parts?.[0]?.text || "";
      const key = req.headers["x-goog-api-key"];
      const reply = (text) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }));
      };
      if (key !== "fake-key") { res.statusCode = 403; return res.end("{}"); }
      if (prompt.includes("#500")) { res.statusCode = 500; return res.end("{}"); }
      if (prompt.includes("#slow")) return setTimeout(() => reply("{}"), 15000);
      if (prompt.includes("#bad")) return reply("Xin lỗi, tôi không hiểu.");
      const obj = { loai_canh: ["doi_thoai"], phong_cach: ["co_kinh"], canh_quan: ["mat_nuoc"], khong_khi: ["yen_tinh"], chua_hieu: ["bãi biển"] };
      if (prompt.includes("#junk")) { obj.phong_cach.push("sieu_dep", "tam_linh"); obj.khong_khi.push("kinh_di_ma_ca_rong"); obj.dieu_khien = ["x"]; }
      const txt = JSON.stringify(obj);
      reply(prompt.includes("#fence") ? "```json\n" + txt + "\n```" : txt);
    });
  })
  .listen(port, "127.0.0.1", () => console.log("mock gemini on", port));
