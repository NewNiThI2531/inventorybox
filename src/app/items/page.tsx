import Link from "next/link";

const items = [
  ["Facial cleanser", "Skincare", "1 bottle", "Low stock"],
  ["Laundry detergent", "Home", "2 packs", "Available"],
  ["Notebook", "Work", "3 pieces", "Available"],
  ["Vitamin C", "Health", "1 box", "Check expiry"],
];

export default function ItemsPage() {
  return (
    <main className="min-h-svh bg-[#f6f7f9] text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/dashboard" className="text-sm font-semibold text-emerald-700">
              Back to dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-bold text-slate-950">Items</h1>
            <p className="mt-2 text-sm text-slate-500">
              รายการของใช้ส่วนตัว ตอนนี้ใช้ mock data ก่อน
            </p>
          </div>

          <button className="h-11 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white">
            Add item
          </button>
        </header>

        <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-slate-100 p-4 text-xs font-semibold uppercase text-slate-500 sm:grid-cols-[1fr_150px_150px_150px]">
            <p>Name</p>
            <p>Category</p>
            <p>Quantity</p>
            <p>Status</p>
          </div>

          <div className="divide-y divide-slate-100">
            {items.map(([name, category, quantity, status]) => (
              <div
                key={name}
                className="grid gap-2 p-4 sm:grid-cols-[1fr_150px_150px_150px] sm:items-center"
              >
                <p className="font-semibold text-slate-950">{name}</p>
                <p className="text-sm text-slate-500">{category}</p>
                <p className="text-sm text-slate-700">{quantity}</p>
                <p className="text-sm font-medium text-slate-800">{status}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
