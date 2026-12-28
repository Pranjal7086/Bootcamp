import { useParams } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";

// Phase 4: fetch the quiz by id (GET /api/quizzes/:id), render MCQ /
// fill-in-the-blank / matching question types, collect answers, and
// POST /api/quizzes/:id/submit for auto-grading.
export default function QuizAttempt() {
  const { id } = useParams();

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader title="Attempt Quiz" description={`Quiz ID: ${id}`} />
      <EmptyState
        title="Quiz attempt UI goes here"
        description="Question rendering and submission will be wired up in Phase 4."
      />
    </DashboardLayout>
  );
}
