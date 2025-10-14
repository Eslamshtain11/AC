import React, { useState } from "react";
import ManageGroupsModal from "@/components/ManageGroupsModal";

/**
 * A simple screen that wraps the group management modal.  Opening the
 * modal is controlled via local state.  The modal itself handles all
 * functionality and persistence.
 */
const ManageGroupsScreen: React.FC = () => {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen(true)}
        className="bg-brand-gold text-brand-blue font-bold p-3 rounded-lg"
      >
        إدارة المجموعات
      </button>
      <ManageGroupsModal isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default ManageGroupsScreen;