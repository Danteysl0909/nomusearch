// 쟁점 추출 + 유사도 검색 (키워드 기반)
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const coreCases = JSON.parse(readFileSync(join(dataDir, 'core-cases.json'), 'utf8'));
const { issues: ISSUES, synonyms: SYNONYMS, examples: EXAMPLES } =
  JSON.parse(readFileSync(join(dataDir, 'issues.json'), 'utf8'));
const qa = JSON.parse(readFileSync(join(dataDir, 'qa-data.json'), 'utf8'));
// qa.rows: [제목, 날짜, 문서번호, 질의요지, 회시요지]
const qaRows = qa.rows.map((r, i) => ({
  id: i + 1, title: r[0], date: r[1], docNo: r[2], question: r[3], answer: r[4],
  hayTitle: (r[0] || '').toLowerCase(),
  hayBody: ((r[3] || '') + ' ' + (r[4] || '')).toLowerCase(),
}));

export { coreCases, qaRows, EXAMPLES };
// 표시 건수는 데이터 파일의 count 메타값이 아니라 실제 행 수에서 계산한다.
// 데이터셋(rows/core-cases)만 교체하면 홈·목록·헬스체크 숫자가 자동 갱신된다.
export const QA_META = { source: qa.source, baseDate: qa.baseDate, count: qaRows.length };
export const CORE_COUNTS = {
  case: coreCases.filter(c => c.type === 'case').length,
  qa: coreCases.filter(c => c.type === 'qa').length,
  total: coreCases.length,
};

const PARTICLES = /(은|는|이|가|을|를|에|의|와|과|도|로|으로|에서|에게|한테|부터|까지|보다|처럼|마다|조차|마저|이나|나|든지|라도|이면|면|고|며|서|지|게|도록|려고|니까|지만|는데|던|는)$/;

export function tokenize(text) {
  const raw = (text || '').toLowerCase().split(/[^가-힣a-z0-9]+/).filter(Boolean);
  const tokens = new Set();
  for (const t of raw) {
    if (t.length < 2) continue;
    tokens.add(t);
    const stripped = t.replace(PARTICLES, '');
    if (stripped.length >= 2 && stripped !== t) tokens.add(stripped);
    if (SYNONYMS[t]) tokens.add(SYNONYMS[t]);
    if (SYNONYMS[stripped]) tokens.add(SYNONYMS[stripped]);
  }
  return [...tokens];
}

export function extractIssues(text) {
  const lower = (text || '').toLowerCase();
  const found = [];
  for (const issue of ISSUES) {
    const hits = issue.terms.filter(term => lower.includes(term.toLowerCase()));
    if (hits.length) found.push({ name: issue.name, terms: hits, score: hits.length });
  }
  return found.sort((a, b) => b.score - a.score);
}

function scoreText(hayTitle, hayBody, tokens, issueTerms) {
  let score = 0;
  for (const t of tokens) {
    if (hayTitle.includes(t)) score += 3;
    else if (hayBody.includes(t)) score += 1;
  }
  for (const t of issueTerms) {
    if (hayTitle.includes(t)) score += 4;
    else if (hayBody.includes(t)) score += 2;
  }
  return score;
}

export function searchLocal(text, limit = 20) {
  const tokens = tokenize(text);
  const foundIssues = extractIssues(text);
  const issueTerms = [...new Set(foundIssues.flatMap(i => i.terms.map(t => t.toLowerCase())))];
  const issueNames = new Set(foundIssues.map(i => i.name));

  const core = coreCases.map(c => {
    const hayTitle = (c.title + ' ' + c.cite).toLowerCase();
    const hayBody = (c.keywords + ' ' + c.facts + ' ' + c.holding).toLowerCase();
    let score = scoreText(hayTitle, hayBody, tokens, issueTerms);
    score += c.issues.filter(i => issueNames.has(i)).length * 6;
    return { kind: c.type === 'case' ? '판례' : '질의회시', core: true, score, item: c };
  }).filter(r => r.score > 0);

  const qaHits = [];
  for (const row of qaRows) {
    const score = scoreText(row.hayTitle, row.hayBody, tokens, issueTerms);
    if (score > 0) qaHits.push({ kind: '질의회시', core: false, score, item: row });
  }

  const merged = [...core, ...qaHits].sort((a, b) => b.score - a.score).slice(0, limit);
  const max = merged[0]?.score || 1;
  return {
    issues: foundIssues.map(i => i.name),
    keywords: tokens.slice(0, 12),
    results: merged.map(r => ({ ...r, similarity: Math.min(99, Math.round((r.score / max) * 100)) })),
  };
}

export function getCoreCase(id) { return coreCases.find(c => c.id === id) || null; }
export function getQaRow(id) { return qaRows[Number(id) - 1] || null; }
