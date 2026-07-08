import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "../../../lib/api/auth";
import {
  getImageBackend,
  getInvalidImageBackendMessage,
} from "../../../lib/api/image-backend";
import { isCloudinaryConfigured } from "../../../lib/cloudinary/config";
import { uploadItemImageToCloudinary } from "../../../lib/cloudinary/upload";
import { uploadToDrive } from "../../../lib/google/apps-script-client";
import { isGoogleAppsScriptConfigured } from "../../../lib/google/config";
import { isSupabaseConfigured } from "../../../lib/supabase/config";
import { uploadItemImageToSupabase } from "../../../lib/supabase/storage";

export async function POST(request: NextRequest) {
  const unauthorized = await requireApiSession(request);

  if (unauthorized) {
    return unauthorized;
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Missing file" }, { status: 400 });
  }

  const backend = getImageBackend();

  if (backend === "invalid") {
    return NextResponse.json(
      { message: getInvalidImageBackendMessage() },
      { status: 500 }
    );
  }

  if (backend === "cloudinary" && !isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        message:
          "IMAGE_BACKEND is set to cloudinary, but Cloudinary environment variables are missing.",
      },
      { status: 500 }
    );
  }

  if (backend === "supabase" && !isSupabaseConfigured()) {
    return NextResponse.json(
      {
        message:
          "IMAGE_BACKEND is set to supabase, but Supabase environment variables are missing.",
      },
      { status: 500 }
    );
  }

  if (backend === "google" && !isGoogleAppsScriptConfigured()) {
    return NextResponse.json(
      {
        message:
          "IMAGE_BACKEND is set to google, but Google Apps Script environment variables are missing.",
      },
      { status: 500 }
    );
  }

  if (
    (backend === "cloudinary" || backend === "auto") &&
    isCloudinaryConfigured()
  ) {
    const uploaded = await uploadItemImageToCloudinary(file);

    return NextResponse.json({
      data: uploaded,
      source: "cloudinary",
    });
  }

  if ((backend === "supabase" || backend === "auto") && isSupabaseConfigured()) {
    const uploaded = await uploadItemImageToSupabase(file);

    return NextResponse.json({
      data: uploaded,
      source: "supabase",
    });
  }

  if (backend === "mock" || !isGoogleAppsScriptConfigured()) {
    return NextResponse.json({
      data: {
        fileId: "",
        url: "",
        name: file.name,
      },
      source: "mock",
    });
  }

  const arrayBuffer = await file.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const uploaded = await uploadToDrive({
    fileName: file.name,
    mimeType: file.type || "application/octet-stream",
    base64,
  });

  return NextResponse.json({
    data: uploaded,
    source: "google",
  });
}
