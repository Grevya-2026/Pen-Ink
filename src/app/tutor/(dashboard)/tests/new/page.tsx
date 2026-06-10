import Link from "next/link";
import { createTest } from "../../../actions";
import NewTestForm from "./NewTestForm";

export default async function NewTestPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="max-w-2xl mx-auto animate-fade-up">
      <Link href="/tutor" className="text-sm text-ink-soft hover:text-accent transition">
        ← Tests
      </Link>
      <h1 className="display text-4xl text-ink mt-3 mb-1">Compose a test</h1>
      <p className="text-ink-soft mb-8">
        Add the details and questions. You&apos;ll get a shareable link the moment
        you save.
      </p>
      {error && (
        <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          Please add a title, subject, grade, and at least one question.
        </p>
      )}
      <NewTestForm action={createTest} />
    </div>
  );
}
