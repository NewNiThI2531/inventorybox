"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { createRecord, fetchRecords, uploadFile } from "../../lib/client/api";
import type { PersonalItem } from "../../types/item";
import { BarcodeScanner } from "./barcode-scanner";

const ITEMS_STORAGE_KEY = "inventorybox_items";
const stockUnits = ["piece", "pack", "box", "bottle", "bag", "tube", "jar", "can"];
const packUnits = ["piece", "bottle", "can", "sachet", "tablet", "bag", "roll"];
const sizeUnits = ["", "ml", "L", "g", "kg", "oz", "tablet", "piece"];

const cartOptionLabels = {
  th: {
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
    units: {},
    sizeUnits: { "": "Not specified" },
  },
} as const;

type ItemsCartPageProps = {
  initialItems: PersonalItem[];
  locale: "th" | "en";
};

type CartFormState = {
  selectedItemId: string;
  name: string;
  barcode: string;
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
  category: string;
  status: string;
  note: string;
};

type CartItem = PersonalItem & {
  tempId: string;
  imagePreview?: string;
  imageFile?: File;
};

const initialCartForm: CartFormState = {
  selectedItemId: "",
  name: "",
  barcode: "",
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
  category: "Other",
  status: "Available",
  note: "",
};

const cartCopy = {
  th: {
    addToCartTitle: "เพิ่มเข้ารายการซื้อ",
    addToCartDescription: "เพิ่มชั่วคราวก่อนคิดเงิน ยังไม่บันทึกลงรายการจริง",
    items: "ของใช้",
    selectSavedItem: "เลือกจากรายการเดิม",
    manualOption: "กรอกเอง / สแกนของใหม่",
    itemName: "ชื่อสินค้า",
    itemPlaceholder: "เช่น น้ำดื่ม",
    quantity: "จำนวน",
    unit: "หน่วย",
    regularPrice: "ราคาปกติ",
    paidPrice: "ราคาส่วนลด",
    priceNote: "หมายเหตุราคา",
    priceNotePlaceholder: "สมาชิก / โปรโมชัน",
    barcode: "บาร์โค้ด",
    packDetail: "รายละเอียดแพ็ก",
    packDescription: "เช่น 1 pack x 6 bottle x 1.5 L",
    unitsPerPack: "จำนวน / แพ็ก",
    packUnit: "หน่วยในแพ็ก",
    sizePerUnit: "ขนาด / ชิ้น",
    sizeUnit: "หน่วยขนาด",
    identifyItem: "ระบุสินค้า",
    identifyDescription: "ถ่ายรูปหรือสแกนบาร์โค้ดเพื่อจำของชิ้นนั้น",
    takePhoto: "ถ่ายรูป",
    mockBarcode: "เติมบาร์โค้ดตัวอย่าง",
    scanBarcode: "สแกนบาร์โค้ด",
    scannerTitle: "สแกนบาร์โค้ด",
    scannerDescription: "หันกล้องไปที่บาร์โค้ดบนสินค้า ระบบจะเติมเลขให้อัตโนมัติ",
    scannerUnsupported:
      "เบราว์เซอร์นี้ยังไม่รองรับการสแกนบาร์โค้ด หรือไม่สามารถเปิดกล้องได้",
    mockPhoto: "เติมจากภาพตัวอย่าง",
    addToCart: "เพิ่มเข้ารายการ",
    cartPreview: "รายการก่อนบันทึก",
    cartDescription: "ลบหรือเปลี่ยนใจก่อนได้ ราคารีเซตทันที",
    total: "รวม",
    emptyTitle: "ยังไม่มีรายการ",
    emptyDescription: "เพิ่มของที่กำลังซื้อเข้ามา แล้วดูราคารวมก่อนบันทึกจริง",
    remove: "ลบ",
    itemsInCart: "รายการในตะกร้า",
    saveAll: "บันทึกทั้งหมด",
    saving: "กำลังบันทึก...",
    saved: "บันทึกรายการซื้อทั้งหมดแล้ว",
    saveError: "บันทึก cart ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    noPrice: "ยังไม่มีราคา",
    paid: "จ่ายจริง",
    regular: "ปกติ",
    quantityPlaceholder: "เช่น 1",
    regularPricePlaceholder: "เช่น 100",
    paidPricePlaceholder: "เช่น 89",
    barcodePlaceholder: "สแกนหรือกรอกเลขบาร์โค้ด",
  },
  en: {
    addToCartTitle: "Add to cart",
    addToCartDescription: "Add items temporarily before checkout. Nothing is saved yet.",
    items: "Items",
    selectSavedItem: "Select saved item",
    manualOption: "Manual / scan new item",
    itemName: "Item name",
    itemPlaceholder: "e.g. Drinking water",
    quantity: "Quantity",
    unit: "Unit",
    regularPrice: "Regular price",
    paidPrice: "Discounted price",
    priceNote: "Price note",
    priceNotePlaceholder: "Member / promo",
    barcode: "Barcode",
    packDetail: "Pack detail",
    packDescription: "Example: 1 pack x 6 bottles x 1.5 L",
    unitsPerPack: "Units / pack",
    packUnit: "Pack unit",
    sizePerUnit: "Size / unit",
    sizeUnit: "Size unit",
    identifyItem: "Identify item",
    identifyDescription: "Take a photo or scan a barcode to identify it.",
    takePhoto: "Take photo",
    mockBarcode: "Fill barcode example",
    scanBarcode: "Scan barcode",
    scannerTitle: "Scan barcode",
    scannerDescription:
      "Point the camera at the product barcode. The field will fill automatically.",
    scannerUnsupported:
      "This browser does not support barcode scanning or camera access failed.",
    mockPhoto: "Fill from image example",
    addToCart: "Add to cart",
    cartPreview: "Cart preview",
    cartDescription: "Remove items before saving. The total updates immediately.",
    total: "Total",
    emptyTitle: "Cart is empty",
    emptyDescription: "Add shopping items here and check the total before saving.",
    remove: "Remove",
    itemsInCart: "items in cart",
    saveAll: "Save all items",
    saving: "Saving...",
    saved: "Saved all cart items.",
    saveError: "Could not save cart. Please try again.",
    noPrice: "No price",
    paid: "Paid",
    regular: "Regular",
    quantityPlaceholder: "e.g. 1",
    regularPricePlaceholder: "e.g. 100",
    paidPricePlaceholder: "e.g. 89",
    barcodePlaceholder: "Scan or enter barcode",
  },
} as const;

type CartCopy = (typeof cartCopy)[keyof typeof cartCopy];

export function ItemsCartPage({ initialItems, locale }: ItemsCartPageProps) {
  const copy = cartCopy[locale];
  const [catalogItems, setCatalogItems] = useState<PersonalItem[]>(initialItems);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [form, setForm] = useState(initialCartForm);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    fetchRecords<PersonalItem>("/api/items")
      .then((response) => {
        if (isMounted) {
          setCatalogItems(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + getEffectivePrice(item) * item.quantity,
        0
      ),
    [cartItems]
  );

  function updateForm(field: keyof CartFormState, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function selectCatalogItem(itemId: string) {
    const item = catalogItems.find((catalogItem) => catalogItem.id === itemId);

    updateForm("selectedItemId", itemId);

    if (!item) {
      return;
    }

    setForm({
      selectedItemId: itemId,
      name: item.name,
      barcode: item.barcode || "",
      quantity: "",
      unit: item.unit || "piece",
      unitsPerPack: item.unitsPerPack ? String(item.unitsPerPack) : "",
      packUnit: item.packUnit || "piece",
      sizeValue: item.sizeValue ? String(item.sizeValue) : "",
      sizeUnit: item.sizeUnit || "",
      price: item.price ? String(item.price) : "",
      paidPrice: item.paidPrice ? String(item.paidPrice) : "",
      priceNote: item.priceNote || "",
      rating: item.rating ? String(item.rating) : "0",
      category: item.category || "Other",
      status: item.status || "Available",
      note: item.note || "",
    });
    setImagePreview(item.imageUrl || "");
    setImageFile(null);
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
    setForm((currentForm) => ({
      ...currentForm,
      barcode: "8850001999999",
      name: currentForm.name || "Scanned item",
      category: currentForm.category || "Other",
      price: currentForm.price || "99",
      paidPrice: currentForm.paidPrice || "89",
      priceNote: currentForm.priceNote || "Member price",
    }));
  }

  function handleMockImageScan() {
    setForm((currentForm) => ({
      ...currentForm,
      name: currentForm.name || "Photo detected item",
      category: currentForm.category || "Other",
      note: currentForm.note || "Auto-filled from cart photo scan",
    }));
  }

  function resetForm() {
    setForm(initialCartForm);
    setImagePreview("");
    setImageFile(null);
  }

  function addToCart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const now = new Date().toISOString();
    const item: CartItem = {
      tempId: `cart-${Date.now()}`,
      id: `item-${Date.now()}`,
      name: form.name.trim(),
      category: form.category || "Other",
      quantity: Number(form.quantity) || 1,
      unit: form.unit || "piece",
      unitsPerPack: form.unitsPerPack ? Number(form.unitsPerPack) || undefined : undefined,
      packUnit: form.unitsPerPack ? form.packUnit || undefined : undefined,
      sizeValue: form.sizeValue ? Number(form.sizeValue) || undefined : undefined,
      sizeUnit: form.sizeValue ? form.sizeUnit || undefined : undefined,
      price: form.price ? Number(form.price) || 0 : undefined,
      paidPrice: form.paidPrice ? Number(form.paidPrice) || 0 : undefined,
      priceNote: form.priceNote.trim() || undefined,
      rating: Number(form.rating) || undefined,
      status: form.status || "Available",
      barcode: form.barcode.trim() || undefined,
      note: form.note.trim() || undefined,
      imageUrl: imageFile ? undefined : imagePreview || undefined,
      imageFileId: undefined,
      imagePreview,
      imageFile: imageFile || undefined,
      created_at: now,
      updated_at: now,
    };

    setCartItems((currentItems) => [item, ...currentItems]);
    resetForm();
  }

  function removeFromCart(tempId: string) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.tempId !== tempId)
    );
  }

  async function saveCart() {
    setIsSaving(true);
    setMessage("");

    try {
      const savedItems: PersonalItem[] = [];

      for (const cartItem of cartItems) {
        let imageUrl = cartItem.imageUrl;
        let imageFileId = cartItem.imageFileId;

        if (cartItem.imageFile) {
          const uploaded = await uploadFile(cartItem.imageFile);

          imageUrl = uploaded.data.url || imageUrl;
          imageFileId = uploaded.data.fileId || imageFileId;
        }

        const { tempId, imagePreview: _imagePreview, imageFile: _imageFile, ...item } = cartItem;
        void tempId;
        void _imagePreview;
        void _imageFile;

        const created = await createRecord<PersonalItem>("/api/items", {
          ...item,
          imageUrl,
          imageFileId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        savedItems.push(created.data);
      }

      const nextCatalogItems = [...savedItems, ...catalogItems];

      setCatalogItems(nextCatalogItems);
      window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(nextCatalogItems));
      setCartItems([]);
      setMessage(copy.saved);
    } catch {
      setMessage(copy.saveError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              {copy.addToCartTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {copy.addToCartDescription}
            </p>
          </div>
          <Link
            href="/items"
            className="app-secondary-action rounded-lg px-3 py-2 text-xs font-bold"
          >
            {copy.items}
          </Link>
        </div>

        <form onSubmit={addToCart} className="mt-5 grid gap-4">
          <div>
            <label
              htmlFor="cart-existing-item"
              className="text-sm font-semibold text-slate-800"
            >
              {copy.selectSavedItem}
            </label>
            <select
              id="cart-existing-item"
              value={form.selectedItemId}
              onChange={(event) => selectCatalogItem(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#3381B1] focus:ring-4 focus:ring-[#3381B1]/20"
            >
              <option value="">{copy.manualOption}</option>
              {catalogItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <TextField
            id="cart-name"
            label={copy.itemName}
            value={form.name}
            placeholder={copy.itemPlaceholder}
            onChange={(value) => updateForm("name", value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="cart-quantity"
              label={copy.quantity}
              type="number"
              min="1"
              value={form.quantity}
              placeholder={copy.quantityPlaceholder}
              onChange={(value) => updateForm("quantity", value)}
              required
            />
            <SelectField
              id="cart-unit"
              label={copy.unit}
              value={form.unit}
              options={stockUnits}
              optionLabels={cartOptionLabels[locale].units}
              onChange={(value) => updateForm("unit", value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="cart-price"
              label={copy.regularPrice}
              type="number"
              min="0"
              value={form.price}
              placeholder={copy.regularPricePlaceholder}
              onChange={(value) => updateForm("price", value)}
            />
            <TextField
              id="cart-paid-price"
              label={copy.paidPrice}
              type="number"
              min="0"
              value={form.paidPrice}
              placeholder={copy.paidPricePlaceholder}
              onChange={(value) => updateForm("paidPrice", value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="cart-price-note"
              label={copy.priceNote}
              value={form.priceNote}
              placeholder={copy.priceNotePlaceholder}
              onChange={(value) => updateForm("priceNote", value)}
            />
            <TextField
              id="cart-barcode"
              label={copy.barcode}
              value={form.barcode}
              placeholder={copy.barcodePlaceholder}
              onChange={(value) => updateForm("barcode", value)}
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-950">{copy.packDetail}</p>
            <p className="mt-1 text-xs text-slate-500">
              {copy.packDescription}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <TextField
                id="cart-units-per-pack"
                label={copy.unitsPerPack}
                type="number"
                min="0"
                value={form.unitsPerPack}
                placeholder="6"
                onChange={(value) => updateForm("unitsPerPack", value)}
              />
              <SelectField
                id="cart-pack-unit"
              label={copy.packUnit}
              value={form.packUnit}
              options={packUnits}
              optionLabels={cartOptionLabels[locale].units}
              onChange={(value) => updateForm("packUnit", value)}
            />
              <TextField
                id="cart-size"
                label={copy.sizePerUnit}
                type="number"
                min="0"
                step="0.01"
                value={form.sizeValue}
                placeholder="1.5"
                onChange={(value) => updateForm("sizeValue", value)}
              />
              <SelectField
                id="cart-size-unit"
              label={copy.sizeUnit}
              value={form.sizeUnit}
              options={sizeUnits}
              optionLabels={cartOptionLabels[locale].sizeUnits}
              onChange={(value) => updateForm("sizeUnit", value)}
            />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-950">
              {copy.identifyItem}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {copy.identifyDescription}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="grid aspect-video cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-[var(--app-border-strong)] bg-[var(--app-surface-soft)] text-center text-sm text-[var(--app-muted)]">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Cart item preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="px-4">{copy.takePhoto}</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => setIsBarcodeScannerOpen(true)}
                  className="h-10 rounded-lg border border-[#3381B1]/35 bg-[#E8F3F8] text-sm font-bold text-[#0C2C5B] hover:bg-[#D8ECF6]"
                >
                  {copy.scanBarcode}
                </button>
                <button
                  type="button"
                  onClick={handleMockBarcodeScan}
                  className="h-10 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  {copy.mockBarcode}
                </button>
                <button
                  type="button"
                  onClick={handleMockImageScan}
                  className="h-10 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  {copy.mockPhoto}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition"
          >
            {copy.addToCart}
          </button>
        </form>
      </section>

      <section className="grid gap-6">
        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] p-5 shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {copy.cartPreview}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {copy.cartDescription}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0C2C5B] px-5 py-3 text-white shadow-[0_12px_26px_rgba(12,44,91,0.18)]">
              <p className="text-xs font-semibold text-[#BAE3FA]">
                {copy.total}
              </p>
              <p className="text-2xl font-black">
                {cartTotal.toLocaleString()} THB
              </p>
            </div>
          </div>

          {message ? (
            <div className="mt-4 rounded-lg border border-[#3381B1]/25 bg-[#E8F3F8] px-3 py-2 text-sm font-semibold text-[#0C2C5B]">
              {message}
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-[#D8E2EA] bg-[#FAFCFE] shadow-[0_10px_30px_rgba(12,44,91,0.06)]">
          {cartItems.length ? (
            <div className="divide-y divide-slate-100">
              {cartItems.map((item) => (
                <article key={item.tempId} className="p-4 sm:p-5">
                  <div className="grid gap-4 sm:grid-cols-[72px_1fr_auto] sm:items-center">
                    <CartThumb item={item} />
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-950">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatItemAmount(item)}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#0C2C5B]">
                        {(getEffectivePrice(item) * item.quantity).toLocaleString()} THB
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {formatPrice(item, copy)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.tempId)}
                      className="h-10 rounded-lg border border-[#F18846]/35 bg-[#FFF0E7] px-4 text-sm font-bold text-[#9A3F16] hover:bg-[#F8D0BA]"
                    >
                      {copy.remove}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-lg font-bold text-slate-950">
                {copy.emptyTitle}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {copy.emptyDescription}
              </p>
            </div>
          )}
        </section>

        <div className="sticky bottom-4 z-10 rounded-2xl border border-[#0C2C5B]/20 bg-[var(--app-surface)] p-4 shadow-[0_18px_40px_rgba(12,44,91,0.18)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                {cartItems.length} {copy.itemsInCart}
              </p>
              <p className="text-2xl font-black text-slate-950">
                {cartTotal.toLocaleString()} THB
              </p>
            </div>
            <button
              type="button"
              onClick={saveCart}
              disabled={!cartItems.length || isSaving}
              className="app-primary-action h-11 rounded-lg px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? copy.saving : copy.saveAll}
            </button>
          </div>
        </div>
      </section>

      <BarcodeScanner
        isOpen={isBarcodeScannerOpen}
        title={copy.scannerTitle}
        description={copy.scannerDescription}
        unsupportedMessage={copy.scannerUnsupported}
        closeLabel={copy.remove}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onDetected={(barcode) => updateForm("barcode", barcode)}
      />
    </div>
  );
}

function CartThumb({ item }: { item: CartItem }) {
  const imageUrl = item.imagePreview || item.imageUrl;

  if (imageUrl) {
    return (
      <div className="size-[4.5rem] overflow-hidden rounded-xl bg-[var(--app-surface-muted)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={item.name} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className="grid size-[4.5rem] place-items-center rounded-xl border border-[var(--app-border)] bg-[linear-gradient(135deg,#E8F3F8,#FFF7DF)] text-sm font-black text-[#0C2C5B]">
      {item.name.slice(0, 2).toUpperCase() || "IB"}
    </div>
  );
}

function formatItemAmount(item: PersonalItem) {
  const base = `${item.quantity} ${item.unit || "piece"}`.trim();
  const pack =
    item.unitsPerPack && item.packUnit
      ? ` x ${item.unitsPerPack} ${item.packUnit}`
      : "";
  const size =
    item.sizeValue && item.sizeUnit ? ` x ${item.sizeValue} ${item.sizeUnit}` : "";

  return `${base}${pack}${size}`;
}

function getEffectivePrice(item: PersonalItem) {
  return item.paidPrice ?? item.price ?? 0;
}

function formatPrice(item: PersonalItem, copy: CartCopy) {
  if (!item.price && !item.paidPrice) {
    return copy.noPrice;
  }

  const regularPrice = item.price ? `${item.price.toLocaleString()} THB` : "-";
  const paidPrice = item.paidPrice
    ? `${item.paidPrice.toLocaleString()} THB`
    : regularPrice;
  const note = item.priceNote ? ` · ${item.priceNote}` : "";

  if (item.paidPrice && item.price && item.paidPrice !== item.price) {
    return `${copy.paid} ${paidPrice} · ${copy.regular} ${regularPrice}${note}`;
  }

  return `${copy.paid} ${paidPrice}${note}`;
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
