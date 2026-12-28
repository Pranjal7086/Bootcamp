import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";

export default function StudentResults() {
  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader title="My Results" description="Your quiz scores over time." />
      <EmptyState
        title="No quiz attempts yet"
        description="Once you attempt a quiz, your score will show up here."
      />
    </DashboardLayout>
  );
}
