export type WorkoutRecord = {
  id: string;
  date: string;
  dayOfWeek: string;
  workoutType: "cardio" | "strength" | "mobility" | "rest" | "mixed";
  title: string;
  durationMinutes: number;
  status: "planned" | "done" | "skipped";
  note?: string;
  created_at?: string;
  updated_at?: string;
};
