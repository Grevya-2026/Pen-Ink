"use client";

import { useState } from "react";

type ImageView = { url: string; isPdf: boolean };
type AnswerView = {
  id: string;
  prompt: string;
  maxMarks: number;
  textAnswer: string | null;
  images: ImageView[];
  awardedMarks: number | null;
  comment: string | null;
};

type SuggestResult =
  | { ok: true; marks: number; comment: string }
  | { ok: false; error: string };

export default function GradeForm({
  submissionId,
  testId,
  totalMarks,
  answers,
  feedback,
  aiEnabled,
  gradeAction,
  suggestAction,
}: {
  submissionId: string;
  testId: string;
  totalMarks: number;
  answers: AnswerView[];
  feedback: string | null;
  aiEnabled: boolean;
  gradeAction: (formData: FormData) => void;
  suggestAction: (answerId: string) => Promise<SuggestResult>;
}) {
  const [marks, setMarks] = useState<Record<string, string>>(
    Object.fromEntries(answers.map((a) => [a.id, a.awardedMarks?.toString() ?? ""]))
  );
  const [comments, setComments] = useState<Record<string, string>>(
    Object.fromEntries(answers.map((a) => [a.id, a.comment ?? ""]))
  );
  const [aiBusy, setAiBusy] = useState<Record<string, boolean>>({});
  const [aiError, setAiError] = useState<Record<string, string>>({});

  const awarded = answers.reduce((s, a) => s + (Number(marks[a.id]) || 0), 0);

  const runAi = async (id: string) => {
    setAiBusy((b) => ({ ...b, [id]: true }));
    setAiError((e) => ({ ...e, [id]: "" }));
    const res = await suggestAction(id);
    if (res.ok) {
      setMarks((m) => ({ ...m, [id]: String(res.marks) }));
      setComments((c) => ({ ...c, [id]: c[id] ? c[id] : res.comment }));
    } else {
      setAiError((e) => ({ ...e, [id]: res.error }));
    }
    setAiBusy((b) => ({ ...b, [id]: false }));
  };

  return (
    <form action={gradeAction} className="space-y-5">
      <input type="hidden" name="submissionId" value={submissionId} />
      <input type="hidden" name="testId" value={testId} />

      {answers.map((a, i) => (
        <div key={a.id} className="panel p-6">
          <div className="flex justify-between items-start gap-4 mb-4">
            <h3 className="font-medium text-ink leading-snug">
              <span className="display text-ink-faint mr-2">{i + 1}</span>
              {a.prompt}
            </h3>
            <span className="badge bg-ink/5 text-ink-soft whitespace-nowrap">
              out of {a.maxMarks}
            </span>
          </div>

          {/* Student's answer */}
          <div className="rounded-xl bg-paper/60 border border-line p-4 mb-5">
            {a.textAnswer ? (
              <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">
                {a.textAnswer}
              </p>
            ) : (
              <p className="text-sm text-ink-faint italic">No typed answer.</p>
            )}

            {a.images.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {a.images.map((img, idx) => (
                  <a
                    key={idx}
                    href={img.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block"
                  >
                    {img.isPdf ? (
                      <span className="btn-secondary text-xs">📄 View PDF</span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img.url}
                        alt="Handwritten work"
                        className="h-28 w-28 object-cover rounded-xl border border-line hover:border-ink/30 transition"
                      />
                    )}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Grading controls */}
          <div className="flex items-end gap-3 flex-wrap">
            <div className="w-28">
              <label className="label">Marks</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  name={`marks_${a.id}`}
                  min={0}
                  max={a.maxMarks}
                  className="input text-center"
                  value={marks[a.id]}
                  onChange={(e) =>
                    setMarks((m) => ({ ...m, [a.id]: e.target.value }))
                  }
                />
                <span className="text-ink-faint text-sm">/{a.maxMarks}</span>
              </div>
            </div>

            {aiEnabled && (
              <button
                type="button"
                onClick={() => runAi(a.id)}
                disabled={aiBusy[a.id] || !a.textAnswer}
                className="btn-secondary"
                title={
                  a.textAnswer
                    ? "Suggest a mark with AI"
                    : "AI can only read typed answers"
                }
              >
                {aiBusy[a.id] ? "Thinking…" : "✨ Suggest with AI"}
              </button>
            )}
          </div>

          {aiError[a.id] && (
            <p className="text-xs text-red-600 mt-2">{aiError[a.id]}</p>
          )}

          <div className="mt-4">
            <label className="label">Comment to student — optional</label>
            <input
              name={`comment_${a.id}`}
              className="input"
              placeholder="e.g. Good method, watch your units."
              value={comments[a.id]}
              onChange={(e) =>
                setComments((c) => ({ ...c, [a.id]: e.target.value }))
              }
            />
          </div>
        </div>
      ))}

      <div className="panel p-6">
        <label className="label">Overall feedback — optional</label>
        <textarea
          name="feedback"
          rows={3}
          className="input"
          defaultValue={feedback ?? ""}
          placeholder="A note about the whole test…"
        />
      </div>

      <div className="sticky bottom-0 -mx-5 px-5 py-4 bg-paper/85 backdrop-blur border-t border-line flex items-center justify-between">
        <div className="text-lg">
          <span className="text-ink-soft">Total</span>{" "}
          <span className="display text-2xl text-ink">
            {awarded}
            <span className="text-ink-faint">/{totalMarks}</span>
          </span>
        </div>
        <button type="submit" className="btn-primary">
          Save grade
        </button>
      </div>
    </form>
  );
}
