export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-zinc-900">Amida</h1>
      <p className="mt-3 text-zinc-600">
        Prompt generator for AI agents (Cursor, Claude, etc.). Turn Linear
        issues into structured, AI-ready prompts — issues in, prompts out.
      </p>
      <p className="mt-4 text-sm text-zinc-500">
        Configure <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-zinc-700">.env.local</code> with{" "}
        <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-zinc-700">LINEAR_API_KEY</code> and{" "}
        <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-zinc-700">LINEAR_TEAM_ID</code> to get
        started.
      </p>
    </main>
  );
}
