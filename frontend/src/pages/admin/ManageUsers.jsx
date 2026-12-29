import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";
import { getUsers, deleteUserProfile } from "../../api/admin";
import { useToast } from "../../components/common/Toast";
import { AvatarBadge } from "../../components/common/AvatarCatalog";

export default function ManageUsers() {
  const { showToast } = useToast();
  const [role, setRole] = useState("student");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = (r) => {
    setLoading(true);
    getUsers(r)
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setError("");
    setConfirmId(null);
    load(role);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const onDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteUserProfile(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setConfirmId(null);
      showToast(`${role === "faculty" ? "Faculty" : "Student"} profile deleted`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader
        title="Manage Users"
        description="View and remove student or faculty profiles. This can't be undone."
      />

      <div className="mb-5 inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {["student", "faculty"].map((r) => (
          <button
            key={r}
            onClick={() => setRole(r)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
              role === r
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {r}s
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : users.length === 0 ? (
        <EmptyState
          title={`No ${role}s yet`}
          description={
            role === "student"
              ? "Registered students will appear here."
              : "Approved faculty members will appear here."
          }
        />
      ) : (
        <ul className="space-y-2">
          {users.map((u) => (
            <li
              key={u._id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <AvatarBadge avatar={u.avatar} role={u.role} size="h-9 w-9" />
                <div>
                  <p className="font-medium text-slate-800">{u.name}</p>
                  <p className="text-xs text-slate-400">
                    {u.email}
                    {u.course?.name ? ` · ${u.course.name}` : ""}
                  </p>
                </div>
              </div>

              {confirmId === u._id ? (
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-medium text-red-600">
                    Delete this profile?
                  </span>
                  <button
                    onClick={() => onDelete(u._id)}
                    disabled={deletingId === u._id}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {deletingId === u._id ? "Deleting..." : "Yes, delete"}
                  </button>
                  <button
                    onClick={() => setConfirmId(null)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmId(u._id)}
                  className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
