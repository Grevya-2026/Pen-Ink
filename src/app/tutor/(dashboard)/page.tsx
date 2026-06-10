import Link from "next/link";
import { listTests } from "@/lib/data";
import { deleteTests } from "../actions";
import TestList from "./TestList";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const tests = await listTests();

  return (
    <div className="animate-fade-up">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="display text-4xl text-ink">Your tests</h1>
          <p className="text-ink-soft mt-1">
            Set a test, share its link, then grade what comes back.
          </p>
        </div>
      </div>

      {tests.length === 0 ? (
        <div className="panel p-14 text-center">
          <div className="display text-2xl text-ink mb-2">A blank page.</div>
          <p className="text-ink-soft mb-6 max-w-sm mx-auto">
            Every assessment starts here. Create your first test and you&apos;ll
            get a link to share with students.
          </p>
          <Link href="/tutor/tests/new" className="btn-primary">
            Create your first test
          </Link>
        </div>
      ) : (
        <TestList tests={tests} deleteAction={deleteTests} />
      )}
    </div>
  );
}
