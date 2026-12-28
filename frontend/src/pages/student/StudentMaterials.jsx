import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { getMaterials } from "../../api/materials";

const TYPE_LABEL = { pdf: "PDF", doc: "Document", ppt: "Presentation", image: "Image", link: "Link" };

export default function StudentMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMaterials()
      .then((data) => setMaterials(data.materials))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    return materials.reduce((acc, m) => {
      const key = m.category || "General";
      acc[key] = acc[key] || [];
      acc[key].push(m);
      return acc;
    }, {});
  }, [materials]);

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader
        title="Study Materials"
        description="PDFs, documents, images, and links shared by faculty."
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : materials.length === 0 ? (
        <EmptyState
          title="No study materials yet"
          description="Materials uploaded by faculty will appear here, organized by category."
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category}>
              <h2 className="mb-3 text-sm font-semibold text-slate-700">
                {category}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {items.map((m) => (
                  <li
                    key={m._id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-800">
                        {m.title}
                      </p>
                      <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                        {TYPE_LABEL[m.type] || m.type}
                      </span>
                    </div>
                    {m.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {m.description}
                      </p>
                    )}
                    <a
                      href={m.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline"
                    >
                      {m.type === "link" ? "Open link" : "Download"}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
