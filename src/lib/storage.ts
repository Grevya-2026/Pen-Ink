import "server-only";
import { supabaseAdmin, STORAGE_BUCKET, QUESTION_BUCKET } from "./supabase";

// Uploads live in PRIVATE Supabase Storage buckets:
//  - "submissions": student handwritten work
//  - "questions":   teacher question images + voice notes
// Everything is viewed through short-lived signed URLs generated server-side.

const IMAGE_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

const AUDIO_EXT: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
};

const DOC_EXT: Record<string, string> = { "application/pdf": "pdf" };

const MAX_IMAGE = 10 * 1024 * 1024; // 10 MB
const MAX_AUDIO = 25 * 1024 * 1024; // 25 MB

function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function putFile(
  bucket: string,
  folder: string,
  file: File,
  ext: string
): Promise<string | null> {
  const path = `${folder}/${randomId()}.${ext}`;
  const buffer = new Uint8Array(await file.arrayBuffer());
  const { error } = await supabaseAdmin()
    .storage.from(bucket)
    .upload(path, buffer, { contentType: file.type, upsert: false });
  if (error) {
    console.error("Upload failed:", error.message);
    return null;
  }
  return path;
}

/** Student handwritten work (images + pdf) into the submissions bucket. */
export async function uploadPhoto(
  folder: string,
  file: File
): Promise<string | null> {
  if (!file || file.size === 0 || file.size > MAX_IMAGE) return null;
  const ext = IMAGE_EXT[file.type] || DOC_EXT[file.type];
  if (!ext) return null;
  return putFile(STORAGE_BUCKET, folder, file, ext);
}

export type QuestionMediaKind = "image" | "audio";

/** Teacher question media (image or voice note) into the questions bucket. */
export async function uploadQuestionMedia(
  file: File,
  kind: QuestionMediaKind
): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (kind === "image") {
    if (file.size > MAX_IMAGE) return null;
    const ext = IMAGE_EXT[file.type];
    if (!ext) return null;
    return putFile(QUESTION_BUCKET, "img", file, ext);
  }
  if (file.size > MAX_AUDIO) return null;
  const ext = AUDIO_EXT[file.type];
  if (!ext) return null;
  return putFile(QUESTION_BUCKET, "audio", file, ext);
}

/** Create a short-lived signed URL for a stored object. */
export async function signedUrl(
  path: string,
  bucket: string = STORAGE_BUCKET,
  expiresInSeconds = 3600
): Promise<string | null> {
  const { data, error } = await supabaseAdmin()
    .storage.from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error) return null;
  return data.signedUrl;
}

/** Resolve an array of question-bucket paths into signed URLs (drops failures). */
export async function signedQuestionUrls(paths: string[]): Promise<string[]> {
  const urls = await Promise.all(
    paths.map((p) => signedUrl(p, QUESTION_BUCKET))
  );
  return urls.filter((u): u is string => Boolean(u));
}

export async function signedQuestionUrl(path: string): Promise<string | null> {
  return signedUrl(path, QUESTION_BUCKET);
}

export function isPdf(path: string): boolean {
  return path.toLowerCase().endsWith(".pdf");
}
