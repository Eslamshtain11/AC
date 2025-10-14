import React, { useEffect, useState } from "react";
import { useData } from "@/context/DataContext";
import type { Payment } from "@/types";

/**
 * A form component used to create or edit payment records.  Validation ensures
 * that student name, group name, amount and date are provided and valid.
 * On submit, either adds a new payment or updates an existing one via the
 * DataContext.  The parent controls the open/close state.
 */
const PaymentForm: React.FC<{
  onClose: () => void;
  paymentToEdit?: Payment | null;
}> = ({ onClose, paymentToEdit }) => {
  const { addPayment, updatePayment, groups } = useData();
  const [studentName, setStudentName] = useState("");
  const [groupName, setGroupName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate the form when editing; otherwise default to the first group.
  useEffect(() => {
    if (paymentToEdit) {
      setStudentName(paymentToEdit.studentName);
      setGroupName(paymentToEdit.groupName);
      setAmount(String(paymentToEdit.amount));
      setDate(new Date(paymentToEdit.date).toISOString().split("T")[0]);
    } else {
      setStudentName("");
      setGroupName(groups[0]?.name || "");
      setAmount("");
      setDate(new Date().toISOString().split("T")[0]);
    }
  }, [paymentToEdit, groups]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!studentName.trim()) e.studentName = "اسم الطالب مطلوب";
    if (!groupName.trim()) e.groupName = "لازم تختار مجموعة";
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
    const data = { studentName, groupName, amount: Number(amount), date };
    if (paymentToEdit) {
      await updatePayment({
        ...data,
        id: paymentToEdit.id,
        user_id: paymentToEdit.user_id,
      });
    } else {
      await addPayment(data);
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
        <label className="block text-brand-light mb-2">اسم الطالب</label>
        <input
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
        />
        {err("studentName")}
      </div>
      <div>
        <label className="block text-brand-light mb-2">المجموعة</label>
        <select
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        >
          <option value="" disabled>
            -- اختر مجموعة --
          </option>
          {groups.map((g) => (
            <option key={g.id} value={g.name}>
              {g.name}
            </option>
          ))}
        </select>
        {err("groupName")}
      </div>
      <div>
        <label className="block text-brand-light mb-2">الفلوس اللي اتدفعت</label>
        <input
          type="number"
          className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        {err("amount")}
      </div>
      <div>
        <label className="block text-brand-light mb-2">تاريخ الدفع</label>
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
          {paymentToEdit ? "حفظ التعديل" : "إضافة الدفعة"}
        </button>
      </div>
    </form>
  );
};

export default PaymentForm;