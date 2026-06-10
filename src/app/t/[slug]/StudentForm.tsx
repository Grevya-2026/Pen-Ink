"use client";

import { useState } from "react";
import QuestionMedia from "@/components/QuestionMedia";

type Question = {
  id: string;
  prompt: string;
  maxMarks: number;
  imageUrls: string[];
  audioUrl: string | null;
};

export default function StudentForm({
  slug,
  questions,
  action,
}: {
  slug: string;
  questions: Question[];
  action: (formData: FormData) => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <form
      action={action}
      onSubmit={() => setSubmitting(true)}
      className="space-y-5"
    >
      <input type="hidden" name="slug" value={slug} />

      <div className="panel p-6">
        <h2 className="label !mb-4">Who&apos;s submitting</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="studentName">
              Your name
            </label>
            <input
              id="studentName"
              name="studentName"
              className="input"
              required
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="label" htmlFor="studentEmail">
              Email{" "}
              <span className="normal-case font-normal text-ink-faint">
                — optional
              </span>
            </label>
            <input
              id="studentEmail"
              name="studentEmail"
              type="email"
              className="input"
              placeholder="you@example.com"
            />
          </div>
        </div>
      </div>

      {questions.map((q, i) => (
        <div key={q.id} className="panel p-6">
          <div className="flex justify-between items-start gap-4 mb-4">
            <h3 className="font-medium text-ink leading-snug">
              <span className="display text-ink-faint mr-2">{i + 1}</span>
              {q.prompt}
            </h3>
            <span className="badge bg-ink/5 text-ink-soft whitespace-nowrap">
              {q.maxMarks} marks
            </span>
          </div>

          <QuestionMedia
            images={q.imageUrls}
            audio={q.audioUrl}
            className="mb-4"
          />

          <label className="label" htmlFor={`text_${q.id}`}>
            Typed answer
          </label>
          <textarea
            id={`text_${q.id}`}
            name={`text_${q.id}`}
            rows={4}
            className="input"
            placeholder="Type your answer here…"
          />

          <div className="mt-4">
            <label className="label" htmlFor={`files_${q.id}`}>
              Or photograph your handwritten work{" "}
              <span className="normal-case font-normal text-ink-faint">
                — add more than one
              </span>
            </label>
            <input
              id={`files_${q.id}`}
              name={`files_${q.id}`}
              type="file"
              accept="image/*,application/pdf"
              multiple
              capture="environment"
              className="block w-full text-sm text-ink-soft file:mr-3 file:rounded-full file:border-0 file:bg-accent-wash file:px-4 file:py-2 file:text-sm file:font-semibold file:text-accent hover:file:bg-accent/15 file:cursor-pointer"
            />
          </div>
        </div>
      ))}

      <div className="sticky bottom-0 -mx-5 px-5 py-4 bg-paper/85 backdrop-blur border-t border-line">
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3 text-base"
        >
          {submitting ? "Submitting…" : "Submit my answers"}
        </button>
        <p className="text-center text-xs text-ink-faint mt-2">
          Make sure your name is filled in. You can&apos;t edit after submitting.
        </p>
      </div>
    </form>
  );
}
