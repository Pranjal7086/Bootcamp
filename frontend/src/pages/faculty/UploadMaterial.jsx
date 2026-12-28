import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";

// Phase 4: upload form (title, category, type, file-or-link) posting to
// /api/materials, backed by Cloudinary/S3 storage, plus a list of this
// faculty's uploaded materials with delete.
export default function UploadMaterial() {
  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Study Materials"
        description="Upload PDFs, documents, images, or add external links for students."
      />
      <EmptyState
        title="No materials uploaded yet"
        description="The upload form will be wired up in Phase 4."
      />
    </DashboardLayout>
  );
}
