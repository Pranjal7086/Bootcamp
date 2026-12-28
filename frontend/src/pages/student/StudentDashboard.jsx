import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { useAuth } from "../../context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader
        title={`Welcome back${user?.name ? ", " + user.name.split(" ")[0] : ""}`}
        description="Here's what's new in the bootcamp."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Study materials" value="--" />
        <StatCard label="Open quizzes" value="--" />
        <StatCard label="Avg. quiz score" value="--" />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Recent announcements
        </h2>
        <EmptyState
          title="No announcements yet"
          description="Faculty announcements will show up here once they're published."
        />
      </div>
    </DashboardLayout>
  );
}
