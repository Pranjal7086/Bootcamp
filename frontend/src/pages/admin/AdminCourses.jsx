import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";
import { getAllCourses } from "../../api/courses";

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllCourses()
      .then((data) => setCourses(data.courses))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader
        title="Courses"
        description="Every course currently running, across all faculty, side by side."
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Courses appear here once a faculty member creates one."
        />
      ) : (
        <ul className="space-y-2">
          {courses.map((c) => (
            <li
              key={c._id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">
                  {c.name}
                  {!c.isActive && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500">
                      Inactive
                    </span>
                  )}
                </p>
                {c.description && <p className="text-xs text-slate-500">{c.description}</p>}
                <p className="text-xs text-slate-400">
                  Run by {c.faculty?.name ?? "—"} ({c.faculty?.email ?? "—"})
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
