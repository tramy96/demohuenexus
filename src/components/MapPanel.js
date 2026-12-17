"use client";
// MÀN HÌNH 4: bản đồ OpenStreetMap + Leaflet, đánh số 1-2-3 theo thứ hạng
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { distanceKm, REFERENCE_POINT } from "@/lib/geo.mjs";

export default function MapPanel({ top }) {
  const ref = useRef(null);
  const [tilesFailed, setTilesFailed] = useState(false);
  const rows = top.map((rec, i) => {
    const c = rec.place.basic_info.coordinates?.value;
    return { rank: i + 1, name: rec.place.basic_info.name_vi.value, c, km: c ? distanceKm(REFERENCE_POINT, c) : null, status: rec.place.basic_info.coordinates?.status };
  });
  const withCoords = rows.filter((r) => r.c);
  const key = withCoords.map((r) => `${r.rank}:${r.c.lat},${r.c.lng}`).join("|");

  useEffect(() => {
    if (!ref.current) return;
    let map;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([REFERENCE_POINT.lat, REFERENCE_POINT.lng], 12);
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      });
      tiles.on("tileerror", () => setTilesFailed(true));
      tiles.addTo(map);
      L.circleMarker([REFERENCE_POINT.lat, REFERENCE_POINT.lng], { radius: 6, color: "#4B2E83", fillColor: "#fff", fillOpacity: 1 })
        .addTo(map)
        .bindTooltip("Điểm mốc: Ngọ Môn (xấp xỉ)");
      const pts = [[REFERENCE_POINT.lat, REFERENCE_POINT.lng]];
      for (const r of withCoords) {
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:30px;height:30px;border-radius:50%;background:#F5B942;color:#1F1A2E;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #4B2E83">${r.rank}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });
        L.marker([r.c.lat, r.c.lng], { icon }).addTo(map).bindPopup(`${r.rank}. ${r.name}`);
        pts.push([r.c.lat, r.c.lng]);
      }
      if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
    })();
    return () => {
      cancelled = true;
      if (map) map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <section aria-labelledby="mh4" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-hue-tim-nhat">
      <h2 id="mh4" className="text-lg font-bold text-hue-tim">
        <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-hue-vang text-sm text-hue-chu">4</span>
        Bản đồ Top 3
      </h2>
      <div ref={ref} className="mt-3 h-64 w-full overflow-hidden rounded-xl bg-hue-tim-nhat" role="region" aria-label="Bản đồ vị trí các bối cảnh" />
      {tilesFailed && <p className="mt-1 text-xs text-hue-cam">Không tải được nền bản đồ (có thể đang mất mạng). Các điểm đánh dấu và bảng khoảng cách vẫn dùng được.</p>}
      <ul className="mt-3 flex flex-col gap-1 text-sm">
        {rows.map((r) => (
          <li key={r.rank}>
            <b>{r.rank}. {r.name}</b>:{" "}
            {r.c ? <>cách {REFERENCE_POINT.name.split(" (")[0]} khoảng {r.km.toFixed(1)} km đường chim bay{r.status === "from_document" ? " (tọa độ UNESCO, sai số có thể vài trăm mét)" : ""}</> : <span className="text-hue-chua-co">chưa có tọa độ</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
