"use client";
// MÀN HÌNH 5: hồ sơ chi tiết, 6 nhóm thông tin
import { useEffect, useRef } from "react";
import { STATUS_LABEL, CATEGORY_LABEL, HERITAGE_RANK_LABEL, LEVEL_LABEL, ACCESS_LABEL, DRONE_LABEL } from "@/lib/labels.mjs";
import { sourceList } from "./ResultCard";

function Group({ title, children }) {
  return (
    <section className="mt-4">
      <h3 className="rounded-lg bg-hue-tim px-3 py-1.5 text-sm font-bold text-white">{title}</h3>
      <dl className="px-1">{children}</dl>
    </section>
  );
}

function Row({ label, field, place, render }) {
  const has = field && field.status !== "no_data" && field.value !== null && field.value !== undefined && !(Array.isArray(field.value) && !field.value.length);
  const srcs = has ? sourceList(place, field.source_ids || []) : [];
  return (
    <div className="border-b border-hue-tim-nhat py-2 last:border-0">
      <dt className="text-xs font-semibold text-hue-chua-co">{label}</dt>
      <dd className="text-sm">
        {has ? (render ? render(field.value) : String(field.value)) : <span className="text-hue-chua-co">Chưa có dữ liệu</span>}
        {has && (
          <span className="ml-2 rounded-full bg-hue-tim-nhat px-2 py-0.5 text-xs text-hue-tim">{STATUS_LABEL[field.status]}</span>
        )}
        {srcs.length > 0 && <span className="block text-xs text-hue-chua-co">Nguồn: {srcs.map((s) => s.publisher).join("; ")}</span>}
        {has && field.note && <span className="block text-xs text-hue-chua-co">Ghi chú: {field.note}</span>}
      </dd>
    </div>
  );
}

export default function DetailSheet({ place, index, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const p = place;
  const tags = (arr) => arr.map((t) => index.keywordById[t.tag]?.label_vi || t.tag).join(", ");
  const bool = (v) => (v ? "Có" : "Không");
  const b = p.basic_info, h = p.heritage_value, s = p.spatial_features, c = p.cinematic_features, pr = p.production_conditions;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label={`Hồ sơ ${b.name_vi.value}`} onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-hue-trang-nga p-4 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-hue-tim">{b.name_vi.value}</h2>
            {p.isDraft && <span className="rounded-full bg-hue-vang/25 px-2.5 py-0.5 text-xs font-bold ring-1 ring-hue-vang">Bản nháp</span>}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="min-h-11 rounded-xl bg-hue-tim px-4 text-sm font-bold text-white">Đóng</button>
        </div>

        <Group title="1. Thông tin cơ bản">
          <Row label="Tên khác" field={b.name_alt} place={p} />
          <Row label="Phân loại" field={b.category} place={p} render={(v) => CATEGORY_LABEL[v] || v} />
          <Row label="Địa chỉ" field={b.address} place={p} />
          <Row label="Tọa độ GPS" field={b.coordinates} place={p} render={(v) => `${v.lat}, ${v.lng}`} />
        </Group>
        <Group title="2. Giá trị di sản">
          <Row label="Xếp hạng" field={h.heritage_rank} place={p} render={(v) => HERITAGE_RANK_LABEL[v] || v} />
          <Row label="Mã UNESCO" field={h.unesco_ref} place={p} />
          <Row label="Thời gian xây dựng" field={h.period_built} place={p} />
          <Row label="Bối cảnh lịch sử – văn hóa" field={h.historical_context} place={p} />
        </Group>
        <Group title="3. Đặc điểm không gian">
          <Row label="Trong nhà / ngoài trời" field={s.setting} place={p} render={(v) => v.map((x) => (x === "indoor" ? "Trong nhà" : "Ngoài trời")).join(", ")} />
          <Row label="Cảnh quan" field={s.landscape_tags} place={p} render={tags} />
          <Row label="Kiến trúc" field={s.architecture_notes} place={p} />
          <Row label="Diện tích (ha)" field={s.area_ha} place={p} />
        </Group>
        <Group title="4. Đặc điểm điện ảnh">
          <Row label="Loại cảnh phù hợp" field={c.scene_types} place={p} render={tags} />
          <Row label="Phong cách hình ảnh" field={c.style_tags} place={p} render={tags} />
          <Row label="Không khí" field={c.mood_tags} place={p} render={tags} />
          <Row label="Thời gian quay đẹp" field={c.best_times} place={p} render={tags} />
          <Row label="Nhân vật / quy mô đoàn" field={c.cast_scale} place={p} render={tags} />
        </Group>
        <Group title="5. Điều kiện sản xuất">
          <Row label="Mức độ tiếp cận" field={pr.access_level} place={p} render={(v) => ACCESS_LABEL[v] || v} />
          <Row label="Mật độ du khách" field={pr.visitor_density} place={p} render={(v) => LEVEL_LABEL[v] || v} />
          <Row label="Độ ồn" field={pr.noise_level} place={p} render={(v) => LEVEL_LABEL[v] || v} />
          <Row label="Đơn vị quản lý" field={pr.managing_unit} place={p} />
          <Row label="Bãi đỗ xe" field={pr.parking} place={p} render={bool} />
          <Row label="Nguồn điện" field={pr.power} place={p} render={bool} />
          <Row label="Flycam" field={pr.drone_policy} place={p} render={(v) => DRONE_LABEL[v] || v} />
          <Row label="Lưu ý khi tác nghiệp" field={pr.filming_notes} place={p} />
        </Group>
        <Group title="6. Hình ảnh và nguồn">
          <div className="py-2 text-sm">
            {p.media_sources?.photos?.length ? `${p.media_sources.photos.length} ảnh` : <span className="text-hue-chua-co">Chưa có ảnh thực tế (đội sẽ chụp khi khảo sát).</span>}
          </div>
          <ul className="list-disc pl-5 text-xs">
            {(p.media_sources?.sources || []).map((x) => (
              <li key={x.id}><a href={x.url} target="_blank" rel="noreferrer" className="text-hue-tim underline">{x.publisher}</a>: {x.title} <span className="text-hue-chua-co">(độ tin cậy: {x.reliability})</span></li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-hue-chua-co">Cập nhật: {p.media_sources?.updated_at || "chưa rõ"}</p>
        </Group>
      </div>
    </div>
  );
}
