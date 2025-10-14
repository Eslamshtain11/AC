import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/services/supabase";
import type { Payment, NewPayment, Group, Student, Expense, NewExpense } from "@/types";
import { useAuth } from "./AuthContext";

interface DataShape {
  payments: Payment[];
  addPayment: (p: NewPayment) => Promise<void>;
  updatePayment: (p: Payment) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  groups: Group[];
  addGroup: (name: string) => Promise<boolean>;
  deleteGroup: (id: string) => Promise<void>;
  reminderPeriod: number;
  setReminderPeriod: (days: number) => void;
  isLoading: boolean;
  // All student records associated with the current user. Students are
  // imported via CSV and may have custom reminder settings.
  students: Student[];
  importStudents: (csv: { name: string; group_name: string; phone: string }[]) => Promise<{ success: number; errors: number }>;
  updateStudentReminder: (id: string, reminderDate: string | null, reminderDays: number | null) => Promise<void>;

  // Expenses recorded by the current user.  The data context exposes CRUD
  // operations similar to payments.
  expenses: Expense[];
  addExpense: (e: NewExpense) => Promise<void>;
  updateExpense: (e: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

const DataContext = createContext<DataShape | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [reminderPeriod, setReminderPeriod] = useState(7);
  const [isLoading, setIsLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Fetch all data once a user is present.  Payments are ordered by date
  // descending and groups alphabetically ascending.
  const fetchAll = useCallback(async () => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const { data: pData, error: pErr } = await supabase
        .from("payments")
        .select("*")
        .order("date", { ascending: false });
      if (pErr) throw pErr;
      setPayments(pData || []);

      const { data: gData, error: gErr } = await supabase
        .from("groups")
        .select("id,name")
        .order("name", { ascending: true });
      if (gErr) throw gErr;
      setGroups(gData || []);

      // Fetch students for the current user
      const { data: sData, error: sErr } = await supabase
        .from("students")
        .select("id,user_id,name,group_name,phone,reminder_date,reminder_days")
        .order("name", { ascending: true });
      if (sErr) throw sErr;
      setStudents(sData || []);

      // Fetch expenses for the current user
      const { data: exData, error: exErr } = await supabase
        .from("expenses")
        .select("id,user_id,description,amount,date")
        .order("date", { ascending: false });
      if (exErr) throw exErr;
      setExpenses(exData || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const addPayment = async (p: NewPayment) => {
    if (!currentUser) return;
    const { data, error } = await supabase
      .from("payments")
      .insert({ ...p, user_id: currentUser.id })
      .select()
      .single();
    if (!error && data) setPayments((prev) => [data, ...prev]);
  };

  const updatePayment = async (p: Payment) => {
    const { data, error } = await supabase
      .from("payments")
      .update({
        studentName: p.studentName,
        groupName: p.groupName,
        amount: p.amount,
        date: p.date,
      })
      .eq("id", p.id)
      .select()
      .single();
    if (!error && data)
      setPayments((prev) => prev.map((x) => (x.id === p.id ? data : x)));
  };

  const deletePayment = async (id: string) => {
    const { error } = await supabase.from("payments").delete().eq("id", id);
    if (!error) setPayments((prev) => prev.filter((x) => x.id !== id));
  };

  const addGroup = async (name: string) => {
    if (!currentUser) return false;
    const trimmed = name.trim();
    if (!trimmed) return false;
    const { data, error } = await supabase
      .from("groups")
      .insert({ name: trimmed, user_id: currentUser.id })
      .select("id,name")
      .single();
    if (error || !data) return false;
    setGroups((prev) => [...prev, data]);
    return true;
  };

  // Expense CRUD operations
  const addExpense = async (e: NewExpense) => {
    if (!currentUser) return;
    const { data, error } = await supabase
      .from("expenses")
      .insert({ ...e, user_id: currentUser.id })
      .select("id,user_id,description,amount,date")
      .single();
    if (!error && data) setExpenses((prev) => [data, ...prev]);
  };

  const updateExpense = async (exp: Expense) => {
    const { data, error } = await supabase
      .from("expenses")
      .update({ description: exp.description, amount: exp.amount, date: exp.date })
      .eq("id", exp.id)
      .select("id,user_id,description,amount,date")
      .single();
    if (!error && data) setExpenses((prev) => prev.map((x) => (x.id === exp.id ? data : x)));
  };

  const deleteExpense = async (id: string) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (!error) setExpenses((prev) => prev.filter((x) => x.id !== id));
  };
  const deleteGroup = async (id: string) => {
    const { error } = await supabase.from("groups").delete().eq("id", id);
    if (!error) setGroups((prev) => prev.filter((g) => g.id !== id));
  };

  const value: DataShape = {
    payments,
    addPayment,
    updatePayment,
    deletePayment,
    groups,
    addGroup,
    deleteGroup,
    reminderPeriod,
    setReminderPeriod,
    isLoading,
    students,
    importStudents: async (csvRows) => {
      if (!currentUser) return { success: 0, errors: csvRows.length };
      let success = 0;
      let errors = 0;
      for (const row of csvRows) {
        const trimmedName = row.name.trim();
        const trimmedPhone = row.phone.trim();
        const trimmedGroup = row.group_name.trim();
        if (!trimmedName || !trimmedPhone || !trimmedGroup) {
          errors++;
          continue;
        }
        // Upsert the student by phone number and user_id
        const { data, error } = await supabase
          .from("students")
          .upsert(
            {
              name: trimmedName,
              phone: trimmedPhone,
              group_name: trimmedGroup,
              user_id: currentUser.id,
            },
            { onConflict: "user_id,phone" }
          )
          .select("id,user_id,name,group_name,phone,reminder_date,reminder_days")
          .single();
        if (error || !data) {
          console.error(error);
          errors++;
          continue;
        }
        // If group doesn't exist, optionally add it locally (but not persisted). Not adding.
        setStudents((prev) => {
          const idx = prev.findIndex((s) => s.id === data.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = data;
            return copy;
          }
          return [...prev, data];
        });
        success++;
      }
      return { success, errors };
    },
    updateStudentReminder: async (id, reminderDate, reminderDays) => {
      const { data, error } = await supabase
        .from("students")
        .update({ reminder_date: reminderDate, reminder_days: reminderDays })
        .eq("id", id)
        .select("id,user_id,name,group_name,phone,reminder_date,reminder_days")
        .single();
      if (!error && data) {
        setStudents((prev) => prev.map((s) => (s.id === id ? data : s)));
      }
    },

    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
};