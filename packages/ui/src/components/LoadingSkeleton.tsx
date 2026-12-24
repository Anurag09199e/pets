import { cn } from '../utils/cn';

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-xl bg-pw-subtle', className)}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-pw-border bg-white p-4">
      <LoadingSkeleton className="h-44 w-full rounded-xl" />
      <LoadingSkeleton className="h-3 w-20" />
      <LoadingSkeleton className="h-4 w-full" />
      <LoadingSkeleton className="h-4 w-2/3" />
      <div className="flex items-center justify-between pt-2">
        <LoadingSkeleton className="h-5 w-16" />
        <LoadingSkeleton className="h-7 w-24 rounded-full" />
      </div>
    </div>
  );
}
