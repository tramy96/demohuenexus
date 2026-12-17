// Trang chủ chạy ở MÁY CHỦ: đọc dữ liệu thật, chọn chế độ hiển thị, rồi đưa cho phần giao diện.
import FinderApp from "@/components/FinderApp";
import { criteria, locations } from "@/lib/data";
import { selectPlaces } from "@/lib/places.mjs";
import { DATA_MODE } from "@/lib/config";

export const dynamic = "force-dynamic"; // luôn đọc biến môi trường (DATA_MODE) lúc chạy

export default function Home() {
  const places = selectPlaces(locations, DATA_MODE);
  return <FinderApp criteria={criteria} places={places} dataMode={DATA_MODE} />;
}
