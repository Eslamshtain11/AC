import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

/**
 * Displays a simple authentication form that toggles between login and
 * signup modes.  Uses the AuthContext to perform the respective action.
 */
const AuthScreen: React.FC = () => {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pass, setPass] = useState("");

  // Local state for form submission feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  /**
   * Handles submission for either login or signup. We provide user feedback
   * through the loading and errorMsg states. Without this, a failed
   * sign‑up could silently throw and appear to do nothing, which users
   * perceived as the button not responding. A try/catch ensures any
   * Supabase errors are surfaced to the UI instead of silently failing.
   */
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      if (mode === "login") {
        await login(phone, pass);
      } else {
        await signup(name, phone, pass);
        // On successful signup, automatically switch to login mode to prompt
        // the user to log in with their new credentials.
        setMode("login");
      }
    } catch (err) {
      const msg = (err as any)?.message || "حدث خطأ غير متوقع. حاول مرة أخرى.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="bg-brand-blue p-8 rounded-xl shadow-lg border"
      style={{ maxWidth: 480, margin: "60px auto" }}
    >
      <h1 className="text-3xl font-black text-brand-gold mb-2 text-center">
        {mode === "login" ? "أهلًا بك يا مستر" : "إنشاء حساب جديد"}
      </h1>
      {mode === "login" && (
        <p className="text-brand-secondary mb-6 text-center">
          سجل دخولك عشان نشوف حساباتك
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <input
            placeholder="الاسم"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <input
          placeholder="رقم الموبايل"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="password"
          placeholder="كلمة المرور"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading
            ? "لحظة..."
            : mode === "login"
            ? "تسجيل الدخول"
            : "تسجيل"}
        </button>
      </form>
      {errorMsg && (
        <div
          className="mt-4 text-red-400 bg-red-900 bg-opacity-20 p-2 rounded-lg text-sm text-center"
          role="alert"
        >
          {errorMsg}
        </div>
      )}
      <button
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
        className="mt-6 text-brand-gold underline block w-full text-center"
      >
        {mode === "login" ? "معنديش حساب، هعمل حساب جديد" : "عندي حساب بالفعل"}
      </button>
    </div>
  );
};

export default AuthScreen;