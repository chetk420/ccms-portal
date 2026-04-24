export default function LoadingSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {[...Array(4)].map((_, index) => (
        <div
          key={index}
          className="h-32 animate-pulse rounded-[2rem] border border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-900/70"
        />
      ))}
    </div>
  );
}
