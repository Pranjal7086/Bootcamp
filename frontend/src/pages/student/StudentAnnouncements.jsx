import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { getAnnouncements } from "../../api/announcements";

export default function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAnnouncements()
      .then((data) => setAnnouncements(data.announcements))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader title="Announcements" />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : announcements.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          description="Published announcements from faculty will show up here."
        />
      ) : (
        <ul className="space-y-3">
          {announcements.map((a) => (
            <li
              key={a._id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">{a.title}</p>
                <p className="shrink-0 text-xs text-slate-400">
                  {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
              <p className="mt-1 text-sm text-slate-600">{a.body}</p>
              {a.createdBy?.name && (
                <p className="mt-2 text-xs text-slate-400">
                  — {a.createdBy.name}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
