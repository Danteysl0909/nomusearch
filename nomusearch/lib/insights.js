// 노무 인사이트 칼럼: 판례를 실무로 번역하는 주 1회 칼럼
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { SITE, layout, pageHead, shareBar, esc } from './render.js';

const dataPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'insights.json');
export const INSIGHTS = JSON.parse(readFileSync(dataPath, 'utf8'))
  .slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
export const getInsight = slug => INSIGHTS.find(i => i.slug === slug);

// 구독 신청 링크는 환경변수 SUBSCRIBE_URL로 교체한다. 미설정 시 '#' 플레이스홀더.
export const subscribeUrl = () => process.env.SUBSCRIBE_URL || '#';

export const subscribeButton = () => `
<div class="subscribe-box">
  <p><strong>노무 인사이트</strong>를 매주 1회 받아보세요. 판례 하나를 골라 HR 실무 점검 항목으로 번역해 드립니다.</p>
  <a class="btn subscribe-btn" href="${esc(subscribeUrl())}" data-subscribe-url="${esc(subscribeUrl())}" rel="noopener">매주 1회 구독 신청하기</a>
  <p class="subscribe-note">RSS로도 구독할 수 있습니다: <a href="/insights.xml">/insights.xml</a></p>
</div>`;

const metaLine = i => `${esc(i.date)} · ${esc(i.author)} · ${esc(i.category)}`;

export function insightsPage() {
  const body = `${pageHead('노무 인사이트',
    `<p class="page-lead">판례를 실무로 번역합니다.</p>
  <p>매주 1회, 핵심 판례 하나를 골라 근로자와 사용자, 그리고 HR 실무자가 지금 점검할 항목으로 정리합니다.</p>`)}
  <section class="panel detail">
  ${subscribeButton()}
  <ul class="index-list insight-list">${INSIGHTS.map(i =>
    `<li><a href="/insight/${esc(i.slug)}">${esc(i.title)}</a> <span>${metaLine(i)}</span><p class="insight-desc">${esc(i.description)}</p></li>`).join('')}</ul>
  </section>`;
  return layout({
    title: `노무 인사이트 — 판례를 실무로 번역 | ${SITE.name}`,
    description: '매주 1회 핵심 노동법 판례를 HR 실무 점검 항목으로 번역하는 노무서치 칼럼. 통상임금, 해고, 연차수당 등 주요 쟁점.',
    keywords: '노무 인사이트, 노동법 칼럼, 통상임금 판례, HR 실무, 판례 해설',
    path: '/insights', body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Blog', name: '노무 인사이트',
      url: `${SITE.domain}/insights`, inLanguage: 'ko-KR',
      publisher: { '@type': 'Organization', name: SITE.name },
    },
  });
}

export function insightPage(i) {
  const body = `${pageHead(esc(i.title),
    `<p class="page-lead">${esc(i.description)}</p>
  <p>${metaLine(i)} · ${esc(i.caseCite)}</p>`)}
  <section class="panel detail insight-article">
  ${shareBar(`/insight/${i.slug}`, `${i.title} | ${SITE.name}`, i.description)}
  ${i.sections.map(s => `<h2>${esc(s.heading)}</h2>${s.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}
  <p class="check">${esc(i.disclaimer)}</p>
  <p>원문 출처: <a href="${esc(i.sourceUrl)}" rel="noopener" target="_blank">${esc(i.caseCite)} — 법제처 국가법령정보센터</a></p>
  ${(i.related || []).length ? `<h2>관련 자료</h2><ul class="index-list">${i.related.map(r =>
    `<li><a href="${esc(r.href)}">${esc(r.label)}</a></li>`).join('')}</ul>` : ''}
  ${subscribeButton()}
  <p><a href="/insights">← 노무 인사이트 목록으로</a></p>
  </section>`;
  return layout({
    title: `${i.title} | 노무 인사이트 — ${SITE.name}`,
    description: i.description,
    keywords: `${i.title}, 노무 인사이트, 통상임금, 노동법 판례 해설, HR 실무`,
    path: `/insight/${i.slug}`, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: i.title,
      description: i.description, datePublished: i.date, inLanguage: 'ko-KR',
      author: { '@type': 'Organization', name: i.author },
      publisher: { '@type': 'Organization', name: SITE.name },
      mainEntityOfPage: `${SITE.domain}/insight/${i.slug}`,
    },
  });
}

const xmlEsc = s => String(s ?? '').replace(/[<>&'"]/g, c =>
  ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

export function insightsRss() {
  const items = INSIGHTS.map(i => `  <item>
    <title>${xmlEsc(i.title)}</title>
    <link>${SITE.domain}/insight/${xmlEsc(i.slug)}</link>
    <guid isPermaLink="true">${SITE.domain}/insight/${xmlEsc(i.slug)}</guid>
    <description>${xmlEsc(i.description)}</description>
    <pubDate>${new Date(`${i.date}T09:00:00+09:00`).toUTCString()}</pubDate>
    <author>${xmlEsc(i.author)}</author>
    <category>${xmlEsc(i.category)}</category>
  </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>노무 인사이트 — ${xmlEsc(SITE.name)}</title>
  <link>${SITE.domain}/insights</link>
  <description>판례를 실무로 번역하는 매주 1회 노무 칼럼</description>
  <language>ko-KR</language>
${items}
</channel>
</rss>`;
}
