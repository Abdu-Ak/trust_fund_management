export const CANTEEN_CATEGORIES = {
  income: [
    { id: "annual_offer", en: "Annual Offer", ml: "വാർഷിക ഓഫർ" },
    { id: "special_offer", en: "Special Offers", ml: "സ്പെഷ്യൽ ഓഫർ" },
  ],
  expense: [
    { id: "groceries", en: "Groceries", ml: "പലചരക്ക്" },
    { id: "vegetables", en: "Vegetables", ml: "പച്ചക്കറി" },
    { id: "chicken", en: "Chicken", ml: "ചിക്കൻ" },
    { id: "beef", en: "Beef", ml: "ബീഫ്" },
    { id: "fish", en: "Fish", ml: "മീൻ" },
    { id: "gas", en: "Gas", ml: "ഗ്യാസ്" },
    { id: "wages", en: "Wages / Salary", ml: "പണിക്കൂലി" },
    { id: "others", en: "Others", ml: "മറ്റുള്ളവ" },
  ],
};

export type TransactionType = "income" | "expense";
export type TransactionStatus = "paid" | "partial" | "overdue";

export interface HistoryEntry {
  userId: string;
  userName: string;
  action: "created" | "updated" | "deleted";
  timestamp: string;
  changes?: Record<string, { from: unknown; to: unknown }>;
}

export interface CanteenTransaction {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  type: TransactionType;
  category: string;
  description: string;
  date: string;
  promised_amount: number;
  given_amount: number;
  status: TransactionStatus;
  history: string[]; // JSON-serialized HistoryEntry[]
  created_by: string;
  fiscal_year: number;
}

export function computeStatus(
  promised: number,
  given: number
): TransactionStatus {
  if (promised <= 0) return "paid";
  if (given >= promised) return "paid";
  if (given > 0) return "partial";
  return "overdue";
}

export function parseHistory(raw: string[]): HistoryEntry[] {
  return raw.map((s) => {
    try {
      return JSON.parse(s) as HistoryEntry;
    } catch {
      return { userId: "", userName: "Unknown", action: "updated", timestamp: new Date().toISOString() };
    }
  });
}

export function getCategoryLabel(
  categoryId: string,
  locale: "en" | "ml" = "en"
): string {
  const all = [...CANTEEN_CATEGORIES.income, ...CANTEEN_CATEGORIES.expense];
  const found = all.find((c) => c.id === categoryId);
  return found ? found[locale] : categoryId;
}
