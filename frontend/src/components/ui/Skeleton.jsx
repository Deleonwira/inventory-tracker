export function Skeleton({ className = '', width, height }) {
  return <div className={`animate-pulse bg-[#e8e8ed] rounded-lg ${className}`} style={{ width, height, minHeight: height || 16 }} />;
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="w-full">
      <div className="flex gap-4 mb-4">
        {Array.from({ length: cols }).map((_, i) => <Skeleton key={i} className="flex-1" height={16} />)}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 mb-3">
          {Array.from({ length: cols }).map((_, c) => <Skeleton key={c} className="flex-1" height={14} />)}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-black/5 p-5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)]">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <Skeleton width={100} height={14} />
          <Skeleton width={60} height={28} />
          <Skeleton width={80} height={12} />
        </div>
        <Skeleton width={44} height={44} className="rounded-lg" />
      </div>
    </div>
  );
}
