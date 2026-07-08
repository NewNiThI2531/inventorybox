"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fetchRecords } from "../../lib/client/api";
import { ThemeToggle } from "../layout/theme-toggle";
import type { PersonalItem } from "../../types/item";
import { ShoppingList } from "./items-manager";

const ITEMS_STORAGE_KEY = "inventorybox_items";

export function ShoppingListPage() {
  const [items, setItems] = useState<PersonalItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const storedItems = window.localStorage.getItem(ITEMS_STORAGE_KEY);

    return storedItems ? (JSON.parse(storedItems) as PersonalItem[]) : [];
  });
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    let isMounted = true;

    fetchRecords<PersonalItem>("/api/items")
      .then((response) => {
        if (isMounted) {
          setItems(response.data);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (selectedCategory === "All") {
      return items;
    }

    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <main className="app-page">
      <div className="app-shell max-w-6xl">
        <header className="app-page-header rounded-2xl p-5">
          <Link
            href="/items"
            className="app-secondary-action inline-flex rounded-xl px-3 py-2 text-sm font-bold transition hover:-translate-y-0.5"
          >
            Back to items
          </Link>

          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-950">
                Shopping list
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                หน้า list แยกสำหรับเปิดดูตอนซื้อของ เลือกดูทั้งหมดหรือแยกตามหมวดหมู่
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ThemeToggle />
              <div className="app-status-pill rounded-xl px-4 py-3 text-sm font-semibold">
                {visibleItems.length} items
              </div>
            </div>
          </div>
        </header>

        <ShoppingList
          items={visibleItems}
          allItems={items}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </div>
    </main>
  );
}
