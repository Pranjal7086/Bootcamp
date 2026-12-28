import Sidebar from "./Sidebar";

export default function DashboardLayout({ title, items, children }) {
  return (
    <div className="flex min-h-[calc(100svh-57px)] flex-col md:flex-row">
      <Sidebar title={title} items={items} />
      <main className="flex-1 bg-gradient-to-b from-slate-50 to-white px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
