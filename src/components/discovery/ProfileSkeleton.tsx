export default function ProfileSkeleton() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 w-48 bg-slate-200 rounded-none border-b border-slate-100 pb-3" />

      {/* Main Container Skeleton */}
      <div className="bg-white border border-slate-200 p-8 sm:p-14 space-y-8">
        {/* Series Banner Skeleton */}
        <div className="h-3 w-36 bg-slate-200 rounded-none border-b border-slate-100 pb-3" />

        {/* Title Skeleton */}
        <div className="space-y-3">
          <div className="h-8 w-3/4 bg-slate-200 rounded-none" />
          <div className="h-4 w-1/3 bg-slate-100 rounded-none" />
        </div>

        {/* Attributes Table Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-y border-slate-200 py-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="h-2.5 w-20 bg-slate-200 rounded-none" />
              <div className="h-4 w-32 bg-slate-100 rounded-none" />
            </div>
          ))}
        </div>

        {/* Abstract Skeleton */}
        <div className="space-y-3">
          <div className="h-3 w-20 bg-slate-200 rounded-none" />
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full bg-slate-100 rounded-none" />
            <div className="h-3.5 w-full bg-slate-100 rounded-none" />
            <div className="h-3.5 w-4/5 bg-slate-100 rounded-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
