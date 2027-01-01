// 한일 연봉·실수령액 비교 (/salary) — 2027년 한국 요율 + 2026년(令和8年) 일본 요율 기준 추정치
import { SITE, esc, layout, pageHead, shareBar } from './render.js';

// 연봉 구간별 실수령액 SEO 페이지 (/salary/<만원>) — 만원 단위
export const SALARY_BRACKETS = [2400, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 10000];

const won = n => `${Math.round(n).toLocaleString('ko-KR')}원`;
const manwonLabel = n => `${Number(n).toLocaleString('ko-KR')}만원`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// public/salary.js calcKorea와 동일한 한국 계산 (서버 렌더링용 복제).
// 기본 가정: 부양가족 본인 1인(dep=1), 비과세 월 20만원(nontaxMonthly=200000).
function krEarnedDeduction(gross) { // 근로소득공제 (한도 2,000만원)
  let d;
  if (gross <= 5e6) d = gross * 0.7;
  else if (gross <= 15e6) d = 3.5e6 + (gross - 5e6) * 0.4;
  else if (gross <= 45e6) d = 7.5e6 + (gross - 15e6) * 0.15;
  else if (gross <= 100e6) d = 12e6 + (gross - 45e6) * 0.05;
  else d = 14.75e6 + (gross - 100e6) * 0.02;
  return Math.min(d, 20e6);
}
function krIncomeTax(base) {
  const brackets = [[14e6, .06, 0], [50e6, .15, 840000], [88e6, .24, 6240000],
    [150e6, .35, 15360000], [300e6, .38, 37060000], [500e6, .40, 94060000],
    [1000e6, .42, 174060000], [Infinity, .45, 384060000]];
  for (const [limit, rate, deduct] of brackets)
    if (base <= limit) return Math.max(0, base * rate - deduct);
  return 0;
}
function krTaxCredit(gross, tax) { // 근로소득세액공제
  let credit = tax <= 1300000 ? tax * 0.55 : 715000 + (tax - 1300000) * 0.30;
  let cap;
  if (gross <= 33e6) cap = 740000;
  else if (gross <= 70e6) cap = Math.max(660000, 740000 - (gross - 33e6) * 0.008);
  else if (gross <= 120e6) cap = Math.max(500000, 660000 - (gross - 70e6) * 0.5);
  else cap = Math.max(200000, 500000 - (gross - 120e6) * 0.5);
  return Math.min(credit, cap);
}
function calcKorea(annual, dep = 1, nontaxMonthly = 200000) {
  const monthly = annual / 12;
  const taxableMonthly = Math.max(0, monthly - nontaxMonthly);
  // 2027년 국민연금 근로자 5.0%, 기준소득월액 41만~659만원
  const pensionBase = clamp(Math.floor(taxableMonthly / 1000) * 1000, 410000, 6590000);
  const pension = pensionBase * 0.05;
  // 건강보험 3.595%, 장기요양은 건강보험료 대비 비율(0.4997/3.595), 고용보험 0.9%
  const health = clamp(taxableMonthly * 0.03595, 10080, 4715790);
  const longterm = health * (0.004997 / 0.03595);
  const employment = taxableMonthly * 0.009;
  const insuranceMonthly = pension + health + longterm + employment;

  const gross = Math.max(0, annual - nontaxMonthly * 12); // 총급여액
  const earnedIncome = Math.max(0, gross - krEarnedDeduction(gross));
  const deductions = 1500000 * dep + insuranceMonthly * 12;
  const taxBase = Math.max(0, earnedIncome - deductions);
  const computed = krIncomeTax(taxBase);
  const incomeTaxAnnual = Math.max(0, computed - krTaxCredit(gross, computed));
  const localTaxAnnual = incomeTaxAnnual * 0.10;
  const taxMonthly = (incomeTaxAnnual + localTaxAnnual) / 12;

  return {
    monthly, pension, health, longterm, employment, insuranceMonthly,
    incomeTaxMonthly: incomeTaxAnnual / 12, localTaxMonthly: localTaxAnnual / 12, taxMonthly,
    takeHomeMonthly: monthly - insuranceMonthly - taxMonthly,
  };
}

const bracketChips = (current = null) => `<div class="topic-links">${SALARY_BRACKETS.map(n =>
  `<a class="chip" href="/salary/${n}"${n === current ? ' aria-current="page"' : ''}>연봉 ${esc(manwonLabel(n))}</a>`).join('')}</div>`;

export function salaryPage() {
  const body = `${pageHead('연봉 실수령액 계산기 — 한국·일본 비교',
    `<p class="page-lead">연봉을 넣으면 4대보험·세금을 뺀 월 실수령액을 한국과 일본으로 나란히 비교합니다.</p>
  <p>한국은 2027년 요율(국민연금 5.0%, 건강보험 3.595%, 장기요양, 고용보험 0.9%), 일본은 2026년(令和8年) 요율(健康保険 東京都, 厚生年金 9.15%, 雇用保険 0.50%, 子ども・子育て支援金 포함) 기준 <strong>추정치</strong>입니다. 입력값은 브라우저 안에서만 계산되며 저장되지 않습니다.</p>`)}
  <section class="panel detail">
  ${shareBar('/salary', `연봉 실수령액 계산기 — 한국·일본 비교 | ${SITE.name}`, '한국·일본 연봉 실수령액 비교 계산기 — 노무서치')}

  <div class="calc-grid">
    <label class="calc-field"><span>한국 연봉 (원)</span>
      <input id="sal-kr-annual" type="number" min="0" step="100000" inputmode="numeric" value="50000000"></label>
    <label class="calc-field"><span>일본 연봉 (엔, 円)</span>
      <input id="sal-jp-annual" type="number" min="0" step="100000" inputmode="numeric" value="5000000"></label>
    <label class="calc-field"><span>환율: 100엔 = ? 원 <span class="input-hint">2026-12-30 기준 약 819원, 직접 수정 가능</span></span>
      <input id="sal-fx" type="number" min="1" step="1" inputmode="decimal" value="819"></label>
    <label class="calc-field"><span>한국 부양가족 수 (본인 포함)</span>
      <input id="sal-kr-dep" type="number" min="1" max="10" inputmode="numeric" value="1"></label>
    <label class="calc-field"><span>한국 비과세 월액 (원) <span class="input-hint">식대 등, 연봉에 포함 가정</span></span>
      <input id="sal-kr-nontax" type="number" min="0" step="10000" inputmode="numeric" value="200000"></label>
    <label class="calc-field"><span>일본 연령</span>
      <select id="sal-jp-age"><option value="under40">40세 미만</option><option value="40to64">40~64세 (介護保険料 포함)</option></select></label>
  </div>
  <div class="calc-actions"><button type="button" class="btn calc-btn" id="sal-calc-btn">계산하기</button></div>
  <div class="calc-result" id="sal-result" aria-live="polite"></div>

  <h2>연봉 구간별 실수령액</h2>
  <p>자주 찾는 연봉 구간의 월 실수령액과 공제액 내역을 구간별로 정리했습니다. 부양가족 본인 1인, 비과세 월 20만원, 2027년 요율 기준 추정치입니다.</p>
  ${bracketChips()}

  <h2>계산 가정</h2>
  <ul class="index-list">
    <li><span><strong>공통</strong> — 연봉을 12개월로 나눈 월급 기준(상여금 별도 없음), 본인 1인 가구 기준. 실제 급여명세서는 회사별 수당·공제, 표준보수월액 등급, 연말정산에 따라 달라집니다.</span></li>
    <li><span><strong>한국 (2027년)</strong> — 국민연금 근로자 5.0%(기준소득월액 41만~659만원, 2027년 6월까지 확정), 건강보험 3.595%, 장기요양 건강보험료의 13.90%, 고용보험 0.9%. 소득세는 근로소득공제·기본공제(1인 150만원)·보험료공제·근로소득세액공제를 반영한 연간 결정세액 추정 + 지방소득세 10%를 12개월로 나눴습니다. 비과세 월액은 과세·보험 보수에서 제외했습니다.</span></li>
    <li><span><strong>일본 (2026년·令和8年)</strong> — 健康保険 東京都 근로자 4.925% + 子ども・子育て支援金 0.115%(40~64세는 介護保険 0.81% 추가), 厚生年金 9.15%(標準報酬月額 상한 65만엔), 雇用保険 0.50%. 所得税는 給与所得控除·基礎控除·社会保険料控除 반영 + 復興特別所得税 2.1%, 住民税는 소득할 10% + 균등할 등 연 5,000엔 추정(調整控除 미반영, 전년도 소득 기준 과세라 첫해에는 보통 없습니다).</span></li>
    <li><span><strong>환율</strong> — 기본값 100엔 = 819원은 2026-12-30 무렵 수준의 참고값입니다. 실제 환율로 바꿔 계산하세요.</span></li>
  </ul>

  <h2>공식 출처</h2>
  <ul class="index-list">
    <li><a href="https://ma.nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do" rel="noopener" target="_blank">국민연금공단 — 연도별 연금보험료율</a> <span>nps.or.kr</span></li>
    <li><a href="https://www.nhis.or.kr/nhis/minwon/wbhapa01000m01.do?mode=view&amp;articleNo=10946883" rel="noopener" target="_blank">국민건강보험공단 — 보험료율·상하한 안내</a> <span>nhis.or.kr</span></li>
    <li><a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875&amp;mi=2304" rel="noopener" target="_blank">국세청 — 근로소득공제·세액공제 안내</a> <span>nts.go.kr</span></li>
    <li><a href="https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08/index.html" rel="noopener" target="_blank">協会けんぽ — 令和8年度 健康保険料率 (東京都 9.85%)</a> <span>kyoukaikenpo.or.jp</span></li>
    <li><a href="https://www.nenkin.go.jp/service/kounen/hokenryo/hoshu/20150515-01.html" rel="noopener" target="_blank">日本年金機構 — 厚生年金保険料率 18.3%</a> <span>nenkin.go.jp</span></li>
    <li><a href="https://www.mhlw.go.jp/content/12600000/001672913.pdf" rel="noopener" target="_blank">厚生労働省 — 令和8年度 雇用保険料率</a> <span>mhlw.go.jp</span></li>
    <li><a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1410.htm" rel="noopener" target="_blank">国税庁 — 給与所得控除</a> <span>nta.go.jp</span></li>
    <li><a href="https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/150790_06.html" rel="noopener" target="_blank">総務省 — 個人住民税</a> <span>soumu.go.jp</span></li>
    <li><a href="https://ecos.bok.or.kr/" rel="noopener" target="_blank">한국은행 경제통계시스템 — 환율</a> <span>ecos.bok.or.kr</span></li>
  </ul>
  <p><a href="/calculators">통상임금·퇴직금·연차수당 계산하기 →</a> · <a href="/calculators#insurance">4대보험 계산하기 →</a> · <a href="/rates">2027년 최저임금·4대보험 요율 보기 →</a> · <a href="/compare">한일 노동법 비교 보기 →</a> · <a href="/today">오늘의 판례 →</a></p>
  <p class="disclaimer">이 계산 결과는 위 가정에 따른 <strong>추정치</strong>이며 세무·법률 자문이 아닙니다. 실제 실수령액은 수당 구성, 비과세 항목, 부양가족, 연말정산, 거주지(일본 건강보험료율은 도도부현별 상이)에 따라 달라집니다.</p>
  </section>
  <script src="/salary.js?v=20261230-salary" defer></script>`;
  return layout({
    title: `연봉 실수령액 계산기 — 한국·일본 연봉 비교 | ${SITE.name}`,
    description: '연봉 실수령액 계산기. 한국 연봉과 일본 연봉을 입력하면 4대보험·건강보험·후생연금·소득세를 뺀 월 실수령액을 환율 환산해 나란히 비교합니다. 2027년 한국 요율, 2026년 일본 요율 기준 추정치.',
    keywords: '연봉 실수령액 계산기, 월급 실수령액, 한국 일본 연봉 비교, 일본 연봉 실수령액, 4대보험 계산기, 세후 연봉',
    path: '/salary', body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: '한일 연봉 실수령액 비교 계산기',
      url: `${SITE.domain}/salary`, applicationCategory: 'FinanceApplication', inLanguage: 'ko-KR',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
    },
  });
}

// 연봉 구간별 실수령액 페이지 (/salary/<만원>) — SALARY_BRACKETS에 없는 구간은 null
export function salaryBracketPage(manwon) {
  const n = Number(manwon);
  if (!SALARY_BRACKETS.includes(n)) return null;

  const label = manwonLabel(n);
  const annual = n * 10000;
  const r = calcKorea(annual, 1, 200000);
  const deductionMonthly = r.monthly - r.takeHomeMonthly;
  const deductionRate = r.monthly > 0 ? (deductionMonthly / r.monthly * 100).toFixed(1) : '0.0';
  const idx = SALARY_BRACKETS.indexOf(n);
  const prev = idx > 0 ? SALARY_BRACKETS[idx - 1] : null;
  const next = idx < SALARY_BRACKETS.length - 1 ? SALARY_BRACKETS[idx + 1] : null;
  const title = `연봉 ${label} 실수령액 — 월급·공제액 | ${SITE.name}`;
  const description = `연봉 ${label} 실수령액은 월 ${won(r.takeHomeMonthly)}, 연 ${won(r.takeHomeMonthly * 12)}입니다. 세전 월급 ${won(r.monthly)}에서 국민연금·건강보험·장기요양·고용보험·소득세·지방소득세를 뺀 공제액 내역과 공제율 ${deductionRate}%를 2027년 요율, 부양가족 본인 1인, 비과세 월 20만원 기준으로 정리한 추정치입니다.`;

  const row = (name, value, strong = false) =>
    `<tr><th scope="row">${strong ? `<strong>${esc(name)}</strong>` : esc(name)}</th><td>${strong ? `<strong>${esc(value)}</strong>` : esc(value)}</td></tr>`;

  const body = `${pageHead(esc(`연봉 ${label} 실수령액 — 월급·공제액`),
    `<p class="page-lead">연봉 ${esc(label)}의 월 실수령액은 <strong>${esc(won(r.takeHomeMonthly))}</strong>, 연 실수령액은 <strong>${esc(won(r.takeHomeMonthly * 12))}</strong>입니다.</p>
  <p>세전 월급 ${esc(won(r.monthly))}에서 4대보험과 소득세·지방소득세로 월 ${esc(won(deductionMonthly))}이 공제되어 공제율은 <strong>${esc(deductionRate)}%</strong>입니다. 부양가족 본인 1인, 비과세 월 20만원, 2027년 요율 기준 <strong>추정치</strong>입니다.</p>`)}
  <section class="panel detail">
  ${shareBar(`/salary/${n}`, title, `연봉 ${label} 월 실수령액 ${won(r.takeHomeMonthly)} — 노무서치`)}

  <p class="calc-amount">월 실수령액 <strong>${esc(won(r.takeHomeMonthly))}</strong> · 연 실수령액 <strong>${esc(won(r.takeHomeMonthly * 12))}</strong> · 공제율 <strong>${esc(deductionRate)}%</strong></p>

  <h2>공제액 내역 (월 기준)</h2>
  <div class="table-wrap"><table class="rate-table">
    <thead><tr><th scope="col">항목</th><th scope="col">금액</th></tr></thead>
    <tbody>
      ${row('세전 월급', won(r.monthly))}
      ${row('국민연금', `-${won(r.pension)}`)}
      ${row('건강보험·장기요양', `-${won(r.health + r.longterm)}`)}
      ${row('고용보험', `-${won(r.employment)}`)}
      ${row('소득세·지방소득세', `-${won(r.taxMonthly)}`)}
      ${row('월 실수령액', won(r.takeHomeMonthly), true)}
      ${row('연 실수령액', won(r.takeHomeMonthly * 12), true)}
    </tbody>
  </table></div>
  <p class="calc-hint">건강보험 ${esc(won(r.health))} + 장기요양 ${esc(won(r.longterm))}, 소득세 ${esc(won(r.incomeTaxMonthly))} + 지방소득세 ${esc(won(r.localTaxMonthly))}을 합친 금액입니다. 각 항목은 반올림해 표시하므로 합계와 1원 단위 차이가 날 수 있습니다.</p>

  <h2>계산 가정</h2>
  <ul class="index-list">
    <li><span><strong>기준</strong> — 연봉 ${esc(label)}(${esc(won(annual))})을 12개월로 나눈 월급 기준(상여금 별도 없음), 부양가족 본인 1인, 비과세 월 20만원(식대 등, 연봉에 포함 가정)을 과세·보험 보수에서 제외했습니다.</span></li>
    <li><span><strong>2027년 요율</strong> — 국민연금 근로자 5.0%(기준소득월액 41만~659만원), 건강보험 3.595%, 장기요양 건강보험료의 13.90%, 고용보험 0.9%.</span></li>
    <li><span><strong>소득세 추정</strong> — 근로소득공제·기본공제(1인 150만원)·보험료공제·근로소득세액공제를 반영한 연간 결정세액 추정 + 지방소득세 10%를 12개월로 나눴습니다.</span></li>
    <li><span><strong>추정치</strong> — 실제 급여명세서는 회사별 수당·공제, 비과세 항목, 부양가족, 표준보수월액 등급, 연말정산에 따라 달라집니다.</span></li>
  </ul>
  <p>부양가족 수나 비과세액을 바꾸거나 일본 연봉과 비교하려면 <a href="/salary">연봉 실수령액 계산기에서 직접 계산하기 →</a></p>

  <h2>다른 연봉 구간</h2>
  ${prev !== null || next !== null ? `<p>${prev !== null ? `<a href="/salary/${prev}">← 연봉 ${esc(manwonLabel(prev))} 실수령액</a>` : ''}${prev !== null && next !== null ? ' · ' : ''}${next !== null ? `<a href="/salary/${next}">연봉 ${esc(manwonLabel(next))} 실수령액 →</a>` : ''}</p>` : ''}
  ${bracketChips(n)}

  <h2>공식 출처</h2>
  <ul class="index-list">
    <li><a href="https://ma.nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do" rel="noopener" target="_blank">국민연금공단 — 연도별 연금보험료율</a> <span>nps.or.kr</span></li>
    <li><a href="https://www.nhis.or.kr/nhis/minwon/wbhapa01000m01.do?mode=view&amp;articleNo=10946883" rel="noopener" target="_blank">국민건강보험공단 — 보험료율·상하한 안내</a> <span>nhis.or.kr</span></li>
    <li><a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875&amp;mi=2304" rel="noopener" target="_blank">국세청 — 근로소득공제·세액공제 안내</a> <span>nts.go.kr</span></li>
  </ul>
  <p><a href="/salary">연봉 실수령액 계산기 (한국·일본 비교) →</a> · <a href="/calculators">통상임금·퇴직금·연차수당 계산하기 →</a> · <a href="/rates">2027년 최저임금·4대보험 요율 보기 →</a></p>
  <p class="disclaimer">이 페이지의 금액은 위 가정에 따른 <strong>추정치</strong>이며 세무·법률 자문이 아닙니다. 실제 실수령액은 수당 구성, 비과세 항목, 부양가족, 연말정산에 따라 달라집니다.</p>
  </section>`;

  return layout({
    title,
    description,
    keywords: `연봉 ${label} 실수령액, 연봉 ${n} 실수령액, 월급 실수령액, 세후 연봉, 4대보험 공제액, 연봉 실수령액 계산기`,
    path: `/salary/${n}`, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebPage', name: title,
      description, url: `${SITE.domain}/salary/${n}`, inLanguage: 'ko-KR',
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
      about: { '@type': 'Thing', name: `연봉 ${label} 실수령액` },
    },
  });
}
