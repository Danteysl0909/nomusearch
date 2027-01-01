// 일본 섹션(일본어 UI) + 한일 비교(한국어/일본어) + 일본어 한국 노동법 안내
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { SITE, layout, pageHead, shareBar, esc, kindBadge } from './render.js';

const dataPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'japan-cases.json');
export const JP_CASES = JSON.parse(readFileSync(dataPath, 'utf8'))
  .slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
export const getJpCase = slug => JP_CASES.find(c => c.slug === slug);
export const JP_COURT_SEARCH = 'https://www.courts.go.jp/hanrei/search1/index.html';

const ja = (opts) => layout({ lang: 'ja', section: 'jp', ...opts });
const jpCrumb = `<p class="crumb"><a href="/jp">労務サーチ（日本）</a></p>`;

export function jpHomePage() {
  const body = `${pageHead('日本の労働判例を、実務の言葉で',
    `<p class="page-lead">日本の重要な労働判例${JP_CASES.length}件を、事案・判旨・実務チェックポイントで整理しました。</p>
  <p>解雇、就業規則の不利益変更、配転、労働時間、同一労働同一賃金まで。韓国との比較や、韓国の労働法ガイドもあわせてご覧いただけます。</p>`)}
  <section class="panel detail">
  <h2>メニュー</h2>
  <ul class="index-list">
    <li><a href="/jp/cases">日本の重要労働判例（${JP_CASES.length}件）</a> <span>最高裁判所の主要判決を分野別に</span></li>
    <li><a href="/jp/compare">日韓労働法比較</a> <span>解雇・年次有給休暇・最低賃金・退職金・労働時間</span></li>
    <li><a href="/jp/korea">韓国の労働法ガイド</a> <span>韓国で働く・韓国法人を運営する方へ</span></li>
    <li><a href="/">労務サーチ（韓国）</a> <span>韓国の判例・行政解釈検索</span></li>
  </ul>
  <h2>キーワードで探す</h2>
  <div class="topic-links"><a class="chip" href="/jp/cases">解雇 判例</a><a class="chip" href="/jp/cases">就業規則 不利益変更 判例</a><a class="chip" href="/jp/cases">配転・転勤 判例</a><a class="chip" href="/jp/cases">労働時間・割増賃金 判例</a><a class="chip" href="/jp/cases">同一労働同一賃金 判例</a><a class="chip" href="/jp/cases">雇止め 判例</a><a class="chip" href="/jp/compare">日韓労働法比較</a><a class="chip" href="/jp/korea">韓国の労働法</a><a class="chip" href="/salary">韓国・日本 年収手取り比較</a></div>
  <h2>最近の重要判例</h2>
  <ul class="index-list">${JP_CASES.slice(0, 5).map(c =>
    `<li>${kindBadge('判例')} <a href="/jp/case/${esc(c.slug)}">${esc(c.nameJa)} — ${esc(c.titleJa)}</a> <span>${esc(c.date)}</span></li>`).join('')}</ul>
  <p class="check">本ページは公開判例を整理した情報提供であり、法律相談ではありません。具体的な事案は弁護士・社会保険労務士等にご相談ください。判例原文は裁判所の裁判例検索で事件名から確認できます。</p>
  </section>`;
  return ja({
    title: `日本の労働判例検索・解雇・就業規則・同一労働同一賃金｜日韓労働法比較 | 労務サーチ（日本）`,
    description: '日本の重要労働判例を事案・判旨・実務チェックポイントで整理。解雇、就業規則、配転、労働時間、同一労働同一賃金、日韓労働法比較、韓国の労働法ガイド。',
    keywords: '労働判例 検索, 解雇 判例, 就業規則 不利益変更 判例, 配転 判例, 労働時間 判例, 同一労働同一賃金 判例, 雇止め 判例, 日韓 労働法 比較, 韓国 労働法, 労務サーチ',
    path: '/jp', body, hreflang: [{ lang: 'ko', path: '/' }, { lang: 'ja', path: '/jp' }],
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', name: `労務サーチ（日本）`, url: `${SITE.domain}/jp`, inLanguage: 'ja-JP', description: '日本の労働判例と日韓労働法比較' },
  });
}

export function jpCasesPage() {
  const fields = [...new Set(JP_CASES.map(c => c.fieldJa))];
  const body = `${pageHead(`日本の重要労働判例（${JP_CASES.length}件）`,
    `<p class="page-lead">最高裁判所の主要な労働判決を、分野ごとに整理しました。</p>
  <p>各判例で事案の概要、判旨、実務チェックポイントを確認できます。原文は裁判所公式サイトでご確認ください。</p>`)}
  <section class="panel detail">
  ${jpCrumb}
  <p><a href="/jp/compare">日韓労働法比較</a> · <a href="/jp/korea">韓国の労働法ガイド</a> · <a href="/jp">労務サーチ（日本）トップ</a></p>
  ${fields.map(f => `<h2>${esc(f)}</h2><ul class="index-list">${JP_CASES.filter(c => c.fieldJa === f).map(c =>
    `<li>${kindBadge('判例')} <a href="/jp/case/${esc(c.slug)}">${esc(c.nameJa)} — ${esc(c.titleJa)}</a> <span>${esc(c.courtJa)} ${esc(c.date)}</span></li>`).join('')}</ul>`).join('')}
  </section>`;
  return ja({
    title: `日本の重要労働判例一覧 — 解雇・就業規則・配転・労働時間・同一労働同一賃金 | 労務サーチ（日本）`,
    description: '日本食塩製造事件、高知放送事件、電通事件、ハマキョウレックス事件など、日本の重要労働判例を分野別に整理した一覧。',
    keywords: '労働判例 一覧, 重要労働判例, 日本食塩製造事件, 高知放送事件, 電通事件, ハマキョウレックス事件, 解雇 判例, 就業規則 判例, 配転 判例',
    path: '/jp/cases', body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '日本の重要労働判例', url: `${SITE.domain}/jp/cases`, inLanguage: 'ja-JP' },
  });
}

export function jpCasePage(c) {
  const others = JP_CASES.filter(x => x.fieldJa === c.fieldJa && x.slug !== c.slug).slice(0, 4);
  const body = `${pageHead(esc(`${c.nameJa} — ${c.titleJa}`),
    `<p class="page-lead">${esc(c.courtJa)} ${esc(c.date)}判決・${esc(c.fieldJa)}</p>`)}
  <section class="panel detail">
  <p class="crumb"><a href="/jp">労務サーチ（日本）</a> › <a href="/jp/cases">日本の重要労働判例</a> › ${esc(c.fieldJa)}</p>
  ${shareBar(`/jp/case/${c.slug}`, `${c.nameJa} | 労務サーチ（日本）`, c.titleJa, 'ja')}
  <h2>事案の概要</h2><p>${esc(c.factsJa)}</p>
  <h2>判旨</h2><p>${esc(c.holdingJa)}</p>
  <h2>実務チェックポイント</h2><p class="check">${esc(c.checkJa)}</p>
  <p>原文確認: <a href="${JP_COURT_SEARCH}" rel="noopener" target="_blank">裁判所 裁判例検索（公式）で「${esc(c.nameJa)}」を検索</a></p>
  ${others.length ? `<h2>同じ分野の判例</h2><ul class="index-list">${others.map(o =>
    `<li><a href="/jp/case/${esc(o.slug)}">${esc(o.nameJa)} — ${esc(o.titleJa)}</a> <span>${esc(o.date)}</span></li>`).join('')}</ul>` : ''}
  <p><a href="/jp/cases">← 日本の重要労働判例一覧へ</a> · <a href="/jp/compare">日韓労働法比較</a> · <a href="/jp/korea">韓国の労働法ガイド</a> · <a href="/jp">労務サーチ（日本）</a></p>
  </section>`;
  return ja({
    title: `${c.nameJa} — ${c.titleJa} | 労務サーチ（日本）`,
    description: `${c.nameJa}（${c.courtJa} ${c.date}）の事案・判旨・実務チェックポイント。${c.holdingJa.slice(0, 90)}`,
    keywords: `${c.nameJa}, ${c.fieldJa}, 労働判例, ${c.titleJa}`,
    path: `/jp/case/${c.slug}`, body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'Article', headline: `${c.nameJa} — ${c.titleJa}`, datePublished: c.date, inLanguage: 'ja-JP', author: { '@type': 'Organization', name: '労務サーチ' }, mainEntityOfPage: `${SITE.domain}/jp/case/${c.slug}` },
  });
}

const COMPARE = [
  { ko: '해고', ja: '解雇', krKo: '근로기준법 제23조: 정당한 이유 없는 해고 금지. 경영상 해고는 제24조 요건(긴박한 경영상 필요, 해고회피 노력, 공정한 기준, 50일 전 협의). 해고예고 30일 또는 해고예고수당.', krJa: '勤労基準法23条：正当な理由のない解雇は禁止。経営上の解雇は24条の要件（緊迫した経営上の必要、解雇回避努力、公正な基準、50日前の協議）。解雇予告は30日または予告手当。', jpKo: '노동계약법 제16조: 객관적으로 합리적인 이유가 없고 사회통념상 상당하지 않으면 해고권 남용으로 무효. 해고예고 30일 또는 예고수당(노동기준법 제20조).', jpJa: '労働契約法16条：客観的に合理的な理由を欠き社会通念上相当でなければ解雇権濫用で無効。解雇予告は30日または予告手当（労働基準法20条）。' },
  { ko: '연차휴가', ja: '年次有給休暇', krKo: '1년 80% 이상 출근 시 15일, 3년 이상 매 2년 1일 가산, 최대 25일. 1년 미만은 월 개근 시 1일.', krJa: '1年間80%以上出勤で15日、3年以上は2年ごとに1日加算、最大25日。1年未満は月ごとに1日。', jpKo: '6개월 계속근무·80% 이상 출근 시 10일, 근속에 따라 최대 20일. 연 10일 이상 부여자는 5일 사용 의무(사용자 지정).', jpJa: '6か月継続勤務・8割以上出勤で10日、勤続により最大20日。10日以上付与される労働者には年5日の取得義務（使用者の時季指定）。' },
  { ko: '최저임금', ja: '最低賃金', krKo: '전국 단일. 2027년 시간급 10,700원(월 2,236,300원).', krJa: '全国一律。2027年は時間額10,700ウォン（月2,236,300ウォン）。', jpKo: '도도부현별 지역별 최저임금. 2025년도 전국 가중평균 1,121엔, 도쿄 1,226엔, 최저 1,023엔.', jpJa: '都道府県ごとの地域別最低賃金。2025年度の全国加重平均は1,121円、東京1,226円、最低1,023円。' },
  { ko: '퇴직금', ja: '退職金', krKo: '법정 의무. 계속근로 1년 이상이면 30일분 평균임금 × 근속연수(퇴직급여법).', krJa: '法定の義務。継続勤務1年以上で、30日分の平均賃金×勤続年数（退職給与法）。', jpKo: '법정 의무 없음. 취업규칙 등에 정한 경우에만 지급 의무 발생. 기업연금(DB/DC) 병행이 일반적.', jpJa: '法定の義務はない。就業規則等で定めた場合にのみ支払義務が生じる。企業年金（DB/DC）の併用が一般的。' },
  { ko: '근로시간', ja: '労働時間', krKo: '주 40시간, 연장 포함 주 52시간 상한. 연장·야간·휴일 가산 50% 이상.', krJa: '週40時間、延長を含め週52時間が上限。時間外・深夜・休日の割増は50%以上。', jpKo: '주 40시간·1일 8시간. 36협정으로 연장 가능, 원칙 월 45시간·연 360시간 상한(특별조항 시 연 720시간 등). 가산 25% 이상, 월 60시간 초과분 50%.', jpJa: '週40時間・1日8時間。三六協定で延長可能、原則月45時間・年360時間が上限（特別条項で年720時間等）。割増25%以上、月60時間超は50%。' },
];
const COMPARE_SOURCES = [
  ['https://www.law.go.kr/법령/근로기준법', '법제처 국가법령정보센터 근로기준법', '法制処 国家法令情報センター 勤労基準法'],
  ['https://laws.e-gov.go.jp/law/322AC0000000049', '일본 e-Gov 노동기준법', 'e-Gov 労働基準法'],
  ['https://laws.e-gov.go.jp/law/419AC0000000128', '일본 e-Gov 노동계약법', 'e-Gov 労働契約法'],
  ['https://www.check-roudou.mhlw.go.jp/law/saiteichingin.html', '일본 후생노동성 최저임금', '厚生労働省 最低賃金'],
  ['/rates', '노무서치 2027년 최저임금·요율', '労務サーチ 2027年最低賃金・料率'],
];

export function comparePage(lang = 'ko') {
  const isJa = lang === 'ja';
  const rows = COMPARE.map(r => `<tr><th>${esc(isJa ? r.ja : r.ko)}</th><td>${esc(isJa ? r.krJa : r.krKo)}</td><td>${esc(isJa ? r.jpJa : r.jpKo)}</td></tr>`).join('');
  const body = `${pageHead(isJa ? '日韓労働法比較' : '한일 노동법 비교',
    isJa ? `<p class="page-lead">解雇・年次有給休暇・最低賃金・退職金・労働時間を、韓国と日本で比べます。</p><p>制度の骨格は似ていますが、数字と手続に違いがあります。出典は公式情報のみです。</p>`
      : `<p class="page-lead">해고·연차·최저임금·퇴직금·근로시간을 한국과 일본으로 비교합니다.</p><p>제도의 뼈대는 비슷하지만 숫자와 절차가 다릅니다. 출처는 공식 정보만 사용합니다.</p>`)}
  <section class="panel detail">
  ${isJa ? jpCrumb : ''}
  ${shareBar(isJa ? '/jp/compare' : '/compare', isJa ? '日韓労働法比較 | 労務サーチ' : `한일 노동법 비교 | ${SITE.name}`, '', isJa ? 'ja' : 'ko')}
  <div class="table-wrap"><table class="rate-table">
    <thead><tr><th>${isJa ? '項目' : '항목'}</th><th>${isJa ? '韓国' : '한국'}</th><th>${isJa ? '日本' : '일본'}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
  <h2>${isJa ? '出典（公式）' : '출처(공식)'}</h2>
  <ul class="index-list">${COMPARE_SOURCES.map(([href, ko, jaLabel]) =>
    `<li><a href="${esc(href)}" ${href.startsWith('http') ? 'rel="noopener" target="_blank"' : ''}>${esc(isJa ? jaLabel : ko)}</a></li>`).join('')}</ul>
  <p class="check">${isJa ? '基準日：2026年12月29日。最低賃金など毎年変わる数値は、公式発表で最新額をご確認ください。本ページは情報提供であり法律相談ではありません。' : '기준일: 2026년 12월 29일. 최저임금 등 매년 바뀌는 수치는 공식 발표로 최신 금액을 확인하세요. 이 페이지는 정보 제공이며 법률 자문이 아닙니다.'}</p>
  <p>${isJa ? '<a href="/jp/cases">日本の重要労働判例</a> · <a href="/jp/korea">韓国の労働法ガイド</a> · <a href="/salary">韓国・日本 年収手取り比較</a> · <a href="/jp">労務サーチ（日本）</a>' : '<a href="/jp">노무서치(일본)</a> · <a href="/cases">한국 핵심판례</a>'}</p>
  </section>`;
  const opts = {
    title: isJa ? '日韓労働法比較 — 解雇・年休・最低賃金・退職金・労働時間 | 労務サーチ' : `한일 노동법 비교 — 해고·연차·최저임금·퇴직금·근로시간 | ${SITE.name}`,
    description: isJa ? '韓国と日本の解雇、年次有給休暇、最低賃金、退職金、労働時間を公式出典で比較。' : '한국과 일본의 해고, 연차휴가, 최저임금, 퇴직금, 근로시간을 공식 출처로 비교합니다.',
    keywords: isJa ? '日韓 労働法 比較, 韓国 解雇, 韓国 退職金, 最低賃金' : '한일 노동법 비교, 일본 해고, 일본 연차, 일본 최저임금, 일본 퇴직금',
    path: isJa ? '/jp/compare' : '/compare', body,
    hreflang: [{ lang: 'ko', path: '/compare' }, { lang: 'ja', path: '/jp/compare' }],
    jsonLd: { '@context': 'https://schema.org', '@type': 'Article', headline: isJa ? '日韓労働法比較' : '한일 노동법 비교', inLanguage: isJa ? 'ja-JP' : 'ko-KR', author: { '@type': 'Organization', name: isJa ? '労務サーチ' : SITE.name } },
  };
  return isJa ? ja(opts) : layout(opts);
}

export function jpKoreaPage() {
  const body = `${pageHead('韓国の労働法ガイド',
    `<p class="page-lead">韓国で働く方、韓国法人・支店を運営する日本企業向けの入口です。</p>
  <p>韓国の労働法は勤労基準法を中心に、解雇制限・年次有給休暇・退職金などが法定で定められています。日本との違いを押さえると実務の見通しが立ちます。</p>`)}
  <section class="panel detail">
  ${jpCrumb}
  ${shareBar('/jp/korea', '韓国の労働法ガイド | 労務サーチ（日本）', '', 'ja')}
  <h2>まず押さえる5点</h2>
  <ul class="index-list">
    <li><strong>解雇</strong> <span>正当な理由のない解雇は禁止（勤労基準法23条）。経営上の解雇には厳格な要件と50日前の協議が必要で、解雇予告は30日または予告手当。</span></li>
    <li><strong>年次有給休暇</strong> <span>1年間80%以上出勤で15日、勤続により最大25日。1年未満は月ごとに1日。</span></li>
    <li><strong>最低賃金</strong> <span>全国一律。2027年は時間額10,700ウォン。</span></li>
    <li><strong>退職金</strong> <span>日本と違い法定の義務。継続勤務1年以上で30日分の平均賃金×勤続年数。</span></li>
    <li><strong>労働時間</strong> <span>週40時間、延長を含め週52時間が上限。時間外・深夜・休日の割増は50%以上。</span></li>
  </ul>
  <h2>詳しく調べる</h2>
  <ul class="index-list">
    <li><a href="/jp/compare">日韓労働法比較</a> <span>項目ごとに韓国と日本を対比</span></li>
    <li><a href="/cases">韓国の核心判例（韓国語）</a> <span>通常賃金、解雇、年次手当などの重要判決</span></li>
    <li><a href="/">韓国の判例・行政解釈検索（韓国語）</a> <span>事案を入力すると類似判例・行政解釈を検索</span></li>
    <li><a href="/calculators">韓国の退職金・年次手当計算機（韓国語）</a> <span>通常賃金・平均賃金・退職金などを計算</span></li>
    <li><a href="/salary">韓国・日本 年収手取り比較</a> <span>年収から社会保険・税金を引いた月手取りを比較</span></li>
    <li><a href="/today">今日の判例（韓国語）</a> <span>韓国の核心労働判例を毎日1件</span></li>
    <li><a href="https://www.law.go.kr/법령/근로기준법" rel="noopener" target="_blank">勤労基準法原文（法制処・公式）</a></li>
  </ul>
  <p class="check">本ガイドは一般的な情報提供であり、韓国の法律相談ではありません。具体的な事案は韓国の公認労務士・弁護士にご相談ください。</p>
  </section>`;
  return ja({
    title: `韓国の労働法ガイド — 解雇・年休・最低賃金・退職金 | 労務サーチ（日本）`,
    description: '韓国の労働法の入口。解雇制限、年次有給休暇15〜25日、最低賃金、法定退職金、週52時間上限を日本語で整理し、韓国の判例検索へつなぎます。',
    keywords: '韓国 労働法, 韓国 解雇, 韓国 退職金, 韓国 最低賃金, 韓国 年次有給休暇',
    path: '/jp/korea', body,
    jsonLd: { '@context': 'https://schema.org', '@type': 'Article', headline: '韓国の労働法ガイド', inLanguage: 'ja-JP', author: { '@type': 'Organization', name: '労務サーチ' } },
  });
}
