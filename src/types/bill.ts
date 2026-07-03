export type MonthlyBill = {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  status: "paid" | "unpaid";
  note?: string;
  attachmentFileId?: string;
  attachmentUrl?: string;
  created_at?: string;
  updated_at?: string;
};
