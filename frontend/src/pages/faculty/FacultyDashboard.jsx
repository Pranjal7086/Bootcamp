import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { useAuth } from "../../context/AuthContext";

export default function FacultyDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title={`Welcome${user?.name ? ", " + user.name.split(" ")[0] : ""}`}
        description="Overview of your bootcamp content."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registered students" value="--" />
        <StatCard label="Uploaded resources" value="--" />
        <StatCard label="Published quizzes" value="--" />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">
          Recent quiz submissions
        </h2>
        <EmptyState
          title="No submissions yet"
          description="Student quiz submissions will show up here as they come in."
        />
      </div>
    </DashboardLayout>
  );
}
