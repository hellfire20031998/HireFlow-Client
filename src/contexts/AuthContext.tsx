"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/types";
import {
  getDashboardPathFromRoles,
  getDashboardPathFromUserType,
} from "@/lib/auth";

const STORAGE_KEY = "hireflow_auth";

interface StoredAuth {
  accessToken: string;
  user: User;
  roles: string[];
}

interface AuthContextValue {
  user: User | null;
  roles: string[];
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: StoredAuth) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  setAuthFromStorage: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStored(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

function saveStored(data: StoredAuth | null) {
  if (typeof window === "undefined") return;
  if (data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setAuthFromStorage = useCallback(() => {
    const stored = loadStored();
    if (stored) {
      setUser(stored.user);
      setRoles(stored.roles);
      setAccessToken(stored.accessToken);
    } else {
      setUser(null);
      setRoles([]);
      setAccessToken(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    setAuthFromStorage();
  }, [setAuthFromStorage]);

  const login = useCallback(
    (data: StoredAuth) => {
      const token = data.accessToken.replace(/^Bearer\s+/i, "").trim() || data.accessToken;
      const stored: StoredAuth = { ...data, accessToken: token };
      setUser(stored.user);
      setRoles(stored.roles);
      setAccessToken(stored.accessToken);
      saveStored(stored);
      let path =
        getDashboardPathFromUserType(stored.user.user_type) ??
        getDashboardPathFromRoles(stored.roles) ??
        "/dashboard/client";
      if (path === "/dashboard/client") path = "/dashboard/client/tenant";
      router.push(path);
    },
    [router]
  );

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    const stored = loadStored();
    if (stored)
      saveStored({ ...stored, user: updatedUser });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setRoles([]);
    setAccessToken(null);
    saveStored(null);
    router.push("/login");
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      roles,
      accessToken,
      isAuthenticated: !!accessToken && !!user,
      isLoading,
      login,
      logout,
      updateUser,
      setAuthFromStorage,
    }),
    [user, roles, accessToken, isLoading, login, logout, updateUser, setAuthFromStorage]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
