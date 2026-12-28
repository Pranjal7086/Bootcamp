import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";

// Phase 4: quiz builder — add/remove questions of type mcq /
// fill-in-the-blank / matching, set correct answers, save as draft or
// publish (POST /api/quizzes).
export default function CreateQuiz() {
  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Create Quiz"
        description="Add multiple choice, fill-in-the-blank, or matching questions."
      />
      <EmptyState
        title="Quiz builder goes here"
        description="The question builder will be implemented in Phase 4."
      />
    </DashboardLayout>
  );
}
