import { login } from "./actions";
import Wordmark from "@/components/Wordmark";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;

  return (
    <main className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Left: editorial brand panel */}
      <section className="relative hidden lg:flex flex-col justify-between bg-ink text-paper p-12 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="relative animate-fade-up">
          <span className="inline-flex items-baseline gap-[1px]">
            <span className="display text-2xl font-medium text-paper">Pen</span>
            <span className="display text-2xl font-medium text-accent-soft">
              mark
            </span>
          </span>
        </div>

        <div className="relative max-w-md animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <p className="display text-5xl leading-[1.05] text-paper">
            From a student&apos;s pen
            <br />
            to your <em className="text-accent-soft not-italic italic">mark</em>,
            <br />
            in one quiet place.
          </p>
          <p className="mt-6 text-paper/60 leading-relaxed">
            No more chasing WhatsApp photos. Set a test, share one link, and grade
            typed and handwritten answers side by side.
          </p>
        </div>

        <div className="relative text-xs text-paper/40 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          A private studio · for one tutor
        </div>
      </section>

      {/* Right: sign in */}
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="lg:hidden mb-8 text-center">
            <Wordmark size="lg" />
          </div>

          <h1 className="display text-3xl text-ink">Welcome back</h1>
          <p className="text-ink-soft mt-1 mb-8 text-sm">
            Sign in to your assessment studio.
          </p>

          <form action={login} className="space-y-4">
            <input type="hidden" name="next" value={next || "/tutor"} />
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoFocus
                required
                className="input"
                placeholder="Your private password"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600">
                That password didn&apos;t match. Try again.
              </p>
            )}

            <button type="submit" className="btn-primary w-full">
              Enter studio
            </button>
          </form>

          <p className="text-xs text-ink-faint mt-8">
            Only the tutor can sign in. Students never need an account.
          </p>
        </div>
      </section>
    </main>
  );
}
