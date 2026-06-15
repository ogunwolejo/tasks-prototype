// services/auth.service.ts
import { api } from "@/lib/axios";
import {
  RegisterDto,
  LoginDto,
  AuthResponse,
  User,
  ForgotPasswordDto,
  ForgotPasswordResponse,
  VerifyForgotPasswordOtpDto,
  VerifyOtpResponse,
  ResetPasswordDto,
  LogoutResponse,
} from "@/types/auth.types";

export const authApi = {
  register: async (data: RegisterDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/register", data);
    return response.data;
  },

  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/login", data);
    return response.data;
  },

  refreshToken: async (): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/refresh", {});
    return response.data;
  },

  logout: async (): Promise<LogoutResponse> => {
    const response = await api.post<LogoutResponse>("/auth/logout", {});
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get<User>("/auth/profile");
    return response.data;
  },

  forgotPassword: async (
    data: ForgotPasswordDto,
  ): Promise<ForgotPasswordResponse> => {
    const response = await api.post<ForgotPasswordResponse>(
      "/auth/forgot-password",
      data,
    );
    return response.data;
  },

  verifyForgotPasswordOtp: async (
    data: VerifyForgotPasswordOtpDto,
  ): Promise<VerifyOtpResponse> => {
    const response = await api.post<VerifyOtpResponse>(
      "/auth/forgot-password/verify-otp",
      data,
    );
    return response.data;
  },

  resetPassword: async (data: ResetPasswordDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/reset-password", data);
    return response.data;
  },
};
