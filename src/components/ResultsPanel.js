"use client";
// MÀN HÌNH 3: Top 3 bối cảnh, % phù hợp, lý do, nguồn, nhãn Bản nháp
import ResultCard from "./ResultCard";

export default function ResultsPanel({ result, placesCount, dataMode, selectedCount, onDetail }) {
  const t = result.thresholds;
  const nothingSelected = selectedCount === 0;

  return (
    <section aria-labelledby="mh3" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-hue-tim-nhat">
      <h2 id="mh3" className="text-lg font-bold text-hue-tim">
        <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-hue-vang text-sm text-hue-chu">3</span>
        Top 3 bối cảnh gợi ý
      </h2>
      <p className="mt-1 text-xs text-hue-chua-co">
        Đã xét {placesCount} địa điểm.{" "}
        {dataMode === "include_drafts" ? "Chế độ demo: có cả hồ sơ nháp, mỗi hồ sơ nháp có nhãn “Bản nháp”." : "Chỉ hiện hồ sơ đã xuất bản."}
      </p>

      {nothingSelected ? (
        <div className="mt-3 rounded-xl bg-hue-tim-nhat p-3 text-sm">
          <b>Hệ thống không đưa ra gợi ý.</b> Câu mô tả chưa khớp tiêu chí nào trong dữ liệu di sản Huế, nên hệ thống từ chối thay vì đoán bừa.
          Bạn thử mô tả loại cảnh, phong cách, cảnh quan, không khí, thời gian hoặc số người.
        </div>
      ) : (
        <>
          {result.needMoreDescription && (
            <div className="mt-3 rounded-xl bg-hue-tim-nhat p-3 text-sm" role="note">
              <b>Hãy mô tả thêm.</b> Bạn mới nhắc tới {result.mentionedWeight}/100 điểm tiêu chí (cần từ {t.minMentionedWeight}) nên kết quả có thể chưa sát.
            </div>
          )}

          {result.top.length === 0 ? (
            <div className="mt-3 rounded-xl bg-hue-cam-nhat p-3 text-sm" role="note">
              <b className="text-hue-cam">Chưa có địa điểm nào được đề xuất.</b>{" "}
              {result.notScored.length > 0 && <>Có {result.notScored.length} địa điểm chưa đủ dữ liệu để chấm. </>}
              {result.belowThreshold.length > 0 && <>Có {result.belowThreshold.length} địa điểm điểm dưới {t.minScore}%. </>}
              Cần bổ sung dữ liệu cho hồ sơ hoặc thử mô tả khác.
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-4">
              {result.top.map((rec, i) => (
                <ResultCard key={rec.place.id} rec={rec} rank={i + 1} onDetail={onDetail} />
              ))}
            </div>
          )}

          {result.belowThreshold.length > 0 && result.top.length > 0 && (
            <p className="mt-3 text-xs text-hue-chua-co">
              {result.belowThreshold.length} địa điểm có điểm dưới {t.minScore}% nên không được đề xuất.
            </p>
          )}

          {result.notScored.length > 0 && (
            <details className="mt-3 rounded-xl bg-hue-trang-nga p-3 text-sm ring-1 ring-hue-chua-co/30">
              <summary className="min-h-10 cursor-pointer py-1 font-semibold text-hue-chua-co">
                {result.notScored.length} địa điểm chưa đủ dữ liệu để chấm
              </summary>
              <p className="mb-2 text-xs text-hue-chua-co">
                Hệ thống chỉ chấm khi hồ sơ có dữ liệu cho ít nhất {Math.round(t.minCompleteness * 100)}% các tiêu chí bạn nhắc. Hệ thống không đoán thay.
              </p>
              <ul className="flex flex-col gap-1">
                {result.notScored.map((r) => (
                  <li key={r.place.id}>
                    <b>{r.place.basic_info.name_vi.value}</b>
                    {r.place.isDraft && <span className="ml-1 rounded-full bg-hue-vang/25 px-2 py-0.5 text-xs font-bold ring-1 ring-hue-vang">Bản nháp</span>}
                    : mới có {r.completenessPct}% dữ liệu cho câu hỏi này
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}

      <p className="mt-4 rounded-xl border border-hue-vang p-3 text-xs">
        <b>Lưu ý:</b> Thông tin quay phim chỉ mang tính tham khảo. Hãy kiểm chứng và liên hệ đơn vị quản lý để xin phép trước khi quay.
        AI chỉ giúp hiểu câu hỏi; điểm số do thuật toán cố định tính.
      </p>
    </section>
  );
}
