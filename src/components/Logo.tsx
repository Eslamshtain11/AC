import React from "react";

/**
 * Simple logo component used in the sidebar header.  It renders a circular
 * emblem with the letter "E" (for Eslam) along with the application title.
 */
const Logo: React.FC = () => (
  <div className="flex items-center gap-3">
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 24,
        background: "rgba(212,175,55,.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "2px solid rgba(212,175,55,.5)",
      }}
    >
      <span className="text-brand-gold" style={{ fontWeight: 900 }}>
        E
      </span>
    </div>
    <h1 className="text-xl font-black">المحاسب الشخصي</h1>
  </div>
);

export default Logo;