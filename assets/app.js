/*!
 * app.js — TDRcheck 화면. 셈은 tdrcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, toJson, AXES, TOKENS, classifyRow, rowVerdict } from "./tdrcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const TYPE = {
  ko: { national: "국가", public: "공공", research: "연구·학술", private: "민간", other: "기타" },
  en: { national: "National", public: "Public", research: "Research", private: "Private", other: "Other" },
};

const T = {
  ko: {
    ready: (s) => `저장소 ${NF.format(s.stats.rows)}곳 · 여덟 신호 충족 ${NF.format(s.stats.full)} · 합의서 없음 ${NF.format(s.stats.noAgreement)} · 해시 없음 ${NF.format(s.stats.noHash)} · 기준 ${s.ruleDate}`,
    empty: "디지털 저장소 자가진단 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 저장소명(또는 저장소ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 여덟 신호`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 해마다 같은 대장을 다시 넣어 문서가 낡지 않았는지 보는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    tokenName: (axis, key) => {
      const tk = (TOKENS[axis] || []).find((x) => x.key === key);
      return tk ? tk.ko : key;
    },
    why: {
      ingest: "무엇을 어떤 형식으로 받을지 정한 약정과 검사 절차가 없으면, 받은 파일이 나중에 무엇이었는지 확인할 수 없습니다.",
      preservation: "AIP와 형식 정책, 이관 절차가 문서로 없으면 세월이 지나 파일을 열 수 없게 되어도 손쓸 기준이 없습니다.",
      access: "검색과 접근권한, 배포 패키지가 정해지지 않으면 보존만 하고 아무도 쓰지 못하는 저장소가 됩니다.",
      community: "누구를 위한 저장소인지 정의하지 않으면, 그들이 무엇을 열 수 있어야 하는지 판단할 수 없습니다.",
      fixity: "해시와 검증 주기, 출처 이력이 없으면 파일이 바뀌었는지 알 수 없고, 바뀌었다면 언제인지도 남지 않습니다.",
      planning: "위험과 기술 변화를 적어 두지 않으면, 형식이 사라진 뒤에야 문제를 알게 됩니다.",
      governance: "위임 근거와 자금, 인력이 문서로 없으면 저장소는 담당자가 바뀔 때 함께 흔들립니다.",
      audit: "감사와 절차서, 시정 기록이 없으면 같은 문제를 해마다 반복합니다.",
    },
    code: {
      repo_missing: { title: () => "저장소명이 없습니다", text: (d) => `${NF.format(d.n)}행에 저장소명이 없습니다. 어느 저장소인지 남지 않으면 나머지 항목도 붙일 곳이 없어 그 행은 판정하지 않습니다.` },
      dup_repo: { title: () => "같은 저장소가 두 줄", text: (d) => `${NF.format(d.n)}행은 저장소명이 같은 줄이 둘 이상입니다(“${d.sample || "—"}”). 계열 저장소를 나눈 것인지, 같은 저장소를 두 번 적은 것인지 확인하세요.` },
    },
    axisAll: (axis, n) => `${NF.format(n)}개 저장소 모두 ${axis} 항목이 비어 있습니다. 이 신호는 대장에 아예 없는 상태이니, 문서를 만들기 전에는 인증을 논하기 어렵습니다.`,
    tokenTitle: (axis, key) => `${axis} — ${key} 없음`,
    tokenText: (axis, key, d) => `${NF.format(d.n)}개 저장소의 ${axis}에 “${key}” 항목이 없습니다(예: “${d.sample || "—"}”). ${d.why}`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 해마다 같은 대장을 다시 넣어 문서가 낡지 않았는지 보는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      ingest: "제출합의서에 어떤 기록을 어떤 형식으로 받을지 적고, SIP 프로파일에 맞는지 입수할 때 검사한 결과를 남깁니다.",
      preservation: "AIP를 만드는 규칙과 허용 형식 정책을 적고, 형식이 사라질 때를 대비한 마이그레이션·에뮬레이션 절차를 붙입니다.",
      access: "이용자가 무엇으로 찾고 어떻게 받는지(DIP)를 적고, 접근권한을 등급으로 나눠 누가 승인하는지 남깁니다.",
      community: "이 저장소를 쓰는 집단을 정의하고, 그들의 요구가 바뀌었는지 몇 년마다 다시 확인한 기록을 남깁니다.",
      fixity: "입수할 때 해시를 만들고, 검증 주기(예: 연 1회)와 결과, 파일의 출처 이력을 같은 줄에 남깁니다.",
      planning: "위험 등록부에 형식 노후·매체·재해를 적고, 기술 감시 결과와 이관 계획을 해마다 갱신합니다.",
      governance: "저장소 운영의 위임 근거(규정·조례)와 자금, 전문 인력을 문서로 남깁니다. 담당이 바뀌어도 이어지도록 합니다.",
      audit: "자체감사를 정기적으로 하고, 그 결과와 시정 조치를 절차서에 붙여 다음 감사에서 확인합니다.",
    },
    report: (r) => [
      `저장소 ${NF.format(r.stats.rows)}곳의 자가진단 대장을 수집·SIP, 보존·AIP, 접근·DIP, 지정 공동체, 무결성·진본성, 보존계획, 거버넌스·자원, 감사·문서의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}).`,
      `여덟 신호를 모두 적은 저장소는 ${NF.format(r.stats.full)}곳입니다. 제출합의서가 없는 저장소는 ${NF.format(r.stats.noAgreement)}곳, AIP가 없는 저장소는 ${NF.format(r.stats.noAip)}곳, 해시가 없는 저장소는 ${NF.format(r.stats.noHash)}곳입니다.`,
      `위험 등록이 없는 저장소는 ${NF.format(r.stats.noRisk)}곳, 지정 공동체를 정의하지 않은 저장소는 ${NF.format(r.stats.noCommunity)}곳, 자체감사 기록이 없는 저장소는 ${NF.format(r.stats.noAudit)}곳입니다. 지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 저장소 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 항목만 셉니다. OAIS 참조모형(ISO 14721)과 신뢰할 수 있는 디지털 저장소 지표(ISO 16363)를 여덟 신호로 줄였을 뿐, 인증 심사가 아니며 항목이 실제로 지켜지는지 확인하지 않습니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedCsv: "CSV를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedTxt: "TXT를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “수집”은 제출합의서·SIP·검사가, “보존·접근”은 AIP·형식 정책·이관·검색·권한이, “공동체·무결성”은 이용자 정의·해시·검증 주기가, “계획·조직”은 위험·기술 감시·위임·자금이, “감사·문서”는 자체감사·절차서가 빠진 행입니다.` : "—"),
    band: {
      ready: "문서로 남은 저장소 — 남은 것은 해마다 다시 재는 몫",
      partial: "구멍이 섞인 대장 — 해시와 합의서부터",
      poor: "설명되지 않는 저장소 — 받는 일부터 다시 적어야",
    },
    verdict: { identity: "저장소명 없음", ingest: "수집 없음", preservation: "보존 없음", access: "접근 없음", community: "공동체 없음", fixity: "무결성 없음", planning: "보존계획 없음", governance: "거버넌스 없음", audit: "감사 없음", thin: "보완 필요", clear: "정상" },
    typeCell: (k) => (k ? TYPE.ko[k] || k : "—"),
    fullKpi: (a, b) => `${NF.format(a)} / ${NF.format(b)}`,
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} repositories · all eight signals ${NF.format(s.stats.full)} · no agreement ${NF.format(s.stats.noAgreement)} · no hash ${NF.format(s.stats.noHash)} · rules ${s.ruleDate}`,
    empty: "Waiting for a repository self-assessment register.",
    noDoc: "No register to check.",
    badHeader: "No repository (or repository ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v} · eight signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is running the same register each year to see that the documents have not aged.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    tokenName: (axis, key) => {
      const tk = (TOKENS[axis] || []).find((x) => x.key === key);
      return tk ? tk.en : key;
    },
    why: {
      ingest: "Without an agreement on what is accepted and how it is checked, what arrived cannot be established later.",
      preservation: "Without an AIP, a format policy and a migration procedure in writing, there is no basis to act when a file can no longer be opened.",
      access: "Without search, rights and a dissemination package, the repository preserves material nobody can use.",
      community: "Without defining whom the repository serves, there is no way to judge what they must be able to open.",
      fixity: "Without a hash, a verification cycle and provenance, nobody can tell that a file changed, or when.",
      planning: "Without a risk register and technology watch, the format is gone before the problem is known.",
      governance: "Without a mandate, funding and staff in writing, the repository wobbles when the person in charge changes.",
      audit: "Without audit, procedures and corrective action, the same problem returns every year.",
    },
    code: {
      repo_missing: { title: () => "No repository name", text: (d) => `${NF.format(d.n)} rows name no repository. Without it nothing else has anywhere to attach, so the row is not judged.` },
      dup_repo: { title: () => "Same repository twice", text: (d) => `${NF.format(d.n)} rows repeat a repository (“${d.sample || "—"}”). Check whether collections were split or the repository entered twice.` },
    },
    axisAll: (axis, n) => `All ${NF.format(n)} repositories leave ${axis} blank. The signal is absent from the register entirely; certification is hard to discuss before the document exists.`,
    tokenTitle: (axis, key) => `${axis} — no ${key}`,
    tokenText: (axis, key, d) => `${NF.format(d.n)} repositories do not record “${key}” under ${axis} (e.g. “${d.sample || "—"}”). ${d.why}`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is running the same register each year to see that the documents have not aged.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      ingest: "Write in the submission agreement what is accepted and in what format, and record the check against the SIP profile at ingest.",
      preservation: "Record the rules that produce an AIP and the formats accepted, with the migration or emulation procedure for when a format disappears.",
      access: "Record how users find and receive material (DIP), and grade access rights with who approves each.",
      community: "Define the community the repository serves and record how often their needs were re-examined.",
      fixity: "Generate a hash at ingest and record the verification cycle (for example annually), the result, and the file's provenance on the same line.",
      planning: "Keep a risk register covering format obsolescence, media and disaster, and refresh technology watch and migration plans each year.",
      governance: "Record the mandate (rules, ordinance), funding and staff in writing so the repository survives a change of person.",
      audit: "Audit yourself on a schedule and attach the result and corrective action to the procedures, to be checked at the next audit.",
    },
    report: (r) => [
      `The self-assessment register of ${NF.format(r.stats.rows)} repositories was judged on ingest and SIP, preservation and AIP, access and DIP, designated community, fixity and authenticity, preservation planning, governance and resources, and audit and documentation (rules ${r.ruleDate}).`,
      `${NF.format(r.stats.full)} repositories record all eight signals. ${NF.format(r.stats.noAgreement)} have no submission agreement, ${NF.format(r.stats.noAip)} no AIP and ${NF.format(r.stats.noHash)} no hash.`,
      `${NF.format(r.stats.noRisk)} have no risk register, ${NF.format(r.stats.noCommunity)} do not define a designated community and ${NF.format(r.stats.noAudit)} keep no self-audit record. ${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average repository scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the register records. It reduces the OAIS reference model (ISO 14721) and the trustworthy digital repository indicators (ISO 16363) to eight signals; it is not a certification audit and does not verify that the practice is followed.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedCsv: "CSV saved.",
    savedJson: "JSON saved.",
    savedTxt: "TXT saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Ingest” means no agreement, SIP or validation; “preservation and access” a missing AIP, format policy, migration, search or rights; “community and fixity” no community definition, hash or cycle; “planning and governance” no risk, technology watch, mandate or funding; “audit and documentation” no self-audit or procedures.` : "—"),
    band: {
      ready: "Repositories in writing — what remains is measuring again each year",
      partial: "A register with gaps — start with hashes and agreements",
      poor: "Repositories that cannot be explained — start with what is accepted",
    },
    verdict: { identity: "no repository name", ingest: "no ingest", preservation: "no preservation", access: "no access", community: "no community", fixity: "no fixity", planning: "no planning", governance: "no governance", audit: "no audit", thin: "thin", clear: "clear" },
    typeCell: (k) => (k ? TYPE.en[k] || k : "—"),
    fullKpi: (a, b) => `${NF.format(a)} / ${NF.format(b)}`,
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function findingText(f) {
  if (f.code === "repo_missing" || f.code === "dup_repo") {
    const c = t.code[f.code];
    const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
    return { title: c.title(data), text: c.text(data) };
  }
  if (f.code.startsWith("all_")) {
    const axis = f.code.slice(4);
    return { title: `${signalName(axis)} — ${EN ? "absent everywhere" : "전부 비어 있음"}`, text: t.axisAll(signalName(axis), f.rows.length || f.data.n || 0) };
  }
  const [axis, key] = f.code.split("_");
  const data = { ...f.data, n: f.rows.length || 0, why: t.why[axis] || "" };
  return { title: t.tokenTitle(signalName(axis), t.tokenName(axis, key)), text: t.tokenText(signalName(axis), t.tokenName(axis, key), data) };
}

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-hash"]) $(id).textContent = "0";
  for (const id of ["#k-full", "#k-worst"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-full").textContent = t.fullKpi(r.stats.full, r.stats.rows);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-hash").textContent = NF.format(r.stats.noHash);
}

const GROUP = {
  ingest: ["ingest"],
  preserve: ["preservation", "access"],
  trust: ["community", "fixity"],
  plan: ["planning", "governance"],
  audit: ["audit"],
};

function flagsOf(row) {
  const byAxis = rowScoreOf(row);
  return {
    ingest: byAxis.ingest,
    preserve: byAxis.preservation || byAxis.access,
    trust: byAxis.community || byAxis.fixity,
    plan: byAxis.planning || byAxis.governance,
    audit: byAxis.audit,
  };
}

function rowScoreOf(row) {
  const c = classifyRow(row);
  return Object.fromEntries(AXES.map((a) => [a.key, c.cov[a.key].covered < c.cov[a.key].total]));
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const rs = r.rowScore.find((x) => x.i === row.i) || { missing: 0 };
    const who = clip(row.nameRaw || row.id || "—", 26);
    const cells = [
      [who, ""],
      [t.typeCell(require0(row.typeRaw)), c.typeMissing ? "bad" : ""],
      [verdict === "clear" ? "—" : t.axes[verdict] || "", verdict === "clear" ? "" : "bad"],
      [rs.missing ? `${NF.format(rs.missing)}${EN ? "" : "개"}` : "0", rs.missing ? "bad" : "ok"],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

/* 유형 문자열 → 코드 (앱에서만 쓰는 얇은 매핑) */
function require0(raw) {
  const s = String(raw || "");
  if (!s) return null;
  if (/국가|national/i.test(s)) return "national";
  if (/공공|지방|시립|도립|public|municipal|local/i.test(s)) return "public";
  if (/대학|학술|연구|university|academic|research/i.test(s)) return "research";
  if (/기업|민간|private|corporate/i.test(s)) return "private";
  return "other";
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function txtReport() {
  if (!state || state.ok === false) return "";
  const head = EN
    ? ["TDRcheck — digital repository self-assessment", `Rules ${state.ruleDate} · verdict ${state.score.toFixed(1)} ${state.grade}`, ""]
    : ["TDRcheck — 디지털 저장소 신뢰성 자가진단", `규칙 ${state.ruleDate} · 판정 ${state.score.toFixed(1)} ${state.grade}`, ""];
  const body = t.report(state).map((l, i) => `${i + 1}. ${l}`);
  const findings = state.findings.map((f) => {
    const { title, text } = findingText(f);
    return `- [${t.sev[f.severity]}] ${title} — ${text}`;
  });
  return [...head, ...body, "", EN ? "Findings" : "지적 사항", ...findings, ""].join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("tdrcheck-report.txt", txtReport(), "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("tdrcheck-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("tdrcheck-report.json", toJson(state), "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
