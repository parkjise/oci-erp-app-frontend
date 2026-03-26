/*
 * 프로젝트 명  : ONERP
 * 파일 명     : useAuth.ts
 * 설명        : 사용자 인증 상태 및 토큰 관리 커스텀 훅
 * 변경이력    :
 * - 2026.01.08 : ckkim (최초 작성 - App.tsx에서 분리)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseJwt } from '@app/utils/jwtUtils';

export const useAuth = () => {
  const [token, setToken] = useState<string | null>(sessionStorage.getItem('access_token'));
  const [userInfo, setUserInfo] = useState<any>(null);
  const navigate = useNavigate();

  // 토큰 설정 및 사용자 정보 파싱 헬퍼
  const setAuthToken = (newToken: string | null) => {
    if (newToken) {
      setToken(newToken);
      sessionStorage.setItem('access_token', newToken);
      // Remote Component (frontend-project) 호환성을 위해 localStorage에도 저장
      localStorage.setItem('access_token', newToken); 
      setUserInfo(parseJwt(newToken));
    } else {
      setToken(null);
      sessionStorage.removeItem('access_token');
      localStorage.removeItem('access_token');
      setUserInfo(null);
    }
  };

  useEffect(() => {
    // 1. PostMessage 수신 (Iframe)
    const handleMessage = (event: MessageEvent) => {
      // TODO: 추후 origin 체크 추가 권장
      if (event.data && event.data.type === 'AUTH_TOKEN') {
        const receivedToken = event.data.token;
        if (receivedToken) {
          console.log('[Appr] Received token via postMessage');
          setAuthToken(receivedToken);
        }
      }
    };
    window.addEventListener('message', handleMessage);

    // 2. URL Hash 체크 (SSO Redirect)
    const hash = window.location.hash;
    if (hash && hash.includes('access_token=')) {
        const params = new URLSearchParams(hash.substring(1));
        const receivedToken = params.get('access_token');
        if (receivedToken) {
            setAuthToken(receivedToken);
            // docId 등 기존 search 파라미터를 유지하기 위해 location.search 추가
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            // 인증 성공시 리스너 제거는 선택사항이나, 안전하게 유지
        }
    }

    // 3. 기존 세션 스토리지 체크 (로드 시)
    const storedToken = sessionStorage.getItem('access_token');
    if (storedToken && !token) {
        setAuthToken(storedToken);
    } else if (!storedToken && !token) {
        // 토큰이 없고, Iframe이 아니면 로그인 페이지로
        if (window.self === window.top) {
            // 이미 로그인 페이지인 경우(또는 이동 중인 경우) 중복 리다이렉트 방지
            if (window.location.pathname !== '/login') {
                const currentUrl = window.location.pathname + window.location.search;
                navigate(`/login?redirectUrl=${encodeURIComponent(currentUrl)}`);
            }
        } else {
            console.log('[Appr] Iframe detected, waiting for token...');
        }
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [navigate]); // 초기 1회 및 navigate 변경 시 실행 (실제로는 마운트 시 1회)

  // 토큰 상태 변경 시 UserInfo 동기화 보장
  useEffect(() => {
    if (token && !userInfo) {
       setUserInfo(parseJwt(token));
    }
  }, [token]);

  const logout = () => {
    setAuthToken(null);
    navigate('/login');
  };

  return { token, userInfo, logout };
};
