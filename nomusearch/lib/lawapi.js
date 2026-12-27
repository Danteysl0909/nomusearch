// 법제처 국가법령정보 OPEN API 서버 프록시.
// 인증키(OC)는 환경변수 LAW_API_OC 에서만 읽으며, 클라이언트에 절대 노출하지 않는다.
const BASE = 'https://www.law.go.kr/DRF/lawSearch.do';

export function liveEnabled() {
  return Boolean(process.env.LAW_API_OC);
}

async function callApi(target, query, display = 10) {
  const oc = process.env.LAW_API_OC;
  if (!oc) return { ok: false, reason: 'no-oc', items: [], total: 0 };
  const params = new URLSearchParams({
    OC: oc, target, type: 'JSON', search: '2', query, display: String(display), page: '1',
  });
  try {
    const res = await fetch(`${BASE}?${params}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { ok: false, reason: `http-${res.status}`, items: [], total: 0 };
    const data = await res.json();
    const root = data.PrecService || data.CgmExpc || data[Object.keys(data)[0]] || {};
    if (root.resultCode && root.resultCode !== '00') {
      return { ok: false, reason: 'api-error', message: root.resultMsg || '', items: [], total: 0 };
    }
    const listKey = target === 'prec' ? 'prec' : 'cgmExpc';
    let items = root[listKey] || [];
    if (!Array.isArray(items)) items = [items];
    return { ok: true, total: Number(root.totalCnt || items.length), items };
  } catch (err) {
    return { ok: false, reason: 'network', message: String(err?.message || err), items: [], total: 0 };
  }
}

// 응답에서 OC가 포함된 상세링크를 제거하고, 공개 검색 페이지 링크로 교체한다.
function publicLink(kind, title) {
  const q = encodeURIComponent(title || '');
  return kind === '판례'
    ? `https://www.law.go.kr/precSc.do?menuId=7&subMenuId=47&tabMenuId=213&query=${q}`
    : `https://www.law.go.kr/cgmExpcSc.do?menuId=7&subMenuId=51&tabMenuId=237&query=${q}`;
}

export async function searchLive(keywords) {
  if (!liveEnabled()) return { enabled: false, precedents: [], interpretations: [] };
  const query = keywords.slice(0, 3).join(' ') || '근로기준법';
  const [prec, moel] = await Promise.all([
    callApi('prec', query, 10),
    callApi('moelCgmExpc', query, 10),
  ]);
  return {
    enabled: true,
    query,
    precedents: {
      ok: prec.ok, total: prec.total,
      items: prec.items.map(p => ({
        kind: '판례', title: p['사건명'] || '', cite: `${p['법원명'] || ''} ${p['선고일자'] || ''} ${p['사건번호'] || ''}`.trim(),
        date: p['선고일자'] || '', url: publicLink('판례', p['사건명']),
      })),
    },
    interpretations: {
      ok: moel.ok, total: moel.total,
      items: moel.items.map(m => ({
        kind: '법령해석', title: m['안건명'] || '', cite: m['안건번호'] || '', date: m['해석일자'] || '',
        url: publicLink('법령해석', m['안건명']),
      })),
    },
  };
}
