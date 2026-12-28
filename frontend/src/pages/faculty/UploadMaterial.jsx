import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import FormField from "../../components/common/FormField";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { getMaterials, uploadMaterial, deleteMaterial } from "../../api/materials";
import { useToast } from "../../components/common/Toast";

const TYPES = [
  { value: "pdf", label: "PDF" },
  { value: "doc", label: "Document" },
  { value: "ppt", label: "Presentation" },
  { value: "image", label: "Image" },
  { value: "link", label: "External link" },
];

export default function UploadMaterial() {
  const { showToast } = useToast();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    type: "pdf",
    externalLink: "",
  });
  const [file, setFile] = useState(null);

  const load = () =>
    getMaterials()
      .then((data) => setMaterials(data.materials))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("description", form.description);
      fd.append("category", form.category || "General");
      fd.append("type", form.type);
      if (form.type === "link") {
        fd.append("externalLink", form.externalLink);
      } else if (file) {
        fd.append("file", file);
      } else {
        throw new Error("Please choose a file to upload");
      }

      await uploadMaterial(fd);
      showToast("Material uploaded");
      setForm({ title: "", description: "", category: "", type: "pdf", externalLink: "" });
      setFile(null);
      e.target.reset();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteMaterial(id);
      setMaterials((prev) => prev.filter((m) => m._id !== id));
      showToast("Material deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Study Materials"
        description="Upload PDFs, documents, images, or add external links for students."
      />

      <form
        onSubmit={onSubmit}
        className="mb-8 space-y-4 rounded-xl border border-slate-200 bg-white p-5"
      >
        <ErrorMessage message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Title" name="title" value={form.title} onChange={onChange} required />
          <FormField label="Category" name="category" value={form.category} onChange={onChange} placeholder="General" />
        </div>
        <FormField
          label="Description"
          name="description"
          value={form.description}
          onChange={onChange}
        />

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Type</span>
          <select
            name="type"
            value={form.type}
            onChange={onChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        {form.type === "link" ? (
          <FormField
            label="External link"
            name="externalLink"
            value={form.externalLink}
            onChange={onChange}
            placeholder="https://..."
            required
          />
        ) : (
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">File</span>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-sm text-slate-600"
            />
          </label>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "Uploading..." : "Upload"}
        </button>
      </form>

      {loading ? (
        <Loader />
      ) : materials.length === 0 ? (
        <EmptyState title="No materials uploaded yet" description="Your uploads will appear here." />
      ) : (
        <ul className="space-y-2">
          {materials.map((m) => (
            <li
              key={m._id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">{m.title}</p>
                <p className="text-xs text-slate-400">
                  {m.category} • {m.type}
                </p>
              </div>
              <button
                onClick={() => onDelete(m._id)}
                className="text-sm font-medium text-red-600 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
