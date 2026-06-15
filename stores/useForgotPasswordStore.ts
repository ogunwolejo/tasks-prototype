// stores/useForgotPasswordStore.ts
import { create } from "zustand";
import { authApi } from "@/services/auth.service";

type ForgotPasswordStep = "email" | "otp" | "reset";

interface ActionResponse {
  success: boolean;
  message: string;
}

interface ForgotPasswordState {
  step: ForgotPasswordStep;
  email: string;
  resetToken: string;
  isLoading: boolean;

  setEmail: (email: string) => void;
  setStep: (step: ForgotPasswordStep) => void;
  setResetToken: (token: string) => void;
  reset: () => void;

  sendOtp: (email: string) => Promise<ActionResponse>;
  verifyOtp: (otpCode: string) => Promise<ActionResponse>;
  resetPassword: (
    newPassword: string,
    reNewPassword: string,
  ) => Promise<ActionResponse>;
}

export const useForgotPasswordStore = create<ForgotPasswordState>(
  (set, get) => ({
    step: "email",
    email: "",
    resetToken: "",
    isLoading: false,

    setEmail: (email) => set({ email }),
    setStep: (step) => set({ step }),
    setResetToken: (token) => set({ resetToken: token }),

    reset: () =>
      set({ step: "email", email: "", resetToken: "", isLoading: false }),

    sendOtp: async (email: string) => {
      set({ isLoading: true });
      try {
        const response = await authApi.forgotPassword({ email });
        set({ email, step: "otp", isLoading: false });
        return { success: true, message: response.message };
      } catch (error: any) {
        set({ isLoading: false });
        return {
          success: false,
          message: error?.response?.data?.message || "Failed to send OTP.",
        };
      }
    },

    verifyOtp: async (otpCode: string) => {
      const { email } = get();
      set({ isLoading: true });
      try {
        const response = await authApi.verifyForgotPasswordOtp({
          email,
          otpCode,
        });
        set({
          resetToken: response.resetToken,
          step: "reset",
          isLoading: false,
        });
        return { success: true, message: response.message };
      } catch (error: any) {
        set({ isLoading: false });
        return {
          success: false,
          message: error?.response?.data?.message || "Invalid OTP code.",
        };
      }
    },

    resetPassword: async (newPassword: string, reNewPassword: string) => {
      const { email, resetToken } = get();
      set({ isLoading: true });
      try {
        const response = await authApi.resetPassword({
          email,
          resetToken,
          newPassword,
          reNewPassword,
        });
        set({ isLoading: false });
        return { success: true, message: response.message };
      } catch (error: any) {
        set({ isLoading: false });
        return {
          success: false,
          message:
            error?.response?.data?.message || "Failed to reset password.",
        };
      }
    },
  }),
);
