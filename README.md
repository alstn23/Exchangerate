# 💱 환율 계산기

실시간 환율 정보를 기반으로 통화 변환과 전체 환율 리스트를 제공하는 React 웹 앱입니다.

---

## 주요 기능

- **메인 화면**: 내 통화 기준 원화(KRW) 환율 즉시 확인
- **환율 계산기**: 두 통화 간 금액 변환 (스왑 기능 포함)
- **전체 환율 리스트**: 기준 통화 대비 전체 통화 환율 일람
- **통계 보기**: 환율 히스토리 기반 통계 페이지
- **국가 검색**: 국가명 · 통화코드 · 통화명으로 빠른 검색
- **로컬 저장**: 마지막 선택 통화를 localStorage에 저장

---

## 기술 스택

**Frontend**
- React (TypeScript)
- React Icons (`react-icons`)
- CSS Modules

**Backend**
- Node.js + Express
- [ExchangeRate-API](https://www.exchangerate-api.com/) (환율 데이터)
- 로컬 JSON 파일 캐시 (최근 3개월 보관)

---

## 프로젝트 구조

```
├── src/
│   ├── App.tsx                # 라우팅 및 뷰 전환 관리
│   ├── StartPage.tsx          # 메인 화면 (내 통화 설정 및 원화 환율 표시)
│   ├── CurrencyConverter.tsx  # 환율 계산기
│   ├── AllCurrencyList.tsx    # 전체 환율 리스트
│   ├── StatisticsPage.tsx     # 통계 페이지
│   └── currencies.ts          # 통화 정보 매핑 데이터
├── server.js                  # Express 백엔드 서버
├── database.json              # 환율 데이터 캐시 (자동 생성)
└── .env                       # 환경 변수
```

---

## 시작하기

### 사전 요구사항

- Node.js 18 이상
- ExchangeRate-API 키 ([무료 발급](https://www.exchangerate-api.com/))

### 설치

```bash
# 저장소 클론
git clone https://github.com/your-username/your-repo.git
cd your-repo

# 의존성 설치
npm install
```

### 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성합니다.

```env
# 백엔드
API_KEY=your_exchangerate_api_key
PORT=3000

# 프론트엔드
REACT_APP_API_ENDPOINT=http://localhost:3000/rate/latest
```

### 실행

**백엔드 서버 실행**

```bash
node server.js
```

**프론트엔드 실행**

```bash
npm start
```

---

## API 엔드포인트

| 메서드 | 경로 | 설명 |
|--------|------|------|
| `GET` | `/rate/latest` | 최신 환율 데이터 반환 |
| `GET` | `/rate/:date` | 특정 날짜의 환율 데이터 반환 (예: `2025-03-01`) |
| `GET` | `/history/:currency` | 특정 통화의 환율 히스토리 반환 |

**응답 예시 (`/rate/latest`)**

```json
{
  "date": "2025-03-31",
  "base": "USD",
  "rates": {
    "KRW": 1370.5,
    "JPY": 149.2,
    "EUR": 0.92
  }
}
```

---

## 환율 데이터 캐시 정책

- 서버 시작 시 당일 데이터가 없으면 자동으로 API를 호출합니다.
- 이후 **6시간마다** 자동 갱신됩니다.
- `database.json`에 날짜별로 저장되며, **3개월 이상 지난 데이터는 자동 삭제**됩니다.

---

## 라이선스

MIT
