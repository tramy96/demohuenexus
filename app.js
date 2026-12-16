/* =========================================================
   APP — giao diện: tìm kiếm, kết quả, bản đồ, so sánh, phản hồi, kiểm thử
   ========================================================= */
{
const { TAXONOMY, GROUPS, LOCATIONS, TESTS } = window.HFL;
const E = window.HFLE;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NODATA = '<span class="nodata">Chưa có dữ liệu</span>';
const val = v => (v == null || v === "" || (Array.isArray(v) && !v.length)) ? NODATA : esc(Array.isArray(v) ? v.join(", ") : v);
const CENTER = LOCATIONS.find(p => p.id === "ngo-mon");
const MIN_SCORE = 40;

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

let S = { crit: null, q: "", engine: "", ms: 0, ranked: [], more: false, cmp: new Set(), fb: {} };

/* ---------- Hiểu câu hỏi: AI (qua máy chủ) hoặc ngoại tuyến ---------- */
async function understand(q) {
  if ($("#mode").value === "auto") {
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
      const r = await fetch("api/parse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q }), signal: ctl.signal });
      clearTimeout(t);
      if (r.ok) { const d = await r.json(); if (d.crit) return { crit: d.crit, engine: "AI · " + (d.model || "Gemini") }; }
    } catch {}
  }
  return { crit: E.localParse(q), engine: "Ngoại tuyến · từ điển từ khóa" };
}

async function search(q) {
  q = q.trim(); if (!q) return;
  $("#go").disabled = true; $("#status").textContent = "Đang phân tích yêu cầu…";
  const t0 = performance.now();
  const { crit, engine } = await understand(q);
  S = { ...S, crit, q, engine, ms: Math.round(performance.now() - t0), more: false, cmp: new Set(), fb: {} };
  $("#go").disabled = false;
  rerank();
}

function rerank() {
  S.ranked = E.rank(S.crit);
  renderStatus(); renderUnderstand(); renderResults(); renderCompare(); updateMap();
}

/* ---------- Màn 2: hệ thống hiểu yêu cầu là ---------- */
function renderStatus() {
  const ai = S.engine.startsWith("AI");
  $("#status").innerHTML = `<span class="badge ${ai ? "ai" : ""}">${esc(S.engine)}</span><span>Thời gian xử lý: ${S.ms} ms</span><span>Kho dữ liệu: ${LOCATIONS.length} địa điểm</span>`;
}

function renderUnderstand() {
  const c = S.crit, rows = [];
  for (const [f, g] of Object.entries(TAXONOMY)) {
    if (!c[f]?.length) continue;
    const chips = c[f].map(t => `<span class="chip ${c.suy_luan?.includes(t) ? "inf" : ""}">${esc(t)}${c.suy_luan?.includes(t) ? " (suy luận)" : ""}<button data-rm="${esc(f)}|${esc(t)}" aria-label="Bỏ tiêu chí ${esc(t)}">×</button></span>`).join("");
    rows.push(`<div class="urow"><span>${esc(g.label)}</span><div class="chips">${chips}</div></div>`);
  }
  if (c.so_nguoi != null) rows.push(`<div class="urow"><span>Số người</span><div class="chips"><span class="chip">${esc(c.so_nguoi)}&nbsp;&nbsp;</span></div></div>`);
  let notes = "";
  if (c.ngoai_pham_vi?.length) notes += `<div class="note warn"><b>Chưa có dữ liệu:</b> kho hiện chưa có bối cảnh "${esc(c.ngoai_pham_vi.join('", "'))}". Hệ thống không tự đề xuất ngoài dữ liệu đã có.</div>`;
  if (c.bi_loai?.length) notes += `<div class="note warn"><b>Đã loại:</b> AI đưa ra "${esc(c.bi_loai.join('", "'))}" không có trong bộ từ khóa nên hệ thống bỏ qua.</div>`;
  if (c.giai_thich?.length) notes += `<div class="note">Từ khóa nhận ra: ${c.giai_thich.map(([a, b]) => `"${esc(a)}" → ${esc(b)}`).join(" · ")}</div>`;
  $("#und").innerHTML = `<h2>Hệ thống hiểu yêu cầu của bạn là</h2>${rows.join("") || '<p class="mute">Chưa nhận ra tiêu chí nào.</p>'}${notes}<p class="mute" style="font-size:13px;margin:10px 0 0">Bấm × để bỏ một tiêu chí nếu hệ thống hiểu sai, kết quả sẽ được tính lại.</p>`;
  $("#und").classList.remove("hide");
}

/* ---------- Màn 3: kết quả ---------- */
function card(r, i) {
  const p = r.p, km = E.distKm(CENTER, p).toFixed(1), fb = S.fb[p.id];
  const parts = r.parts.map(x => `<div><span>${esc(x.label)} (${x.w}%)</span><span>${Math.round(x.m * 100)}%</span><span class="pb"><i style="width:${x.m * 100}%"></i></span></div>`).join("");
  return `<article class="card ${i === 0 ? "top" : ""}">
    <div class="chead"><div class="rk">${i + 1}</div><div><h3>${esc(p.ten)}</h3><div class="type">${esc(p.loai)} · cách Ngọ Môn ~${km} km</div></div>
    <div class="pct">${r.score}%<small>phù hợp</small></div></div>
    <div class="bar"><i style="width:${r.score}%"></i></div>
    ${r.ok.length ? `<div class="why"><span class="y">✓ Khớp:</span> ${esc(r.ok.join(", "))}</div>` : ""}
    ${r.half.length ? `<div class="why"><span class="h">~ Khớp một phần:</span> ${esc(r.half.join(", "))}</div>` : ""}
    ${r.miss.length ? `<div class="why"><span class="n">✗ Chưa khớp:</span> ${esc(r.miss.join(", "))}</div>` : ""}
    <div class="parts">${parts}</div>
    <div class="facts"><div><span>Tiếp cận:</span> ${val(p.tiep_can)}</div><div><span>Lượng khách:</span> ${val(p.khach)}</div><div><span>Đơn vị quản lý:</span> ${val(p.don_vi_quan_ly)}</div><div><span>Di sản:</span> ${val(p.di_san)}</div></div>
    <div class="src">Nguồn: ${p.nguon.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.ten)}</a>`).join(" · ")} · ${esc(p.xac_minh)} · cập nhật ${esc(p.cap_nhat)}</div>
    <div class="acts"><button data-detail="${esc(p.id)}">Chi tiết</button><button data-cmp="${esc(p.id)}" class="${S.cmp.has(p.id) ? "on" : ""}">${S.cmp.has(p.id) ? "Đã chọn so sánh" : "So sánh"}</button></div>
    <div class="fb">Đánh giá: ${["Phù hợp", "Khá phù hợp", "Chưa phù hợp"].map(v => `<button data-fb="${esc(p.id)}|${v}" class="${fb?.rating === v ? "sel" : ""}">${v}</button>`).join("")}
    ${fb ? `<input data-fbnote="${esc(p.id)}" placeholder="Lý do (không bắt buộc)" value="${esc(fb.note || "")}">` : ""}</div>
  </article>`;
}

function renderResults() {
  const el = $("#results");
  if (!E.hasCriteria(S.crit)) { el.innerHTML = `<div class="empty">Hệ thống chưa nhận ra tiêu chí nào trong kho từ khóa nên không đưa ra gợi ý. Hãy mô tả cụ thể hơn: phong cách, cảnh quan, loại cảnh, thời gian…</div>`; return; }
  const good = S.ranked.filter(r => r.score >= MIN_SCORE);
  if (!good.length) { el.innerHTML = `<div class="empty">Không có bối cảnh nào đạt từ ${MIN_SCORE}% trở lên. Kho dữ liệu chưa có nơi phù hợp, và hệ thống không tự đề xuất ngoài dữ liệu.</div>`; return; }
  const list = good.slice(0, S.more ? 6 : 3);
  el.innerHTML = `<p class="mute" style="margin:0 0 10px;font-size:14px">100% nghĩa là đáp ứng mọi tiêu chí bạn nêu. Khi bằng điểm, nơi dễ tiếp cận và ít khách hơn được xếp trước.</p>`
    + list.map(card).join("")
    + (good.length > 3 ? `<button class="more" id="more">${S.more ? "Thu gọn về Top 3" : "Xem thêm kết quả"}</button>` : "");
}

/* ---------- Màn 6: so sánh ---------- */
function renderCompare() {
  const el = $("#compare"), ids = [...S.cmp];
  if (ids.length < 2) { el.classList.add("hide"); el.innerHTML = ""; return; }
  const rs = ids.map(id => S.ranked.find(r => r.id === id)).filter(Boolean);
  const rows = [["Điểm phù hợp", r => r.score + "%"], ["Phong cách", r => val(r.p.phong_cach)], ["Cảnh quan", r => val(r.p.canh_quan)], ["Không khí", r => val(r.p.khong_khi)],
    ["Loại cảnh", r => val(r.p.loai_canh)], ["Thời gian đẹp", r => val(r.p.thoi_gian)], ["Tiếp cận", r => val(r.p.tiep_can)], ["Lượng khách", r => val(r.p.khach)],
    ["Tiếng ồn", r => val(r.p.tieng_on)], ["Đơn vị quản lý", r => val(r.p.don_vi_quan_ly)], ["Lưu ý", r => val(r.p.luu_y)]];
  el.innerHTML = `<h2>So sánh ${rs.length} địa điểm</h2><div class="scroll"><table><thead><tr><th>Tiêu chí</th>${rs.map(r => `<th>${esc(r.p.ten)}</th>`).join("")}</tr></thead><tbody>${rows.map(([l, f]) => `<tr><td><b>${l}</b></td>${rs.map(r => `<td>${f(r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  el.classList.remove("hide");
}

/* ---------- Màn 5: chi tiết ---------- */
function openDetail(id) {
  const p = LOCATIONS.find(x => x.id === id); if (!p) return;
  const rows = [["Loại địa điểm", p.loai], ["Địa chỉ", p.dia_chi], ["Tọa độ", `${p.lat}, ${p.lng} (gần đúng)`], ["Mô tả", p.mo_ta], ["Tình trạng di sản", p.di_san],
    ["Phong cách", p.phong_cach], ["Cảnh quan", p.canh_quan], ["Không khí", p.khong_khi], ["Loại cảnh phù hợp", p.loai_canh], ["Thời gian đẹp", p.thoi_gian],
    ["Quy mô đoàn", p.quy_mo], ["Trong/ngoài", p.trong_ngoai], ["Tiếp cận", p.tiep_can], ["Lượng khách", p.khach], ["Tiếng ồn", p.tieng_on],
    ["Đơn vị quản lý", p.don_vi_quan_ly], ["Lưu ý khi quay", p.luu_y], ["Ảnh / video", null], ["Trạng thái", p.xac_minh], ["Cập nhật", p.cap_nhat]];
  $("#dlg").innerHTML = `<h2 id="dlgt">${esc(p.ten)}</h2><p class="mute" style="margin:0 0 14px">Thông tin về khả năng quay chỉ để tham khảo, cần liên hệ đơn vị quản lý để xin phép.</p>
    <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${val(v)}</dd>`).join("")}<dt>Nguồn</dt><dd>${p.nguon.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.ten)}</a>`).join("<br>")}</dd>
    <dt>Bản đồ</dt><dd><a href="https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=17/${p.lat}/${p.lng}" target="_blank" rel="noopener">Mở trên OpenStreetMap</a></dd></dl>
    <div class="acts"><button id="closedlg">Đóng</button></div>`;
  $("#overlay").classList.remove("hide"); $("#closedlg").focus();
}
const closeDetail = () => $("#overlay").classList.add("hide");

/* ---------- Màn 4: bản đồ (Leaflet; nếu không tải được nền thì vẽ sơ đồ SVG) ---------- */
let map = null, layer = null, useSvg = !window.L;
function initMap() {
  if (useSvg) return toSvg();
  map = L.map("map", { scrollWheelZoom: false }).setView([16.45, 107.58], 11);
  const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }).addTo(map);
  let loaded = false;
  tiles.on("tileload", () => { loaded = true; });
  tiles.on("tileerror", () => { if (!loaded) toSvg(); });
  setTimeout(() => { if (!loaded) toSvg(); }, 5000);
  layer = L.layerGroup().addTo(map);
}
function toSvg() {
  if (useSvg && !$("#mapsvg").classList.contains("hide")) return;
  useSvg = true; $("#map").classList.add("hide"); $("#mapsvg").classList.remove("hide");
  $("#mapcap").textContent = "Sơ đồ vị trí (bản đồ nền không tải được ở chế độ xem này). Số là thứ hạng kết quả; khoảng cách tính đường chim bay.";
  drawSvg();
}
function topList() { return S.ranked.filter(r => r.score >= MIN_SCORE).slice(0, S.more ? 6 : 3); }
function updateMap() {
  if (useSvg) return drawSvg();
  if (!map) return;
  layer.clearLayers();
  const top = topList(), ids = top.map(r => r.id);
  LOCATIONS.filter(p => !ids.includes(p.id)).forEach(p => L.circleMarker([p.lat, p.lng], { radius: 5, color: "#8a7a90", weight: 1, fillOpacity: .6 }).bindTooltip(p.ten).addTo(layer));
  top.forEach((r, i) => L.marker([r.p.lat, r.p.lng], { icon: L.divIcon({ className: "", html: `<div style="background:#4a2156;color:#fff;border:2px solid #f2b51d;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;font-weight:700">${i + 1}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) })
    .bindPopup(`<b>${esc(r.p.ten)}</b><br>${r.score}% phù hợp`).addTo(layer));
  if (top.length) map.fitBounds(L.latLngBounds(top.map(r => [r.p.lat, r.p.lng]).concat([[CENTER.lat, CENTER.lng]])).pad(0.3));
}
function drawSvg() {
  const svg = $("#mapsvg"), W = svg.clientWidth || 500, Hh = svg.clientHeight || 460, pad = 40;
  const top = S.ranked.length ? topList() : [], ids = top.map(r => r.id);
  // Khung nhìn: bao quanh các kết quả + Ngọ Môn (giống "zoom" vào vùng cần xem)
  const focus = (top.length ? top.map(r => r.p) : LOCATIONS).concat([CENTER]);
  const lats = focus.map(p => p.lat), lngs = focus.map(p => p.lng), k = Math.cos(16.45 * Math.PI / 180);
  let [a, b, c, d] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const span = Math.max(b - a, (d - c) * k, 0.03), my = (a + b) / 2, mx = (c + d) / 2;
  const s = Math.min((W - 2 * pad), (Hh - 2 * pad)) / span;
  const X = p => W / 2 + (p.lng - mx) * k * s, Y = p => Hh / 2 - (p.lat - my) * s;
  const inside = p => X(p) > 4 && X(p) < W - 4 && Y(p) > 4 && Y(p) < Hh - 4;
  let h = `<rect width="${W}" height="${Hh}" fill="var(--surf)"/>`;
  LOCATIONS.filter(p => !ids.includes(p.id) && inside(p)).forEach(p => { h += `<circle cx="${X(p)}" cy="${Y(p)}" r="4" fill="var(--mute)" opacity=".55"><title>${esc(p.ten)}</title></circle>`; });
  if (!ids.includes(CENTER.id)) h += `<rect x="${X(CENTER) - 5}" y="${Y(CENTER) - 5}" width="10" height="10" fill="none" stroke="var(--ink)" stroke-width="1.5"/><text x="${X(CENTER) + 9}" y="${Y(CENTER) + 4}" font-size="12" fill="var(--mute)">Ngọ Môn</text>`;
  const used = [];
  top.forEach((r, i) => {
    const x = X(r.p), y = Y(r.p), right = x < W * 0.62;
    let ly = y + 4; while (used.some(u => Math.abs(u - ly) < 16)) ly += 16; used.push(ly);
    h += `<circle cx="${x}" cy="${y}" r="13" fill="#4a2156" stroke="#f2b51d" stroke-width="2"/><text x="${x}" y="${y + 4}" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text>`;
    h += `<text x="${right ? x + 18 : x - 18}" y="${ly}" font-size="13" font-weight="600" fill="var(--ink)" text-anchor="${right ? "start" : "end"}">${esc(r.p.ten.split(" (")[0].split(" – ")[0])}</text>`;
  });
  const barPx = s * (1 / 111); // 1 km ≈ 1/111 độ vĩ
  h += `<line x1="12" y1="${Hh - 16}" x2="${12 + barPx}" y2="${Hh - 16}" stroke="var(--ink)" stroke-width="2"/><text x="${16 + barPx}" y="${Hh - 12}" font-size="11" fill="var(--mute)">1 km · Bắc ↑</text>`;
  svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`); svg.innerHTML = h;
}
const mapRO = new ResizeObserver(() => { if (useSvg) drawSvg(); else map?.invalidateSize(); });
mapRO.observe($(".mapbox"));

/* ---------- Màn 7: phản hồi ---------- */
function saveFb(id, rating) {
  const r = S.ranked.find(x => x.id === id); if (!r) return;
  const all = store.get("hfl_feedback", []);
  const rec = { t: new Date().toLocaleString("vi-VN"), q: S.q, id, ten: r.p.ten, score: r.score, rating, note: S.fb[id]?.note || "", engine: S.engine };
  const prev = S.fb[id]; if (prev?.idx != null && all[prev.idx]) all[prev.idx] = rec; else { rec.idx = all.length; all.push(rec); }
  S.fb[id] = { rating, note: rec.note, idx: prev?.idx ?? all.length - 1 };
  store.set("hfl_feedback", all); renderResults(); renderFb();
}
function renderFb() {
  const all = store.get("hfl_feedback", []);
  const n = all.length, c = v => all.filter(x => x.rating === v).length;
  $("#fbkpis").innerHTML = [["Lượt đánh giá", n], ["Phù hợp", c("Phù hợp")], ["Khá phù hợp", c("Khá phù hợp")], ["Chưa phù hợp", c("Chưa phù hợp")]].map(([l, v]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join("");
  $("#fbtable").innerHTML = n ? `<thead><tr><th>Thời gian</th><th>Câu hỏi</th><th>Địa điểm</th><th>Điểm</th><th>Đánh giá</th><th>Lý do</th></tr></thead><tbody>${all.map(x => `<tr><td>${esc(x.t)}</td><td>${esc(x.q)}</td><td>${esc(x.ten)}</td><td>${esc(x.score)}%</td><td>${esc(x.rating)}</td><td>${esc(x.note)}</td></tr>`).join("")}</tbody>` : `<tbody><tr><td class="mute">Chưa có phản hồi nào.</td></tr></tbody>`;
}

/* ---------- Kho dữ liệu ---------- */
function renderKho() {
  $("#wts").innerHTML = GROUPS.map(g => `<div><span>${esc(g.label)}</span><span class="b"><i style="width:${g.w * 4}%"></i></span><b>${g.w}%</b></div>`).join("");
  $("#kho").innerHTML = `<thead><tr><th>Địa điểm</th><th>Phong cách</th><th>Cảnh quan</th><th>Loại cảnh</th><th>Tiếp cận</th><th>Di sản</th><th>Trạng thái</th></tr></thead><tbody>${LOCATIONS.map(p => `<tr><td><a href="#kho" data-detail="${esc(p.id)}">${esc(p.ten)}</a></td><td>${val(p.phong_cach)}</td><td>${val(p.canh_quan)}</td><td>${val(p.loai_canh)}</td><td>${val(p.tiep_can)}</td><td>${val(p.di_san)}</td><td>${esc(p.xac_minh)}</td></tr>`).join("")}</tbody>`;
}

/* ---------- Bộ kiểm thử ---------- */
let testRuns = [];
const critText = c => Object.entries(TAXONOMY).filter(([f]) => c[f]?.length).map(([f, g]) => `${g.label}: ${c[f].join(", ")}`).join(" · ") + (c.ngoai_pham_vi?.length ? ` · Chưa có dữ liệu: ${c.ngoai_pham_vi.join(", ")}` : "");
async function runTests() {
  $("#runtests").disabled = true; testRuns = [];
  for (let i = 0; i < TESTS.length; i++) {
    $("#testinfo").textContent = `Đang chạy ${i + 1}/${TESTS.length}…`;
    const t0 = performance.now(); const { crit, engine } = await understand(TESTS[i][1]); const ms = Math.round(performance.now() - t0);
    const top = E.hasCriteria(crit) ? E.rank(crit).filter(r => r.score >= MIN_SCORE).slice(0, 3) : [];
    testRuns.push({ crit, engine, ms, top });
  }
  $("#runtests").disabled = false; $("#testinfo").textContent = `Xong: ${testRuns[0]?.engine || ""}`; renderTests();
}
function renderTests() {
  const marks = store.get("hfl_tests", {});
  $("#tests").innerHTML = `<thead><tr><th>#</th><th>Nhóm</th><th>Câu kiểm thử</th><th>Hệ thống hiểu</th><th>Top 3</th><th>Hiểu đúng?</th><th>Top 3 có nơi phù hợp?</th></tr></thead><tbody>${TESTS.map(([g, q], i) => {
    const r = testRuns[i], m = marks[i] || {};
    const top = r ? (r.top.length ? r.top.map(x => `${esc(x.p.ten)} (${x.score}%)`).join("<br>") : '<span class="nodata">Không đề xuất (chưa có dữ liệu)</span>') : '<span class="mute">Chưa chạy</span>';
    return `<tr><td>${i + 1}</td><td>${esc(g)}</td><td>${esc(q)}</td><td>${r ? esc(critText(r.crit)) || '<span class="nodata">Không nhận ra</span>' : ""}</td><td>${top}</td>
      <td><input type="checkbox" data-mark="${i}|u" ${m.u ? "checked" : ""} aria-label="Câu ${i + 1} hiểu đúng"></td><td><input type="checkbox" data-mark="${i}|h" ${m.h ? "checked" : ""} aria-label="Câu ${i + 1} Top 3 phù hợp"></td></tr>`;
  }).join("")}</tbody>`;
  const ran = testRuns.length, u = Object.values(marks).filter(x => x.u).length, hh = Object.values(marks).filter(x => x.h).length, any = Object.keys(marks).length;
  const avg = ran ? Math.round(testRuns.reduce((s, r) => s + r.ms, 0) / ran) : 0;
  $("#kpis").innerHTML = [["Câu đã chạy", `${ran}/${TESTS.length}`], ["Thời gian xử lý TB", ran ? avg + " ms" : "–"], ["Hiểu đúng yêu cầu", any ? `${Math.round(u / TESTS.length * 100)}%` : "–"], ["Top 3 có nơi phù hợp", any ? `${Math.round(hh / TESTS.length * 100)}%` : "–"]]
    .map(([l, v]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join("");
}
function testsCsv() {
  const marks = store.get("hfl_tests", {}), q = s => `"${String(s).replace(/"/g, '""')}"`;
  return ["stt,nhom,cau,he_thong_hieu,top3,hieu_dung,top3_phu_hop,ms,che_do"].concat(TESTS.map(([g, c], i) => {
    const r = testRuns[i] || {}; const m = marks[i] || {};
    return [i + 1, q(g), q(c), q(r.crit ? critText(r.crit) : ""), q((r.top || []).map(x => `${x.p.ten} (${x.score}%)`).join("; ")), m.u ? 1 : 0, m.h ? 1 : 0, r.ms ?? "", q(r.engine || "")].join(",");
  })).join("\n");
}

/* ---------- Chép ra clipboard (không tải file được ở mọi nơi) ---------- */
async function copyText(t, btn) {
  const out = $("#copyout");
  try { await navigator.clipboard.writeText(t); const o = btn.textContent; btn.textContent = "Đã chép"; setTimeout(() => btn.textContent = o, 1500); out.classList.add("hide"); }
  catch { out.value = t; out.classList.remove("hide"); out.focus(); out.select(); }
}

/* ---------- Điều hướng ---------- */
const VIEWS = ["tim", "kho", "kiem-thu", "phan-hoi"];
function show() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "tim";
  VIEWS.forEach(x => $("#v-" + x).classList.toggle("hide", x !== v));
  document.querySelectorAll("nav.tabs a").forEach(a => a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (v === "tim") setTimeout(() => { map?.invalidateSize(); if (useSvg) drawSvg(); }, 50);
}

/* ---------- Sự kiện ---------- */
const EXAMPLES = ["Bình minh yên bình bên hồ sen", "Cảnh hẹn hò lãng mạn bên sông về đêm", "Rừng thông trang nghiêm cho cảnh tế lễ", "Cảnh cổ trang hùng vĩ có 30 diễn viên", "Tìm bãi biển có tuyết rơi"];
$("#ex").innerHTML = EXAMPLES.map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join("");
$("#ask").addEventListener("submit", e => { e.preventDefault(); location.hash = "tim"; search($("#q").value); });
$("#q").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#ask").requestSubmit(); } });
document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) { if (e.target.id === "overlay") closeDetail(); return; }
  const d = t.dataset;
  if (d.ex) { $("#q").value = d.ex; location.hash = "tim"; search(d.ex); }
  else if (d.rm) { const [f, tag] = d.rm.split("|"); S.crit[f] = S.crit[f].filter(x => x !== tag); S.crit.suy_luan = (S.crit.suy_luan || []).filter(x => x !== tag); rerank(); }
  else if (d.detail) { e.preventDefault(); openDetail(d.detail); }
  else if (d.cmp) { S.cmp.has(d.cmp) ? S.cmp.delete(d.cmp) : (S.cmp.size < 3 && S.cmp.add(d.cmp)); renderResults(); renderCompare(); }
  else if (d.fb) { const [id, r] = d.fb.split("|"); saveFb(id, r); }
  else if (t.id === "more") { S.more = !S.more; renderResults(); updateMap(); }
  else if (t.id === "closedlg") closeDetail();
  else if (t.id === "runtests") runTests();
  else if (t.id === "copytests") copyText(testsCsv(), t);
  else if (t.id === "copyfb") copyText(["thoi_gian,cau_hoi,dia_diem,diem,danh_gia,ly_do,che_do"].concat(store.get("hfl_feedback", []).map(x => [x.t, x.q, x.ten, x.score, x.rating, x.note, x.engine].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))).join("\n"), t);
  else if (t.id === "clearfb") { store.set("hfl_feedback", []); S.fb = {}; renderFb(); if (S.crit) renderResults(); }
});
document.addEventListener("change", e => {
  const m = e.target.dataset.mark, n = e.target.dataset.fbnote;
  if (m) { const [i, k] = m.split("|"); const all = store.get("hfl_tests", {}); all[i] = { ...(all[i] || {}), [k]: e.target.checked }; store.set("hfl_tests", all); renderTests(); }
  if (n && S.fb[n]) { S.fb[n].note = e.target.value; const all = store.get("hfl_feedback", []); if (all[S.fb[n].idx]) { all[S.fb[n].idx].note = e.target.value; store.set("hfl_feedback", all); renderFb(); } }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDetail(); });
window.addEventListener("hashchange", show);

initMap(); renderKho(); renderTests(); renderFb(); show();
search($("#q").value);
}
