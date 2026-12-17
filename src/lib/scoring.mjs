// THUẬT TOÁN CHẤM ĐIỂM – PHƯƠNG ÁN A (Thiet_ke.md mục 6)
// Toàn bộ là JavaScript thuần: AI KHÔNG được tham gia vào việc tính điểm.
//
//  1. Chỉ tính các nhóm tiêu chí người dùng có nhắc tới; chia lại trọng số theo các nhóm đó.
//  2. Điểm một nhóm = tỉ lệ từ khóa khớp trong nhóm.
//     Từ khóa mà hồ sơ "Chưa có dữ liệu" được 0,5 điểm (không cộng, không trừ).
//  3. Độ đầy đủ = trọng số các nhóm đã có dữ liệu / trọng số các nhóm được nhắc.
//  4. Các ngưỡng đọc từ data/criteria-keywords.json -> "scoring".

const EPS = 1e-9;
const roundHalfUp = (x) => Math.floor(x + 0.5 + EPS);

function fieldOf(place, path) {
  return path.split(".").reduce((o, k) => (o ? o[k] : undefined), place);
}
const hasValue = (f) =>
  !!f && f.status !== "no_data" && f.value !== null && f.value !== undefined && !(Array.isArray(f.value) && f.value.length === 0);

const ACCESS_RANK = { easy: 0, medium: 1, hard: 2 };
const VISITOR_RANK = { low: 0, medium: 1, high: 2 };

// Đánh giá MỘT từ khóa với MỘT hồ sơ -> { state, points, ... }
function evalKeyword(place, group, kw, unknownScore) {
  if (kw.rule) {
    // nhóm Điều kiện sản xuất: mỗi từ khóa gắn với một ô dữ liệu cụ thể
    const f = place.production_conditions?.[kw.rule.field];
    if (!hasValue(f)) return { state: "no_data", points: unknownScore, field: f };
    if (kw.rule.full.includes(f.value)) return { state: "match", points: 1, field: f, value: f.value };
    const part = kw.rule.partial?.[String(f.value)];
    if (part) return { state: "no_match", points: part, partial: true, field: f, value: f.value };
    return { state: "no_match", points: 0, field: f, value: f.value };
  }
  // các nhóm còn lại: hồ sơ có một danh sách tag
  const f = fieldOf(place, group.profile_path);
  if (!hasValue(f)) return { state: "no_data", points: unknownScore, field: f };
  const tags = (f.value || []).map((t) => t.tag);
  return tags.includes(kw.id)
    ? { state: "match", points: 1, field: f }
    : { state: "no_match", points: 0, field: f };
}

export function scorePlaces(places, selectedIds, index) {
  const cfg = index.criteria.scoring;
  const unknownScore = cfg.unknown_keyword_score; // 0,5

  const mentioned = index.groups
    .map((g) => ({ g, kws: g.keywords.filter((k) => selectedIds.includes(k.id)) }))
    .filter((x) => x.kws.length > 0);
  const mentionedWeight = mentioned.reduce((s, x) => s + x.g.weight, 0);

  const out = {
    mentionedGroups: mentioned.map((x) => ({ id: x.g.id, label: x.g.label_vi, weight: x.g.weight, count: x.kws.length })),
    mentionedWeight,
    needMoreDescription: mentioned.length > 0 && mentionedWeight < cfg.min_mentioned_weight,
    top: [], //            tối đa 3 địa điểm được đề xuất
    notScored: [], //      độ đầy đủ dưới ngưỡng -> không chấm
    belowThreshold: [], // điểm dưới ngưỡng -> không đề xuất
    thresholds: {
      minCompleteness: cfg.min_completeness_to_score,
      warnBelow: cfg.completeness_warn_below,
      minScore: cfg.min_score_to_recommend,
      minMentionedWeight: cfg.min_mentioned_weight,
    },
  };
  if (mentioned.length === 0) return out;

  const scored = [];
  for (const place of places) {
    const groups = mentioned.map(({ g, kws }) => {
      const items = kws.map((kw) => {
        const r = evalKeyword(place, g, kw, unknownScore);
        return {
          kwId: kw.id,
          label: kw.label_vi,
          state: r.state,
          points: r.points,
          partial: !!r.partial,
          status: r.field?.status ?? "no_data",
          sourceIds: r.field?.source_ids ?? [],
          note: r.field?.note ?? null,
          value: r.value,
        };
      });
      const sum = items.reduce((s, i) => s + i.points, 0);
      const known = items.filter((i) => i.state !== "no_data").length;
      return {
        id: g.id,
        label: g.label_vi,
        weight: g.weight,
        score: sum / items.length, // 0..1
        knownFrac: known / items.length, // 0..1
        items,
      };
    });

    const completeness = groups.reduce((s, x) => s + x.weight * x.knownFrac, 0) / mentionedWeight;
    const groupsWithData = groups.filter((x) => x.knownFrac >= 1 - EPS).length;
    const missingGroups = groups.filter((x) => x.knownFrac < 1 - EPS).map((x) => x.label);
    const rawScore = (groups.reduce((s, x) => s + x.weight * x.score, 0) / mentionedWeight) * 100;
    const score = roundHalfUp(rawScore);

    const rec = {
      place,
      score,
      completeness, // 0..1
      completenessPct: roundHalfUp(completeness * 100),
      level: completeness >= 1 - EPS ? "full" : completeness >= cfg.completeness_warn_below - EPS ? "partial" : "low",
      groupsWithData,
      groupsTotal: groups.length,
      missingGroups,
      groups,
      accessRank: ACCESS_RANK[place.production_conditions?.access_level?.value] ?? 3,
      visitorRank: VISITOR_RANK[place.production_conditions?.visitor_density?.value] ?? 3,
    };
    scored.push(rec);
  }

  for (const r of scored) {
    if (r.completeness < cfg.min_completeness_to_score - EPS) out.notScored.push(r);
    else if (r.score < cfg.min_score_to_recommend) out.belowThreshold.push(r);
    else out.top.push(r);
  }
  // xếp hạng: điểm cao trước; bằng điểm -> dễ tiếp cận hơn; rồi ít khách hơn; cuối cùng theo tên cho ổn định
  out.top.sort(
    (a, b) =>
      b.score - a.score ||
      a.accessRank - b.accessRank ||
      a.visitorRank - b.visitorRank ||
      a.place.id.localeCompare(b.place.id)
  );
  out.allRecommended = out.top.length;
  out.top = out.top.slice(0, 3);
  return out;
}
