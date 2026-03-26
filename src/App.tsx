/*
 * 프로젝트 명  : ONERP
 * 파일 명     : App.tsx
 * 설명        : 전자결재 메인 화면 및 연동 로직
 * 변경이력    :
 * - 2026.01.06 : ckkim (최초 작성)
 */
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RemoteCodeMngPage from "@app/pages/RemoteCodeMng";
import Login from "@app/pages/login/Login";
import MainLayout from "@app/layouts/MainLayout";
import Dashboard from "@app/pages/dashboard/Dashboard";

import Inbox from "@app/pages/appr/Inbox/Inbox";
import ReceivedBox from "@app/pages/appr/ReceivedBox/ReceivedBox";
import DraftBox from "@app/pages/appr/DraftBox/DraftBox";
import CompletedBox from "@app/pages/appr/CompletedBox/CompletedBox";
import FormManagement from "@app/pages/appr/FormManagement/FormManagement";
import FormLayoutMngPage from "@app/pages/appr/FormManagement/FormLayoutMng/FormLayoutMngPage";
import ApprovalWritePage from "@app/pages/appr/ApprovalWrite/ApprovalWritePage";
// import { ThemeProvider } from "styled-components";
// Dashboard Component extracted to @app/pages/dashboard/Dashboard
import { GlobalStyle } from "./styles/globalStyles";
function App() {
  return (
    <>
      <GlobalStyle {...({} as any)} />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/code-mng" element={<RemoteCodeMngPage />} />

          {/* Protected Routes with Persistent MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/approval-box" element={<Inbox />} />
            <Route path="/receive-box" element={<ReceivedBox />} />
            <Route path="/draft-box" element={<DraftBox />} />
            <Route path="/approved-box" element={<CompletedBox />} />
            <Route
              path="/settings"
              element={
                <div
                  style={{ padding: 40, textAlign: "center", color: "#999" }}
                >
                  설정 (준비중)
                </div>
              }
            />
            {/* Sub-menu Routes */}
            <Route path="/settings/forms" element={<FormManagement />} />
            <Route
              path="/settings/form-layouts"
              element={<FormLayoutMngPage />}
            />
          </Route>

          {/* Popup Routes (No MainLayout) */}
          <Route path="/appr/approval/write" element={<ApprovalWritePage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
