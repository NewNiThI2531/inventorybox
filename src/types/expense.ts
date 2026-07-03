export type ExpenseRecord = {
  id: string;
  date: string;
  title: string;
  amount: number;
  category: string;
  paymentMethod: "cash" | "transfer" | "card" | "wallet";
  merchant?: string;
  note?: string;
  receiptImageUrl?: string;
  receiptFileId?: string;
  created_at?: string;
  updated_at?: string;
};
