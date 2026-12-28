import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";

// Phase 4: create/edit/delete announcements (CRUD against /api/announcements).
export default function FacultyAnnouncements() {
  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Announcements"
        action={
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + New Announcement
          </button>
        }
      />
      <EmptyState
        title="No announcements yet"
        description="Announcements you publish will be visible to all students."
      />
    </DashboardLayout>
  );
}
