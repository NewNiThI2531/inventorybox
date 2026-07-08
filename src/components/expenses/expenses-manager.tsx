"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { createRecord, fetchRecords } from "../../lib/client/api";
import type { ExpenseRecord } from "../../types/expense";

const expenseCategories = [
  "Food",
  "Transport",
  "Personal care",
  "Health",
  "Home",
  "Shopping",
  "Other",
];

const paymentMethods: ExpenseRecord["paymentMethod"][] = [
  "cash",
  "transfer",
  "card",
  "wallet",
];

type ExpensesManagerProps = {
  initialExpenses: ExpenseRecord[];
};

type ExpenseFormState = {
  date: string;
  title: string;
  amount: string;
  category: string;
  paymentMethod: ExpenseRecord["paymentMethod"];
  merchant: string;
  note: string;
};

const initialFormState: ExpenseFormState = {
  date: "",
  title: "",
  amount: "",
  category: "Food",
  paymentMethod: "wallet",
  merchant: "",
  note: "",
};

export function ExpensesManager({ initialExpenses }: ExpensesManagerProps) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [form, setForm] = useState(initialFormState);
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [receiptPreview, setReceiptPreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<ExpenseRecord>("/api/expenses")
      .then((response) => {
        if (isMounted) {
          setExpenses(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const months = useMemo(
    () =>
      Array.from(new Set(expenses.map((expense) => expense.date.slice(0, 7))))
        .sort()
        .reverse(),
    [expenses]
  );

  const filteredExpenses = useMemo(
    () =>
      expenses.filter((expense) => {
        const matchesMonth =
          selectedMonth === "All" || expense.date.startsWith(selectedMonth);
        const matchesCategory =
          selectedCategory === "All" || expense.category === selectedCategory;

        return matchesMonth && matchesCategory;
      }),
    [expenses, selectedCategory, selectedMonth]
  );

  const summary = useMemo(() => {
    const total = filteredExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );
    const average = filteredExpenses.length ? total / filteredExpenses.length : 0;
    const topCategory = getTopCategory(filteredExpenses);

    return {
      total,
      average,
      count: filteredExpenses.length,
      topCategory,
    };
  }, [filteredExpenses]);

  const categoryTotals = useMemo(
    () =>
      expenseCategories
        .map((category) => ({
          category,
          total: filteredExpenses
            .filter((expense) => expense.category === category)
            .reduce((sum, expense) => sum + expense.amount, 0),
        }))
        .filter((item) => item.total > 0)
        .sort((a, b) => b.total - a.total),
    [filteredExpenses]
  );

  function updateForm<Field extends keyof ExpenseFormState>(
    field: Field,
    value: ExpenseFormState[Field]
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function handleReceiptChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setReceiptPreview("");
      return;
    }

    setReceiptPreview(URL.createObjectURL(file));
  }

  function handleMockReceiptExtract() {
    setForm((currentForm) => ({
      ...currentForm,
      title: currentForm.title || "Receipt imported expense",
      amount: currentForm.amount || "120",
      category: currentForm.category || "Food",
      merchant: currentForm.merchant || "Receipt merchant",
      note: currentForm.note || "Extracted from receipt image",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      const now = new Date().toISOString();

      const newExpense: ExpenseRecord = {
        id: `expense-${Date.now()}`,
        date: form.date,
        title: form.title.trim(),
        amount: Number(form.amount) || 0,
        category: form.category,
        paymentMethod: form.paymentMethod,
        merchant: form.merchant.trim() || undefined,
        note: form.note.trim() || undefined,
        created_at: now,
        updated_at: now,
      };

      const created = await createRecord<ExpenseRecord>(
        "/api/expenses",
        newExpense
      );

      setExpenses((currentExpenses) =>
        [created.data, ...currentExpenses].sort((a, b) =>
          b.date.localeCompare(a.date)
        )
      );
      setSelectedMonth(form.date.slice(0, 7));
      setSelectedCategory("All");
      setForm(initialFormState);
      setReceiptPreview("");
    } catch {
      setErrorMessage("บันทึกรายจ่ายไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
        <h2 className="text-lg font-bold text-slate-950">Add expense</h2>
        <p className="mt-1 text-sm text-slate-500">
          บันทึกรายจ่ายประจำวัน และใช้รูปใบเสร็จเพื่อช่วยกรอกข้อมูลเท่านั้น
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          {errorMessage ? (
            <div className="rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
              {errorMessage}
            </div>
          ) : null}

          <TextField
            id="expense-title"
            label="Title"
            value={form.title}
            placeholder="Lunch / Coffee / BTS"
            onChange={(value) => updateForm("title", value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField
              id="expense-date"
              label="Date"
              type="date"
              value={form.date}
              onChange={(value) => updateForm("date", value)}
              required
            />
            <TextField
              id="expense-amount"
              label="Amount"
              type="number"
              min="0"
              value={form.amount}
              placeholder="0"
              onChange={(value) => updateForm("amount", value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
            <SelectField
              id="expense-category"
              label="Category"
              value={form.category}
              options={expenseCategories}
              onChange={(value) => updateForm("category", value)}
            />
            <SelectField
              id="expense-payment"
              label="Payment"
              value={form.paymentMethod}
              options={paymentMethods}
              onChange={(value) =>
                updateForm("paymentMethod", value as ExpenseRecord["paymentMethod"])
              }
            />
          </div>

          <TextField
            id="expense-merchant"
            label="Merchant"
            value={form.merchant}
            placeholder="ร้าน / สถานที่"
            onChange={(value) => updateForm("merchant", value)}
          />

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-950">Receipt auto extract</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              ใช้รูปเพื่อช่วยอ่านข้อมูลในหน้านี้เท่านั้น ระบบจะไม่เก็บรูปใบเสร็จ
            </p>
            <label className="mt-4 grid aspect-video cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white text-center text-sm text-slate-500">
              {receiptPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={receiptPreview}
                  alt="Receipt preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="px-4">Choose receipt image</span>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleReceiptChange}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={handleMockReceiptExtract}
              className="mt-3 h-10 w-full rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Auto extract data
            </button>
          </div>

          <div>
            <label
              htmlFor="expense-note"
              className="text-sm font-semibold text-slate-800"
            >
              Note
            </label>
            <textarea
              id="expense-note"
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
            {isSaving ? "Saving..." : "Add expense"}
          </button>
        </form>
      </section>

      <section className="grid gap-6">
        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Expense overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                เลือกดูตามเดือนและหมวดหมู่
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <select
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                <option value="All">All months</option>
                {months.map((month) => (
                  <option key={month} value={month}>
                    {formatMonth(month)}
                  </option>
                ))}
              </select>
              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
              >
                <option value="All">All categories</option>
                {expenseCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Total" value={`${summary.total.toLocaleString()} THB`} />
          <SummaryCard label="Records" value={summary.count.toString()} />
          <SummaryCard
            label="Average"
            value={`${Math.round(summary.average).toLocaleString()} THB`}
          />
          <SummaryCard label="Top category" value={summary.topCategory || "-"} />
        </div>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <h2 className="text-lg font-bold text-slate-950">By category</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {categoryTotals.length ? (
              categoryTotals.map((item) => (
                <div
                  key={item.category}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-slate-950">
                      {item.category}
                    </p>
                    <p className="text-sm font-semibold text-slate-500">
                      {item.total.toLocaleString()} THB
                    </p>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-200">
                    <div
                      className="h-2 rounded-full bg-[#3381B1]"
                      style={{
                        width: `${Math.min(
                          (item.total / Math.max(summary.total, 1)) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No expense data.</p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-bold text-slate-950">
              Expense records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredExpenses.length} records
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredExpenses.map((expense) => (
              <article key={expense.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-bold text-slate-950">
                        {expense.title}
                      </h3>
                      <Badge label={expense.category} />
                      <Badge label={expense.paymentMethod} />
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {expense.merchant || "No merchant"} ·{" "}
                      {formatDate(expense.date)}
                      {expense.note ? ` · ${expense.note}` : ""}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2 text-center lg:min-w-[340px]">
                    <CompactStat
                      label="Amount"
                      value={expense.amount.toLocaleString()}
                    />
                    <CompactStat label="Pay" value={expense.paymentMethod} />
                    <CompactStat label="Date" value={formatShortDate(expense.date)} />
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

function getTopCategory(expenses: ExpenseRecord[]) {
  const totals = expenses.reduce<Record<string, number>>((result, expense) => {
    result[expense.category] = (result[expense.category] || 0) + expense.amount;
    return result;
  }, {});

  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-4 shadow-[0_8px_22px_rgba(12,44,91,0.05)]">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 truncate text-2xl font-bold text-slate-950">{value}</p>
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
        step={type === "number" ? "0.01" : undefined}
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
        className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatShortDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
  }).format(new Date(date));
}

function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(new Date(`${month}-01`));
}
