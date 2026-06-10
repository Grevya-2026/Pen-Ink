import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubmissionForGrading } from "@/lib/data";
import { signedUrl, isPdf } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import { aiEnabled } from "@/lib/ai";
import { gradeSubmission, suggestForAnswer } from "./actions";
import GradeForm from "./GradeForm";

export const dynamic = "force-dynamic";

export default async function GradePage({
  params,
}: {
  params: Promise<{ id: string; subId: string }>;
}) {
  const { id, subId } = await params;

  const submission = await getSubmissionForGrading(subId);
  if (!submission || submission.testId !== id) notFound();

  const totalMarks = submission.answers.reduce((s, a) => s + a.maxMarks, 0);

  // Resolve each stored photo path into a short-lived signed URL.
  const answers = await Promise.all(
    submission.answers.map(async (a) => {
      const images = await Promise.all(
        a.imagePaths.map(async (p) => ({
          url: (await signedUrl(p)) ?? "",
          isPdf: isPdf(p),
        }))
      );
      return {
        id: a.id,
        prompt: a.prompt,
        maxMarks: a.maxMarks,
        textAnswer: a.textAnswer,
        images: images.filter((im) => im.url),
        awardedMarks: a.awardedMarks,
        comment: a.comment,
      };
    })
  );

  return (
    <div className="max-w-3xl mx-auto space-y-7 animate-fade-up">
      <div>
        <Link
          href={`/tutor/tests/${id}`}
          className="text-sm text-ink-soft hover:text-accent transition"
        >
          ← {submission.testTitle}
        </Link>
        <div className="flex items-start justify-between mt-3 gap-4">
          <div>
            <h1 className="display text-4xl text-ink">{submission.studentName}</h1>
            <p className="text-sm text-ink-faint mt-1">
              {submission.studentEmail ? `${submission.studentEmail} · ` : ""}
              Submitted {formatDate(submission.submittedAt)}
            </p>
          </div>
          {submission.status === "graded" && (
            <span className="badge mt-2 bg-emerald-100 text-emerald-800">
              Graded · {submission.totalAwarded}/{totalMarks}
            </span>
          )}
        </div>
      </div>

      <GradeForm
        submissionId={submission.id}
        testId={id}
        totalMarks={totalMarks}
        answers={answers}
        feedback={submission.feedback}
        aiEnabled={aiEnabled()}
        gradeAction={gradeSubmission}
        suggestAction={suggestForAnswer}
      />
    </div>
  );
}
