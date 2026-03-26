import React from "react";
import * as S from "./Dashboard.styles";
import Notification from "./Notification/Notification";
import ErpStatusSection from "./ErpStatusSection/ErpStatusSection";
import ApprovalDocuments from "./ApprovalDocuments/ApprovalDocuments";

const Dashboard = () => {
  return (
    <>
      <S.Container>
        <S.Header>
          <S.Welcome>
            <S.Title>Dash board</S.Title>
            <S.Description>홍길동 님 로그인 하셨습니다</S.Description>
          </S.Welcome>
        </S.Header>
        <S.DashboardSummary className="dashboard__summary">
          <Notification />
          <ErpStatusSection />
        </S.DashboardSummary>
        <S.DashboardDocuments className="dashboard__documents">
          <ApprovalDocuments />
        </S.DashboardDocuments>
      </S.Container>
      <S.BackgroundCircle className="red" />
      <S.BackgroundCircle className="yellow" />
      <S.BackgroundCircle className="blue" />
    </>
  );
};

export default Dashboard;
