export default function Loading() {
  return (
    <main className="app-page">
      <div className="grid min-h-svh place-items-center px-4 py-10">
        <section
          aria-label="Loading InventoryBox"
          className="app-panel relative w-full max-w-md overflow-hidden rounded-xl px-6 py-8 text-center sm:px-8"
        >
          <div className="relative mx-auto grid size-24 place-items-center rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-soft)]">
            <svg
              viewBox="0 0 120 120"
              role="img"
              aria-hidden="true"
              className="size-20 text-[#0C2C5B]"
            >
              <path
                className="loading-draw loading-draw-box"
                d="M33 42 L60 28 L87 42 L60 56 Z"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="6"
              />
              <path
                className="loading-draw loading-draw-box"
                d="M33 42 V76 L60 92 L87 76 V42"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="6"
              />
              <path
                className="loading-draw loading-draw-accent"
                d="M60 56 V92"
                fill="none"
                stroke="#3381B1"
                strokeLinecap="round"
                strokeWidth="6"
              />
              <path
                className="loading-draw loading-draw-check"
                d="M40 66 L53 78 L82 49"
                fill="none"
                stroke="#F3BC3C"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="7"
              />
            </svg>
          </div>

          <div className="relative mt-6">
            <p className="text-base font-bold text-[var(--app-text)]">
              Loading InventoryBox
            </p>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              Preparing your dashboard
            </p>
          </div>

          <div className="relative mx-auto mt-6 flex w-fit items-center gap-2">
            {[0, 1, 2].map((item) => (
              <span
                key={item}
                className="loading-dot block size-2 rounded-full bg-[var(--app-primary)]"
                style={{ animationDelay: `${item * 140}ms` }}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
