import Link from "next/link";
import { notFound } from "next/navigation";
import { getTestById } from "@/lib/data";
import { signedQuestionUrls, signedQuestionUrl } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import { deleteTest, setPublished } from "../../../actions";
import ShareLink from "./ShareLink";
import QuestionMedia from "@/components/QuestionMedia";

export const dynamic = "force-dynamic";

export default async function TestDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const test = await getTestById(id);
  if (!test) notFound();

  const totalMarks = test.questions.reduce((s, q) => s + q.maxMarks, 0);
  const ungraded = test.submissions.filter((s) => s.status !== "graded").length;

  const questions = await Promise.all(
    test.questions.map(async (q) => ({
      ...q,
      imageUrls: await signedQuestionUrls(q.imagePaths),
      audioUrl: q.audioPath ? await signedQuestionUrl(q.audioPath) : null,
    }))
  );

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <Link href="/tutor" className="text-sm text-ink-soft hover:text-accent transition">
          ← Tests
        </Link>
        <div className="flex items-start justify-between mt-3 gap-4">
          <div>
            <h1 className="display text-4xl text-ink">{test.title}</h1>
            <p className="text-ink-soft mt-1">
              {test.subject} · Grade {test.grade} · {test.questions.length}{" "}
              questions · {totalMarks} marks
            </p>
          </div>
          <span
            className={`badge mt-2 ${
              test.published
                ? "bg-emerald-100 text-emerald-800"
                : "bg-ink/5 text-ink-faint"
            }`}
          >
            {test.published ? "Open" : "Closed"}
          </span>
        </div>
      </div>

      {/* Share */}
      <div className="panel p-6">
        <h2 className="label !mb-3">Share with students</h2>
        <ShareLink slug={test.slug} />
        <p className="text-xs text-ink-faint mt-3">
          Anyone with this link can submit. Students never need an account.
        </p>
        <div className="flex flex-wrap gap-2 mt-5">
          <form action={setPublished}>
            <input type="hidden" name="id" value={test.id} />
            <input type="hidden" name="published" value={(!test.published).toString()} />
            <button type="submit" className="btn-secondary">
              {test.published ? "Close submissions" : "Reopen submissions"}
            </button>
          </form>
          <form action={deleteTest}>
            <input type="hidden" name="id" value={test.id} />
            <button type="submit" className="btn-danger">
              Delete test
            </button>
          </form>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Questions */}
        <div className="panel p-6">
          <h2 className="display text-xl text-ink mb-4">Questions</h2>
          <ol className="space-y-4">
            {questions.map((q, i) => (
              <li key={q.id} className="flex gap-3 text-sm">
                <span className="display text-ink-faint">{i + 1}</span>
                <div className="flex-1 space-y-2">
                  <span className="block text-ink-soft">{q.prompt}</span>
                  <QuestionMedia images={q.imageUrls} audio={q.audioUrl} />
                </div>
                <span className="text-ink-faint whitespace-nowrap">
                  {q.maxMarks} mk
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Submissions */}
        <div className="panel p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="display text-xl text-ink">Submissions</h2>
            {ungraded > 0 && (
              <span className="badge bg-amber-100 text-amber-800">
                {ungraded} to grade
              </span>
            )}
          </div>
          {test.submissions.length === 0 ? (
            <p className="text-sm text-ink-faint">
              No submissions yet. Share the link above.
            </p>
          ) : (
            <div className="space-y-2">
              {test.submissions.map((s) => (
                <Link
                  key={s.id}
                  href={`/tutor/tests/${test.id}/submissions/${s.id}`}
                  className="group flex items-center justify-between rounded-xl border border-line px-4 py-3 transition hover:border-ink/20 hover:bg-paper/50"
                >
                  <div>
                    <div className="font-medium text-sm text-ink group-hover:text-accent transition">
                      {s.studentName}
                    </div>
                    <div className="text-xs text-ink-faint">
                      {formatDate(s.submittedAt)}
                    </div>
                  </div>
                  {s.status === "graded" ? (
                    <span className="badge bg-emerald-100 text-emerald-800">
                      {s.totalAwarded}/{totalMarks}
                    </span>
                  ) : (
                    <span className="badge bg-amber-100 text-amber-800">
                      Needs grading
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
