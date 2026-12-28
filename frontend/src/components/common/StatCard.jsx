export default function StatCard({ label, value, icon }) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="absolute inset-y-0 left-0 w-1 bg-indigo-500" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            {label}
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
        </div>
        {icon && (
          <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
