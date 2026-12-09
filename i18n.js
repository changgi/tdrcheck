/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"TDRcheck — 그 저장소, 30년 뒤에도 열리는가": "TDRcheck — will this repository open it in thirty years?",
"저장소 자가진단 대장 넣기로 바로 가기": "Skip to the repository register",
"TDRcheck 홈": "TDRcheck home",
"디지털 저장소 자가진단": "Digital repository self-assessment",
"주요 섹션": "Main sections",
"대장": "Register",
"판정": "Verdict",
"저장소별": "By repository",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"그 저장소,": "Will this repository",
"30년 뒤에도 열리는가": "open it in thirty years?",
"디지털 저장소의 자가진단 대장을 여덟 신호로 판정합니다. 무엇을 어떤 형식으로 받는지 정한 제출합의서, AIP와 형식 정책, 접근권한과 배포 패키지, 지정 공동체, 해시와 검증 주기, 위험 등록과 기술 감시, 위임·자금·인력, 자체감사 기록. 하나라도 문서로 남지 않으면 그 저장소는 담당자가 바뀌는 날 함께 흔들립니다. OAIS 참조모형의 수집·보존·접근 기능과 신뢰할 수 있는 디지털 저장소 지표를 여덟 신호로 줄여, 저장소 이름으로 빈칸을 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "TDRcheck judges a repository self-assessment on eight signals: a submission agreement that says what is accepted and in what format, the AIP and format policy, access rights and the dissemination package, the designated community, hashes and a verification cycle, a risk register and technology watch, mandate, funding and staff, and the self-audit record. If any one of them is not in writing, the repository wobbles the day its keeper changes. The OAIS ingest, archival storage and access functions and the trustworthy digital repository indicators are reduced to eight signals, and the blank cells are named repository by repository. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"판정 신호": "signals",
"점검 항목": "checks",
"표본 저장소": "sample repositories",
"전송": "sent",
"표본 디지털 저장소 자가진단 판정 요약": "Sample repository self-assessment, verdict summary",
"표본 · 한빛 권역 8개 저장소": "Sample · eight repositories around Hanbit",
"8행 · 13열": "8 rows · 13 columns",
"지적 23건": "23 findings",
"저장소 세 곳의 판정": "Three repositories and their verdicts",
"한": "H",
"한빛디지털기록원": "Hanbit Digital Archives",
"국가 · 여덟 신호 문서화 완료": "National — all eight signals documented",
"정상": "Clear",
"시": "C",
"시립기록관 디지털보존소": "City Records Centre digital store",
"공공 · 합의서·권한·공동체 없음": "Public — no agreement, rights or community",
"보완 필요": "Thin",
"민": "P",
"민간클라우드 아카이브": "Private Cloud Archive",
"민간 · 무결성·보존계획 없음": "Private — no fixity, no planning",
"무결성 없음": "No fixity",
"저장소": "Repository",
"빠진 항목": "Missing",
"영상아카이브 디지털랩": "Audiovisual Archive digital lab",
"수집 없음": "No ingest",
"연구데이터 저장소 R2": "Research Data Repository R2",
"지방행정기록보존소": "Regional Administration Records Store",
"보존 없음": "No preservation",
"합의서 없음": "No agreement",
"해시 없음": "No hash",
"감사 없음": "No audit",
"01 — 대장": "01 — Register",
"저장소마다 여덟 칸이면 됩니다": "Eight cells per repository is enough",
"머리글 한 줄과 저장소 한 곳당 한 줄입니다. 여덟 칸에는 그 신호를 뒷받침하는 문서와 절차를 적습니다. 예를 들어 보존 칸에는": "One header line and one line per repository. In the eight cells, write the documents and procedures that back each signal. In the preservation cell, for example,",
"AIP, 형식 정책, 마이그레이션": "AIP, format policy, migration",
"처럼, 무결성 칸에는": ", and in the fixity cell",
"SHA-256 해시, 연 1회 검증 주기, 출처 이력": "SHA-256 hash, annual verification cycle, provenance",
"처럼 적으세요. 한 칸에 여러 항목을 쉼표로 이어 적어도 되고, 없는 칸은 비워 두면 그대로 빈칸으로 셉니다. 대장은 브라우저 안에서만 읽습니다.": ". Several items may be listed with commas, and a cell left empty counts as exactly that — empty. The register is read only inside the browser.",
"디지털 저장소 자가진단 대장": "Digital repository self-assessment register",
"대장 파일 고르기": "Choose a register file",
"표본 — 구멍 난 저장소": "Sample — repositories with holes",
"표본 — 문서로 남은 저장소": "Sample — repositories in writing",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 저장소ID, 저장소명, 유형, 수집, 보존, 접근, 공동체, 무결성, 보존계획, 거버넌스, 감사, 담당, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Repository ID, Repository, Type, Ingest, Preservation, Access, Community, Fixity, Planning, Governance, Audit, Owner, Note. Column names may differ, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 저장소는 설명되는가": "Can this repository be explained?",
"수집은 무엇을 어떤 형식으로 받는지 정한 약정이 있는지, 보존은 AIP와 형식 정책·이관 절차가 있는지, 접근은 검색·권한·배포 패키지가 있는지 봅니다. 공동체는 누구를 위한 저장소인지 정의했는지, 무결성은 해시와 검증 주기·출처 이력이 있는지, 보존계획은 위험과 기술 변화를 적었는지, 거버넌스는 위임·자금·인력이 문서로 있는지, 감사는 자체감사와 절차서·시정 기록이 있는지 봅니다.": "Ingest asks whether an agreement states what is accepted and in what format; preservation, whether an AIP, a format policy and a migration procedure exist; access, whether search, rights and a dissemination package do. Community asks whom the repository is for; fixity, whether a hash, a verification cycle and provenance exist; planning, whether risk and technical change are recorded; governance, whether mandate, funding and staff are in writing; audit, whether self-audit, procedures and corrective action are kept.",
"신뢰 점수": "Trust score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 저장소별": "03 — By repository",
"어느 저장소부터 손볼까": "Which repository to fix first",
"막대 하나가 저장소 한 곳이고, 길이는 그 행이 여덟 신호를 얼마나 채웠는지입니다. 점수가 낮은 저장소부터 빈칸을 채우면 됩니다. 이미 사라진 형식은 되돌릴 수 없지만, 아직 열리는 파일과 다음 이관은 정할 수 있습니다.": "Each bar is one repository, and its length is how much of the eight signals that row fills. Start with the lowest. A format already gone cannot be brought back, but the files that still open, and the next migration, can be decided.",
"행별 완성도": "Row completeness",
"90점 이상": "90 or above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"저장소 수": "Repositories",
"여덟 신호 충족": "All eight signals",
"가장 약한 행": "Weakest row",
"저장소·유형·가장 약한 신호": "Repository, type, weakest signal",
"문제 유형 필터": "Issue filter",
"수집": "Ingest",
"보존·접근": "Preservation or access",
"공동체·무결성": "Community or fixity",
"계획·조직": "Planning or governance",
"감사·문서": "Audit or documentation",
"유형": "Type",
"가장 약한 신호": "Weakest signal",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change",
"점수를 가장 많이 잃은 신호부터 정합니다. 합의서와 AIP, 해시처럼 한 장으로 만들 수 있는 문서부터 채우고, 위험 등록과 감사는 해마다 한 번씩 도는 일정으로 붙이세요. 고친 뒤 같은 대장을 다시 넣어 점수가 어떻게 움직이는지 남기면 다음 자체감사의 근거가 됩니다.": "Start with the signal that lost the most. Fill in what fits on a page — an agreement, an AIP, a hash policy — and attach the risk register and audit to a yearly schedule. Run the same register again and record how the score moved; that becomes the basis for the next self-audit.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 곳 가운데 몇 곳인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 인증 심사가 아니라 자가진단이며, 담당자의 업무를 평가하지 않고 다음에 만들 문서를 정리할 뿐입니다.": "Write how many out of how many, and against what rules. This report is a self-assessment, not a certification audit; it does not appraise the staff, only lists the documents to write next.",
"문장 복사": "Copy sentences",
"TXT 저장": "Save TXT",
"CSV 저장": "Save CSV",
"JSON 저장": "Save JSON",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
"왜 수집·보존·접근인가": "Why ingest, storage and access",
"OAIS 참조모형(ISO 14721)은 디지털 저장소를 제출 패키지(SIP)를 받아 보존 패키지(AIP)로 만들고, 이용자에게 배포 패키지(DIP)로 내보내는 기능의 묶음으로 설명합니다. 이 세 기능이 문서와 절차로 남아 있지 않으면, 저장소는 사람의 기억에 기대는 조직이 됩니다. 그래서 이 도구는 받는 일(합의서·SIP·입수 검사), 지키는 일(AIP·형식 정책·이관), 내보내는 일(검색·권한·DIP)을 각각 세 칸으로 나눠 셉니다.": "The OAIS reference model (ISO 14721) describes a digital repository as a set of functions that take a submission package (SIP), turn it into an archival package (AIP) and send it out as a dissemination package (DIP). Where these three are not kept in documents and procedures, the repository rests on memory. So the tool counts the taking in (agreement, SIP, ingest validation), the keeping (AIP, format policy, migration) and the sending out (search, rights, DIP) as three cells each.",
"공동체·무결성·계획": "Community, fixity, planning",
"지정 공동체는 “이 저장소를 쓰는 사람이 누구이며 무엇을 열 수 있어야 하는가”를 정한 문서입니다. 그 정의가 없으면 형식 정책도 접근권한도 판단할 기준이 없습니다. 무결성은 해시와 검증 주기, 출처 이력이 함께 있어야 인정합니다 — 해시만 있고 주기가 없으면 바뀐 것을 모르고, 주기만 있으면 무엇과 견줄지 없습니다. 보존계획은 위험 등록과 기술 감시, 이관 계획으로 보고, 셋 중 하나라도 비면 보완으로 남깁니다.": "The designated community is the document that decides who uses this repository and what they must be able to open. Without it there is no basis for a format policy or access rights. Fixity is credited only when a hash, a verification cycle and provenance are all present — a hash without a cycle never shows change, and a cycle without a baseline has nothing to compare. Preservation planning is read as a risk register, technology watch and a migration plan; if any of the three is empty, the signal is marked thin.",
"거버넌스·감사, 그리고 이 도구의 한계": "Governance, audit and this tool's limits",
"ISO 16363은 신뢰할 수 있는 디지털 저장소를 조직의 위임·자금·인력, 수집 약정, 무결성, 접근, 위험 관리, 감사와 시정으로 봅니다. 이 도구는 그 지표를 여덟 신호로 줄여 대장에 적힌 항목만 셉니다. 항목이 적혀 있다는 사실과 실제로 지켜진다는 사실은 다르므로, 인증 심사나 감사 대체물이 아닙니다. 낮은 점수는 “이 저장소를 남에게 설명할 수 있는가”를 다시 보라는 뜻입니다.": "ISO 16363 reads a trustworthy digital repository through organisational mandate, funding and staff, deposit agreements, fixity, access, risk management, audit and corrective action. This tool reduces those indicators to eight signals and counts only what the register records. That an item is written differs from it being practised, so this is neither a certification audit nor a substitute for one. A low score means “look again at whether this repository can be explained to someone else”.",
"이 도구는 파일을 열어 보지 않습니다. 대장에 적힌 글자만 세므로, 실제 파일의 형식·해시·접근 로그는 별도로 확인해야 합니다. 기관의 기록관리 지침과 인증 기준이 다르면 그 기준이 우선입니다.": "This tool never opens a file. It counts what the register says, so the actual format, hash and access log must be verified separately. Where institutional records guidance or certification criteria differ, those prevail.",
"디지털 저장소의 수집·보존·접근·공동체·무결성·계획·거버넌스·감사를 여덟 신호로 자가진단하고, 문서로 남지 않은 빈칸을 저장소 이름으로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that self-assesses a digital repository's ingest, preservation, access, community, fixity, planning, governance and audit on eight signals and names the blank cells repository by repository. The register is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
  };
  var RULES = [];
  var TITLE_EN = "TDRcheck — will this repository open it in thirty years?";
  var META_EN = {"og:locale": "en_US", "og:title": "Will this repository open it in thirty years?", "og:description": "Eight OAIS signals for a digital repository: agreement, AIP, DIP, community, fixity, planning, governance, audit. The register is never sent.", "twitter:title": "TDRcheck — will this repository open it in thirty years?", "twitter:description": "No submission agreement, no AIP, no hash, no risk register — named repository by repository.", "og:image:alt": "TDRcheck screen — eight signals on a digital repository self-assessment"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
