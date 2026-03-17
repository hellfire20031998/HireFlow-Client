"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import type { LoginFormData, SignupFormData } from "@/components/auth/AuthForm";
import { useAuth } from "@/contexts/AuthContext";
import { registerByRole } from "@/lib/auth-api";
import type { SignupRequest } from "@/lib/types";

export default function SignupPage() {
  const router = useRouter();
  const { login: setAuth, isAuthenticated, isLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, router]);

  async function handleSubmit(data: LoginFormData | SignupFormData) {
    if (!("firstName" in data)) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const payload: SignupRequest = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        username: data.username,
        password: data.password,
        phone: data.phone,
      };
      const res = await registerByRole(data.role, payload);
      if (res.success && res.data) {
        setAuth({
          accessToken: res.data.accessToken,
          user: res.data.user,
          roles: res.data.roles ?? [],
        });
        return;
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  if (!isLoading && isAuthenticated) {
    return null;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <Link
          href="/"
          className="absolute top-6 left-6 font-display text-lg font-bold text-white hover:text-cyan-400 transition-colors"
        >
          HireFlow
        </Link>
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-white">
            Account created
          </h1>
          <p className="mt-4 text-slate-400">
            You can now sign in with your credentials.
          </p>
          <div className="flex flex-col items-center gap-3">
            <Link
              href="/login"
              className="inline-block rounded-lg bg-cyan-500 px-6 py-3 font-medium text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Go to sign in
            </Link>
            <Link
              href="/"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    );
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
          mode="signup"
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
