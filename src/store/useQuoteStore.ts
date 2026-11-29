// src/store/useQuoteStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { QuoteItem } from "@/types/product";

interface QuoteStore {
  items: QuoteItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: QuoteItem) => void;
  removeItem: (id: string) => void;
  clearQuote: () => void;
}

export const useQuoteStore = create<QuoteStore>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,

      setDrawerOpen: (open) => set({ isDrawerOpen: open }),

      addItem: (newItem) =>
        set((state) => ({
          items: [...state.items, newItem],
          isDrawerOpen: true, // Automatically slide open the drawer when an item is added!
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clearQuote: () => set({ items: [] }),
    }),
    {
      name: "steelspec-quote-cart", // Key name in browser localStorage
      // Only persist 'items' so the drawer doesn't stay stuck open on page reload
      partialize: (state) => ({ items: state.items }),
    }
  )
);