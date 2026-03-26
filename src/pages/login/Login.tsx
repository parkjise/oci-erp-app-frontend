/*
 * 프로젝트 명  : ONERP
 * 파일 명     : Login.tsx
 * 설명        : 전자결재 시스템 자체 로그인 페이지 (망 분리 환경 대비)
 * 변경이력    :
 * - 2026.01.07 : ckkim (최초 작성)
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axiosInstance from '@app/utils/axiosInstance';
import FormButton from '@/components/ui/form/Button/FormButton';
import { Input, Form, Typography, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f0f2f5;
`;

const StyledCard = styled(Card)`
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  
  .ant-card-body {
    padding: 32px 24px;
  }
`;

const LoginHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
`;

const LoginTitle = styled(Title)`
  margin-bottom: 8px !important;
`;

const SubmitFormItem = styled(Form.Item)`
  margin-bottom: 0;
`;

const StyledFormButton = styled(FormButton)`
  height: 40px;
  font-size: 16px;
`;

const Login: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const onFinish = async (values: any) => {
        // ... (existing logic)
        setLoading(true);
        try {
            // 망 분리 환경을 가정하여 자체 백엔드 인증 API 호출
            const response = await axiosInstance.post('/auth/login', {
                empCode: values.username,
                password: values.password
            }, {
                // 로그인 요청은 인증 헤더 없이 호출
                skipAuth: true
            } as any);

            if (response.data && response.data.data && response.data.data.accessToken) {
                const { accessToken, refreshToken } = response.data.data;
                // 2. JWT 저장 (sessionStorage 사용 - 탭 격리)
                sessionStorage.setItem('access_token', accessToken);
                // Remote Component 호환성을 위해 localStorage에도 저장
                localStorage.setItem('access_token', accessToken);
                if (refreshToken) {
                    sessionStorage.setItem('refreshToken', refreshToken);
                }
                message.success(t("MSG_EA_0005"));
                
                const redirectUrl = searchParams.get('redirectUrl');
                if (redirectUrl) {
                    navigate(redirectUrl);
                } else {
                    window.location.href = '/'; // 메인으로 이동
                }
            } else {
                message.error(t("MSG_EA_0006") + " " + t("MSG_EA_0007"));
            }
        } catch (error: any) {
            const msg = error.response?.data?.message || t("MSG_EA_0006") + " " + t("MSG_EA_0008");
            message.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container>
            <StyledCard>
                <LoginHeader>
                    <LoginTitle level={3}>{t("전자결재 시스템")}</LoginTitle>
                    <Text type="secondary">{t("Approval System Standalone Login")}</Text>
                </LoginHeader>

                <Form
                    name="approval_login"
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: t("MSG_EA_0009") }]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder={t("사용자 ID (사번)")}
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: t("MSG_EA_0010") }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder={t("비밀번호")}
                        />
                    </Form.Item>

                    <SubmitFormItem>
                        <StyledFormButton
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                        >
                            {t("로그인")}
                        </StyledFormButton>
                    </SubmitFormItem>
                </Form>
            </StyledCard>
        </Container>
    );
};

export default Login;
