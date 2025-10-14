import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import Modal from "./Modal";
import { Trash2, PlusCircle } from "lucide-react";

/**
 * A modal dialog for managing groups.  Users can add a new group by name and
 * delete existing ones.  Validation ensures the name isn't empty and
 * duplicates are prevented.  The `useData` context encapsulates the CRUD
 * operations and handles persistence via Supabase.
 */
const ManageGroupsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { groups, addGroup, deleteGroup, importStudents } = useData();
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  // State for CSV import feedback
  const [importResult, setImportResult] = useState<null | { success: number; errors: number }>(null);
  const [importLoading, setImportLoading] = useState(false);

  const handleAdd = async () => {
    setError("");
    if (!newName.trim()) return setError("اسم المجموعة مينفعش يبقى فاضي.");
    const ok = await addGroup(newName);
    if (!ok) setError("اسم المجموعة ده موجود قبل كده.");
    else setNewName("");
  };

  /**
   * Parse a CSV file selected by the user.  Expect columns: name, group_name, phone.
   * Lines beginning with # are ignored.  Uses DataContext.importStudents to upsert
   * each row.  Displays the number of successfully imported rows and errors.
   */
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportLoading(true);
    setImportResult(null);
    const text = await file.text();
    const rows = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("#"));
    const parsed: { name: string; group_name: string; phone: string }[] = [];
    for (const line of rows) {
      const [name, group, phone] = line.split(/,|;|\t/).map((c) => c.trim());
      if (name && group && phone) parsed.push({ name, group_name: group, phone });
    }
    const result = await importStudents(parsed);
    setImportResult(result);
    setImportLoading(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="إدارة المجموعات">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-brand-light mb-2">
            إضافة مجموعة جديدة
          </h3>
          <div className="flex gap-2">
            <input
              className="w-full bg-brand-blue border border-brand-secondary rounded-lg p-3 text-brand-light"
              placeholder="اكتب اسم المجموعة..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button
              onClick={handleAdd}
              className="bg-brand-gold text-brand-blue font-bold p-3 rounded-lg flex items-center gap-2"
            >
              <PlusCircle size={20} />
            </button>
          </div>
          {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
        </div>
        <div className="pt-4 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-brand-light mb-2">
              المجموعات الحالية
            </h3>
            <div
              className="space-y-2"
              style={{ maxHeight: 240, overflowY: "auto", paddingRight: 8 }}
            >
              {groups.map((g) => (
                <div
                  key={g.id}
                  className="flex justify-between items-center bg-brand-blue p-3 rounded-lg"
                >
                  <span className="text-brand-light">{g.name}</span>
                  <button
                    onClick={() => deleteGroup(g.id)}
                    className="text-red-400"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          {/* CSV import section */}
          <div>
            <h3 className="text-lg font-bold text-brand-light mb-2">استيراد الطلاب من ملف CSV</h3>
            <p className="text-brand-secondary text-sm mb-2">
              اختر ملفاً يحتوي على الأعمدة: name, group_name, phoneNumber.  مفصولة بفواصل أو علامات تبويب.
            </p>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleImport}
              className="text-brand-light"
            />
            {importLoading && (
              <p className="mt-2 text-brand-secondary">جاري الاستيراد...</p>
            )}
            {importResult && (
              <p className="mt-2 text-brand-secondary">
                تم استيراد {importResult.success} طالب. عدد الأخطاء: {importResult.errors}
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ManageGroupsModal;