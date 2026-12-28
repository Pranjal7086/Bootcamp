import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";

// Phase 3: list users with role "faculty" and isApproved: false
// (GET /api/admin/faculty/pending), with Approve / Reject actions
// (PATCH /api/admin/faculty/:id/approve|reject).
export default function FacultyApprovals() {
  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader
        title="Faculty Approvals"
        description="Review faculty registration requests before they can log in."
      />
      <EmptyState
        title="No pending faculty requests"
        description="New faculty registrations will appear here for approval."
      />
    </DashboardLayout>
  );
}
