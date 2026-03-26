/*
 * 프로젝트 명  : ONERP
 * 파일 명     : jwtUtils.ts
 * 설명        : JWT 토큰 파싱 유틸리티
 * 변경이력    :
 * - 2026.01.08 : ckkim (최초 작성 - App.tsx에서 분리)
 */

export const parseJwt = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
  
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.warn('Failed to parse JWT token', e);
      return null;
    }
  };
