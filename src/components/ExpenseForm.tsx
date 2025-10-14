import React, { useEffect, useState } from "react";
import { useData } from "@/context/DataContext";
import type { Expense } from "@/types";

/**
 * A form component used to create or edit expense records.  Validation
 * ensures that description, amount and date are provided and valid.
 * On submit, either adds a new expense or updates an existing one via the
 * DataContext.  The parent controls the open/close state.
 */
const ExpenseForm: React.FC<{
  onClose: () => void;
  expenseToEdit?: Expense | null;
}> = ({ onClose, expenseToEdit }) => {
  const { addExpense, updateExpense } = useData();
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate the form when editing; otherwise default values
  useEffect(() => {
    if (expenseToEdit) {
      setDescription(expenseToEdit.description);
      setAmount(String(expenseToEdit.amount));
      setDate(new Date(expenseToEdit.date).toISOString().split("T")[0]);
    } else {
      setDescription("");
      setAmount("");
      setDate(new Date().toISOString().split("T")[0]);
    }
  }, [expenseToEdit]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!description.trim()) e.description = "الوصف مطلوب";
    if (!amount) e.amount = "المبلغ مطلوب";
    else if (isNaN(Number(amount)) || Number(amount) <= 0)
      e.amount = "لازم المبلغ يكون رقم أكبر من صفر";
    if (!date) e.date = "التاريخ مطلوب";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data = { description, amount: Number(amount), date };
    if (expenseToEdit) {
      await updateExpense({ ...data, id: expenseToEdit.id, user_id: expenseToEdit.user_id });
    } else {
      await addExpense(data);
    }
    onClose();
  };

  const err = (k: string) =>
    errors[k] ? (
      <p className="text-red-400 text-sm mt-1">{errors[k]}</p>
    ) : null;

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <label className="block text-brand-light mb-2">الوصف</label>
        <input
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {err("description")}
      </div>
      <div>
        <label className="block text-brand-light mb-2">المبلغ</label>
        <input
          type="number"
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        {err("amount")}
      </div>
      <div>
        <label className="block text-brand-light mb-2">تاريخ الصرف</label>
        <input
          type="date"
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        {err("date")}
      </div>
      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="py-2 px-6 rounded-lg text-brand-light"
          style={{ background: "#4b5563" }}
        >
          إلغاء
        </button>
        <button
          type="submit"
          className="py-2 px-6 rounded-lg bg-brand-gold text-brand-blue font-bold"
        >
          {expenseToEdit ? "حفظ التعديل" : "إضافة المصروف"}
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;