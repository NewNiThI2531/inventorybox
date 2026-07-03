import { BackToDashboardLink } from "../../components/layout/back-to-dashboard-link";
import { RunningManager } from "../../components/running/running-manager";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import { mockRunningRecords } from "../../data/mock-running";

export default function RunningPage() {
  return (
    <main className="app-page">
      <div className="app-shell">
        <header className="app-page-header flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <BackToDashboardLink />
            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              Running
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              บันทึกผลวิ่ง ดูรายปี รายเดือน รายวัน และสรุประยะทางรวม
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <div className="app-status-pill rounded-xl px-4 py-3 text-sm font-semibold">
              Mock mode
            </div>
          </div>
        </header>

        <RunningManager initialRecords={mockRunningRecords} />
      </div>
    </main>
  );
}
