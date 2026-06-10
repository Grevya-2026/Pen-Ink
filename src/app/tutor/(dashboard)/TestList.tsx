"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatDate } from "@/lib/utils";

export type TestRow = {
  id: string;
  title: string;
  subject: string;
  grade: string;
  published: boolean;
  createdAt: string;
  questionCount: number;
  submissionCount: number;
  ungradedCount: number;
};

const subjectAccent: Record<string, string> = {
  Math: "bg-amber-100 text-amber-800",
  Physics: "bg-accent-wash text-accent",
  Chemistry: "bg-emerald-100 text-emerald-800",
  Biology: "bg-rose-100 text-rose-800",
};

export default function TestList({
  tests,
  deleteAction,
}: {
  tests: TestRow[];
  deleteAction: (ids: string[]) => Promise<void>;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();

  const allSelected = tests.length > 0 && selected.size === tests.length;
  const someSelected = selected.size > 0;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(tests.map((t) => t.id)));

  const removeSelected = () => {
    const ids = [...selected];
    const label =
      ids.length === 1 ? "this test" : `${ids.length} tests`;
    if (
      !confirm(
        `Delete ${label}? This permanently removes their questions and all student submissions.`
      )
    )
      return;
    startTransition(async () => {
      await deleteAction(ids);
      setSelected(new Set());
      router.refresh();
    });
  };

  return (
    <div>
      {/* Selection toolbar */}
      <div className="flex items-center justify-between mb-3 h-9">
        <label className="flex items-center gap-2 text-sm text-ink-soft cursor-pointer select-none">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
          />
          {someSelected ? `${selected.size} selected` : "Select all"}
        </label>
        {someSelected && (
          <button
            type="button"
            onClick={removeSelected}
            disabled={pending}
            className="btn-danger py-1.5"
          >
            {pending ? "Deleting…" : `Delete selected (${selected.size})`}
          </button>
        )}
      </div>

      <div className="panel divide-y divide-line overflow-hidden">
        {tests.map((t) => {
          const isSel = selected.has(t.id);
          return (
            <div
              key={t.id}
              className={`flex items-center gap-3 px-4 sm:px-5 py-4 transition ${
                isSel ? "bg-accent-wash/50" : "hover:bg-paper/60"
              }`}
            >
              <input
                type="checkbox"
                checked={isSel}
                onChange={() => toggle(t.id)}
                aria-label={`Select ${t.title}`}
                className="h-4 w-4 rounded border-line text-accent focus:ring-accent shrink-0"
              />
              <Link
                href={`/tutor/tests/${t.id}`}
                className="group flex items-center gap-4 flex-1 min-w-0"
              >
                <span
                  className={`badge ${
                    subjectAccent[t.subject] || "bg-ink/5 text-ink-soft"
                  }`}
                >
                  {t.subject}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-ink truncate group-hover:text-accent transition">
                      {t.title}
                    </h2>
                    {!t.published && (
                      <span className="badge bg-ink/5 text-ink-faint">Closed</span>
                    )}
                  </div>
                  <p className="text-sm text-ink-faint mt-0.5">
                    Grade {t.grade} · {t.questionCount} question
                    {t.questionCount === 1 ? "" : "s"} · {formatDate(t.createdAt)}
                  </p>
                </div>
                {t.ungradedCount > 0 && (
                  <span className="badge bg-amber-100 text-amber-800 hidden sm:inline-flex">
                    {t.ungradedCount} to grade
                  </span>
                )}
                <div className="text-right w-14 hidden sm:block">
                  <div className="display text-2xl text-ink leading-none">
                    {t.submissionCount}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-ink-faint mt-1">
                    {t.submissionCount === 1 ? "reply" : "replies"}
                  </div>
                </div>
                <span className="text-ink-faint group-hover:translate-x-0.5 group-hover:text-accent transition">
                  →
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
