/*!
 * samples.js — TDRcheck 표본 두 벌(구멍 난 저장소 / 문서로 남은 저장소)을 한국어·영어로.
 * 표본은 전부 가상 저장소이며 실제 인증 심사 결과가 아니다.
 */

const HEAD_KO = "저장소ID,저장소명,유형,수집,보존,접근,공동체,무결성,보존계획,거버넌스,감사,담당,비고";
const HEAD_EN = "Repository ID,Repository,Type,Ingest,Preservation,Access,Community,Fixity,Planning,Governance,Audit,Owner,Note";

export const SAMPLE_BAD_KO = `${HEAD_KO}
T-01,한빛디지털기록원,국가,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 마이그레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","SHA-256 해시, 연 1회 검증 주기, 출처 이력","위험 등록, 기술 감시, 이관 계획","위임 근거, 자금, 전문 인력","자체감사, 절차서, 시정 조치",박보존,표본 가운데 여덟 신호를 갖춘 행
T-02,시립기록관 디지털보존소,공공,"SIP 프로파일","AIP, 마이그레이션","검색","—",해시,"위험 등록",전문 인력,자체감사,이보존,수집 약정과 접근 통제가 빠짐
T-03,대학도서관 학술보존소,연구,제출합의서,"형식 정책, 마이그레이션",접근권한,지정 공동체 정의,"SHA-256 해시, 연 1회 검증 주기","기술 감시","위임 근거, 예산","—",최학술,AIP와 감사 기록이 없음
T-04,공공데이터보존센터,공공,—,AIP,"검색, 접근권한","이용자 계층, 요구 갱신","체크섬, 분기 검증 주기","위험 등록, 보존 계획서","자금, 전문 인력","절차서, 시정 조치",장센터,수집 절차가 문서로 없음
T-05,지방행정기록보존소,공공,"합의서, 입수 검사",—,DIP,—,"해시, 출처 이력",이관 계획,위임 근거,"자체감사, 시정 조치",한지방,보존 처리와 이용자 정의가 비어 있음
T-06,민간클라우드 아카이브,민간,"SIP 프로파일, 입수 검사","AIP, 형식 정책","검색, DIP","—","—","—",예산,—,윤민간,무결성과 보존계획이 없음
T-07,연구데이터 저장소 R2,연구,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 에뮬레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","SHA-256 해시","위험 등록, 기술 감시","위임 근거, 자금, 전문 인력","자체감사, 절차서",서연구,검증 주기와 출처 이력이 빠짐
T-08,영상아카이브 디지털랩,공공,—,"포맷 정책, 마이그레이션",검색,이용자 정의,해시,위험,—,문서,정영상,수집·거버넌스·감사가 얇음`;

export const SAMPLE_CLEAN_KO = `${HEAD_KO}
T-01,한빛디지털기록원,국가,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 마이그레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","SHA-256 해시, 연 1회 검증 주기, 출처 이력","위험 등록, 기술 감시, 이관 계획","위임 근거, 자금, 전문 인력","자체감사, 절차서, 시정 조치",박보존,여덟 신호 문서화 완료
T-02,시립기록관 디지털보존소,공공,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 마이그레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","체크섬, 분기 검증 주기, 출처 이력","위험 등록, 기술 감시, 이관 계획","위임 근거, 예산, 전문 인력","자체감사, 절차서, 시정 조치",이보존,공공 기록관 저장소
T-03,대학도서관 학술보존소,연구,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 에뮬레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","SHA-256 해시, 연 1회 검증 주기, 출처 이력","위험 등록, 기술 감시, 보존 계획서","위임 근거, 예산, 전문 인력","자체감사, 절차서, 시정 조치",최학술,학술 연구데이터
T-04,공공데이터보존센터,공공,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 마이그레이션","검색, 접근권한, DIP","이용자 계층, 요구 갱신","체크섬, 분기 검증 주기, 출처 이력","위험 등록, 기술 감시, 이관 계획","위임 근거, 자금, 전문 인력","자체감사, 절차서, 시정 조치",장센터,공공데이터 보존
T-05,지방행정기록보존소,공공,"합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 마이그레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","해시, 연 1회 검증 주기, 출처 이력","위험 등록, 기술 감시, 이관 계획","위임 근거, 예산, 전문 인력","자체감사, 절차서, 시정 조치",한지방,지방행정 기록
T-06,연구데이터 저장소 R2,연구,"제출합의서, SIP 프로파일, 입수 검사","AIP, 형식 정책, 에뮬레이션","검색, 접근권한, DIP","지정 공동체 정의, 요구 갱신","SHA-256 해시, 분기 검증 주기, 출처 이력","위험 등록, 기술 감시, 보존 계획서","위임 근거, 자금, 전문 인력","자체감사, 절차서, 시정 조치",서연구,연구데이터`;

export const SAMPLE_BAD_EN = `${HEAD_EN}
T-01,Hanbit Digital Archives,National,"Submission agreement, SIP profile, ingest validation","AIP, format policy, migration","Search, access rights, DIP","Designated community, needs review","SHA-256 hash, annual verification cycle, provenance","Risk register, technology watch, migration plan","Mandate, funding, staff","Self-audit, procedures, corrective action",P. Park,The one row with all eight signals
T-02,City Records Centre digital store,Public,"SIP profile","AIP, migration",Search,—,Hash,"Risk register",Staff,Self-audit,S. Lee,No deposit agreement and no access control
T-03,University Library academic store,Research,Submission agreement,"Format policy, migration",Access rights,Designated community,"SHA-256 hash, annual verification cycle","Technology watch","Mandate, budget",—,C. Choi,No AIP and no audit record
T-04,Public Data Preservation Centre,Public,—,AIP,"Search, access rights","User tiers, needs review","Checksum, quarterly verification cycle","Risk register, preservation plan","Funding, staff","Procedures, corrective action",J. Jang,No documented ingest procedure
T-05,Regional Administration Records Store,Public,"Agreement, ingest validation",—,DIP,—,"Hash, provenance",Migration plan,Mandate,"Self-audit, corrective action",H. Han,Preservation and community left blank
T-06,Private Cloud Archive,Private,"SIP profile, ingest validation","AIP, format policy","Search, DIP","—","—","—",Budget,—,Y. Yoon,No fixity and no preservation planning
T-07,Research Data Repository R2,Research,"Submission agreement, SIP profile, ingest validation","AIP, format policy, emulation","Search, access rights, DIP","Designated community, needs review","SHA-256 hash","Risk register, technology watch","Mandate, funding, staff","Self-audit, procedures",S. Seo,Verification cycle and provenance missing
T-08,Audiovisual Archive digital lab,Public,—,"Format policy, migration",Search,User definition,Hash,Risk,—,Documentation,J. Jeong,Ingest, governance and audit are thin`;

export const SAMPLE_CLEAN_EN = `${HEAD_EN}
T-01,Hanbit Digital Archives,National,"Submission agreement, SIP profile, ingest validation","AIP, format policy, migration","Search, access rights, DIP","Designated community, needs review","SHA-256 hash, annual verification cycle, provenance","Risk register, technology watch, migration plan","Mandate, funding, staff","Self-audit, procedures, corrective action",P. Park,All eight signals documented
T-02,City Records Centre digital store,Public,"Submission agreement, SIP profile, ingest validation","AIP, format policy, migration","Search, access rights, DIP","Designated community, needs review","Checksum, quarterly verification cycle, provenance","Risk register, technology watch, migration plan","Mandate, budget, staff","Self-audit, procedures, corrective action",S. Lee,Public records store
T-03,University Library academic store,Research,"Submission agreement, SIP profile, ingest validation","AIP, format policy, emulation","Search, access rights, DIP","Designated community, needs review","SHA-256 hash, annual verification cycle, provenance","Risk register, technology watch, preservation plan","Mandate, budget, staff","Self-audit, procedures, corrective action",C. Choi,Academic research data
T-04,Public Data Preservation Centre,Public,"Submission agreement, SIP profile, ingest validation","AIP, format policy, migration","Search, access rights, DIP","User tiers, needs review","Checksum, quarterly verification cycle, provenance","Risk register, technology watch, migration plan","Mandate, funding, staff","Self-audit, procedures, corrective action",J. Jang,Public data preservation
T-05,Regional Administration Records Store,Public,"Agreement, SIP profile, ingest validation","AIP, format policy, migration","Search, access rights, DIP","Designated community, needs review","Hash, annual verification cycle, provenance","Risk register, technology watch, migration plan","Mandate, budget, staff","Self-audit, procedures, corrective action",H. Han,Regional administration records
T-06,Research Data Repository R2,Research,"Submission agreement, SIP profile, ingest validation","AIP, format policy, emulation","Search, access rights, DIP","Designated community, needs review","SHA-256 hash, quarterly verification cycle, provenance","Risk register, technology watch, preservation plan","Mandate, funding, staff","Self-audit, procedures, corrective action",S. Seo,Research data`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
