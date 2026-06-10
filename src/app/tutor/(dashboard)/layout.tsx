import Link from "next/link";
import { logout } from "../actions";
import Wordmark from "@/components/Wordmark";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/80 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-5 h-16 flex items-center justify-between">
          <Link href="/tutor" className="transition hover:opacity-80">
            <Wordmark />
          </Link>
          <nav className="flex items-center gap-1.5">
            <Link href="/tutor" className="btn-ghost">
              Tests
            </Link>
            <Link href="/tutor/tests/new" className="btn-primary">
              New test
            </Link>
            <form action={logout}>
              <button type="submit" className="btn-ghost" title="Sign out">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
    </div>
  );
}
