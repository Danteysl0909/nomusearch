// 외국인 근로자 노동법 가이드 — /foreign-workers (en), /vi, /zh, /th, /id, /uz, /ne, /km
// 구조: 언어별 데이터 객체(FOREIGN[lang]) + 공통 템플릿. 번역 데이터는 foreign-{vi,zh,th,id,uz,ne,km}.js.
// 출처는 공식만: 고용노동부(moel.go.kr), 노동포털(labor.moel.go.kr), 법제처(law.go.kr).
import { SITE, layout, pageHead, shareBar, esc } from './render.js';
import { VI } from './foreign-vi.js';
import { ZH } from './foreign-zh.js';
import { TH } from './foreign-th.js';
import { ID } from './foreign-id.js';
import { UZ } from './foreign-uz.js';
import { NE } from './foreign-ne.js';
import { KM } from './foreign-km.js';
const FOREIGN_CALC_LABEL = {
  en: 'Severance & unpaid wages calculator', vi: 'Máy tính trợ cấp thôi việc & lương chưa trả',
  zh: '退职金与未付工资计算器', th: 'เครื่องคำนวณเงินชดเชยและค่าจ้างค้างจ่าย',
  id: 'Kalkulator pesangon & upah belum dibayar', uz: "Nafaqa va to'lanmagan ish haqi kalkulyatori",
  ne: 'अवकाश भत्ता र नपाएको ज्याला क्याल्कुलेटर', km: 'ម៉ាស៊ីនគណនាប្រាក់សំណង និងប្រាក់ឈ្នួលមិនទាន់បាន',
};

const SRC = {
  moelEn: 'https://www.moel.go.kr/english/main.do',
  laborPortal: 'https://labor.moel.go.kr',
  lawEn: 'https://elaw.klri.re.kr/eng_service/main.do', // 한국법령정보원(KLRI) 공식 영문 법령
  lsa: 'https://www.law.go.kr/법령/근로기준법',
  eps: 'https://www.eps.go.kr',
  foreignAct: 'https://www.law.go.kr/법령/외국인근로자의고용등에관한법률',
};

export const FOREIGN = {
  en: {
    lang: 'en',
    base: '/foreign-workers',
    brand: 'Korea Labor Law Guide',
    hubTitle: 'Korea Labor Law for Foreign Workers',
    hubLead: 'Unpaid wages, dismissal, annual leave, overtime, severance — your rights at work in Korea, in plain English.',
    hubIntro: 'Foreign workers in Korea are protected by the same Labor Standards Act as Korean workers. Start with the topic you need, then use the official complaint route (1350) if your employer does not fix the problem.',
    topicsLabel: 'Topics',
    needHelpTitle: 'Need help now?',
    needHelp: 'Call 1350 — the Ministry of Employment and Labor counseling center, with interpretation support for foreign workers. Immigration questions: 1345. Emergency: 112.',
    sourcesTitle: 'Official sources',
    sourceLabels: ['Ministry of Employment and Labor (English)', 'Labor Portal — complaints and counseling', 'Korean laws in English (KLRI)', 'Labor Standards Act (근로기준법, Korean original)', 'EPS Employment Permit System (외국인고용관리시스템)', 'Act on Employment of Foreign Workers (외국인근로자의 고용 등에 관한 법률, Korean original)'],
    disclaimer: 'This guide is general information only, not legal advice. Rules can differ by workplace size, visa type, and your contract. For your specific case, call the Ministry of Employment and Labor counseling center at 1350 or consult a licensed labor attorney (공인노무사) or lawyer.',
    otherTopics: 'Other topics',
    needHelpNow: 'Need help now? Call 1350 for free labor counseling with interpretation support, or file a complaint through the Labor Portal.',
    seoTitle: 'Korea Labor Law for Foreign Workers — Wages, Dismissal, Leave, Severance',
    seoDesc: 'Plain-English guide to Korean labor law for foreign workers: unpaid wages, unfair dismissal, annual leave, overtime pay, severance pay, workplace harassment, and how to file a complaint through 1350 and the Labor Portal.',
    seoKeywords: 'Korea labor law foreign workers, unpaid wages Korea, unfair dismissal Korea, annual leave Korea, overtime pay Korea, severance pay Korea, 1350 labor counseling',
    topics: [
      {
        slug: 'unpaid-wages',
        title: 'Unpaid Wages in Korea: What Foreign Workers Can Do',
        keyword: 'unpaid wages Korea foreign worker',
        lead: 'If your employer has not paid your wages, Korean law gives you a clear path to claim them.',
        points: [
          ['Wages must be paid in full, on time', 'Under the Labor Standards Act, wages must be paid directly to the worker, in full, at least once a month on a fixed date. Paying late or paying only part of the wage is a violation.'],
          ['Keep your evidence', 'Save your employment contract, payslips, bank deposit records, work schedules, and messages with your employer. These records decide most wage claims.'],
          ['File a complaint (진정) with the labor office', 'You can file a complaint with the local employment and labor office (고용노동청) that covers your workplace, in person or through the Labor Portal. A labor inspector will investigate and can order the employer to pay.'],
          ['Free counseling: 1350', 'Call 1350 for the Ministry of Employment and Labor counseling center. Interpretation support is available for foreign workers in major languages.'],
          ['Time limit', 'Wage claims generally expire after 3 years, so do not wait. If the employer still does not pay after the labor office process, a court claim or a substitute payment (대지급금) through the Korea Workers\u2019 Compensation and Welfare Service may be possible.'],
        ],
      },
      {
        slug: 'dismissal',
        title: 'Dismissal in Korea: Rules That Protect Foreign Workers',
        keyword: 'dismissal Korea foreign worker unfair dismissal',
        lead: 'An employer in Korea cannot dismiss you without a justifiable reason, and must follow a written procedure.',
        points: [
          ['Just cause is required', 'For workplaces with 5 or more employees, dismissal without a justifiable reason (정당한 이유) is unfair dismissal under the Labor Standards Act. Nationality does not change this protection.'],
          ['Written notice', 'The employer must notify you of the reason for dismissal and the dismissal date in writing. A verbal dismissal alone is not effective.'],
          ['30 days\u2019 notice or pay instead', 'In principle, the employer must give 30 days\u2019 advance notice or pay at least 30 days of ordinary wages instead (해고예고수당), with limited exceptions such as serious misconduct.'],
          ['Apply for remedy within 3 months', 'If you believe the dismissal was unfair, you can apply to the Labor Relations Commission (노동위원회) for remedy within 3 months of the dismissal date. Missing this deadline usually ends the case.'],
          ['Visa status', 'Losing your job can affect your work visa. Ask the immigration office (1345) about changing status or job-seeking periods, and keep copies of the dismissal notice.'],
        ],
      },
      {
        slug: 'annual-leave',
        title: 'Annual Leave in Korea for Foreign Workers',
        keyword: 'annual leave Korea foreign worker paid leave',
        lead: 'Foreign workers in Korea earn paid annual leave on the same terms as Korean workers.',
        points: [
          ['15 days after one year', 'If you work at least 80% of scheduled workdays in a year, you receive 15 days of paid annual leave. One extra day is added every two years, up to 25 days.'],
          ['First year: monthly leave', 'During your first year, you earn 1 day of paid leave for each full month worked, up to 11 days.'],
          ['Unused leave is paid out', 'If you cannot use your leave, the employer generally must pay an allowance for unused days (연차미사용수당), unless a lawful use-promotion procedure was completed.'],
          ['Workplaces with fewer than 5 employees', 'Annual leave rules do not apply to workplaces with fewer than 5 regular employees. Check your contract for any separate agreement.'],
          ['Check your payslip', 'Leave days used and any leave allowance should appear on your payslip. Keep records of leave requests and approvals.'],
        ],
      },
      {
        slug: 'working-hours-overtime',
        title: 'Working Hours and Overtime Pay in Korea',
        keyword: 'overtime pay Korea foreign worker working hours',
        lead: 'Standard working hours in Korea are 40 hours a week, and extra hours must be paid at a premium.',
        points: [
          ['40 hours a week, 8 hours a day', 'Statutory working hours are 40 hours per week and 8 hours per day, excluding breaks. With agreement, up to 12 hours of overtime per week is allowed (52-hour cap).'],
          ['Overtime premium: +50%', 'For workplaces with 5 or more employees, overtime, night work (10pm–6am), and holiday work must be paid at least 50% extra on top of ordinary wages.'],
          ['Breaks', 'You are entitled to at least 30 minutes of break for 4 hours of work and 1 hour for 8 hours. Break time is not working time and should be free to use.'],
          ['Weekly holiday pay (주휴수당)', 'If you work at least 15 hours a week and attend all scheduled days, you receive a paid weekly holiday. This applies to part-time and foreign workers too.'],
          ['Record your hours', 'Keep your own record of start and finish times. In overtime disputes, the worker\u2019s records and messages often become key evidence.'],
        ],
      },
      {
        slug: 'severance-pay',
        title: 'Severance Pay in Korea for Foreign Workers',
        keyword: 'severance pay Korea foreign worker retirement pay',
        lead: 'After one year of work in Korea, you are entitled to severance pay when you leave, whatever your nationality.',
        points: [
          ['Who qualifies', 'Workers who have worked continuously for at least 1 year, averaging at least 15 hours a week, qualify for severance pay (퇴직금) or a retirement pension.'],
          ['How much', 'Severance pay is at least 30 days of average wages for each year of service. Average wages are based on your total pay in the last 3 months.'],
          ['Paid within 14 days', 'The employer must pay within 14 days of your leaving date, unless you agree in writing to extend the deadline.'],
          ['Departure guarantee insurance', 'Many E-9 workers are covered by departure guarantee insurance (출국만기보험), which the employer pays into instead of direct severance. Check which system applies to you before leaving Korea.'],
          ['Claim before you leave', 'Wage and severance claims are much harder after departure. Visit the labor office or call 1350 before your flight if anything is unpaid.'],
        ],
      },
      {
        slug: 'workplace-harassment',
        title: 'Workplace Harassment in Korea: How to Get Help',
        keyword: 'workplace harassment Korea foreign worker',
        lead: 'Korean law prohibits workplace harassment, and employers must investigate when it is reported.',
        points: [
          ['What counts as harassment', 'Using a superior position or relationships at work to cause physical or mental suffering, or to worsen the working environment beyond what is appropriate for the job, is workplace harassment (직장 내 괴롭힘).'],
          ['Report to your employer', 'Anyone who learns of harassment can report it to the employer. The employer must investigate without delay, protect the victim, and take action against the harasser if confirmed.'],
          ['You must not be punished for reporting', 'Dismissing or treating a worker unfavorably for reporting harassment or claiming to be a victim is prohibited.'],
          ['If the employer does nothing', 'You can file a complaint with the local employment and labor office. Keep dates, messages, recordings where lawful, and names of witnesses.'],
          ['Support lines', 'Labor counseling: 1350. For sexual harassment or violence, you can also contact the police (112) or the women\u2019s emergency hotline (1366).'],
        ],
      },
      {
        slug: 'file-a-complaint',
        title: 'How to File a Labor Complaint in Korea (1350, Labor Portal)',
        keyword: 'file labor complaint Korea foreign worker 1350',
        lead: 'Unpaid wages, unfair dismissal, or harassment: here is the official route, step by step.',
        points: [
          ['Step 1 — Free counseling: call 1350', 'The Ministry of Employment and Labor counseling center (1350) explains your options. Interpretation for foreign workers is available in major languages.'],
          ['Step 2 — Prepare documents', 'Employment contract, payslips, bank records, work schedule, dismissal notice if any, and your alien registration card. Copies or photos are enough to start.'],
          ['Step 3 — File a complaint (진정)', 'File with the local employment and labor office (고용노동청) for your workplace area, in person or online through the Labor Portal (labor.moel.go.kr). Filing is free.'],
          ['Step 4 — Investigation', 'A labor inspector contacts both sides, may ask you to attend, and can order the employer to correct violations such as unpaid wages. Bring an interpreter or ask about interpretation support.'],
          ['Step 5 — If it is not resolved', 'Depending on the case: Labor Relations Commission for unfair dismissal (within 3 months), court claims for unpaid money, or substitute payment (대지급금) if the employer cannot pay. Deadlines matter — ask early.'],
        ],
      },
      {
        slug: 'changing-workplace',
        title: 'Changing Workplace for E-9 Workers in Korea',
        keyword: 'E-9 change workplace Korea 사업장 변경',
        lead: 'E-9 workers must in principle stay at their first workplace. Changing workplace (사업장 변경) is allowed only for reasons set by law, and two deadlines decide your stay.',
        points: [
          ['When a change is allowed', 'Under Article 25 of the Act on Employment of Foreign Workers (외국인근로자의 고용 등에 관한 법률), you may apply to change workplace when: (a) the employer terminates the contract for a justifiable reason or refuses to renew it after expiry; (b) for reasons not your fault — business suspension or closure, cancellation/restriction of the employment permit, the employer\'s violation of working conditions or unfair treatment such as unpaid wages or violence — you can no longer continue working there; or (c) an injury makes you unfit for that workplace but able to work elsewhere.'],
          ['How many times', 'In principle up to 3 changes during the first employment period (3 years), and up to 2 more during the re-employment extension period (1 year 10 months). Changes for reasons not your fault, such as closure or unpaid wages, are not counted toward the limit.'],
          ['Deadline 1 — apply within 1 month', 'Apply for a workplace change at the local employment center (고용센터) within 1 month after your employment contract ends. Bring your passport and alien registration card, and keep evidence of the reason (termination notice, payslips, medical certificate). If you miss this deadline, you must leave Korea.'],
          ['Job-seeking and referral', 'After applying, you are registered as a job seeker and the employment center refers you to workplaces with an employment permit. Only the employment center may refer E-9 workers — do not pay a broker for a job introduction.'],
          ['Deadline 2 — permission within 3 months', 'Within 3 months of applying, you must sign a new contract and obtain permission to change workplace (근무처변경허가) from the immigration office. Start work at the new workplace only after permission. If you do not obtain permission within 3 months, you must leave Korea. Questions: labor counseling 1350, immigration 1345.'],
        ],
      },
    ],
  },
};

FOREIGN.vi = VI;
FOREIGN.zh = ZH;
FOREIGN.th = TH;
FOREIGN.id = ID;
FOREIGN.uz = UZ;
FOREIGN.ne = NE;
FOREIGN.km = KM;
export const FOREIGN_LANG_CODES = ['en', 'vi', 'zh', 'th', 'id', 'uz', 'ne', 'km'];
const LANG_LABELS = { en: 'English', vi: 'Tiếng Việt', zh: '中文', th: 'ไทย', id: 'Bahasa Indonesia', uz: "O'zbek", ne: 'नेपाली', km: 'ខ្មែរ' };
const baseOf = lang => FOREIGN[lang].base;
const pathOf = (lang, slug) => slug ? `${baseOf(lang)}/${slug}` : baseOf(lang);
const hreflangs = slug => [
  ...FOREIGN_LANG_CODES.map(l => ({ lang: l, path: pathOf(l, slug) })),
  { lang: 'x-default', path: pathOf('en', slug) },
];

const langSwitcher = (current, slug) => `<nav class="lang-switch" aria-label="Language">${
  FOREIGN_LANG_CODES.map(l =>
    `<a class="chip" href="${pathOf(l, slug)}" hreflang="${l}" lang="${l}"${l === current ? ' aria-current="true"' : ''}>${LANG_LABELS[l]}</a>`).join('')
}</nav>`;

const sourcesBlock = f => `<h2>${esc(f.sourcesTitle)}</h2>
  <ul class="index-list">
    <li><a href="${SRC.moelEn}" rel="noopener" target="_blank">${esc(f.sourceLabels[0])}</a> <span>moel.go.kr</span></li>
    <li><a href="${SRC.laborPortal}" rel="noopener" target="_blank">${esc(f.sourceLabels[1])}</a> <span>labor.moel.go.kr</span></li>
    <li><a href="${SRC.lawEn}" rel="noopener" target="_blank">${esc(f.sourceLabels[2])}</a> <span>elaw.klri.re.kr</span></li>
    <li><a href="${SRC.lsa}" rel="noopener" target="_blank">${esc(f.sourceLabels[3])}</a> <span>law.go.kr</span></li>
    <li><a href="${SRC.eps}" rel="noopener" target="_blank">${esc(f.sourceLabels[4])}</a> <span>eps.go.kr</span></li>
    <li><a href="${SRC.foreignAct}" rel="noopener" target="_blank">${esc(f.sourceLabels[5])}</a> <span>law.go.kr</span></li>
  </ul>`;

export function foreignHubPage(lang = 'en') {
  const f = FOREIGN[lang];
  if (!f) return null;
  const body = `${pageHead(esc(f.hubTitle),
    `<p class="page-lead">${esc(f.hubLead)}</p>
  <p>${esc(f.hubIntro)}</p>`)}
  <section class="panel detail">
  ${langSwitcher(lang)}
  ${shareBar(f.base, f.hubTitle, f.hubLead, lang)}
  <h2>${esc(f.topicsLabel)}</h2>
  <ul class="index-list"><li><a href="${f.base}/calculator">${esc(FOREIGN_CALC_LABEL[lang])}</a> <span>퇴직금 · 미지급 임금</span></li>${f.topics.map(t =>
    `<li><a href="${f.base}/${t.slug}">${esc(t.title)}</a> <span>${esc(t.lead)}</span></li>`).join('')}</ul>
  <h2>${esc(f.needHelpTitle)}</h2>
  <p class="check">${esc(f.needHelp)}</p>
  ${sourcesBlock(f)}
  <p class="disclaimer">${esc(f.disclaimer)}</p>
  </section>`;
  return layout({
    title: f.seoTitle,
    description: f.seoDesc,
    keywords: f.seoKeywords,
    path: f.base, body, lang, section: lang,
    hreflang: hreflangs(),
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: f.hubTitle, url: `${SITE.domain}${f.base}`, inLanguage: lang,
      description: f.seoDesc,
      isPartOf: { '@type': 'WebSite', name: 'NomuSearch', url: SITE.domain },
    },
  });
}

export function foreignTopicPage(slug, lang = 'en') {
  const f = FOREIGN[lang];
  if (!f) return null;
  const t = f.topics.find(x => x.slug === slug);
  if (!t) return null;
  const others = f.topics.filter(x => x.slug !== slug);
  const body = `${pageHead(esc(t.title),
    `<p class="page-lead">${esc(t.lead)}</p>`)}
  <section class="panel detail">
  ${langSwitcher(lang, slug)}
  <p class="crumb"><a href="${f.base}">${esc(f.hubTitle)}</a></p>
  ${shareBar(`${f.base}/${t.slug}`, t.title, t.lead, lang)}
  ${t.points.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
  <p class="check">${esc(f.needHelpNow)} <a href="${SRC.laborPortal}" rel="noopener" target="_blank">labor.moel.go.kr</a></p>
  ${sourcesBlock(f)}
  <h2>${esc(f.otherTopics)}</h2>
  <div class="topic-links"><a class="chip" href="${f.base}/calculator">${esc(FOREIGN_CALC_LABEL[lang])}</a>${others.map(o =>
    `<a class="chip" href="${f.base}/${o.slug}">${esc(o.title.split(':')[0].split('：')[0])}</a>`).join('')}</div>
  <p class="disclaimer">${esc(f.disclaimer)}</p>
  </section>`;
  return layout({
    title: `${t.title} | ${f.brand}`,
    description: t.lead,
    keywords: t.keyword,
    path: `${f.base}/${t.slug}`, body, lang, section: lang,
    hreflang: hreflangs(slug),
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Article', headline: t.title,
      description: t.lead, inLanguage: lang,
      author: { '@type': 'Organization', name: 'NomuSearch' },
      isPartOf: { '@type': 'WebSite', name: 'NomuSearch', url: SITE.domain },
    },
  });
}

export const FOREIGN_SLUGS = FOREIGN.en.topics.map(t => t.slug);
