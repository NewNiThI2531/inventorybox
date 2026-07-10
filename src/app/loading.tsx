export default function Loading() {
  return (
    <main className="app-page">
      <div className="app-shell">
        <div className="app-panel rounded-2xl p-5">
          <div className="h-10 w-40 animate-pulse rounded-xl bg-[var(--app-surface-muted)]" />
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-soft)]"
              />
            ))}
          </div>
          <div className="mt-5 h-48 animate-pulse rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-soft)]" />
        </div>
      </div>
    </main>
  );
}
