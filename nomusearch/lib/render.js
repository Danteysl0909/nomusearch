// 서버 렌더링 HTML (SEO 메타 포함)
export const SITE = {
  name: '노무서치',
  domain: 'https://nomusearch.kr',
  title: '노무서치 — 근로자와 HR 모두를 위한 노동법 유사 판례·질의회시 검색',
  description: '해고·임금체불·연차수당·직장 내 괴롭힘 등 내 상황을 입력하면 관련 노동법 판례와 고용노동부 질의회시·법령해석을 유사도 순으로 찾아 출처와 함께 제공합니다. 근로자와 HR 모두를 위한 노무 정보 검색 도구.',
};

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function layout({ title, description, path = '/', body, jsonLd }) {
  const url = SITE.domain + path;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary">
<link rel="stylesheet" href="/styles.css">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
</head>
<body>
<header class="site-header">
  <a class="logo" href="/">${SITE.name}<span>nomusearch.kr</span></a>
  <nav><a href="/">유사사례 검색</a><a href="/cases">핵심 판례</a><a href="/qa">질의회시</a></nav>
</header>
<main>${body}</main>
<footer>
  <p class="disclaimer">본 서비스는 판례·질의회시 등 공개 자료를 검색해 제공하는 <strong>정보 도구</strong>이며, 법률 자문이 아닙니다.
  구체적인 사건 판단은 공인노무사·변호사 등 전문가와 상담하시기 바랍니다. 입력한 케이스는 저장되지 않습니다.</p>
  <p>자료 출처: 법제처 국가법령정보센터, 고용노동부 노동포털 질의회시(공공데이터포털)</p>
</footer>
</body>
</html>`;
}

export function homePage(examples, qaCount) {
  const body = `
<section class="hero">
  <h1>노동법 유사사례 검색</h1>
  <p class="hero-sub">근로자도, HR 담당자도 — 내 상황과 비슷한 판례·질의회시를 근거와 함께 확인하세요.</p>
  <p>사건 사실관계를 입력하면 쟁점을 추출해, 관련 <strong>판례</strong>와 <strong>고용노동부 질의회시 ${qaCount.toLocaleString()}건</strong>에서
  유사한 사례를 유사도 순으로 찾아 출처와 함께 보여줍니다.</p>
</section>
<section class="search-box">
  <label for="case-input">케이스 입력</label>
  <textarea id="case-input" rows="5" placeholder="예: 회사에서 해고 통보를 받았는데 예고 기간이 30일이 안 됩니다. 해고예고수당을 받을 수 있나요?"></textarea>
  <div class="examples">${examples.map((e, i) =>
    `<button type="button" class="chip" data-example="${i}">${esc(e.label)}</button>`).join('')}</div>
  <button id="search-btn" type="button">유사사례 검색</button>
  <p id="status" role="status"></p>
</section>
<section id="results" aria-live="polite"></section>
<script>window.__EXAMPLES__=${JSON.stringify(examples.map(e => e.text))};</script>
<script src="/app.js" defer></script>`;
  return layout({
    title: SITE.title, description: SITE.description, path: '/', body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.domain,
      description: SITE.description, inLanguage: 'ko-KR',
    },
  });
}

export function coreCasePage(c) {
  const kind = c.type === 'case' ? '판례' : '질의회시';
  const body = `
<article class="detail">
  <p class="crumb"><a href="/cases">핵심 판례·질의회시</a> › ${esc(c.field)}</p>
  <h1>${esc(c.title)}</h1>
  <p class="cite">${esc(c.cite)} · ${esc(c.date)}</p>
  <p class="tags">${c.issues.map(i => `<span class="tag">${esc(i)}</span>`).join('')}</p>
  <h2>사실관계</h2><p>${esc(c.facts)}</p>
  <h2>판단 요지</h2><p>${esc(c.holding)}</p>
  <h2>확인 포인트</h2><p>${esc(c.check)}</p>
  <p><a href="${esc(c.url)}" rel="noopener" target="_blank">원문 출처 보기</a></p>
  <p><a href="/">← 내 케이스로 유사사례 검색하기</a></p>
</article>`;
  return layout({
    title: `${c.title} | ${c.cite} — ${SITE.name}`,
    description: `${c.cite}. ${c.holding.slice(0, 140)}`,
    path: `/case/${c.id}`, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: c.title,
      datePublished: c.date, inLanguage: 'ko-KR',
      author: { '@type': 'Organization', name: SITE.name },
    },
  });
}

export function qaPage(row) {
  const body = `
<article class="detail">
  <p class="crumb"><a href="/qa">고용노동부 질의회시</a></p>
  <h1>${esc(row.title)}</h1>
  <p class="cite">고용노동부 질의회시 ${esc(row.docNo)} · ${esc(row.date)}</p>
  <h2>질의 요지</h2><p>${esc(row.question)}</p>
  <h2>회시 요지</h2><p>${esc(row.answer)}</p>
  <p><a href="https://labor.moel.go.kr/cmmt/iqrs_list.do" rel="noopener" target="_blank">노동포털 질의회시 원문 검색</a></p>
  <p><a href="/">← 내 케이스로 유사사례 검색하기</a></p>
</article>`;
  return layout({
    title: `${row.title} | 고용노동부 질의회시 ${row.docNo} — ${SITE.name}`,
    description: (row.answer || row.question || '').slice(0, 150),
    path: `/qa/${row.id}`, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: row.title,
      datePublished: row.date, inLanguage: 'ko-KR',
      author: { '@type': 'Organization', name: SITE.name },
    },
  });
}

export function listPage({ title, description, path, heading, items }) {
  const body = `<section class="detail"><h1>${esc(heading)}</h1>
  <ul class="index-list">${items.map(it =>
    `<li><a href="${esc(it.href)}">${esc(it.label)}</a> <span>${esc(it.meta || '')}</span></li>`).join('')}</ul></section>`;
  return layout({ title, description, path, body });
}
