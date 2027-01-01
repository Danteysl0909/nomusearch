// 라우팅 핸들러 — 로컬 서버(server.js)와 Vercel 함수(api/index.js)가 공유한다.
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { searchLocal, getCoreCase, getQaRow, coreCases, qaRows, EXAMPLES, CORE_COUNTS } from './search.js';
import { searchLive, liveEnabled } from './lawapi.js';
import { SITE, homePage, coreCasePage, qaPage, listPage, casesPage, feedbackPage, topicPage, topicsIndexPage, notFoundPage, FEEDBACK_CATEGORIES, esc } from './render.js';
import { TOPICS, getTopic, topicCoreItems, topicQaItems } from './topics.js';
import { calculatorsPage, ratesPage, checklistPage } from './tools.js';
import { salaryPage, salaryBracketPage, SALARY_BRACKETS } from './salary.js';
import { foreignHubPage, foreignTopicPage, FOREIGN_SLUGS, FOREIGN_LANG_CODES } from './foreign.js';
import { INSIGHTS, getInsight, insightsPage, insightPage, insightsRss } from './insights.js';
import { JP_CASES, getJpCase, jpHomePage, jpCasesPage, jpCasePage, comparePage, jpKoreaPage } from './japan.js';
import { foreignCalcPage } from './foreign-calc.js';
import { todayPage } from './today.js';
import { GUIDES, getGuide, guidesIndexPage, guidePage } from './guides.js';

const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const staticFiles = {
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/feedback.js': ['feedback.js', 'text/javascript; charset=utf-8'],
  '/share.js': ['share.js', 'text/javascript; charset=utf-8'],
  '/calculators.js': ['calculators.js', 'text/javascript; charset=utf-8'],
  '/checklist.js': ['checklist.js', 'text/javascript; charset=utf-8'],
  '/salary.js': ['salary.js', 'text/javascript; charset=utf-8'],
  '/foreign-calc.js': ['foreign-calc.js', 'text/javascript; charset=utf-8'],
  '/logo.webp': ['logo.webp', 'image/webp'],
  '/favicon.ico': ['favicon.ico', 'image/x-icon'],
  '/favicon.png': ['favicon.png', 'image/png'],
  '/favicon-16x16.png': ['favicon-16x16.png', 'image/png'],
  '/favicon-32x32.png': ['favicon-32x32.png', 'image/png'],
  '/favicon-48x48.png': ['favicon-48x48.png', 'image/png'],
  '/apple-touch-icon.png': ['apple-touch-icon.png', 'image/png'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
  '/site.webmanifest': ['site.webmanifest', 'application/manifest+json; charset=utf-8'],
};

function send(res, status, type, body, cache = 'public, max-age=3600') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': cache });
  res.end(body);
}
const html = (res, body, status = 200) => send(res, status, 'text/html; charset=utf-8', body);
const json = (res, obj, status = 200) =>
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(obj), 'no-store');

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 20000) req.destroy(); });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

// Google은 1970년 이전 lastmod를 "Invalid date"로 거부한다(1962~1969년 질의회시 10건).
// 형식이 깨졌거나 범위 밖인 날짜는 lastmod를 생략한다.
function validLastmod(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
  if (!m) return undefined;
  const [y, mo, da] = m.slice(1).map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, da));
  const real = dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === da;
  return real && y >= 1970 && dt.getTime() <= Date.now() ? d : undefined;
}

function sitemap() {
  const urls = [
    { loc: '/', priority: '1.0' }, { loc: '/cases', priority: '0.8' }, { loc: '/core-qa', priority: '0.8' }, { loc: '/qa', priority: '0.8' }, { loc: '/feedback', priority: '0.4' },
    { loc: '/topics', priority: '0.9' }, { loc: '/today', priority: '0.9' }, { loc: '/jp', priority: '0.9' }, { loc: '/jp/cases', priority: '0.9' }, { loc: '/jp/compare', priority: '0.9' }, { loc: '/compare', priority: '0.9' }, { loc: '/jp/korea', priority: '0.9' },
    ...JP_CASES.map(c => ({ loc: `/jp/case/${c.slug}`, lastmod: validLastmod(c.date), priority: '0.8' })), { loc: '/calculators', priority: '0.9' }, { loc: '/salary', priority: '0.9' },
    ...SALARY_BRACKETS.map(n => ({ loc: `/salary/${n}`, priority: '0.8' })), { loc: '/foreign-workers', priority: '0.9' },
    ...FOREIGN_SLUGS.map(slug => ({ loc: `/foreign-workers/${slug}`, priority: '0.8' })),
    { loc: '/foreign-workers/calculator', priority: '0.9' },
    ...FOREIGN_LANG_CODES.filter(l => l !== 'en').flatMap(l => [
      { loc: `/foreign-workers/${l}`, priority: '0.9' },
      { loc: `/foreign-workers/${l}/calculator`, priority: '0.9' },
      ...FOREIGN_SLUGS.map(slug => ({ loc: `/foreign-workers/${l}/${slug}`, priority: '0.8' })),
    ]), { loc: '/rates', priority: '0.9' }, { loc: '/checklist', priority: '0.8' }, { loc: '/guides', priority: '0.9' },
    ...GUIDES.map(g => ({ loc: `/guide/${g.slug}`, priority: '0.9' })), { loc: '/insights', priority: '0.9' },
    ...INSIGHTS.map(i => ({ loc: `/insight/${i.slug}`, lastmod: validLastmod(i.date), priority: '0.9' })),
    ...TOPICS.map(t => ({ loc: `/topic/${t.slug}`, priority: '0.9' })),
    ...coreCases.map(c => ({ loc: `/case/${c.id}`, lastmod: validLastmod(c.date), priority: '0.9' })),
    ...qaRows.map(r => ({ loc: `/qa/${r.id}`, lastmod: validLastmod(r.date), priority: '0.6' })),
  ];
  const body = urls.map(u =>
    `  <url><loc>${SITE.domain}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  // Vercel rewrite는 원래 경로를 __path 쿼리로 넘긴다(함수에는 목적지 경로가 보일 수 있음).
  // 로컬 서버에서는 __path가 없으므로 req.url 경로를 그대로 쓴다.
  const rawPath = url.searchParams.get('__path');
  const matched = req.headers && req.headers['x-matched-path'];
  let path = rawPath !== null ? '/' + rawPath.replace(/^\/+/, '')
    : (url.pathname === '/api/index.js' || url.pathname === '/api/index') && matched ? matched
    : url.pathname;
  path = decodeURIComponent(path).replace(/\/+$/, '') || '/';

  try {
    if (staticFiles[path]) {
      const [file, type] = staticFiles[path];
      // 바이너리(로고·파비콘)도 깨지지 않게 Buffer 그대로 보낸다.
      return send(res, 200, type, readFileSync(join(publicDir, file)), 'public, max-age=86400');
    }
    if (path === '/robots.txt') {
      return send(res, 200, 'text/plain; charset=utf-8',
        // 네이버 검색 로봇(Yeti)과 구글 등 모든 검색 로봇 허용.
        `User-agent: Yeti\nAllow: /\nDisallow: /api/\n\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
    }
    if (path === '/sitemap.xml') return send(res, 200, 'application/xml; charset=utf-8', sitemap());
    if (path === '/') return html(res, homePage(EXAMPLES, {
      qa: qaRows.length, coreCase: CORE_COUNTS.case, coreQa: CORE_COUNTS.qa,
    }));

    if (path === '/cases' || path === '/core-qa') {
      return html(res, casesPage(coreCases, {
        field: url.searchParams.get('field') || '',
        type: path === '/core-qa' || url.searchParams.get('type') === 'qa' ? 'qa' : 'case',
        q: url.searchParams.get('q') || '',
      }));
    }
    if (path === '/qa') {
      const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
      const per = 100;
      const slice = qaRows.slice((page - 1) * per, page * per);
      const items = slice.map(r => ({ kind: '질의회시', href: `/qa/${r.id}`, label: r.title, meta: `${r.docNo} · ${r.date}` }));
      if (page * per < qaRows.length) items.push({ href: `/qa?page=${page + 1}`, label: '다음 페이지 →', meta: '' });
      return html(res, listPage({
        title: `고용노동부 질의회시 검색·목록 (${page}페이지) | ${SITE.name}`,
        description: `고용노동부 노동포털 질의회시 ${qaRows.length.toLocaleString()}건 목록. 근로기준법, 임금체불, 근로시간, 해고, 연차수당 등 노동법 행정해석·질의회시를 찾아보세요.`,
        path: '/qa', heading: `고용노동부 질의회시 (${qaRows.length.toLocaleString()}건)`, items,
      }));
    }
    if (path === '/jp') return html(res, jpHomePage());
    if (path === '/jp/cases') return html(res, jpCasesPage());
    if (path === '/jp/compare') return html(res, comparePage('ja'));
    if (path === '/compare') return html(res, comparePage('ko'));
    if (path === '/jp/korea') return html(res, jpKoreaPage());
    const jpCaseMatch = path.match(/^\/jp\/case\/([a-z0-9-]+)$/);
    if (jpCaseMatch) {
      const c = getJpCase(jpCaseMatch[1]);
      if (!c) return html(res, notFoundPage(), 404);
      return html(res, jpCasePage(c));
    }
    if (path === '/today') return html(res, todayPage(url.searchParams.get('d')));
    if (path === '/topics') return html(res, topicsIndexPage());
    if (path === '/calculators') return html(res, calculatorsPage());
    if (path === '/salary') return html(res, salaryPage());
    const salaryBracketMatch = path.match(/^\/salary\/(\d+)$/);
    if (salaryBracketMatch) {
      const page = salaryBracketPage(Number(salaryBracketMatch[1]));
      if (!page) return html(res, notFoundPage(), 404);
      return html(res, page);
    }
    if (path === '/foreign-workers') return html(res, foreignHubPage('en'));
    if (path === '/foreign-workers/calculator') return html(res, foreignCalcPage('en'));
    const foreignLangMatch = path.match(/^\/foreign-workers\/(vi|zh|th|id|uz|ne|km)(?:\/([a-z0-9-]+))?$/);
    if (foreignLangMatch) {
      const page = foreignLangMatch[2] === 'calculator'
        ? foreignCalcPage(foreignLangMatch[1])
        : foreignLangMatch[2]
        ? foreignTopicPage(foreignLangMatch[2], foreignLangMatch[1])
        : foreignHubPage(foreignLangMatch[1]);
      if (!page) return html(res, notFoundPage(), 404);
      return html(res, page);
    }
    const foreignMatch = path.match(/^\/foreign-workers\/([a-z0-9-]+)$/);
    if (foreignMatch) {
      const page = foreignTopicPage(foreignMatch[1], 'en');
      if (!page) return html(res, notFoundPage(), 404);
      return html(res, page);
    }
    if (path === '/guides') return html(res, guidesIndexPage());
    const guideMatch = path.match(/^\/guide\/([a-z0-9-]+)$/);
    if (guideMatch) {
      const guide = getGuide(guideMatch[1]);
      if (!guide) return html(res, notFoundPage(), 404);
      return html(res, guidePage(guide));
    }
    if (path === '/rates') return html(res, ratesPage());
    if (path === '/checklist') return html(res, checklistPage());
    if (path === '/insights') return html(res, insightsPage());
    if (path === '/insights.xml') return send(res, 200, 'application/rss+xml; charset=utf-8', insightsRss());
    const insightMatch = path.match(/^\/insight\/([a-z0-9-]+)$/);
    if (insightMatch) {
      const insight = getInsight(insightMatch[1]);
      if (!insight) return html(res, notFoundPage(), 404);
      return html(res, insightPage(insight));
    }
    const topicMatch = path.match(/^\/topic\/([a-z0-9-]+)$/);
    if (topicMatch) {
      const topic = getTopic(topicMatch[1]);
      if (!topic) return html(res, notFoundPage(), 404);
      return html(res, topicPage(topic, {
        cases: topicCoreItems(topic, 'case'),
        coreQa: topicCoreItems(topic, 'qa'),
        qaItems: topicQaItems(topic),
      }));
    }
    const caseMatch = path.match(/^\/case\/(core-\d+)$/);
    if (caseMatch) {
      const c = getCoreCase(caseMatch[1]);
      if (!c) return html(res, notFoundPage(), 404);
      return html(res, coreCasePage(c));
    }
    const qaMatch = path.match(/^\/qa\/(\d+)$/);
    if (qaMatch) {
      const row = getQaRow(qaMatch[1]);
      if (!row) return html(res, notFoundPage(), 404);
      return html(res, qaPage(row));
    }

    if ((path === '/api/search' || path === '/_search') && req.method === 'POST') {
      const { text } = JSON.parse(await readBody(req) || '{}');
      if (!text || String(text).trim().length < 5) {
        return json(res, { error: '케이스를 5자 이상 입력해 주세요.' }, 400);
      }
      const local = searchLocal(String(text).slice(0, 5000));
      const live = await searchLive(local.issues.length ? local.issues : local.keywords);
      return json(res, {
        issues: local.issues,
        results: local.results.map(r => r.core ? {
          kind: r.kind, classification: r.kind === '판례' ? '핵심판례' : '주요 질의회시',
          similarity: r.similarity, title: r.item.title, cite: r.item.cite,
          date: r.item.date, summary: r.item.holding,
          href: `/case/${r.item.id}`, sourceUrl: r.item.url,
        } : {
          kind: r.kind, classification: null, similarity: r.similarity, title: r.item.title, cite: r.item.docNo,
          date: r.item.date, summary: r.item.answer, href: `/qa/${r.item.id}`,
          sourceUrl: 'https://labor.moel.go.kr/cmmt/iqrs_list.do',
        }),
        live,
        disclaimer: '정보 도구이며 법률 자문이 아닙니다.',
      });
    }
    if (path === '/feedback') return html(res, feedbackPage());

    if (path === '/_feedback' && req.method === 'POST') {
      const { category, content, website } = JSON.parse(await readBody(req) || '{}');
      if (website) return json(res, { ok: true, mode: 'issue' }); // 허니팟: 봇은 조용히 무시
      const cat = FEEDBACK_CATEGORIES.includes(category) ? category : '기타';
      const text = String(content || '').trim().slice(0, 2000);
      if (text.length < 5) return json(res, { error: '내용을 5자 이상 입력해 주세요.' }, 400);
      const repo = process.env.FEEDBACK_REPO || 'Danteysl0909/nomusearch';
      const title = `[개선 요청] ${cat}: ${text.split('\n')[0].slice(0, 60)}`;
      const issueBody = `카테고리: ${cat}\n\n${text}\n\n---\n노무서치 개선 요청 폼에서 접수 (개인정보 미수집)`;
      const token = process.env.GITHUB_TOKEN;
      if (token) {
        const r = await fetch(`https://api.github.com/repos/${repo}/issues`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json',
            'Content-Type': 'application/json', 'User-Agent': 'nomusearch-feedback',
          },
          body: JSON.stringify({ title, body: issueBody, labels: ['feedback'] }),
        });
        if (r.ok) return json(res, { ok: true, mode: 'issue' });
        console.error('feedback issue create failed', r.status);
        // 토큰이 있어도 실패하면 아래 대안으로 폴백
      }
      // 대안: 토큰 없이 GitHub 이슈 작성 화면(내용 미리 채움)으로 연결
      const issueUrl = `https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(issueBody)}`;
      return json(res, { ok: true, mode: 'link', issueUrl });
    }

    if (path === '/api/health' || path === '/_health' || path === '/healthz') {
      return json(res, {
        ok: true, liveApi: liveEnabled(), qaCount: qaRows.length,
        coreCaseCount: CORE_COUNTS.case, coreQaCount: CORE_COUNTS.qa, jpCaseCount: JP_CASES.length,
      });
    }

    return html(res, notFoundPage(), 404);
  } catch (err) {
    console.error(err);
    return json(res, { error: '서버 오류가 발생했습니다.' }, 500);
  }
}
