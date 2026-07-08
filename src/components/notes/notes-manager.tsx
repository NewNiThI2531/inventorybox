"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createRecord,
  fetchRecords,
  updateRecord,
} from "../../lib/client/api";
import type { NoteRecord } from "../../types/note";

const noteCategories = ["Personal", "Project", "Bills", "Home", "Other"];
const priorities: NonNullable<NoteRecord["priority"]>[] = [
  "low",
  "medium",
  "high",
];
const filters = ["All", "Notes", "Tasks", "Due today", "Done"] as const;

type NotesManagerProps = {
  initialNotes: NoteRecord[];
};

type NoteFilter = (typeof filters)[number];

type NoteFormState = {
  type: "note" | "task";
  title: string;
  content: string;
  category: string;
  priority: NonNullable<NoteRecord["priority"]>;
  dueMode: "none" | "date" | "days";
  dueDate: string;
  dueTime: string;
  dueInDays: string;
};

const initialFormState: NoteFormState = {
  type: "task",
  title: "",
  content: "",
  category: "Personal",
  priority: "medium",
  dueMode: "none",
  dueDate: "",
  dueTime: "",
  dueInDays: "1",
};

export function NotesManager({ initialNotes }: NotesManagerProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [form, setForm] = useState(initialFormState);
  const [activeFilter, setActiveFilter] = useState<NoteFilter>("All");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<NoteRecord>("/api/notes")
      .then((response) => {
        if (isMounted) {
          setNotes(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const today = getTodayDate();

  const summary = useMemo(() => {
    const tasks = notes.filter((note) => note.type === "task");
    const activeTasks = tasks.filter((note) => note.status !== "done");
    const dueToday = activeTasks.filter((note) => note.dueDate === today);
    const overdue = activeTasks.filter(
      (note) => note.dueDate && note.dueDate < today
    );

    return {
      total: notes.length,
      activeTasks: activeTasks.length,
      dueToday: dueToday.length,
      overdue: overdue.length,
    };
  }, [notes, today]);

  const visibleNotes = useMemo(() => {
    if (activeFilter === "Notes") {
      return notes.filter((note) => note.type === "note");
    }

    if (activeFilter === "Tasks") {
      return notes.filter((note) => note.type === "task" && note.status !== "done");
    }

    if (activeFilter === "Due today") {
      return notes.filter((note) => note.dueDate === today && note.status !== "done");
    }

    if (activeFilter === "Done") {
      return notes.filter((note) => note.status === "done");
    }

    return notes;
  }, [activeFilter, notes, today]);

  function updateForm<Field extends keyof NoteFormState>(
    field: Field,
    value: NoteFormState[Field]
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

    const dueDate =
      form.dueMode === "date"
        ? form.dueDate
        : form.dueMode === "days"
          ? addDays(Number(form.dueInDays) || 0)
          : undefined;
    const now = new Date().toISOString();

    const newNote: NoteRecord = {
      id: `note-${Date.now()}`,
      type: form.type,
      title: form.title.trim(),
      content: form.content.trim() || undefined,
      category: form.category,
      status: "active",
      priority: form.priority,
      dueDate,
      dueTime: dueDate ? form.dueTime || undefined : undefined,
      remindAt:
        dueDate && form.dueTime ? `${dueDate}T${form.dueTime}:00` : undefined,
      created_at: now,
      updated_at: now,
    };

    try {
      const created = await createRecord<NoteRecord>("/api/notes", newNote);

      setNotes((currentNotes) => [created.data, ...currentNotes]);
      setForm(initialFormState);
    } catch {
      setErrorMessage("บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleDone(id: string) {
    const currentNote = notes.find((note) => note.id === id);

    if (!currentNote) {
      return;
    }

    const updatedNote: NoteRecord = {
      ...currentNote,
      status: currentNote.status === "done" ? "active" : "done",
      updated_at: new Date().toISOString(),
    };

    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === id ? updatedNote : note
      )
    );

    try {
      const response = await updateRecord<NoteRecord>("/api/notes", updatedNote);

      setNotes((currentNotes) =>
        currentNotes.map((note) => (note.id === id ? response.data : note))
      );
    } catch {
      setNotes((currentNotes) =>
        currentNotes.map((note) => (note.id === id ? currentNote : note))
      );
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
        <h2 className="text-lg font-bold text-slate-950">Add note or task</h2>
        <p className="mt-1 text-sm text-slate-500">
          บันทึกโน้ต หรือสร้าง to-do พร้อมกำหนดวันและเวลา
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          {errorMessage ? (
            <div className="rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
              {errorMessage}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            {(["task", "note"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => updateForm("type", type)}
                className={`h-10 rounded-md text-sm font-bold capitalize transition ${
                  form.type === type
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <TextField
            id="note-title"
            label="Title"
            value={form.title}
            placeholder="สิ่งที่ต้องจำหรือทำ"
            onChange={(value) => updateForm("title", value)}
            required
          />

          <div>
            <label
              htmlFor="note-content"
              className="text-sm font-semibold text-slate-800"
            >
              Content
            </label>
            <textarea
              id="note-content"
              value={form.content}
              onChange={(event) => updateForm("content", event.target.value)}
              className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              placeholder="รายละเอียดเพิ่มเติม"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
            <SelectField
              id="note-category"
              label="Category"
              value={form.category}
              options={noteCategories}
              onChange={(value) => updateForm("category", value)}
            />
            <SelectField
              id="note-priority"
              label="Priority"
              value={form.priority}
              options={priorities}
              onChange={(value) =>
                updateForm("priority", value as NoteFormState["priority"])
              }
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-800">
              Due mode
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["none", "date", "days"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateForm("dueMode", mode)}
                  className={`h-10 rounded-lg border text-sm font-bold capitalize ${
                    form.dueMode === mode
                      ? "border-[#0C2C5B] bg-[#0C2C5B] text-white"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {form.dueMode === "date" ? (
            <div className="grid grid-cols-2 gap-4">
              <TextField
                id="note-due-date"
                label="Due date"
                type="date"
                value={form.dueDate}
                onChange={(value) => updateForm("dueDate", value)}
              />
              <TextField
                id="note-due-time"
                label="Time"
                type="time"
                value={form.dueTime}
                onChange={(value) => updateForm("dueTime", value)}
              />
            </div>
          ) : null}

          {form.dueMode === "days" ? (
            <div className="grid grid-cols-2 gap-4">
              <TextField
                id="note-due-days"
                label="In days"
                type="number"
                min="0"
                value={form.dueInDays}
                onChange={(value) => updateForm("dueInDays", value)}
              />
              <TextField
                id="note-due-time-days"
                label="Time"
                type="time"
                value={form.dueTime}
                onChange={(value) => updateForm("dueTime", value)}
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSaving}
            className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </form>
      </section>

      <section className="grid gap-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Records" value={summary.total.toString()} />
          <SummaryCard label="Open tasks" value={summary.activeTasks.toString()} />
          <SummaryCard label="Due today" value={summary.dueToday.toString()} />
          <SummaryCard label="Overdue" value={summary.overdue.toString()} />
        </div>

        <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="border-b border-slate-100 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Notes and to-do list
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  กรองรายการตามประเภทหรือสถานะ
                </p>
              </div>

              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      activeFilter === filter
                        ? "bg-[#0C2C5B] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {visibleNotes.map((note) => (
              <article key={note.id} className="p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[auto_1fr_180px] lg:items-start">
                  <button
                    type="button"
                    onClick={() => toggleDone(note.id)}
                    className={`size-6 rounded-full border ${
                      note.status === "done"
                        ? "border-[#3381B1] bg-[#3381B1]"
                        : "border-slate-300 bg-white"
                    }`}
                    aria-label="Toggle done"
                  />

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`font-bold ${
                          note.status === "done"
                            ? "text-slate-400 line-through"
                            : "text-slate-950"
                        }`}
                      >
                        {note.title}
                      </h3>
                      <Badge label={note.type} />
                      <PriorityBadge priority={note.priority || "medium"} />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {note.content || "No content"}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3 text-sm">
                    <p className="font-semibold text-slate-700">
                      {note.category || "General"}
                    </p>
                    <p className="mt-1 text-slate-500">
                      {formatDue(note.dueDate, note.dueTime)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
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

function Badge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase text-slate-600">
      {label}
    </span>
  );
}

function PriorityBadge({
  priority,
}: {
  priority: NonNullable<NoteRecord["priority"]>;
}) {
  const color =
    priority === "high"
      ? "bg-red-50 text-red-700"
      : priority === "medium"
        ? "bg-amber-50 text-amber-700"
        : "bg-[#EDF6FA] text-[#0C2C5B]";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase ${color}`}
    >
      {priority}
    </span>
  );
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  return date.toISOString().slice(0, 10);
}

function formatDue(dueDate?: string, dueTime?: string) {
  if (!dueDate) {
    return "No due date";
  }

  const dateText = new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dueDate));

  return dueTime ? `${dateText}, ${dueTime}` : dateText;
}
