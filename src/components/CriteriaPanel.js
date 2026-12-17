"use client";
// MÀN HÌNH 2: các thẻ tiêu chí AI hiểu được, có nút × để xóa (con người làm chủ)
import { groupTags } from "@/lib/keywords.mjs";
import { REASON_LABEL } from "@/lib/labels.mjs";

export default function CriteriaPanel({ source, reason, code, model, index, selectedIds, removedIds, unknown, suggestions, onRemove, onRestore, onAddSuggestion }) {
  const groups = groupTags(index, selectedIds);
  const removed = removedIds.map((id) => index.keywordById[id]).filter(Boolean);

  return (
    <section aria-labelledby="mh2" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-hue-tim-nhat">
      <h2 id="mh2" className="text-lg font-bold text-hue-tim">
        <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-hue-vang text-sm text-hue-chu">2</span>
        Hệ thống hiểu bạn cần gì
      </h2>
      <p className="mt-1 text-xs text-hue-chua-co" role="status">
        {source === "gemini"
          ? `Phân tích bằng AI Gemini (${model}).`
          : `Đang dùng từ điển đồng nghĩa (chế độ ngoại tuyến)${reason && REASON_LABEL[reason] ? ` vì ${REASON_LABEL[reason]}${code ? ` (mã lỗi: ${code})` : ""}` : ""}. Demo vẫn chạy bình thường.`}
      </p>
      <p className="mt-1 text-sm">Nếu hiểu chưa đúng, bấm <b>×</b> để xóa tiêu chí. Bảng xếp hạng sẽ tính lại ngay.</p>

      {groups.length === 0 ? (
        <p className="mt-3 rounded-xl bg-hue-tim-nhat p-3 text-sm">
          Chưa nhận ra tiêu chí nào trong bộ tiêu chí của hệ thống. Bạn thử mô tả thêm về loại cảnh, phong cách, cảnh quan, không khí, thời gian hoặc số người.
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {groups.map(({ group, keywords }) => (
            <div key={group.id} className="rounded-xl bg-hue-tim-nhat p-3">
              <p className="text-sm font-bold text-hue-tim">
                {group.label_vi} <span className="font-normal text-hue-chua-co">· {group.weight} điểm</span>
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {keywords.map((k) => (
                  <li key={k.id} className="inline-flex items-center rounded-full bg-white py-1 pl-3 pr-1 text-sm ring-1 ring-hue-tim/30">
                    {k.label_vi}
                    <button
                      type="button"
                      aria-label={`Xóa tiêu chí ${k.label_vi}`}
                      onClick={() => onRemove(k.id)}
                      className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold text-hue-tim"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="mt-3 rounded-xl border border-hue-vang bg-white p-3 text-sm">
          <p className="font-semibold">Có phải bạn muốn:</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <li key={s.kwId}>
                <button
                  type="button"
                  onClick={() => onAddSuggestion(s.kwId)}
                  className="min-h-10 rounded-full bg-hue-vang px-4 py-1 font-semibold text-hue-chu"
                >
                  {s.phrase}?
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-hue-chua-co">Bấm để thêm tiêu chí. Hệ thống không tự thêm khi bạn chưa chọn.</p>
        </div>
      )}

      {unknown.length > 0 && (
        <div className="mt-3 rounded-xl bg-hue-trang-nga p-3 text-sm ring-1 ring-hue-chua-co/30">
          <p className="font-semibold text-hue-chua-co">Chưa hiểu:</p>
          <p className="mt-1">{unknown.map((u) => `“${u}”`).join(", ")}</p>
          <p className="mt-1 text-xs text-hue-chua-co">Những phần này chưa có trong bộ tiêu chí nên không được dùng để chấm điểm.</p>
        </div>
      )}

      {removed.length > 0 && (
        <p className="mt-3 text-sm">
          Đã xóa:{" "}
          {removed.map((k) => (
            <button key={k.id} type="button" onClick={() => onRestore(k.id)} className="mr-2 min-h-8 rounded-full bg-hue-trang-nga px-2 text-hue-chua-co underline">
              {k.label_vi} (khôi phục)
            </button>
          ))}
        </p>
      )}
    </section>
  );
}
