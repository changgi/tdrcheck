import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, hasText, repoType, axisCoverage, axisValue, classifyRow,
  rowVerdict, gradeOf, bandOf, toCsv, toJson, AXES, TOKENS, VERSION, RULE_DATE,
} from "../assets/tdrcheck.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const run = (t) => analyze(t);
const row = (t, i = 0) => parseTable(t).rows[i];
const codes = (r) => r.findings.map((f) => f.code);
const HEAD = "저장소ID,저장소명,유형,수집,보존,접근,공동체,무결성,보존계획,거버넌스,감사,담당,비고";
const FULL = {
  ingest: "제출합의서, SIP 프로파일, 입수 검사",
  preservation: "AIP, 형식 정책, 마이그레이션",
  access: "검색, 접근권한, DIP",
  community: "지정 공동체 정의, 요구 갱신",
  fixity: "SHA-256 해시, 연 1회 검증 주기, 출처 이력",
  planning: "위험 등록, 기술 감시, 이관 계획",
  governance: "위임 근거, 자금, 전문 인력",
  audit: "자체감사, 절차서, 시정 조치",
};
const line = (over = {}) => {
  const base = { id: "T-1", name: "한빛디지털기록원", type: "국가", owner: "박보존", note: "", ...FULL, ...over };
  const cells = [base.id, base.name, base.type, base.ingest, base.preservation, base.access, base.community,
    base.fixity, base.planning, base.governance, base.audit, base.owner, base.note];
  return cells.map((c) => (/[",]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(",");
};
const one = (over) => run(`${HEAD}\n${line(over)}`);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"AIP, 형식",T-01,국가', ",")).toEqual(["AIP, 형식", "T-01", "국가"]);
  });
  it("탭도 읽는다", () => {
    expect(parseCsvLine("T-01\t한빛\t국가", "\t")).toEqual(["T-01", "한빛", "국가"]);
  });
  it("머리글 이름이 조금 달라도 알아본다", () => {
    const t = parseTable("저장소코드,시스템명,저장소유형,입수,보존처리,서비스,이용자,진본성,계획,조직,문서,책임자\nT-1,한빛,국가,AIP,AIP,검색,공동체,해시,위험,자금,감사,박보존");
    expect(t.ok).toBe(true);
    expect(t.rows[0].nameRaw).toBe("한빛");
    expect(t.rows[0].ingestRaw).toBe("AIP");
    expect(t.rows[0].auditRaw).toBe("감사");
  });
  it("머리글에 저장소명도 ID도 없으면 header", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 표는 empty", () => {
    expect(parseTable("").error).toBe("empty");
    expect(parseTable(`${HEAD}\n`).error).toBe("empty");
  });
  it("행 번호는 1부터, 줄 번호는 머리글 다음부터", () => {
    const t = parseTable(`${HEAD}\n${line()}\n${line({ id: "T-2" })}`);
    expect(t.rows.map((r) => [r.i, r.line])).toEqual([[1, 2], [2, 3]]);
  });
});

describe("값 해석", () => {
  it("저장소 유형을 가른다", () => {
    expect(repoType("국가")).toBe("national");
    expect(repoType("공공")).toBe("public");
    expect(repoType("연구·학술")).toBe("research");
    expect(repoType("민간")).toBe("private");
    expect(repoType("")).toBeNull();
  });
  it("축마다 항목을 센다", () => {
    expect(axisCoverage(FULL.ingest, "ingest").covered).toBe(3);
    expect(axisCoverage("SIP 프로파일", "ingest").found).toEqual(["sip"]);
    expect(axisCoverage("SIP 프로파일", "ingest").missing).toEqual(["agreement", "validate"]);
    expect(axisCoverage("", "fixity").covered).toBe(0);
    expect(axisCoverage("없음", "fixity").blank).toBe(true);
  });
  it("축 점수는 항목 비율만큼", () => {
    expect(axisValue("ingest", FULL.ingest)).toBe(14);
    expect(axisValue("ingest", "SIP 프로파일")).toBe(4.7);
    expect(axisValue("audit", "")).toBe(0);
  });
  it("영문 값도 같은 항목을 센다", () => {
    expect(axisCoverage("Submission agreement, SIP profile, ingest validation", "ingest").covered).toBe(3);
    expect(axisCoverage("SHA-256 hash, annual verification cycle, provenance", "fixity").covered).toBe(3);
    expect(axisCoverage("Designated community, needs review", "community").covered).toBe(2);
  });
  it("해시만 있고 주기가 없으면 무결성은 부분", () => {
    const c = axisCoverage("SHA-256 해시", "fixity");
    expect(c.covered).toBe(1);
    expect(c.missing).toContain("cycle");
  });
});

describe("행 판정", () => {
  it("여덟 신호를 다 적으면 정상", () => {
    expect(rowVerdict(row(`${HEAD}\n${line()}`))).toBe("clear");
  });
  it("한 칸이 비면 그 신호가 판정", () => {
    expect(rowVerdict(row(`${HEAD}\n${line({ preservation: "—" })}`))).toBe("preservation");
    expect(rowVerdict(row(`${HEAD}\n${line({ audit: "—" })}`))).toBe("audit");
  });
  it("일부만 빠지면 보완 필요", () => {
    expect(rowVerdict(row(`${HEAD}\n${line({ fixity: "SHA-256 해시" })}`))).toBe("thin");
  });
  it("저장소명이 없으면 판정하지 않는다", () => {
    const r = run(`${HEAD}\n${line({ name: "" })}`);
    expect(r.rowScore[0].score).toBe(0);
    expect(codes(r)).toContain("repo_missing");
    expect(r.findings.find((f) => f.code === "repo_missing").rows).toEqual([1]);
  });
  it("같은 저장소 두 줄을 짚는다", () => {
    const r = run(`${HEAD}\n${line()}\n${line()}`);
    expect(codes(r)).toContain("dup_repo");
  });
  it("한 신호가 모든 행에서 비면 저장소군 지적", () => {
    const rows = Array.from({ length: 4 }, (_, i) => line({ id: `T-${i + 1}`, name: `저장소${i + 1}`, ingest: "—" })).join("\n");
    const r = run(`${HEAD}\n${rows}`);
    expect(codes(r)).toContain("all_ingest");
    expect(r.axes.ingest).toBe(0);
  });
});

describe("표본", () => {
  it("구멍 난 표본은 52.6 D", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(52.6);
    expect(r.grade).toBe("D");
    expect(r.stats.rows).toBe(8);
    expect(r.findings.length).toBe(23);
  });
  it("지적은 높음 8·보통 8·낮음 7", () => {
    const r = run(SAMPLE_BAD_KO);
    expect([r.stats.highCount, r.stats.medCount, r.stats.lowCount]).toEqual([8, 8, 7]);
  });
  it("여덟 신호 충족 1곳, 해시 없음 1곳", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.full).toBe(1);
    expect(r.stats.noHash).toBe(1);
    expect(r.stats.noAgreement).toBe(4);
    expect(r.stats.noAudit).toBe(4);
  });
  it("가장 약한 행과 평균", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.score).toBe(31.7);
    expect(r.stats.avgRow).toBe(52.6);
  });
  it("문서로 남은 표본은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.full).toBe(6);
  });
  it("영문 표본도 같은 수치", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(52.6);
    expect(run(SAMPLE_BAD_EN).findings.length).toBe(23);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("sample() 은 언어와 종류를 따른다", () => {
    expect(sample("bad", "ko")).toBe(SAMPLE_BAD_KO);
    expect(sample("clean", "en")).toBe(SAMPLE_CLEAN_EN);
  });
  it("축 여덟 개의 배점 합은 100", () => {
    expect(AXES.length).toBe(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("점검 항목은 스물세 개", () => {
    expect(Object.values(TOKENS).reduce((s, arr) => s + arr.length, 0)).toBe(23);
  });
  it("규칙 날짜·버전을 남긴다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.ruleDate).toBe(RULE_DATE);
    expect(r.version).toBe(VERSION);
  });
  it("등급·구간 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(9);
    expect(lines[0].startsWith("행,저장소ID,저장소명")).toBe(true);
    expect(csv).toContain("한빛디지털기록원");
    expect(csv).toContain('"SHA-256 해시, 연 1회 검증 주기, 출처 이력"');
  });
  it("영문 CSV 머리글", () => {
    const csv = toCsv(run(SAMPLE_BAD_EN), "en");
    expect(csv.split("\n")[0]).toContain("Row,Repository ID,Repository");
    expect(csv).toContain("no community");
  });
  it("JSON 은 점수·신호·행을 담는다", () => {
    const j = JSON.parse(toJson(run(SAMPLE_BAD_KO)));
    expect(j.tool).toBe("tdrcheck");
    expect(j.score).toBe(52.6);
    expect(j.axes.length).toBe(8);
    expect(j.rows.length).toBe(8);
    expect(j.findings.length).toBe(23);
    expect(j.rows[0].missing).toBe(0);
  });
});
