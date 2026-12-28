import { Link } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";

// Phase 4: list this faculty's quizzes with publish/unpublish toggle,
// linking to CreateQuiz for new ones and edit.
export default function ManageQuizzes() {
  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Quizzes"
        action={
          <Link
            to="/faculty/quizzes/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Create Quiz
          </Link>
        }
      />
      <EmptyState
        title="No quizzes created yet"
        description="Create your first quiz with MCQ, fill-in-the-blank, or matching questions."
      />
    </DashboardLayout>
  );
}
