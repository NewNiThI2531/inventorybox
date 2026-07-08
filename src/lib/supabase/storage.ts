import { createSupabaseServerClient } from "./server";

const ITEM_IMAGES_BUCKET =
  process.env.SUPABASE_ITEM_IMAGES_BUCKET || "item-images";

export async function uploadItemImageToSupabase(file: File) {
  const supabase = createSupabaseServerClient();
  const extension = file.name.split(".").pop() || "bin";
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
  const filePath = `items/${Date.now()}-${crypto.randomUUID()}-${safeName || `image.${extension}`}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { data, error } = await supabase.storage
    .from(ITEM_IMAGES_BUCKET)
    .upload(filePath, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data: publicUrlData } = supabase.storage
    .from(ITEM_IMAGES_BUCKET)
    .getPublicUrl(data.path);

  return {
    fileId: data.path,
    url: publicUrlData.publicUrl,
    name: file.name,
  };
}

