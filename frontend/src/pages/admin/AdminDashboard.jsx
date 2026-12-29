import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";
import { getAdminStats } from "../../api/admin";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader title="Admin Overview" description="Platform-wide status at a glance." />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Registered students" value={stats.registeredStudents} />
          <StatCard label="Active courses" value={stats.activeCourses} />
          <StatCard label="Pending faculty approvals" value={stats.pendingFacultyApprovals} />
          <StatCard label="Active registration codes" value={stats.activeRegistrationCodes} />
        </div>
      )}
    </DashboardLayout>
  );
}
