"use client";

import { useState } from "react";
import Link from "next/link";
import type { SignupRole } from "@/lib/types";
import { SIGNUP_ROLES } from "@/lib/types";

export type AuthFormMode = "login" | "signup";

export interface AuthFormProps {
  mode: AuthFormMode;
  onSubmit: (data: LoginFormData | SignupFormData) => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

export interface LoginFormData {
  username: string;
  password: string;
}

export interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  phone: string;
  role: SignupRole;
}

const defaultLogin: LoginFormData = { username: "", password: "" };
const defaultSignup: SignupFormData = {
  firstName: "",
  lastName: "",
  email: "",
  username: "",
  password: "",
  phone: "",
  role: "candidate",
};

export function AuthForm({
  mode,
  onSubmit,
  loading = false,
  error = null,
}: AuthFormProps) {
  const [loginData, setLoginData] = useState<LoginFormData>(defaultLogin);
  const [signupData, setSignupData] = useState<SignupFormData>(defaultSignup);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = error ?? localError;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    if (mode === "login") {
      if (!loginData.username.trim() || !loginData.password) {
        setLocalError("Username and password are required.");
        return;
      }
      await onSubmit(loginData);
    } else {
      if (
        !signupData.firstName.trim() ||
        !signupData.email.trim() ||
        !signupData.username.trim() ||
        !signupData.password.trim() ||
        !signupData.phone.trim()
      ) {
        setLocalError("First name, email, username, password, and phone are required.");
        return;
      }
      await onSubmit(signupData);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-xl">
      <h1 className="font-display text-2xl font-bold text-white">
        {mode === "login" ? "Sign in" : "Create account"}
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        {mode === "login"
          ? "Enter your credentials to access HireFlow."
          : "Choose your role and fill in your details."}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {displayError && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {displayError}
          </div>
        )}

        {mode === "login" ? (
          <>
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-slate-300"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={loginData.username}
                onChange={(e) =>
                  setLoginData((p) => ({ ...p, username: e.target.value }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="johndoe"
                disabled={loading}
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-300"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={loginData.password}
                onChange={(e) =>
                  setLoginData((p) => ({ ...p, password: e.target.value }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-slate-300"
                >
                  First name
                </label>
                <input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={signupData.firstName}
                  onChange={(e) =>
                    setSignupData((p) => ({ ...p, firstName: e.target.value }))
                  }
                  className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="John"
                  disabled={loading}
                />
              </div>
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-slate-300"
                >
                  Last name
                </label>
                <input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  value={signupData.lastName}
                  onChange={(e) =>
                    setSignupData((p) => ({ ...p, lastName: e.target.value }))
                  }
                  className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="Doe"
                  disabled={loading}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-300"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={signupData.email}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, email: e.target.value }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="john@example.com"
                disabled={loading}
              />
            </div>
            <div>
              <label
                htmlFor="username-signup"
                className="block text-sm font-medium text-slate-300"
              >
                Username
              </label>
              <input
                id="username-signup"
                type="text"
                autoComplete="username"
                value={signupData.username}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, username: e.target.value }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="johndoe"
                disabled={loading}
              />
            </div>
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-slate-300"
              >
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                value={signupData.phone}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, phone: e.target.value }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="+91-9876543210"
                disabled={loading}
              />
            </div>
            <div>
              <label
                htmlFor="signup-password"
                className="block text-sm font-medium text-slate-300"
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={signupData.password}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, password: e.target.value }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-slate-300"
              >
                I am signing up as
              </label>
              <select
                id="role"
                value={signupData.role}
                onChange={(e) =>
                  setSignupData((p) => ({
                    ...p,
                    role: e.target.value as SignupRole,
                  }))
                }
                className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                disabled={loading}
              >
                {SIGNUP_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                System users cannot self-register.
              </p>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-cyan-500 py-3 font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-50"
        >
          {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {mode === "login" ? (
          <>
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-cyan-400 hover:text-cyan-300"
            >
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-cyan-400 hover:text-cyan-300"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
