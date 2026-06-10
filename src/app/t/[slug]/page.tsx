import { notFound } from "next/navigation";
import { getTestBySlug } from "@/lib/data";
import { signedQuestionUrls, signedQuestionUrl } from "@/lib/storage";
import { submitTest } from "./actions";
import StudentForm from "./StudentForm";

export const dynamic = "force-dynamic";

export default async function StudentTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ closed?: string; error?: string }>;
}) {
  const { slug } = await params;
  const { closed, error } = await searchParams;

  const test = await getTestBySlug(slug);
  if (!test) notFound();

  const totalMarks = test.questions.reduce((s, q) => s + q.maxMarks, 0);

  // Resolve question media into short-lived signed URLs for display.
  const questions = await Promise.all(
    test.questions.map(async (q) => ({
      id: q.id,
      prompt: q.prompt,
      maxMarks: q.maxMarks,
      imageUrls: await signedQuestionUrls(q.imagePaths),
      audioUrl: q.audioPath ? await signedQuestionUrl(q.audioPath) : null,
    }))
  );

  return (
    <div className="min-h-screen">
      {/* Exam-paper masthead */}
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-2xl px-5 py-10 animate-fade-up">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-baseline gap-[1px]">
              <span className="display text-base font-medium text-ink">Pen</span>
              <span className="display text-base font-medium text-accent">mark</span>
            </span>
            <span className="text-[11px] uppercase tracking-widest text-ink-faint">
              {test.subject} · Grade {test.grade}
            </span>
          </div>
          <h1 className="display text-4xl text-ink mt-6 leading-tight">
            {test.title}
          </h1>
          <p className="text-sm text-ink-faint mt-2">
            {test.questions.length} questions · {totalMarks} marks total
          </p>
          {test.description && (
            <p className="mt-5 rounded-xl bg-accent-wash px-4 py-3 text-sm text-accent leading-relaxed">
              {test.description}
            </p>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-5 py-8">
        {!test.published ? (
          <div className="panel p-12 text-center">
            <h2 className="display text-2xl text-ink">This test is closed</h2>
            <p className="text-ink-soft mt-2">
              The tutor is no longer accepting submissions.
            </p>
          </div>
        ) : (
          <>
            {closed && (
              <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Submissions just closed for this test.
              </p>
            )}
            {error === "name" && (
              <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                Please enter your name before submitting.
              </p>
            )}
            <StudentForm
              slug={test.slug}
              questions={questions}
              action={submitTest}
            />
          </>
        )}
      </div>
    </div>
  );
}
