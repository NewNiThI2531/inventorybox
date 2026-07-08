"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { createRecord, fetchRecords } from "../../lib/client/api";
import type { RunningRecord } from "../../types/running";

type RunningManagerProps = {
  initialRecords: RunningRecord[];
};

type RunningFormState = {
  date: string;
  title: string;
  runType: RunningRecord["runType"];
  distanceKm: string;
  durationMinutes: string;
  zone: NonNullable<RunningRecord["zone"]>;
  route: string;
  note: string;
};

const initialFormState: RunningFormState = {
  date: "",
  title: "",
  runType: "easy",
  distanceKm: "",
  durationMinutes: "",
  zone: "zone2",
  route: "",
  note: "",
};

const runTypes: RunningRecord["runType"][] = [
  "easy",
  "long",
  "tempo",
  "interval",
  "recovery",
  "race",
];
const zones: NonNullable<RunningRecord["zone"]>[] = [
  "zone1",
  "zone2",
  "zone3",
  "zone4",
  "zone5",
];

export function RunningManager({ initialRecords }: RunningManagerProps) {
  const [records, setRecords] = useState(initialRecords);
  const [form, setForm] = useState(initialFormState);
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedDate, setSelectedDate] = useState("All");
  const [viewMode, setViewMode] = useState<"year" | "month" | "day">("year");
  const [imagePreview, setImagePreview] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<RunningRecord>("/api/running")
      .then((response) => {
        if (isMounted) {
          setRecords(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const years = useMemo(
    () =>
      Array.from(new Set(records.map((record) => record.date.slice(0, 4))))
        .sort()
        .reverse(),
    [records]
  );

  const yearRecords = useMemo(
    () => records.filter((record) => record.date.startsWith(selectedYear)),
    [records, selectedYear]
  );

  const months = useMemo(
    () =>
      Array.from(new Set(yearRecords.map((record) => record.date.slice(5, 7))))
        .sort()
        .map((month) => ({
          value: month,
          label: new Intl.DateTimeFormat("en", { month: "short" }).format(
            new Date(`${selectedYear}-${month}-01`)
          ),
        })),
    [selectedYear, yearRecords]
  );

  const dates = useMemo(
    () =>
      Array.from(
        new Set(
          yearRecords
            .filter(
              (record) =>
                selectedMonth === "All" || record.date.slice(5, 7) === selectedMonth
            )
            .map((record) => record.date)
        )
      ).sort(),
    [selectedMonth, yearRecords]
  );

  const visibleRecords = useMemo(() => {
    if (viewMode === "day" && selectedDate !== "All") {
      return yearRecords.filter((record) => record.date === selectedDate);
    }

    if (viewMode !== "year" && selectedMonth !== "All") {
      return yearRecords.filter(
        (record) => record.date.slice(5, 7) === selectedMonth
      );
    }

    return yearRecords;
  }, [selectedDate, selectedMonth, viewMode, yearRecords]);

  const summary = useMemo(() => buildSummary(yearRecords), [yearRecords]);
  const visibleSummary = useMemo(
    () => buildSummary(visibleRecords),
    [visibleRecords]
  );

  const monthlyTotals = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => {
        const month = String(index + 1).padStart(2, "0");
        const distance = yearRecords
          .filter((record) => record.date.slice(5, 7) === month)
          .reduce((sum, record) => sum + record.distanceKm, 0);

        return {
          month,
          label: new Intl.DateTimeFormat("en", { month: "short" }).format(
            new Date(`${selectedYear}-${month}-01`)
          ),
          distance,
        };
      }),
    [selectedYear, yearRecords]
  );

  const mobileMonthWindow = useMemo(() => {
    const today = new Date();
    const currentYear = String(today.getFullYear());
    const baseMonth =
      selectedMonth !== "All"
        ? Number(selectedMonth)
        : selectedYear === currentYear
          ? today.getMonth() + 1
          : Number(months[0]?.value ?? "01");

    return new Set(
      [baseMonth - 1, baseMonth, baseMonth + 1]
        .filter((month) => month >= 1 && month <= 12)
        .map((month) => String(month).padStart(2, "0"))
    );
  }, [months, selectedMonth, selectedYear]);

  function updateForm(field: keyof RunningFormState, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setImagePreview("");
      return;
    }

    setImagePreview(URL.createObjectURL(file));
  }

  function handleMockImageExtract() {
    setForm((currentForm) => ({
      ...currentForm,
      title: currentForm.title || "Image imported run",
      distanceKm: currentForm.distanceKm || "5.0",
      durationMinutes: currentForm.durationMinutes || "35",
      runType: "easy",
      zone: "zone2",
      note: currentForm.note || "Extracted from running screenshot",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      const distanceKm = Number(form.distanceKm) || 0;
      const durationMinutes = Number(form.durationMinutes) || 0;
      const now = new Date().toISOString();

      const newRecord: RunningRecord = {
        id: `run-${Date.now()}`,
        date: form.date,
        title: form.title.trim(),
        runType: form.runType,
        distanceKm,
        durationMinutes,
        pace: calculatePace(distanceKm, durationMinutes),
        zone: form.zone,
        route: form.route.trim() || undefined,
        note: form.note.trim() || undefined,
        created_at: now,
        updated_at: now,
      };

      const created = await createRecord<RunningRecord>(
        "/api/running",
        newRecord
      );

      setRecords((currentRecords) =>
        [created.data, ...currentRecords].sort((a, b) =>
          b.date.localeCompare(a.date)
        )
      );
      setSelectedYear(form.date.slice(0, 4));
      setSelectedMonth(form.date.slice(5, 7));
      setSelectedDate(form.date);
      setViewMode("day");
      setForm(initialFormState);
      setImagePreview("");
      setIsFormOpen(false);
    } catch {
      setErrorMessage("บันทึกผลวิ่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <aside className="grid gap-6">
        <section className="rounded-lg border border-slate-200 bg-[#0C2C5B] p-5 text-white shadow-sm">
          <p className="text-sm font-medium text-[#F3BC3C]">
            {selectedYear} dashboard
          </p>
          <p className="mt-3 text-4xl font-bold">
            {summary.totalDistance.toFixed(1)} km
          </p>
          <p className="mt-2 text-sm text-slate-300">total yearly distance</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <MiniStat label="Runs" value={summary.runs.toString()} />
            <MiniStat label="Avg pace" value={summary.averagePace || "-"} />
            <MiniStat label="Time" value={`${Math.round(summary.totalMinutes / 60)} hr`} />
            <MiniStat label="Longest" value={`${summary.bestDistance.toFixed(1)} km`} />
          </div>
        </section>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <h2 className="text-lg font-bold text-slate-950">Add run</h2>
          <p className="mt-1 text-sm text-slate-500">
            เปิดหน้าต่างแยกสำหรับบันทึก จะได้ไม่เบียดหน้าจอมือถือ
          </p>
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="app-primary-action mt-5 h-11 w-full rounded-lg px-5 text-sm font-bold transition"
          >
            Add new run
          </button>
        </section>
      </aside>

      <section className="grid gap-6">
        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Running analysis
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                เจาะดูรายปี รายเดือน หรือรายวัน
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-4">
              <select
                value={viewMode}
                onChange={(event) => setViewMode(event.target.value as typeof viewMode)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                <option value="year">Year</option>
                <option value="month">Month</option>
                <option value="day">Day</option>
              </select>
              <select
                value={selectedYear}
                onChange={(event) => {
                  setSelectedYear(event.target.value);
                  setSelectedMonth("All");
                  setSelectedDate("All");
                }}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <select
                value={selectedMonth}
                onChange={(event) => {
                  setSelectedMonth(event.target.value);
                  setSelectedDate("All");
                  if (event.target.value !== "All") setViewMode("month");
                }}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                <option value="All">All months</option>
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
              <select
                value={selectedDate}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  if (event.target.value !== "All") setViewMode("day");
                }}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                <option value="All">All days</option>
                {dates.map((date) => (
                  <option key={date} value={date}>
                    {formatDate(date)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Runs" value={visibleSummary.runs.toString()} />
          <SummaryCard
            label="Distance"
            value={`${visibleSummary.totalDistance.toFixed(1)} km`}
          />
          <SummaryCard
            label="Time"
            value={`${visibleSummary.totalMinutes} min`}
          />
          <SummaryCard label="Avg pace" value={visibleSummary.averagePace || "-"} />
        </div>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <h2 className="text-lg font-bold text-slate-950">Monthly distance</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {monthlyTotals.map((month) => (
              <div
                key={month.month}
                className={`rounded-lg border border-slate-200 bg-slate-50 p-4 ${
                  mobileMonthWindow.has(month.month) ? "block" : "hidden sm:block"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-slate-950">
                    {month.label}
                  </p>
                  <p className="text-sm font-semibold text-slate-500">
                    {month.distance.toFixed(1)} km
                  </p>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-200">
                  <div
                    className="h-2 rounded-full bg-[#3381B1]"
                    style={{
                      width: `${Math.min(
                        (month.distance / Math.max(summary.bestDistance, 1)) *
                          100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-bold text-slate-950">Run records</h2>
            <p className="mt-1 text-sm text-slate-500">
              Showing {visibleRecords.length} records
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {visibleRecords.map((record) => (
              <article key={record.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-bold text-slate-950">
                        {record.title}
                      </h3>
                      <Badge label={record.runType} />
                      {record.zone ? <Badge label={record.zone} /> : null}
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {record.route || "No route"} · {formatDate(record.date)}
                      {record.note ? ` · ${record.note}` : ""}
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-2 text-center lg:min-w-[420px]">
                    <CompactStat label="Km" value={record.distanceKm.toFixed(1)} />
                    <CompactStat label="Min" value={record.durationMinutes.toString()} />
                    <CompactStat label="Pace" value={record.pace || "-"} />
                    <CompactStat label="Zone" value={record.zone?.replace("zone", "Z") || "-"} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
      {isFormOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-end bg-[#0C2C5B]/50 p-0 sm:place-items-center sm:p-6">
          <div className="no-scrollbar max-h-[92svh] w-full overflow-y-auto rounded-t-2xl bg-[var(--app-surface)] p-5 text-[var(--app-text)] shadow-xl sm:max-w-2xl sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Add run</h2>
                <p className="mt-1 text-sm text-slate-500">
                  บันทึกโซน ระยะทาง เวลา และเพซ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="h-9 rounded-lg border border-slate-300 px-3 text-sm font-bold text-slate-700"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
              {errorMessage ? (
                <div className="rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
                  {errorMessage}
                </div>
              ) : null}

              <TextField
                id="run-title"
                label="Title"
                value={form.title}
                placeholder="Easy run / Long run"
                onChange={(value) => updateForm("title", value)}
                required
              />

              <TextField
                id="run-date"
                label="Date"
                type="date"
                value={form.date}
                onChange={(value) => updateForm("date", value)}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  id="run-type"
                  label="Run type"
                  value={form.runType}
                  options={runTypes}
                  onChange={(value) => updateForm("runType", value)}
                />
                <SelectField
                  id="run-zone"
                  label="Zone"
                  value={form.zone}
                  options={zones}
                  onChange={(value) => updateForm("zone", value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <TextField
                  id="run-distance"
                  label="Distance (km)"
                  type="number"
                  min="0"
                  value={form.distanceKm}
                  onChange={(value) => updateForm("distanceKm", value)}
                  required
                />
                <TextField
                  id="run-duration"
                  label="Minutes"
                  type="number"
                  min="0"
                  value={form.durationMinutes}
                  onChange={(value) => updateForm("durationMinutes", value)}
                  required
                />
              </div>

              <TextField
                id="run-route"
                label="Route"
                value={form.route}
                placeholder="สวน / ลู่วิ่ง / เส้นทาง"
                onChange={(value) => updateForm("route", value)}
              />

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-950">
                  Import from image
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  ใช้รูปเพื่อ Auto extract ระยะทาง เวลา เพซ และโซนเท่านั้น ระบบจะไม่เก็บรูปวิ่ง
                </p>
                <label className="mt-4 grid aspect-video cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] text-center text-sm text-[var(--app-muted)]">
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Running screenshot"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="px-4">Choose running screenshot</span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleMockImageExtract}
                  className="mt-3 h-10 w-full rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Auto extract data
                </button>
              </div>

              <div>
                <label
                  htmlFor="run-note"
                  className="text-sm font-semibold text-slate-800"
                >
                  Note
                </label>
                <textarea
                  id="run-note"
                  value={form.note}
                  onChange={(event) => updateForm("note", event.target.value)}
                  className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder="ความรู้สึกหลังวิ่ง / สภาพอากาศ"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save run"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}

function buildSummary(records: RunningRecord[]) {
  const totalDistance = records.reduce((sum, record) => sum + record.distanceKm, 0);
  const totalMinutes = records.reduce((sum, record) => sum + record.durationMinutes, 0);
  const bestDistance = Math.max(0, ...records.map((record) => record.distanceKm));

  return {
    runs: records.length,
    totalDistance,
    totalMinutes,
    bestDistance,
    averagePace: calculatePace(totalDistance, totalMinutes),
  };
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <p className="text-xs text-slate-300">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-4 shadow-[0_8px_22px_rgba(12,44,91,0.05)]">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  type = "text",
  min,
  placeholder,
  required,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  type?: string;
  min?: string;
  placeholder?: string;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        id={id}
        type={type}
        min={min}
        step={type === "number" ? "0.1" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm capitalize outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function CompactStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[11px] font-semibold uppercase text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}

function Badge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-[#EDF6FA] px-2.5 py-1 text-xs font-bold uppercase text-[#0C2C5B]">
      {label}
    </span>
  );
}

function calculatePace(distanceKm: number, durationMinutes: number) {
  if (!distanceKm || !durationMinutes) {
    return undefined;
  }

  const pace = durationMinutes / distanceKm;
  const minutes = Math.floor(pace);
  const seconds = Math.round((pace - minutes) * 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}
