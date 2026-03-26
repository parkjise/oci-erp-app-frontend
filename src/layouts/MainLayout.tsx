import React, { useState } from "react";

import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@app/hooks/useAuth";
import "remixicon/fonts/remixicon.css"; // Ensure CSS is imported if configured globally, otherwise rely on CDN or local setup. Assuming standard usage.
import Logo from "@/assets/images/logo.png";

import * as S from "./MainLayout.styles";
import { FormButton } from "@/components";
interface MainLayoutProps {
  children?: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { t } = useTranslation();
  const { userInfo } = useAuth();

  // "권한 0000000001"
  // 백엔드 JWT 클레임에는 역할이 "roles" 필드에 콤마(,) 구분 문자열로 들어옵니다. (ex: "ROLE_ADMIN,0000000001")
  const hasSettingsAuth =
    typeof userInfo?.roles === "string" &&
    userInfo.roles.includes("0000000001");

  const [menuBtn, setMenuBtn] = useState("");
  const [menuIcon, setMenuIcon] = useState("ri-menu-line");
  const handleMenuBtn = () => {
    setMenuBtn((prev) => (prev === "active" ? "" : "active"));
    setMenuIcon((prev) =>
      prev === "ri-menu-line" ? "ri-close-large-line" : "ri-menu-line",
    );
  };

  return (
    <>
      {/* <S.Logout className="approval-layout__logout">
        <button className="approval-layout__logout-button">
          <i className="ri-logout-circle-line"></i>
        </button>
      </S.Logout> */}
      <S.Header>
        <h1>
          <img src={Logo} alt="onERP" />
          <span>{t("전자결재 시스템")}</span>
        </h1>
        <FormButton
          className="sidebar__toggle-button"
          icon={<i className={menuIcon}></i>}
          ghost
          onClick={handleMenuBtn}
        />
      </S.Header>
      <S.LayoutContainer>
        <S.Sidebar className={menuBtn}>
          <S.LogoArea>
            <h1>
              <img src={Logo} alt="onERP" />
            </h1>
            <span>{t("전자결재 시스템")}</span>
          </S.LogoArea>
          <S.MenuList>
            <S.MenuItem to="/" end>
              <span className="menu-icon">
                <i className="ri-dashboard-line"></i>
              </span>
              {t("대시보드")}
            </S.MenuItem>
            <S.MenuItem to="/approval-box">
              <span className="menu-icon">
                <i className="ri-file-list-3-line"></i>
              </span>
              {t("결재할문서")}
            </S.MenuItem>
            <S.MenuItem to="/receive-box">
              <span className="menu-icon">
                <i className="ri-mail-check-line"></i>
              </span>
              {t("수신/참조함")}
            </S.MenuItem>
            <S.MenuItem to="/draft-box">
              <span className="menu-icon">
                <i className="ri-draft-line"></i>
              </span>
              {t("기안 문서")}
            </S.MenuItem>
            <S.MenuItem to="/approved-box">
              <span className="menu-icon">
                <i className="ri-checkbox-circle-line"></i>
              </span>{" "}
              {t("결재한 문서")}
            </S.MenuItem>

            {hasSettingsAuth && (
              <>
                <S.MenuItem to="/settings">
                  <span className="menu-icon">
                    <i className="ri-settings-4-line"></i>
                  </span>{" "}
                  {t("설정")}
                </S.MenuItem>
                {/* Sub-menus for Settings */}
                <div className="menu-2depth">
                  <S.MenuItem to="/settings/forms">{t("양식관리")}</S.MenuItem>
                  <S.MenuItem to="/settings/form-layouts">
                    {t("양식 레이아웃 관리")}
                  </S.MenuItem>
                </div>
              </>
            )}
          </S.MenuList>
        </S.Sidebar>
        <S.MainContent>
          <S.ContentBody>{children || <Outlet />}</S.ContentBody>
        </S.MainContent>
      </S.LayoutContainer>
    </>
  );
};

export default MainLayout;
