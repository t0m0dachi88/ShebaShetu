"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getHomeRouteForRole,
  SEEDED_DEMO_ACCOUNTS,
} from "@/data/demo-accounts";
import { useDemo } from "@/context/demo-context";
import type { DemoAccount, UserRole } from "@/types/shebasetu";

const AUTH_STORAGE_KEY = "shebasetu_auth_v2";

type StoredAuth = {
  currentUserId: string | null;
  customAccounts: DemoAccount[];
};

type AuthResult =
  | { ok: true; user: DemoAccount; redirectTo: string }
  | { ok: false; error: string };

type AuthContextValue = {
  user: DemoAccount | null;
  allAccounts: DemoAccount[];
  hydrated: boolean;
  loginWithCredentials: (email: string, password: string) => AuthResult;
  loginAsAccount: (accountId: string) => AuthResult;
  registerAccount: (params: {
    role: "patient" | "pharmacy";
    name: string;
    email: string;
    password: string;
    area: string;
    pharmacyName?: string;
    licenseCode?: string;
  }) => AuthResult;
  logout: () => void;
  resetAuth: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setActivePharmacy, registerNewPharmacy, pushToast } = useDemo();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [customAccounts, setCustomAccounts] = useState<DemoAccount[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredAuth;
        if (parsed && typeof parsed === "object") {
          setCurrentUserId(parsed.currentUserId ?? null);
          if (Array.isArray(parsed.customAccounts)) {
            setCustomAccounts(parsed.customAccounts);
          }
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredAuth = { currentUserId, customAccounts };
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [currentUserId, customAccounts, hydrated]);

  const allAccounts = useMemo(
    () => [...SEEDED_DEMO_ACCOUNTS, ...customAccounts],
    [customAccounts]
  );

  const user = useMemo(
    () => allAccounts.find((acc) => acc.id === currentUserId) ?? null,
    [allAccounts, currentUserId]
  );

  // Keep activePharmacyId synchronized whenever a pharmacy account is active
  useEffect(() => {
    if (user?.role === "pharmacy" && user.pharmacyId) {
      setActivePharmacy(user.pharmacyId, true);
    }
  }, [user, setActivePharmacy]);

  const loginAsAccount = useCallback(
    (accountId: string): AuthResult => {
      const found = allAccounts.find((a) => a.id === accountId);
      if (!found) {
        return { ok: false, error: "Selected demo account could not be found." };
      }
      setCurrentUserId(found.id);
      if (found.role === "pharmacy" && found.pharmacyId) {
        setActivePharmacy(found.pharmacyId, true);
      }
      pushToast(`Signed in as ${found.name} (${found.roleLabel}).`, "success");
      return {
        ok: true,
        user: found,
        redirectTo: getHomeRouteForRole(found.role),
      };
    },
    [allAccounts, pushToast, setActivePharmacy]
  );

  const loginWithCredentials = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const found = allAccounts.find(
        (a) => a.email.toLowerCase() === normalized && a.password === password
      );
      if (!found) {
        return {
          ok: false,
          error:
            "Invalid email or password. Use one of the demo accounts below or check your credentials.",
        };
      }
      return loginAsAccount(found.id);
    },
    [allAccounts, loginAsAccount]
  );

  const registerAccount: AuthContextValue["registerAccount"] = useCallback(
    (params) => {
      const normalizedEmail = params.email.trim().toLowerCase();
      if (!params.name.trim() || !normalizedEmail || params.password.length < 4) {
        return {
          ok: false,
          error: "Enter your full name, a valid email, and a password of at least 4 characters.",
        };
      }
      if (allAccounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
        return {
          ok: false,
          error: "An account with this email already exists in your browser session. Try signing in instead.",
        };
      }

      let createdPharmacyId: string | undefined;
      if (params.role === "pharmacy") {
        if (!params.pharmacyName?.trim()) {
          return {
            ok: false,
            error: "Enter your pharmacy name to create a Pharmacy Portal account.",
          };
        }
        createdPharmacyId = registerNewPharmacy({
          name: params.pharmacyName.trim(),
          area: params.area.trim() || "Dhanmondi, Dhaka",
          responsiblePharmacist: params.name.trim(),
          licenseCode: params.licenseCode?.trim() || "DGDA-DEMO-NEW",
        });
      }

      const newUser: DemoAccount = {
        id: `usr-custom-${Date.now()}`,
        name: params.name.trim(),
        email: normalizedEmail,
        password: params.password,
        role: params.role,
        roleLabel:
          params.role === "patient"
            ? "Patient / Customer"
            : `Pharmacist · ${params.pharmacyName?.trim()}`,
        subtitle:
          params.role === "patient"
            ? "New patient account (Demo session)"
            : `${params.pharmacyName?.trim()} — Paper Transition Onboarding`,
        area: params.area.trim() || "Dhanmondi, Dhaka",
        pharmacyId: createdPharmacyId,
        phoneMasked: "+880 17••-••8420",
      };

      setCustomAccounts((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      if (createdPharmacyId) {
        setActivePharmacy(createdPharmacyId, true);
      }
      pushToast(`Welcome to ShebaSetu, ${newUser.name}!`, "success");
      return {
        ok: true,
        user: newUser,
        redirectTo: getHomeRouteForRole(newUser.role as UserRole),
      };
    },
    [allAccounts, pushToast, registerNewPharmacy, setActivePharmacy]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    pushToast("Signed out of your ShebaSetu demo session.", "info");
  }, [pushToast]);

  const resetAuth = useCallback(() => {
    setCurrentUserId(null);
    setCustomAccounts([]);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      allAccounts,
      hydrated,
      loginWithCredentials,
      loginAsAccount,
      registerAccount,
      logout,
      resetAuth,
    }),
    [
      user,
      allAccounts,
      hydrated,
      loginWithCredentials,
      loginAsAccount,
      registerAccount,
      logout,
      resetAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
