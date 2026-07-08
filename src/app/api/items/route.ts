import { createResourceRoute } from "../../../lib/api/resource-route";
import { mockItems } from "../../../data/mock-items";
import { itemMapper } from "../../../lib/supabase/mappers";
import type { PersonalItem } from "../../../types/item";

const route = createResourceRoute<PersonalItem>({
  sheet: "items",
  supabase: {
    table: "items",
    mapper: itemMapper,
  },
  mockData: mockItems,
  sort: (items) =>
    [...items].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "")),
  prepareCreate: (record) => {
    const now = new Date().toISOString();

    return {
      id: record.id || `item-${Date.now()}`,
      name: record.name?.trim() || "Untitled item",
      category: record.category || "Other",
      quantity: Number(record.quantity) || 1,
      unit: record.unit?.trim() || "piece",
      unitsPerPack:
        record.unitsPerPack === undefined || record.unitsPerPack === null
          ? undefined
          : Number(record.unitsPerPack) || undefined,
      packUnit: record.packUnit?.trim() || undefined,
      sizeValue:
        record.sizeValue === undefined || record.sizeValue === null
          ? undefined
          : Number(record.sizeValue) || undefined,
      sizeUnit: record.sizeUnit?.trim() || undefined,
      price:
        record.price === undefined || record.price === null
          ? undefined
          : Number(record.price) || 0,
      paidPrice:
        record.paidPrice === undefined || record.paidPrice === null
          ? undefined
          : Number(record.paidPrice) || 0,
      priceNote: record.priceNote?.trim() || undefined,
      rating:
        record.rating === undefined || record.rating === null
          ? undefined
          : Math.min(Math.max(Number(record.rating) || 0, 0), 5),
      status: record.status || "Available",
      note: record.note?.trim() || undefined,
      barcode: record.barcode?.trim() || undefined,
      imageUrl: record.imageUrl,
      imageFileId: record.imageFileId,
      created_at: record.created_at || now,
      updated_at: now,
    };
  },
});

export const GET = route.GET;
export const POST = route.POST;
export const PATCH = route.PATCH;
export const DELETE = route.DELETE;
