export type UUID = string;

// A user profile stored in the profiles table.  The guestCode allows for
// read‑only access by guests via the Guest Access screen.
export interface UserProfile {
  id: UUID;
  name: string;
  phone: string;
  guestCode: string | null;
  // User customisation options. These fields are optional to allow for
  // backward compatibility if the profile row hasn't been extended yet.
  primaryColor?: string | null;
  secondaryColor?: string | null;
  fontStyle?: string | null;
  currencySymbol?: string | null;
  currencyCode?: string | null;
}

export interface Group {
  id: UUID;
  name: string;
}

export interface Payment {
  id: UUID;
  user_id: UUID; // owner of the payment
  studentName: string;
  groupName: string; // copy of group name for quick lookup
  amount: number;
  date: string; // ISO string (YYYY‑MM‑DD)
}

export interface NewPayment {
  studentName: string;
  groupName: string;
  amount: number;
  date: string; // ISO string (YYYY‑MM‑DD)
}

// Represents an expense (money spent) recorded by the user.  Expenses
// support the same date and amount fields as payments but include a
// description field instead of student/group names.
export interface Expense {
  id: UUID;
  user_id: UUID;
  description: string;
  amount: number;
  date: string;
}

export interface NewExpense {
  description: string;
  amount: number;
  date: string;
}

export enum Screen {
  DASHBOARD = "DASHBOARD",
  MONTHLY_REPORT = "MONTHLY_REPORT",
  STATISTICS = "STATISTICS",
  ADVANCED_SEARCH = "ADVANCED_SEARCH",
  MANAGE_GROUPS = "MANAGE_GROUPS",
  GUEST_ACCESS = "GUEST_ACCESS",
  SETTINGS = "SETTINGS",
  AUTH = "AUTH",
  EXPENSES_REPORT = "EXPENSES_REPORT",
}

// Represent a student record imported via CSV or stored in the students table.
export interface Student {
  id: UUID;
  user_id: UUID;
  name: string;
  group_name: string;
  phone: string;
  reminder_date: string | null;
  reminder_days: number | null;
}