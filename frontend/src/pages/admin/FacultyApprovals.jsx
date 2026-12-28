import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";
import { getPendingFaculty, approveFaculty, rejectFaculty } from "../../api/admin";
import { useToast } from "../../components/common/Toast";

export default function FacultyApprovals() {
  const { showToast } = useToast();
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPendingFaculty()
      .then((data) => setFaculty(data.faculty))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const onApprove = async (id) => {
    try {
      await approveFaculty(id);
      setFaculty((prev) => prev.filter((f) => f._id !== id));
      showToast("Faculty approved");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const onReject = async (id) => {
    try {
      await rejectFaculty(id);
      setFaculty((prev) => prev.filter((f) => f._id !== id));
      showToast("Faculty request rejected");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader
        title="Faculty Approvals"
        description="Review faculty registration requests before they can log in."
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : faculty.length === 0 ? (
        <EmptyState
          title="No pending faculty requests"
          description="New faculty registrations will appear here for approval."
        />
      ) : (
        <ul className="space-y-2">
          {faculty.map((f) => (
            <li
              key={f._id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">{f.name}</p>
                <p className="text-xs text-slate-400">{f.email}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onApprove(f._id)}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => onReject(f._id)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
