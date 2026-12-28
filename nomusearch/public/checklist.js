// 근로계약서 체크리스트 — 인쇄와 텍스트 다운로드를 브라우저 안에서만 처리한다.
(function () {
  'use strict';
  var printBtn = document.getElementById('checklist-print');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  var dlBtn = document.getElementById('checklist-download');
  if (!dlBtn) return;
  dlBtn.addEventListener('click', function () {
    var lines = ['근로계약서 체크리스트 — 노무서치 (nomusearch.kr/checklist)', ''];
    document.querySelectorAll('.checklist-group').forEach(function (group) {
      var title = group.querySelector('h2');
      if (title) lines.push('[' + title.textContent.trim() + ']');
      group.querySelectorAll('.checklist-item').forEach(function (item) {
        var box = item.querySelector('input[type="checkbox"]');
        var label = item.querySelector('.checklist-label');
        var note = item.querySelector('.checklist-note');
        lines.push((box && box.checked ? '[x] ' : '[ ] ') + (label ? label.textContent.trim() : ''));
        if (note) lines.push('    - ' + note.textContent.trim());
      });
      lines.push('');
    });
    lines.push('본 체크리스트는 일반 정보이며 법률 자문이 아닙니다. 구체적인 판단은 공인노무사·변호사 등 전문가와 상담하세요.');
    var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '근로계약서-체크리스트.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
})();
