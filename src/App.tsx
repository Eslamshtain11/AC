import React, { useState, Suspense, lazy, useEffect } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { Screen } from "@/types";
import Sidebar from "@/components/Sidebar";
import DashboardScreen from "@/screens/DashboardScreen";
// Lazily load heavier screens (statistics, reports, advanced search) to
// improve initial load time. These screens pull in charting libraries and
// complex logic that aren't needed on first paint.
const MonthlyReportScreen = lazy(() => import("@/screens/MonthlyReportScreen"));
const StatisticsScreen = lazy(() => import("@/screens/StatisticsScreen"));
const AdvancedSearchScreen = lazy(() => import("@/screens/AdvancedSearchScreen"));
const ManageGroupsScreen = lazy(() => import("@/screens/ManageGroupsScreen"));
const GuestAccessScreen = lazy(() => import("@/screens/GuestAccessScreen"));
const AuthScreen = lazy(() => import("@/screens/AuthScreen"));
const SettingsScreen = lazy(() => import("@/screens/SettingsScreen"));
const ExpensesReportScreen = lazy(() => import("@/screens/ExpensesReportScreen"));

/**
 * Shell renders the outer layout when a user is logged in.  It consists of
 * a sidebar for navigation and a main content area for the selected screen.
 */
const Shell: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const [screen, setScreen] = useState<Screen>(Screen.DASHBOARD);

  // Apply user-defined appearance preferences (colors and font) to the root
  // CSS variables and document body. This effect runs whenever the
  // currentUser object changes. Fallbacks ensure defaults are kept when
  // preferences are null.
  useEffect(() => {
    if (!currentUser) return;
    const root = document.documentElement;
    // Apply custom colours if defined.  These override the default
    // palette via CSS variables.
    if (currentUser.primaryColor) {
      root.style.setProperty("--brand-gold", currentUser.primaryColor);
    }
    if (currentUser.secondaryColor) {
      root.style.setProperty("--brand-secondary", currentUser.secondaryColor);
    }
    // Update the font family variable.  This triggers the body to use
    // the chosen font because index.css references --font-family.
    if (currentUser.fontStyle) {
      root.style.setProperty("--font-family", `${currentUser.fontStyle}, sans-serif`);
    }
  }, [currentUser]);

  if (loading) return <div style={{ padding: 24 }}>جاري التحميل...</div>;
  if (!currentUser)
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>جاري التحميل...</div>}>
        <AuthScreen />
      </Suspense>
    );

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 16rem",
        minHeight: "100vh",
      }}
    >
      <main style={{ padding: "24px" }}>
        {screen === Screen.DASHBOARD && <DashboardScreen />}
        {screen === Screen.MONTHLY_REPORT && (
          <Suspense fallback={<div>تحميل التقرير...</div>}>
            <MonthlyReportScreen />
          </Suspense>
        )}
        {screen === Screen.STATISTICS && (
          <Suspense fallback={<div>تحميل الإحصائيات...</div>}>
            <StatisticsScreen />
          </Suspense>
        )}
        {screen === Screen.ADVANCED_SEARCH && (
          <Suspense fallback={<div>تحميل البحث المتقدم...</div>}>
            <AdvancedSearchScreen />
          </Suspense>
        )}
        {screen === Screen.MANAGE_GROUPS && (
          <Suspense fallback={<div>تحميل إدارة المجموعات...</div>}>
            <ManageGroupsScreen />
          </Suspense>
        )}
        {screen === Screen.GUEST_ACCESS && (
          <Suspense fallback={<div>تحميل الوصول كضيف...</div>}>
            <GuestAccessScreen />
          </Suspense>
        )}
        {screen === Screen.SETTINGS && (
          <Suspense fallback={<div>تحميل الإعدادات...</div>}>
            <SettingsScreen />
          </Suspense>
        )}
        {screen === Screen.EXPENSES_REPORT && (
          <Suspense fallback={<div>تحميل تقرير المصروفات...</div>}>
            <ExpensesReportScreen />
          </Suspense>
        )}
      </main>
      <Sidebar current={screen} set={setScreen} />
    </div>
  );
};

const App: React.FC = () => (
  <AuthProvider>
    <DataProvider>
      <Shell />
    </DataProvider>
  </AuthProvider>
);

export default App;