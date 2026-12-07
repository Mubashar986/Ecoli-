export default function RootLoading() {
  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col">
      <div className="h-14 border-b border-white/[0.07] px-6 flex items-center justify-between">
        <div className="w-24 h-5 rounded-lg bg-white/[0.06] animate-pulse" />
        <div className="flex items-center gap-3">
          <div className="w-28 h-7 rounded-lg bg-white/[0.05] animate-pulse" />
          <div className="w-20 h-7 rounded-lg bg-white/[0.05] animate-pulse" />
        </div>
      </div>
      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="w-64 h-8 rounded-xl bg-white/[0.07] animate-pulse" />
        <div className="w-96 max-w-full h-4 rounded-lg bg-white/[0.04] animate-pulse" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white/[0.04] border border-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
