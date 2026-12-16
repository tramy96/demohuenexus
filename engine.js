/* =========================================================
   ENGINE — hiểu câu hỏi (chế độ ngoại tuyến) + chấm điểm
   Dùng chung cho trình duyệt (window.HFLE) và máy chủ (require).
   ========================================================= */
(function (root) {
  const H = (typeof module !== "undefined" && module.exports) ? require("./data.js") : root.HFL;

  // Bỏ dấu tiếng Việt: "Cổ kính" -> "co kinh" (để hiểu cả khi người dùng gõ không dấu)
  const strip = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  const hasDiacritics = s => strip(s) !== s;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Chỉ mục từ đồng nghĩa: từ dài xét trước ("chiều tà" trước "chiều")
  const INDEX = (() => {
    const m = new Map();
    for (const [field, g] of Object.entries(H.TAXONOMY))
      for (const [tag, syns] of Object.entries(g.tags))
        for (const s of syns) {
          const k = s.toLowerCase();
          if (!m.has(k)) m.set(k, []);
          m.get(k).push([field, tag]);
        }
    return [...m.entries()].sort((a, b) => b[0].length - a[0].length);
  })();

  const NUM_WORDS = { mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10, vai: 3, dam: 5, "hang chuc": 20, "may chuc": 30, "hang tram": 100 };

  function emptyCrit() {
    const c = {};
    for (const f in H.TAXONOMY) c[f] = [];
    c.so_nguoi = null; c.ngoai_pham_vi = []; c.suy_luan = []; c.giai_thich = [];
    return c;
  }

  function sizeTag(n) {
    if (n == null) return null;
    return n <= 3 ? "nhỏ (1–3 người)" : n <= 15 ? "vừa (4–15 người)" : "lớn (trên 15 người)";
  }

  // Tìm một cụm từ như một "từ" trọn vẹn, rồi xóa nó khỏi câu để không bị đếm 2 lần
  function take(text, phrase) {
    const re = new RegExp("(^|[^\\p{L}\\p{N}])" + esc(phrase) + "(?=$|[^\\p{L}\\p{N}])", "gu");
    let found = false;
    const out = text.replace(re, (m, pre) => { found = true; return pre + " ".repeat(m.length - pre.length); });
    return [found, out];
  }

  /* Chế độ NGOẠI TUYẾN: hiểu câu bằng từ điển từ khóa (không cần Internet, không cần AI). */
  function localParse(q) {
    const crit = emptyCrit();
    const plain = !hasDiacritics(q);
    let text = " " + q.toLowerCase().normalize("NFC") + " ";
    if (plain) text = strip(text);

    // 1) Số người: "2 người", "hai nhân vật", "30 diễn viên"
    const t2 = strip(text);
    const numRe = /(\d+|hang chuc|may chuc|hang tram|mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi|vai|dam)\s+(nguoi|nhan vat|dien vien|vai|thanh vien)/;
    const nm = t2.match(numRe);
    if (nm) {
      crit.so_nguoi = /^\d+$/.test(nm[1]) ? parseInt(nm[1], 10) : NUM_WORDS[nm[1]];
      crit.giai_thich.push([text.substr(nm.index, nm[0].length).trim(), "số người = " + crit.so_nguoi]);
    }

    // 2) Ngoài phạm vi dữ liệu
    for (const w of [...H.OUT_OF_SCOPE].sort((a, b) => b.length - a.length)) {
      const [ok, rest] = take(text, plain ? strip(w) : w);
      if (ok) { crit.ngoai_pham_vi.push(w); text = rest; }
    }

    // 3) Từ đồng nghĩa -> tag chuẩn
    for (const [syn, targets] of INDEX) {
      const s = plain ? strip(syn) : syn;
      if (plain && !s.includes(" ") && s.length <= 3) continue; // gõ không dấu: bỏ từ quá ngắn dễ nhầm (vd "toi")
      const [ok, rest] = take(text, s);
      if (!ok) continue;
      text = rest;
      for (const [f, tag] of targets) {
        if (!crit[f].includes(tag)) crit[f].push(tag);
        crit.giai_thich.push([syn, tag]);
      }
    }
    return finish(crit);
  }

  // Suy luận đơn giản, luôn được ghi rõ là "suy luận"
  function finish(crit) {
    const st = sizeTag(crit.so_nguoi);
    if (st && !crit.quy_mo.includes(st)) crit.quy_mo.push(st);
    if (!crit.quy_mo.length && crit.loai_canh.includes("đám đông")) { crit.quy_mo.push("lớn (trên 15 người)"); crit.suy_luan.push("lớn (trên 15 người)"); }
    if (!crit.quy_mo.length && crit.loai_canh.includes("nhân vật đơn")) { crit.quy_mo.push("nhỏ (1–3 người)"); crit.suy_luan.push("nhỏ (1–3 người)"); }
    if (!crit.quy_mo.length && crit.loai_canh.includes("đối thoại") && crit.so_nguoi == null) { /* không đoán */ }
    return crit;
  }

  /* Kiểm tra kết quả AI trả về: chỉ giữ tag có trong bộ từ khóa, loại bỏ mọi thứ AI "tự nghĩ ra". */
  function sanitize(ai) {
    const crit = emptyCrit(); const rejected = [];
    for (const f in H.TAXONOMY) {
      const allowed = Object.keys(H.TAXONOMY[f].tags);
      for (const t of (Array.isArray(ai?.[f]) ? ai[f] : [])) {
        const tag = allowed.find(a => a.toLowerCase() === String(t).toLowerCase().trim());
        if (tag) { if (!crit[f].includes(tag)) crit[f].push(tag); }
        else rejected.push(String(t).slice(0, 40));
      }
    }
    const n = parseInt(ai?.so_nguoi, 10);
    crit.so_nguoi = Number.isFinite(n) && n > 0 && n < 10000 ? n : null;
    crit.ngoai_pham_vi = (Array.isArray(ai?.ngoai_pham_vi) ? ai.ngoai_pham_vi : []).map(x => String(x).slice(0, 40)).slice(0, 5);
    crit.bi_loai = rejected;
    return finish(crit);
  }

  function matchOne(p, field, tag) {
    if (field === "san_xuat") {
      if (tag === "dễ tiếp cận") return { "dễ": 1, "trung bình": 0.5, "khó": 0 }[p.tiep_can] ?? 0;
      if (tag === "ít khách") return { "thấp": 1, "trung bình": 0.5, "cao": 0 }[p.khach] ?? 0;
      return 0;
    }
    return (p[field] || []).includes(tag) ? 1 : 0;
  }

  /* Điểm phù hợp = Σ(mức khớp từng nhóm × trọng số) / Σ(trọng số các nhóm người dùng có yêu cầu) */
  function score(p, crit) {
    let tot = 0, got = 0; const parts = [], ok = [], half = [], miss = [];
    for (const g of H.GROUPS) {
      const reqs = [];
      for (const f of g.fields) for (const t of crit[f] || []) reqs.push([f, t]);
      if (!reqs.length) continue;
      let s = 0;
      for (const [f, t] of reqs) {
        const m = matchOne(p, f, t); s += m;
        (m >= 1 ? ok : m > 0 ? half : miss).push(t);
      }
      const m = s / reqs.length;
      tot += g.w; got += g.w * m;
      parts.push({ label: g.label, w: g.w, m });
    }
    return { id: p.id, p, score: tot ? Math.round(got / tot * 100) : 0, parts, ok, half, miss, used: tot };
  }

  // Khi bằng điểm: ưu tiên nơi thuận lợi sản xuất hơn (dễ tiếp cận, ít khách)
  const ease = p => ({ "dễ": 2, "trung bình": 1 }[p.tiep_can] || 0) + ({ "thấp": 2, "trung bình": 1 }[p.khach] || 0);
  function rank(crit) {
    return H.LOCATIONS.map(p => score(p, crit))
      .sort((a, b) => b.score - a.score || b.ok.length - a.ok.length || ease(b.p) - ease(a.p));
  }

  function hasCriteria(crit) {
    return H.GROUPS.some(g => g.fields.some(f => (crit[f] || []).length));
  }

  // Khoảng cách đường chim bay (km) — công thức Haversine
  function distKm(a, b) {
    const R = 6371, r = x => x * Math.PI / 180;
    const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  const API = { localParse, sanitize, score, rank, hasCriteria, distKm, emptyCrit, strip };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.HFLE = API;
})(typeof window !== "undefined" ? window : globalThis);
