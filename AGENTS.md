# Appr Frontend Project - AI Agent Context

## Module Context

전자결재(appr) 프론트엔드. Vite Module Federation으로 **`apprApp`(Remote, 기본 포트 5174)** 로 동작하며, 로컬 개발 시 **Host(`frontend-project`, 5173)** 가 이 Remote를 로드하는 구성을 사용한다.

### Dependencies

- **UI Framework:** React 19, styled-components
- **State Management:** Zustand 5
- **Data Grid:** AG-Grid Enterprise 34.3
- **Design System:** Ant Design 6
- **HTTP Client:** Axios
- **Internationalization:** i18next
- **Build Tool:** Vite 6 (`vite`)
- **Micro Frontend:** `@originjs/vite-plugin-federation`

---

## Operational Commands (./appr-frontend-project)

```bash
npm run dev           # 개발 서버 (기본 포트 5174)
npm run build         # 타입체크(tsc -b) + 빌드
npm run preview       # 프리뷰 서버
npm run translations  # 번역 리소스 생성
```

### 로컬 개발 (Federation)

- 일반적으로 **Host(5173) + Remote(5174)** 를 함께 실행해야 화면/라우팅이 정상 동작한다.

---

## Tech Stack & Constraints

### Runtime / Env 규칙 (vite.config.ts)

- 환경변수는 **`VITE_` 접두사만** 사용한다.
- 로딩 우선순위는 **`.env.local` > `.env.[mode]`** 이다. (`.env.local`이 최우선)
- 개발 서버는 `/api`를 프록시한다.
  - `VITE_API_PROXY_TARGET`이 있으면 그 값을 사용하고, 없으면 기본값(`http://localhost:8081`)으로 프록시한다.

### Module Federation (vite-plugin-federation)

- Remote name: `apprApp`
- Expose:
  - `./ApprovalInbox` → `src/pages/appr/ApprovalInbox/ApprovalInbox.tsx`
- Host as Remote (로컬 개발):
  - `frontendProject`: `http://localhost:5173/assets/remoteEntry.js`

### Path Aliases (vite.config.ts)

- **ERP 호환 alias**: `@`, `@apis`, `@store`, `@components`, `@utils`, `@constants`, `@config`, `@assets`, `@pages`, `@form` 등은 **`../frontend-project/src` 하위 경로로 매핑**된다.
- **appr 전용 alias**: `@app` → `./src`

---

## Golden Rules

- 공통 품질/보안 규칙(환경변수, `any` 금지, API 호출 규칙 등)은 **루트 `../AGENTS.md` 및 `../frontend-project/AGENTS.md`** 를 따른다.
- 모든 스타일은 원칙적으로 **styled-components** 기반으로 작성한다.
- **Language:** 모든 답변은 한국어로 작성한다.

