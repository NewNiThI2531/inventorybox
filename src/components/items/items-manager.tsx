"use client";

import Link from "next/link";
import { ChartPie, Sparkles } from "lucide-react";
import {
  ChangeEvent,
  FormEvent,
  type CSSProperties,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createRecord,
  deleteRecord,
  fetchRecords,
  updateRecord,
  uploadFile,
} from "../../lib/client/api";
import type { PersonalItem } from "../../types/item";
import { BarcodeScanner } from "./barcode-scanner";

const itemCategories = ["Home", "Skincare", "Health", "Work", "Other"];
const itemStatuses = ["Available", "Low stock", "Out of stock", "Check expiry"];
const stockUnits = ["piece", "pack", "box", "bottle", "bag", "tube", "jar", "can"];
const packUnits = ["piece", "bottle", "can", "sachet", "tablet", "bag", "roll"];
const sizeUnits = ["", "ml", "L", "g", "kg", "oz", "tablet", "piece"];
const chartColors = ["#4F8FAF", "#D9AD4A", "#D98A5F", "#5F7180", "#12345F"];
const ITEMS_STORAGE_KEY = "inventorybox_items";

const itemOptionLabels = {
  th: {
    categories: {
      Home: "ของใช้ในบ้าน",
      Skincare: "สกินแคร์",
      Health: "สุขภาพ",
      Work: "งาน",
      Other: "อื่น ๆ",
    },
    statuses: {
      Available: "มีของ",
      "Low stock": "ใกล้หมด",
      "Out of stock": "หมดแล้ว",
      "Check expiry": "เช็กวันหมดอายุ",
    },
    units: {
      piece: "ชิ้น",
      pack: "แพ็ก",
      box: "กล่อง",
      bottle: "ขวด",
      bag: "ถุง",
      tube: "หลอด",
      jar: "กระปุก",
      can: "กระป๋อง",
      sachet: "ซอง",
      tablet: "เม็ด",
      roll: "ม้วน",
      "": "ไม่ระบุ",
    },
    sizeUnits: {
      "": "ไม่ระบุ",
      ml: "มิลลิลิตร",
      L: "ลิตร",
      g: "กรัม",
      kg: "กิโลกรัม",
      oz: "ออนซ์",
      tablet: "เม็ด",
      piece: "ชิ้น",
    },
  },
  en: {
    categories: {},
    statuses: {},
    units: {},
    sizeUnits: { "": "Not specified" },
  },
} as const;

type ItemsManagerProps = {
  initialItems: PersonalItem[];
  locale: "th" | "en";
};

type ItemFormState = {
  name: string;
  category: string;
  quantity: string;
  unit: string;
  unitsPerPack: string;
  packUnit: string;
  sizeValue: string;
  sizeUnit: string;
  price: string;
  paidPrice: string;
  priceNote: string;
  rating: string;
  status: string;
  barcode: string;
  note: string;
};

const initialFormState: ItemFormState = {
  name: "",
  category: "Home",
  quantity: "",
  unit: "piece",
  unitsPerPack: "",
  packUnit: "piece",
  sizeValue: "",
  sizeUnit: "",
  price: "",
  paidPrice: "",
  priceNote: "",
  rating: "0",
  status: "Available",
  barcode: "",
  note: "",
};

const itemCopy = {
  th: {
    quickAdd: "เพิ่มรายการ",
    quickAddDescription:
      "เพิ่มหรือแก้ไขของใช้ พร้อมรูป บาร์โค้ด ราคา แพ็ก และเรตติ้ง",
    addItem: "+ เพิ่มของใช้",
    shopMode: "โหมดซื้อของ",
    modalSource: "ข้อมูลของใช้",
    addTitle: "เพิ่มของใช้",
    editTitle: "แก้ไขของใช้",
    name: "ชื่อ",
    namePlaceholder: "เช่น Shampoo",
    category: "หมวดหมู่",
    status: "สถานะ",
    stockQuantity: "จำนวนที่มี",
    stockUnit: "หน่วย",
    packageSize: "แพ็ก / ขนาด",
    packageDescription: "ตัวอย่าง: น้ำ 1 pack มี 6 bottle ขนาด 1.5 L ต่อขวด",
    unitsPerPack: "จำนวนต่อแพ็ก",
    packUnit: "หน่วยในแพ็ก",
    sizePerUnit: "ขนาดต่อชิ้น",
    sizeUnit: "หน่วยขนาด",
    rating: "เรตติ้ง",
    noRating: "ยังไม่ให้คะแนน",
    price: "ราคา",
    priceDescription:
      "ใส่ราคาปกติ และราคาที่จ่ายจริง เช่น ราคาสมาชิก โปรโมชัน หรือคูปอง",
    regularPrice: "ราคาปกติ",
    paidPrice: "ราคาที่จ่ายจริง",
    priceNote: "หมายเหตุราคา",
    priceNotePlaceholder: "สมาชิก / โปรโมชัน / คูปอง",
    barcode: "บาร์โค้ด",
    scanBarcode: "สแกนบาร์โค้ด",
    mockScan: "เติมตัวอย่าง",
    scannerTitle: "สแกนบาร์โค้ด",
    scannerDescription: "หันกล้องไปที่บาร์โค้ดบนสินค้า ระบบจะเติมเลขให้อัตโนมัติ",
    scannerUnsupported:
      "เบราว์เซอร์นี้ยังไม่รองรับการสแกนบาร์โค้ด หรือไม่สามารถเปิดกล้องได้",
    note: "หมายเหตุ",
    notePlaceholder: "รายละเอียดเพิ่มเติม",
    photo: "รูปภาพ",
    photoDescription: "รูปจะถูกอัปโหลดเข้า Cloudinary เมื่อบันทึกข้อมูล",
    uploadPhoto: "อัปโหลดหรือถ่ายรูป",
    mockImage: "เติมจากตัวอย่างภาพ",
    cancel: "ยกเลิก",
    save: "บันทึก",
    update: "อัปเดต",
    saving: "กำลังบันทึก...",
    edit: "แก้ไข",
    delete: "ลบ",
    actions: "จัดการ",
    itemRecords: "รายการของใช้",
    itemRecordsDescription: "รายการที่เพิ่มจะบันทึกผ่าน API เมื่อเชื่อมต่อ production",
    saveError: "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    deleteError: "ลบรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    shoppingList: "รายการซื้อซ้ำ",
    shoppingDescription:
      "เปิดหน้า list แยกสำหรับดูของที่เคยซื้อ โดยเลือกทั้งหมดหรือแยกตามหมวดหมู่ได้",
    openShoppingList: "เปิดรายการซื้อซ้ำ",
    quantityPlaceholder: "เช่น 1",
    regularPricePlaceholder: "เช่น 100",
    paidPricePlaceholder: "เช่น 89",
    barcodePlaceholder: "สแกนหรือกรอกเลขบาร์โค้ด",
  },
  en: {
    quickAdd: "Quick add",
    quickAddDescription:
      "Add or edit items with photo, barcode, price, package details, and rating.",
    addItem: "+ Add item",
    shopMode: "Shop Mode",
    modalSource: "Item record",
    addTitle: "Add item",
    editTitle: "Edit item",
    name: "Name",
    namePlaceholder: "e.g. Shampoo",
    category: "Category",
    status: "Status",
    stockQuantity: "Stock quantity",
    stockUnit: "Stock unit",
    packageSize: "Package / size",
    packageDescription: "Example: 1 pack has 6 bottles, 1.5 L each.",
    unitsPerPack: "Units per pack",
    packUnit: "Pack unit",
    sizePerUnit: "Size per unit",
    sizeUnit: "Size unit",
    rating: "Rating",
    noRating: "No rating",
    price: "Price",
    priceDescription:
      "Enter regular price and actual paid price, such as member price, promotion, or coupon.",
    regularPrice: "Regular price",
    paidPrice: "Paid price",
    priceNote: "Price note",
    priceNotePlaceholder: "Member / promo / coupon",
    barcode: "Barcode",
    scanBarcode: "Scan barcode",
    mockScan: "Quick fill",
    scannerTitle: "Scan barcode",
    scannerDescription:
      "Point the camera at the product barcode. The field will fill automatically.",
    scannerUnsupported:
      "This browser does not support barcode scanning or camera access failed.",
    note: "Note",
    notePlaceholder: "More details",
    photo: "Photo",
    photoDescription: "The image will be uploaded to Cloudinary when saved.",
    uploadPhoto: "Upload or take photo",
    mockImage: "Fill from image example",
    cancel: "Cancel",
    save: "Save item",
    update: "Update item",
    saving: "Saving...",
    edit: "Edit",
    delete: "Delete",
    actions: "Actions",
    itemRecords: "Item records",
    itemRecordsDescription: "Added records are saved through the API in production.",
    saveError: "Could not save. Please try again.",
    deleteError: "Could not delete. Please try again.",
    shoppingList: "Shopping list",
    shoppingDescription:
      "Open a focused list of saved items and filter by all or category.",
    openShoppingList: "Open shopping list",
    quantityPlaceholder: "e.g. 1",
    regularPricePlaceholder: "e.g. 100",
    paidPricePlaceholder: "e.g. 89",
    barcodePlaceholder: "Scan or enter barcode",
  },
} as const;

type ItemCopy = (typeof itemCopy)[keyof typeof itemCopy];

export function ItemsManager({ initialItems, locale }: ItemsManagerProps) {
  const copy = itemCopy[locale];
  const [items, setItems] = useState<PersonalItem[]>(initialItems);
  const [form, setForm] = useState(initialFormState);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<PersonalItem>("/api/items")
      .then((response) => {
        if (!isMounted) {
          return;
        }

        setItems(response.data);
        window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(response.data));
      })
      .catch(() => {
        if (isMounted) {
          setErrorMessage(copy.saveError);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [copy.saveError]);

  const summary = useMemo(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const lowStock = items.filter((item) => item.status === "Low stock").length;
    const totalValue = items.reduce(
      (sum, item) => sum + getEffectivePrice(item) * item.quantity,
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
    setImageFile(null);
    setEditingItemId(null);
    setErrorMessage("");
  }

  function closeModal() {
    setIsModalOpen(false);
    resetForm();
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setImagePreview("");
      setImageFile(null);
      return;
    }

    setImageFile(file);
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
      note: currentForm.note || "Auto-filled from image scan",
    }));
  }

  function handleEditItem(item: PersonalItem) {
    setEditingItemId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      quantity: String(item.quantity || 1),
      unit: item.unit || "piece",
      unitsPerPack: item.unitsPerPack ? String(item.unitsPerPack) : "",
      packUnit: item.packUnit || "piece",
      sizeValue: item.sizeValue ? String(item.sizeValue) : "",
      sizeUnit: item.sizeUnit || "",
      price: item.price ? String(item.price) : "",
      paidPrice: item.paidPrice ? String(item.paidPrice) : "",
      priceNote: item.priceNote || "",
      rating: item.rating ? String(item.rating) : "0",
      status: item.status || "Available",
      barcode: item.barcode || "",
      note: item.note || "",
    });
    setImagePreview(item.imageUrl || "");
    setImageFile(null);
    setErrorMessage("");
    setIsModalOpen(true);
  }

  async function handleDeleteItem(item: PersonalItem) {
    const previousItems = items;
    const nextItems = items.filter((currentItem) => currentItem.id !== item.id);

    setItems(nextItems);
    window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(nextItems));

    try {
      await deleteRecord<{ id: string }>("/api/items", item.id);
    } catch {
      setItems(previousItems);
      window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(previousItems));
      setErrorMessage(copy.deleteError);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      const now = new Date().toISOString();
      let imageUrl = imagePreview || undefined;
      let imageFileId: string | undefined;

      if (imageFile) {
        const uploaded = await uploadFile(imageFile);

        imageUrl = uploaded.data.url || imageUrl;
        imageFileId = uploaded.data.fileId || undefined;
      }

      const preparedItem: PersonalItem = {
        id: editingItemId || `item-${Date.now()}`,
        name: form.name.trim(),
        category: form.category,
        quantity: Number(form.quantity) || 1,
        unit: form.unit.trim() || "piece",
        unitsPerPack: form.unitsPerPack
          ? Number(form.unitsPerPack) || undefined
          : undefined,
        packUnit: form.unitsPerPack ? form.packUnit.trim() || undefined : undefined,
        sizeValue: form.sizeValue ? Number(form.sizeValue) || undefined : undefined,
        sizeUnit: form.sizeValue ? form.sizeUnit.trim() || undefined : undefined,
        price: form.price ? Number(form.price) : undefined,
        paidPrice: form.paidPrice ? Number(form.paidPrice) : undefined,
        priceNote: form.priceNote.trim() || undefined,
        rating: Number(form.rating) || undefined,
        status: form.status,
        barcode: form.barcode.trim() || undefined,
        imageUrl,
        imageFileId,
        note: form.note.trim() || undefined,
        created_at: now,
        updated_at: now,
      };

      const saved = editingItemId
        ? await updateRecord<PersonalItem>("/api/items", preparedItem)
        : await createRecord<PersonalItem>("/api/items", preparedItem);
      const nextItems = editingItemId
        ? items.map((item) => (item.id === editingItemId ? saved.data : item))
        : [saved.data, ...items];

      setItems(nextItems);
      window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(nextItems));
      closeModal();
    } catch {
      setErrorMessage(copy.saveError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <div className="grid items-start gap-6 xl:grid-cols-[320px_1fr]">
        <section className="grid content-start gap-6">
          <CategoryDonutChart
            totalItems={summary.totalItems}
            categoryTotals={summary.categoryTotals}
            locale={locale}
          />

          <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
            <h2 className="text-lg font-bold text-slate-950">{copy.quickAdd}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {copy.quickAddDescription}
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="app-primary-action mt-5 h-11 w-full rounded-lg px-5 text-sm font-bold transition"
            >
              {copy.addItem}
            </button>
            <Link
              href="/items/cart"
              className="app-secondary-action mt-3 inline-flex h-11 w-full items-center justify-center rounded-lg px-5 text-sm font-bold transition"
            >
              {copy.shopMode}
            </Link>
          </div>

          <div className="rounded-lg border border-[#BAE3FA] bg-[#EDF6FA] p-5">
            <h2 className="text-lg font-bold text-[#0C2C5B]">
              {copy.shoppingList}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#0C2C5B]">
              {copy.shoppingDescription}
            </p>
            <Link
              href="/items/shopping"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#F3BC3C] px-5 text-sm font-bold text-[#0C2C5B] shadow-sm transition hover:bg-[#F18846] focus:outline-none focus:ring-4 focus:ring-[#F3BC3C]/30"
            >
              {copy.openShoppingList}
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

          <ItemList
          items={items}
          copy={copy}
          onEditItem={handleEditItem}
            onDeleteItem={handleDeleteItem}
          />
        </section>
      </div>

      {isModalOpen ? (
        <AddItemModal
          form={form}
          mode={editingItemId ? "edit" : "create"}
          locale={locale}
          copy={copy}
          imagePreview={imagePreview}
          isSaving={isSaving}
          errorMessage={errorMessage}
          onClose={closeModal}
          onSubmit={handleSubmit}
          onUpdateForm={updateForm}
          onImageChange={handleImageChange}
          onOpenBarcodeScanner={() => setIsBarcodeScannerOpen(true)}
          onMockBarcodeScan={handleMockBarcodeScan}
          onMockImageScan={handleMockImageScan}
        />
      ) : null}

      <BarcodeScanner
        isOpen={isBarcodeScannerOpen}
        title={copy.scannerTitle}
        description={copy.scannerDescription}
        unsupportedMessage={copy.scannerUnsupported}
        closeLabel={copy.cancel}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onDetected={(barcode) => updateForm("barcode", barcode)}
      />
    </>
  );
}

function CategoryDonutChart({
  totalItems,
  categoryTotals,
  locale,
}: {
  totalItems: number;
  categoryTotals: { category: string; color: string; count: number }[];
  locale: "th" | "en";
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const categoryLabels = itemOptionLabels[locale].categories as Record<
    string,
    string
  >;
  const copy =
    locale === "th"
      ? {
          eyebrow: "ภาพรวมคลังของใช้",
          title: "สัดส่วนตามหมวดหมู่",
          description: "ดูว่าของใช้ส่วนใหญ่อยู่ในหมวดไหน",
          itemUnit: "รายการ",
          empty: "ยังไม่มีข้อมูลหมวดหมู่",
        }
      : {
          eyebrow: "Inventory overview",
          title: "Items by category",
          description: "See where most of your saved items belong.",
          itemUnit: "items",
          empty: "No category data yet",
        };

  const segments = categoryTotals.reduce<
    Array<
      (typeof categoryTotals)[number] & {
        index: number;
        percentage: number;
        offset: number;
        label: string;
      }
    >
  >((result, item, index) => {
    const percentage = (item.count / Math.max(totalItems, 1)) * 100;
    const previous = result.at(-1);
    const offset = previous ? previous.offset + previous.percentage : 0;

    return [
      ...result,
      {
        ...item,
        index,
        percentage,
        offset,
        label: categoryLabels[item.category] || item.category,
      },
    ];
  }, []);

  return (
    <section className="app-panel category-dashboard rounded-2xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#3381B1]">
            <Sparkles className="size-4" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-slate-950">{copy.title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {copy.description}
          </p>
        </div>
        <span className="category-dashboard-icon grid size-10 shrink-0 place-items-center rounded-xl text-[#0C2C5B]">
          <ChartPie className="size-5" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-6 grid items-center gap-6 sm:grid-cols-[180px_1fr] xl:grid-cols-1">
        <div className="relative mx-auto grid size-44 place-items-center">
          <div className="category-chart-glow absolute inset-5 rounded-full" />
          <svg
            viewBox="0 0 128 128"
            className="relative size-44 -rotate-90 overflow-visible"
            role="img"
            aria-label={`${copy.title}: ${totalItems} ${copy.itemUnit}`}
          >
            <circle
              cx="64"
              cy="64"
              r="52"
              pathLength="100"
              fill="none"
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth="11"
            />
            {segments.map((item) => {
              const isDimmed =
                activeCategory !== null && activeCategory !== item.category;

              return (
                <circle
                  key={item.category}
                  cx="64"
                  cy="64"
                  r="52"
                  pathLength="100"
                  fill="none"
                  stroke={item.color}
                  strokeWidth={activeCategory === item.category ? 13 : 11}
                  strokeLinecap="round"
                  className="category-ring-segment"
                  style={
                    {
                      "--segment-length": item.percentage,
                      "--segment-gap": 100 - item.percentage,
                      "--segment-offset": -item.offset,
                      "--segment-delay": `${item.index * 110}ms`,
                      opacity: isDimmed ? 0.2 : 1,
                      filter:
                        activeCategory === item.category
                          ? `drop-shadow(0 0 7px ${item.color})`
                          : undefined,
                    } as CSSProperties
                  }
                />
              );
            })}
          </svg>

          <div className="category-chart-center absolute grid size-25 place-items-center rounded-full text-center">
            <div>
              <p className="text-3xl font-black tabular-nums text-slate-950">
                {totalItems}
              </p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                {copy.itemUnit}
              </p>
            </div>
          </div>
        </div>

        <div className="grid w-full gap-2.5">
          {segments.length > 0 ? (
            segments.map((item) => {
              const isActive = activeCategory === item.category;

              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    setActiveCategory(isActive ? null : item.category)
                  }
                  onMouseEnter={() => setActiveCategory(item.category)}
                  onMouseLeave={() => setActiveCategory(null)}
                  className={`category-legend-row group rounded-xl px-3 py-2.5 text-left transition ${
                    isActive ? "category-legend-row-active" : ""
                  }`}
                  aria-pressed={isActive}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="size-2.5 shrink-0 rounded-full shadow-[0_0_0_4px_rgba(255,255,255,0.45)]"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">
                      {item.label}
                    </span>
                    <span className="text-sm font-black tabular-nums text-slate-950">
                      {item.count}
                    </span>
                    <span className="w-10 text-right text-xs font-semibold tabular-nums text-slate-500">
                      {Math.round(item.percentage)}%
                    </span>
                  </span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-200/60">
                    <span
                      className="category-progress block h-full rounded-full"
                      style={
                        {
                          backgroundColor: item.color,
                          "--category-scale": item.percentage / 100,
                          "--category-delay": `${260 + item.index * 100}ms`,
                        } as CSSProperties
                      }
                    />
                  </span>
                </button>
              );
            })
          ) : (
            <div className="category-empty-state rounded-xl px-4 py-5 text-center text-sm font-semibold text-slate-500">
              {copy.empty}
            </div>
          )}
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

        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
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
                  {formatItemAmount(item)}
                </span>
                {item.rating ? (
                  <span className="rounded-full bg-[var(--app-surface-muted)] px-2.5 py-1">
                    {formatStars(item.rating)}
                  </span>
                ) : null}
                {item.price || item.paidPrice ? (
                  <span className="rounded-full bg-[var(--app-surface-muted)] px-2.5 py-1">
                    {formatPrice(item)}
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
  mode,
  locale,
  copy,
  imagePreview,
  isSaving,
  errorMessage,
  onClose,
  onSubmit,
  onUpdateForm,
  onImageChange,
  onOpenBarcodeScanner,
  onMockBarcodeScan,
  onMockImageScan,
}: {
  form: ItemFormState;
  mode: "create" | "edit";
  locale: "th" | "en";
  copy: ItemCopy;
  imagePreview: string;
  isSaving: boolean;
  errorMessage: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateForm: (field: keyof ItemFormState, value: string) => void;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onOpenBarcodeScanner: () => void;
  onMockBarcodeScan: () => void;
  onMockImageScan: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-[#0C2C5B]/50 p-0 sm:place-items-center sm:p-6">
      <div className="no-scrollbar max-h-[92svh] w-full overflow-y-auto rounded-t-2xl bg-[var(--app-surface)] text-[var(--app-text)] shadow-xl sm:max-w-3xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--app-border)] bg-[var(--app-surface)] px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-[#0C2C5B]">
              {copy.modalSource}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              {mode === "edit" ? copy.editTitle : copy.addTitle}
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
          {errorMessage ? (
            <div className="rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 py-2 text-sm font-semibold text-[#9A3F16]">
              {errorMessage}
            </div>
          ) : null}
          <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
            <section className="grid gap-4">
              <div>
                <label
                  htmlFor="item-name"
                  className="text-sm font-semibold text-slate-800"
                >
                  {copy.name}
                </label>
                <input
                  id="item-name"
                  value={form.name}
                  onChange={(event) => onUpdateForm("name", event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder={copy.namePlaceholder}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id="item-category"
                  label={copy.category}
                  value={form.category}
                  options={itemCategories}
                  optionLabels={itemOptionLabels[locale].categories}
                  onChange={(value) => onUpdateForm("category", value)}
                />
                <SelectField
                  id="item-status"
                  label={copy.status}
                  value={form.status}
                  options={itemStatuses}
                  optionLabels={itemOptionLabels[locale].statuses}
                  onChange={(value) => onUpdateForm("status", value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <TextField
                  id="item-quantity"
                  label={copy.stockQuantity}
                  type="number"
                  min="1"
                  value={form.quantity}
                  placeholder={copy.quantityPlaceholder}
                  onChange={(value) => onUpdateForm("quantity", value)}
                  required
                />
                <SelectField
                  id="item-unit"
                  label={copy.stockUnit}
                  value={form.unit}
                  options={stockUnits}
                  optionLabels={itemOptionLabels[locale].units}
                  onChange={(value) => onUpdateForm("unit", value)}
                />
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-950">
                  {copy.packageSize}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {copy.packageDescription}
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="item-units-per-pack"
                    label={copy.unitsPerPack}
                    type="number"
                    min="0"
                    value={form.unitsPerPack}
                    placeholder="6"
                    onChange={(value) => onUpdateForm("unitsPerPack", value)}
                  />
                  <SelectField
                    id="item-pack-unit"
                    label={copy.packUnit}
                    value={form.packUnit}
                    options={packUnits}
                    optionLabels={itemOptionLabels[locale].units}
                    onChange={(value) => onUpdateForm("packUnit", value)}
                  />
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="item-size-value"
                  label={copy.sizePerUnit}
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.sizeValue}
                  placeholder="1.5"
                    onChange={(value) => onUpdateForm("sizeValue", value)}
                  />
                  <SelectField
                    id="item-size-unit"
                    label={copy.sizeUnit}
                    value={form.sizeUnit}
                    options={sizeUnits}
                    optionLabels={itemOptionLabels[locale].sizeUnits}
                    onChange={(value) => onUpdateForm("sizeUnit", value)}
                  />
                </div>
              </div>

              <StarRatingInput
                value={Number(form.rating) || 0}
                copy={copy}
                onChange={(value) => onUpdateForm("rating", String(value))}
              />

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-950">{copy.price}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {copy.priceDescription}
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="item-price"
                    label={copy.regularPrice}
                    type="number"
                    min="0"
                    value={form.price}
                    placeholder={copy.regularPricePlaceholder}
                    onChange={(value) => onUpdateForm("price", value)}
                  />
                  <TextField
                    id="item-paid-price"
                    label={copy.paidPrice}
                    type="number"
                    min="0"
                    value={form.paidPrice}
                    placeholder={copy.paidPricePlaceholder}
                    onChange={(value) => onUpdateForm("paidPrice", value)}
                  />
                </div>
                <div className="mt-4">
                  <TextField
                    id="item-price-note"
                    label={copy.priceNote}
                    value={form.priceNote}
                    placeholder={copy.priceNotePlaceholder}
                    onChange={(value) => onUpdateForm("priceNote", value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-end justify-between gap-3">
                  <label
                    htmlFor="item-barcode"
                    className="text-sm font-semibold text-slate-800"
                  >
                    {copy.barcode}
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={onOpenBarcodeScanner}
                      className="text-xs font-bold text-[#0C2C5B]"
                    >
                      {copy.scanBarcode}
                    </button>
                    <button
                      type="button"
                      onClick={onMockBarcodeScan}
                      className="text-xs font-bold text-[#0C2C5B]"
                    >
                      {copy.mockScan}
                    </button>
                  </div>
                </div>
                <input
                  id="item-barcode"
                  value={form.barcode}
                  onChange={(event) =>
                    onUpdateForm("barcode", event.target.value)
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder={copy.barcodePlaceholder}
                />
              </div>

              <div>
                <label
                  htmlFor="item-note"
                  className="text-sm font-semibold text-slate-800"
                >
                  {copy.note}
                </label>
                <textarea
                  id="item-note"
                  value={form.note}
                  onChange={(event) => onUpdateForm("note", event.target.value)}
                  className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
                  placeholder={copy.notePlaceholder}
                />
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-950">{copy.photo}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                {copy.photoDescription}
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
                  <span className="px-4">{copy.uploadPhoto}</span>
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
                {copy.mockImage}
              </button>
            </section>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-lg border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {copy.cancel}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? copy.saving : mode === "edit" ? copy.update : copy.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ItemList({
  items,
  copy,
  onEditItem,
  onDeleteItem,
}: {
  items: PersonalItem[];
  copy: ItemCopy;
  onEditItem: (item: PersonalItem) => void;
  onDeleteItem: (item: PersonalItem) => void;
}) {
  return (
    <div className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
      <div className="border-b border-slate-100 p-5">
        <h2 className="text-lg font-bold text-slate-950">{copy.itemRecords}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {copy.itemRecordsDescription}
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <article key={item.id} className="p-4 sm:p-5">
            <div className="grid gap-4 lg:grid-cols-[1fr_130px_170px_130px_110px_150px] lg:items-start">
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
                value={formatItemAmount(item)}
              />
              <InfoBlock
                label="Price"
                value={formatPrice(item)}
              />
              <InfoBlock
                label="Rating"
                value={item.rating ? formatStars(item.rating) : "-"}
              />
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  {copy.actions}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onEditItem(item)}
                    className="h-9 rounded-lg border border-[#3381B1]/35 bg-[#E8F3F8] px-3 text-xs font-bold text-[#0C2C5B] hover:bg-[#D8ECF6]"
                  >
                    {copy.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item)}
                    className="h-9 rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-3 text-xs font-bold text-[#9A3F16] hover:bg-[#F8D0BA]"
                  >
                    {copy.delete}
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function StarRatingInput({
  value,
  copy,
  onChange,
}: {
  value: number;
  copy: ItemCopy;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-800">{copy.rating}</p>
      <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
        {[1, 2, 3, 4, 5].map((star) => {
          const isActive = star <= value;

          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star === value ? 0 : star)}
              className={`text-2xl leading-none transition ${
                isActive ? "text-[#F3BC3C]" : "text-slate-300 hover:text-[#F3BC3C]"
              }`}
              aria-label={`Set rating ${star}`}
            >
              ★
            </button>
          );
        })}
        <span className="ml-auto text-xs font-semibold text-slate-500">
          {value ? `${value}/5` : copy.noRating}
        </span>
      </div>
    </div>
  );
}

function formatStars(rating: number) {
  const safeRating = Math.min(Math.max(Math.round(rating), 0), 5);
  return `${"★".repeat(safeRating)}${"☆".repeat(5 - safeRating)}`;
}

function formatItemAmount(item: PersonalItem) {
  const base = `${item.quantity} ${item.unit || "piece"}`.trim();
  const pack =
    item.unitsPerPack && item.packUnit
      ? ` x ${item.unitsPerPack} ${item.packUnit}`
      : "";
  const size =
    item.sizeValue && item.sizeUnit ? ` x ${item.sizeValue} ${item.sizeUnit}` : "";
  const totalSize = calculateTotalSize(item);

  return `${base}${pack}${size}${totalSize ? ` (${totalSize})` : ""}`;
}

function calculateTotalSize(item: PersonalItem) {
  if (!item.sizeValue || !item.sizeUnit) {
    return "";
  }

  const total = item.quantity * (item.unitsPerPack || 1) * item.sizeValue;
  const formatted = Number.isInteger(total) ? total.toString() : total.toFixed(2);

  return `total ${formatted.replace(/\.00$/, "")} ${item.sizeUnit}`;
}

function getEffectivePrice(item: PersonalItem) {
  return item.paidPrice ?? item.price ?? 0;
}

function formatPrice(item: PersonalItem) {
  if (!item.price && !item.paidPrice) {
    return "-";
  }

  const regularPrice = item.price ? `${item.price.toLocaleString()} THB` : "-";
  const paidPrice = item.paidPrice
    ? `${item.paidPrice.toLocaleString()} THB`
    : regularPrice;
  const note = item.priceNote ? ` · ${item.priceNote}` : "";

  if (item.paidPrice && item.price && item.paidPrice !== item.price) {
    return `${paidPrice} (${regularPrice})${note}`;
  }

  return `${paidPrice}${note}`;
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
  step,
  placeholder,
  required,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  type?: string;
  min?: string;
  step?: string;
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
        step={step}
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
  optionLabels,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  optionLabels?: Record<string, string>;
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
            {optionLabels?.[option] || option || "-"}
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
