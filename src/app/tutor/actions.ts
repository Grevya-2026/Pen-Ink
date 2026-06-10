"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as db from "@/lib/data";
import { clearSession } from "@/lib/auth";
import { makeSlug } from "@/lib/utils";

export async function logout() {
  await clearSession();
  redirect("/tutor/login");
}

type QuestionInput = {
  prompt: string;
  maxMarks: number;
  imagePaths?: string[];
  audioPath?: string | null;
};

export async function createTest(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  // Subject/grade may be a preset or a free-typed "Other" value.
  const subjectRaw = String(formData.get("subject") || "").trim();
  const subjectOther = String(formData.get("subjectOther") || "").trim();
  const subject = subjectRaw === "Other" ? subjectOther : subjectRaw;
  const gradeRaw = String(formData.get("grade") || "").trim();
  const gradeOther = String(formData.get("gradeOther") || "").trim();
  const grade = gradeRaw === "Other" ? gradeOther : gradeRaw;
  const description = String(formData.get("description") || "").trim();

  let questions: QuestionInput[] = [];
  try {
    questions = JSON.parse(String(formData.get("questions") || "[]"));
  } catch {
    questions = [];
  }

  questions = questions
    .map((q) => ({
      prompt: String(q.prompt || "").trim(),
      maxMarks: Math.max(0, Math.round(Number(q.maxMarks) || 0)),
      imagePaths: Array.isArray(q.imagePaths)
        ? q.imagePaths.filter((p) => typeof p === "string")
        : [],
      audioPath: typeof q.audioPath === "string" ? q.audioPath : null,
    }))
    .filter((q) => q.prompt.length > 0);

  if (!title || !subject || !grade || questions.length === 0) {
    redirect("/tutor/tests/new?error=missing");
  }

  const id = await db.createTest({
    slug: makeSlug(title),
    title,
    subject,
    grade,
    description: description || null,
    questions,
  });

  revalidatePath("/tutor");
  redirect(`/tutor/tests/${id}`);
}

export async function deleteTest(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (id) await db.deleteTest(id);
  revalidatePath("/tutor");
  redirect("/tutor");
}

export async function deleteTests(ids: string[]) {
  await db.deleteTests(ids);
  revalidatePath("/tutor");
}

export async function setPublished(formData: FormData) {
  const id = String(formData.get("id") || "");
  const published = String(formData.get("published") || "") === "true";
  if (id) await db.setPublished(id, published);
  revalidatePath(`/tutor/tests/${id}`);
  revalidatePath("/tutor");
}
