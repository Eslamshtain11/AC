import React, { useMemo, useState } from "react";
import { useData } from "@/context/DataContext";
import { Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * An advanced search screen that allows users to search payments by student
 * name.  The results are sorted descending by date and the total amount paid
 * by the student is computed.  When no results are found a friendly message
 * is displayed.
 */
const AdvancedSearchScreen: React.FC = () => {
  const { payments } = useData();
  const { currentUser } = useAuth();
  const [q, setQ] = useState("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [minAmount, setMinAmount] = useState<string>("");
  const [maxAmount, setMaxAmount] = useState<string>("");

  // Filter payments dynamically based on query, date range and amount range.
  const results = useMemo(() => {
    return payments
      .filter((p) => {
        const matchName = q ? p.studentName.toLowerCase().includes(q.toLowerCase()) : true;
        const pDate = new Date(p.date).getTime();
        const afterStart = startDate ? pDate >= new Date(startDate).getTime() : true;
        const beforeEnd = endDate ? pDate <= new Date(endDate).getTime() : true;
        const aboveMin = minAmount ? p.amount >= Number(minAmount) : true;
        const belowMax = maxAmount ? p.amount <= Number(maxAmount) : true;
        return matchName && afterStart && beforeEnd && aboveMin && belowMax;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments, q, startDate, endDate, minAmount, maxAmount]);

  const total = useMemo(() => results.reduce((s, p) => s + p.amount, 0), [results]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl font-black">بحث متقدم عن طالب</h1>
        <p className="text-brand-secondary mt-2">
          اكتب اسم طالب عشان تشوف كل تاريخ دفعه.
        </p>
      </header>

      <form className="bg-brand-blue p-4 rounded-xl shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 pr-10 text-brand-light"
              placeholder="اكتب اسم الطالب هنا..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <Search
              size={20}
              className="absolute"
              style={{
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#8892B0",
              }}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="block text-brand-secondary mb-1">من تاريخ</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-2 text-brand-light"
            />
          </div>
          <div>
            <label className="block text-brand-secondary mb-1">إلى تاريخ</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-2 text-brand-light"
            />
          </div>
          <div>
            <label className="block text-brand-secondary mb-1">أقل مبلغ</label>
            <input
              type="number"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-2 text-brand-light"
            />
          </div>
          <div>
            <label className="block text-brand-secondary mb-1">أعلى مبلغ</label>
            <input
              type="number"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-2 text-brand-light"
            />
          </div>
        </div>
      </form>

      {(q || startDate || endDate || minAmount || maxAmount) && (
        <div
          className="bg-brand-blue p-2 md:p-4 rounded-xl shadow-lg"
          style={{ overflowX: "auto" }}
        >
          <h2 className="text-xl font-bold p-4">
            نتائج البحث {q && `عن: "${q}"`}
          </h2>
          <table className="w-full" style={{ minWidth: 600 }}>
            <thead className="border">
              <tr>
                <th className="p-4">المجموعة</th>
                <th className="p-4">المبلغ المدفوع</th>
                <th className="p-4">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {results.length ? (
                results.map((p) => (
                  <tr key={p.id} className="border">
                    <td className="p-4">{p.groupName}</td>
                    <td className="p-4">
                      {currentUser?.currencySymbol || "ج.م"} {p.amount.toLocaleString("ar-EG")}
                    </td>
                    <td className="p-4">
                      {new Date(p.date).toLocaleDateString("ar-EG", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center p-8 text-brand-secondary">
                    لا توجد سجلات مطابقة.
                  </td>
                </tr>
              )}
            </tbody>
            {results.length > 0 && (
              <tfoot>
                <tr className="border">
                  <td className="p-4 font-black text-xl">إجمالي المبلغ</td>
                  <td
                    className="p-4 font-black text-xl text-brand-gold"
                    colSpan={2}
                  >
                    {currentUser?.currencySymbol || "ج.م"} {total.toLocaleString("ar-EG")}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
};

export default AdvancedSearchScreen;