import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

/**
 * Guest Access screen allows a user to generate a guest code that others can
 * use to view their reports read‑only.  It also provides a field for
 * logging in with a guest code.  A successful login updates the auth
 * context and displays a confirmation message.
 */
const GuestAccessScreen: React.FC = () => {
  const { currentUser, generateGuestCode, loginAsGuest, isGuestSession } =
    useAuth();
  const [code, setCode] = useState("");
  const [generated, setGenerated] = useState<string | null>(null);

  const gen = async () => setGenerated(await generateGuestCode());
  const loginGuest = async () => {
    try {
      await loginAsGuest(code);
      alert("تم تسجيل الدخول كضيف");
    } catch (e: any) {
      alert(e.message || "كود غير صالح");
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black">مشاركة التقارير مع الضيوف</h1>
        <p className="text-brand-secondary mt-2">
          من هنا تقدر تعمل كود تدي بيه لأي حد يشوف ملخص حساباتك من غير ما يشوف التفاصيل.
        </p>
      </header>
      <div className="bg-brand-blue p-6 rounded-xl shadow-lg space-y-4">
        <h2 className="text-xl font-bold text-brand-gold mb-2">كود الدخول للزائر</h2>
        <p className="text-brand-secondary">
          أكيد الكود ده لأي شخص عايز يشوف ملخص المصرف الشهري. الكود ده يسمح بالاطلاع على الإجمالي فقط.
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={gen}
            className="bg-brand-gold text-brand-blue font-bold p-3 rounded-lg"
          >
            إنشاء كود جديد
          </button>
          {generated && (
            <span className="text-2xl font-mono tracking-widest p-3 bg-brand-blue border border-dashed border-brand-secondary rounded-lg">
              {generated}
            </span>
          )}
        </div>
      </div>
      <div className="bg-brand-blue p-6 rounded-xl shadow-lg space-y-4">
        <h2 className="text-xl font-bold text-brand-gold mb-2">دخول كزائر</h2>
        <p className="text-brand-secondary">أدخل الكود الذي حصلت عليه لتتمكن من مشاهدة التقرير المختصر.</p>
        <input
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          placeholder="أدخل الكود"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button
          onClick={loginGuest}
          className="btn-primary w-auto"
          style={{ minWidth: 120 }}
        >
          دخول
        </button>
        {isGuestSession && (
          <p className="mt-2 text-brand-secondary">تم الدخول كضيف.</p>
        )}
      </div>
    </div>
  );
};

export default GuestAccessScreen;