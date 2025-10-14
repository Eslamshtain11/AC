import React from "react";
import { Screen } from "@/types";
import Logo from "./Logo";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Search,
  Users,
  Share2,
  LogOut,
  User as UserIcon,
  FileText,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// Navigation items mapping screens to labels and icons.  The order of
// appearance in the array defines the order in the sidebar.  Adding a new
// screen requires updating this array and adding a corresponding route in
// App.tsx.
const nav = [
  { screen: Screen.DASHBOARD, label: "لوحة التحكم", icon: <LayoutDashboard /> },
  { screen: Screen.MONTHLY_REPORT, label: "كشف الحساب", icon: <ClipboardList /> },
  { screen: Screen.STATISTICS, label: "الإحصائيات", icon: <BarChart3 /> },
  { screen: Screen.ADVANCED_SEARCH, label: "بحث متقدم", icon: <Search /> },
  { screen: Screen.MANAGE_GROUPS, label: "إدارة المجموعات", icon: <Users /> },
  { screen: Screen.GUEST_ACCESS, label: "مشاركة التقارير", icon: <Share2 /> },
  { screen: Screen.SETTINGS, label: "الإعدادات", icon: <UserIcon /> },
  { screen: Screen.EXPENSES_REPORT, label: "تقرير المصروفات", icon: <FileText /> },
];

const Sidebar: React.FC<{ current: Screen; set: (s: Screen) => void }> = ({
  current,
  set,
}) => {
  const { logout, currentUser } = useAuth();
  return (
    <aside className="bg-brand-blue w-64 p-4 flex flex-col h-screen border-r border-brand-blue/30">
      {/* Logo */}
      <div className="mb-6 flex justify-center">
        <Logo />
      </div>
      {/* Navigation */}
      <nav className="flex-grow overflow-y-auto">
        <ul className="space-y-2">
          {nav.map((item) => {
            const active = current === item.screen;
            return (
              <li key={item.label}>
                <button
                  onClick={() => set(item.screen)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-bold transition-all 
                    ${active ? 'bg-brand-gold text-brand-blue shadow' : 'bg-brand-blue border border-brand-secondary text-brand-light hover:bg-brand-blue/80'}
                  `}
                >
                  {/* Label aligned right for RTL */}
                  <span className="flex-1 text-right pr-3">{item.label}</span>
                  <span
                    className={`flex items-center justify-center w-7 h-7 rounded-full border ${active ? 'border-brand-blue bg-brand-blue' : 'border-brand-secondary'} text-brand-gold`}
                  >
                    {item.icon}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* User info and logout */}
      <div className="mt-4 p-4 bg-brand-blue border border-brand-secondary rounded-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-full" style={{ background: 'rgba(212,175,55,0.15)' }}>
            <UserIcon className="text-brand-gold" size={20} />
          </div>
          <div className="text-right">
            <div className="font-bold text-brand-light whitespace-nowrap">
              {currentUser?.name || ''}
            </div>
            <div className="text-xs text-brand-secondary">
              {currentUser?.phone || ''}
            </div>
          </div>
        </div>
        <button onClick={logout} className="w-full text-xs flex items-center justify-center gap-1 text-brand-secondary hover:text-brand-gold">
          تسجيل الخروج
          <LogOut size={16} className="inline" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;