import React from "react";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";

/**
 * Renders a simple table view of all expense records.  Each record shows
 * description, amount and date, formatted in Arabic locale.  A heading
 * summarises the total expenses for the selected period (all time for
 * now).  This screen mirrors the monthly report but for expenses.
 */
const ExpensesReportScreen: React.FC = () => {
  const { expenses } = useData();
  const { currentUser } = useAuth();
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  return (
    <div className="bg-brand-blue p-4 rounded-xl shadow-lg space-y-4">
      <h2 className="text-2xl font-bold text-brand-gold">تقرير المصروفات</h2>
      <p className="text-brand-secondary">إجمالي المصروفات: {currentUser?.currencySymbol || "ج.م"} {total.toLocaleString("ar-EG")}</p>
      <div style={{ overflowX: "auto" }}>
        <table className="w-full text-right" style={{ minWidth: 600 }}>
          <thead>
            <tr>
              <th className="p-2">الوصف</th>
              <th className="p-2">المبلغ</th>
              <th className="p-2">التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id} className="border">
                <td className="p-2">{e.description}</td>
                <td className="p-2">{currentUser?.currencySymbol || "ج.م"} {e.amount.toLocaleString("ar-EG")}</td>
                <td className="p-2">
                  {new Date(e.date).toLocaleDateString("ar-EG", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </td>
              </tr>
            ))}
            {!expenses.length && (
              <tr>
                <td colSpan={3} className="text-center p-8 text-brand-secondary">
                  لا توجد مصروفات مسجلة.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpensesReportScreen;