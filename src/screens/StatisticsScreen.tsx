import React, { useMemo } from "react";
import { useData } from "@/context/DataContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import StatCard from "@/components/StatCard";
import { TrendingUp, TrendingDown, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Provides a richer analytical view of the payments data by computing monthly
 * totals and group totals.  Displays these totals in both bar and pie charts
 * using Recharts.  Summary cards show highest and lowest months and the
 * number of groups.  Charts gracefully handle the absence of data.
 */
const StatisticsScreen: React.FC = () => {
  const { payments } = useData();
  const { currentUser } = useAuth();
  const { monthlyData, groupData, highestMonth, lowestMonth } = useMemo(() => {
    const monthlyTotals: Record<string, number> = {};
    const groupTotals: Record<string, number> = {};
    payments.forEach((p) => {
      const m = new Date(p.date).toLocaleString("ar-EG", {
        month: "short",
        year: "numeric",
      });
      monthlyTotals[m] = (monthlyTotals[m] || 0) + p.amount;
      groupTotals[p.groupName] = (groupTotals[p.groupName] || 0) + p.amount;
    });
    const monthlyData = Object.entries(monthlyTotals)
      .map(([name, total]) => ({ name, total }))
      .reverse();
    const groupData = Object.entries(groupTotals).map(([name, value]) => ({
      name,
      value,
    }));
    const highest = monthlyData.length
      ? monthlyData.reduce((a, b) => (a.total > b.total ? a : b))
      : { name: "-", total: 0 };
    const lowest = monthlyData.length
      ? monthlyData.reduce((a, b) => (a.total < b.total ? a : b))
      : { name: "-", total: 0 };
    return {
      monthlyData,
      groupData,
      highestMonth: highest,
      lowestMonth: lowest,
    };
  }, [payments]);

  const COLORS = ["#D4AF37", "#FFD700", "#F0E68C", "#BDB76B", "#DAA520"];
  // Format numbers with the user's currency symbol (defaulting to ج.م).  Falls
  // back to the generic formatter when no user is present.
  const currencyFmt = (n: number) => `${currentUser?.currencySymbol || "ج.م"} ${n.toLocaleString("ar-EG")}`;
  // Alias used below for readability
  const fmt = currencyFmt;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-black">الإحصائيات والرسومات</h1>
        <p className="text-brand-secondary mt-2">
          تحليل لأدائك المالي على مدار الشهور والمجموعات.
        </p>
      </header>

      <div
        className="grid"
        style={{ gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1.5rem" }}
      >
        <StatCard
          title="أعلى شهر"
          value={fmt(highestMonth.total)}
          description={highestMonth.name}
          icon={<TrendingUp />}
        />
        <StatCard
          title="أقل شهر"
          value={fmt(lowestMonth.total)}
          description={lowestMonth.name}
          icon={<TrendingDown />}
        />
        <StatCard title="عدد المجموعات" value={groupData.length} icon={<Users />} />
      </div>

      <div className="bg-brand-blue p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-brand-gold mb-6">
          إجمالي الدخل كل شهر
        </h2>
        {monthlyData.length ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#8892B0" />
              <YAxis stroke="#8892B0" tickFormatter={(t) => `${t / 1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0A192F",
                  border: "1px solid #D4AF37",
                  borderRadius: "8px",
                }}
                formatter={(v: number) => [fmt(v), "الإجمالي"]}
              />
              <Legend wrapperStyle={{ color: "#CCD6F6" }} />
              <Bar dataKey="total" fill="#D4AF37" name="إجمالي الدخل" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-96 flex items-center justify-center text-brand-secondary">
            لا توجد بيانات كافية لعرض الرسم البياني.
          </div>
        )}
      </div>

      <div className="bg-brand-blue p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-brand-gold mb-6">
          توزيع الدخل على المجموعات
        </h2>
        {groupData.length ? (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={groupData}
                cx="50%"
                cy="50%"
                outerRadius={150}
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {groupData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-96 flex items-center justify-center text-brand-secondary">
            لا توجد بيانات كافية لعرض الرسم البياني.
          </div>
        )}
      </div>
    </div>
  );
};

export default StatisticsScreen;