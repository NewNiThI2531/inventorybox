export type NoteRecord = {
  id: string;
  type: "note" | "task";
  title: string;
  content?: string;
  category?: string;
  status: "active" | "done" | "archived";
  priority?: "low" | "medium" | "high";
  dueDate?: string;
  dueTime?: string;
  remindAt?: string;
  created_at?: string;
  updated_at?: string;
};
