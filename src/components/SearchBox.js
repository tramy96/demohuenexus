"use client";
// MÀN HÌNH 1: nhập yêu cầu bằng tiếng Việt + 5 câu gợi ý mẫu

export const SAMPLE_QUERIES = [
  "Cảnh hai nhân vật trò chuyện vào buổi chiều, không gian cổ kính, có cây xanh, mặt nước, yên tĩnh",
  "Quay MV lãng mạn ở nơi thơ mộng, có mặt hồ, ít khách",
  "Phim cổ trang cung đình hoành tráng, đoàn lớn, xe tải vào được",
  "tim chua co kinh yen tinh",
  "Tìm bãi biển có tuyết rơi",
];

export default function SearchBox({ query, setQuery, onSearch, loading, maxLength }) {
  return (
    <section aria-labelledby="mh1" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-hue-tim-nhat">
      <h2 id="mh1" className="text-lg font-bold text-hue-tim">
        <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-hue-vang text-sm text-hue-chu">1</span>
        Mô tả cảnh quay của bạn
      </h2>
      <form
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(query);
        }}
      >
        <label htmlFor="q" className="sr-only">Mô tả cảnh quay</label>
        <textarea
          id="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={maxLength}
          rows={3}
          placeholder="Ví dụ: Cảnh hai nhân vật trò chuyện vào buổi chiều, cổ kính, có cây xanh, yên tĩnh"
          className="w-full resize-y rounded-xl border border-hue-tim/30 bg-hue-trang-nga p-3 text-base"
        />
        <p className="mt-1 text-xs text-hue-chua-co">Gõ có dấu hoặc không dấu đều được. Gõ tối đa {maxLength} ký tự.</p>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="mt-3 min-h-12 w-full rounded-xl bg-hue-tim px-4 py-3 text-base font-bold text-white disabled:opacity-50"
        >
          {loading ? "Đang phân tích…" : "Tìm bối cảnh"}
        </button>
      </form>

      <p className="mt-4 text-sm font-semibold text-hue-tim">Hoặc bấm thử một câu mẫu:</p>
      <ul className="mt-2 flex flex-col gap-2">
        {SAMPLE_QUERIES.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => {
                setQuery(s);
                onSearch(s);
              }}
              className="min-h-11 w-full rounded-xl bg-hue-tim-nhat px-3 py-2 text-left text-sm text-hue-chu"
            >
              <span className="mr-2 font-bold text-hue-tim">{i + 1}.</span>
              {s}
              {i === SAMPLE_QUERIES.length - 1 && (
                <span className="ml-1 text-xs text-hue-chua-co">(ngoài phạm vi, thử khả năng từ chối an toàn)</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
