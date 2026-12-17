// Khoảng cách đường chim bay (công thức Haversine), đơn vị km.
export function distanceKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// Điểm mốc: dùng tọa độ Đại Nội trong dữ liệu UNESCO làm xấp xỉ Ngọ Môn (đội nên thay bằng tọa độ đo thực tế).
export const REFERENCE_POINT = { name: "Ngọ Môn (xấp xỉ, theo tọa độ Đại Nội)", lat: 16.4697, lng: 107.5778 };
