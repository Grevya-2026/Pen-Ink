"use server";

import { uploadQuestionMedia, signedQuestionUrl } from "@/lib/storage";
import { isAuthenticated } from "@/lib/auth";

// Called from the create-test form as the teacher attaches an image or records
// a voice note. Uploads immediately and returns the stored path + a signed URL
// for instant preview. The path is what gets saved with the question.
export async function uploadMedia(
  formData: FormData
): Promise<{ ok: true; path: string; url: string } | { ok: false; error: string }> {
  if (!(await isAuthenticated())) {
    return { ok: false, error: "Not signed in" };
  }
  const file = formData.get("file");
  const kind = String(formData.get("kind") || "");
  if (!(file instanceof File)) return { ok: false, error: "No file" };
  if (kind !== "image" && kind !== "audio") {
    return { ok: false, error: "Bad kind" };
  }

  const path = await uploadQuestionMedia(file, kind);
  if (!path) {
    return {
      ok: false,
      error:
        kind === "image"
          ? "Unsupported image (use JPG, PNG, WEBP, max 10 MB)."
          : "Unsupported audio (use MP3, M4A, WEBM, OGG, WAV, max 25 MB).",
    };
  }
  const url = (await signedQuestionUrl(path)) ?? "";
  return { ok: true, path, url };
}
