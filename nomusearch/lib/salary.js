// 한일 연봉·실수령액 비교 (/salary) — 2027년 한국 요율 + 2026년(令和8年) 일본 요율 기준 추정치
import { SITE, layout, pageHead, shareBar } from './render.js';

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
  <p><a href="/calculators">통상임금·퇴직금·연차수당 계산하기 →</a> · <a href="/rates">2027년 최저임금·4대보험 요율 보기 →</a> · <a href="/compare">한일 노동법 비교 보기 →</a></p>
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
