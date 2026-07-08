import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

const CLOUDINARY_UPLOAD_FOLDER =
  process.env.CLOUDINARY_UPLOAD_FOLDER || "inventorybox/items";

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function uploadBuffer(buffer: Buffer, fileName: string, mimeType: string) {
  configureCloudinary();

  return new Promise<UploadApiResponse>((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder: CLOUDINARY_UPLOAD_FOLDER,
        resource_type: "image",
        use_filename: true,
        unique_filename: true,
        filename_override: fileName,
        context: {
          source: "inventorybox",
          original_filename: fileName,
          mime_type: mimeType,
        },
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed."));
          return;
        }

        resolve(result);
      }
    );

    upload.end(buffer);
  });
}

export async function uploadItemImageToCloudinary(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const uploaded = await uploadBuffer(
    buffer,
    file.name,
    file.type || "application/octet-stream"
  );

  return {
    fileId: uploaded.public_id,
    url: uploaded.secure_url,
    name: file.name,
  };
}

