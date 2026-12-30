// 한일 연봉 실수령액 비교 계산 (클라이언트 전용, 입력값 저장 없음)
// 한국 2027년 요율 / 일본 2026년(令和8年) 요율 기준 추정치. 가정은 /salary 페이지 참조.
(function () {
  const $ = id => document.getElementById(id);
  const num = id => Math.max(0, Number($(id).value) || 0);
  const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
  const yen = n => Math.round(n).toLocaleString('ko-KR') + '엔';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // --- 한국 ---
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
  function calcKorea(annual, dep, nontaxMonthly) {
    const monthly = annual / 12;
    const taxableMonthly = Math.max(0, monthly - nontaxMonthly);
    const pensionBase = clamp(Math.floor(taxableMonthly / 1000) * 1000, 410000, 6590000);
    const pension = pensionBase * 0.05;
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

  // --- 일본 ---
  function jpEmploymentDeduction(income) { // 給与所得控除 (令和8年分)
    if (income <= 2200000) return 740000;
    if (income <= 3600000) return income * 0.30 + 80000;
    if (income <= 6600000) return income * 0.20 + 440000;
    if (income <= 8500000) return income * 0.10 + 1100000;
    return 1950000;
  }
  function jpBasicDeduction(totalIncome) { // 基礎控除 (令和8・9年分, 간이)
    if (totalIncome <= 4890000) return 1040000;
    if (totalIncome <= 6550000) return 670000;
    if (totalIncome <= 23500000) return 620000;
    return 0;
  }
  function jpIncomeTax(base) {
    const brackets = [[1949000, .05, 0], [3299000, .10, 97500], [6949000, .20, 427500],
      [8999000, .23, 636000], [17999000, .33, 1536000], [39999000, .40, 2796000],
      [Infinity, .45, 4796000]];
    const b = Math.floor(base / 1000) * 1000;
    for (const [limit, rate, deduct] of brackets)
      if (b <= limit) return Math.max(0, b * rate - deduct);
    return 0;
  }
  function calcJapan(annual, age40) {
    const monthly = annual / 12;
    const healthRate = 0.04925 + 0.00115 + (age40 ? 0.0081 : 0); // 健康保険+支援金(+介護)
    const health = Math.min(monthly, 1390000) * healthRate;
    const pension = Math.min(monthly, 650000) * 0.0915;
    const employment = monthly * 0.005;
    const socialMonthly = health + pension + employment;
    const socialAnnual = socialMonthly * 12;

    const totalIncome = Math.max(0, annual - jpEmploymentDeduction(annual));
    const taxBase = Math.max(0, totalIncome - jpBasicDeduction(totalIncome) - socialAnnual);
    const incomeTaxAnnual = jpIncomeTax(taxBase) * 1.021; // 復興特別所得税 2.1%
    const residentBase = Math.max(0, totalIncome - 430000 - socialAnnual);
    const residentAnnual = residentBase * 0.10 + 5000;
    const taxMonthly = (incomeTaxAnnual + residentAnnual) / 12;

    return {
      monthly, health, pension, employment, socialMonthly,
      incomeTaxMonthly: incomeTaxAnnual / 12, residentMonthly: residentAnnual / 12, taxMonthly,
      takeHomeMonthly: monthly - socialMonthly - taxMonthly,
    };
  }

  function row(label, kr, jp) {
    return `<tr><th scope="row">${label}</th><td>${kr}</td><td>${jp}</td></tr>`;
  }

  function calculate() {
    const krAnnual = num('sal-kr-annual');
    const jpAnnual = num('sal-jp-annual');
    const fx100 = Math.max(1, num('sal-fx') || 819); // 100엔 = fx100원
    const fx = fx100 / 100;
    const dep = clamp(Math.round(num('sal-kr-dep') || 1), 1, 10);
    const nontax = num('sal-kr-nontax');
    const age40 = $('sal-jp-age').value === '40to64';
    const kr = calcKorea(krAnnual, dep, nontax);
    const jp = calcJapan(jpAnnual, age40);
    const jpTakeHomeKrw = jp.takeHomeMonthly * fx;
    const diff = jpTakeHomeKrw - kr.takeHomeMonthly;
    const pct = (part, whole) => whole > 0 ? (part / whole * 100).toFixed(1) + '%' : '-';

    $('sal-result').innerHTML = `
    <p class="calc-amount">월 실수령액 — 한국 <strong>${won(kr.takeHomeMonthly)}</strong> · 일본 <strong>${yen(jp.takeHomeMonthly)}</strong> (약 ${won(jpTakeHomeKrw)})</p>
    <p class="calc-hint">환율 100엔 = ${fx100.toLocaleString('ko-KR')}원 기준, 일본 실수령액이 한국보다 월 ${diff >= 0 ? won(diff) + ' 많습니다' : won(-diff) + ' 적습니다'}. 공제율은 한국 ${pct(kr.monthly - kr.takeHomeMonthly, kr.monthly)}, 일본 ${pct(jp.monthly - jp.takeHomeMonthly, jp.monthly)}입니다.</p>
    <div class="table-wrap"><table class="rate-table">
      <thead><tr><th scope="col">월 기준</th><th scope="col">한국</th><th scope="col">일본</th></tr></thead>
      <tbody>
        ${row('세전 월급', won(kr.monthly), `${yen(jp.monthly)}<br><span class="input-hint">약 ${won(jp.monthly * fx)}</span>`)}
        ${row('국민연금 / 厚生年金', '-' + won(kr.pension), '-' + yen(jp.pension))}
        ${row('건강보험·장기요양 / 健康保険', '-' + won(kr.health + kr.longterm), '-' + yen(jp.health))}
        ${row('고용보험 / 雇用保険', '-' + won(kr.employment), '-' + yen(jp.employment))}
        ${row('소득세·지방세 / 所得税·住民税', '-' + won(kr.taxMonthly), '-' + yen(jp.taxMonthly))}
        ${row('<strong>월 실수령액</strong>', `<strong>${won(kr.takeHomeMonthly)}</strong>`, `<strong>${yen(jp.takeHomeMonthly)}</strong><br><span class="input-hint">약 ${won(jpTakeHomeKrw)}</span>`)}
        ${row('연 실수령액', won(kr.takeHomeMonthly * 12), `${yen(jp.takeHomeMonthly * 12)}<br><span class="input-hint">약 ${won(jpTakeHomeKrw * 12)}</span>`)}
      </tbody>
    </table></div>
    <p class="calc-hint">추정치입니다. 가정과 공식 출처는 아래를 확인하세요.</p>`;
  }

  $('sal-calc-btn').addEventListener('click', calculate);
  calculate();
})();
