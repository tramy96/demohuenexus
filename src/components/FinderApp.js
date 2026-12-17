"use client";
import { useMemo, useState, useRef } from "react";
import SearchBox from "./SearchBox";
import CriteriaPanel from "./CriteriaPanel";
import ResultsPanel from "./ResultsPanel";
import DetailSheet from "./DetailSheet";
import MapPanel from "./MapPanel";
import { scorePlaces } from "@/lib/scoring.mjs";
import { buildIndex } from "@/lib/keywords.mjs";
import { parseOffline } from "@/lib/parser.mjs";
import { MAX_QUERY_LENGTH } from "@/lib/config";

export default function FinderApp({ criteria, places, dataMode }) {
  const index = useMemo(() => buildIndex(criteria), [criteria]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState(null); // kết quả bóc tách
  const [removed, setRemoved] = useState([]); // mã tiêu chí người dùng đã xóa
  const [added, setAdded] = useState([]); //     mã tiêu chí người dùng chọn từ gợi ý
  const [detail, setDetail] = useState(null); // hồ sơ đang xem (Màn hình 5)
  const criteriaRef = useRef(null);

  async function onSearch(text) {
    const q = text.trim().slice(0, MAX_QUERY_LENGTH);
    if (!q) return;
    setLoading(true);
    setRemoved([]);
    setAdded([]);
    let result;
    try {
      // Hỏi máy chủ (máy chủ sẽ gọi Gemini, hoặc tự dùng từ điển nếu Gemini không dùng được)
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 14000);
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error("http " + res.status);
      const data = await res.json();
      // Bộ lọc lần cuối ở trình duyệt: chỉ giữ mã có trong bộ từ khóa chuẩn
      result = {
        source: data.source === "gemini" ? "gemini" : "offline",
        reason: data.reason || null,
        code: data.code || null,
        model: data.model || null,
        keywordIds: (data.keywordIds || []).filter((id) => index.keywordById[id]),
        unknown: data.unknown || [],
        suggestions: (data.suggestions || []).filter((s) => index.keywordById[s.kwId]),
      };
    } catch {
      // Mất mạng hoặc máy chủ không trả lời: tự dùng từ điển ngay trong trình duyệt
      result = { source: "offline", reason: "network", model: null, ...parseOffline(q, index) };
    }
    setParsed(result);
    setLoading(false);
    setTimeout(() => criteriaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const selectedIds = useMemo(() => {
    if (!parsed) return [];
    return [...new Set([...parsed.keywordIds.filter((id) => !removed.includes(id)), ...added])];
  }, [parsed, removed, added]);

  // Chấm điểm (JavaScript thuần, AI không tham gia). Tính lại mỗi khi tiêu chí thay đổi.
  const result = useMemo(() => scorePlaces(places, selectedIds, index), [places, selectedIds, index]);

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col gap-4 px-3 pb-10">
      <header className="-mx-3 rounded-b-3xl bg-hue-tim px-4 pb-6 pt-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-hue-vang">HUE NEXUS · FPT School Huế</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-tight">Huế Film Location Bank</h1>
        <p className="mt-1 text-sm text-white/90">Mô tả cảnh quay bằng một câu, nhận gợi ý bối cảnh tại di sản Huế.</p>
      </header>

      <SearchBox query={query} setQuery={setQuery} onSearch={onSearch} loading={loading} maxLength={MAX_QUERY_LENGTH} />

      {parsed && (
        <div ref={criteriaRef} className="scroll-mt-3">
          <CriteriaPanel
            source={parsed.source}
            reason={parsed.reason}
            code={parsed.code}
            model={parsed.model}
            index={index}
            selectedIds={selectedIds}
            removedIds={removed.filter((id) => parsed.keywordIds.includes(id))}
            unknown={parsed.unknown}
            suggestions={parsed.suggestions.filter((s) => !selectedIds.includes(s.kwId))}
            onRemove={(id) => (added.includes(id) ? setAdded(added.filter((x) => x !== id)) : setRemoved([...removed, id]))}
            onRestore={(id) => setRemoved(removed.filter((x) => x !== id))}
            onAddSuggestion={(id) => setAdded([...added, id])}
          />
        </div>
      )}

      {parsed && (
        <ResultsPanel result={result} placesCount={places.length} dataMode={dataMode} selectedCount={selectedIds.length} onDetail={setDetail} />
      )}

      {parsed && result.top.length > 0 && <MapPanel top={result.top} />}

      {detail && <DetailSheet place={detail} index={index} onClose={() => setDetail(null)} />}

      <footer className="px-1 text-center text-xs text-hue-chua-co">
        3 nguyên tắc: AI chỉ hiểu câu hỏi · Dữ liệu có nguồn, thiếu thì ghi “Chưa có dữ liệu” · Con người kiểm chứng và quyết định.
      </footer>
    </div>
  );
}
