const form = document.getElementById('feedback-form');
const status = document.getElementById('fb-status');
const btn = document.getElementById('fb-btn');

form.addEventListener('submit', async e => {
  e.preventDefault();
  const category = document.getElementById('fb-category').value;
  const content = document.getElementById('fb-content').value.trim();
  const website = document.getElementById('fb-website').value;
  if (content.length < 5) { status.textContent = '내용을 조금 더 자세히 적어 주세요.'; return; }
  btn.disabled = true; status.textContent = '보내는 중…';
  try {
    const res = await fetch('/_feedback', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, content, website }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '전송 실패');
    if (data.mode === 'issue') {
      status.textContent = '감사합니다. 개선 요청이 접수됐습니다.';
      form.reset();
    } else {
      // 토큰 미설정 시 대안: GitHub 이슈 작성 화면으로 연결 (내용 미리 채움)
      status.innerHTML = '접수 창구를 여는 중입니다. 열린 화면에서 제출을 눌러 주세요. ' +
        `<a href="${data.issueUrl}" target="_blank" rel="noopener">직접 열기</a>`;
      window.open(data.issueUrl, '_blank', 'noopener');
    }
  } catch (err) {
    status.textContent = '전송 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  } finally { btn.disabled = false; }
});
