export function MobileLoginHeader() {
  return (
    <header className="w-full max-w-md lg:hidden">
      {/* Compact brand block for small screens where the desktop preview is hidden. */}
      <div className="flex items-center gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-950 text-sm font-black text-white">
          IB
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-950">
            InventoryBox
          </p>
          <p className="truncate text-xs text-slate-500">
            Personal dashboard
          </p>
        </div>
      </div>

      <div className="mt-7">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Private workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-tight text-slate-950 sm:text-3xl">
          จัดการข้อมูลส่วนตัวในที่เดียว
        </h1>
      </div>
    </header>
  );
}
