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
  TechnicalRole,
  ChangePasswordDto,
  UpdateProfileDto,
  UpdateProfileImageDto,
  UpdateProfileImageResponse,
  UpdateUserByOwnerDto,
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

  changePassword: async (data: ChangePasswordDto): Promise<{ message: string }> => {
    const response = await api.post("/auth/change-password", data);
    return response.data;
  },

  refreshToken: async (): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/refresh", {});
    return response.data;
  },

  googleLogin: async (token: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/google", { token });
    return response.data;
  },

   logout: async (): Promise<LogoutResponse> => {
    try {
      const response = await api.post<LogoutResponse>("/auth/logout", {});
      return response.data;
    } catch (error) {
      console.error("Logout error:", error);
      return { message: "Logout processed" };
    }
  },

   forceLogout: async (): Promise<void> => {
    try {
      await api.post("/auth/logout", { force: true });
    } catch (error) {
      console.error("Force logout error:", error);
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
    }
  },

  getProfile: async (signal?: AbortSignal): Promise<User> => {
    const response = await api.get<User>("/auth/profile", {signal});
    return response.data;
  },

  getAllUsers: async (signal?: AbortSignal): Promise<(User & { technicalRoles?: { technicalRole: { id: string; name: string } }[] })[]> => {
    const response = await api.get("/auth/users", { signal });
    return response.data;
  },

  forgotPassword: async (data: ForgotPasswordDto): Promise<ForgotPasswordResponse> => {
    const response = await api.post("/auth/forgot-password", data);
    return response.data;
  },

  verifyForgotPasswordOtp: async (data: VerifyForgotPasswordOtpDto): Promise<VerifyOtpResponse> => {
    const response = await api.post("/auth/forgot-password/verify-otp", data);
    return response.data;
  },

  resetPassword: async (data: ResetPasswordDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/reset-password", data);
    return response.data;
  },
  updateUser: async (userId: string, data: UpdateUserByOwnerDto): Promise<any> => {
  const response = await api.patch(`/auth/users/${userId}`, data);
  return response.data;
},
 getSessions: async (): Promise<any[]> => {
  const response = await api.get("/auth/sessions");
  return response.data;
},

revokeSession: async (sessionId: string): Promise<{ message: string }> => {
  const response = await api.delete(`/auth/sessions/${sessionId}`);
  return response.data;
},
};

export const userApi = {
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>("/users/profile");
    return response.data;
  },

  updateProfile: async (data: UpdateProfileDto): Promise<{ message: string; user: User }> => {
  const response = await api.patch("/users/profile", data);
  return response.data;
  },

  updateProfileImage: async (data: UpdateProfileImageDto): Promise<UpdateProfileImageResponse> => {
    const response = await api.patch("/users/profile/image", data);
    return response.data;
  },

  deleteProfileImage: async (): Promise<{ message: string; user: User }> => {
    const response = await api.delete("/users/profile/image");
    return response.data;
  },
};

export const technicalRoleApi = {
  getAll: async (): Promise<TechnicalRole[]> => {
    const response = await api.get("/technical-roles");
    return response.data;
  },

  create: async (data: { name: string }): Promise<TechnicalRole> => {
    const response = await api.post("/technical-roles", data);
    return response.data;
  },

  update: async (id: string, data: { name: string }): Promise<TechnicalRole> => {
    const response = await api.patch(`/technical-roles/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/technical-roles/${id}`);
    return response.data;
  },
};