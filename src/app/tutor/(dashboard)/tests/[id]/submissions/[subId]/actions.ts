"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as db from "@/lib/data";
import { suggestMarks } from "@/lib/ai";

export async function gradeSubmission(formData: FormData) {
  const submissionId = String(formData.get("submissionId") || "");
  const testId = String(formData.get("testId") || "");
  const feedback = String(formData.get("feedback") || "").trim();

  const submission = await db.getSubmissionForGrading(submissionId);
  if (!submission) redirect(`/tutor/tests/${testId}`);

  let total = 0;
  const perAnswer = submission.answers.map((a) => {
    const raw = formData.get(`marks_${a.id}`);
    const comment = String(formData.get(`comment_${a.id}`) || "").trim();
    const marks =
      raw === null || raw === ""
        ? null
        : Math.max(0, Math.min(a.maxMarks, Math.round(Number(raw) || 0)));
    if (marks !== null) total += marks;
    return { id: a.id, marks, comment: comment || null };
  });

  await db.saveGrade({ submissionId, perAnswer, total, feedback: feedback || null });

  revalidatePath(`/tutor/tests/${testId}`);
  redirect(`/tutor/tests/${testId}`);
}

export async function suggestForAnswer(
  answerId: string
): Promise<{ ok: true; marks: number; comment: string } | { ok: false; error: string }> {
  try {
    const answer = await db.getAnswerForAi(answerId);
    if (!answer) return { ok: false, error: "Answer not found" };
    if (!answer.textAnswer) {
      return {
        ok: false,
        error: "No typed answer to grade (AI can't read photos here).",
      };
    }
    const s = await suggestMarks({
      question: answer.prompt,
      maxMarks: answer.maxMarks,
      answer: answer.textAnswer,
    });
    return { ok: true, marks: s.marks, comment: s.comment };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "AI request failed",
    };
  }
}
