import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { getAnnouncements } from "../../api/announcements";
import { RoleBadge, DevoteeIcon } from "../../components/common/AnnouncementMeta";
import { AvatarBadge } from "../../components/common/AvatarCatalog";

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
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {a.createdBy?.role !== "admin" && (
                  <AvatarBadge avatar={a.createdBy?.avatar} role={a.createdBy?.role} size="h-6 w-6" />
                )}
                <RoleBadge role={a.createdBy?.role} />
                {a.createdBy?.name && (
                  <span className="text-xs text-slate-400">
                    {a.createdBy.name}
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-indigo-700">
                  <DevoteeIcon className="h-3.5 w-3.5" />
                  For Students
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
