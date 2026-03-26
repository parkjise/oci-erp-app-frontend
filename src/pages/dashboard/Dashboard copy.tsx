import React from 'react';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import { message } from 'antd';
import { useAuth } from '@app/hooks/useAuth';
import FormButton from '@/components/ui/form/Button/FormButton';

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const SectionCard = styled.div`
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #eee;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

  h3 {
    margin-top: 0;
    color: #444;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 12px;
  }
`;

const StatusText = styled.p`
  margin: 8px 0;
  font-size: 14px;
  color: #333;
  
  strong {
    font-weight: 600;
    color: #000;
  }
  
  span {
    color: #666;
  }
`;

const TokenCode = styled.code`
  word-break: break-all;
  font-size: 11px;
  color: #888;
  background: #f0f0f0;
  padding: 2px 4px;
  border-radius: 4px;
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
`;

const Dashboard = () => {
  const { token, userInfo, logout } = useAuth();
  const { t } = useTranslation();

  return (
    <DashboardContainer>
      <SectionCard>
        <h3>Authentication Status</h3>
        <StatusText>
          {t("상태")}: <strong>{token ? t("MSG_EA_0002") : t("MSG_EA_0003")}</strong>
        </StatusText>
        <StatusText>
          {t("사용자")}: <strong>{userInfo?.sub || '-'} </strong> <span>({userInfo?.name || t("Unknown")})</span>
        </StatusText>
        <StatusText>
          {t("토큰")}: <TokenCode>{token ? `${token.substring(0, 50)}...` : t("Empty")}</TokenCode>
        </StatusText>
      </SectionCard>

      <SectionCard>
        <h3>{t("Actions")}</h3>
        <ActionGroup>
          <FormButton type="primary" onClick={() => message.success(t("MSG_EA_0004"))}>
            {t("기능 테스트")}
          </FormButton>

          <FormButton onClick={logout}>
            {t("로그아웃")}
          </FormButton>
        </ActionGroup>
      </SectionCard>
    </DashboardContainer>
  );
};

export default Dashboard;
