import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
export const SAMPLES = [
  "Cảnh hai nhân vật trò chuyện vào buổi chiều, không gian cổ kính, có cây xanh, mặt nước, yên tĩnh",
  "Quay MV lãng mạn ở nơi thơ mộng, có mặt hồ, ít khách",
  "Phim cổ trang cung đình hoành tráng, đoàn lớn, xe tải vào được",
  "tim chua co kinh yen tinh",
  "Tìm bãi biển có tuyết rơi",
];
