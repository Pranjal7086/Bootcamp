import { useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { useAuth } from "../../context/AuthContext";
import { updateAvatar } from "../../api/auth";
import { FACULTY_AVATAR_OPTIONS, AvatarIcon, AvatarBadge } from "../../components/common/AvatarCatalog";
import { useToast } from "../../components/common/Toast";

export default function MyAvatar() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(null);

  const currentKey = user?.avatar || "balaram";

  const choose = async (key) => {
    if (key === currentKey || saving) return;
    setSaving(key);
    try {
      const data = await updateAvatar(key);
      setUser(data.user);
      showToast("Avatar updated");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(null);
    }
  };

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="My Avatar"
        description="Pick the figure that represents you across the bootcamp portal."
      />

      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <AvatarBadge avatar={currentKey} role="faculty" size="h-16 w-16" />
        <div>
          <p className="text-sm font-semibold text-slate-800">
            {FACULTY_AVATAR_OPTIONS.find((o) => o.key === currentKey)?.label}
          </p>
          <p className="text-xs text-slate-400">Your current avatar</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {FACULTY_AVATAR_OPTIONS.map((opt) => {
          const active = currentKey === opt.key;
          return (
            <button
              key={opt.key}
              onClick={() => choose(opt.key)}
              disabled={saving !== null}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors ${
                active
                  ? "border-indigo-300 bg-indigo-50"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
                <AvatarIcon avatar={opt.key} role="faculty" className="h-full w-full" />
              </span>
              <span className="text-sm font-medium text-slate-700">
                {saving === opt.key ? "Saving..." : opt.label}
              </span>
              {active && (
                <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-indigo-600">
                  Selected
                </span>
              )}
            </button>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
