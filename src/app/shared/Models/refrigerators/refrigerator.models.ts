export interface RefrigeratorItem {
  id: number;
  refrigeratorId: number;
  date: string;
  sackCount: number;
  weight: number;
  description: string | null;
  ownerName: string | null;
  imagePath: string | null;
}

export interface RefrigeratorExpense {
  id: number;
  refrigeratorId: number;
  date: string;
  amount: number;
  description: string;
  notes: string | null;
}

export interface Refrigerator {
  id: number;
  name: string;
  notes: string | null;
  receiptImagePath: string | null;
  createdAt: string;
  items: RefrigeratorItem[];
  expenses: RefrigeratorExpense[];
  totalSackCount: number;
  totalWeight: number;
  totalExpenses: number;
  /** الشكاير اللى خرجت من التلاجة دى فى فواتير التجار. */
  soldSackCount: number;
  /** الشكاير المتبقية جوه التلاجة = الإجمالى − المباع. */
  remainingSackCount: number;
  soldWeight: number;
  remainingWeight: number;
}

export interface CreateRefrigeratorRequest {
  name: string;
  notes: string | null;
}

export interface UpdateRefrigeratorRequest extends CreateRefrigeratorRequest {
  id: number;
}

export interface RefrigeratorItemInput {
  date: string;
  sackCount: number;
  weight: number;
  description: string | null;
  ownerName: string | null;
}

export interface RefrigeratorExpenseInput {
  date: string;
  amount: number;
  description: string;
  notes: string | null;
}

export interface RefrigeratorsSummary {
  count: number;
  totalSackCount: number;
  totalWeight: number;
  totalExpenses: number;
  totalSoldSackCount: number;
  totalRemainingSackCount: number;
  totalSoldWeight: number;
  totalRemainingWeight: number;
}
