import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

/**
 * Settings screen allows a user to customise the appearance of generated
 * reports and the on‑screen UI. Users can pick their primary/secondary
 * colours, select a font from a predefined list, and choose a currency
 * symbol & code. Preferences are saved back to the profile using the
 * AuthContext updatePreferences function.
 */
const SettingsScreen: React.FC = () => {
  const { currentUser, updatePreferences } = useAuth();
  const [primary, setPrimary] = useState(
    currentUser?.primaryColor || "#D4AF37"
  );
  const [secondary, setSecondary] = useState(
    currentUser?.secondaryColor || "#8892B0"
  );
  const [font, setFont] = useState(
    currentUser?.fontStyle || "Cairo"
  );
  const [currency, setCurrency] = useState(
    currentUser?.currencyCode || "EGP"
  );
  const [currencySymbol, setCurrencySymbol] = useState(
    currentUser?.currencySymbol || "ج.م"
  );
  const [saving, setSaving] = useState(false);

  const fonts = ["Cairo", "Roboto", "Open Sans"];
  const currencies = [
    { code: "EGP", symbol: "ج.م", label: "الجنيه المصري" },
    { code: "USD", symbol: "$", label: "الدولار الأمريكي" },
    { code: "QAR", symbol: "ر.ق", label: "الريال القطري" },
    { code: "SAR", symbol: "ر.س", label: "الريال السعودي" },
  ];

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updatePreferences({
      primaryColor: primary,
      secondaryColor: secondary,
      fontStyle: font,
      currencySymbol: currencySymbol,
      currencyCode: currency,
    });
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl font-black">إعدادات المظهر والتقارير</h1>
        <p className="text-brand-secondary mt-2">
          اختر ألوانك وخطك المفضل ورمز العملة للتقارير.
        </p>
      </header>
      <form
        onSubmit={save}
        className="bg-brand-blue p-6 rounded-xl shadow-lg space-y-4"
        style={{ maxWidth: 500 }}
      >
        <div>
          <label className="block mb-1">اللون الأساسي</label>
          <input
            type="color"
            value={primary}
            onChange={(e) => setPrimary(e.target.value)}
          />
        </div>
        <div>
          <label className="block mb-1">اللون الثانوي</label>
          <input
            type="color"
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
          />
        </div>
        <div>
          <label className="block mb-1">نوع الخط</label>
          <select
            className="p-2 rounded-lg bg-brand-blue border border-brand-secondary w-full"
            value={font}
            onChange={(e) => setFont(e.target.value)}
          >
            {fonts.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block mb-1">رمز العملة</label>
          <select
            className="p-2 rounded-lg bg-brand-blue border border-brand-secondary w-full"
            value={currency}
            onChange={(e) => {
              const c = e.target.value;
              setCurrency(c);
              const cur = currencies.find((cu) => cu.code === c);
              if (cur) setCurrencySymbol(cur.symbol);
            }}
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="btn-primary"
          disabled={saving}
        >
          {saving ? "يتم الحفظ..." : "حفظ التغييرات"}
        </button>
      </form>
    </div>
  );
};

export default SettingsScreen;