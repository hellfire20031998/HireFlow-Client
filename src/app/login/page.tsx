"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import type { LoginFormData, SignupFormData } from "@/components/auth/AuthForm";
import { useAuth } from "@/contexts/AuthContext";
import { login as loginApi } from "@/lib/auth-api";
import type { LoginResponse } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { login: setAuth, isAuthenticated, isLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, router]);

  async function handleSubmit(data: LoginFormData | SignupFormData) {
    if (!("username" in data)) return;
    setLoading(true);
    setError(null);
    try {
      const res: LoginResponse = await loginApi({
        username: data.username,
        password: data.password,
      });
      if (res.success && res.data) {
        setAuth({
          accessToken: res.data.accessToken,
          user: res.data.user,
          roles: res.data.roles ?? [],
        });
      } else {
        setError(res.message ?? "Login failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  if (!isLoading && isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <Link
        href="/"
        className="absolute top-6 left-6 font-display text-lg font-bold text-white hover:text-cyan-400 transition-colors"
      >
        HireFlow
      </Link>
      <div className="w-full max-w-md space-y-4">
        <AuthForm
          mode="login"
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
