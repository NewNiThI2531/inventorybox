"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import type { PersonalItem } from "../../types/item";

const itemCategories = ["Home", "Skincare", "Health", "Work", "Other"];
const itemStatuses = ["Available", "Low stock", "Out of stock", "Check expiry"];
const chartColors = ["#3381B1", "#F3BC3C", "#F18846", "#374756", "#0C2C5B"];
const ITEMS_STORAGE_KEY = "inventorybox_items";

type ItemsManagerProps = {
  initialItems: PersonalItem[];
};

type ItemFormState = {
  name: string;
  category: string;
  quantity: string;
  unit: string;
  price: string;
  status: string;
  barcode: string;
  note: string;
};

const initialFormState: ItemFormState = {
  name: "",
  category: "Home",
  quantity: "1",
  unit: "piece",
  price: "",
  status: "Available",
  barcode: "",
  note: "",
};

export function ItemsManager({ initialItems }: ItemsManagerProps) {
  const [items, setItems] = useState<PersonalItem[]>(() => {
    if (typeof window === "undefined") {
      return initialItems;
    }

    const storedItems = window.localStorage.getItem(ITEMS_STORAGE_KEY);

    return storedItems ? (JSON.parse(storedItems) as PersonalItem[]) : initialItems;
  });
  const [form, setForm] = useState(initialFormState);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const summary = useMemo(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const lowStock = items.filter((item) => item.status === "Low stock").length;
    const totalValue = items.reduce(
      (sum, item) => sum + (item.price || 0) * item.quantity,
      0
    );
    const categoryTotals = itemCategories
      .map((category, index) => ({
        category,
        color: chartColors[index],
        count: items.filter((item) => item.category === category).length,
      }))
      .filter((item) => item.count > 0);

    return {
      totalItems: items.length,
      totalQuantity,
      lowStock,
      totalValue,
      categoryTotals,
    };
  }, [items]);

  function updateForm(field: keyof ItemFormState, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(initialFormState);
    setImagePreview("");
  }

  function closeModal() {
    setIsModalOpen(false);
    resetForm();
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setImagePreview("");
      return;
    }

    setImagePreview(URL.createObjectURL(file));
  }

  function handleMockBarcodeScan() {
    updateForm("barcode", "8850001999999");
  }

  function handleMockImageScan() {
    setForm((currentForm) => ({
      ...currentForm,
      name: currentForm.name || "Detected item",
      category: currentForm.category || "Other",
      note: currentForm.note || "Auto-filled from image mock scan",
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const now = new Date().toISOString();
    const newItem: PersonalItem = {
      id: `item-${Date.now()}`,
      name: form.name.trim(),
      category: form.category,
      quantity: Number(form.quantity) || 1,
      unit: form.unit.trim() || "piece",
      price: form.price ? Number(form.price) : undefined,
      status: form.status,
      barcode: form.barcode.trim() || undefined,
      imageUrl: imagePreview || undefined,
      note: form.note.trim() || undefined,
      created_at: now,
      updated_at: now,
    };

    setItems((currentItems) => [newItem, ...currentItems]);
    closeModal();
  }

  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <section className="grid gap-6">
          <CategoryDonutChart
            totalItems={summary.totalItems}
            categoryTotals={summary.categoryTotals}
          />

          <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
            <h2 className="text-lg font-bold text-slate-950">Quick add</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              เพิ่มของใช้ผ่าน pop-up พร้อมช่อง barcode และรูปภาพแบบ mock
              ก่อนเชื่อม Google Sheet / Drive
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="app-primary-action mt-5 h-11 w-full rounded-lg px-5 text-sm font-bold transition"
            >
              + Add item
            </button>
          </div>

          <div className="rounded-lg border border-[#BAE3FA] bg-[#EDF6FA] p-5">
            <h2 className="text-lg font-bold text-[#0C2C5B]">
              Shopping list
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#0C2C5B]">
              เปิดหน้า list แยกสำหรับดูตอนซื้อของ โดยเลือก All หรือหมวดหมู่ได้
            </p>
            <Link
              href="/items/shopping"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#F3BC3C] px-5 text-sm font-bold text-[#0C2C5B] shadow-sm transition hover:bg-[#F18846] focus:outline-none focus:ring-4 focus:ring-[#F3BC3C]/30"
            >
              Open shopping list
            </Link>
          </div>
        </section>

        <section className="grid gap-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="Items" value={summary.totalItems.toString()} />
            <SummaryCard
              label="Quantity"
              value={summary.totalQuantity.toString()}
            />
            <SummaryCard
              label="Low stock"
              value={summary.lowStock.toString()}
            />
            <SummaryCard
              label="Value"
              value={`${summary.totalValue.toLocaleString()} THB`}
            />
          </div>

          <ItemList items={items} />
        </section>
      </div>

      {isModalOpen ? (
        <AddItemModal
          form={form}
          imagePreview={imagePreview}
          onClose={closeModal}
          onSubmit={handleSubmit}
          onUpdateForm={updateForm}
          onImageChange={handleImageChange}
          onMockBarcodeScan={handleMockBarcodeScan}
          onMockImageScan={handleMockImageScan}
        />
      ) : null}
    </>
  );
}

function CategoryDonutChart({
  totalItems,
  categoryTotals,
}: {
  totalItems: number;
  categoryTotals: { category: string; color: string; count: number }[];
}) {
  const gradientData = categoryTotals.reduce(
    (data, item) => {
      const start = data.currentPercent;
      const end = start + (item.count / Math.max(totalItems, 1)) * 100;

      return {
        currentPercent: end,
        stops: [...data.stops, `${item.color} ${start}% ${end}%`],
      };
    },
    { currentPercent: 0, stops: [] as string[] }
  );

  const chartBackground =
    gradientData.stops.length > 0
      ? `conic-gradient(${gradientData.stops.join(", ")})`
      : "#e2e8f0";

  return (
    <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
      <div>
        <h2 className="text-lg font-bold text-slate-950">Category overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          สัดส่วนจำนวนของแยกตามหมวดหมู่
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row xl:flex-col">
        <div
          className="grid size-44 shrink-0 place-items-center rounded-full"
          style={{ background: chartBackground }}
        >
          <div className="grid size-28 place-items-center rounded-full bg-white text-center shadow-sm">
            <div>
              <p className="text-3xl font-bold text-slate-950">{totalItems}</p>
              <p className="text-xs font-medium text-slate-500">items</p>
            </div>
          </div>
        </div>

        <div className="grid w-full gap-3">
          {categoryTotals.map((item) => (
            <div key={item.category} className="flex items-center gap-3">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <p className="flex-1 text-sm font-medium text-slate-700">
                {item.category}
              </p>
              <p className="text-sm font-bold text-slate-950">{item.count}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ShoppingList({
  items,
  allItems,
  selectedCategory,
  onSelectCategory,
}: {
  items: PersonalItem[];
  allItems: PersonalItem[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}) {
  const categoryOptions = ["All", ...itemCategories];
  const countByCategory = itemCategories.reduce(
    (counts, category) => ({
      ...counts,
      [category]: allItems.filter((item) => item.category === category).length,
    }),
    {} as Record<string, number>
  );

  return (
    <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
      <div className="border-b border-slate-100 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              Shopping list view
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              เปิดดูเร็ว ๆ ตอนซื้อของ เลือกดูทั้งหมดหรือแยกตามหมวดหมู่
            </p>
          </div>

          <p className="text-sm font-semibold text-slate-500">
            Showing {items.length} of {allItems.length}
          </p>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {categoryOptions.map((category) => {
            const count =
              category === "All" ? allItems.length : countByCategory[category];
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-[#0C2C5B] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {category} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 lg:grid-cols-3">
        {items.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 shadow-[0_10px_24px_rgba(12,44,91,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(12,44,91,0.1)]"
              >
            <ItemImage item={item} />

            <div className="mt-3 min-w-0">
              <div className="grid gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-slate-950 sm:text-base">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {item.category}
                  </p>
                </div>
                <StatusBadge status={item.status || "Available"} />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium text-slate-600">
                <span className="rounded-full bg-[var(--app-surface-muted)] px-2.5 py-1">
                  {item.quantity} {item.unit || "piece"}
                </span>
                {item.price ? (
                  <span className="rounded-full bg-[var(--app-surface-muted)] px-2.5 py-1">
                    {item.price.toLocaleString()} THB
                  </span>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ItemImage({ item }: { item: PersonalItem }) {
  const initials = item.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (item.imageUrl) {
    return (
      <div className="aspect-square w-full overflow-hidden rounded-lg bg-[var(--app-surface-muted)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.name}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="grid aspect-square w-full place-items-center rounded-lg border border-[var(--app-border)] bg-[linear-gradient(135deg,#E8F3F8,#FFF7DF)] text-lg font-black text-[#0C2C5B] shadow-inner">
      {initials || "IB"}
    </div>
  );
}

function AddItemModal({
  form,
  imagePreview,
  onClose,
  onSubmit,
  onUpdateForm,
  onImageChange,
  onMockBarcodeScan,
  onMockImageScan,
}: {
  form: ItemFormState;
  imagePreview: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateForm: (field: keyof ItemFormState, value: string) => void;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onMockBarcodeScan: () => void;
  onMockImageScan: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-[#0C2C5B]/50 p-0 sm:place-items-center sm:p-6">
      <div className="max-h-[92svh] w-full overflow-y-auto rounded-t-2xl bg-[var(--app-surface)] text-[var(--app-text)] shadow-xl sm:max-w-3xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--app-border)] bg-[var(--app-surface)] px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-[#0C2C5B]">Mock item</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              Add item
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-lg border border-slate-200 text-xl text-slate-500 hover:bg-slate-50"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-5 p-5">
          <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
            <section className="grid gap-4">
              <div>
                <label
                  htmlFor="item-name"
                  className="text-sm font-semibold text-slate-800"
                >
                  Name
                </label>
                <input
                  id="item-name"
                  value={form.name}
                  onChange={(event) => onUpdateForm("name", event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder="เช่น Shampoo"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id="item-category"
                  label="Category"
                  value={form.category}
                  options={itemCategories}
                  onChange={(value) => onUpdateForm("category", value)}
                />
                <SelectField
                  id="item-status"
                  label="Status"
                  value={form.status}
                  options={itemStatuses}
                  onChange={(value) => onUpdateForm("status", value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <TextField
                  id="item-quantity"
                  label="Quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(value) => onUpdateForm("quantity", value)}
                />
                <TextField
                  id="item-unit"
                  label="Unit"
                  value={form.unit}
                  onChange={(value) => onUpdateForm("unit", value)}
                />
              </div>

              <TextField
                id="item-price"
                label="Price"
                type="number"
                min="0"
                value={form.price}
                placeholder="0"
                onChange={(value) => onUpdateForm("price", value)}
              />

              <div>
                <div className="flex items-end justify-between gap-3">
                  <label
                    htmlFor="item-barcode"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Barcode
                  </label>
                  <button
                    type="button"
                    onClick={onMockBarcodeScan}
                    className="text-xs font-bold text-[#0C2C5B]"
                  >
                    Mock scan
                  </button>
                </div>
                <input
                  id="item-barcode"
                  value={form.barcode}
                  onChange={(event) =>
                    onUpdateForm("barcode", event.target.value)
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder="Scan or enter barcode"
                />
              </div>

              <div>
                <label
                  htmlFor="item-note"
                  className="text-sm font-semibold text-slate-800"
                >
                  Note
                </label>
                <textarea
                  id="item-note"
                  value={form.note}
                  onChange={(event) => onUpdateForm("note", event.target.value)}
                  className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder="รายละเอียดเพิ่มเติม"
                />
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-950">Photo</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                ตอนนี้เป็น preview ในเครื่อง ก่อนต่อ Google Drive upload
              </p>

              <label className="mt-4 grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] text-center text-sm text-[var(--app-muted)]">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Item preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="px-4">Upload or take photo</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={onImageChange}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={onMockImageScan}
                className="mt-4 h-10 w-full rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Mock image auto-fill
              </button>
            </section>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-lg border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition"
            >
              Save item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ItemList({ items }: { items: PersonalItem[] }) {
  return (
    <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
      <div className="border-b border-slate-100 p-5">
        <h2 className="text-lg font-bold text-slate-950">Item records</h2>
        <p className="mt-1 text-sm text-slate-500">
          รายการที่เพิ่มในหน้านี้จะอยู่ใน browser state ชั่วคราว
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <article key={item.id} className="p-4 sm:p-5">
            <div className="grid gap-4 lg:grid-cols-[1fr_130px_120px_130px] lg:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-slate-950">{item.name}</h3>
                  <StatusBadge status={item.status || "Available"} />
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {item.note || "No note"}
                </p>
                {item.barcode ? (
                  <p className="mt-2 text-xs font-medium text-slate-400">
                    Barcode: {item.barcode}
                  </p>
                ) : null}
              </div>

              <InfoBlock label="Category" value={item.category} />
              <InfoBlock
                label="Quantity"
                value={`${item.quantity} ${item.unit || ""}`.trim()}
              />
              <InfoBlock
                label="Price"
                value={item.price ? `${item.price.toLocaleString()} THB` : "-"}
              />
            </div>
          </article>
        ))}
      </div>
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
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  type?: string;
  min?: string;
  placeholder?: string;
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

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color =
    status === "Low stock"
      ? "bg-[#FFF7DF] text-[#9A6500] ring-[#F3BC3C]/45"
      : status === "Out of stock"
        ? "bg-[#FFF0E7] text-[#9A3F16] ring-[#F18846]/45"
      : status === "Check expiry"
          ? "bg-[#E8F3F8] text-[#0C2C5B] ring-[#3381B1]/35"
          : "bg-[#EDF6FA] text-[#0C2C5B] ring-[#BAE3FA]";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${color}`}
    >
      {status}
    </span>
  );
}
