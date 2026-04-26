const BLOCK = "bg-[var(--bg-3)]";

export function EventCardSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden">
      <div className={`h-44 ${BLOCK}`} />
      <div className="flex flex-col gap-2 p-4">
        <div className={`h-3 w-1/3 rounded ${BLOCK}`} />
        <div className={`h-5 w-3/4 rounded ${BLOCK}`} />
        <div className={`h-3 w-1/2 rounded ${BLOCK}`} />
        <div className="mt-2 flex justify-between">
          <div className={`h-4 w-1/4 rounded ${BLOCK}`} />
          <div className={`h-4 w-1/5 rounded ${BLOCK}`} />
        </div>
      </div>
    </div>
  );
}

export function SeatMapSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`h-12 w-24 rounded ${BLOCK}`} />
        ))}
      </div>
      <div className={`mx-auto h-1.5 w-full max-w-xs ${BLOCK}`} />
      <div className="flex flex-col gap-2">
        {[1, 2, 3, 4, 5, 6].map((row) => (
          <div key={row} className="flex gap-1.5">
            <div className={`h-6 w-4 rounded ${BLOCK}`} />
            {Array.from({ length: 12 }).map((_, col) => (
              <div key={col} className={`h-6 w-6 rounded ${BLOCK}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TicketSkeleton() {
  return (
    <div className="card flex animate-pulse flex-col overflow-hidden sm:flex-row">
      <div className={`h-36 w-full sm:h-auto sm:w-48 shrink-0 ${BLOCK}`} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className={`h-4 w-16 rounded ${BLOCK}`} />
        <div className={`h-5 w-3/4 rounded ${BLOCK}`} />
        <div className={`h-3 w-1/2 rounded ${BLOCK}`} />
        <div className="mt-4 flex gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-1">
              <div className={`h-2 w-10 rounded ${BLOCK}`} />
              <div className={`h-4 w-14 rounded ${BLOCK}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-8">
      <div className="card p-6">
        <div className={`mb-5 h-4 w-40 rounded ${BLOCK}`} />
        <div className="grid grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className={`h-3 w-20 rounded ${BLOCK}`} />
              <div className={`h-10 rounded ${BLOCK}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TextSkeleton({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`flex animate-pulse flex-col gap-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`h-4 rounded ${BLOCK}`} style={{ width: i === lines - 1 ? "60%" : "100%" }} />
      ))}
    </div>
  );
}
