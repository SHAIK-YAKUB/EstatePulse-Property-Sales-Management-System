export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-card h-32 animate-pulse rounded-2xl p-5">
          <div className="h-3.5 w-24 rounded bg-white/10" />
          <div className="mt-4 h-7 w-32 rounded bg-white/15" />
          <div className="mt-3 h-3 w-20 rounded bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="glass-card overflow-hidden rounded-3xl p-5">
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex animate-pulse items-center gap-4 rounded-xl bg-white/[0.03] p-3">
            <div className="h-9 w-9 rounded-xl bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-1/3 rounded bg-white/10" />
              <div className="h-3 w-1/4 rounded bg-white/5" />
            </div>
            <div className="h-6 w-20 rounded-full bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
