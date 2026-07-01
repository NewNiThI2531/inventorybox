import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold text-slate-900">
            InventoryBox
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <a href="#features" className="text-slate-600 hover:text-slate-900">
              Features
            </a>
            <a href="#preview" className="text-slate-600 hover:text-slate-900">
              Preview
            </a>
            <Link
              href="/login"
              className="rounded-xl bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-3xl bg-white p-8 shadow-sm md:p-12">
          <p className="text-sm font-semibold text-blue-600">
            Personal Dashboard
          </p>

          <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-slate-900 md:text-6xl">
            จัดการของใช้ โน้ต ค่าใช้จ่าย และรายการต้องจ่ายในที่เดียว
          </h1>

          <p className="mt-6 max-w-2xl text-lg text-slate-600">
            InventoryBox คือเว็บส่วนตัวสำหรับบันทึกข้อมูลในชีวิตประจำวัน
            พร้อมหน้า Dashboard Preview ก่อนเข้าสู่ระบบ
            และระบบจัดการข้อมูลจริงหลัง Login
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/login"
              className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
            >
              Login to Dashboard
            </Link>

            <a
              href="#preview"
              className="rounded-xl border border-slate-300 px-5 py-3 font-medium text-slate-700 hover:bg-slate-100"
            >
              View Preview
            </a>
          </div>
        </div>

        <section id="preview" className="mt-10">
          <div className="mb-4">
            <p className="text-sm font-semibold text-blue-600">Demo Preview</p>
            <h2 className="text-2xl font-bold text-slate-900">
              Dashboard Preview
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">ของใช้ทั้งหมด</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">24</p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">โน้ตทั้งหมด</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">8</p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">ค่าใช้จ่ายเดือนนี้</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">3,250</p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">รายการต้องจ่าย</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">4</p>
            </div>
          </div>
        </section>

        <section id="features" className="mt-10 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">ของใช้ส่วนตัว</h3>
            <p className="mt-2 text-sm text-slate-600">
              บันทึกของใช้หมวดซักผ้า อาบน้ำ ดูแลผิว และของใช้ทั่วไป
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">โน้ต</h3>
            <p className="mt-2 text-sm text-slate-600">
              จดบันทึกโน้ต รายการต้องทำ และข้อมูลสำคัญ
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">ค่าใช้จ่าย</h3>
            <p className="mt-2 text-sm text-slate-600">
              ลงบันทึกรายจ่ายประจำวันและดูสรุปในแต่ละเดือน
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">รายการต้องจ่าย</h3>
            <p className="mt-2 text-sm text-slate-600">
              ติดตามบิลรายเดือน ค่าเน็ต ค่าไฟ ค่าน้ำ และ subscription
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}
