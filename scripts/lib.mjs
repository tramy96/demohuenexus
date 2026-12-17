// Dùng chung cho sheet-to-json.mjs và check-data.mjs
import fs from "node:fs";
import Ajv from "ajv";
import addFormats from "ajv-formats";

export const GROUPS = ["basic_info", "heritage_value", "spatial_features", "cinematic_features", "production_conditions"];

export function loadSchema(path = "data/location.schema.json") {
  return JSON.parse(fs.readFileSync(path, "utf8"));
}

// Đọc kiểu của từng trường trực tiếp từ schema => không phải khai báo lại ở nơi thứ hai
export function fieldKinds(schema) {
  const kinds = {};
  for (const g of GROUPS) {
    kinds[g] = {};
    for (const [key, def] of Object.entries(schema.properties[g].properties)) {
      const vs = def.allOf[1].properties.value;
      const branch = vs.anyOf.find((b) => b.type !== "null");
      let kind;
      if (branch.enum) kind = "enum";
      else if (branch.type === "string") kind = "text";
      else if (branch.type === "number") kind = "number";
      else if (branch.type === "boolean") kind = "bool";
      else if (branch.type === "object") kind = "coords";
      else if (branch.type === "array") kind = branch.items.enum ? "enum_list" : "tags";
      kinds[g][key] = kind;
    }
  }
  return kinds;
}

const REQUIRED_FOR_PUBLISH = new Set([
  "basic_info.name_vi", "basic_info.category", "basic_info.address", "basic_info.coordinates",
  "heritage_value.heritage_rank", "spatial_features.setting", "spatial_features.landscape_tags",
  "cinematic_features.scene_types", "cinematic_features.style_tags", "cinematic_features.mood_tags",
  "cinematic_features.best_times", "cinematic_features.cast_scale",
  "production_conditions.access_level", "production_conditions.visitor_density",
  "production_conditions.noise_level", "production_conditions.managing_unit",
]);

export function publishBlockers(p) {
  const out = [];
  for (const k of REQUIRED_FOR_PUBLISH) {
    const [g, f] = k.split(".");
    if (p[g][f].status === "no_data") out.push(k);
  }
  if (!p.media_sources.photos.length) out.push("media_sources.photos");
  if (!p.media_sources.sources.length) out.push("media_sources.sources");
  return out;
}

// Độ đầy đủ hồ sơ (không phụ thuộc câu hỏi): xem mục 4 của file Thiết kế dữ liệu
export const WEIGHTS = { scene_types: 25, style_tags: 20, landscape_tags: 15, mood_tags: 10, best_times: 10, cast_scale: 10 };
export function completeness(p) {
  let sum = 0;
  const detail = {};
  const has = (g, f) => (p[g][f].status !== "no_data" ? 1 : 0);
  for (const [f, w] of Object.entries(WEIGHTS)) {
    const g = f === "landscape_tags" ? "spatial_features" : "cinematic_features";
    detail[f] = has(g, f) * w; sum += detail[f];
  }
  const core = ["access_level", "visitor_density", "noise_level"];
  detail.production = (core.reduce((a, f) => a + has("production_conditions", f), 0) / 3) * 10;
  sum += detail.production;
  return { pct: sum, detail };
}

export function validateAll(places, schema, extraWarnings = {}) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  const report = [];
  const seen = new Set();
  for (const p of places) {
    const errors = [];
    if (!validate(p)) {
      for (const e of validate.errors) {
        // bỏ lỗi "if" của ajv (chỉ là hệ quả), giữ lỗi gốc
        if (e.keyword === "if" || e.keyword === "anyOf") continue;
        // lỗi phụ do ajv thử nhánh "value = null"; lỗi chính nằm ở dòng khác
        if (e.message === "must be null") continue;
        if (e.keyword === "const" && e.instancePath.endsWith("/status")) { errors.push(`${e.instancePath} phải là "${e.params.allowedValue}" khi is_published = true (bản chính thức cần số đo thực địa)`); continue; }
        errors.push(`${e.instancePath || "/"} ${e.message}${e.params && e.params.allowedValues ? " (" + e.params.allowedValues.join(", ") + ")" : ""}`);
      }
    }
    if (seen.has(p.id)) errors.push(`id trùng: ${p.id}`);
    seen.add(p.id);
    // mã nguồn phải tồn tại; nguồn không dùng thì cảnh báo
    const ids = new Set(p.media_sources.sources.map((s) => s.id));
    const used = new Set();
    for (const g of GROUPS) for (const [k, f] of Object.entries(p[g])) {
      for (const s of [...f.source_ids, ...(f.conflict_source_ids || [])]) {
        used.add(s);
        if (!ids.has(s)) errors.push(`${g}.${k}: mã nguồn "${s}" không có trong tab nguon`);
      }
    }
    const warnings = [];
    // Cổng xuất bản (bản 2.2): bật is_published thì không còn mục thiếu và phải có người duyệt
    if (p.record.is_published) {
      for (const b of publishBlockers(p)) errors.push(`đã bật is_published nhưng còn thiếu: ${b}`);
      if (!p.record.reviewed_by || !p.record.reviewed_at) errors.push("đã bật is_published nhưng chưa có reviewed_by / reviewed_at");
    }
    // field_verified nên dựa trên phiếu khảo sát (field_survey) hoặc phỏng vấn
    const types = Object.fromEntries(p.media_sources.sources.map((s) => [s.id, s.type]));
    for (const g of GROUPS) for (const [k, f] of Object.entries(p[g])) {
      if (f.status === "field_verified" && !f.source_ids.some((s) => ["field_survey", "interview"].includes(types[s])))
        warnings.push(`${g}.${k}: field_verified nhưng chưa có nguồn loại field_survey/interview (phiếu khảo sát)`);
    }
    for (const s of ids) if (!used.has(s)) warnings.push(`nguồn ${s} chưa được ô nào dùng`);
    // data_origin illustrative không được lẫn vào dữ liệu thật
    warnings.push(...(extraWarnings[p.id] || []));
    report.push({ id: p.id, errors, warnings, blockers: publishBlockers(p), completeness: completeness(p) });
  }
  return report;
}

export function printReport(report) {
  let bad = 0;
  for (const r of report) {
    const c = r.completeness.pct;
    console.log(`\n== ${r.id}`);
    console.log(`   Lỗi schema/nguồn : ${r.errors.length}`);
    for (const e of r.errors) console.log(`     ✗ ${e}`);
    for (const w of r.warnings) console.log(`     ! ${w}`);
    console.log(`   Độ đầy đủ        : ${c.toFixed(0)}% ${c >= 30 ? "(đủ ngưỡng 30%, được chấm)" : "(DƯỚI 30%, chưa được chấm)"}`);
    console.log(`   Chưa đủ xuất bản : ${r.blockers.length ? r.blockers.join(", ") : "không còn mục nào"}`);
    bad += r.errors.length;
  }
  console.log(bad ? `\nCÓ ${bad} LỖI - sửa rồi chạy lại.` : "\nKhông có lỗi schema.");
  return bad;
}
