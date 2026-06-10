"use server";

import { redirect } from "next/navigation";
import * as db from "@/lib/data";
import { uploadPhoto } from "@/lib/storage";

export async function submitTest(formData: FormData) {
  const slug = String(formData.get("slug") || "");
  const studentName = String(formData.get("studentName") || "").trim();
  const studentEmail = String(formData.get("studentEmail") || "").trim();

  const test = await db.getTestBySlug(slug);
  if (!test) redirect("/t/not-found");
  if (!test.published) redirect(`/t/${slug}?closed=1`);
  if (!studentName) redirect(`/t/${slug}?error=name`);

  const submissionId = await db.createSubmission({
    testId: test.id,
    studentName,
    studentEmail: studentEmail || null,
  });

  const rows = [];
  for (const q of test.questions) {
    const textAnswer = String(formData.get(`text_${q.id}`) || "").trim();
    const files = formData
      .getAll(`files_${q.id}`)
      .filter((f): f is File => f instanceof File);

    const saved: string[] = [];
    for (const f of files) {
      const path = await uploadPhoto(submissionId, f);
      if (path) saved.push(path);
    }

    rows.push({
      submissionId,
      questionId: q.id,
      textAnswer: textAnswer || null,
      imagePaths: saved.length ? saved : null,
    });
  }

  await db.insertAnswers(rows);
  redirect(`/t/${slug}/done`);
}
