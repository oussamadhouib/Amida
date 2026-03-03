"use client";

import { useState } from "react";
import { generatePromptFromLinear } from "./actions";
import type { GeneratedPrompt } from "@/lib/types/issue";
import { PromptGeneratorService } from "@/lib/prompt-generator";

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState<GeneratedPrompt | null>(null);
  const [error, setError] = useState<string>("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPrompt(null);

    const formData = new FormData(e.currentTarget);
    const result = await generatePromptFromLinear(formData);

    if (result.success) {
      setPrompt(result.prompt);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }

  function downloadJSON() {
    if (!prompt) return;
    const generator = new PromptGeneratorService();
    const json = generator.exportToJSON([prompt]);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `amida-${prompt.identifier}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadMarkdown() {
    if (!prompt) return;
    const generator = new PromptGeneratorService();
    const md = generator.exportToMarkdown([prompt]);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `amida-${prompt.identifier}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900">Amida</h1>
        <p className="mt-2 text-zinc-600">
          Generate an AI-ready prompt from a single Linear issue. Configure{" "}
          <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-sm">
            .env.local
          </code>{" "}
          with <code className="rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-sm">LINEAR_API_KEY</code>.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="issueId"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              Issue ID *
            </label>
            <input
              type="text"
              id="issueId"
              name="issueId"
              required
              placeholder="e.g. ENG-123"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="template"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              Prompt template
            </label>
            <select
              id="template"
              name="template"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="developer">Developer</option>
              <option value="analyst">Analyst</option>
              <option value="generic">Generic</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Fetching issue..." : "Generate prompt"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {prompt && (
        <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-zinc-900">
              {prompt.identifier} — {prompt.title}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={downloadJSON}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Download JSON
              </button>
              <button
                type="button"
                onClick={downloadMarkdown}
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
              >
                Download Markdown
              </button>
            </div>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-zinc-50 p-4 text-sm text-zinc-700">
            {prompt.prompt}
          </pre>
        </div>
      )}
    </main>
  );
}
