import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { adminSidebarItems } from "../../components/admin/AdminSidebarItems";

// Phase 3: create/revoke BootcampRegistrationCode documents that
// students need to register.
export default function RegistrationCodes() {
  return (
    <DashboardLayout title="Admin" items={adminSidebarItems}>
      <PageHeader
        title="Registration Codes"
        description="Manage the codes students need to register for the bootcamp."
        action={
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + New Code
          </button>
        }
      />
      <EmptyState
        title="No registration codes yet"
        description="Create a code to let students register for this bootcamp."
      />
    </DashboardLayout>
  );
}
