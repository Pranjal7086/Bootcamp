import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";

// Phase 4: list published quizzes (GET /api/quizzes), each linking to
// /student/quizzes/:id to attempt it.
export default function StudentQuizzes() {
  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader
        title="Quizzes"
        description="Quizzes published by faculty that you can attempt."
      />
      <EmptyState
        title="No quizzes available right now"
        description="Check back once faculty publish a quiz."
      />
    </DashboardLayout>
  );
}
