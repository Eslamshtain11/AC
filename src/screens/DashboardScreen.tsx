import React, { useMemo, useState } from "react";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import PaymentForm from "@/components/PaymentForm";
import StatCard from "@/components/StatCard";
import {
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  Clock,
  DollarSign,
  ShoppingCart,
} from "lucide-react";
import ExpenseForm from "@/components/ExpenseForm";

/**
 * The dashboard provides a high‑level overview of the user's financial data.
 * It computes the highest and lowest monthly totals from the payments and
 * displays them in summary cards, along with the total number of records.
 * Users can also open a modal form to record a new payment.
 */
const DashboardScreen: React.FC = () => {
  const { payments, expenses, reminderPeriod, setReminderPeriod } = useData();
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [openExpense, setOpenExpense] = useState(false);

  // Compute monthly totals to feed into stat cards (highest/lowest month and record count).
  const totals = useMemo(() => {
    const byMonth: Record<string, number> = {};
    payments.forEach((p) => {
      const m = new Date(p.date).toLocaleString("ar-EG", {
        month: "short",
        year: "numeric",
      });
      byMonth[m] = (byMonth[m] || 0) + p.amount;
    });
    const arr = Object.entries(byMonth)
      .map(([name, total]) => ({ name, total }))
      .reverse();
    const highest = arr.length
      ? arr.reduce((a, b) => (a.total > b.total ? a : b))
      : { name: "-", total: 0 };
    const lowest = arr.length
      ? arr.reduce((a, b) => (a.total < b.total ? a : b))
      : { name: "-", total: 0 };
    return { highest, lowest };
  }, [payments]);

  // Compute monthly income and expenses for the current month.  We use the
  // Arabic locale to derive the same month keys used when grouping payments.
  const currentMonthKey = new Date().toLocaleString("ar-EG", {
    month: "short",
    year: "numeric",
  });
  const monthlyIncome = useMemo(() => {
    return payments
      .filter((p) =>
        new Date(p.date).toLocaleString("ar-EG", { month: "short", year: "numeric" }) === currentMonthKey
      )
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments, currentMonthKey]);
  const monthlyExpense = useMemo(() => {
    return expenses
      .filter((e) =>
        new Date(e.date).toLocaleString("ar-EG", { month: "short", year: "numeric" }) === currentMonthKey
      )
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, currentMonthKey]);

  // Compute overdue and upcoming payment reminders.  For each student, find the
  // last payment date and calculate the next due date (one month later).
  const { overdueList, upcomingList } = useMemo(() => {
    const now = new Date();
    // Group payments by student name and find the most recent for each.
    const lastPayments: Record<string, { p: typeof payments[number]; date: Date }> = {};
    payments.forEach((p) => {
      const key = p.studentName;
      const d = new Date(p.date);
      if (!lastPayments[key] || lastPayments[key].date < d) {
        lastPayments[key] = { p, date: d };
      }
    });
    const overdue: Array<{ name: string; group: string; days: number; dueDate: Date }> = [];
    const upcoming: Array<{ name: string; group: string; days: number; dueDate: Date }> = [];
    Object.values(lastPayments).forEach(({ p, date }) => {
      // Compute next due date by adding one month to the last payment date.
      const due = new Date(date);
      due.setMonth(due.getMonth() + 1);
      // Normalise time to midnight to avoid partial-day rounding errors.
      due.setHours(0, 0, 0, 0);
      const diffMs = due.getTime() - now.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays < 0) {
        overdue.push({ name: p.studentName, group: p.groupName, days: Math.abs(diffDays), dueDate: due });
      } else if (diffDays <= reminderPeriod) {
        upcoming.push({ name: p.studentName, group: p.groupName, days: diffDays, dueDate: due });
      }
    });
    // Sort by days remaining/overdue descending for overdue (most overdue first)
    overdue.sort((a, b) => b.days - a.days);
    upcoming.sort((a, b) => a.days - b.days);
    return { overdueList: overdue, upcomingList: upcoming };
  }, [payments, reminderPeriod]);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <header>
        <h1 className="text-4xl font-black">لوحة التحكم الرئيسية</h1>
        <p className="text-brand-secondary mt-2">
          نظرة سريعة على حساباتك يا مستر إسلام.
        </p>
      </header>

      {/* Summary cards */}
      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: '1.5rem' }}
      >
        {/* Order cards: expenses, income, records, lowest month, highest month */}
        <StatCard
          title="مصروفات هذا الشهر"
          value={`${currentUser?.currencySymbol || 'ج.م'} ${monthlyExpense.toLocaleString('ar-EG')}`}
          description={currentMonthKey}
          icon={<ShoppingCart />}
        />
        <StatCard
          title="دخل الشهر الحالي"
          value={`${currentUser?.currencySymbol || 'ج.م'} ${monthlyIncome.toLocaleString('ar-EG')}`}
          description={currentMonthKey}
          icon={<DollarSign />}
        />
        <StatCard
          title="عدد السجلات"
          value={payments.length}
          icon={<Users />}
        />
        <StatCard
          title="أقل شهر"
          value={`${currentUser?.currencySymbol || 'ج.م'} ${totals.lowest.total.toLocaleString('ar-EG')}`}
          description={totals.lowest.name}
          icon={<TrendingDown />}
        />
        <StatCard
          title="أعلى شهر"
          value={`${currentUser?.currencySymbol || 'ج.م'} ${totals.highest.total.toLocaleString('ar-EG')}`}
          description={totals.highest.name}
          icon={<TrendingUp />}
        />
      </div>

      {/* Add payment / expense buttons */}
      <div className="flex gap-4 flex-wrap">
        <button
          onClick={() => setOpen(true)}
          className="px-6 py-3 font-bold rounded-lg border border-brand-gold text-brand-gold bg-transparent hover:bg-brand-gold hover:text-brand-blue transition-all"
          style={{ minWidth: 200 }}
        >
          إضافة دفعة جديدة
        </button>
        <button
          onClick={() => setOpenExpense(true)}
          className="px-6 py-3 font-bold rounded-lg border border-brand-secondary text-brand-secondary bg-transparent hover:bg-brand-secondary/20 hover:text-brand-light transition-all"
          style={{ minWidth: 200 }}
        >
          إضافة مصروف
        </button>
      </div>

      {/* Reminder lists */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">حالة الدفع للطلاب</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex items-center gap-2">
            <label className="text-brand-secondary">ذكرني قبل</label>
            <select
              value={reminderPeriod}
              onChange={(e) => setReminderPeriod(Number(e.target.value))}
              className="p-2 rounded-lg bg-brand-blue border border-brand-secondary text-brand-light"
            >
              {[3, 7, 10, 14, 30].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <span className="text-brand-secondary">أيام</span>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {/* Upcoming payments */}
          <div className="bg-brand-blue border rounded-xl p-4 shadow-lg">
            <h3 className="text-lg font-bold flex items-center gap-2 text-brand-gold">
              <Clock size={20} /> مستحقات قادمة ({upcomingList.length})
            </h3>
            {upcomingList.length ? (
              <ul className="mt-3 space-y-2" style={{ maxHeight: 300, overflowY: "auto" }}>
                {upcomingList.map((item, idx) => (
                  <li key={idx} className="flex justify-between bg-brand-blue border border-brand-secondary rounded-lg p-3">
                    <div>
                      <div className="font-bold text-brand-light">{item.name}</div>
                      <div className="text-brand-secondary text-sm">{item.group}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-brand-gold">بعد {item.days} يوم</div>
                      <div className="text-brand-secondary text-sm">
                        {item.dueDate.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-brand-secondary">لا توجد مستحقات قادمة في الفترة المحددة.</p>
            )}
          </div>
          {/* Overdue payments */}
          <div className="bg-brand-blue border rounded-xl p-4 shadow-lg">
            <h3 className="text-lg font-bold flex items-center gap-2 text-red-400">
              <AlertTriangle size={20} /> مستحقات متأخرة ({overdueList.length})
            </h3>
            {overdueList.length ? (
              <ul className="mt-3 space-y-2" style={{ maxHeight: 300, overflowY: "auto" }}>
                {overdueList.map((item, idx) => (
                  <li key={idx} className="flex justify-between bg-brand-blue border border-brand-secondary rounded-lg p-3">
                    <div>
                      <div className="font-bold text-brand-light">{item.name}</div>
                      <div className="text-brand-secondary text-sm">{item.group}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-400">متأخر {item.days} يوم</div>
                      <div className="text-brand-secondary text-sm">
                        {item.dueDate.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-brand-secondary">تمام! لا توجد أي متأخرات.</p>
            )}
          </div>
        </div>
      </section>

      {/* Modals for payment and expense forms */}
      {open && <PaymentForm onClose={() => setOpen(false)} />}
      {openExpense && <ExpenseForm onClose={() => setOpenExpense(false)} />}
    </div>
  );
};

export default DashboardScreen;