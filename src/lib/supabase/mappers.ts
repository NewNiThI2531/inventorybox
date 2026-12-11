import type { PersonalItem } from "../../types/item";
import type { ShoppingCartItem } from "../../types/shopping-cart";
import type { RecordMapper } from "./records";

function text(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : Number(value) || 0;
}

function nullableNumber(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }

  return Number(value) || undefined;
}

function compact(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined)
  );
}

export const itemMapper: RecordMapper<PersonalItem> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      name: record.name,
      category: record.category,
      quantity: record.quantity,
      unit: record.unit,
      units_per_pack: record.unitsPerPack,
      pack_unit: record.packUnit,
      size_value: record.sizeValue,
      size_unit: record.sizeUnit,
      price: record.price,
      paid_price: record.paidPrice,
      price_note: record.priceNote,
      rating: record.rating,
      status: record.status,
      barcode: record.barcode,
      image_url: record.imageUrl,
      image_file_id: record.imageFileId,
      note: record.note,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    name: text(row.name) || "",
    category: text(row.category) || "Other",
    quantity: numberValue(row.quantity),
    unit: text(row.unit),
    unitsPerPack: nullableNumber(row.units_per_pack),
    packUnit: text(row.pack_unit),
    sizeValue: nullableNumber(row.size_value),
    sizeUnit: text(row.size_unit),
    price: nullableNumber(row.price),
    paidPrice: nullableNumber(row.paid_price),
    priceNote: text(row.price_note),
    rating: nullableNumber(row.rating),
    status: text(row.status),
    barcode: text(row.barcode),
    imageUrl: text(row.image_url),
    imageFileId: text(row.image_file_id),
    note: text(row.note),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};

export const shoppingCartItemMapper: RecordMapper<ShoppingCartItem> = {
  toDatabase: (record) =>
    compact({
      id: record.id,
      name: record.name,
      category: record.category,
      quantity: record.quantity,
      unit: record.unit,
      price: record.price,
      paid_price: record.paidPrice,
      status: record.status,
      image_url: record.imageUrl,
      image_file_id: record.imageFileId,
      created_at: record.created_at,
      updated_at: record.updated_at,
    }),
  fromDatabase: (row) => ({
    id: text(row.id) || "",
    name: text(row.name) || "",
    category: text(row.category) || "Other",
    quantity: numberValue(row.quantity),
    unit: text(row.unit),
    price: nullableNumber(row.price),
    paidPrice: nullableNumber(row.paid_price),
    status: "pending",
    imageUrl: text(row.image_url),
    imageFileId: text(row.image_file_id),
    created_at: text(row.created_at),
    updated_at: text(row.updated_at),
  }),
};
