// Dùng: node scripts/sheet-to-json.mjs data/locations.xlsx data/locations.json
import fs from "node:fs";
import XLSX from "xlsx";
import { GROUPS, loadSchema, fieldKinds, validateAll, printReport } from "./lib.mjs";

const [inFile = "data/locations.xlsx", outFile = "data/locations.json"] = process.argv.slice(2);
const schema = loadSchema();
const kinds = fieldKinds(schema);
const TABS = { basic_info: "co_ban", heritage_value: "di_san", spatial_features: "khong_gian", cinematic_features: "dien_anh", production_conditions: "san_xuat" };
const problems = [];

const wb = XLSX.readFile(inFile, { cellDates: false });
// đọc 1 tab: dòng 1 = tên cột, dòng 2 = gợi ý (bỏ), dòng 3+ = dữ liệu
function rows(name) {
  const ws = wb.Sheets[name];
  if (!ws) throw new Error(`Thiếu tab "${name}" trong file Excel`);
  const grid = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });
  const head = grid[0];
  return grid.slice(2).filter((r) => r.some((c) => c !== null && String(c).trim() !== "")).map((r) => {
    const o = {};
    head.forEach((h, i) => {
      if (!h) return;
      let v = r[i] === null ? null : (typeof r[i] === "string" ? r[i].trim() : r[i]);
      // Google Sheets/Excel hay tự đổi "2026-12-17" thành ô ngày (số seri): đổi lại thành chữ yyyy-mm-dd
      if (typeof v === "number" && /(_at|^accessed_at|^taken_at)$/.test(h)) {
        const d = XLSX.SSF.parse_date_code(v);
        v = `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
      }
      o[h] = v === "" ? null : v;
    });
    return o;
  });
}
const text = (v) => (v === null || v === undefined ? null : String(v));
const list = (v) => (v === null ? [] : String(v).split(";").map((s) => s.trim()).filter(Boolean));
const bool = (v) => (v === true || String(v).toUpperCase() === "TRUE" ? true : v === false || String(v).toUpperCase() === "FALSE" ? false : null);
const num = (v) => (v === null ? null : Number(String(v).replace(",", ".")));

function parseValue(kind, key, row, where) {
  const v = row[`${key}.value`];
  switch (kind) {
    case "text": case "enum": return text(v);
    case "number": { const n = num(v); if (n !== null && Number.isNaN(n)) problems.push(`${where}: "${v}" không phải số`); return n; }
    case "bool": return bool(v);
    case "enum_list": return list(v).length ? list(v) : null;
    case "coords": {
      const lat = row[`${key}.lat`], lng = row[`${key}.lng`];
      if (lat === null && lng === null) return null;
      if (lat === null || lng === null) { problems.push(`${where}: tọa độ phải đủ cả lat và lng`); return null; }
      return { lat: num(lat), lng: num(lng) };
    }
    case "tags": {
      const items = list(v).map((s) => {
        const [tag, lv] = s.split(":").map((x) => x.trim());
        const level = lv === undefined ? 1 : Number(lv);
        if (![1, 2].includes(level)) problems.push(`${where}: mức "${lv}" phải là 1 hoặc 2 (trong "${s}")`);
        return { tag, level };
      });
      return items.length ? items : null;
    }
  }
}

const places = new Map();
const place = (id, where) => {
  const p = places.get(id);
  if (!p) problems.push(`${where}: place_id "${id}" chưa khai báo ở tab dia_diem`);
  return p;
};

for (const r of rows("dia_diem")) {
  if (!r.place_id) continue;
  places.set(r.place_id, {
    meta: r,
    p: {
      schema_version: schema.properties.schema_version.const,
      id: r.place_id,
      record: {
        data_origin: r.data_origin, is_published: bool(r.is_published),
        created_by: text(r.created_by), created_at: text(r.created_at),
        reviewed_by: text(r.reviewed_by), reviewed_at: text(r.reviewed_at),
      },
      media_sources: { photos: [], sources: [], updated_at: text(r.media_updated_at) },
    },
  });
}
// bỏ khóa undefined/null không bắt buộc
for (const { p } of places.values()) if (p.record.created_by === null) delete p.record.created_by;

for (const g of GROUPS) {
  for (const row of rows(TABS[g])) {
    const entry = places.get(row.place_id);
    if (!entry) { problems.push(`${TABS[g]}: place_id "${row.place_id}" chưa khai báo ở tab dia_diem`); continue; }
    entry.p[g] = {};
    for (const [key, kind] of Object.entries(kinds[g])) {
      const where = `${row.place_id} · ${TABS[g]} · ${key}`;
      const status = row[`${key}.status`] || "no_data";
      const srcRaw = list(row[`${key}.sources`]);
      const field = {
        value: parseValue(kind, key, row, where),
        source_ids: srcRaw.filter((s) => !s.startsWith("!")),
        status,
      };
      const conflict = srcRaw.filter((s) => s.startsWith("!")).map((s) => s.slice(1));
      if (conflict.length) field.conflict_source_ids = conflict;
      if (row[`${key}.note`]) field.note = String(row[`${key}.note`]);
      if (status === "team_assessed") { field.assessed_by = text(entry.meta.assessed_by); field.assessed_at = text(entry.meta.assessed_at); }
      if (status === "field_verified") { field.verified_by = text(entry.meta.verified_by); field.verified_at = text(entry.meta.verified_at); }
      if (field.assessed_by === null) delete field.assessed_by;
      if (field.assessed_at === null) delete field.assessed_at;
      if (field.verified_by === null) delete field.verified_by;
      if (field.verified_at === null) delete field.verified_at;
      entry.p[g][key] = field;
    }
  }
}
for (const r of rows("nguon")) {
  const e = place(r.place_id, "nguon"); if (!e) continue;
  const s = { id: text(r.id), title: text(r.title), publisher: text(r.publisher) };
  if (r.url) s.url = text(r.url);
  Object.assign(s, { type: text(r.type), reliability: text(r.reliability), accessed_at: text(r.accessed_at) });
  e.p.media_sources.sources.push(s);
}
for (const r of rows("anh")) {
  const e = place(r.place_id, "anh"); if (!e) continue;
  const ph = { id: text(r.id), file: text(r.file), credit: text(r.credit), taken_by_team: bool(r.taken_by_team) };
  if (r.taken_at) ph.taken_at = text(r.taken_at);
  ph.status = text(r.status);
  e.p.media_sources.photos.push(ph);
}

// ---- Đối chiếu với tab khao_sat (bản 2.2): phân loại theo ca tệ nhất ----
const extra = {};
if (wb.Sheets.khao_sat && wb.Sheets.tong_hop_ks) {
  const th = wb.Sheets.tong_hop_ks;
  const P = (cell, def) => (th[cell] && typeof th[cell].v === "number" ? th[cell].v : def);
  const [lowDb, highDb, lowK, highK, minCa] = [P("C4", 50), P("C5", 65), P("C6", 10), P("C7", 40), P("C8", 2)];
  const by = {};
  for (const r of rows("khao_sat")) {
    if (!r.place_id) continue;
    const avgs = [r.avg_1, r.avg_2, r.avg_3].filter((x) => typeof x === "number");
    (by[r.place_id] ||= []).push({ db: avgs.length ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null, k: typeof r.so_khach_15p === "number" ? r.so_khach_15p : null });
  }
  for (const [id, cas] of Object.entries(by)) {
    const w = (extra[id] ||= []);
    if (!places.has(id)) { problems.push(`khao_sat: place_id "${id}" chưa khai báo ở tab dia_diem`); continue; }
    if (cas.length < minCa) w.push(`khảo sát mới có ${cas.length} ca (cần ít nhất ${minCa})`);
    const dbs = cas.map((c) => c.db).filter((x) => x !== null), ks = cas.map((c) => c.k).filter((x) => x !== null);
    const sc = places.get(id).p.production_conditions || {};
    if (dbs.length) {
      const m = Math.max(...dbs), lv = m < lowDb ? "low" : m > highDb ? "high" : "medium";
      if (sc.noise_level && sc.noise_level.status === "field_verified" && sc.noise_level.value !== lv) w.push(`noise_level ghi "${sc.noise_level.value}" nhưng phiếu khảo sát (ca tệ nhất ${m.toFixed(1)} dB) ra "${lv}"`);
    }
    if (ks.length) {
      const m = Math.max(...ks), lv = m <= lowK ? "low" : m > highK ? "high" : "medium";
      if (sc.visitor_density && sc.visitor_density.status === "field_verified" && sc.visitor_density.value !== lv) w.push(`visitor_density ghi "${sc.visitor_density.value}" nhưng phiếu khảo sát (ca tệ nhất ${m} khách/15') ra "${lv}"`);
    }
  }
}

for (const [id, { p }] of places) for (const g of GROUPS) if (!p[g]) problems.push(`${id}: thiếu dòng ở tab ${TABS[g]}`);
if (problems.length) { console.log("LỖI ĐỌC FILE EXCEL:"); problems.forEach((x) => console.log("  ✗ " + x)); process.exit(1); }

const out = { schema_version: schema.properties.schema_version.const, generated_at: new Date().toISOString().slice(0, 10), places: [...places.values()].map((x) => x.p) };
fs.writeFileSync(outFile, JSON.stringify(out, null, 2) + "\n");
console.log(`Đã ghi ${outFile}: ${out.places.length} địa điểm`);
process.exit(printReport(validateAll(out.places, schema, extra)) ? 1 : 0);
