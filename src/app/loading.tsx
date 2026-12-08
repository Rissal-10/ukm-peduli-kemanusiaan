export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-9 bg-nav" />
      <div className="border-b border-neutral-200 bg-white">
        <div className="site-container flex h-20 items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded bg-brand-100" />
          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-brand-100" />
            <div className="h-3 w-44 animate-pulse rounded bg-brand-50" />
          </div>
        </div>
        <div className="h-9 border-t border-brand-100 bg-brand-50" />
        <div className="header-rainbow" />
      </div>
      <div className="site-container py-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="aspect-video w-full animate-pulse bg-brand-50" />
            <div className="h-6 w-3/4 animate-pulse bg-brand-50" />
            <div className="h-4 w-1/2 animate-pulse bg-brand-50" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <div className="h-24 w-full animate-pulse bg-brand-50" />
            <div className="h-24 w-full animate-pulse bg-brand-50" />
            <div className="h-24 w-full animate-pulse bg-brand-50" />
          </div>
        </div>
      </div>
    </div>
  );
}
