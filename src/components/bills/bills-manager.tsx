"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createRecord,
  fetchRecords,
  updateRecord,
} from "../../lib/client/api";
import type { MonthlyBill } from "../../types/bill";

const billCategories = ["Utilities", "Subscription", "Phone", "Insurance", "Other"];

type BillsManagerProps = {
  initialBills: MonthlyBill[];
};

type BillFormState = {
  name: string;
  amount: string;
  dueDate: string;
  category: string;
  status: "paid" | "unpaid";
  note: string;
};

const initialFormState: BillFormState = {
  name: "",
  amount: "",
  dueDate: "",
  category: "Utilities",
  status: "unpaid",
  note: "",
};

export function BillsManager({ initialBills }: BillsManagerProps) {
  const [bills, setBills] = useState(initialBills);
  const [form, setForm] = useState(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<MonthlyBill>("/api/bills")
      .then((response) => {
        if (isMounted) {
          setBills(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const unpaidBills = bills.filter((bill) => bill.status === "unpaid");
    const paidBills = bills.filter((bill) => bill.status === "paid");
    const unpaidTotal = unpaidBills.reduce((sum, bill) => sum + bill.amount, 0);
    const paidTotal = paidBills.reduce((sum, bill) => sum + bill.amount, 0);

    return {
      totalBills: bills.length,
      unpaidBills: unpaidBills.length,
      paidBills: paidBills.length,
      unpaidTotal,
      paidTotal,
    };
  }, [bills]);

  function updateForm<Field extends keyof BillFormState>(
    field: Field,
    value: BillFormState[Field]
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
      const newBill: MonthlyBill = {
        id: `bill-${Date.now()}`,
        name: form.name.trim(),
        amount: Number(form.amount) || 0,
        dueDate: form.dueDate,
        category: form.category,
        status: form.status,
        note: form.note.trim() || undefined,
        created_at: now,
        updated_at: now,
      };

      const created = await createRecord<MonthlyBill>("/api/bills", newBill);

      setBills((currentBills) =>
        [...currentBills, created.data].sort((a, b) =>
          a.dueDate.localeCompare(b.dueDate)
        )
      );
      setForm(initialFormState);
    } catch {
      setErrorMessage("บันทึกบิลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleBillStatus(id: string) {
    const currentBill = bills.find((bill) => bill.id === id);

    if (!currentBill) {
      return;
    }

    const updatedBill: MonthlyBill = {
      ...currentBill,
      status: currentBill.status === "paid" ? "unpaid" : "paid",
      updated_at: new Date().toISOString(),
    };

    setBills((currentBills) =>
      currentBills.map((bill) =>
        bill.id === id ? updatedBill : bill
      )
    );

    try {
      const response = await updateRecord<MonthlyBill>("/api/bills", updatedBill);

      setBills((currentBills) =>
        currentBills.map((bill) => (bill.id === id ? response.data : bill))
      );
    } catch {
      setBills((currentBills) =>
        currentBills.map((bill) => (bill.id === id ? currentBill : bill))
      );
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
        <h2 className="text-lg font-bold text-slate-950">Add monthly bill</h2>
        <p className="mt-1 text-sm text-slate-500">
          เพิ่มรายการบิลรายเดือนและบันทึกลงฐานข้อมูลจริง
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          {errorMessage ? (
            <div className="rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
              {errorMessage}
            </div>
          ) : null}

          <TextField
            id="bill-name"
            label="Bill name"
            value={form.name}
            placeholder="เช่น ค่าไฟ"
            onChange={(value) => updateForm("name", value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField
              id="bill-amount"
              label="Amount"
              type="number"
              min="0"
              value={form.amount}
              placeholder="0"
              onChange={(value) => updateForm("amount", value)}
              required
            />
            <TextField
              id="bill-due-date"
              label="Due date"
              type="date"
              value={form.dueDate}
              onChange={(value) => updateForm("dueDate", value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
            <div>
              <label
                htmlFor="bill-category"
                className="text-sm font-semibold text-slate-800"
              >
                Category
              </label>
              <select
                id="bill-category"
                value={form.category}
                onChange={(event) => updateForm("category", event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                {billCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bill-status"
                className="text-sm font-semibold text-slate-800"
              >
                Status
              </label>
              <select
                id="bill-status"
                value={form.status}
                onChange={(event) =>
                  updateForm("status", event.target.value as "paid" | "unpaid")
                }
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="bill-note"
              className="text-sm font-semibold text-slate-800"
            >
              Note
            </label>
            <textarea
              id="bill-note"
              value={form.note}
              onChange={(event) => updateForm("note", event.target.value)}
              className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              placeholder="รายละเอียดเพิ่มเติม"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Add bill"}
          </button>
        </form>
      </section>

      <section className="grid gap-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Bills" value={summary.totalBills.toString()} />
          <SummaryCard label="Unpaid" value={summary.unpaidBills.toString()} />
          <SummaryCard label="Paid" value={summary.paidBills.toString()} />
          <SummaryCard
            label="Need to pay"
            value={`${summary.unpaidTotal.toLocaleString()} THB`}
          />
        </div>

        <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-bold text-slate-950">
              Monthly bills
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              กดสถานะเพื่อสลับ paid / unpaid และบันทึกการเปลี่ยนแปลง
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {bills.map((bill) => (
              <article key={bill.id} className="p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[1fr_130px_130px_120px] lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-950">{bill.name}</h3>
                      <StatusBadge status={bill.status} />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {bill.note || "No note"}
                    </p>
                  </div>

                  <InfoBlock label="Category" value={bill.category} />
                  <InfoBlock label="Due date" value={formatDate(bill.dueDate)} />
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-bold text-slate-950">
                      {bill.amount.toLocaleString()} THB
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleBillStatus(bill.id)}
                      className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Mark {bill.status === "paid" ? "unpaid" : "paid"}
                    </button>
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

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: "paid" | "unpaid" }) {
  const color =
    status === "paid"
      ? "bg-[#EDF6FA] text-[#0C2C5B] ring-[#BAE3FA]"
      : "bg-amber-50 text-amber-700 ring-amber-200";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold uppercase ring-1 ${color}`}
    >
      {status}
    </span>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}
