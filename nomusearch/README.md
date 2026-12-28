# 노무서치 (nomusearch.kr)

노동법 유사사례 검색 서비스. 케이스 사실관계를 입력하면 쟁점을 추출해
핵심 판례 117건·핵심 질의회시 78건과 고용노동부 질의회시 9,426건에서
유사 사례를 유사도 순으로 보여주고, 법제처 OPEN API로 판례·법령해석을 실시간 조회합니다.

- 의존성 없는 Node.js (>=18) 단일 앱. 로컬 서버와 Vercel 서버리스가 같은 핸들러(`lib/app.js`)를 공유합니다.
- 법제처 API 인증키(OC)는 환경변수 `LAW_API_OC`로만 주입되며 코드·클라이언트에 노출되지 않습니다.
  키가 없어도 로컬 데이터 검색은 정상 동작합니다(실시간 조회만 비활성화).
- SEO: 서버 렌더링 메타/OG/JSON-LD, `/robots.txt`, `/sitemap.xml`(판례·질의회시 전체 페이지 포함),
  인덱싱 가능한 상세 페이지 `/case/core-N`, `/qa/N`, 키워드 랜딩 `/topic/<slug>`.

## 로컬 실행

```bash
cd nomusearch
LAW_API_OC=<발급받은 OC> npm start   # http://localhost:3000
# OC 없이도 실행 가능 (실시간 조회만 꺼짐)
npm start
```

## 배포 (Vercel, 무료 플랜 가능)

1. 이 폴더를 GitHub 저장소에 올립니다. (`.env`는 커밋하지 않음 — `.gitignore`에 포함됨)
2. https://vercel.com 가입 → **Add New → Project** → 저장소 선택 → Framework Preset은 **Other** 그대로 **Deploy**.
   별도 빌드 명령은 필요 없습니다(`vercel.json`이 모든 경로를 `api/index.js`로 연결).
3. **환경변수 등록**: Vercel 프로젝트 → Settings → Environment Variables →
   이름 `LAW_API_OC`, 값에 법제처 OPEN API 인증키(OC) 입력 → 저장 후 **Redeploy**.
4. **도메인 연결**: Vercel 프로젝트 → Settings → Domains → `nomusearch.kr`과 `www.nomusearch.kr` 추가.
5. **가비아 DNS 설정**: 가비아 → My가비아 → 도메인 → nomusearch.kr → DNS 관리 → DNS 설정에서 아래 레코드 추가:

   | 타입 | 호스트 | 값 | TTL |
   |---|---|---|---|
   | A | @ | 76.76.21.21 | 3600 |
   | CNAME | www | cname.vercel-dns.com | 3600 |

   (Vercel이 Domains 화면에서 다른 값을 안내하면 그 값을 우선합니다.)
   DNS 전파에는 수 분~수 시간이 걸릴 수 있고, HTTPS 인증서는 Vercel이 자동 발급합니다.
6. 배포 확인: `https://nomusearch.kr/_health` → `{"ok":true,"liveApi":true,...}` 이면 실시간 API까지 연결된 것입니다.

## 구글 검색 노출

1. https://search.google.com/search-console 가입 → 속성 추가 → **도메인** 유형에 `nomusearch.kr` 입력.
2. 안내되는 TXT 레코드를 가비아 DNS에 추가해 소유권 인증.
3. Search Console → Sitemaps → `sitemap.xml` 제출.
4. 색인에는 보통 며칠~수 주가 걸립니다. 판례·질의회시 상세 페이지가 검색 유입의 핵심입니다.

## 네이버 검색 노출 (서치어드바이저)

1. https://searchadvisor.naver.com 가입 → 웹마스터 도구 → 사이트 등록에 `https://nomusearch.kr` 입력.
2. 소유 확인에서 **HTML 태그** 방식을 선택하면 `<meta name="naver-site-verification" content="...">` 태그가 안내됩니다.
   태그 전체가 아니라 `content` 값만 복사해 Vercel 환경변수 `NAVER_SITE_VERIFICATION`에 등록하고 재배포하면,
   모든 페이지 `<head>`에 인증 메타 태그가 자동으로 들어갑니다(코드 수정 불필요).
   구글 인증 메타가 필요하면 같은 방식으로 `GOOGLE_SITE_VERIFICATION`을 쓸 수 있습니다.
3. 인증 후 서치어드바이저 → 요청 → 사이트맵 제출에 `https://nomusearch.kr/sitemap.xml` 제출.
4. `robots.txt`는 네이버 로봇(Yeti)을 명시적으로 허용하고 사이트맵 위치를 안내합니다.
   서치어드바이저 → 검증 → robots.txt에서 수집 가능 여부를 확인할 수 있습니다.

## 키워드 랜딩 페이지 (SEO)

- `/topics` 목록과 `/topic/<slug>` 32개 페이지(통상임금 판례, 해고 판례, 부당해고, 연차수당,
  임금체불, 직장 내 괴롭힘, 퇴직금, 근로시간, 징계, 기간제 갱신, 정리해고, 주휴수당,
  포괄임금제, 육아휴직, 직장 내 성희롱, 근로자성, 최저임금, 연장근로수당, 휴일근로수당,
  산재, 출산전후휴가, 육아기 근로시간 단축, 전직·전보, 대기발령, 권고사직, 수습기간,
  성과급, 단체협약, 파업, 부당노동행위, 차별, 불법파견)가 검색 키워드별 핵심 판례·주요 질의회시·
  고용노동부 질의회시를 모아 상세 페이지로 연결합니다. 정의·매칭 규칙은 `lib/topics.js`.
- 홈과 푸터에서 내부 링크로 연결되며, 사이트맵에도 포함됩니다.

## 데이터

- `data/qa-data.json` — 고용노동부 노동포털 질의회시 9,426건 (공공데이터포털 15167750, 기준일 2023-07-10). 갱신 방법은 `scripts/fetch-data.md`.
- `data/core-cases.json` — 핵심 판례 117건(영역별 최신 대법원 판례) + 핵심 질의회시 78건 (사실관계·판단 요지·체크포인트).
- `data/issues.json` — 쟁점 사전 25개, 동의어, 예시 케이스.

## 공유 기능

- 검색하면 주소가 `/?q=<입력 케이스>`로 바뀌고, 그 링크를 열면 케이스가 채워진 채 자동 검색됩니다.
- 검색 결과·판례/질의회시 상세·키워드 페이지에 "링크 복사"와 "공유하기"(Web Share API, 카카오톡 등 앱 공유 시트) 버튼이 있습니다.
- 공유 링크에는 입력 케이스가 포함되므로, 결과 화면에 개인정보를 지우고 공유하라는 안내를 표시합니다.

## 개선 요청(피드백) 운영 메모

- 사이트 `/feedback` 폼: 카테고리 + 내용만 받습니다. 이름·연락처 등 개인정보는 받지 않습니다.
- 접수 방식 (서버리스라 자체 DB 없음):
  1. **권장**: Vercel 환경변수 `GITHUB_TOKEN`에 GitHub Fine-grained PAT(Issues: Read and write, 해당 저장소만)를 등록하면
     제출 즉시 `Danteysl0909/nomusearch` 저장소에 `feedback` 라벨 이슈가 자동 생성됩니다.
     저장소를 바꾸려면 환경변수 `FEEDBACK_REPO`(예: `owner/repo`)를 함께 설정하세요.
  2. **토큰이 없으면**: 제출 시 내용이 미리 채워진 GitHub 이슈 작성 화면이 열리고, 사용자가 제출 버튼을 눌러야 접수됩니다.
     (GitHub 계정이 없는 사용자는 접수할 수 없으므로, 운영을 시작하면 토큰 등록을 권장합니다.)
- 티켓 관리: GitHub Issues에서 `feedback` 라벨로 모아 보고, 처리 후 이슈를 닫습니다.
  스팸 방지용 허니팟 필드가 있으며, 내용이 2,000자를 넘으면 잘립니다.
- 개인정보가 섞인 내용이 접수되면 이슈 본문에서 즉시 삭제하세요.

## 주의

본 서비스는 공개 자료 검색을 제공하는 정보 도구이며 법률 자문이 아닙니다.
법제처 API 이용 조건(출처 표시 등)과 공공데이터 이용허락을 준수하세요.

## 노무 도구 (트래픽 페이지)

- `/calculators` — 퇴직금·연차미사용수당·실업급여(구직급여 추정)·주휴수당 계산기.
  클라이언트 JS(`public/calculators.js`)로만 계산하며 입력값은 전송·저장되지 않습니다.
  실업급여 상·하한액은 이직 연도(2026/2027) 기준으로 적용합니다.
- `/rates` — 2027년 최저임금(시간급 10,700원, 고용노동부 고시 제2026-60호)과 4대보험 요율.
  기준 연도를 항목마다 명시하고, 매년 새 고시가 확정되면 자동 반영하는 운영을 전제로 합니다
  (고용·산재보험은 2026년 확정 기준 병기, 2027년 고시 확인 시 갱신). 출처는 공식 기관 링크만 사용합니다.
- `/checklist` — 근로계약서 체크리스트. 인쇄(`@media print`)와 텍스트 다운로드(`public/checklist.js`) 지원.
- 뉴스레터 이메일 수집은 개인정보 저장소가 없어 도입하지 않았습니다.
