import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "../../../../lib/api/auth";
import { getDataBackend } from "../../../../lib/api/data-backend";
import { isNeonConfigured } from "../../../../lib/neon/config";
import {
  createNeonRecord,
  deleteNeonRecord,
  listNeonRecords,
} from "../../../../lib/neon/records";
import { isSupabaseConfigured } from "../../../../lib/supabase/config";
import {
  itemMapper,
  shoppingCartItemMapper,
} from "../../../../lib/supabase/mappers";
import {
  createSupabaseRecord,
  deleteSupabaseRecord,
  listSupabaseRecords,
} from "../../../../lib/supabase/records";
import type { PersonalItem } from "../../../../types/item";
import type { ShoppingCartItem } from "../../../../types/shopping-cart";

export async function POST(request: NextRequest) {
  const unauthorized = await requireApiSession(request);

  if (unauthorized) {
    return unauthorized;
  }

  const backend = getDataBackend();

  if (backend === "mock") {
    return NextResponse.json({
      data: [],
      source: "mock",
    });
  }

  const shouldUseNeon =
    (backend === "neon" || backend === "auto") && isNeonConfigured();
  const shouldUseSupabase =
    !shouldUseNeon &&
    (backend === "supabase" || backend === "auto") &&
    isSupabaseConfigured();

  if (shouldUseNeon || shouldUseSupabase) {
    const listRecords = shouldUseNeon ? listNeonRecords : listSupabaseRecords;
    const createRecord = shouldUseNeon
      ? createNeonRecord
      : createSupabaseRecord;
    const deleteRecord = shouldUseNeon
      ? deleteNeonRecord
      : deleteSupabaseRecord;

    const pendingItems = await listRecords<ShoppingCartItem>(
      "shopping_cart_items",
      shoppingCartItemMapper
    );
    const createdItems: PersonalItem[] = [];

    for (const pendingItem of pendingItems) {
      const now = new Date().toISOString();
      const createdItem = await createRecord<PersonalItem>(
        "items",
        {
          id: `item-${Date.now()}-${createdItems.length}`,
          name: pendingItem.name,
          category: pendingItem.category,
          quantity: pendingItem.quantity,
          unit: pendingItem.unit,
          price: pendingItem.price,
          paidPrice: pendingItem.paidPrice,
          status: "Available",
          imageUrl: pendingItem.imageUrl,
          imageFileId: pendingItem.imageFileId,
          created_at: now,
          updated_at: now,
        },
        itemMapper
      );

      await deleteRecord("shopping_cart_items", pendingItem.id);
      createdItems.push(createdItem);
    }

    return NextResponse.json({
      data: createdItems,
      source: shouldUseNeon ? "neon" : "supabase",
    });
  }

  return NextResponse.json(
    {
      message:
        "Shopping cart checkout requires Neon or Supabase. Configure DATABASE_URL or Supabase environment variables.",
    },
    { status: 500 }
  );
}
