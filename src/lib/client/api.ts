export type ApiListResponse<T> = {
  data: T[];
  source?: "neon" | "supabase" | "google" | "mock";
};

export type ApiItemResponse<T> = {
  data: T;
  source?: "cloudinary" | "supabase" | "google" | "mock";
};

export async function fetchRecords<T>(path: string) {
  const response = await fetch(path, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }

  return (await response.json()) as ApiListResponse<T>;
}

export async function createRecord<T>(path: string, record: T) {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(record),
  });

  if (!response.ok) {
    throw new Error(`Failed to create record at ${path}`);
  }

  return (await response.json()) as ApiItemResponse<T>;
}

export async function updateRecord<T>(path: string, patch: Partial<T>) {
  const response = await fetch(path, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patch),
  });

  if (!response.ok) {
    throw new Error(`Failed to update record at ${path}`);
  }

  return (await response.json()) as ApiItemResponse<T>;
}

export async function deleteRecord<T>(path: string, id: string) {
  const response = await fetch(path, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id }),
  });

  if (!response.ok) {
    throw new Error(`Failed to delete record at ${path}`);
  }

  return (await response.json()) as ApiItemResponse<T>;
}

export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.set("file", file);

  const response = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload file");
  }

  return (await response.json()) as ApiItemResponse<{
    fileId: string;
    url: string;
    name: string;
  }>;
}
