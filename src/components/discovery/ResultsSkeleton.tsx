export default function ResultsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      {/* Top Search Bar Skeleton */}
      <div className="h-12 w-full bg-slate-200 rounded-none border border-slate-300" />

      {/* Main Grid: Filters + Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Filters Skeleton (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="h-4 w-24 bg-slate-200 rounded-none" />
          <div className="h-48 w-full bg-slate-100 rounded-none border border-slate-200" />
          <div className="h-32 w-full bg-slate-100 rounded-none border border-slate-200" />
        </div>

        {/* Right Cards Roster Skeleton (9 Cols) */}
        <div className="lg:col-span-9 space-y-4">
          <div className="h-4 w-40 bg-slate-200 rounded-none" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-slate-200 p-6 space-y-3">
              <div className="h-5 w-3/4 bg-slate-200 rounded-none" />
              <div className="h-3 w-1/4 bg-slate-100 rounded-none" />
              <div className="h-12 w-full bg-slate-50 rounded-none" />
              <div className="h-3 w-1/2 bg-slate-100 rounded-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
