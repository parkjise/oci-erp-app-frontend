/*
 * 프로젝트 명  : ONERP
 * 파일 명     : main.tsx
 * 설명        : 전자결재 프론트엔드 진입점 및 전역 설정
 * 변경이력    :
 * - 2026.01.06 : ckkim (최초 작성)
 */
import "./config/dayjsConfig"; // Global dayjs configuration (MUST be first)
import "./i18n"; // i18n initialization
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "styled-components";
import { ConfigProvider } from "antd";

import ko_KR from "antd/locale/ko_KR";

// ERP resources via Alias
import { GlobalStyle } from "@/styles/globalStyles";
import App from "./App.tsx";

// Styles
import "remixicon/fonts/remixicon.css";
import "pretendard/dist/web/static/pretendard.css";
import "ag-grid-community/styles/ag-grid.css"; // Core grid CSS
import "ag-grid-community/styles/ag-theme-quartz.css"; // Theme CSS

// Theme Store (Host와 동일한 theme-storage 로컬 스토리지 사용)
import { createTheme } from "@store/com/theme";
import { getThemeFromStorageOrUrl } from "@app/utils/themeStorage";

const { currentTheme, isLightMode } = getThemeFromStorageOrUrl();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider locale={ko_KR}>
      <ThemeProvider theme={createTheme(currentTheme, isLightMode)}>
        <GlobalStyle />
        <App />
      </ThemeProvider>
    </ConfigProvider>
  </StrictMode>,
);
