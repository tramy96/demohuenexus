// Dựng "chỉ mục" từ file data/criteria-keywords.json để tra cứu nhanh.
import { normalize, stripDiacritics } from "./text.mjs";

export function buildIndex(criteria) {
  const groups = criteria.groups;
  const groupById = {};
  const keywordById = {};
  const withDiacritics = []; // [{phrase, kwId}] - cụm có dấu (synonyms + chỉ-nhận-khi-có-dấu)
  const noDiacritics = []; //   [{phrase, kwId}] - cụm không dấu (synonyms_khong_dau)
  const ambiguousForms = {}; //  dạng không dấu bị trùng nghĩa -> [{phrase, kwId}] (để gợi ý)

  for (const g of groups) {
    groupById[g.id] = g;
    for (const kw of g.keywords) {
      keywordById[kw.id] = { ...kw, groupId: g.id };
    }
  }

  // 1) cụm có dấu
  const formsByStripped = {}; // dạng không dấu -> các cụm có dấu khác nhau tạo ra nó
  for (const g of groups) {
    for (const kw of g.keywords) {
      const dauOnly = kw.synonyms_chi_nhan_khi_co_dau || [];
      for (const s of [...kw.synonyms, ...dauOnly]) {
        const p = normalize(s);
        withDiacritics.push({ phrase: p, kwId: kw.id });
        const st = stripDiacritics(p);
        (formsByStripped[st] ||= []).push({ phrase: p, kwId: kw.id });
      }
    }
  }

  // 2) dạng không dấu bị trùng nghĩa: cùng một chuỗi không dấu nhưng thuộc >= 2 từ khóa khác nhau
  const ambiguousSet = new Set();
  for (const [st, arr] of Object.entries(formsByStripped)) {
    const kwIds = new Set(arr.map((x) => x.kwId));
    if (kwIds.size > 1) {
      ambiguousSet.add(st);
      ambiguousForms[st] = dedupe(arr);
    }
  }
  // cụm "chỉ nhận khi có dấu" (chùa, hồ, tối...): dạng không dấu của nó cũng KHÔNG được nhận trực tiếp
  for (const g of groups) {
    for (const kw of g.keywords) {
      for (const s of kw.synonyms_chi_nhan_khi_co_dau || []) {
        const p = normalize(s);
        const st = stripDiacritics(p);
        ambiguousSet.add(st);
        (ambiguousForms[st] ||= []);
        if (!ambiguousForms[st].some((x) => x.phrase === p && x.kwId === kw.id)) {
          ambiguousForms[st].push({ phrase: p, kwId: kw.id });
        }
      }
    }
  }

  // 3) cụm không dấu nhận trực tiếp = synonyms_khong_dau, trừ các dạng bị trùng nghĩa
  for (const g of groups) {
    for (const kw of g.keywords) {
      for (const s of kw.synonyms_khong_dau || []) {
        const p = normalize(s);
        if (ambiguousSet.has(p)) continue;
        noDiacritics.push({ phrase: p, kwId: kw.id });
      }
    }
  }

  return { criteria, groups, groupById, keywordById, withDiacritics, noDiacritics, ambiguousForms };
}

function dedupe(arr) {
  const seen = new Set();
  return arr.filter((x) => {
    const k = x.phrase + "|" + x.kwId;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// Danh sách id từ khóa -> nhóm theo thứ tự nhóm trong file JSON
export function groupTags(index, kwIds) {
  const out = [];
  for (const g of index.groups) {
    const items = g.keywords.filter((k) => kwIds.includes(k.id));
    if (items.length) out.push({ group: g, keywords: items });
  }
  return out;
}
