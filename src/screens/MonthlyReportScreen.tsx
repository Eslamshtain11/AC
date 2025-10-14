import React from "react";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";

/**
 * Renders a simple tabular view of all payment records.  Each record shows
 * student name, group name, amount and date, formatted in Arabic locale.
 */
const MonthlyReportScreen: React.FC = () => {
  const { payments } = useData();
  const { currentUser } = useAuth();
  return (
    <div className="bg-brand-blue p-4 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-brand-gold mb-4">كشف الحساب</h2>
      <div style={{ overflowX: "auto" }}>
        <table className="w-full text-right">
          <thead>
            <tr>
              <th className="p-2">الطالب</th>
              <th className="p-2">المجموعة</th>
              <th className="p-2">المبلغ</th>
              <th className="p-2">التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border">
                <td className="p-2">{p.studentName}</td>
                <td className="p-2">{p.groupName}</td>
                <td className="p-2">
                  {currentUser?.currencySymbol || "ج.م"} {p.amount.toLocaleString("ar-EG")}
                </td>
                <td className="p-2">
                  {new Date(p.date).toLocaleDateString("ar-EG", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MonthlyReportScreen;