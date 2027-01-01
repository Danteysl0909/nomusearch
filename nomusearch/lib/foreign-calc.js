// 외국인 근로자 계산기 — 퇴직금·미지급 임금 (en/vi/zh/th/id/uz/ne/km)
// /foreign-workers/calculator (en), /foreign-workers/<lang>/calculator
// 계산은 클라이언트(public/foreign-calc.js)만 수행, 입력값은 전송·저장되지 않는다.
import { SITE, layout, pageHead, shareBar, esc } from './render.js';
import { FOREIGN, FOREIGN_LANG_CODES } from './foreign.js';

const STR = {
  en: {
    title: 'Severance & Unpaid Wages Calculator for Foreign Workers in Korea',
    lead: 'Estimate your severance pay (퇴직금) and total unpaid wages in Korea. Free, no sign-up — your inputs stay in your browser.',
    sevTitle: 'Severance pay calculator (퇴직금)',
    sevDesc: 'Severance = average daily wage × 30 × days of service ÷ 365. Average daily wage = total wages in the last 3 months ÷ calendar days in that period. You qualify after at least 1 year of continuous work averaging 15+ hours a week. Many E-9 workers are covered by departure guarantee insurance (출국만기보험) instead — check which applies to you.',
    start: 'Start date', end: 'Leaving date (day after last workday)',
    total3: 'Total wages, last 3 months (KRW)', days3: 'Calendar days in last 3 months',
    unpaidTitle: 'Unpaid wages calculator (미지급 임금)',
    unpaidDesc: 'Add up what your employer still owes you: unpaid monthly wages, plus overtime, allowances, or severance not yet paid. Wage claims generally expire after 3 years — file a complaint early (call 1350).',
    monthly: 'Unpaid wage per month (KRW)', months: 'Number of unpaid months',
    other: 'Other unpaid amounts — overtime, allowances, severance (KRW)',
    calc: 'Calculate',
    js: { needSev: 'Enter your start date, leaving date, and total wages for the last 3 months.',
      sevAmount: 'Estimated severance pay', avgDaily: 'Average daily wage', service: 'Days of service',
      notEligible: 'Service under 1 year: statutory severance does not arise yet. Weekly hours under 15 also exclude you.',
      needUnpaid: 'Enter the unpaid amount per month and the number of unpaid months.',
      unpaidTotal: 'Total unpaid amount', unpaidPart: 'Unpaid monthly wages', otherPart: 'Other unpaid amounts',
      next: 'Next step: call 1350 for free counseling, or file a complaint at the local labor office / Labor Portal (labor.moel.go.kr).' },
    keywords: 'severance pay calculator Korea foreign worker, unpaid wages calculator Korea, 퇴직금 계산기 외국인, 미지급 임금 계산',
  },
  vi: {
    title: 'Máy tính trợ cấp thôi việc & lương chưa trả cho lao động nước ngoài tại Hàn Quốc',
    lead: 'Ước tính trợ cấp thôi việc (퇴직금) và tổng số lương chưa được trả tại Hàn Quốc. Miễn phí, không cần đăng ký — dữ liệu chỉ ở trong trình duyệt của bạn.',
    sevTitle: 'Máy tính trợ cấp thôi việc (퇴직금)',
    sevDesc: 'Trợ cấp thôi việc = lương bình quân ngày × 30 × số ngày làm việc ÷ 365. Lương bình quân ngày = tổng lương 3 tháng cuối ÷ số ngày lịch trong kỳ đó. Bạn đủ điều kiện sau ít nhất 1 năm làm việc liên tục, trung bình từ 15 giờ/tuần. Nhiều lao động E-9 được bảo hiểm bảo đảm xuất cảnh (출국만기보험) chi trả thay — hãy kiểm tra trường hợp của bạn.',
    start: 'Ngày bắt đầu làm việc', end: 'Ngày nghỉ việc (ngày sau ngày làm cuối)',
    total3: 'Tổng lương 3 tháng cuối (KRW)', days3: 'Số ngày lịch trong 3 tháng cuối',
    unpaidTitle: 'Máy tính lương chưa trả (미지급 임금)',
    unpaidDesc: 'Cộng tất cả số tiền công ty còn nợ bạn: lương tháng chưa trả, cộng tiền làm thêm, phụ cấp hoặc trợ cấp thôi việc chưa trả. Quyền đòi lương thường hết hạn sau 3 năm — hãy khiếu nại sớm (gọi 1350).',
    monthly: 'Lương chưa trả mỗi tháng (KRW)', months: 'Số tháng chưa trả',
    other: 'Khoản chưa trả khác — làm thêm, phụ cấp, trợ cấp thôi việc (KRW)',
    calc: 'Tính toán',
    js: { needSev: 'Hãy nhập ngày bắt đầu, ngày nghỉ việc và tổng lương 3 tháng cuối.',
      sevAmount: 'Trợ cấp thôi việc ước tính', avgDaily: 'Lương bình quân ngày', service: 'Số ngày làm việc',
      notEligible: 'Làm việc dưới 1 năm: chưa phát sinh trợ cấp thôi việc theo luật. Dưới 15 giờ/tuần cũng bị loại trừ.',
      needUnpaid: 'Hãy nhập số tiền chưa trả mỗi tháng và số tháng chưa trả.',
      unpaidTotal: 'Tổng số tiền chưa trả', unpaidPart: 'Lương tháng chưa trả', otherPart: 'Khoản chưa trả khác',
      next: 'Bước tiếp theo: gọi 1350 để được tư vấn miễn phí, hoặc khiếu nại tại cơ quan lao động địa phương / Cổng Lao động (labor.moel.go.kr).' },
    keywords: 'máy tính trợ cấp thôi việc Hàn Quốc, lương chưa trả Hàn Quốc, 퇴직금 계산기, lao động nước ngoài Hàn Quốc',
  },
  zh: {
    title: '韩国外国劳动者退职金与未付工资计算器',
    lead: '估算您在韩国的退职金（퇴직금）和未付工资总额。免费、无需注册——输入内容只保留在您的浏览器中。',
    sevTitle: '退职金计算器（퇴직금）',
    sevDesc: '退职金 = 日平均工资 × 30 × 在职天数 ÷ 365。日平均工资 = 最后3个月工资总额 ÷ 该期间日历天数。连续工作满1年、平均每周15小时以上即可享有。许多E-9劳动者由出国期满保险（출국만기보험）替代支付——请确认适用于您的制度。',
    start: '入职日期', end: '离职日期（最后工作日的次日）',
    total3: '最后3个月工资总额（韩元）', days3: '最后3个月日历天数',
    unpaidTitle: '未付工资计算器（미지급 임금）',
    unpaidDesc: '汇总雇主仍欠您的金额：未付月工资，加上未付加班费、津贴或退职金。工资请求权一般3年后失效——请尽早投诉（拨打1350）。',
    monthly: '每月未付工资（韩元）', months: '未付月数',
    other: '其他未付金额——加班费、津贴、退职金（韩元）',
    calc: '计算',
    js: { needSev: '请输入入职日期、离职日期和最后3个月工资总额。',
      sevAmount: '预计退职金', avgDaily: '日平均工资', service: '在职天数',
      notEligible: '在职不满1年：尚未产生法定退职金。每周工作不足15小时也不适用。',
      needUnpaid: '请输入每月未付金额和未付月数。',
      unpaidTotal: '未付总额', unpaidPart: '未付月工资', otherPart: '其他未付金额',
      next: '下一步：拨打1350免费咨询，或向当地劳动厅／劳动门户（labor.moel.go.kr）投诉。' },
    keywords: '韩国退职金计算器, 韩国未付工资, 外国劳动者韩国, 퇴직금 계산기',
  },
  th: {
    title: 'เครื่องคำนวณเงินชดเชยเมื่อออกจากงานและค่าจ้างค้างจ่ายสำหรับแรงงานต่างชาติในเกาหลี',
    lead: 'ประมาณเงินชดเชยเมื่อออกจากงาน (퇴직금) และยอดค่าจ้างค้างจ่ายทั้งหมดในเกาหลี ฟรี ไม่ต้องสมัคร — ข้อมูลอยู่ในเบราว์เซอร์ของคุณเท่านั้น',
    sevTitle: 'เครื่องคำนวณเงินชดเชยเมื่อออกจากงาน (퇴직금)',
    sevDesc: 'เงินชดเชย = ค่าจ้างเฉลี่ยต่อวัน × 30 × จำนวนวันทำงาน ÷ 365 ค่าจ้างเฉลี่ยต่อวัน = ค่าจ้างรวม 3 เดือนสุดท้าย ÷ จำนวนวันตามปฏิทินในช่วงนั้น คุณมีสิทธิหลังทำงานต่อเนื่องอย่างน้อย 1 ปี เฉลี่ย 15 ชั่วโมงขึ้นไปต่อสัปดาห์ แรงงาน E-9 จำนวนมากได้รับความคุ้มครองจากประกันการเดินทางกลับ (출국만기보험) แทน — โปรดตรวจสอบว่ากรณีของคุณเป็นแบบใด',
    start: 'วันเริ่มงาน', end: 'วันออกจากงาน (วันถัดจากวันทำงานสุดท้าย)',
    total3: 'ค่าจ้างรวม 3 เดือนสุดท้าย (วอน)', days3: 'จำนวนวันตามปฏิทินใน 3 เดือนสุดท้าย',
    unpaidTitle: 'เครื่องคำนวณค่าจ้างค้างจ่าย (미지급 임금)',
    unpaidDesc: 'รวมยอดที่นายจ้างยังค้างคุณ: ค่าจ้างรายเดือนที่ค้าง บวกค่าล่วงเวลา เบี้ยเลี้ยง หรือเงินชดเชยที่ยังไม่จ่าย สิทธิเรียกร้องค่าจ้างมักหมดอายุหลัง 3 ปี — ยื่นเรื่องร้องเรียนโดยเร็ว (โทร 1350)',
    monthly: 'ค่าจ้างค้างจ่ายต่อเดือน (วอน)', months: 'จำนวนเดือนที่ค้างจ่าย',
    other: 'ยอดค้างจ่ายอื่น — ค่าล่วงเวลา เบี้ยเลี้ยง เงินชดเชย (วอน)',
    calc: 'คำนวณ',
    js: { needSev: 'กรุณากรอกวันเริ่มงาน วันออกจากงาน และค่าจ้างรวม 3 เดือนสุดท้าย',
      sevAmount: 'เงินชดเชยโดยประมาณ', avgDaily: 'ค่าจ้างเฉลี่ยต่อวัน', service: 'จำนวนวันทำงาน',
      notEligible: 'ทำงานน้อยกว่า 1 ปี: ยังไม่มีสิทธิเงินชดเชยตามกฎหมาย ทำงานน้อยกว่า 15 ชั่วโมงต่อสัปดาห์ก็ไม่มีสิทธิเช่นกัน',
      needUnpaid: 'กรุณากรอกยอดค้างจ่ายต่อเดือนและจำนวนเดือนที่ค้าง',
      unpaidTotal: 'ยอดค้างจ่ายทั้งหมด', unpaidPart: 'ค่าจ้างรายเดือนค้างจ่าย', otherPart: 'ยอดค้างจ่ายอื่น',
      next: 'ขั้นตอนต่อไป: โทร 1350 เพื่อรับคำปรึกษาฟรี หรือยื่นเรื่องร้องเรียนที่สำนักงานแรงงานท้องถิ่น / พอร์ทัลแรงงาน (labor.moel.go.kr)' },
    keywords: 'เครื่องคำนวณเงินชดเชยเกาหลี, ค่าจ้างค้างจ่ายเกาหลี, แรงงานต่างชาติเกาหลี, 퇴직금 계산기',
  },
  id: {
    title: 'Kalkulator Uang Pesangon & Upah Belum Dibayar untuk Pekerja Asing di Korea',
    lead: 'Perkirakan uang pesangon (퇴직금) dan total upah yang belum dibayar di Korea. Gratis, tanpa pendaftaran — data Anda hanya di browser.',
    sevTitle: 'Kalkulator uang pesangon (퇴직금)',
    sevDesc: 'Pesangon = upah rata-rata harian × 30 × hari kerja ÷ 365. Upah rata-rata harian = total upah 3 bulan terakhir ÷ hari kalender pada periode itu. Anda berhak setelah bekerja terus-menerus minimal 1 tahun, rata-rata 15 jam atau lebih per minggu. Banyak pekerja E-9 dilindungi asuransi jaminan kepulangan (출국만기보험) sebagai gantinya — periksa mana yang berlaku untuk Anda.',
    start: 'Tanggal mulai kerja', end: 'Tanggal berhenti (sehari setelah hari kerja terakhir)',
    total3: 'Total upah 3 bulan terakhir (KRW)', days3: 'Hari kalender dalam 3 bulan terakhir',
    unpaidTitle: 'Kalkulator upah belum dibayar (미지급 임금)',
    unpaidDesc: 'Jumlahkan yang masih terutang oleh perusahaan: upah bulanan belum dibayar, ditambah lembur, tunjangan, atau pesangon yang belum dibayar. Klaim upah umumnya kedaluwarsa setelah 3 tahun — segera ajukan pengaduan (hubungi 1350).',
    monthly: 'Upah belum dibayar per bulan (KRW)', months: 'Jumlah bulan belum dibayar',
    other: 'Jumlah lain belum dibayar — lembur, tunjangan, pesangon (KRW)',
    calc: 'Hitung',
    js: { needSev: 'Masukkan tanggal mulai, tanggal berhenti, dan total upah 3 bulan terakhir.',
      sevAmount: 'Perkiraan uang pesangon', avgDaily: 'Upah rata-rata harian', service: 'Hari kerja',
      notEligible: 'Masa kerja di bawah 1 tahun: pesangon menurut undang-undang belum timbul. Di bawah 15 jam per minggu juga dikecualikan.',
      needUnpaid: 'Masukkan jumlah belum dibayar per bulan dan jumlah bulannya.',
      unpaidTotal: 'Total belum dibayar', unpaidPart: 'Upah bulanan belum dibayar', otherPart: 'Jumlah lain belum dibayar',
      next: 'Langkah berikutnya: hubungi 1350 untuk konseling gratis, atau ajukan pengaduan ke kantor ketenagakerjaan setempat / Portal Ketenagakerjaan (labor.moel.go.kr).' },
    keywords: 'kalkulator pesangon Korea, upah belum dibayar Korea, pekerja asing Korea, 퇴직금 계산기',
  },
  uz: {
    title: "Koreyadagi chet ellik ishchilar uchun ishdan bo'shash nafaqasi va to'lanmagan ish haqi kalkulyatori",
    lead: "Koreyada ishdan bo'shash nafaqangiz (퇴직금) va to'lanmagan ish haqi jami miqdorini hisoblang. Bepul, ro'yxatdan o'tish shart emas — ma'lumotlar faqat brauzeringizda qoladi.",
    sevTitle: "Ishdan bo'shash nafaqasi kalkulyatori (퇴직금)",
    sevDesc: "Nafaqa = o'rtacha kunlik ish haqi × 30 × ish kunlari ÷ 365. O'rtacha kunlik ish haqi = oxirgi 3 oylik jami ish haqi ÷ shu davrdagi kalendar kunlari. Kamida 1 yil uzluksiz, haftasiga o'rtacha 15 soatdan kam bo'lmagan ishlaganingizdan keyin huquq paydo bo'ladi. Ko'p E-9 ishchilari o'rniga chiqish kafolati sug'urtasi (출국만기보험) bilan qoplangan — sizga qaysi biri tegishli ekanini tekshiring.",
    start: 'Ish boshlagan sana', end: "Ishdan ketish sanasi (oxirgi ish kunidan keyingi kun)",
    total3: "Oxirgi 3 oylik jami ish haqi (KRW)", days3: "Oxirgi 3 oydagi kalendar kunlari",
    unpaidTitle: "To'lanmagan ish haqi kalkulyatori (미지급 임금)",
    unpaidDesc: "Ish beruvchi hali qarzdor bo'lgan summani qo'shing: to'lanmagan oylik ish haqi, shuningdek to'lanmagan qo'shimcha ish, ustama yoki nafaqa. Ish haqi talablari odatda 3 yildan keyin eskiradi — tezroq shikoyat qiling (1350 ga qo'ng'iroq qiling).",
    monthly: "Oyiga to'lanmagan ish haqi (KRW)", months: "To'lanmagan oylar soni",
    other: "Boshqa to'lanmagan summalar — qo'shimcha ish, ustama, nafaqa (KRW)",
    calc: 'Hisoblash',
    js: { needSev: "Ish boshlagan sana, ketish sanasi va oxirgi 3 oylik jami ish haqini kiriting.",
      sevAmount: "Taxminiy ishdan bo'shash nafaqasi", avgDaily: "O'rtacha kunlik ish haqi", service: 'Ish kunlari',
      notEligible: "Ish staji 1 yildan kam: qonuniy nafaqa hali paydo bo'lmaydi. Haftasiga 15 soatdan kam ham chiqarib tashlanadi.",
      needUnpaid: "Oyiga to'lanmagan summa va oylar sonini kiriting.",
      unpaidTotal: "Jami to'lanmagan summa", unpaidPart: "To'lanmagan oylik ish haqi", otherPart: "Boshqa to'lanmagan summalar",
      next: "Keyingi qadam: bepul maslahat uchun 1350 ga qo'ng'iroq qiling yoki mahalliy mehnat idorasiga / Mehnat portaliga (labor.moel.go.kr) shikoyat qiling." },
    keywords: "Koreya ishdan bo'shash nafaqasi kalkulyatori, to'lanmagan ish haqi Koreya, chet ellik ishchilar Koreya, 퇴직금 계산기",
  },
  ne: {
    title: 'कोरियामा विदेशी कामदारका लागि अवकाश भत्ता र नपाएको ज्याला क्याल्कुलेटर',
    lead: 'कोरियामा तपाईंको अवकाश भत्ता (퇴직금) र नपाएको ज्यालाको कुल रकम अनुमान गर्नुहोस्। निःशुल्क, दर्ता आवश्यक छैन — तपाईंका विवरण ब्राउजरमै रहन्छन्।',
    sevTitle: 'अवकाश भत्ता क्याल्कुलेटर (퇴직금)',
    sevDesc: 'अवकाश भत्ता = औसत दैनिक ज्याला × 30 × काम गरेको दिन ÷ 365। औसत दैनिक ज्याला = पछिल्लो 3 महिनाको कुल ज्याला ÷ त्यस अवधिका पात्रो दिनहरू। कम्तीमा 1 वर्ष निरन्तर, हप्तामा औसत 15 घण्टा वा बढी काम गरेपछि तपाईं योग्य हुनुहुन्छ। धेरै E-9 कामदारलाई त्यसको सट्टा प्रस्थान ग्यारेन्टी बीमा (출국만기보험) ले समेट्छ — तपाईंलाई कुन लागु हुन्छ जाँच गर्नुहोस्।',
    start: 'काम सुरु गरेको मिति', end: 'छोड्ने मिति (अन्तिम काम दिनको भोलिपल्ट)',
    total3: 'पछिल्लो 3 महिनाको कुल ज्याला (KRW)', days3: 'पछिल्लो 3 महिनाका पात्रो दिनहरू',
    unpaidTitle: 'नपाएको ज्याला क्याल्कुलेटर (미지급 임금)',
    unpaidDesc: 'रोजगारदाताले अझै तिर्न बाँकी रकम जोड्नुहोस्: नपाएको मासिक ज्याला, साथै नपाएको ओभरटाइम, भत्ता वा अवकाश भत्ता। ज्याला दाबी सामान्यतया 3 वर्षपछि समाप्त हुन्छ — चाँडै उजुरी गर्नुहोस् (1350 मा फोन गर्नुहोस्)।',
    monthly: 'प्रति महिना नपाएको ज्याला (KRW)', months: 'नपाएका महिनाहरूको संख्या',
    other: 'अन्य नपाएका रकम — ओभरटाइम, भत्ता, अवकाश भत्ता (KRW)',
    calc: 'गणना गर्नुहोस्',
    js: { needSev: 'काम सुरु गरेको मिति, छोड्ने मिति र पछिल्लो 3 महिनाको कुल ज्याला हाल्नुहोस्।',
      sevAmount: 'अनुमानित अवकाश भत्ता', avgDaily: 'औसत दैनिक ज्याला', service: 'काम गरेको दिन',
      notEligible: 'सेवा 1 वर्षभन्दा कम: कानुनी अवकाश भत्ता अझै उत्पन्न हुँदैन। हप्तामा 15 घण्टाभन्दा कम भए पनि लागू हुँदैन।',
      needUnpaid: 'प्रति महिना नपाएको रकम र महिनाहरूको संख्या हाल्नुहोस्।',
      unpaidTotal: 'कुल नपाएको रकम', unpaidPart: 'नपाएको मासिक ज्याला', otherPart: 'अन्य नपाएका रकम',
      next: 'अर्को कदम: निःशुल्क परामर्शका लागि 1350 मा फोन गर्नुहोस्, वा स्थानीय श्रम कार्यालय / श्रम पोर्टल (labor.moel.go.kr) मा उजुरी गर्नुहोस्।' },
    keywords: 'कोरिया अवकाश भत्ता क्याल्कुलेटर, नपाएको ज्याला कोरिया, विदेशी कामदार कोरिया, 퇴직금 계산기',
  },
  km: {
    title: 'ម៉ាស៊ីនគណនាប្រាក់សំណងពេលឈប់ និងប្រាក់ឈ្នួលមិនទាន់បាន សម្រាប់ពលករបរទេសនៅកូរ៉េ',
    lead: 'ប៉ាន់ស្មានប្រាក់សំណងពេលឈប់ (퇴직금) និងប្រាក់ឈ្នួលមិនទាន់បានសរុបនៅកូរ៉េ។ ឥតគិតថ្លៃ មិនចាំបាច់ចុះឈ្មោះ — ទិន្នន័យរបស់អ្នកនៅតែក្នុងកម្មវិធីរុករក។',
    sevTitle: 'ម៉ាស៊ីនគណនាប្រាក់សំណងពេលឈប់ (퇴직금)',
    sevDesc: 'ប្រាក់សំណង = ប្រាក់ឈ្នួលមធ្យមប្រចាំថ្ងៃ × 30 × ចំនួនថ្ងៃធ្វើការ ÷ 365។ ប្រាក់ឈ្នួលមធ្យមប្រចាំថ្ងៃ = ប្រាក់ឈ្នួលសរុប 3 ខែចុងក្រោយ ÷ ចំនួនថ្ងៃប្រតិទិនក្នុងរយៈពេលនោះ។ អ្នកមានសិទ្ធិបន្ទាប់ពីធ្វើការជាប់គ្នាយ៉ាងតិច 1 ឆ្នាំ មធ្យម 15 ម៉ោងឡើងទៅក្នុងមួយសប្តាហ៍។ ពលករ E-9 ជាច្រើនត្រូវបានធានារ៉ាប់រងការចេញដំណើរ (출국만기보험) ជំនួសវិញ — សូមពិនិត្យថាករណីរបស់អ្នកជាប្រភេទណា។',
    start: 'ថ្ងៃចាប់ផ្តើមធ្វើការ', end: 'ថ្ងៃឈប់ពីការងារ (ថ្ងៃបន្ទាប់ពីថ្ងៃធ្វើការចុងក្រោយ)',
    total3: 'ប្រាក់ឈ្នួលសរុប 3 ខែចុងក្រោយ (KRW)', days3: 'ចំនួនថ្ងៃប្រតិទិនក្នុង 3 ខែចុងក្រោយ',
    unpaidTitle: 'ម៉ាស៊ីនគណនាប្រាក់ឈ្នួលមិនទាន់បាន (미지급 임금)',
    unpaidDesc: 'បូកចំនួនដែលនិយោជកនៅជំពាក់អ្នក៖ ប្រាក់ឈ្នួលប្រចាំខែមិនទាន់បាន បូកម៉ោងបន្ថែម ប្រាក់ឧបត្ថម្ភ ឬប្រាក់សំណងដែលមិនទាន់បានបង់។ ការទាមទារប្រាក់ឈ្នួលជាទូទៅផុតកំណត់បន្ទាប់ពី 3 ឆ្នាំ — សូមដាក់ពាក្យបណ្តឹងឱ្យបានឆាប់ (ទូរស័ព្ទ 1350)។',
    monthly: 'ប្រាក់ឈ្នួលមិនទាន់បានក្នុងមួយខែ (KRW)', months: 'ចំនួនខែដែលមិនទាន់បានបង់',
    other: 'ចំនួនផ្សេងទៀតមិនទាន់បាន — ម៉ោងបន្ថែម ប្រាក់ឧបត្ថម្ភ ប្រាក់សំណង (KRW)',
    calc: 'គណនា',
    js: { needSev: 'សូមបញ្ចូលថ្ងៃចាប់ផ្តើម ថ្ងៃឈប់ និងប្រាក់ឈ្នួលសរុប 3 ខែចុងក្រោយ។',
      sevAmount: 'ប្រាក់សំណងពេលឈប់ប៉ាន់ស្មាន', avgDaily: 'ប្រាក់ឈ្នួលមធ្យមប្រចាំថ្ងៃ', service: 'ចំនួនថ្ងៃធ្វើការ',
      notEligible: 'ធ្វើការតិចជាង 1 ឆ្នាំ៖ ប្រាក់សំណងតាមច្បាប់មិនទាន់កើតឡើងទេ។ ធ្វើការតិចជាង 15 ម៉ោងក្នុងមួយសប្តាហ៍ក៏មិនមានសិទ្ធិដែរ។',
      needUnpaid: 'សូមបញ្ចូលចំនួនមិនទាន់បានក្នុងមួយខែ និងចំនួនខែ។',
      unpaidTotal: 'ចំនួនមិនទាន់បានសរុប', unpaidPart: 'ប្រាក់ឈ្នួលប្រចាំខែមិនទាន់បាន', otherPart: 'ចំនួនផ្សេងទៀតមិនទាន់បាន',
      next: 'ជំហានបន្ទាប់៖ ទូរស័ព្ទ 1350 ដើម្បីប្រឹក្សាឥតគិតថ្លៃ ឬដាក់ពាក្យបណ្តឹងនៅការិយាល័យការងារមូលដ្ឋាន / វិបផតថលការងារ (labor.moel.go.kr)។' },
    keywords: 'ម៉ាស៊ីនគណនាប្រាក់សំណងកូរ៉េ, ប្រាក់ឈ្នួលមិនទាន់បានកូរ៉េ, ពលករបរទេសកូរ៉េ, 퇴직금 계산기',
  },
};

export const FOREIGN_CALC_LABEL = {
  en: 'Severance & unpaid wages calculator', vi: 'Máy tính trợ cấp thôi việc & lương chưa trả',
  zh: '退职金与未付工资计算器', th: 'เครื่องคำนวณเงินชดเชยและค่าจ้างค้างจ่าย',
  id: 'Kalkulator pesangon & upah belum dibayar', uz: "Nafaqa va to'lanmagan ish haqi kalkulyatori",
  ne: 'अवकाश भत्ता र नपाएको ज्याला क्याल्कुलेटर', km: 'ម៉ាស៊ីនគណនាប្រាក់សំណង និងប្រាក់ឈ្នួលមិនទាន់បាន',
};

const LANG_LABELS = { en: 'English', vi: 'Tiếng Việt', zh: '中文', th: 'ไทย', id: 'Bahasa Indonesia', uz: "O'zbek", ne: 'नेपाली', km: 'ខ្មែរ' };
const calcPath = lang => `${FOREIGN[lang].base}/calculator`;

const field = (id, label, attrs = '') => `
    <label class="calc-field"><span>${esc(label)}</span>
      <input id="${id}" ${attrs}></label>`;

export function foreignCalcPage(lang = 'en') {
  const f = FOREIGN[lang];
  const s = STR[lang];
  if (!f || !s) return null;
  const body = `${pageHead(esc(s.title), `<p class="page-lead">${esc(s.lead)}</p>`)}
  <section class="panel detail">
  <nav class="lang-switch" aria-label="Language">${FOREIGN_LANG_CODES.map(l =>
    `<a class="chip" href="${calcPath(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${LANG_LABELS[l]}</a>`).join('')}</nav>
  <p class="crumb"><a href="${f.base}">${esc(f.hubTitle)}</a></p>
  ${shareBar(calcPath(lang), s.title, s.lead, lang)}

  <section class="calc-panel" aria-labelledby="fc-sev-title">
  <h2 id="fc-sev-title">${esc(s.sevTitle)}</h2>
  <p>${esc(s.sevDesc)}</p>
  <div class="calc-grid">
    ${field('fc-start', s.start, 'type="date"')}
    ${field('fc-end', s.end, 'type="date"')}
    ${field('fc-total3', s.total3, 'type="number" min="0" inputmode="numeric" placeholder="e.g. 9,200,000"')}
    ${field('fc-days3', s.days3, 'type="number" min="1" inputmode="numeric" value="92"')}
  </div>
  <div class="calc-actions"><button type="button" class="btn calc-btn" data-fc-button="severance">${esc(s.calc)}</button></div>
  <div class="calc-result" id="fc-sev-result" aria-live="polite"></div>
  <p><a href="${f.base}/severance-pay">${esc(f.topics.find(t => t.slug === 'severance-pay')?.title || s.sevTitle)} →</a></p>
  </section>

  <section class="calc-panel" aria-labelledby="fc-unpaid-title">
  <h2 id="fc-unpaid-title">${esc(s.unpaidTitle)}</h2>
  <p>${esc(s.unpaidDesc)}</p>
  <div class="calc-grid">
    ${field('fc-monthly', s.monthly, 'type="number" min="0" inputmode="numeric" placeholder="e.g. 2,200,000"')}
    ${field('fc-months', s.months, 'type="number" min="0" step="0.5" inputmode="decimal" placeholder="e.g. 2"')}
    ${field('fc-other', s.other, 'type="number" min="0" inputmode="numeric" placeholder="e.g. 500,000"')}
  </div>
  <div class="calc-actions"><button type="button" class="btn calc-btn" data-fc-button="unpaid">${esc(s.calc)}</button></div>
  <div class="calc-result" id="fc-unpaid-result" aria-live="polite"></div>
  <p><a href="${f.base}/unpaid-wages">${esc(f.topics.find(t => t.slug === 'unpaid-wages')?.title || s.unpaidTitle)} →</a> · <a href="${f.base}/file-a-complaint">${esc(f.topics.find(t => t.slug === 'file-a-complaint')?.title || '')} →</a></p>
  </section>

  <p class="check">${esc(f.needHelpNow)} <a href="https://labor.moel.go.kr" rel="noopener" target="_blank">labor.moel.go.kr</a></p>
  <p class="disclaimer">${esc(f.disclaimer)}</p>
  </section>
  <script>window.__FC__=${JSON.stringify(s.js)};</script>
  <script src="/foreign-calc.js?v=20270101-fc" defer></script>`;
  return layout({
    title: `${s.title} | ${f.brand}`,
    description: s.lead,
    keywords: s.keywords,
    path: calcPath(lang), body, lang, section: lang,
    hreflang: [...FOREIGN_LANG_CODES.map(l => ({ lang: l, path: calcPath(l) })),
      { lang: 'x-default', path: calcPath('en') }],
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: s.title,
      url: `${SITE.domain}${calcPath(lang)}`, applicationCategory: 'FinanceApplication', inLanguage: lang,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
      isPartOf: { '@type': 'WebSite', name: 'NomuSearch', url: SITE.domain },
    },
  });
}
