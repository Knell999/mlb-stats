# ⚾ MLB Stats

MLB 선수 및 팀의 통계를 조회할 수 있는 웹 애플리케이션입니다. MLB Stats API를 활용하여 실시간 선수 정보, 시즌별 기록, 팀 로스터 등을 제공합니다.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

## ✨ 주요 기능

- 🔍 **선수 검색**: 이름으로 MLB 선수 검색 (Debounced 검색 지원)
- 📊 **상세 통계**: 시즌별 타격/투구 기록 조회
- 📈 **시각화**: Recharts 기반 통계 차트
- 🏆 **팀 정보**: 30개 MLB 팀 목록 및 로스터 확인
- 🌓 **다크 모드**: 라이트/다크 테마 전환
- 📱 **반응형 디자인**: 모바일, 태블릿, 데스크톱 최적화
- 🚀 **빠른 검색**: 인기 선수 원클릭 검색

## 🛠️ 기술 스택

### Frontend
- **React 18** - UI 라이브러리
- **TypeScript** - 타입 안정성
- **Vite** - 빌드 도구 및 개발 서버
- **TanStack Query** - 서버 상태 관리
- **Wouter** - 경량 라우팅
- **shadcn/ui + Radix UI** - 접근성 높은 UI 컴포넌트
- **Tailwind CSS v4** - 유틸리티 CSS 프레임워크
- **Recharts** - 데이터 시각화
- **Lucide React** - 아이콘

### Backend
- **Express 5** - Node.js 웹 프레임워크
- **TypeScript** - 타입 안정성
- **Zod** - 스키마 검증

### Dev Tools
- **ESBuild** - 프로덕션 빌드
- **tsx** - TypeScript 실행 환경
- **Drizzle Kit** - 데이터베이스 마이그레이션 (예정)

## 📦 설치

### 요구사항
- Node.js 20.x 이상
- npm 또는 yarn

### 의존성 설치

```bash
npm install
```

## 🚀 실행

### 개발 모드

```bash
npm run dev
```

개발 서버가 `http://localhost:5000`에서 실행됩니다.

### 프로덕션 빌드

```bash
npm run build
```

### 프로덕션 실행

```bash
npm start
```

### 타입 체크

```bash
npm run check
```

## 📁 프로젝트 구조

```
mlb-stats/
├── client/              # 프론트엔드
│   ├── src/
│   │   ├── components/  # UI 컴포넌트
│   │   │   ├── ui/      # shadcn/ui 컴포넌트
│   │   │   ├── PlayerCard.tsx
│   │   │   ├── HittingTable.tsx
│   │   │   ├── PitchingTable.tsx
│   │   │   ├── StatsChart.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── pages/       # 페이지 컴포넌트
│   │   │   ├── home.tsx
│   │   │   ├── player.tsx
│   │   │   ├── team.tsx
│   │   │   └── not-found.tsx
│   │   ├── hooks/       # 커스텀 훅
│   │   ├── lib/         # 유틸리티 함수
│   │   ├── App.tsx      # 앱 루트
│   │   └── main.tsx     # 엔트리 포인트
│   └── index.html
├── server/              # 백엔드
│   ├── index.ts         # Express 서버
│   ├── routes.ts        # API 라우트
│   ├── vite.ts          # Vite 개발 서버
│   └── static.ts        # 정적 파일 서빙
├── shared/              # 공유 타입
│   └── schema.ts        # Zod 스키마
├── script/              # 빌드 스크립트
│   └── build.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.ts
```

## 🌐 API 엔드포인트

백엔드는 MLB Stats API의 프록시 역할을 합니다.

### 선수 검색
```http
GET /api/players/search?q={searchQuery}
```
**응답**: 검색어와 일치하는 선수 목록

### 선수 상세 정보
```http
GET /api/players/:id
```
**응답**: 선수 정보 및 시즌별 타격/투구 통계

### 팀 목록
```http
GET /api/teams
```
**응답**: 현재 시즌 활성 MLB 팀 목록

### 팀 로스터
```http
GET /api/teams/:id/roster?season={year}
```
**응답**: 특정 시즌의 팀 로스터

## 🔧 환경 변수

### 선택적 환경 변수

- `PORT` - 서버 포트 (기본값: 5000)
- `NODE_ENV` - 환경 모드 (`development` | `production`)

환경 변수를 설정하려면 프로젝트 루트에 `.env` 파일을 생성하세요:

```env
PORT=5000
NODE_ENV=development
```

## 📊 데이터 출처

이 애플리케이션은 [MLB Stats API](https://statsapi.mlb.com)를 사용합니다.
- 공식 MLB 데이터 제공
- 실시간 선수 정보 및 통계
- 팀 및 로스터 정보

## 🎨 UI/UX 특징

- **접근성**: WCAG 2.1 AA 준수 (Radix UI 기반)
- **반응형**: Mobile-first 디자인
- **성능**: Vite HMR, TanStack Query 캐싱
- **사용자 경험**:
  - Debounced 검색으로 불필요한 API 호출 최소화
  - Skeleton 로딩 상태
  - 에러 핸들링 및 사용자 친화적 메시지
  - 인기 선수 빠른 검색 칩

## 🧪 개발 가이드

### 새 UI 컴포넌트 추가

이 프로젝트는 [shadcn/ui](https://ui.shadcn.com/)를 사용합니다.

```bash
npx shadcn@latest add [component-name]
```

### 코드 스타일

- **Formatting**: Prettier (권장)
- **Linting**: TypeScript strict 모드
- **Naming**:
  - 컴포넌트: PascalCase
  - 유틸리티: camelCase
  - 타입: PascalCase

## 📝 라이선스

MIT License - 자유롭게 사용, 수정, 배포할 수 있습니다.

## 🤝 기여

이슈 및 PR은 언제나 환영합니다!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 문의

프로젝트에 대한 질문이나 제안사항이 있으시면 이슈를 생성해주세요.

---

**Built with ⚾ and ❤️**
