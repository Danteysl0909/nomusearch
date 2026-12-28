const input = document.getElementById('case-input');
const btn = document.getElementById('search-btn');
const status = document.getElementById('status');
const results = document.getElementById('results');

document.querySelectorAll('[data-example]').forEach(chip => {
  chip.addEventListener('click', () => {
    input.value = window.__EXAMPLES__[chip.dataset.example];
    input.classList.remove('is-example');
    input.focus();
  });
});

// 예시 문구가 미리 입력되어 있다. 처음 클릭/포커스하면 지워지고, 비운 채 벗어나면 예시가 돌아온다.
// 예시를 그대로 둔 채 검색 버튼을 누르면 예시 케이스로 검색된다.
const exampleText = input.dataset.exampleText || '';
input.addEventListener('focus', () => {
  if (input.classList.contains('is-example')) {
    input.value = '';
    input.classList.remove('is-example');
  }
});
input.addEventListener('blur', () => {
  if (!input.value.trim() && exampleText) {
    input.value = exampleText;
    input.classList.add('is-example');
  }
});
input.addEventListener('input', () => input.classList.remove('is-example'));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 자료 유형별 배지 색상: 판례 네이비/골드, 질의회시 연파랑, 행정규칙 연초록, 법령해석 연보라
const kindClass = kind => ({
  '판례': 'kind-case', '질의회시': 'kind-qa',
  '행정규칙': 'kind-rule', '법령해석': 'kind-interp',
}[kind] || 'kind-case');
const kindBadge = kind => `<span class="kind ${kindClass(kind)}">${esc(kind)}</span>`;
// 핵심 자료 분류 라벨(핵심판례/주요 질의회시): 유형 배지와 유사도 사이에 외곽선 배지로 표시.
// 일반 질의회시는 classification이 없어 라벨을 붙이지 않는다.
const coreBadge = classification => classification
  ? `<span class="core-label">${esc(classification)}</span>` : '';

// 유사도 원형 배지: 90 이상 빨강, 70~89 초록, 70 미만 회색
const simBadge = score => {
  const n = Number(score) || 0;
  const cls = n >= 90 ? 'sim-high' : n >= 70 ? 'sim-mid' : 'sim-low';
  return `<span class="sim-pill ${cls}" aria-label="유사도 ${n}">유사도 ${n}</span>`;
};

async function search() {
  const text = input.value.trim();
  if (text.length < 5) { status.textContent = '케이스를 조금 더 자세히 입력해 주세요.'; return; }
  btn.disabled = true; status.textContent = '유사사례를 찾고 있습니다…'; results.innerHTML = '';
  try {
    const res = await fetch('/_search', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '검색 실패');
    status.textContent = '';
    // 공유 가능한 URL: 입력 케이스를 ?q=에 담아 주소창에 반영한다(새로고침·공유 시 자동 검색).
    const shareUrl = `${location.origin}/?q=${encodeURIComponent(text)}`;
    history.replaceState(null, '', shareUrl);
    let out = '';
    out += `<h2>검색결과 ${data.results.length}건</h2>`;
    out += `<div class="share-bar">
      <button type="button" class="chip share-btn" data-share-copy data-share-url="${esc(shareUrl)}">결과 링크 복사</button>
      <button type="button" class="chip share-btn" data-share-native data-share-url="${esc(shareUrl)}" data-share-title="노무서치 유사사례 검색 결과" data-share-text="내 케이스와 비슷한 판례·질의회시 검색 결과입니다.">공유하기</button>
      <span class="share-note">공유 링크에는 입력한 케이스가 포함됩니다. 개인정보가 있으면 지우고 공유하세요.</span>
    </div>`;
    out += data.results.map(r => `
      <article class="card">
        <p class="card-meta">${kindBadge(r.kind)}${coreBadge(r.classification)} ${simBadge(r.similarity)}</p>
        <h3><a href="${esc(r.href)}">${esc(r.title)}</a></h3>
        <p class="card-top-info">${esc(r.cite)}${r.date ? ` · ${esc(r.date)}` : ''} · <a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener">원문 바로가기</a></p>
        <p>${esc((r.summary || '').slice(0, 300))}${(r.summary || '').length > 300 ? '…' : ''}</p>
        <p><a href="${esc(r.href)}">상세 보기</a></p>
      </article>`).join('');
    if (data.live?.enabled) {
      const liveItems = [...(data.live.precedents.items || []), ...(data.live.interpretations.items || [])];
      if (liveItems.length) {
        out += `<h2>법제처 실시간 검색 결과</h2>` + liveItems.map(i => `
          <article class="card"><p class="card-meta">${kindBadge(i.kind || '판례')}</p>
          <h3><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a></h3>
          <p class="card-top-info">${esc(i.cite)}${i.date ? ` · ${esc(i.date)}` : ''} · <a href="${esc(i.url)}" target="_blank" rel="noopener">원문 바로가기</a></p></article>`).join('');
      }
    }
    out += `<p class="disclaimer">${esc(data.disclaimer)}</p>`;
    results.innerHTML = out;
  } catch (err) {
    status.textContent = '검색 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  } finally { btn.disabled = false; }
}
btn.addEventListener('click', search);

// 공유 링크(?q=...)로 들어오면 케이스를 채우고 바로 검색한다.
const sharedQuery = new URLSearchParams(location.search).get('q');
if (sharedQuery && sharedQuery.trim().length >= 5) {
  input.value = sharedQuery;
  input.classList.remove('is-example');
  search();
}
