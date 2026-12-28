import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";

export default function AdminDashboard() {
  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader
        title="Admin Overview"
        description="Platform-wide status at a glance."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registered students" value="--" />
        <StatCard label="Pending faculty approvals" value="--" />
        <StatCard label="Active registration codes" value="--" />
      </div>
    </DashboardLayout>
  );
}
