/*
 * 프로젝트 명  : ONERP
 * 파일 명     : axiosInstance.ts
 * 설명        : 전자결재 프론트엔드용 Axios 인스턴스 (망 분리 대응: 자체 로그인 페이지 리다이렉트)
 * 변경이력    :
 * - 2026.01.06 : ckkim (최초 작성)
 * - 2026.01.07 : ckkim (망 분리 대응 - 자체 로그인 리다이렉트 적용)
 */
import axios, { AxiosInstance, AxiosError } from "axios";
import { message } from "antd";

// 망 분리 환경에서는 ERP 로그인 페이지 접근이 불가하므로 자체 로그인 페이지 사용
const LOGIN_PAGE_URL = "/login"; 

const axiosInstance: AxiosInstance = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// 요청 인터셉터: LocalStorage에서 토큰을 찾아 헤더에 추가
axiosInstance.interceptors.request.use(
  (config) => {
    // 요청 전에 로컬 스토리지의 토큰을 헤더에 추가
    config.headers = config.headers || {};
    const token = sessionStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터: 에러 핸들링 및 401 리다이렉트
// 401 에러 처리 중인지 여부 (중복 갱신 요청 방지)
let isRefreshing = false;
// 갱신 중일 때 대기 중인 요청 큐
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // 1. 401 Unauthorized (로그인 만료)
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/refresh')) {
          // 로그인이나 리프레시 요청 자체가 실패하면 바로 리젝
          return Promise.reject(error);
      }

      if (isRefreshing) {
        // 이미 갱신 중이라면 큐에 담아두고 대기
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Refresh Token으로 Access Token 재발급 요청 (쿠키 사용)
        const response = await axiosInstance.post(`/auth/refresh`);
        
        const newAccessToken = response.data?.data?.accessToken;

        if (newAccessToken) {
            sessionStorage.setItem('access_token', newAccessToken); // 세션 스토리지 갱신
            // accessToken은 로컬 스토리지 또는 세션 스토리지 중 사용하는 곳에 저장 (여기서는 기존 로직 따름)
            
            axiosInstance.defaults.headers.common["Authorization"] = "Bearer " + newAccessToken;
            originalRequest.headers["Authorization"] = "Bearer " + newAccessToken;

            processQueue(null, newAccessToken);
            isRefreshing = false;

            return axiosInstance(originalRequest);
        } else {
            throw new Error("Failed to refresh token");
        }
      } catch (err) {
        processQueue(err, null);
        isRefreshing = false;
        
        console.warn("Session expired. Redirecting to login...");
        sessionStorage.removeItem("access_token");
        localStorage.removeItem("access_token");
        
        if (window.location.pathname !== LOGIN_PAGE_URL) {
            window.location.href = LOGIN_PAGE_URL;
        }
        return Promise.reject(err);
      }
    }

    // 2. 그 외 에러 (Toast 알림)
    const errMessage = (error.response?.data as any)?.message || error.message || "An unknown error occurred.";
    if (error.response?.status !== 401) {
        message.error(`Error: ${errMessage}`);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
