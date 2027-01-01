// 트래픽 도구 페이지: 계산기(/calculators), 최저임금·4대보험 요율(/rates), 근로계약서 체크리스트(/checklist)
import { SITE, layout, pageHead, shareBar, esc } from './render.js';

const DISCLAIMER = '<p class="disclaimer">이 계산 결과는 입력값을 기준으로 한 <strong>추정치</strong>이며 법률 자문이 아닙니다. 실제 금액은 임금 구성, 소정근로시간, 취업규칙·단체협약, 세금·보험료 공제에 따라 달라질 수 있습니다. 구체적인 판단은 공인노무사·변호사 등 전문가와 상담하시기 바랍니다. 입력한 값은 서버로 전송·저장되지 않습니다.</p>';

const calcButton = (key) => `<div class="calc-actions"><button type="button" class="btn calc-btn" data-calc-button="${key}">계산하기</button></div>`;

const field = (id, label, attrs = '', hint = '') => `
    <label class="calc-field"><span>${label}${hint ? ` <span class="input-hint">${hint}</span>` : ''}</span>
      <input id="${id}" ${attrs}></label>`;

export function calculatorsPage() {
  const menu = [
    ['ordinary-wage', '통상임금', '월급 구성항목으로 시간급 구하기'],
    ['average-wage', '평균임금', '최근 3개월 임금으로 1일 평균임금 구하기'],
    ['severance', '퇴직금', '평균임금과 재직기간으로 계산'],
    ['annual-leave', '연차수당', '미사용 연차 일수만큼 계산'],
    ['unemployment', '실업급여', '구직급여 1일 금액과 총액 추정'],
    ['weekly-holiday', '주휴수당', '시급과 주 소정근로시간으로 계산'],
    ['annual-leave-days', '연차 발생일', '입사일로 연차 발생일과 일수 계산'],
    ['insurance', '4대보험', '2027년 요율로 근로자·사업주 부담 계산'],
  ];
  const body = `${pageHead('노무 계산기 — 통상임금·평균임금·퇴직금·연차수당·연차 발생일·4대보험·실업급여·주휴수당',
    `<p class="page-lead">근로자도, 사용자도 — 자주 헷갈리는 금액을 바로 계산해 보세요.</p>
  <p>아래 목록에서 계산기를 고르면 해당 계산기만 표시됩니다. 통상임금·평균임금부터 퇴직금, 연차미사용수당, 연차 발생일·발생일수, 4대보험료, 실업급여(구직급여), 주휴수당까지 표준 산식으로 계산하고 계산 과정을 함께 보여줍니다. 입력값은 브라우저 안에서만 계산되며 저장되지 않습니다. 연봉에서 4대보험·세금을 뺀 실수령액은 <a href="/salary">한일 연봉 실수령액 비교 계산기</a>에서 확인하세요.</p>`)}
  <section class="panel detail">
  ${shareBar('/calculators', `노무 계산기 | ${SITE.name}`, '통상임금·평균임금·퇴직금·연차수당·연차 발생일·4대보험·실업급여·주휴수당 계산기 — 노무서치')}
  <nav class="calc-menu" aria-label="계산기 목록">${menu.map(([id, label, desc]) =>
    `<a class="calc-menu-item" href="#${id}" data-calc-tab="${id}"><strong>${label} 계산기</strong><span>${desc}</span></a>`).join('')}</nav>

  <section class="calc-panel" id="ordinary-wage" data-calc-panel aria-labelledby="ordinary-wage-title">
  <h2 id="ordinary-wage-title">통상임금 계산기</h2>
  <p>통상임금은 소정근로의 대가로 정기적·일률적으로 지급하기로 정한 임금입니다(근로기준법 시행령 제6조). 연장·야간·휴일 가산수당, 해고예고수당, 연차수당의 기준이 됩니다. 2024년 12월 19일 대법원 전원합의체 판결 이후에는 지급일 재직 조건이 붙은 정기상여금도 통상임금에 포함될 수 있습니다. 아래에 월급 구성항목 중 통상임금에 해당하는 항목만 입력하세요.</p>
  <div class="calc-grid">
    ${field('ord-base', '월 기본급 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 2500000"')}
    ${field('ord-fixed', '월 고정수당 합계 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 200000"', '직책·자격·근속수당 등')}
    ${field('ord-bonus', '연간 정기상여금 총액 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 3600000"', '월 환산해 더합니다')}
    ${field('ord-welfare', '월 정기 복리후생비 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 200000"', '식대 등 정기·일률 지급분')}
    ${field('ord-monthly-hours', '월 통상임금 산정 기준시간', 'type="number" min="1" inputmode="numeric" value="209"', '주 40시간이면 보통 209시간')}
    ${field('ord-daily-hours', '1일 소정근로시간', 'type="number" min="1" max="24" inputmode="numeric" value="8"')}
  </div>
  ${calcButton('ordinary')}
  <div class="calc-result" id="ord-result" aria-live="polite"></div>
  <p>연장·야간·휴일근로수당, 실적에 따라 달라지는 성과급, 실비변상 성격의 금액은 원칙적으로 통상임금에서 제외됩니다. 항목별 포함 여부는 명칭이 아니라 지급 조건과 운용 실태로 판단합니다.</p>
  <p><a href="/topic/ordinary-wage">통상임금 판례·질의회시 보기 →</a></p>
  </section>

  <section class="calc-panel" id="average-wage" data-calc-panel aria-labelledby="average-wage-title">
  <h2 id="average-wage-title">평균임금 계산기</h2>
  <p>1일 평균임금 = 산정사유 발생일 이전 3개월 임금 총액 ÷ 그 기간의 총일수(근로기준법 제2조 제1항 제6호). 퇴직금과 실업급여(기초일액)의 기준이 됩니다. 연간 단위로 지급되는 상여금과 연차미사용수당은 최근 1년 지급액의 3/12만 3개월 임금 총액에 가산합니다(고용노동부 안내 기준). 최근 3개월 임금 총액에는 기본급·수당뿐 아니라 그 기간에 받은 연장·야간수당 등 임금 전부를 넣으세요. 단, 상여금·연차수당을 3개월 총액에 이미 넣었다면 아래 가산 칸과 중복되지 않게 하세요.</p>
  <div class="calc-grid">
    ${field('avg-total3', '최근 3개월 임금 총액 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 9600000"')}
    ${field('avg-days3', '최근 3개월 총일수', 'type="number" min="1" inputmode="numeric" value="92"', '달력 일수')}
    ${field('avg-bonus', '최근 1년 상여금 총액 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 5200000"', '3/12 가산')}
    ${field('avg-annual', '최근 1년 연차미사용수당 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 600000"', '3/12 가산')}
    ${field('avg-ordinary-daily', '1일 통상임금 (원, 선택)', 'type="number" min="0" inputmode="numeric" placeholder="예: 114000"', '평균임금과 비교')}
  </div>
  ${calcButton('average')}
  <div class="calc-result" id="avg-result" aria-live="polite"></div>
  <p>평균임금이 통상임금보다 적으면 통상임금을 평균임금으로 봅니다(근로기준법 제2조 제2항). 육아휴직·출산전후휴가·업무상 요양 등 법령상 제외 기간이 최근 3개월에 있으면 그 기간과 그 기간의 임금을 빼고 계산해야 합니다.</p>
  <p><a href="/calculators#severance">이 평균임금으로 퇴직금 계산하기 →</a></p>
  </section>

  <section class="calc-panel" id="severance" data-calc-panel aria-labelledby="severance-title">

  <h2 id="severance-title">퇴직금 계산기</h2>
  <p>퇴직금 = 1일 평균임금 × 30 × 재직일수 ÷ 365. 계속근로기간 1년 이상, 1주 소정근로시간 15시간 이상인 근로자에게 발생합니다. 평균임금은 퇴직 전 3개월 임금 총액을 그 기간의 총일수로 나눈 금액입니다.</p>
  <div class="calc-grid">
    ${field('sev-start', '입사일', 'type="date"')}
    ${field('sev-end', '퇴직일', 'type="date"', '마지막 근무일 다음 날')}
    ${field('sev-avg', '1일 평균임금 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 100000"', '직접 입력 시 우선 적용')}
    ${field('sev-total3', '또는 최근 3개월 임금 총액 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 9200000"')}
    ${field('sev-days3', '최근 3개월 총일수', 'type="number" min="1" inputmode="numeric" value="92"')}
  </div>
  ${calcButton('severance')}
  <div class="calc-result" id="sev-result" aria-live="polite"></div>
  <p><a href="/topic/severance-pay">퇴직금 판례·질의회시 보기 →</a></p>

  </section>

  <section class="calc-panel" id="annual-leave" data-calc-panel aria-labelledby="annual-leave-title">
  <h2 id="annual-leave-title">연차수당 계산기</h2>
  <p>연차미사용수당 = 1일 통상임금 × 미사용 연차 일수. 1일 통상임금은 월 통상임금을 월 소정근로시간(주 40시간 기준 보통 209시간)으로 나눈 시간급에 1일 소정근로시간을 곱해 구합니다.</p>
  <div class="calc-grid">
    ${field('ann-monthly', '월 통상임금 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 3000000"')}
    ${field('ann-days', '미사용 연차 일수', 'type="number" min="0" step="0.5" inputmode="decimal" placeholder="예: 5"')}
    ${field('ann-monthly-hours', '월 소정근로시간', 'type="number" min="1" inputmode="numeric" value="209"')}
    ${field('ann-daily-hours', '1일 소정근로시간', 'type="number" min="1" max="24" inputmode="numeric" value="8"')}
    ${field('ann-years', '근속 연수 (참고)', 'type="number" min="0" inputmode="numeric" placeholder="예: 3"')}
    ${field('ann-months', '근속 개월 (1년 미만일 때)', 'type="number" min="0" max="11" inputmode="numeric" placeholder="예: 6"')}
  </div>
  ${calcButton('annual')}
  <div class="calc-result" id="ann-result" aria-live="polite"></div>
  <p><a href="/topic/annual-leave-pay">연차수당 판례·질의회시 보기 →</a></p>

  </section>

  <section class="calc-panel" id="unemployment" data-calc-panel aria-labelledby="unemployment-title">
  <h2 id="unemployment-title">실업급여 계산기</h2>
  <p>구직급여 1일 금액은 이직 전 평균임금(기초일액)의 60%를 원칙으로 하되, 연도별 상한액·하한액이 적용됩니다. 아래는 월 임금에서 기초일액을 근사한 <strong>간단 추정</strong>입니다. 소정급여일수는 이직일 연령과 피보험기간에 따라 120~270일입니다.</p>
  <div class="calc-grid">
    ${field('unemp-monthly', '이직 전 월 평균임금 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 3000000"')}
    ${field('unemp-years', '피보험기간 (년)', 'type="number" min="0" step="0.5" inputmode="decimal" placeholder="예: 3"')}
    <label class="calc-field"><span>이직일 연령</span>
      <select id="unemp-age"><option value="under50">50세 미만</option><option value="50">50세 이상 또는 장애인</option></select></label>
    ${field('unemp-hours', '1일 소정근로시간', 'type="number" min="1" max="8" inputmode="numeric" value="8"', '하한액 산정 기준')}
    <label class="calc-field"><span>이직 연도</span>
      <select id="unemp-year"><option value="2026">2026년</option><option value="2027">2027년</option></select></label>
  </div>
  ${calcButton('unemployment')}
  <div class="calc-result" id="unemp-result" aria-live="polite"></div>
  <p><a href="/rates">최저임금·4대보험 요율 확인하기 →</a></p>

  </section>

  <section class="calc-panel" id="weekly-holiday" data-calc-panel aria-labelledby="weekly-holiday-title">
  <h2 id="weekly-holiday-title">주휴수당 계산기</h2>
  <p>1주 소정근로시간이 15시간 이상이고 소정근로일을 개근하면 유급 주휴일이 발생합니다. 주휴시간 = (1주 소정근로시간 ÷ 40) × 8시간(최대 8시간)이며, 주휴수당 = 시급 × 주휴시간입니다.</p>
  <div class="calc-grid">
    ${field('week-wage', '시급 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 10700"', '2027년 최저임금 10,700원')}
    ${field('week-hours', '1주 소정근로시간', 'type="number" min="0" max="52" step="0.5" inputmode="decimal" placeholder="예: 40"')}
  </div>
  ${calcButton('weekly')}
  <div class="calc-result" id="week-result" aria-live="polite"></div>
  <p><a href="/topic/weekly-holiday-pay">주휴수당 판례·질의회시 보기 →</a> · <a href="/topic/minimum-wage">최저임금 판례·질의회시 보기 →</a></p>
  </section>


  <section class="calc-panel" id="annual-leave-days" data-calc-panel aria-labelledby="annual-leave-days-title">
  <h2 id="annual-leave-days-title">연차 발생일·발생일수 계산기</h2>
  <p>연차유급휴가는 입사일 기준으로 발생합니다(근로기준법 제60조). 1년 미만은 1개월 개근할 때마다 1일(최대 11일), 1년 이상은 전년 출근율 80% 이상일 때 15일이 발생하고, 3년 이상부터 2년마다 1일씩 가산되어 최대 25일입니다. 발생일로부터 1년 안에 사용하지 않으면 소멸하는 것이 원칙입니다(미사용수당 정산은 사용촉진 절차 등에 따라 달라집니다). 회계연도(1월 1일) 기준으로 운영하는 사업장은 비례 부여 방식이 다를 수 있습니다.</p>
  <div class="calc-grid">
    ${field('ald-start', '입사일', 'type="date"')}
    ${field('ald-base', '기준일', 'type="date"', '비우면 오늘')}
    <label class="calc-field"><span>전년 출근율 80% 이상인가요</span>
      <select id="ald-attend"><option value="yes">예 (80% 이상)</option><option value="no">아니오 (80% 미만)</option></select></label>
  </div>
  ${calcButton('annualDays')}
  <div class="calc-result" id="ald-result" aria-live="polite"></div>
  <p><a href="/calculators#annual-leave">미사용 연차수당 계산하기 →</a> · <a href="/topic/annual-leave-pay">연차수당 판례·질의회시 보기 →</a></p>
  </section>

  <section class="calc-panel" id="insurance" data-calc-panel aria-labelledby="insurance-title">
  <h2 id="insurance-title">4대보험 계산기 (2027년 요율)</h2>
  <p>월 보수월액을 입력하면 국민연금·건강보험·장기요양보험·고용보험·산재보험의 근로자 부담분과 사업주 부담분을 나눠 계산합니다. 2027년 요율 기준: 국민연금 10.0%(근로자·사업주 각 5.0%), 건강보험 7.19%(각 3.595%), 장기요양보험 건강보험료의 13.90%, 고용보험 실업급여 1.8%(각 0.9%). 고용안정·직업능력개발과 산재보험은 사업주만 부담하며 사업 규모·업종에 따라 다릅니다. 국민연금·건강보험은 기준소득월액 상·하한이 적용될 수 있어 실제 고지액과 다를 수 있습니다.</p>
  <div class="calc-grid">
    ${field('ins-wage', '월 보수월액 (원)', 'type="number" min="0" inputmode="numeric" placeholder="예: 3000000"', '비과세 제외 과세 보수')}
    <label class="calc-field"><span>고용안정·직업능력개발 요율 (사업주)</span>
      <select id="ins-employ-extra"><option value="0.25">0.25% (150인 미만)</option><option value="0.45">0.45% (150인 이상 우선지원대상)</option><option value="0.65">0.65% (150~1,000인 미만)</option><option value="0.85">0.85% (1,000인 이상·국가 등)</option></select></label>
    ${field('ins-accident', '산재보험 요율 (%)', 'type="number" min="0" step="0.01" inputmode="decimal" value="1.47"', '2026년 전 업종 평균 1.47%, 업종별 상이')}
  </div>
  ${calcButton('insurance')}
  <div class="calc-result" id="ins-result" aria-live="polite"></div>
  <p><a href="/rates">2027년 최저임금·4대보험 요율표 보기 →</a> · <a href="/salary">연봉 실수령액 계산하기 →</a></p>
  </section>

  ${DISCLAIMER}
  </section>
  <script src="/calculators.js?v=20270101-calc8" defer></script>`;
  return layout({
    title: `통상임금·평균임금·퇴직금·연차수당·연차 발생일·4대보험·실업급여·주휴수당 계산기 | ${SITE.name}`,
    description: '통상임금 계산기, 평균임금 계산기, 퇴직금 계산기, 연차미사용수당 계산기, 연차 발생일·발생일수 계산기, 4대보험 계산기(2027년 요율), 실업급여(구직급여) 계산기, 주휴수당 계산기. 월급 구성항목과 최근 3개월 임금을 입력하면 시간급 통상임금과 1일 평균임금부터 계산 과정과 함께 예상 금액을 보여줍니다.',
    keywords: '통상임금 계산기, 평균임금 계산기, 퇴직금 계산기, 연차수당 계산기, 연차미사용수당, 연차 발생일 계산기, 연차 발생일수, 4대보험 계산기, 국민연금 계산, 건강보험료 계산, 실업급여 계산기, 구직급여, 주휴수당 계산기, 통상시급, 1일 평균임금',
    path: '/calculators', body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: '노무 계산기',
      url: `${SITE.domain}/calculators`, applicationCategory: 'FinanceApplication', inLanguage: 'ko-KR',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
    },
  });
}

const rateRow = (name, total, worker, employer, note = '') =>
  `<tr><th scope="row">${name}</th><td>${total}</td><td>${worker}</td><td>${employer}</td><td>${note}</td></tr>`;

export function ratesPage() {
  const body = `${pageHead('2027년 최저임금·4대보험 요율',
    `<p class="page-lead">기준 연도: 2027년 (고용·산재보험은 2026년 확정 기준 병기)</p>
  <p>최저임금과 4대보험 요율은 매년 정부 고시·법령 개정으로 바뀝니다. 이 페이지는 <strong>매년 새 고시가 확정되면 자동으로 반영</strong>되도록 운영하며, 각 항목마다 기준 연도를 명시합니다. 최종 확인일: 2026년 12월 28일.</p>`)}
  <section class="panel detail">
  ${shareBar('/rates', `2027년 최저임금·4대보험 요율 | ${SITE.name}`, '2027년 최저임금 시간급 10,700원, 4대보험 요율 정리 — 노무서치')}

  <h2>2027년 최저임금</h2>
  <div class="table-wrap"><table class="rate-table">
    <thead><tr><th scope="col">구분</th><th scope="col">2027년</th><th scope="col">2026년</th><th scope="col">기준</th></tr></thead>
    <tbody>
      <tr><th scope="row">시간급</th><td><strong>10,700원</strong></td><td>10,320원</td><td>업종 구분 없이 전 사업장 동일</td></tr>
      <tr><th scope="row">일급</th><td>85,600원</td><td>82,560원</td><td>1일 8시간 기준</td></tr>
      <tr><th scope="row">월 환산액</th><td><strong>2,236,300원</strong></td><td>2,156,880원</td><td>주 40시간, 월 209시간(유급 주휴 포함)</td></tr>
      <tr><th scope="row">수습 감액 시간급</th><td>9,630원</td><td>9,288원</td><td>요건 충족 시 최저임금의 90%, 수습 시작 후 3개월 이내</td></tr>
    </tbody>
  </table></div>
  <p>2027년 최저임금은 고용노동부 고시 제2026-60호로 결정되어 2027년 1월 1일부터 12월 31일까지 적용됩니다. 수습 감액은 1년 이상 근로계약, 단순노무 직종이 아닐 것 등 요건을 모두 갖춘 경우에만 가능합니다.</p>
  <p><a href="/topic/minimum-wage">최저임금 판례·질의회시 보기 →</a> · <a href="/calculators#weekly-holiday">주휴수당 계산하기 →</a></p>

  <h2>2027년 4대보험 요율 (직장가입자 기준)</h2>
  <div class="table-wrap"><table class="rate-table">
    <thead><tr><th scope="col">항목</th><th scope="col">전체 요율</th><th scope="col">근로자</th><th scope="col">사업주</th><th scope="col">비고 (기준 연도)</th></tr></thead>
    <tbody>
      ${rateRow('국민연금', '10.0%', '5.0%', '5.0%', '2027년. 기준소득월액 기준, 2026년 9.5%에서 인상')}
      ${rateRow('건강보험', '7.19%', '3.595%', '3.595%', '2027년 동결. 보수월액 기준')}
      ${rateRow('장기요양보험', '0.9994%', '0.4997%', '0.4997%', '2027년. 건강보험료의 13.90%')}
      ${rateRow('고용보험 (실업급여)', '1.8%', '0.9%', '0.9%', '2026년 확정 기준. 2027년 요율 고시 확인 필요')}
      ${rateRow('고용보험 (고용안정·직업능력개발)', '0.25~0.85%', '없음', '0.25~0.85%', '2026년 확정 기준. 사업 규모별, 사업주만 부담')}
      ${rateRow('산재보험', '업종별 상이', '없음', '전액', '2026년 전 업종 평균 1.47%. 사업주만 부담')}
    </tbody>
  </table></div>
  <p><a href="/calculators#insurance">월 보수로 4대보험료 계산하기 →</a></p>
  <p>국민연금은 2026년 9.5%에서 매년 0.5%p씩 올라 2033년 13%가 되는 단계적 인상이 법으로 정해져 있어, 2027년 10.0%가 확정되어 있습니다. 건강보험료율 7.19%는 2027년 동결, 장기요양보험료율은 0.9994%로 인상되었습니다. 고용·산재보험 요율은 매년 말 고시되므로, 2027년 고시가 확인되는 대로 이 페이지에 자동 반영합니다.</p>

  <h2>실업급여 상·하한액 참고</h2>
  <div class="table-wrap"><table class="rate-table">
    <thead><tr><th scope="col">구분</th><th scope="col">2026년 이직자</th><th scope="col">2027년 이직자</th><th scope="col">기준</th></tr></thead>
    <tbody>
      <tr><th scope="row">1일 상한액</th><td>68,100원</td><td>개정 논의 중</td><td>기초일액 상한 113,500원 × 60% (2026년)</td></tr>
      <tr><th scope="row">1일 하한액 (8시간)</th><td>66,048원</td><td>68,480원</td><td>최저임금 시간급 × 80% × 1일 소정근로시간</td></tr>
    </tbody>
  </table></div>
  <p>2027년 하한액이 현행 상한액을 넘어 상한 개정이 논의되고 있어, 실제 지급액은 이직 시점 고용센터 안내를 확인하시기 바랍니다. <a href="/calculators#unemployment">실업급여 계산하기 →</a></p>

  <h2>공식 출처</h2>
  <ul class="index-list">
    <li><a href="https://moel.go.kr/news/enews/report/enewsView.do?news_seq=19744" rel="noopener" target="_blank">고용노동부 — 2027년도 적용 최저임금 시간급 10,700원 결정·고시</a></li>
    <li><a href="https://ma.nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do" rel="noopener" target="_blank">국민연금공단 — 연도별 연금보험료율 (2027년 10.0%)</a></li>
    <li><a href="https://www.nhis.or.kr/_custom/nhis/_common/board/index/24.do?mode=view&amp;articleNo=11015744&amp;article.offset=610&amp;articleLimit=10" rel="noopener" target="_blank">국민건강보험공단 — 2027년도 건강·장기요양 보험료율 안내</a></li>
    <li><a href="https://www.4insure.or.kr/ptl/totalinfo/tab01/page05.html" rel="noopener" target="_blank">4대사회보험 정보연계센터 — 고용·산재보험 요율 안내</a></li>
  </ul>
  <p class="disclaimer">요율과 금액은 고시·법령 개정에 따라 바뀔 수 있습니다. 매년 새 고시가 확정되면 이 페이지에 자동 반영하되, 급여 계산 전에는 위 공식 출처에서 최신 기준을 한 번 더 확인하시기 바랍니다. 본 페이지는 일반 정보이며 법률·세무 자문이 아닙니다.</p>
  </section>`;
  return layout({
    title: `2027년 최저임금 10,700원·4대보험 요율 | ${SITE.name}`,
    description: '2027년 최저임금 시간급 10,700원, 월 환산액 2,236,300원. 국민연금 10.0%, 건강보험 7.19%, 장기요양 0.9994% 등 2027년 4대보험 요율과 근로자·사업주 부담을 공식 출처와 함께 정리했습니다.',
    keywords: '2027년 최저임금, 최저임금 시급, 4대보험 요율, 국민연금 요율, 건강보험료율, 장기요양보험료율, 고용보험 요율, 산재보험 요율',
    path: '/rates', body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: '2027년 최저임금·4대보험 요율',
      dateModified: '2026-12-28', inLanguage: 'ko-KR',
      author: { '@type': 'Organization', name: SITE.name },
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
    },
  });
}

const CHECKLIST = [
  ['기본 사항', [
    ['근로계약서를 서면(또는 전자문서)으로 작성하고 근로자에게 교부했는가', '근로기준법 제17조. 임금 구성항목·계산방법·지급방법, 소정근로시간, 휴일, 연차유급휴가는 서면 명시·교부 의무 사항입니다.'],
    ['근로계약 기간과 근무 장소·업무 내용이 적혀 있는가', '기간제라면 계약 기간과 갱신·정규직 전환 관련 조건을 함께 확인하세요.'],
    ['수습기간이 있다면 기간과 임금 감액 조건이 적혀 있는가', '수습 감액은 1년 이상 계약 등 요건을 갖춘 경우에만, 시작 후 3개월 이내 90%까지 가능합니다.'],
  ]],
  ['임금', [
    ['임금 구성항목(기본급·수당)과 계산방법, 지급일·지급방법이 적혀 있는가', '포괄임금제라면 고정 연장·야간·휴일근로수당의 시간수와 금액이 구분되어 있는지 확인하세요.'],
    ['최저임금 이상으로 정해져 있는가', '2027년 최저임금 시간급 10,700원, 주 40시간 월 환산 2,236,300원. 산입범위에 들어가는 임금인지 확인하세요.'],
    ['연장·야간·휴일근로 가산수당(50% 이상) 지급 기준이 있는가', '상시근로자 5인 이상 사업장은 가산수당 규정이 적용됩니다.'],
    ['상여금·성과급의 지급 조건과 재직자 요건이 적혀 있는가', '지급일 재직 요건은 퇴직 시 지급 여부에 영향을 줄 수 있어 문구를 확인하세요.'],
  ]],
  ['근로시간·휴일·휴가', [
    ['소정근로시간과 시업·종업 시각, 휴게시간이 적혀 있는가', '휴게시간은 근로시간 4시간에 30분, 8시간에 1시간 이상이어야 합니다.'],
    ['주휴일과 휴일(공휴일) 적용 방식이 적혀 있는가', '1주 소정근로시간 15시간 이상 개근 시 유급 주휴일이 발생합니다.'],
    ['연차유급휴가의 발생·사용·미사용수당 정산 방식이 적혀 있는가', '연차 사용촉진 절차를 거쳤는지에 따라 미사용수당 지급 여부가 달라질 수 있습니다.'],
    ['유연근무제(탄력·선택근로 등)를 쓴다면 도입 요건과 정산 기간이 있는가', '근로자대표와의 서면합의 등 도입 절차를 확인하세요.'],
  ]],
  ['퇴직·해고·징계', [
    ['퇴직금 또는 퇴직연금 제도가 적혀 있는가', '계속근로 1년 이상, 주 15시간 이상이면 퇴직급여가 발생합니다. 퇴직연금이라면 DB형·DC형 구분을 확인하세요.'],
    ['해고예고와 징계 절차가 취업규칙과 맞게 안내되어 있는가', '해고는 정당한 이유와 서면 통지가 필요하고, 원칙적으로 30일 전 예고 또는 해고예고수당이 필요합니다.'],
    ['경업금지·비밀유지 조항이 있다면 기간·범위·대가(보상)가 적혀 있는가', '과도한 경업금지는 효력이 제한될 수 있어 기간과 범위를 확인하세요.'],
    ['손해배상 예정이나 위약금 조항이 있지 않은가', '근로기준법 제20조는 근로계약 불이행에 대한 위약금·손해배상액 예정 계약을 금지합니다.'],
  ]],
  ['4대보험·기타', [
    ['4대보험 가입 여부와 보험료 부담 방식이 안내되어 있는가', '국민연금·건강보험·고용보험은 근로자와 사업주가 나누어 부담하고, 산재보험은 사업주가 전액 부담합니다.'],
    ['취업규칙을 확인할 수 있는 방법이 안내되어 있는가', '상시근로자 10인 이상 사업장은 취업규칙 작성·신고와 근로자 의견 청취가 필요합니다.'],
    ['개인정보 수집·이용 동의 범위가 업무에 필요한 수준인가', '민감정보·고유식별정보는 별도 동의가 필요한 경우가 있어 동의서를 구분해 확인하세요.'],
    ['계약서 사본을 근로자가 보관하고 있는가', '서명·날인한 계약서 사본을 사진이나 파일로도 보관해 두세요.'],
  ]],
];

export function checklistPage() {
  const groups = CHECKLIST.map(([title, items]) => `
  <div class="checklist-group">
    <h2>${esc(title)}</h2>
    <ul class="checklist">
      ${items.map(([label, note]) => `<li class="checklist-item"><label><input type="checkbox"> <span class="checklist-label">${esc(label)}</span></label><p class="checklist-note">${esc(note)}</p></li>`).join('')}
    </ul>
  </div>`).join('');
  const body = `${pageHead('근로계약서 체크리스트',
    `<p class="page-lead">근로자도, 사용자도 — 서명 전에 한 번씩 확인하세요.</p>
  <p>임금, 근로시간, 휴일·휴가, 퇴직, 4대보험까지 근로계약서에서 놓치기 쉬운 항목을 모았습니다. 체크한 상태 그대로 인쇄하거나 텍스트 파일로 내려받을 수 있습니다.</p>`)}
  <section class="panel detail">
  ${shareBar('/checklist', `근로계약서 체크리스트 | ${SITE.name}`, '서명 전 확인하는 근로계약서 체크리스트 — 노무서치')}
  <div class="checklist-actions">
    <button type="button" class="btn" id="checklist-print">인쇄하기</button>
    <button type="button" class="chip" id="checklist-download">텍스트로 다운로드</button>
  </div>
  ${groups}
  <p><a href="/calculators">퇴직금·연차수당·주휴수당 계산하기 →</a> · <a href="/rates">2027년 최저임금·4대보험 요율 보기 →</a></p>
  <p class="disclaimer">본 체크리스트는 일반 정보이며 법률 자문이 아닙니다. 계약 조항의 효력과 구체적인 판단은 공인노무사·변호사 등 전문가와 상담하시기 바랍니다.</p>
  </section>
  <script src="/checklist.js?v=20261228-tools" defer></script>`;
  return layout({
    title: `근로계약서 체크리스트 — 서명 전 확인 항목 | ${SITE.name}`,
    description: '근로계약서 체크리스트. 임금 구성·최저임금·소정근로시간·주휴일·연차·퇴직금·해고예고·4대보험 등 서명 전 확인 항목을 인쇄하거나 텍스트로 내려받을 수 있습니다.',
    keywords: '근로계약서 체크리스트, 근로계약서 확인, 근로계약서 작성, 표준근로계약서, 임금 구성항목, 소정근로시간',
    path: '/checklist', body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: '근로계약서 체크리스트',
      inLanguage: 'ko-KR', author: { '@type': 'Organization', name: SITE.name },
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
    },
  });
}
