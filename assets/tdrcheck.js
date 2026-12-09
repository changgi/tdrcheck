/*!
 * tdrcheck.js — 디지털 저장소 신뢰성(OAIS) 자가진단 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·toJson·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · OAIS 참조모형(ISO 14721)은 수집(SIP)·보존(AIP)·접근(DIP)의 기능 개체와 지정 공동체,
 *    보존계획을 정의한다. 저장소가 “믿을 만한가”는 이 기능이 문서와 절차로 남아 있는지로 드러난다.
 *  · ISO 16363(신뢰할 수 있는 디지털 저장소의 감사·인증)은 조직의 위임·자금·인력, 수집 약정,
 *    무결성 검증, 접근 통제, 위험 관리, 감사와 시정을 지표로 둔다. 이 도구는 그 지표들을
 *    여덟 신호로 줄여 대장에 적힌 항목만 센다.
 *  · 인증 심사가 아니라 자가진단이다. 항목이 적혀 있다는 사실과 그것이 실제로 지켜진다는 사실은
 *    다르므로, 이 도구는 “무엇이 문서로 남아 있지 않은가”만 가린다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "ingest", ko: "수집·SIP", en: "Ingest & SIP", max: 14 },
  { key: "preservation", ko: "보존·AIP", en: "Preservation & AIP", max: 16 },
  { key: "access", ko: "접근·DIP", en: "Access & DIP", max: 12 },
  { key: "community", ko: "지정 공동체", en: "Designated community", max: 10 },
  { key: "fixity", ko: "무결성·진본성", en: "Fixity & authenticity", max: 14 },
  { key: "planning", ko: "보존계획", en: "Preservation planning", max: 12 },
  { key: "governance", ko: "거버넌스·자원", en: "Governance & resources", max: 12 },
  { key: "audit", ko: "감사·문서", en: "Audit & documentation", max: 10 },
];

export const TOKENS = {
  ingest: [
    { key: "agreement", ko: "제출합의서", en: "submission agreement", sev: "high", rx: /합의서|협약서|제출\s*약정|submission agreement|deposit agreement|agreement/i },
    { key: "sip", ko: "SIP 규격", en: "SIP profile", sev: "med", rx: /SIP|제출\s*정보\s*패키지|submission information/i },
    { key: "validate", ko: "입수 검사", en: "ingest validation", sev: "low", rx: /검사|검증|확인|validate|validation|checks?\b/i },
  ],
  preservation: [
    { key: "aip", ko: "AIP", en: "AIP", sev: "high", rx: /AIP|보존\s*정보\s*패키지|archival information/i },
    { key: "format", ko: "형식 정책", en: "format policy", sev: "med", rx: /형식\s*정책|포맷\s*정책|형식|포맷|format/i },
    { key: "migration", ko: "마이그레이션", en: "migration", sev: "low", rx: /마이그레이션|이관|에뮬레이션|migration|emulation/i },
  ],
  access: [
    { key: "search", ko: "검색·색인", en: "search", sev: "high", rx: /검색|색인|목록|search|index|catalog/i },
    { key: "rights", ko: "접근권한", en: "access rights", sev: "med", rx: /권한|접근\s*통제|access right|permission|rights/i },
    { key: "dip", ko: "DIP", en: "DIP", sev: "low", rx: /DIP|배포\s*정보\s*패키지|dissemination/i },
  ],
  community: [
    { key: "defined", ko: "지정 공동체 정의", en: "designated community", sev: "high", rx: /지정\s*공동체|이용자\s*(정의|계층|집단)|designated community|user community|user (tier|group|definition|population)/i },
    { key: "reviewed", ko: "요구 갱신", en: "needs reviewed", sev: "med", rx: /요구|갱신|재검토|needs|review/i },
  ],
  fixity: [
    { key: "hash", ko: "해시", en: "hash", sev: "high", rx: /해시|체크섬|hash|checksum|sha-?256/i },
    { key: "cycle", ko: "검증 주기", en: "verification cycle", sev: "med", rx: /주기|정기|매년|분기|periodic|cycle|quarterly|annual/i },
    { key: "provenance", ko: "출처 이력", en: "provenance", sev: "low", rx: /출처|이력|계보|provenance|history|lineage/i },
  ],
  planning: [
    { key: "risk", ko: "위험 등록", en: "risk register", sev: "high", rx: /위험|risk/i },
    { key: "watch", ko: "기술 감시", en: "technology watch", sev: "med", rx: /기술\s*감시|모니터링|동향|technology watch|monitor/i },
    { key: "plan", ko: "이관·보존 계획", en: "migration plan", sev: "low", rx: /이관\s*계획|보존\s*계획|계획서|migration plan|preservation plan/i },
  ],
  governance: [
    { key: "mandate", ko: "위임 근거", en: "mandate", sev: "high", rx: /위임|근거|규정|조례|mandate|authority|charter/i },
    { key: "funding", ko: "자금·예산", en: "funding", sev: "med", rx: /자금|예산|재원|funding|budget/i },
    { key: "staff", ko: "전문 인력", en: "staff", sev: "low", rx: /인력|전문인|담당자|staff|expertise|personnel/i },
  ],
  audit: [
    { key: "self", ko: "자체감사", en: "self-audit", sev: "high", rx: /감사|심사|audit/i },
    { key: "docs", ko: "문서·절차", en: "documentation", sev: "med", rx: /문서|절차서|지침|documentation|procedure|policy/i },
    { key: "corrective", ko: "시정 조치", en: "corrective action", sev: "low", rx: /시정|개선|조치|corrective|improvement/i },
  ],
};

const COLS = {
  id: ["저장소ID", "저장소코드", "관리번호", "번호", "id", "repo id", "code"],
  name: ["저장소명", "저장소", "시스템명", "명칭", "repository", "system", "name"],
  type: ["유형", "저장소유형", "기관유형", "구분", "type", "category"],
  ingest: ["수집", "입수", "수집(SIP)", "ingest", "sip"],
  preservation: ["보존", "보존(AIP)", "보존처리", "preservation", "aip"],
  access: ["접근", "접근(DIP)", "서비스", "access", "dip"],
  community: ["공동체", "이용자", "지정공동체", "community", "users"],
  fixity: ["무결성", "진본성", "fixity", "integrity"],
  planning: ["보존계획", "계획", "planning", "plan"],
  governance: ["거버넌스", "조직", "자원", "governance", "resources"],
  audit: ["감사", "문서", "감사·문서", "audit", "documentation"],
  owner: ["담당", "담당자", "책임자", "owner", "lead", "custodian"],
  note: ["비고", "메모", "참고", "note", "remark", "comment"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");
const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.name === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      nameRaw: pick("name"),
      typeRaw: pick("type"),
      ingestRaw: pick("ingest"),
      preservationRaw: pick("preservation"),
      accessRaw: pick("access"),
      communityRaw: pick("community"),
      fixityRaw: pick("fixity"),
      planningRaw: pick("planning"),
      governanceRaw: pick("governance"),
      auditRaw: pick("audit"),
      ownerRaw: pick("owner"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function repoType(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  if (/국가|중앙|national|federal/i.test(s)) return "national";
  if (/공공|지방|시립|도립|municipal|public|local/i.test(s)) return "public";
  if (/대학|학술|연구|university|academic|research/i.test(s)) return "research";
  if (/기업|민간|private|corporate|business/i.test(s)) return "private";
  return "other";
}

export function axisCoverage(raw, axisKey) {
  const tokens = TOKENS[axisKey] || [];
  const s = norm(raw);
  const blank = !s || NONE.test(low(s));
  const found = blank ? [] : tokens.filter((t) => t.rx.test(raw)).map((t) => t.key);
  const missing = tokens.filter((t) => !found.includes(t.key)).map((t) => t.key);
  return { found, missing, covered: found.length, total: tokens.length, blank };
}

export function axisValue(axisKey, raw) {
  const a = AXES.find((x) => x.key === axisKey);
  const cov = axisCoverage(raw, axisKey);
  return Math.round(a.max * (cov.covered / cov.total) * 10) / 10;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const cov = {};
  for (const a of AXES) cov[a.key] = axisCoverage(row[`${a.key}Raw`], a.key);
  const missing = [];
  for (const a of AXES) for (const k of cov[a.key].missing) missing.push(`${a.key}.${k}`);
  const worst = AXES
    .map((a) => ({ key: a.key, ratio: cov[a.key].covered / cov[a.key].total }))
    .sort((x, y) => x.ratio - y.ratio)[0];
  return {
    cov,
    missing,
    nameMissing: !hasText(row.nameRaw),
    typeMissing: !repoType(row.typeRaw),
    ownerMissing: !hasText(row.ownerRaw),
    idMissing: !hasText(row.id),
    worst: worst ? worst.key : null,
    emptyRow: AXES.every((a) => cov[a.key].blank),
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const classes = rows.map((r) => classifyRow(r));

  for (const r of rows) {
    const c = classifyRow(r);
    if (c.nameMissing) { add("repo_missing", "high", r.i); continue; }

    for (const a of AXES) {
      for (const t of TOKENS[a.key]) {
        if (c.cov[a.key].found.includes(t.key)) continue;
        add(`${a.key}_${t.key}`, t.sev, r.i, { sample: r[`${a.key}Raw`] || r.nameRaw, axis: a.key, token: t.key });
      }
    }
  }

  /* 같은 저장소가 두 줄 */
  const seen = new Map();
  for (const r of rows) {
    if (!hasText(r.nameRaw)) continue;
    const key = low(r.nameRaw);
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(r.i);
  }
  for (const [, list] of seen) if (list.length > 1) for (const i of list) add("dup_repo", "low", i, { sample: rows[i - 1].nameRaw });

  /* 저장소군 수준 — 어느 한 신호가 모든 행에서 비어 있음 */
  if (rows.length >= 4) {
    for (const a of AXES) {
      if (classes.every((c) => c.cov[a.key].covered === 0)) {
        add(`all_${a.key}`, "high", null, { n: rows.length });
      }
    }
  }

  const axes = {};
  for (const a of AXES) {
    const total = rows.reduce((s, r) => s + (classifyRow(r).nameMissing ? 0 : axisCoverage(r[`${a.key}Raw`], a.key).covered), 0);
    const den = rows.length * TOKENS[a.key].length;
    axes[a.key] = round1(a.max * (den ? total / den : 0));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let sum = 0;
    if (!c.nameMissing) for (const a of AXES) sum += a.max * (c.cov[a.key].covered / c.cov[a.key].total);
    const missingCount = c.nameMissing ? 24 : c.missing.length;
    rowScore.push({
      i: r.i,
      title: r.nameRaw ? `${r.nameRaw}${r.typeRaw ? ` · ${r.typeRaw}` : ""}` : (r.id || `#${r.i}`),
      score: Math.max(0, round1(sum)),
      lost: round1(100 - sum),
      missing: missingCount,
      worst: c.worst,
      byAxis: Object.fromEntries(AXES.map((a) => [a.key, c.cov[a.key].covered < c.cov[a.key].total])),
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const has = (axis, token) => classes.filter((c) => c.cov[axis].found.includes(token)).length;
  const stats = {
    rows: rows.length,
    full: rowScore.filter((x) => x.missing === 0).length,
    noAgreement: rows.length - has("ingest", "agreement"),
    noAip: rows.length - has("preservation", "aip"),
    noHash: rows.length - has("fixity", "hash"),
    noRisk: rows.length - has("planning", "risk"),
    noCommunity: rows.length - has("community", "defined"),
    noAudit: rows.length - has("audit", "self"),
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    tokensCovered: classes.reduce((s, c) => s + c.missing.length, 0),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (c.nameMissing) return "identity";
  const uncovered = AXES.filter((a) => c.cov[a.key].covered === 0).map((a) => a.key);
  if (uncovered.length) return uncovered[0];
  if (c.missing.length === 0) return "clear";
  return "thin";
}

const CSV_LABELS = {
  ko: {
    head: ["행", "저장소ID", "저장소명", "유형", "수집", "보존", "접근", "공동체", "무결성", "보존계획", "거버넌스", "감사", "담당", "비고", "판정", "행 점수", "빠진 항목"],
    verdict: { identity: "저장소명 없음", ingest: "수집 없음", preservation: "보존 없음", access: "접근 없음", community: "공동체 없음", fixity: "무결성 없음", planning: "보존계획 없음", governance: "거버넌스 없음", audit: "감사 없음", thin: "보완 필요", clear: "정상" },
  },
  en: {
    head: ["Row", "Repository ID", "Repository", "Type", "Ingest", "Preservation", "Access", "Community", "Fixity", "Planning", "Governance", "Audit", "Owner", "Note", "Verdict", "Row score", "Missing"],
    verdict: { identity: "no repository name", ingest: "no ingest", preservation: "no preservation", access: "no access", community: "no community", fixity: "no fixity", planning: "no planning", governance: "no governance", audit: "no audit", thin: "thin", clear: "clear" },
  },
};

export function toCsv(r, lang = "ko") {
  const L = CSV_LABELS[lang === "en" ? "en" : "ko"];
  const lines = [L.head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, missing: 0 };
    const cells = [
      String(row.i), row.id, row.nameRaw, row.typeRaw, row.ingestRaw, row.preservationRaw, row.accessRaw,
      row.communityRaw, row.fixityRaw, row.planningRaw, row.governanceRaw, row.auditRaw, row.ownerRaw, row.noteRaw,
      L.verdict[rowVerdict(row)] || "", rs.score.toFixed(1), String(rs.missing),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}

export function toJson(r) {
  return JSON.stringify({
    tool: "tdrcheck",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    axes: AXES.map((a) => ({ key: a.key, ko: a.ko, en: a.en, value: r.axes[a.key], max: a.max })),
    stats: r.stats,
    findings: r.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows, data: f.data })),
    rows: r.rows.map((row) => ({
      row: row.i,
      id: row.id,
      repository: row.nameRaw,
      type: row.typeRaw,
      ingest: row.ingestRaw,
      preservation: row.preservationRaw,
      access: row.accessRaw,
      community: row.communityRaw,
      fixity: row.fixityRaw,
      planning: row.planningRaw,
      governance: row.governanceRaw,
      audit: row.auditRaw,
      owner: row.ownerRaw,
      note: row.noteRaw,
      verdict: rowVerdict(row),
      rowScore: (r.rowScore.find((x) => x.i === row.i) || {}).score,
      missing: (r.rowScore.find((x) => x.i === row.i) || {}).missing,
    })),
  }, null, 2);
}
