import { useUserStore } from "@/stores/useUserStore";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5005";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 
    "Content-Type": "application/json",
    "x-client-type": "web",
  },
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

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

const redirectToLogin = () => {
  if (typeof window !== "undefined") {
    if (window.location.pathname.includes('/auth/login')) return;
    
    useUserStore.getState().clearUser();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    
    window.location.href = "/auth/login?reason=session_expired";
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

    if (!error.response) {
      return Promise.reject(error);
    }

    const skipUrls = ['/auth/login', '/auth/refresh', '/auth/logout', '/auth/change-password', '/auth/register'];
    if (skipUrls.some(url => originalRequest.url?.includes(url))) {
      return Promise.reject(error);
    }

    if (error.response.status !== 401) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      redirectToLogin();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(() => api(originalRequest))
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      await api.post('/auth/refresh', {});
      
      processQueue(null, null);
      isRefreshing = false;
      
      return api(originalRequest);
      
    } catch (refreshError: any) {
      processQueue(refreshError, null);
      isRefreshing = false;
      
      if (refreshError?.response?.status === 401) {
        redirectToLogin();
      }
      
      return Promise.reject(refreshError);
    }
  }
);