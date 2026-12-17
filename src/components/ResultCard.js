"use client";
// Một thẻ kết quả trong Top 3 (MÀN HÌNH 3)
import { STATUS_LABEL, CATEGORY_LABEL, HERITAGE_RANK_LABEL } from "@/lib/labels.mjs";

const STATE_UI = {
  match: { icon: "✓", text: "Khớp", cls: "bg-green-50 text-hue-khop ring-hue-khop/40" },
  no_match: { icon: "✗", text: "Chưa khớp", cls: "bg-red-50 text-hue-chua-khop ring-hue-chua-khop/40" },
  no_data: { icon: "?", text: "Chưa có dữ liệu", cls: "bg-gray-100 text-hue-chua-co ring-hue-chua-co/40" },
};

export function sourceList(place, ids) {
  const all = place.media_sources?.sources || [];
  return ids.map((id) => all.find((s) => s.id === id)).filter(Boolean);
}

function GroupBar({ g }) {
  const pct = Math.round(g.score * 100);
  const unknown = g.knownFrac === 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">
          {g.label} <span className="font-normal text-hue-chua-co">({g.weight} điểm)</span>
        </span>
        <span className={unknown ? "text-hue-chua-co" : "font-bold text-hue-tim"}>{unknown ? "chưa có dữ liệu" : `${pct}%`}</span>
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-hue-tim-nhat" role="img" aria-label={`${g.label}: ${unknown ? "chưa có dữ liệu" : pct + " phần trăm"}`}>
        <div className={`h-full rounded-full ${unknown ? "bg-hue-chua-co/50" : "bg-hue-tim"}`} style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {g.items.map((it) => {
          const ui = STATE_UI[it.state];
          return (
            <li key={it.kwId} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${ui.cls}`}>
              <span aria-hidden="true">{ui.icon}</span>
              <span>
                {ui.text}: {it.label}
                {it.partial ? " (mức trung bình, được 0,5 điểm)" : ""}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ResultCard({ rec, rank, onDetail, onMap }) {
  const { place } = rec;
  const name = place.basic_info.name_vi.value;
  const cat = CATEGORY_LABEL[place.basic_info.category?.value];
  const rankLabel = HERITAGE_RANK_LABEL[place.heritage_value?.heritage_rank?.value];
  const notes = place.production_conditions?.filming_notes;

  // gom căn cứ (trạng thái + nguồn) theo nhóm, bỏ trùng
  const evidence = [];
  const seen = new Set();
  for (const g of rec.groups) {
    for (const it of g.items) {
      if (it.status === "no_data") continue;
      const key = `${g.id}|${it.status}|${it.sourceIds.join(",")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      evidence.push({ group: g.label, status: it.status, sources: sourceList(place, it.sourceIds), note: it.note });
    }
  }

  return (
    <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-hue-tim-nhat">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-hue-vang text-lg font-extrabold text-hue-chu" aria-label={`Hạng ${rank}`}>
          {rank}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold leading-snug text-hue-tim">{name}</h3>
          <p className="text-sm text-hue-chua-co">
            {[cat, rankLabel].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {place.isDraft && (
              <span className="rounded-full bg-hue-vang/25 px-2.5 py-0.5 text-xs font-bold text-hue-chu ring-1 ring-hue-vang">Bản nháp</span>
            )}
            {rec.level === "partial" && (
              <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-semibold text-hue-chu">Thiếu một phần dữ liệu</span>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="rounded-xl bg-hue-vang px-3 py-1.5 text-2xl font-extrabold leading-none text-hue-chu">{rec.score}%</div>
          <div className="mt-1 text-xs text-hue-chua-co">phù hợp</div>
        </div>
      </div>

      {rec.level === "low" && (
        <div className="mt-3 rounded-xl border-2 border-hue-cam bg-hue-cam-nhat p-3 text-sm text-hue-chu" role="note">
          <b className="text-hue-cam">Dữ liệu chưa đầy đủ:</b> mới có dữ liệu cho {rec.groupsWithData}/{rec.groupsTotal} nhóm tiêu chí bạn nhắc
          {rec.missingGroups.length > 0 && <> (thiếu: {rec.missingGroups.join(", ")})</>}. Điểm này chỉ mang tính tham khảo.
        </div>
      )}

      <div className="mt-4 flex flex-col gap-4">
        {rec.groups.map((g) => (
          <GroupBar key={g.id} g={g} />
        ))}
      </div>

      {notes && notes.value && (
        <div className="mt-4 rounded-xl bg-hue-tim-nhat p-3 text-sm">
          <b className="text-hue-tim">Lưu ý quay phim</b> <span className="text-xs text-hue-chua-co">({STATUS_LABEL[notes.status]})</span>
          <p className="mt-1">{notes.value}</p>
        </div>
      )}

      <details className="mt-3 text-sm">
        <summary className="min-h-10 cursor-pointer py-2 font-semibold text-hue-tim">Căn cứ và nguồn dữ liệu</summary>
        {evidence.length === 0 ? (
          <p className="text-hue-chua-co">Chưa có dữ liệu nào để dẫn nguồn.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {evidence.map((e, i) => (
              <li key={i} className="rounded-lg bg-hue-trang-nga p-2">
                <b>{e.group}:</b> {STATUS_LABEL[e.status]}
                {e.status === "team_assessed" && place.record?.assessed_by ? ` (${place.record.assessed_by}, ${place.record.assessed_at})` : ""}
                {e.sources.length > 0 && (
                  <ul className="mt-1 list-disc pl-5 text-xs">
                    {e.sources.map((s) => (
                      <li key={s.id}>
                        <a href={s.url} target="_blank" rel="noreferrer" className="text-hue-tim underline">{s.publisher}</a>: {s.title}
                      </li>
                    ))}
                  </ul>
                )}
                {e.note && <p className="mt-1 text-xs text-hue-chua-co">Ghi chú: {e.note}</p>}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-hue-chua-co">Hồ sơ {place.isDraft ? "đang là bản nháp, chưa xác minh thực địa" : "đã xuất bản"}. Hãy kiểm chứng trước khi liên hệ đơn vị quản lý.</p>
      </details>

      <div className="mt-3 flex gap-2">
        {onDetail && (
          <button type="button" onClick={() => onDetail(place)} className="min-h-11 flex-1 rounded-xl bg-hue-tim px-3 text-sm font-bold text-white">
            Xem hồ sơ chi tiết
          </button>
        )}
      </div>
    </article>
  );
}
