import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { ProductItem } from '../types.ts';

export interface InquiryListEntry {
  productId: string;
  sku: string;
  name: string;
  brand: string;
  packSize: string;
  cases: number;
}

interface InquiryListContextValue {
  items: InquiryListEntry[];
  totalItems: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (product: ProductItem) => void;
  removeItem: (productId: string) => void;
  updateCases: (productId: string, delta: number) => void;
  clearList: () => void;
  hasItem: (productId: string) => boolean;
  buildSummaryText: () => string;
}

const STORAGE_KEY = 'ktown_inquiry_list_v1';

const InquiryListContext = createContext<InquiryListContextValue | null>(null);

function loadStoredItems(): InquiryListEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((i) => i && typeof i.productId === 'string' && typeof i.sku === 'string')
      .slice(0, 50)
      .map((i) => ({
        productId: String(i.productId),
        sku: String(i.sku),
        name: String(i.name || ''),
        brand: String(i.brand || ''),
        packSize: String(i.packSize || ''),
        cases: Math.max(1, Math.min(999, Number(i.cases) || 1)),
      }));
  } catch {
    return [];
  }
}

export function InquiryListProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InquiryListEntry[]>(() => loadStoredItems());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota / storage errors
    }
  }, [items]);

  const addItem = useCallback((product: ProductItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, cases: Math.min(999, i.cases + 1) } : i,
        );
      }
      if (prev.length >= 50) return prev;
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          packSize: product.packSize,
          cases: 1,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateCases = useCallback((productId: string, delta: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, cases: Math.max(1, Math.min(999, i.cases + delta)) }
          : i,
      ),
    );
  }, []);

  const clearList = useCallback(() => {
    setItems([]);
  }, []);

  const hasItem = useCallback(
    (productId: string) => items.some((i) => i.productId === productId),
    [items],
  );

  const buildSummaryText = useCallback(
    () =>
      items
        .map((i) => `${i.sku} — ${i.name} (est. ${i.cases} ${i.cases === 1 ? 'case' : 'cases'})`)
        .join('\n'),
    [items],
  );

  return (
    <InquiryListContext.Provider
      value={{
        items,
        totalItems: items.length,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateCases,
        clearList,
        hasItem,
        buildSummaryText,
      }}
    >
      {children}
    </InquiryListContext.Provider>
  );
}

export function useInquiryList(): InquiryListContextValue {
  const ctx = useContext(InquiryListContext);
  if (!ctx) {
    throw new Error('useInquiryList must be used within InquiryListProvider');
  }
  return ctx;
}
