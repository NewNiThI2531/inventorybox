import Link from "next/link";
import { LogoutButton } from "../../components/dashboard/logout-button";

const summaryCards = [
  {
    label: "Items",
    value: "24",
    detail: "5 items running low",
    accent: "bg-emerald-500",
  },
  {
    label: "Notes",
    value: "8",
    detail: "2 updated this week",
    accent: "bg-sky-500",
  },
  {
    label: "Expenses",
    value: "3,250",
    detail: "THB this month",
    accent: "bg-amber-500",
  },
  {
    label: "Bills",
    value: "4",
    detail: "2 unpaid",
    accent: "bg-rose-500",
  },
];

const quickLinks = [
  { label: "Items", href: "/items", description: "ของใช้ส่วนตัว" },
  { label: "Notes", href: "/notes", description: "โน้ตและบันทึก" },
  { label: "Expenses", href: "/expenses", description: "รายจ่ายประจำวัน" },
  { label: "Bills", href: "/bills", description: "บิลรายเดือน" },
];

const recentItems = [
  ["Facial cleanser", "Skincare", "เหลือ 1 ขวด"],
  ["Laundry detergent", "Home", "เหลือ 2 ถุง"],
  ["Notebook", "Work", "พร้อมใช้"],
];

const upcomingBills = [
  ["Internet", "1,099 THB", "Due 05 Jul"],
  ["Electricity", "820 THB", "Due 12 Jul"],
  ["iCloud", "35 THB", "Due 18 Jul"],
];

export default function DashboardPage() {
  return (
    <main className="min-h-svh bg-[#f6f7f9] text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        {/* Top navigation */}
        <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-950 text-sm font-black text-white">
              IB
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">
                InventoryBox
              </p>
              <p className="text-xs text-slate-500">Personal dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/settings"
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Settings
            </Link>
            <LogoutButton />
          </div>
        </header>

        {/* Page heading */}
        <section className="rounded-lg bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-6 lg:px-8 lg:py-8">
          <p className="text-sm font-medium text-emerald-300">
            วันนี้ใน InventoryBox
          </p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
                ภาพรวมของใช้ โน้ต รายจ่าย และบิลของคุณ
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                ตอนนี้ใช้ mock data ก่อน เพื่อจัดหน้าและ flow ให้ครบ
                แล้วค่อยเชื่อม Google Sheet / Drive ในขั้นถัดไป
              </p>
            </div>

            <Link
              href="/items"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-emerald-400 px-5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 sm:w-auto"
            >
              Add item
            </Link>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-500">
                  {card.label}
                </p>
                <span className={`size-2.5 rounded-full ${card.accent}`} />
              </div>
              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
                {card.value}
              </p>
              <p className="mt-2 text-sm text-slate-500">{card.detail}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* Main content */}
          <section className="grid gap-6">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">
                    Quick access
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    ไปยังหมวดที่ใช้บ่อย
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-lg border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    <p className="font-semibold text-slate-950">
                      {link.label}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {link.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">
                Recent items
              </h2>

              <div className="mt-4 divide-y divide-slate-100">
                {recentItems.map(([name, category, status]) => (
                  <div
                    key={name}
                    className="grid gap-2 py-4 sm:grid-cols-[1fr_140px_140px] sm:items-center"
                  >
                    <p className="font-medium text-slate-950">{name}</p>
                    <p className="text-sm text-slate-500">{category}</p>
                    <p className="text-sm font-medium text-slate-700">
                      {status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Side content */}
          <aside className="grid gap-6">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">
                Upcoming bills
              </h2>

              <div className="mt-4 grid gap-3">
                {upcomingBills.map(([name, amount, dueDate]) => (
                  <div
                    key={name}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">{name}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          {dueDate}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-slate-950">
                        {amount}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-sm font-bold text-emerald-900">
                Next step
              </p>
              <p className="mt-2 text-sm leading-6 text-emerald-800">
                หลังจาก dashboard นี้พร้อมแล้ว ขั้นต่อไปคือทำหน้า Items
                ให้เพิ่มและแสดงรายการจาก mock data ก่อน
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
