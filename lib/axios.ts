import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { useUserStore } from "@/stores/useUserStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/* ============================================
   REQUEST INTERCEPTOR 
   ============================================ */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers["x-client-type"] = "web";
    return config;
  },
  (error) => Promise.reject(error),
);

/* ============================================
   RESPONSE INTERCEPTOR
   ============================================ */
api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (!error.response) {
      return Promise.reject(error);
    }

    if (error.response.status !== 401) {
      return Promise.reject(error);
    }

    const ignoredRoutes = [
      "/auth/login",
      "/auth/register",
      "/auth/forgot-password",
      "/auth/forgot-password/verify-otp",
      "/auth/reset-password",
      "/auth/logout",
    ];

    if (
      originalRequest.url &&
      ignoredRoutes.some((route) => originalRequest.url?.includes(route))
    ) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      useUserStore.getState().clearUser();
      if (typeof window !== "undefined") {
        window.location.href = "/login?expired=true";
      }
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      await axios.post(
        `${API_URL}/auth/refresh`,
        {},
        { withCredentials: true },
      );
      return api(originalRequest);
    } catch (refreshError) {
      useUserStore.getState().clearUser();
      if (typeof window !== "undefined") {
        window.location.href = "/login?expired=true";
      }
      return Promise.reject(refreshError);
    }
  },
);
