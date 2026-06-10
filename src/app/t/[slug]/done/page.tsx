export default function DonePage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-5">
      <div className="panel p-12 text-center max-w-md animate-fade-up">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent-wash text-accent text-2xl">
          ✓
        </div>
        <h1 className="display text-3xl text-ink">Answers received</h1>
        <p className="text-ink-soft mt-2 leading-relaxed">
          Thank you. Your tutor now has everything and will grade your work soon.
          You can close this page.
        </p>
        <div className="mt-8 inline-flex items-baseline gap-[1px] opacity-60">
          <span className="display text-sm font-medium text-ink">Pen</span>
          <span className="display text-sm font-medium text-accent">mark</span>
        </div>
      </div>
    </main>
  );
}
