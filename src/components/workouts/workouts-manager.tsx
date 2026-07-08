"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createRecord,
  fetchRecords,
  updateRecord,
} from "../../lib/client/api";
import type { WorkoutRecord } from "../../types/workout";

const workoutTypes: WorkoutRecord["workoutType"][] = [
  "strength",
  "cardio",
  "mobility",
  "mixed",
  "rest",
];

type WorkoutsManagerProps = {
  initialWorkouts: WorkoutRecord[];
};

type WorkoutFormState = {
  title: string;
  date: string;
  workoutType: WorkoutRecord["workoutType"];
  durationMinutes: string;
  status: WorkoutRecord["status"];
  note: string;
};

const initialFormState: WorkoutFormState = {
  title: "",
  date: "",
  workoutType: "strength",
  durationMinutes: "",
  status: "planned",
  note: "",
};

export function WorkoutsManager({ initialWorkouts }: WorkoutsManagerProps) {
  const [workouts, setWorkouts] = useState(initialWorkouts);
  const [form, setForm] = useState(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<WorkoutRecord>("/api/workouts")
      .then((response) => {
        if (isMounted) {
          setWorkouts(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const planned = workouts.filter((workout) => workout.status === "planned");
    const done = workouts.filter((workout) => workout.status === "done");
    const totalMinutes = done.reduce(
      (sum, workout) => sum + workout.durationMinutes,
      0
    );

    return {
      planned: planned.length,
      done: done.length,
      skipped: workouts.filter((workout) => workout.status === "skipped")
        .length,
      totalMinutes,
    };
  }, [workouts]);

  const weekDays = useMemo(() => buildWeekDays(workouts), [workouts]);

  function updateForm<Field extends keyof WorkoutFormState>(
    field: Field,
    value: WorkoutFormState[Field]
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      const now = new Date().toISOString();
      const newWorkout: WorkoutRecord = {
        id: `workout-${Date.now()}`,
        title: form.title.trim(),
        date: form.date,
        dayOfWeek: getDayLabel(form.date),
        workoutType: form.workoutType,
        durationMinutes: Number(form.durationMinutes) || 0,
        status: form.status,
        note: form.note.trim() || undefined,
        created_at: now,
        updated_at: now,
      };

      const created = await createRecord<WorkoutRecord>(
        "/api/workouts",
        newWorkout
      );

      setWorkouts((currentWorkouts) =>
        [...currentWorkouts, created.data].sort((a, b) =>
          a.date.localeCompare(b.date)
        )
      );
      setForm(initialFormState);
    } catch {
      setErrorMessage("บันทึกตารางออกกำลังกายไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }

  async function setWorkoutStatus(id: string, status: WorkoutRecord["status"]) {
    const currentWorkout = workouts.find((workout) => workout.id === id);

    if (!currentWorkout) {
      return;
    }

    const updatedWorkout: WorkoutRecord = {
      ...currentWorkout,
      status,
      updated_at: new Date().toISOString(),
    };

    setWorkouts((currentWorkouts) =>
      currentWorkouts.map((workout) =>
        workout.id === id ? updatedWorkout : workout
      )
    );

    try {
      const response = await updateRecord<WorkoutRecord>(
        "/api/workouts",
        updatedWorkout
      );

      setWorkouts((currentWorkouts) =>
        currentWorkouts.map((workout) =>
          workout.id === id ? response.data : workout
        )
      );
    } catch {
      setWorkouts((currentWorkouts) =>
        currentWorkouts.map((workout) =>
          workout.id === id ? currentWorkout : workout
        )
      );
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
        <h2 className="text-lg font-bold text-slate-950">Add workout</h2>
        <p className="mt-1 text-sm text-slate-500">
          วางแผนตารางออกกำลังกายรายสัปดาห์และบันทึกสถานะการทำจริง
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          {errorMessage ? (
            <div className="rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
              {errorMessage}
            </div>
          ) : null}

          <TextField
            id="workout-title"
            label="Title"
            value={form.title}
            placeholder="เช่น Leg day"
            onChange={(value) => updateForm("title", value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField
              id="workout-date"
              label="Date"
              type="date"
              value={form.date}
              onChange={(value) => updateForm("date", value)}
              required
            />
            <TextField
              id="workout-duration"
              label="Minutes"
              type="number"
              min="0"
              value={form.durationMinutes}
              placeholder="เช่น 30"
              onChange={(value) => updateForm("durationMinutes", value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
            <SelectField
              id="workout-type"
              label="Type"
              value={form.workoutType}
              options={workoutTypes}
              onChange={(value) =>
                updateForm("workoutType", value as WorkoutRecord["workoutType"])
              }
            />
            <SelectField
              id="workout-status"
              label="Status"
              value={form.status}
              options={["planned", "done", "skipped"]}
              onChange={(value) =>
                updateForm("status", value as WorkoutRecord["status"])
              }
            />
          </div>

          <div>
            <label
              htmlFor="workout-note"
              className="text-sm font-semibold text-slate-800"
            >
              Note
            </label>
            <textarea
              id="workout-note"
              value={form.note}
              onChange={(event) => updateForm("note", event.target.value)}
              className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              placeholder="รายละเอียด workout"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Add workout"}
          </button>
        </form>
      </section>

      <section className="grid gap-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Planned" value={summary.planned.toString()} />
          <SummaryCard label="Done" value={summary.done.toString()} />
          <SummaryCard label="Skipped" value={summary.skipped.toString()} />
          <SummaryCard
            label="Done minutes"
            value={`${summary.totalMinutes} min`}
          />
        </div>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <h2 className="text-lg font-bold text-slate-950">Weekly schedule</h2>
          <p className="mt-1 text-sm text-slate-500">
            ตารางรายสัปดาห์พร้อมสถานะของแต่ละวัน
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-7">
            {weekDays.map((day) => (
              <article
                key={day.date}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <p className="text-xs font-bold uppercase text-slate-400">
                  {day.dayLabel}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-950">
                  {day.shortDate}
                </p>

                <div className="mt-3 grid gap-2">
                  {day.workouts.length > 0 ? (
                    day.workouts.map((workout) => (
                      <div
                        key={workout.id}
                        className="rounded-md bg-white p-2 shadow-sm"
                      >
                        <p className="text-xs font-bold text-slate-950">
                          {workout.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {workout.workoutType} · {workout.durationMinutes} min
                        </p>
                        <StatusBadge status={workout.status} />
                      </div>
                    ))
                  ) : (
                    <p className="rounded-md border border-dashed border-slate-300 p-2 text-xs text-slate-400">
                      No workout
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-bold text-slate-950">
              Workout records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              กดปุ่มเพื่อเปลี่ยนสถานะ planned / done / skipped
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {workouts.map((workout) => (
              <article key={workout.id} className="p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[1fr_130px_120px_190px] lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-950">
                        {workout.title}
                      </h3>
                      <StatusBadge status={workout.status} />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {workout.note || "No note"}
                    </p>
                  </div>

                  <InfoBlock label="Type" value={workout.workoutType} />
                  <InfoBlock
                    label="Duration"
                    value={`${workout.durationMinutes} min`}
                  />

                  <div className="grid grid-cols-3 gap-2">
                    {(["planned", "done", "skipped"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setWorkoutStatus(workout.id, status)}
                        className={`h-9 rounded-lg border px-2 text-xs font-bold ${
                          workout.status === status
                            ? "border-[#0C2C5B] bg-[#0C2C5B] text-white"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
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

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium capitalize text-slate-800">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: WorkoutRecord["status"] }) {
  const color =
    status === "done"
      ? "bg-[#EDF6FA] text-[#0C2C5B] ring-[#BAE3FA]"
      : status === "skipped"
        ? "bg-red-50 text-red-700 ring-red-200"
        : "bg-amber-50 text-amber-700 ring-amber-200";

  return (
    <span
      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold uppercase ring-1 ${color}`}
    >
      {status}
    </span>
  );
}

function buildWeekDays(workouts: WorkoutRecord[]) {
  const dates = workouts.map((workout) => workout.date).sort();
  const startDate = dates[0] ? new Date(dates[0]) : new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    const dateKey = date.toISOString().slice(0, 10);

    return {
      date: dateKey,
      dayLabel: getDayLabel(dateKey),
      shortDate: new Intl.DateTimeFormat("en", {
        day: "2-digit",
        month: "short",
      }).format(date),
      workouts: workouts.filter((workout) => workout.date === dateKey),
    };
  });
}

function getDayLabel(date: string) {
  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(
    new Date(date)
  );
}
