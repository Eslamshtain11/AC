import React from "react";
import { X } from "lucide-react";

/**
 * A reusable modal component.  It uses a portal-like overlay that covers the
 * viewport and centers a panel.  The `onClose` handler is called when the
 * backdrop or close button is clicked.  The modal is hidden entirely when
 * `isOpen` is false.
 */
const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0"
      style={{
        background: "rgba(0,0,0,.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        className="bg-brand-blue rounded-xl shadow-2xl p-6 w-full max-w-lg border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-brand-gold">{title}</h2>
          <button onClick={onClose} className="text-brand-secondary">
            <X size={28} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;