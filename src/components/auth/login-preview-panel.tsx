const previewStats = [
  ["Items", "24"],
  ["Notes", "8"],
  ["Bills", "4"],
];

export function LoginPreviewPanel() {
  return (
    <section className="hidden bg-slate-950 px-8 py-8 text-white lg:flex lg:flex-col lg:justify-between xl:px-10 xl:py-10">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-lg bg-emerald-400 text-lg font-black text-slate-950">
          IB
        </div>
        <div>
          <p className="text-sm font-semibold">InventoryBox</p>
          <p className="text-xs text-slate-400">Personal dashboard</p>
        </div>
      </div>

      {/* Main message */}
      <div className="max-w-xl">
        <p className="text-sm font-medium text-emerald-300">
          Private workspace
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight xl:text-5xl">
          จัดการของใช้ โน้ต รายจ่าย และบิลรายเดือนในที่เดียว
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
          หน้า dashboard ส่วนตัวสำหรับเปิดใช้งานออนไลน์จากที่ไหนก็ได้
          พร้อมพื้นที่เตรียมเชื่อม Google Sheet และ Drive ในขั้นต่อไป
        </p>
      </div>

      {/* Small dashboard preview */}
      <div className="grid grid-cols-3 gap-3">
        {previewStats.map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-white/10 bg-white/5 p-4"
          >
            <p className="text-xs text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
