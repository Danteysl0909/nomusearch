// 서버 렌더링 HTML (SEO 메타 포함)
import { TOPICS } from './topics.js';

export const SITE = {
  name: '노무서치',
  domain: 'https://nomusearch.kr',
  title: '노무서치 — 한국·일본 노동법 판례 및 질의회시 검색 | 근로자와 사용자 모두를 위한 유사사례 검색',
  description: '한국·일본 노동법 판례 찾기와 질의회시 검색을 한곳에서. 해고·임금체불·연차수당·직장 내 괴롭힘 등 내 상황을 입력하면 관련 판례와 고용노동부 질의회시·법령해석을 유사도 순으로 찾아 출처와 함께 제공합니다.',
  keywords: '판례 찾기, 노동법 판례 검색, 질의회시 검색, 노무 판례, 유사사례 검색, 통상임금 판례, 해고 판례, 부당해고, 연차수당, 임금체불, 일본 노동법, 한일 노동법 비교',
};

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 자료 유형별 배지 색상: 판례 네이비/골드, 질의회시 연파랑, 행정규칙 연초록, 법령해석 연보라
export const kindClass = kind => ({
  '판례': 'kind-case', '질의회시': 'kind-qa',
  '행정규칙': 'kind-rule', '법령해석': 'kind-interp',
  '判例': 'kind-case', '行政解釈': 'kind-qa', '行政規則': 'kind-rule', '法令解釈': 'kind-interp',
}[kind] || 'kind-case');
export const kindBadge = kind => `<span class="kind ${kindClass(kind)}">${esc(kind)}</span>`;


// 외국인 근로자 가이드 언어별 UI (en/vi/zh/th/id/uz/ne/km) — 브랜드·메뉴·푸터·메타
export const FOREIGN_UI = {
  en: { base: '/foreign-workers', brand: 'Korea Labor Law Guide', locale: 'en_US', rss: 'Nomu Insights RSS', ogAlt: 'NomuSearch logo',
    nav: ['Foreign Workers Guide', 'Unpaid Wages', 'Dismissal', 'File a Complaint'],
    footerTitle: 'Korea Labor Law for Foreign Workers',
    footer: ['Guide home', 'Unpaid wages', 'Dismissal', 'Annual leave', 'Working hours & overtime', 'Severance pay', 'Workplace harassment', 'File a complaint', 'Changing workplace (E-9)'],
    disclaimer: 'This guide is <strong>general information only, not legal advice</strong>. For your specific case, call <strong>1350</strong> (Ministry of Employment and Labor counseling) or consult a licensed labor attorney or lawyer.',
    sources: 'Sources: Ministry of Employment and Labor (moel.go.kr), Labor Portal (labor.moel.go.kr), National Law Information Center (law.go.kr)' },
  vi: { base: '/foreign-workers/vi', brand: 'Hướng dẫn Luật Lao động Hàn Quốc', locale: 'vi_VN', rss: 'Nomu Insights RSS', ogAlt: 'Logo NomuSearch',
    nav: ['Hướng dẫn cho lao động nước ngoài', 'Nợ lương', 'Sa thải', 'Khiếu nại'],
    footerTitle: 'Luật lao động Hàn Quốc cho lao động nước ngoài',
    footer: ['Trang hướng dẫn', 'Nợ lương', 'Sa thải', 'Nghỉ phép năm', 'Giờ làm & làm thêm', 'Trợ cấp thôi việc', 'Quấy rối nơi làm việc', 'Khiếu nại', 'Đổi nơi làm việc (E-9)'],
    disclaimer: 'Hướng dẫn này chỉ là <strong>thông tin chung, không phải tư vấn pháp lý</strong>. Với trường hợp cụ thể của bạn, hãy gọi <strong>1350</strong> (tư vấn của Bộ Việc làm và Lao động) hoặc tham khảo ý kiến luật sư lao động có giấy phép hoặc luật sư.',
    sources: 'Nguồn: Bộ Việc làm và Lao động (moel.go.kr), Cổng Lao động (labor.moel.go.kr), Trung tâm Thông tin Pháp luật Quốc gia (law.go.kr)' },
  zh: { base: '/foreign-workers/zh', brand: '韩国劳动法指南', locale: 'zh_CN', rss: 'Nomu Insights RSS', ogAlt: 'NomuSearch 标志',
    nav: ['外国劳动者指南', '拖欠工资', '解雇', '投诉举报'],
    footerTitle: '韩国劳动法外国劳动者指南',
    footer: ['指南首页', '拖欠工资', '解雇', '年假', '工作时间与加班', '退职金', '职场骚扰', '投诉举报', '更换工作场所 (E-9)'],
    disclaimer: '本指南仅为<strong>一般信息，并非法律咨询</strong>。如需针对您具体情况的帮助，请拨打<strong>1350</strong>（雇佣劳动部咨询）或咨询持证劳务师或律师。',
    sources: '来源：雇佣劳动部 (moel.go.kr)、劳动门户 (labor.moel.go.kr)、国家法令信息中心 (law.go.kr)' },
  th: { base: '/foreign-workers/th', brand: 'คู่มือกฎหมายแรงงานเกาหลี', locale: 'th_TH', rss: 'Nomu Insights RSS', ogAlt: 'โลโก้ NomuSearch',
    nav: ['คู่มือแรงงานต่างชาติ', 'ค้างค่าจ้าง', 'การเลิกจ้าง', 'ยื่นเรื่องร้องเรียน'],
    footerTitle: 'กฎหมายแรงงานเกาหลีสำหรับแรงงานต่างชาติ',
    footer: ['หน้าคู่มือ', 'ค้างค่าจ้าง', 'การเลิกจ้าง', 'วันลาพักร้อน', 'ชั่วโมงทำงานและค่าล่วงเวลา', 'เงินชดเชยเมื่อออกจากงาน', 'การกลั่นแกล้งในที่ทำงาน', 'ยื่นเรื่องร้องเรียน', 'เปลี่ยนสถานที่ทำงาน (E-9)'],
    disclaimer: 'คู่มือนี้เป็นเพียง<strong>ข้อมูลทั่วไป ไม่ใช่คำปรึกษาทางกฎหมาย</strong> สำหรับกรณีเฉพาะของคุณ โปรดโทร <strong>1350</strong> (ศูนย์ให้คำปรึกษากระทรวงการจ้างงานและแรงงาน) หรือปรึกษาทนายความด้านแรงงานที่มีใบอนุญาตหรือทนายความ',
    sources: 'แหล่งที่มา: กระทรวงการจ้างงานและแรงงาน (moel.go.kr), พอร์ทัลแรงงาน (labor.moel.go.kr), ศูนย์ข้อมูลกฎหมายแห่งชาติ (law.go.kr)' },
  id: { base: '/foreign-workers/id', brand: 'Panduan Hukum Ketenagakerjaan Korea', locale: 'id_ID', rss: 'Nomu Insights RSS', ogAlt: 'Logo NomuSearch',
    nav: ['Panduan Pekerja Asing', 'Upah Belum Dibayar', 'Pemecatan', 'Pengaduan'],
    footerTitle: 'Hukum Ketenagakerjaan Korea untuk Pekerja Asing',
    footer: ['Halaman panduan', 'Upah belum dibayar', 'Pemecatan', 'Cuti tahunan', 'Jam kerja & lembur', 'Uang pesangon', 'Pelecehan di tempat kerja', 'Pengaduan', 'Pindah tempat kerja (E-9)'],
    disclaimer: 'Panduan ini hanya <strong>informasi umum, bukan nasihat hukum</strong>. Untuk kasus Anda, hubungi <strong>1350</strong> (konseling Kementerian Ketenagakerjaan) atau konsultasikan dengan konsultan ketenagakerjaan berlisensi atau pengacara.',
    sources: 'Sumber: Kementerian Ketenagakerjaan (moel.go.kr), Portal Ketenagakerjaan (labor.moel.go.kr), Pusat Informasi Hukum Nasional (law.go.kr)' },
  uz: { base: '/foreign-workers/uz', brand: 'Koreya Mehnat Huquqi Qo\'llanmasi', locale: 'uz_UZ', rss: 'Nomu Insights RSS', ogAlt: 'NomuSearch logotipi',
    nav: ['Chet ellik ishchilar qo\'llanmasi', 'To\'lanmagan ish haqi', 'Ishdan bo\'shatish', 'Shikoyat qilish'],
    footerTitle: 'Chet ellik ishchilar uchun Koreya mehnat huquqi',
    footer: ['Qo\'llanma sahifasi', 'To\'lanmagan ish haqi', 'Ishdan bo\'shatish', 'Yillik ta\'til', 'Ish vaqti va qo\'shimcha ish', 'Ishdan bo\'shash nafaqasi', 'Ish joyidagi tazyiq', 'Shikoyat qilish', 'Ish joyini almashtirish (E-9)'],
    disclaimer: 'Ushbu qo\'llanma faqat <strong>umumiy ma\'lumot bo\'lib, huquqiy maslahat emas</strong>. O\'z holatingiz bo\'yicha <strong>1350</strong> (Bandlik va mehnat vazirligi maslahati) raqamiga qo\'ng\'iroq qiling yoki litsenziyali mehnat maslahatchisi yoki advokatga murojaat qiling.',
    sources: 'Manbalar: Bandlik va mehnat vazirligi (moel.go.kr), Mehnat portali (labor.moel.go.kr), Milliy qonunchilik axborot markazi (law.go.kr)' },
  ne: { base: '/foreign-workers/ne', brand: 'कोरिया श्रम कानून गाइड', locale: 'ne_NP', rss: 'Nomu Insights RSS', ogAlt: 'NomuSearch लोगो',
    nav: ['विदेशी कामदार गाइड', 'नपाएको ज्याला', 'बर्खास्तगी', 'उजुरी गर्ने'],
    footerTitle: 'विदेशी कामदारका लागि कोरिया श्रम कानून',
    footer: ['गाइड पृष्ठ', 'नपाएको ज्याला', 'बर्खास्तगी', 'वार्षिक बिदा', 'कामको समय र ओभरटाइम', 'अवकाश भत्ता', 'कार्यस्थलमा दुर्व्यवहार', 'उजुरी गर्ने', 'कार्यस्थल परिवर्तन (E-9)'],
    disclaimer: 'यो गाइड <strong>सामान्य जानकारी मात्र हो, कानुनी सल्लाह होइन</strong>। आफ्नो अवस्थाका लागि <strong>1350</strong> (रोजगार तथा श्रम मन्त्रालय परामर्श) मा फोन गर्नुहोस् वा इजाजतप्राप्त श्रम सल्लाहकार वा वकिलसँग परामर्श गर्नुहोस्।',
    sources: 'स्रोत: रोजगार तथा श्रम मन्त्रालय (moel.go.kr), श्रम पोर्टल (labor.moel.go.kr), राष्ट्रिय कानून सूचना केन्द्र (law.go.kr)' },
  km: { base: '/foreign-workers/km', brand: 'មគ្គុទ្ទេសក៍ច្បាប់ការងារកូរ៉េ', locale: 'km_KH', rss: 'Nomu Insights RSS', ogAlt: 'ឡូហ្គោ NomuSearch',
    nav: ['មគ្គុទ្ទេសក៍ពលករបរទេស', 'ប្រាក់ឈ្នួលមិនទាន់បាន', 'ការបញ្ឈប់ពីការងារ', 'ដាក់ពាក្យបណ្តឹង'],
    footerTitle: 'ច្បាប់ការងារកូរ៉េសំរាប់ពលករបរទេស',
    footer: ['ទំព័រមគ្គុទ្ទេសក៍', 'ប្រាក់ឈ្នួលមិនទាន់បាន', 'ការបញ្ឈប់ពីការងារ', 'ការឈប់សម្រាកប្រចាំឆ្នាំ', 'ម៉ោងធ្វើការ និងម៉ោងបន្ថែម', 'ប្រាក់សំណងពេលឈប់', 'ការរំលោភបំពាននៅកន្លែងធ្វើការ', 'ដាក់ពាក្យបណ្តឹង', 'ការផ្លាស់ប្តូរកន្លែងធ្វើការ (E-9)'],
    disclaimer: 'មគ្គុទ្ទេសក៍នេះជា<strong>ព័ត៌មានទូទៅតែប៉ុណ្ណោះ មិនមែនជាការប្រឹក្សាផ្លូវច្បាប់ទេ</strong>។ សម្រាប់ករណីរបស់អ្នក សូមទូរស័ព្ទទៅ <strong>1350</strong> (ការប្រឹក្សានៃក្រសួងការងារ) ឬពិគ្រោះជាមួយអ្នកប្រឹក្សាការងារដែលមានអាជ្ញាប័ណ្ណ ឬមេធាវី។',
    sources: 'ប្រភព៖ ក្រសួងការងារ (moel.go.kr), វិបផតថលការងារ (labor.moel.go.kr), មជ្ឈមណ្ឌលព័ត៌មានច្បាប់ជាតិ (law.go.kr)' },
};
export const FOREIGN_LANGS = Object.keys(FOREIGN_UI);

// 헤더 언어 선택기: 로고 옆에서 각 언어 메인으로 바로 이동 (검색 유입 외 직접 전환용)
export const LANG_OPTIONS = [
  ['ko', '한국어', '/'], ['ja', '日本語', '/jp'], ['en', 'English', '/foreign-workers'],
  ['vi', 'Tiếng Việt', '/foreign-workers/vi'], ['zh', '中文', '/foreign-workers/zh'],
  ['th', 'ไทย', '/foreign-workers/th'], ['id', 'Bahasa Indonesia', '/foreign-workers/id'],
  ['uz', "O'zbek", '/foreign-workers/uz'], ['ne', 'नेपाली', '/foreign-workers/ne'],
  ['km', 'ខ្មែរ', '/foreign-workers/km'],
];
const langMenu = current => {
  const cur = LANG_OPTIONS.find(([code]) => code === current) || LANG_OPTIONS[0];
  return `<details class="lang-menu"><summary aria-label="Language / 언어 선택"><span aria-hidden="true">🌐</span> ${cur[1]} <span class="lang-caret" aria-hidden="true">▾</span></summary><div class="lang-menu-list" role="menu">${LANG_OPTIONS.map(([code, label, href]) =>
    `<a role="menuitem" href="${href}" hreflang="${code}" lang="${code}"${code === current ? ' aria-current="true"' : ''}>${label}</a>`).join('')}</div></details>`;
};

export function layout({ title, description, keywords, path = '/', body, jsonLd, lang = 'ko', section = 'kr', hreflang }) {
  const url = SITE.domain + path;
  const fui = FOREIGN_UI[section] || null;
  const currentLang = section === 'jp' ? 'ja' : fui ? section : 'ko';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="${esc(keywords || SITE.keywords)}">
<meta name="robots" content="index,follow">
${process.env.NAVER_SITE_VERIFICATION ? `<meta name="naver-site-verification" content="${esc(process.env.NAVER_SITE_VERIFICATION)}">` : ''}${process.env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}">` : ''}
<link rel="canonical" href="${esc(url)}">
${(hreflang || []).map(h => `<link rel="alternate" hreflang="${h.lang}" href="${SITE.domain}${h.path}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${lang === 'ja' ? '労務サーチ' : fui ? fui.brand : SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:locale" content="${lang === 'ja' ? 'ja_JP' : fui ? fui.locale : 'ko_KR'}">
<meta property="og:image" content="${SITE.domain}/icon-512.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta property="og:image:alt" content="${lang === 'ja' ? '労務サーチ ロゴ' : fui ? fui.ogAlt : `${SITE.name} 로고`}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0e1e3a">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${lang === 'ja' ? 'ノムインサイト RSS' : fui ? fui.rss : '노무 인사이트 RSS'}" href="/insights.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;900${lang === 'vi' || lang === 'id' || lang === 'uz' ? '&family=Noto+Sans:wght@400;500;600;700;900' : lang === 'zh' ? '&family=Noto+Sans+SC:wght@400;500;700;900' : lang === 'th' ? '&family=Noto+Sans+Thai:wght@400;500;600;700;800' : lang === 'ne' ? '&family=Noto+Sans+Devanagari:wght@400;500;600;700;800' : lang === 'km' ? '&family=Noto+Sans+Khmer:wght@400;500;600;700;800' : ''}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css?v=20270101-lang-menu">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
</head>
<body>
<header class="site-header">
  <div class="brand-wrap"><a class="logo" href="${section === 'jp' ? '/jp' : fui ? fui.base : '/'}"><img class="logo-mark" src="/logo.webp" alt="" width="36" height="36"><span class="logo-text"><span class="logo-name" style="color:#c5a253">${section === 'jp' ? '労務サーチ（日本）' : fui ? fui.brand : SITE.name}</span><span class="logo-domain" style="font-family:'Noto Sans KR',sans-serif;font-size:11px;font-weight:500;letter-spacing:.14em;line-height:1;color:#c5a253">nomusearch.kr</span></span></a>${langMenu(currentLang)}</div>
  <nav>${(fui
    ? [[fui.base, fui.nav[0]], [`${fui.base}/unpaid-wages`, fui.nav[1]], [`${fui.base}/dismissal`, fui.nav[2]], [`${fui.base}/file-a-complaint`, fui.nav[3]], ['/', '노무서치(한국)'], ['/jp', '労務サーチ（日本）']]
    : section === 'jp'
    ? [['/jp', '日本の労働判例'], ['/jp/cases', '重要判例一覧'], ['/jp/compare', '日韓比較'], ['/jp/korea', '韓国の労働法'], ['/', '노무서치(한국)']]
    : [['/', '유사사례 검색'], ['/cases', '핵심판례'], ['/today', '오늘의 판례'], ['/core-qa', '주요 질의회시'], ['/calculators', '노무 계산기'], ['/rates', '최저임금·요율'], ['/insights', '노무 인사이트'], ['/jp', '노무서치(일본)'], ['/feedback', '개선 요청']])
    .map(([href, label]) => `<a href="${href}"${path === href || (href === '/insights' && path.startsWith('/insight/')) || (href === '/jp/cases' && path.startsWith('/jp/case/')) ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
</header>
<main>${body}</main>
<footer>
${fui ? `
  <nav class="footer-topics" aria-label="${fui.footerTitle}">
    <p class="footer-topics-title">${fui.footerTitle}</p>
    <p>${[[fui.base, fui.footer[0]], [`${fui.base}/unpaid-wages`, fui.footer[1]], [`${fui.base}/dismissal`, fui.footer[2]], [`${fui.base}/annual-leave`, fui.footer[3]], [`${fui.base}/working-hours-overtime`, fui.footer[4]], [`${fui.base}/severance-pay`, fui.footer[5]], [`${fui.base}/workplace-harassment`, fui.footer[6]], [`${fui.base}/file-a-complaint`, fui.footer[7]], [`${fui.base}/changing-workplace`, fui.footer[8]], [`${fui.base}/calculator`, { en: 'Calculator', vi: 'Máy tính', zh: '计算器', th: 'เครื่องคำนวณ', id: 'Kalkulator', uz: 'Kalkulyator', ne: 'क्याल्कुलेटर', km: 'ម៉ាស៊ីនគណនា' }[section] || 'Calculator'], ['/', '노무서치(한국)'], ['/jp', '労務サーチ（日本）']]
      .map(([href, label]) => `<a href="${href}">${label}</a>`).join('<span class="filter-sep" aria-hidden="true">|</span>')}</p>
  </nav>
  <p class="disclaimer">${fui.disclaimer}</p>
  <p>${fui.sources}</p>
` : section === 'jp' ? `
  <nav class="footer-topics" aria-label="日本の労働判例と日韓比較">
    <p class="footer-topics-title">日本の労働判例・日韓比較</p>
    <p>${[['/jp', '日本の労働判例'], ['/jp/cases', '重要判例一覧'], ['/jp/compare', '日韓労働法比較'], ['/jp/korea', '韓国の労働法ガイド'], ['/', '노무서치(한국)']]
      .map(([href, label]) => `<a href="${href}">${label}</a>`).join('<span class="filter-sep" aria-hidden="true">|</span>')}</p>
  </nav>
  <p class="disclaimer">本サービスは公開判例等を整理した<strong>情報提供</strong>であり、法律相談ではありません。具体的な事案は弁護士・社会保険労務士等にご相談ください。</p>
  <p>出典: 裁判所（courts.go.jp）、厚生労働省、e-Gov法令検索、法制処国家法令情報センター</p>
` : `
  <nav class="footer-topics" aria-label="주요 키워드로 판례·질의회시 찾기">
    <p class="footer-topics-title">주요 키워드로 판례·질의회시 찾기</p>
    <p>${TOPICS.map(t => `<a href="/topic/${t.slug}">${esc(t.keyword)}</a>`).join('<span class="filter-sep" aria-hidden="true">|</span>')}</p>
  </nav>
  <nav class="footer-topics" aria-label="노무 도구">
    <p class="footer-topics-title">노무 도구</p>
    <p>${[['/today', '오늘의 판례'], ['/calculators', '통상임금·평균임금·퇴직금·연차수당·연차 발생일·4대보험·실업급여·주휴수당 계산기'], ['/rates', '2027년 최저임금·4대보험 요율'], ['/checklist', '근로계약서 체크리스트'], ['/guides', '노동법 가이드 (임금체불 신고·부당해고·실업급여)'], ['/insights', '노무 인사이트 칼럼'], ['/jp', '노무서치(일본)'], ['/compare', '한일 노동법 비교'], ['/salary', '한일 연봉 실수령액 비교'], ['/foreign-workers', 'Korea Labor Law for Foreign Workers'], ['/foreign-workers/vi', 'Luật lao động Hàn Quốc (Tiếng Việt)'], ['/foreign-workers/zh', '韩国劳动法指南（中文）'], ['/foreign-workers/th', 'กฎหมายแรงงานเกาหลี (ไทย)'], ['/foreign-workers/id', 'Hukum Ketenagakerjaan Korea (Indonesia)'], ['/foreign-workers/uz', 'Koreya mehnat huquqi (O\'zbek)'], ['/foreign-workers/ne', 'कोरिया श्रम कानून (नेपाली)'], ['/foreign-workers/km', 'ច្បាប់ការងារកូរ៉េ (ខ្មែរ)']]
      .map(([href, label]) => `<a href="${href}">${label}</a>`).join('<span class="filter-sep" aria-hidden="true">|</span>')}</p>
  </nav>
  <p class="disclaimer">본 서비스는 판례·질의회시 등 공개 자료를 검색해 제공하는 <strong>정보 도구</strong>이며, 법률 자문이 아닙니다.
  구체적인 사건 판단은 공인노무사·변호사 등 전문가와 상담하시기 바랍니다. 입력한 케이스는 저장되지 않습니다.</p>
  <p>자료 출처: 법제처 국가법령정보센터, 고용노동부 노동포털 질의회시(공공데이터포털), 일본 재판소·후생노동성·e-Gov</p>
`}
</footer>
<script defer src="/share.js?v=20261231-foreign-lang8"></script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>`;
}

// 상단 메뉴 4개 페이지 공통 타이틀 밴드: 같은 위치·크기·설명 스타일
export const pageHead = (titleHtml, descHtml) => `
<section class="page-head">
  <h1>${titleHtml}</h1>
  <div class="page-desc">${descHtml}</div>
</section>`;


// 공유 바: 링크 복사 + 앱 공유(Web Share). 검색 결과·상세·토픽 페이지 공통.
export const shareBar = (path, title, text = '', lang = 'ko') => `
<div class="share-bar">
  <button type="button" class="chip share-btn" data-share-copy data-share-url="${esc(SITE.domain + path)}">${{ ja: 'リンクをコピー', en: 'Copy link', vi: 'Sao chép liên kết', zh: '复制链接', th: 'คัดลอกลิงก์', id: 'Salin tautan', uz: 'Havolani nusxalash', ne: 'लिङ्क कपी गर्नुहोस्', km: 'ចម្លងតំណ' }[lang] || '링크 복사'}</button>
  <button type="button" class="chip share-btn" data-share-native data-share-url="${esc(SITE.domain + path)}" data-share-title="${esc(title)}" data-share-text="${esc(text)}">${{ ja: '共有する', en: 'Share', vi: 'Chia sẻ', zh: '分享', th: 'แชร์', id: 'Bagikan', uz: 'Ulashish', ne: 'साझा गर्नुहोस्', km: 'ចែករំលែក' }[lang] || '공유하기'}</button>
</div>`;

export function homePage(examples, counts) {
  const { qa: qaCount, coreCase: coreCaseCount, coreQa: coreQaCount } = counts;
  const exampleText = examples[0]?.text || '';
  const body = `${pageHead(
    '노무 유사사례 검색 <span class="live-badge">법제처 DB 실시간 연동</span>',
    `<p class="page-lead">근로자도, 사용자도 — 내 상황과 비슷한 판례·질의회시를 근거와 함께 확인하세요.</p>
  <p>사건 사실관계를 입력하면 쟁점을 추출해, <strong>핵심 판례 ${coreCaseCount.toLocaleString()}건</strong>·<strong>주요 질의회시 ${coreQaCount.toLocaleString()}건</strong>과
  <strong>고용노동부 질의회시 ${qaCount.toLocaleString()}건</strong>에서 유사한 사례를 유사도 순으로 찾아 출처와 함께 보여줍니다.</p>`)}
<section class="panel search-box">
  <label for="case-input">케이스 입력 <span class="input-hint">아래 예시처럼 상황을 구체적으로 적어 주세요. 예시는 클릭하면 지워집니다.</span></label>
  <textarea id="case-input" rows="5" class="is-example" data-example-text="${esc(exampleText)}" placeholder="예: ${esc(exampleText)}">${esc(exampleText)}</textarea>
  <div class="examples">${examples.map((e, i) =>
    `<button type="button" class="chip" data-example="${i}">${esc(e.label)}</button>`).join('')}</div>
  <button id="search-btn" type="button">유사사례 검색</button>
  <p id="status" role="status"></p>
</section>
<section id="results" aria-live="polite"></section>
<section class="panel topic-panel">
  <h2>오늘의 판례</h2>
  <p>핵심 노동법 판례 중 하루 한 건을 사실관계·판단 요지·체크포인트로 정리해 매일 보여줍니다.</p>
  <div class="topic-links"><a class="chip" href="/today">오늘의 판례 보기</a><a class="chip" href="/cases">핵심판례 전체</a><a class="chip" href="/calculators">노무 계산기</a><a class="chip" href="/guides">노동법 가이드</a></div>
</section>
<section class="panel topic-panel">
  <h2>일본 노동법도 함께</h2>
  <p>일본 핵심 노동판례와 한일 노동법 비교(해고·연차·최저임금·퇴직금·근로시간)를 일본어 페이지로 제공합니다.</p>
  <div class="topic-links"><a class="chip" href="/jp">노무서치(일본)</a><a class="chip" href="/compare">한일 노동법 비교</a><a class="chip" href="/jp/cases">일본 핵심판례</a></div>
</section>
<section class="panel topic-panel">
  <h2>연봉 실수령액 · 외국인 근로자 가이드</h2>
  <p>한국·일본 연봉을 넣으면 4대보험·세금을 뺀 월 실수령액을 비교하고, 외국인 근로자를 위한 영어·베트남어·중국어·태국어·인도네시아어·우즈베크어·네팔어·캄보디아어 노동법 가이드를 제공합니다.</p>
  <div class="topic-links"><a class="chip" href="/salary">한일 연봉 실수령액 비교</a><a class="chip" href="/foreign-workers">Korea Labor Law for Foreign Workers</a><a class="chip" href="/foreign-workers/vi">Tiếng Việt</a><a class="chip" href="/foreign-workers/zh">中文</a><a class="chip" href="/foreign-workers/th">ไทย</a><a class="chip" href="/foreign-workers/id">Bahasa Indonesia</a><a class="chip" href="/foreign-workers/uz">O'zbek</a><a class="chip" href="/foreign-workers/ne">नेपाली</a><a class="chip" href="/foreign-workers/km">ខ្មែរ</a></div>
</section>
<section class="panel topic-panel">
  <h2>주요 키워드로 판례 찾기</h2>
  <p>자주 찾는 노동법 쟁점별로 핵심 판례와 고용노동부 질의회시를 모아 두었습니다.</p>
  <div class="topic-links">${TOPICS.map(t =>
    `<a class="chip" href="/topic/${t.slug}">${esc(t.keyword)}</a>`).join('')}</div>
</section>
<script>window.__EXAMPLES__=${JSON.stringify(examples.map(e => e.text))};</script>
<script src="/app.js?v=20261228-share" defer></script>`;
  return layout({
    title: SITE.title, description: SITE.description, path: '/', body, hreflang: [{ lang: 'ko', path: '/' }, { lang: 'ja', path: '/jp' }],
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
  <p class="crumb"><a href="${c.type === 'case' ? '/cases' : '/core-qa'}">${c.type === 'case' ? '핵심판례' : '주요 질의회시'}</a> › ${esc(c.field)}</p>
  <h1>${esc(c.title)}</h1>
  <p class="cite">${kindBadge(kind)} ${esc(c.cite)} · ${esc(c.date)}</p>
  ${shareBar(`/case/${c.id}`, `${c.title} | ${SITE.name}`, `${c.cite} ${kind} — 노무서치에서 확인하세요.`)}
  <p class="tags">${c.issues.map(i => `<span class="tag">${esc(i)}</span>`).join('')}</p>
  <h2>사실관계</h2><p>${esc(c.facts)}</p>
  <h2>판단 요지</h2><p>${esc(c.holding)}</p>
  <h2>체크포인트</h2><p class="check">${esc(c.check)}</p>
  <p><a href="${esc(c.url)}" rel="noopener" target="_blank">원문 출처 보기</a></p>
  <p><a href="/">← 내 케이스로 유사사례 검색하기</a></p>
</article>`;
  return layout({
    title: `${c.title} | ${c.cite} ${kind} — ${SITE.name}`,
    description: `${c.cite} ${kind} 요지. ${c.holding.slice(0, 130)}`,
    keywords: `${c.issues.join(', ')}, ${kind} 찾기, 노동법 판례 검색, 질의회시 검색`,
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
  <p class="cite">${kindBadge('질의회시')} 고용노동부 질의회시 ${esc(row.docNo)} · ${esc(row.date)}</p>
  ${shareBar(`/qa/${row.id}`, `${row.title} | ${SITE.name}`, `고용노동부 질의회시 ${row.docNo} — 노무서치에서 확인하세요.`)}
  <h2>질의 요지</h2><p>${esc(row.question)}</p>
  <h2>회시 요지</h2><p>${esc(row.answer)}</p>
  <p><a href="https://labor.moel.go.kr/cmmt/iqrs_list.do" rel="noopener" target="_blank">노동포털 질의회시 원문 검색</a></p>
  <p><a href="/">← 내 케이스로 유사사례 검색하기</a></p>
</article>`;
  return layout({
    title: `${row.title} | 고용노동부 질의회시 ${row.docNo} — ${SITE.name}`,
    description: `고용노동부 질의회시 ${row.docNo} 회시 요지. ${(row.answer || row.question || '').slice(0, 120)}`,
    keywords: `${row.title}, 질의회시 검색, 고용노동부 질의회시, 노동법 판례 찾기`,
    path: `/qa/${row.id}`, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: row.title,
      datePublished: row.date, inLanguage: 'ko-KR',
      author: { '@type': 'Organization', name: SITE.name },
    },
  });
}

export const CASE_FIELDS = ['근로조건', '징계 및 인사조치', '남녀고용평등 및 모성보호', '노사관계', '산업안전'];

export function casesPage(cases, { field = '', type = 'case', q = '' } = {}) {
  const isCase = type !== 'qa';
  const base = isCase ? '/cases' : '/core-qa';
  const heading = isCase ? '핵심판례' : '주요 질의회시';
  const scoped = cases.filter(c => c.type === (isCase ? 'case' : 'qa'));
  const present = new Set(scoped.map(c => c.field));
  const fields = CASE_FIELDS.filter(f => present.has(f));
  const query = String(q || '').trim();
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = c => {
    if (!tokens.length) return true;
    const hay = [c.title, c.cite, c.field, c.date, ...(c.issues || []), ...(c.keywords || []),
      c.facts, c.holding, c.check].join(' ').toLowerCase();
    return tokens.every(t => hay.includes(t));
  };
  const filtered = scoped.filter(c => (!field || c.field === field) && matches(c));
  const groups = fields
    .map(f => [f, filtered.filter(c => c.field === f)])
    .filter(([, items]) => items.length);
  const filterLink = (label, href, active) =>
    `<a class="filter-link${active ? ' filter-link-active' : ''}" href="${esc(href)}"${active ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const qs = extra => {
    const params = new URLSearchParams(extra);
    if (query) params.set('q', query);
    const str = params.toString();
    return base + (str ? `?${str}` : '');
  };
  const filterNav = `<nav class="filter-row" aria-label="${heading} 분류">${[filterLink('전체', qs({}), !field),
    ...fields.map(f => filterLink(f, qs({ field: f }), field === f))]
    .join('<span class="filter-sep" aria-hidden="true">|</span>')}</nav>`;
  const desc = isCase
    ? '<p class="page-lead">근로자와 사용자 모두에게 필요한 핵심 노동법 판례 목록입니다.</p><p>핵심판례는 6개월 단위로 업데이트 합니다.</p>'
    : '<p class="page-lead">근로자와 사용자 모두에게 필요한 고용노동부 주요 질의회시 목록입니다.</p><p>제목·문서번호·키워드로 검색하고, 분류별로 나눠 볼 수 있습니다.</p>';
  const body = `${pageHead(`${heading} (${filtered.length.toLocaleString()}건)`, desc)}
  <section class="panel detail">
  <form class="list-search" method="get" action="${base}" role="search">
    ${field ? `<input type="hidden" name="field" value="${esc(field)}">` : ''}
    <input type="search" name="q" value="${esc(query)}" placeholder="제목·사건번호·키워드로 검색" aria-label="${heading} 키워드 검색">
    <button type="submit">검색</button>
    ${query ? `<a class="chip" href="${esc(base + (field ? `?field=${encodeURIComponent(field)}` : ''))}">검색 초기화</a>` : ''}
  </form>
  ${filterNav}
  ${groups.map(([f, items]) => `<h2>${esc(f)} (${items.length.toLocaleString()}건)</h2>
  <ul class="index-list">${items.map(c =>
    `<li>${kindBadge(c.type === 'case' ? '판례' : '질의회시')} <a href="/case/${c.id}">${esc(c.title)}</a> <span>${esc(c.cite)}</span></li>`).join('')}</ul>`).join('')}
  ${filtered.length ? '' : '<p>검색 결과가 없습니다. 다른 키워드로 검색해 보세요.</p>'}
  </section>`;
  return layout({
    title: isCase
      ? `핵심 노동법 판례 목록·판례 찾기${field ? ` — ${field}` : ''} | ${SITE.name}`
      : `고용노동부 주요 질의회시 목록·질의회시 검색${field ? ` — ${field}` : ''} | ${SITE.name}`,
    description: isCase
      ? '통상임금 판례, 해고 판례, 임금체불, 직장 내 괴롭힘 등 근로자와 사용자 모두에게 필요한 핵심 노동법 판례를 분류·키워드로 찾을 수 있습니다.'
      : '근로자와 사용자 모두에게 필요한 고용노동부 주요 질의회시를 분류·키워드로 검색할 수 있습니다. 연차수당, 퇴직금, 근로시간 등 주요 쟁점 포함.',
    keywords: isCase
      ? '노동법 판례 검색, 판례 찾기, 핵심판례, 통상임금 판례, 해고 판례'
      : '질의회시 검색, 고용노동부 질의회시, 주요 질의회시, 노동법 행정해석',
    path: base, body,
  });
}

export const FEEDBACK_CATEGORIES = ['검색 결과', '판례·질의회시 내용', '기능 제안', '오류 신고', '기타'];

export function feedbackPage() {
  const body = `${pageHead('개선 요청',
    `<p class="page-lead">노무서치를 더 좋게 만들 의견을 보내 주세요.</p>
  <p>이름·연락처 등 개인정보는 받지 않습니다. 구체적인 사건 상담은 받지 않으니, 개인을 특정할 수 있는 내용은 적지 말아 주세요.</p>`)}
  <section class="panel detail">
  <form id="feedback-form" class="feedback-form">
    <label>카테고리
      <select id="fb-category">${FEEDBACK_CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}</select>
    </label>
    <label>내용
      <textarea id="fb-content" rows="6" maxlength="2000" placeholder="예: 연차수당 케이스를 검색했는데 관련 질의회시가 더 위에 나오면 좋겠습니다."></textarea>
    </label>
    <input id="fb-website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none">
    <button id="fb-btn" type="submit">보내기</button>
    <p id="fb-status" role="status"></p>
  </form>
  </section>
  <script src="/feedback.js" defer></script>`;
  return layout({
    title: `개선 요청 — ${SITE.name}`,
    description: '노무서치 개선 요청·오류 신고. 개인정보 없이 카테고리와 내용만 받습니다.',
    path: '/feedback', body,
  });
}

export function listPage({ title, description, path, heading, items }) {
  const body = `<section class="detail"><h1>${esc(heading)}</h1>
  <ul class="index-list">${items.map(it =>
    `<li>${it.kind ? kindBadge(it.kind) + ' ' : ''}<a href="${esc(it.href)}">${esc(it.label)}</a> <span>${esc(it.meta || '')}</span></li>`).join('')}</ul></section>`;
  return layout({ title, description, path, body });
}

const topicList = (items, kind) => `<ul class="index-list">${items.map(c =>
  `<li>${kindBadge(kind)} <a href="/case/${c.id}">${esc(c.title)}</a> <span>${esc(c.cite)}</span></li>`).join('')}</ul>`;

export function topicPage(topic, { cases, coreQa, qaItems }) {
  const others = TOPICS.filter(t => t.slug !== topic.slug);
  const heading = topic.keyword.endsWith('판례') ? `${topic.keyword}·질의회시` : `${topic.keyword} 판례·질의회시`;
  const body = `${pageHead(esc(heading),
    `<p class="page-lead">${esc(topic.keyword)} 관련 핵심 판례와 고용노동부 질의회시를 모았습니다.</p>
  <p>${esc(topic.intro)}</p>`)}
  <section class="panel detail">
  ${shareBar(`/topic/${topic.slug}`, `${heading} | ${SITE.name}`, `${topic.keyword} 관련 판례·질의회시 모음 — 노무서치`)}
  ${cases.length ? `<h2>${esc(topic.keyword)} 핵심 판례</h2>${topicList(cases, '판례')}` : ''}
  ${coreQa.length ? `<h2>${esc(topic.keyword)} 주요 질의회시</h2>${topicList(coreQa, '질의회시')}` : ''}
  ${qaItems.length ? `<h2>고용노동부 질의회시에서 찾기</h2>
  <ul class="index-list">${qaItems.map(r =>
    `<li>${kindBadge('질의회시')} <a href="/qa/${r.id}">${esc(r.title)}</a> <span>${esc(r.docNo)} · ${esc(r.date)}</span></li>`).join('')}</ul>` : ''}
  <p><a href="/">← 내 케이스로 유사사례 검색하기</a></p>
  <h2>다른 키워드로 판례 찾기</h2>
  <div class="topic-links">${others.map(t =>
    `<a class="chip" href="/topic/${t.slug}">${esc(t.keyword)}</a>`).join('')}</div>
  </section>`;
  return layout({
    title: topic.title, description: topic.description,
    keywords: `${topic.keyword}, ${topic.keyword} 판례, ${topic.keyword} 질의회시, 판례 찾기, 노동법 판례 검색, 질의회시 검색`,
    path: `/topic/${topic.slug}`, body,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: heading, description: topic.description,
      url: `${SITE.domain}/topic/${topic.slug}`, inLanguage: 'ko-KR',
      isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.domain },
    },
  });
}

export function topicsIndexPage() {
  const body = `${pageHead('키워드로 판례·질의회시 찾기',
    `<p class="page-lead">자주 찾는 노동법 쟁점별로 핵심 판례와 질의회시를 모아 두었습니다.</p>
  <p>통상임금 판례부터 부당해고, 연차수당, 직장 내 괴롭힘까지, 키워드를 골라 관련 사례를 확인하세요.</p>`)}
  <section class="panel detail">
  <ul class="index-list">${TOPICS.map(t =>
    `<li><a href="/topic/${t.slug}">${esc(t.keyword.endsWith('판례') ? `${t.keyword}·질의회시` : `${t.keyword} 판례·질의회시`)}</a> <span>${esc(t.description)}</span></li>`).join('')}</ul>
  </section>`;
  return layout({
    title: `키워드로 노동법 판례 찾기·질의회시 검색 | ${SITE.name}`,
    description: '통상임금 판례, 해고 판례, 부당해고, 연차수당, 임금체불, 직장 내 괴롭힘 등 주요 노동법 키워드별 핵심 판례와 고용노동부 질의회시 모음.',
    path: '/topics', body,
  });
}

export function notFoundPage() {
  const body = `<section class="detail"><h1>페이지를 찾을 수 없습니다</h1>
  <p>주소가 바뀌었거나 삭제된 페이지입니다.</p>
  <p><a href="/">← 홈으로</a></p></section>`;
  return layout({ title: `페이지를 찾을 수 없습니다 — ${SITE.name}`, description: SITE.description, path: '/404', body });
}
