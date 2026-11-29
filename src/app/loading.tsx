// src/app/loading.tsx
export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-44 rounded-2xl bg-slate-200" />
      <div className="h-16 rounded-xl bg-slate-200" />
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-64 rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}