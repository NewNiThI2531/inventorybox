export type RunningRecord = {
  id: string;
  date: string;
  title: string;
  runType: "easy" | "long" | "tempo" | "interval" | "recovery" | "race";
  distanceKm: number;
  durationMinutes: number;
  pace?: string;
  zone?: "zone1" | "zone2" | "zone3" | "zone4" | "zone5";
  route?: string;
  note?: string;
  imageUrl?: string;
  imageFileId?: string;
  created_at?: string;
  updated_at?: string;
};
