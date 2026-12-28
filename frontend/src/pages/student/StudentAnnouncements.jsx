import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";

export default function StudentAnnouncements() {
  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader title="Announcements" />
      <EmptyState
        title="No announcements yet"
        description="Published announcements from faculty will show up here."
      />
    </DashboardLayout>
  );
}
