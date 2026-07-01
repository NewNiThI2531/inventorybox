import Link from "next/link";

export default function ExpensesPage() {
  return (
    <main className="min-h-svh bg-[#f6f7f9] px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold text-emerald-700">
          Back to dashboard
        </Link>
        <h1 className="mt-3 text-3xl font-bold">Expenses</h1>
        <p className="mt-2 text-sm text-slate-500">
          หน้านี้จะใช้บันทึกรายจ่ายและใบเสร็จ ขั้นต่อไปค่อยต่อ mock data
        </p>
      </section>
    </main>
  );
}
