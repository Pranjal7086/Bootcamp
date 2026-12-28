import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";

// Phase 4: table of student quiz submissions, filterable by quiz
// (GET /api/results?quizId=...).
export default function StudentResultsOverview() {
  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Student Results"
        description="Quiz performance across all your students."
      />
      <EmptyState
        title="No quiz results yet"
        description="Once students attempt your quizzes, results will show up here."
      />
    </DashboardLayout>
  );
}
