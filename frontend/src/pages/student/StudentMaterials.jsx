import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";

// Phase 4 will fetch real materials from GET /api/materials and
// group them by category.
export default function StudentMaterials() {
  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader
        title="Study Materials"
        description="PDFs, documents, images, and links shared by faculty."
      />
      <EmptyState
        title="No study materials yet"
        description="Materials uploaded by faculty will appear here, organized by category."
      />
    </DashboardLayout>
  );
}
