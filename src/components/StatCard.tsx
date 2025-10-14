import React from "react";

/**
 * Generic statistics card used across the dashboard and statistics screens.
 * Accepts a title, value, optional description and an icon.  The styling
 * matches the application palette defined in index.css.
 */
const StatCard: React.FC<{
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
}> = ({ title, value, description, icon }) => (
  <div className="relative bg-brand-blue rounded-xl overflow-hidden border border-brand-secondary shadow-lg" style={{ minHeight: 120 }}>
    {/* Vertical icon bar */}
    <div className="absolute top-0 right-0 h-full flex items-center justify-center" style={{ width: 48, background: 'rgba(212,175,55,0.08)' }}>
      <span className="text-brand-gold">
        {icon}
      </span>
    </div>
    {/* Main content */}
    <div className="p-5 pr-14">
      <h3 className="text-brand-secondary text-xs font-bold uppercase tracking-wider mb-1">
        {title}
      </h3>
      <div className="text-3xl font-extrabold mb-1 text-brand-light">
        {value}
      </div>
      {description && (
        <div className="text-brand-secondary text-xs">
          {description}
        </div>
      )}
    </div>
  </div>
);

export default StatCard;