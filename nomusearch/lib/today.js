// 오늘의 판례 — 핵심판례를 날짜(KST) 기준 결정적으로 순환해 하루 한 건씩 보여준다.
// /today (오늘), /today?d=YYYY-MM-DD (특정 날짜 — 어제/내일 링크·공유용)
import { SITE, layout, pageHead, shareBar, esc, kindBadge } from './render.js';
import { coreCases } from './search.js';

const CASES = coreCases.filter(c => c.type === 'case');
const DAY = 86400000;

// KST 기준 날짜 문자열(YYYY-MM-DD). 서버 시간대와 무관하게 한국 날짜로 고정한다.
export function kstDateString(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
}
const parseDate = s => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
};
const fmt = t => new Date(t).toISOString().slice(0, 10);
const fmtKo = t => {
  const d = new Date(t);
  return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
};

export function todayCase(dateStr) {
  const t = parseDate(dateStr) ?? parseDate(kstDateString());
  const idx = ((Math.floor(t / DAY) % CASES.length) + CASES.length) % CASES.length;
  return { dateMs: t, dateStr: fmt(t), item: CASES[idx], index: idx, total: CASES.length };
}

export function todayPage(dateParam) {
  const todayStr = kstDateString();
  const { dateMs, dateStr, item: c, index, total } = todayCase(dateParam);
  const isToday = dateStr === todayStr;
  const path = isToday ? '/today' : `/today?d=${dateStr}`;
  const heading = isToday ? '오늘의 판례' : `${fmtKo(dateMs)}의 판례`;
  const body = `${pageHead(heading,
    `<p class="page-lead">${fmtKo(dateMs)} — 핵심 노동법 판례 ${total.toLocaleString()}건 중 오늘의 한 건입니다.</p>
  <p>매일 자정(KST)에 다른 판례로 바뀝니다. 사실관계·판단 요지·실무 체크포인트를 한 화면에서 확인하고 링크로 공유하세요.</p>`)}
  <section class="panel detail">
  ${shareBar(path, `${heading}: ${c.title} | ${SITE.name}`, `${c.cite} — 노무서치 오늘의 판례`)}
  <p class="crumb"><a href="/cases">핵심판례</a> › ${esc(c.field)} · ${index + 1} / ${total}</p>
  <h2>${esc(c.title)}</h2>
  <p class="cite">${kindBadge('판례')} ${esc(c.cite)} · ${esc(c.date)}</p>
  <p class="tags">${(c.issues || []).map(i => `<span class="tag">${esc(i)}</span>`).join('')}</p>
  <h2>사실관계</h2><p>${esc(c.facts)}</p>
  <h2>판단 요지</h2><p>${esc(c.holding)}</p>
  <h2>체크포인트</h2><p class="check">${esc(c.check)}</p>
  <p><a href="/case/${c.id}">이 판례 상세 보기 →</a> · <a href="${esc(c.url)}" rel="noopener" target="_blank">원문 출처 보기</a></p>
  <p><a href="/today?d=${fmt(dateMs - DAY)}">← 어제의 판례</a>${isToday ? '' : ` · <a href="/today">오늘의 판례</a>`} · <a href="/today?d=${fmt(dateMs + DAY)}">내일의 판례 →</a></p>
  <p><a href="/cases">핵심판례 전체 보기</a> · <a href="/">내 케이스로 유사사례 검색하기</a> · <a href="/insights">노무 인사이트</a></p>
  </section>`;
  return layout({
    title: `${heading} — ${c.title} | ${SITE.name}`,
    description: `${fmtKo(dateMs)} 오늘의 노동법 판례. ${c.cite} ${c.title}. ${c.holding.slice(0, 110)}`,
    keywords: `오늘의 판례, 노동법 판례, ${(c.issues || []).join(', ')}, 판례 찾기`,
    path, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: `${heading}: ${c.title}`, datePublished: dateStr, inLanguage: 'ko-KR',
      author: { '@type': 'Organization', name: SITE.name },
      mainEntityOfPage: `${SITE.domain}${path}`,
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
    },
  });
}
