import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/services/supabase";
import type { UserProfile } from "@/types";
import type { User as SbUser } from "@supabase/supabase-js";

interface AuthContextShape {
  currentUser: UserProfile | null;
  loading: boolean;
  login: (phone: string, pass: string) => Promise<void>;
  signup: (name: string, phone: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  generateGuestCode: () => Promise<string | null>;
  loginAsGuest: (guestCode: string) => Promise<void>;
  isGuestSession: boolean;

  /**
   * Update the user's appearance and currency preferences. Accepts a partial
   * set of fields and merges them. Returns a promise that resolves
   * once the database and local state are updated.
   */
  updatePreferences: (prefs: {
    primaryColor?: string | null;
    secondaryColor?: string | null;
    fontStyle?: string | null;
    currencySymbol?: string | null;
    currencyCode?: string | null;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextShape | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuestSession, setIsGuestSession] = useState(false);

  // Fetch the profile on mount and on auth state change.  Also restore any
  // previously stored guest session from sessionStorage.
  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        // If there is an error (e.g. network or configuration), fall back to guest session.
        if (error) throw error;
        const session = data?.session;
        if (session?.user) {
          await fetchProfile(session.user);
        } else {
          await checkGuestSession();
        }
      } catch (err) {
        console.error("Error fetching session", err);
        // If supabase fails to initialise (e.g. missing env vars), skip auth and reset
        setCurrentUser(null);
        setIsGuestSession(false);
      } finally {
        setLoading(false);
      }
    })();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_e, session) => {
        if (session?.user) {
          await fetchProfile(session.user);
          setIsGuestSession(false);
          sessionStorage.removeItem("guestCode");
        } else {
          setCurrentUser(null);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchProfile = async (sbUser: SbUser) => {
    // Attempt to fetch the profile row associated with the auth user. If
    // no row exists (e.g. after first sign up), fall back to the values
    // stored in user_metadata on the auth user. This ensures the app
    // doesn't remain stuck on the login screen if a profile hasn't been
    // inserted yet.
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id,name,phone,guest_code,primary_color,secondary_color,font_style,currency_symbol,currency_code"
        )
        .eq("id", sbUser.id)
        .single();
      if (!error && data) {
        setCurrentUser({
          id: data.id,
          name: data.name,
          phone: data.phone,
          guestCode: data.guest_code,
          primaryColor: data.primary_color,
          secondaryColor: data.secondary_color,
          fontStyle: data.font_style,
          currencySymbol: data.currency_symbol,
          currencyCode: data.currency_code,
        });
        return;
      }
    } catch (err) {
      console.error("Error fetching profile", err);
    }
    // Fallback: build a profile from the auth user's metadata. Use the
    // phone part of the dummy email if phone metadata is missing.
    const meta = sbUser.user_metadata as any;
    const fallbackPhone = sbUser.email?.split("@")[0] ?? "";
    setCurrentUser({
      id: sbUser.id,
      name: meta?.name ?? "",
      phone: meta?.phone ?? fallbackPhone,
      guestCode: null,
      primaryColor: null,
      secondaryColor: null,
      fontStyle: null,
      currencySymbol: null,
      currencyCode: null,
    });
    // Optionally attempt to insert a new profile row for future guest
    // access. This insert may fail if RLS denies it; ignore any error.
    const profile = {
      id: sbUser.id,
      name: meta?.name ?? "",
      phone: meta?.phone ?? fallbackPhone,
    };
    try {
      await supabase.from("profiles").insert(profile);
    } catch (_) {
      /* ignore */
    }
  };

  // Restore a guest session from sessionStorage if present and valid.
  const checkGuestSession = async () => {
    const code = sessionStorage.getItem("guestCode");
    if (code) {
      await loginAsGuest(code).catch(() => {
        sessionStorage.removeItem("guestCode");
      });
    }
  };

  // Normal user login maps the phone number to a fake email for Supabase auth.
  const login = async (phone: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: `${phone.trim()}@dummy.com`,
      password,
    });
    if (error) throw new Error("بيانات الدخول غير صحيحة أو الحساب غير مُفعّل.");
  };

  const signup = async (name: string, phone: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email: `${phone.trim()}@dummy.com`,
      password,
      options: { data: { name: name.trim(), phone: phone.trim() } },
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    sessionStorage.removeItem("guestCode");
    setCurrentUser(null);
    setIsGuestSession(false);
  };

  // Generate a guest code for the current user and persist it on the profile.
  const generateGuestCode = async (): Promise<string | null> => {
    if (!currentUser) return null;
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const { data, error } = await supabase
      .from("profiles")
      .update({ guest_code: newCode })
      .eq("id", currentUser.id)
      .select("guest_code")
      .single();
    if (error || !data) return null;
    setCurrentUser({ ...currentUser, guestCode: data.guest_code });
    return data.guest_code;
  };

  // Log in using a guest code.  On success, the session is marked as guest.
  const loginAsGuest = async (guestCode: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,name,phone,guest_code")
      .eq("guest_code", guestCode.toUpperCase())
      .neq("guest_code", null)
      .single();
    if (error || !data) throw new Error("كود الضيف غير صحيح.");
    setCurrentUser({
      id: data.id,
      name: data.name,
      phone: data.phone,
      guestCode: data.guest_code,
    });
    setIsGuestSession(true);
    sessionStorage.setItem("guestCode", guestCode);
  };

  /**
   * Persist user appearance and currency preferences to the profiles table. Only
   * the fields provided in prefs will be updated. After a successful update
   * the local currentUser state is patched accordingly.
   */
  const updatePreferences = async (prefs: {
    primaryColor?: string | null;
    secondaryColor?: string | null;
    fontStyle?: string | null;
    currencySymbol?: string | null;
    currencyCode?: string | null;
  }) => {
    if (!currentUser) return;
    // Build an update object only containing defined values
    const update: any = {};
    if (prefs.primaryColor !== undefined) update.primary_color = prefs.primaryColor;
    if (prefs.secondaryColor !== undefined) update.secondary_color = prefs.secondaryColor;
    if (prefs.fontStyle !== undefined) update.font_style = prefs.fontStyle;
    if (prefs.currencySymbol !== undefined) update.currency_symbol = prefs.currencySymbol;
    if (prefs.currencyCode !== undefined) update.currency_code = prefs.currencyCode;
    if (Object.keys(update).length === 0) return;
    const { data, error } = await supabase
      .from("profiles")
      .update(update)
      .eq("id", currentUser.id)
      .select("id,name,phone,guest_code,primary_color,secondary_color,font_style,currency_symbol,currency_code")
      .single();
    if (!error && data) {
      setCurrentUser({
        id: data.id,
        name: data.name,
        phone: data.phone,
        guestCode: data.guest_code,
        primaryColor: data.primary_color,
        secondaryColor: data.secondary_color,
        fontStyle: data.font_style,
        currencySymbol: data.currency_symbol,
        currencyCode: data.currency_code,
      });
    }
  };

  const value: AuthContextShape = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    generateGuestCode,
    loginAsGuest,
    isGuestSession,
    updatePreferences,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};