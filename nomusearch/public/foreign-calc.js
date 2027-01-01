// 외국인 근로자 계산기 — 클라이언트 계산만 수행, 입력값은 서버로 전송·저장되지 않는다.
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' && window.__FC__) || {};
  var won = function (n) { return Math.round(n).toLocaleString('en-US') + ' KRW'; };
  var num = function (n) { return Number(n).toLocaleString('en-US'); };

  // 퇴직금 = 1일 평균임금 × 30 × 재직일수 ÷ 365 (근로자퇴직급여 보장법 제8조)
  function severance(total3, days3, serviceDays) {
    if (!(total3 > 0) || !(days3 > 0) || !(serviceDays > 0)) return null;
    var avgDaily = total3 / days3;
    return { avgDaily: avgDaily, amount: avgDaily * 30 * serviceDays / 365, eligible: serviceDays >= 365 };
  }
  // 미지급 임금 합계 = 월 미지급액 × 개월 수 + 기타 미지급액
  function unpaid(monthly, months, other) {
    if (!(monthly > 0) || !(months > 0)) return null;
    var part = monthly * months;
    return { part: part, other: other || 0, total: part + (other || 0) };
  }
  var api = { severance: severance, unpaid: unpaid };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') { globalThis.NomuForeignCalc = api; return; }

  function val(id) { var el = document.getElementById(id); return el ? parseFloat(String(el.value).replace(/[^0-9.]/g, '')) || 0 : 0; }
  function set(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function dateVal(id) { var el = document.getElementById(id); if (!el || !el.value) return null; var d = new Date(el.value + 'T00:00:00'); return isNaN(d) ? null : d; }

  function calcSeverance() {
    var start = dateVal('fc-start'), end = dateVal('fc-end');
    var serviceDays = start && end ? Math.round((end - start) / 86400000) : 0;
    var r = severance(val('fc-total3'), val('fc-days3') || 92, serviceDays);
    if (!r) { set('fc-sev-result', '<p class="calc-hint">' + (S.needSev || '') + '</p>'); return; }
    set('fc-sev-result',
      '<p class="calc-amount">' + (S.sevAmount || '') + ' <strong>' + won(r.amount) + '</strong></p>' +
      '<ul class="calc-steps">' +
      '<li>' + (S.avgDaily || '') + ': ' + won(val('fc-total3')) + ' ÷ ' + num(val('fc-days3') || 92) + ' = ' + won(r.avgDaily) + '</li>' +
      '<li>' + (S.service || '') + ': ' + num(serviceDays) + '</li>' +
      '<li>' + won(r.avgDaily) + ' × 30 × ' + num(serviceDays) + ' ÷ 365 = ' + won(r.amount) + '</li>' +
      (r.eligible ? '' : '<li><strong>' + (S.notEligible || '') + '</strong></li>') +
      '<li>' + (S.next || '') + '</li></ul>');
  }
  function calcUnpaid() {
    var r = unpaid(val('fc-monthly'), val('fc-months'), val('fc-other'));
    if (!r) { set('fc-unpaid-result', '<p class="calc-hint">' + (S.needUnpaid || '') + '</p>'); return; }
    set('fc-unpaid-result',
      '<p class="calc-amount">' + (S.unpaidTotal || '') + ' <strong>' + won(r.total) + '</strong></p>' +
      '<ul class="calc-steps">' +
      '<li>' + (S.unpaidPart || '') + ': ' + won(val('fc-monthly')) + ' × ' + num(val('fc-months')) + ' = ' + won(r.part) + '</li>' +
      (r.other ? '<li>' + (S.otherPart || '') + ': ' + won(r.other) + '</li>' : '') +
      '<li>' + (S.next || '') + '</li></ul>');
  }

  [[['fc-start', 'fc-end', 'fc-total3', 'fc-days3'], calcSeverance],
   [['fc-monthly', 'fc-months', 'fc-other'], calcUnpaid]].forEach(function (pair) {
    pair[0].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', pair[1]); el.addEventListener('change', pair[1]); }
    });
    pair[1]();
  });
  Array.prototype.slice.call(document.querySelectorAll('[data-fc-button]')).forEach(function (button) {
    button.addEventListener('click', function () {
      var isSev = button.getAttribute('data-fc-button') === 'severance';
      (isSev ? calcSeverance : calcUnpaid)();
      var result = document.getElementById(isSev ? 'fc-sev-result' : 'fc-unpaid-result');
      if (result) result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
})();
