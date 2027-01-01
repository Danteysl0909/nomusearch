// 노무 계산기 — 클라이언트 계산만 수행, 입력값은 서버로 전송·저장되지 않는다.
// 순수 계산 함수는 Node 테스트에서도 불러 쓸 수 있게 분리한다.
(function () {
  'use strict';
  var won = function (n) { return Math.round(n).toLocaleString('ko-KR') + '원'; };
  var num = function (n, d) { return Number(n).toLocaleString('ko-KR', { maximumFractionDigits: d == null ? 0 : d }); };

  // 통상임금: 월 환산 통상임금(기본급+고정수당+정기상여금÷12+정기 복리후생비) ÷ 월 산정 기준시간 = 시간급
  function ordinaryWage(base, fixedAllowances, annualBonus, welfare, monthlyHours, dailyHours) {
    var bonusMonthly = (annualBonus || 0) / 12;
    var monthly = (base || 0) + (fixedAllowances || 0) + bonusMonthly + (welfare || 0);
    if (!(monthly > 0) || !(monthlyHours > 0)) return null;
    var hourly = monthly / monthlyHours;
    return { monthly: monthly, bonusMonthly: bonusMonthly, hourly: hourly, daily: hourly * (dailyHours || 8) };
  }
  // 평균임금: (최근 3개월 임금 총액 + 최근 1년 상여금×3/12 + 최근 1년 연차미사용수당×3/12) ÷ 3개월 총일수
  // 평균임금이 통상임금보다 적으면 통상임금을 평균임금으로 본다 (근로기준법 제2조 제2항)
  function averageWage(total3, days3, annualBonus, annualLeavePayYear, ordinaryDaily) {
    if (!(total3 > 0) || !(days3 > 0)) return null;
    var bonusAdd = (annualBonus || 0) * 3 / 12;
    var annualAdd = (annualLeavePayYear || 0) * 3 / 12;
    var total = total3 + bonusAdd + annualAdd;
    var daily = total / days3;
    var applied = Math.max(daily, ordinaryDaily || 0);
    return { bonusAdd: bonusAdd, annualAdd: annualAdd, total: total, daily: daily, applied: applied, usedOrdinary: applied > daily };
  }
  // 퇴직금 = 1일 평균임금 × 30 × 재직일수 ÷ 365 (근로자퇴직급여 보장법 제8조)
  function severance(avgDailyWage, serviceDays) {
    if (!(avgDailyWage > 0) || !(serviceDays > 0)) return null;
    return { amount: avgDailyWage * 30 * serviceDays / 365, eligible: serviceDays >= 365 };
  }
  // 연차미사용수당 = 1일 통상임금 × 미사용 일수. 1일 통상임금 = 월 통상임금 ÷ 월 소정근로시간 × 1일 소정근로시간
  function annualLeavePay(monthlyOrdinaryWage, monthlyHours, dailyHours, unusedDays) {
    if (!(monthlyOrdinaryWage > 0) || !(monthlyHours > 0) || !(dailyHours > 0) || !(unusedDays >= 0)) return null;
    var daily = monthlyOrdinaryWage / monthlyHours * dailyHours;
    return { dailyWage: daily, amount: daily * unusedDays };
  }
  // 연차 발생일수 (근로기준법 제60조): 1년 미만 월 1일, 1년 이상 15일 + 2년마다 1일 가산(최대 25일)
  function annualLeaveDays(years, months) {
    if (years < 1) return Math.min(11, Math.max(0, months || 0));
    return Math.min(25, 15 + Math.floor((years - 1) / 2));
  }
  // 주휴수당: 1주 소정근로시간 15시간 이상 개근 시, 주휴시간 = (주 소정근로시간 ÷ 40) × 8 (상한 8시간)
  function weeklyHolidayPay(hourlyWage, weeklyHours) {
    if (!(hourlyWage > 0) || !(weeklyHours > 0)) return null;
    if (weeklyHours < 15) return { eligible: false, holidayHours: 0, amount: 0, monthly: 0 };
    var holidayHours = Math.min(weeklyHours, 40) / 40 * 8;
    var amount = hourlyWage * holidayHours;
    return { eligible: true, holidayHours: holidayHours, amount: amount, monthly: amount * 365 / 7 / 12 };
  }
  // 실업급여(구직급여) 추정: 기초일액(평균임금 일액)의 60%, 상·하한 적용. 소정급여일수는 연령·피보험기간 표.
  var UNEMPLOYMENT = {
    2026: { minWage: 10320, cap: 68100 },
    // 2027년 하한(10,700×80%×8=68,480원)이 현행 상한(68,100원)을 넘어, 상한 개정 전까지 하한이 보장된다.
    2027: { minWage: 10700, cap: 68100 }
  };
  function benefitDays(age50OrDisabled, insuredYears) {
    var table = age50OrDisabled ? [120, 180, 210, 240, 270] : [120, 150, 180, 210, 240];
    var idx = insuredYears < 1 ? 0 : insuredYears < 3 ? 1 : insuredYears < 5 ? 2 : insuredYears < 10 ? 3 : 4;
    return table[idx];
  }
  function unemployment(monthlyWage, dailyHours, age50OrDisabled, insuredYears, year) {
    var rule = UNEMPLOYMENT[year] || UNEMPLOYMENT[2026];
    if (!(monthlyWage > 0)) return null;
    var hours = Math.min(8, Math.max(4, dailyHours || 8));
    var baseDaily = monthlyWage * 12 / 365; // 월 임금에서 평균임금 일액 근사
    var raw = baseDaily * 0.6;
    var floor = rule.minWage * 0.8 * hours;
    var cap = Math.max(rule.cap, floor);
    var daily = Math.min(cap, Math.max(floor, raw));
    var days = benefitDays(age50OrDisabled, insuredYears);
    return { baseDaily: baseDaily, raw: raw, floor: floor, cap: cap, daily: daily, days: days, total: daily * days, monthly30: daily * 30 };
  }

  // 연차 발생일·일수 (근로기준법 제60조, 입사일 기준): 1년 미만 월 개근 1일(최대 11일),
  // 1년 이상 전년 출근율 80% 이상이면 15일 + 3년 이상 2년마다 1일 가산(최대 25일).
  // 출근율 80% 미만이면 1개월 개근 시 1일(제60조 제2항). 날짜는 UTC 자정 기준 ms.
  function annualLeaveGrant(startMs, baseMs, attendance80) {
    if (!(startMs > 0) || !(baseMs >= startMs)) return null;
    var start = new Date(startMs), base = new Date(baseMs);
    var addMonths = function (d, m) {
      var y = d.getUTCFullYear(), mo = d.getUTCMonth() + m;
      var last = new Date(Date.UTC(y + Math.floor(mo / 12), ((mo % 12) + 12) % 12 + 1, 0)).getUTCDate();
      return Date.UTC(y + Math.floor(mo / 12), ((mo % 12) + 12) % 12, Math.min(d.getUTCDate(), last));
    };
    var months = 0;
    while (addMonths(start, months + 1) <= baseMs) months++;
    var years = Math.floor(months / 12);
    if (years < 1) {
      return { years: 0, months: months, days: Math.min(11, months), grantMs: addMonths(start, months),
        nextGrantMs: months < 11 ? addMonths(start, months + 1) : addMonths(start, 12),
        nextDays: months < 11 ? Math.min(11, months + 1) : (attendance80 ? 15 : 1), monthly: true };
    }
    var days = attendance80 ? Math.min(25, 15 + Math.floor((years - 1) / 2)) : Math.min(11, months - years * 12);
    return { years: years, months: months - years * 12, days: days, grantMs: addMonths(start, years * 12),
      nextGrantMs: addMonths(start, (years + 1) * 12),
      nextDays: attendance80 ? Math.min(25, 15 + Math.floor(years / 2)) : null, monthly: !attendance80 };
  }
  // 4대보험 (2027년 요율, 직장가입자): 국민연금 10.0%(각 5.0), 건강보험 7.19%(각 3.595),
  // 장기요양 건강보험료의 13.90%(각 절반), 고용 실업급여 1.8%(각 0.9),
  // 고용안정·직업능력개발과 산재보험은 사업주만 부담.
  function socialInsurance(monthlyWage, employExtraRate, accidentRate) {
    if (!(monthlyWage > 0)) return null;
    var pension = monthlyWage * 0.05;
    var health = monthlyWage * 0.03595;
    var care = health * 0.139;
    var employ = monthlyWage * 0.009;
    var employExtra = monthlyWage * (employExtraRate || 0) / 100;
    var accident = monthlyWage * (accidentRate || 0) / 100;
    var worker = pension + health + care + employ;
    var employer = pension + health + care + employ + employExtra + accident;
    return { pension: pension, health: health, care: care, employ: employ,
      employExtra: employExtra, accident: accident, worker: worker, employer: employer, total: worker + employer };
  }
  var api = { ordinaryWage: ordinaryWage, averageWage: averageWage, severance: severance, annualLeavePay: annualLeavePay, annualLeaveDays: annualLeaveDays, weeklyHolidayPay: weeklyHolidayPay, unemployment: unemployment, benefitDays: benefitDays, annualLeaveGrant: annualLeaveGrant, socialInsurance: socialInsurance };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') { globalThis.NomuCalc = api; return; }

  function val(id) { var el = document.getElementById(id); return el ? parseFloat(String(el.value).replace(/[^0-9.]/g, '')) || 0 : 0; }
  function set(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function dateVal(id) { var el = document.getElementById(id); if (!el || !el.value) return null; var d = new Date(el.value + 'T00:00:00'); return isNaN(d) ? null : d; }

  function calcOrdinary() {
    var r = ordinaryWage(val('ord-base'), val('ord-fixed'), val('ord-bonus'), val('ord-welfare'),
      val('ord-monthly-hours') || 209, val('ord-daily-hours') || 8);
    if (!r) { set('ord-result', '<p class="calc-hint">기본급 등 통상임금에 해당하는 월급 구성항목을 입력해 주세요.</p>'); return; }
    var parts = [];
    if (val('ord-base')) parts.push('기본급 ' + won(val('ord-base')));
    if (val('ord-fixed')) parts.push('고정수당 ' + won(val('ord-fixed')));
    if (val('ord-bonus')) parts.push('정기상여금 월 환산 ' + won(val('ord-bonus')) + ' ÷ 12 = ' + won(r.bonusMonthly));
    if (val('ord-welfare')) parts.push('정기 복리후생비 ' + won(val('ord-welfare')));
    set('ord-result',
      '<p class="calc-amount">시간급 통상임금 <strong>' + won(r.hourly) + '</strong> · 1일 통상임금 ' + won(r.daily) + '</p>' +
      '<ul class="calc-steps">' +
      '<li>월 통상임금: ' + parts.join(' + ') + ' = ' + won(r.monthly) + '</li>' +
      '<li>시간급: ' + won(r.monthly) + ' ÷ ' + num(val('ord-monthly-hours') || 209) + '시간 = ' + won(r.hourly) + '</li>' +
      '<li>1일 통상임금: ' + won(r.hourly) + ' × ' + num(val('ord-daily-hours') || 8) + '시간 = ' + won(r.daily) + ' (연장근로 1시간 가산수당은 시간급 × 1.5 = ' + won(r.hourly * 1.5) + ')</li>' +
      '<li>항목별 통상임금 포함 여부는 명칭이 아니라 지급 조건·운용 실태로 판단합니다. 재직 조건부 정기상여금은 2024. 12. 19. 이후 산정분부터 포함될 수 있습니다.</li></ul>');
  }
  function calcAverage() {
    var r = averageWage(val('avg-total3'), val('avg-days3') || 92, val('avg-bonus'), val('avg-annual'), val('avg-ordinary-daily'));
    if (!r) { set('avg-result', '<p class="calc-hint">최근 3개월 임금 총액과 총일수를 입력해 주세요.</p>'); return; }
    set('avg-result',
      '<p class="calc-amount">1일 평균임금 <strong>' + won(r.applied) + '</strong></p>' +
      '<ul class="calc-steps">' +
      '<li>임금 총액: 최근 3개월 ' + won(val('avg-total3')) +
        (r.bonusAdd ? ' + 상여금 가산 ' + won(val('avg-bonus')) + ' × 3/12 = ' + won(r.bonusAdd) : '') +
        (r.annualAdd ? ' + 연차수당 가산 ' + won(val('avg-annual')) + ' × 3/12 = ' + won(r.annualAdd) : '') +
        ' → 합계 ' + won(r.total) + '</li>' +
      '<li>계산: ' + won(r.total) + ' ÷ ' + num(val('avg-days3') || 92) + '일 = ' + won(r.daily) + '</li>' +
      (r.usedOrdinary
        ? '<li>평균임금(' + won(r.daily) + ')이 1일 통상임금(' + won(val('avg-ordinary-daily')) + ')보다 적어, 통상임금을 평균임금으로 봅니다.</li>'
        : (val('avg-ordinary-daily') ? '<li>1일 통상임금(' + won(val('avg-ordinary-daily')) + ')보다 많아 평균임금을 그대로 씁니다.</li>' : '')) +
      '<li>상여금·연차수당을 최근 3개월 총액에 이미 넣었다면 가산 칸과 중복되지 않게 하세요.</li></ul>');
  }
  function calcSeverance() {
    var start = dateVal('sev-start'), end = dateVal('sev-end');
    var total3 = val('sev-total3'), days3 = val('sev-days3') || 92;
    var avg = val('sev-avg') || (total3 > 0 ? total3 / days3 : 0);
    if (!start || !end || end <= start || !(avg > 0)) {
      set('sev-result', '<p class="calc-hint">입사일·퇴직일과 평균임금(또는 최근 3개월 임금 총액)을 입력해 주세요.</p>'); return;
    }
    var serviceDays = Math.round((end - start) / 86400000);
    var r = severance(avg, serviceDays);
    var years = serviceDays / 365;
    set('sev-result',
      '<p class="calc-amount">예상 퇴직금 <strong>' + won(r.amount) + '</strong></p>' +
      '<ul class="calc-steps">' +
      '<li>재직일수: ' + num(serviceDays) + '일 (약 ' + num(years, 2) + '년) — 퇴직일을 마지막 근무일 다음 날로 계산</li>' +
      '<li>1일 평균임금: ' + won(avg) + (val('sev-avg') ? '' : ' (최근 3개월 임금 총액 ' + won(total3) + ' ÷ ' + num(days3) + '일)') + '</li>' +
      '<li>계산: ' + won(avg) + ' × 30 × ' + num(serviceDays) + '일 ÷ 365 = ' + won(r.amount) + '</li>' +
      (r.eligible ? '' : '<li><strong>재직기간이 1년 미만이면 법정 퇴직금이 발생하지 않습니다.</strong> 1주 소정근로시간 15시간 미만인 경우도 제외됩니다.</li>') +
      '</ul>');
  }
  function calcAnnual() {
    var r = annualLeavePay(val('ann-monthly'), val('ann-monthly-hours') || 209, val('ann-daily-hours') || 8, val('ann-days'));
    var years = val('ann-years'), months = val('ann-months');
    var grant = (years || months) ? '<li>참고 — 근속 ' + num(years) + '년 ' + num(months) + '개월 기준 연차 발생일수: 약 <strong>' + annualLeaveDays(years, months) + '일</strong> (출근율 80% 이상 등 요건 충족 시)</li>' : '';
    if (!r) { set('ann-result', '<p class="calc-hint">월 통상임금과 미사용 연차 일수를 입력해 주세요.</p>'); return; }
    set('ann-result',
      '<p class="calc-amount">예상 연차미사용수당 <strong>' + won(r.amount) + '</strong></p>' +
      '<ul class="calc-steps">' +
      '<li>1일 통상임금: ' + won(val('ann-monthly')) + ' ÷ ' + num(val('ann-monthly-hours') || 209) + '시간 × ' + num(val('ann-daily-hours') || 8) + '시간 = ' + won(r.dailyWage) + '</li>' +
      '<li>계산: ' + won(r.dailyWage) + ' × 미사용 ' + num(val('ann-days'), 1) + '일 = ' + won(r.amount) + '</li>' + grant + '</ul>');
  }
  function calcUnemployment() {
    var year = parseInt((document.getElementById('unemp-year') || {}).value, 10) || 2026;
    var age50 = (document.getElementById('unemp-age') || {}).value === '50';
    var r = unemployment(val('unemp-monthly'), val('unemp-hours') || 8, age50, val('unemp-years'), year);
    if (!r) { set('unemp-result', '<p class="calc-hint">이직 전 월 평균임금을 입력해 주세요.</p>'); return; }
    set('unemp-result',
      '<p class="calc-amount">예상 구직급여 <strong>1일 ' + won(r.daily) + '</strong> · 총 ' + won(r.total) + '</p>' +
      '<ul class="calc-steps">' +
      '<li>기초일액(평균임금 일액 근사): 월 ' + won(val('unemp-monthly')) + ' × 12 ÷ 365 = ' + won(r.baseDaily) + ', 그 60% = ' + won(r.raw) + '</li>' +
      '<li>' + year + '년 기준 하한 ' + won(r.floor) + ' · 상한 ' + won(r.cap) + ' 적용 → 1일 ' + won(r.daily) + ' (30일 환산 ' + won(r.monthly30) + ')</li>' +
      '<li>소정급여일수: ' + num(r.days) + '일 → 총 예상액 ' + won(r.daily) + ' × ' + num(r.days) + '일 = ' + won(r.total) + '</li>' +
      (year === 2027 ? '<li>2027년은 하한액이 현행 상한액을 넘어 상한 개정이 논의 중입니다. 실제 지급액은 이직 시점 고용센터 안내를 확인하세요.</li>' : '') +
      '<li>수급 요건(피보험기간 180일 이상, 비자발적 이직 등)을 충족해야 하며, 대기기간 7일은 지급되지 않습니다.</li></ul>');
  }
  function calcWeekly() {
    var r = weeklyHolidayPay(val('week-wage'), val('week-hours'));
    if (!r) { set('week-result', '<p class="calc-hint">시급과 1주 소정근로시간을 입력해 주세요.</p>'); return; }
    if (!r.eligible) {
      set('week-result', '<p class="calc-amount">주휴수당 <strong>발생하지 않음</strong></p><ul class="calc-steps"><li>1주 소정근로시간이 15시간 미만이면 주휴일·주휴수당이 발생하지 않습니다.</li></ul>'); return;
    }
    set('week-result',
      '<p class="calc-amount">예상 주휴수당 <strong>주 ' + won(r.amount) + '</strong> (월 환산 약 ' + won(r.monthly) + ')</p>' +
      '<ul class="calc-steps">' +
      '<li>주휴시간: ' + num(Math.min(val('week-hours'), 40)) + '시간 ÷ 40 × 8 = ' + num(r.holidayHours, 2) + '시간</li>' +
      '<li>계산: 시급 ' + won(val('week-wage')) + ' × ' + num(r.holidayHours, 2) + '시간 = ' + won(r.amount) + '</li>' +
      '<li>1주 소정근로일을 개근해야 발생합니다. 월 환산은 주 금액 × 365 ÷ 7 ÷ 12 근사입니다.</li></ul>');
  }

  function fmtDate(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일';
  }
  function calcAnnualDays() {
    var start = dateVal('ald-start');
    var baseEl = document.getElementById('ald-base');
    var base = dateVal('ald-base') || new Date();
    var attend = (document.getElementById('ald-attend') || {}).value !== 'no';
    if (!start) { set('ald-result', '<p class="calc-hint">입사일을 입력해 주세요. 기준일을 비우면 오늘로 계산합니다.</p>'); return; }
    var startMs = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    var baseMs = Date.UTC(base.getFullYear(), base.getMonth(), base.getDate());
    var r = annualLeaveGrant(startMs, baseMs, attend);
    if (!r) { set('ald-result', '<p class="calc-hint">기준일이 입사일보다 빠릅니다. 날짜를 확인해 주세요.</p>'); return; }
    set('ald-result',
      '<p class="calc-amount">현재 연차 발생일수 <strong>' + num(r.days) + '일</strong> (발생일 ' + fmtDate(r.grantMs) + ')</p>' +
      '<ul class="calc-steps">' +
      '<li>근속: ' + num(r.years) + '년 ' + num(r.months) + '개월 (기준일 ' + fmtDate(baseMs) + ', 입사일 기준)</li>' +
      (r.monthly && r.years < 1
        ? '<li>1년 미만은 1개월 개근할 때마다 1일이 발생합니다(최대 11일). 개근을 전제로 계산했습니다.</li>'
        : r.monthly
        ? '<li>전년 출근율 80% 미만이면 1개월 개근 시 1일이 발생합니다(근로기준법 제60조 제2항).</li>'
        : '<li>계산: 15일 + 가산 ' + num(r.days - 15) + '일 = ' + num(r.days) + '일 (3년 이상부터 2년마다 1일 가산, 최대 25일)</li>') +
      '<li>다음 발생일: ' + fmtDate(r.nextGrantMs) + (r.nextDays != null ? ' — ' + num(r.nextDays) + '일 발생 예정' : '') + '</li>' +
      '<li>연차는 발생일로부터 1년 안에 사용하는 것이 원칙입니다. 회계연도 기준 사업장은 비례 부여 방식이 다를 수 있습니다.</li></ul>');
  }
  function calcInsurance() {
    var extra = parseFloat((document.getElementById('ins-employ-extra') || {}).value) || 0;
    var r = socialInsurance(val('ins-wage'), extra, val('ins-accident'));
    if (!r) { set('ins-result', '<p class="calc-hint">월 보수월액을 입력해 주세요.</p>'); return; }
    var row = function (name, worker, employer) {
      return '<li>' + name + ': 근로자 ' + won(worker) + ' · 사업주 ' + won(employer) + '</li>';
    };
    set('ins-result',
      '<p class="calc-amount">근로자 부담 <strong>월 ' + won(r.worker) + '</strong> · 사업주 부담 월 ' + won(r.employer) + '</p>' +
      '<ul class="calc-steps">' +
      row('국민연금 (각 5.0%)', r.pension, r.pension) +
      row('건강보험 (각 3.595%)', r.health, r.health) +
      row('장기요양보험 (건강보험료의 13.90%, 각 절반)', r.care, r.care) +
      row('고용보험 실업급여 (각 0.9%)', r.employ, r.employ) +
      row('고용안정·직업능력개발 (' + num(extra, 2) + '%, 사업주만)', 0, r.employExtra) +
      row('산재보험 (' + num(val('ins-accident'), 2) + '%, 사업주만)', 0, r.accident) +
      '<li>합계: 월 ' + won(r.total) + ' (근로자 공제 후 월 보수 약 ' + won(val('ins-wage') - r.worker) + ', 소득세 별도)</li>' +
      '<li>국민연금·건강보험은 기준소득월액 상·하한이 적용될 수 있어 실제 고지액과 다를 수 있습니다. 요율 기준: 2027년(고용·산재는 입력값 기준).</li></ul>');
  }

  // 계산기 목록: 클릭한 계산기만 표시, 해시 딥링크(#severance 등) 지원
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-calc-tab]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-calc-panel]'));
  function showCalc(id, scroll) {
    var known = panels.some(function (panel) { return panel.id === id; });
    var target = known ? id : (panels[0] && panels[0].id);
    panels.forEach(function (panel) { panel.hidden = panel.id !== target; });
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-calc-tab') === target;
      tab.classList.toggle('calc-menu-active', active);
      if (active) tab.setAttribute('aria-current', 'true'); else tab.removeAttribute('aria-current');
    });
    if (scroll) {
      var menu = document.querySelector('.calc-menu');
      if (menu) menu.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return target;
  }
  if (tabs.length && panels.length) {
    showCalc(location.hash.replace('#', ''), false);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function (event) {
        event.preventDefault();
        var id = tab.getAttribute('data-calc-tab');
        history.replaceState(null, '', '#' + id);
        showCalc(id, false);
      });
    });
    window.addEventListener('hashchange', function () { showCalc(location.hash.replace('#', ''), true); });
  }

  var bindings = [
    [['ord-base', 'ord-fixed', 'ord-bonus', 'ord-welfare', 'ord-monthly-hours', 'ord-daily-hours'], calcOrdinary],
    [['avg-total3', 'avg-days3', 'avg-bonus', 'avg-annual', 'avg-ordinary-daily'], calcAverage],
    [['sev-start', 'sev-end', 'sev-avg', 'sev-total3', 'sev-days3'], calcSeverance],
    [['ann-monthly', 'ann-monthly-hours', 'ann-daily-hours', 'ann-days', 'ann-years', 'ann-months'], calcAnnual],
    [['unemp-monthly', 'unemp-hours', 'unemp-age', 'unemp-years', 'unemp-year'], calcUnemployment],
    [['week-wage', 'week-hours'], calcWeekly],
    [['ald-start', 'ald-base', 'ald-attend'], calcAnnualDays],
    [['ins-wage', 'ins-employ-extra', 'ins-accident'], calcInsurance]
  ];
  bindings.forEach(function (pair) {
    pair[0].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', pair[1]); el.addEventListener('change', pair[1]); }
    });
    pair[1]();
  });

  // 명시적 "계산하기" 버튼: 입력 중 자동 계산과 별개로, 눌렀을 때 다시 계산해 결과를 보여준다.
  var calcByKey = {
    ordinary: [calcOrdinary, 'ord-result'],
    average: [calcAverage, 'avg-result'],
    severance: [calcSeverance, 'sev-result'],
    annual: [calcAnnual, 'ann-result'],
    unemployment: [calcUnemployment, 'unemp-result'],
    weekly: [calcWeekly, 'week-result'],
    annualDays: [calcAnnualDays, 'ald-result'],
    insurance: [calcInsurance, 'ins-result']
  };
  Array.prototype.slice.call(document.querySelectorAll('[data-calc-button]')).forEach(function (button) {
    button.addEventListener('click', function () {
      var entry = calcByKey[button.getAttribute('data-calc-button')];
      if (!entry) return;
      entry[0]();
      var result = document.getElementById(entry[1]);
      if (result) result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
})();
