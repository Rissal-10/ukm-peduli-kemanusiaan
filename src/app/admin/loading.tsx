export default function AdminLoading() {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <div className="min-h-screen w-64 shrink-0 bg-nav" />
      <div className="flex-1">
        <div className="h-16 bg-white shadow" />
        <div className="container mx-auto space-y-6 px-6 py-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="h-24 animate-pulse rounded-lg bg-white shadow" />
            <div className="h-24 animate-pulse rounded-lg bg-white shadow" />
            <div className="h-24 animate-pulse rounded-lg bg-white shadow" />
            <div className="h-24 animate-pulse rounded-lg bg-white shadow" />
          </div>
          <div className="h-64 animate-pulse rounded-lg bg-white shadow" />
        </div>
      </div>
    </div>
  );
}
