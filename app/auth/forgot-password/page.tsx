// app/auth/forgot-password/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForgotPasswordStore } from "@/stores/useForgotPasswordStore";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { step, email, isLoading, sendOtp, verifyOtp, resetPassword, reset } =
    useForgotPasswordStore();

  const [emailInput, setEmailInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    return () => reset();
  }, [reset]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    const res = await sendOtp(emailInput);
    if (res.success) toast.success(res.message);
    else toast.error(res.message);
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) return;
    const res = await verifyOtp(otpCode);
    if (res.success) toast.success(res.message);
    else toast.error(res.message);
  };

  const handleResendOtp = async () => {
    const res = await sendOtp(email);
    if (res.success) toast.success("OTP resent successfully!");
    else toast.error(res.message);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const res = await resetPassword(newPassword, confirmPassword);
    if (res.success) {
      toast.success(res.message || "Password updated successfully!");
      setTimeout(() => router.push("/auth/login"), 2000);
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans overflow-hidden relative gradient-bg">
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] pointer-events-none z-0" />

      <div className="relative z-10 w-full md:w-1/2 p-8 sm:p-12 lg:p-20 flex flex-col justify-center overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="max-w-md w-full mx-auto space-y-7">
          <div className="mb-8">
            <Link
              href="/auth/login"
              className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors mb-6 group"
            >
              <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to login
            </Link>

            <h2 className="text-[2.75rem] text-foreground mb-2 tracking-tight">
              {step === "email" && "Forgot Password"}
              {step === "otp" && "Verify OTP"}
              {step === "reset" && "Reset Password"}
            </h2>
            <p className="text-lg text-muted-foreground font-medium">
              {step === "email" &&
                "Enter your email to receive a verification code."}
              {step === "otp" && "Enter the 6-digit code sent to your email."}
              {step === "reset" && "Create a new password for your account."}
            </p>
          </div>

          {step === "email" && (
            <form onSubmit={handleEmailSubmit} className="space-y-5 w-full">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm w-full"
                  placeholder="Enter your email"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="pt-2 w-full">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-6 px-6 gradient-button text-foreground font-semibold rounded-full hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-lg border-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    "Send Verification Code"
                  )}
                </Button>
              </div>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleOtpSubmit} className="space-y-5 w-full">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                  <KeyRound className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  type="text"
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm text-center tracking-widest text-xl w-full"
                  placeholder="000000"
                  maxLength={6}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="text-center text-sm text-muted-foreground">
                Code sent to{" "}
                <span className="font-medium text-foreground">{email}</span>
              </div>

              <div className="pt-2 w-full">
                <Button
                  type="submit"
                  disabled={isLoading || otpCode.length !== 6}
                  className="w-full py-6 px-6 gradient-button text-foreground font-semibold rounded-full hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-lg border-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    "Verify Code"
                  )}
                </Button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                >
                  Didn't receive the code? Resend
                </button>
              </div>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleResetSubmit} className="space-y-5 w-full">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm w-full"
                  placeholder="New password"
                  required
                  disabled={isLoading}
                  minLength={8}
                />
              </div>

              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={cn(
                    "pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm w-full",
                    confirmPassword &&
                      newPassword !== confirmPassword &&
                      "border-red-300 focus-visible:border-red-400",
                  )}
                  placeholder="Confirm new password"
                  required
                  disabled={isLoading}
                  minLength={8}
                />
              </div>

              <div className="pt-2 w-full">
                <Button
                  type="submit"
                  disabled={
                    isLoading ||
                    !newPassword ||
                    !confirmPassword ||
                    newPassword !== confirmPassword
                  }
                  className="w-full py-6 px-6 gradient-button text-foreground font-semibold rounded-full hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 text-lg border-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    "Reset Password"
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div
        className="relative z-10 hidden md:block w-1/2"
        style={{
          maskImage: "linear-gradient(to right, transparent 0%, black 15%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 15%)",
        }}
      >
        <div className="w-full h-full relative overflow-hidden group">
          <Image
            src="/images/w1.png"
            alt="Dashboard Preview"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover group-hover:scale-105 transition-all duration-1000"
          />
        </div>
      </div>
    </div>
  );
}