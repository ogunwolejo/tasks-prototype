"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Script from "next/script";

import { User, Lock, Loader2, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { authApi } from "@/services/auth.service";
import { useUserStore } from "@/stores/useUserStore";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useUserStore((state) => state.setUser);
  const clearUser = useUserStore((state) => state.clearUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const reason = searchParams.get("reason");

    if (
      reason === "session_expired" ||
      reason === "no_token" ||
      reason === "logged_out"
    ) {
      clearUser();
      if (typeof window !== "undefined") {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        sessionStorage.clear();
      }

      if (reason === "session_expired") {
        toast.error("Session expired. Please login again.");
      } else if (reason === "logged_out") {
        toast.success("Logged out successfully");
      }
    }
  }, [searchParams, clearUser]);

  const handleGoogleLogin = () => {
    const google = (window as any).google;
    if (!google) {
      toast.error("Google Sign-In is not available");
      return;
    }

    setGoogleLoading(true);

    google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback: async (credentialResponse: any) => {
        if (credentialResponse?.credential) {
          try {
            const result = await authApi.googleLogin(
              credentialResponse.credential,
            );
            if (result.user) {
              setUser(result.user);
            }
            router.push("/dashboard");
            toast.success(result.message || "Successfully logged in!");
          } catch (err: any) {
            const errorMessage =
              err?.response?.data?.message ||
              "Google login failed. Please try again.";
            toast.error(errorMessage);
          } finally {
            setGoogleLoading(false);
          }
        }
      },
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    google.accounts.id.prompt((notification: any) => {
      if (
        notification.isNotDisplayed() ||
        notification.isSkippedMoment() ||
        notification.isDismissedMoment()
      ) {
        console.log("Google prompt was not displayed, skipped or dismissed");
        setGoogleLoading(false);
      }
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await authApi.login({ email, password });
      if (response.user) setUser(response.user);
      router.push("/dashboard");
      router.refresh();
      toast.success(response.message || "Successfully logged in!");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Invalid credentials. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans overflow-hidden relative gradient-bg">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setGoogleReady(true)}
      />
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] pointer-events-none z-0" />

      <div className="relative z-10 w-full md:w-1/2 p-8 sm:p-12 lg:p-20 flex flex-col justify-center overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="max-w-md w-full mx-auto space-y-7">
          <div className="mb-8">
            <h2 className="text-[2.75rem] text-foreground mb-2 tracking-tight">
              Diagonally Task
            </h2>
            <p className="text-lg text-muted-foreground font-medium">
              Welcome back, your daily workflow starts here.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 w-full">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="pl-12 pr-6 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm w-full"
                placeholder="Username or email"
                required
              />
            </div>

            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
                <Lock className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="pl-12 pr-12 py-6 rounded-full bg-white/80 backdrop-blur-sm border-white/60 focus-visible:ring-primary/30 focus-visible:ring-4 focus-visible:border-primary shadow-sm w-full"
                placeholder="Password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="absolute inset-y-0 right-0 pr-5 flex items-center text-muted-foreground hover:text-foreground transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between text-sm px-2 pt-1 w-full">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  className="rounded border-border data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary data-[state=checked]:text-primary-foreground"
                />
                <Label
                  htmlFor="remember"
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer font-normal"
                >
                  Remember me
                </Label>
              </div>
              <Link
                href="/auth/forgot-password"
                className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
              >
                Forgot password?
              </Link>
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
                  "Sign In"
                )}
              </Button>
            </div>
          </form>

          <div className="relative flex items-center py-2 w-full">
            <div className="flex-grow border-t border-gray-300" />
            <span className="flex-shrink-0 mx-4 text-muted-foreground text-sm">
              Or continue with
            </span>
            <div className="flex-grow border-t border-gray-300" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={!googleReady || isLoading || googleLoading}
            onClick={handleGoogleLogin}
            className="h-14 w-full bg-white/80 hover:bg-white border-border rounded-full font-semibold backdrop-blur-sm text-base transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
          >
            {googleLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Connecting to Google...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Sign in with Google
              </span>
            )}
          </Button>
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center gradient-bg">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
