# Amida

**Amida** is a prompt generator for AI coding agents (Cursor, Claude, etc.). It turns project management issues into structured, AI-ready prompts so developers can feed their tools with clear, contextual instructions—without manually rewriting tickets.

---

## Idea

Developers use AI agents to implement tasks from Linear, Jira, or other tools. Copy-pasting a raw issue often gives poor results: missing context, no priority, no links to specs or docs. **Amida** bridges that gap:

- **Input:** Issues from your project management tool (titles, descriptions, labels, priority, attachments, state, assignee).
- **Output:** Formatted prompts tailored for agents—with all metadata and references in one place—so the agent has everything it needs to understand and execute the task.

The goal is to **help developers write better prompts** by generating them from the source of truth (your backlog), instead of ad‑hoc copy-paste.

---

## First step: Linear

The first implementation is **Linear-only**. The product will:

- Connect to a Linear workspace (e.g. via API key).
- Fetch issues (optionally scoped by team, filters, limit).
- Turn each issue into a structured prompt (e.g. developer-oriented: task ID, title, priority, description, labels, attachment links, issue URL).
- Let users preview and export prompts (e.g. JSON, Markdown, or PDF).

So v1 is a **Linear → prompt** pipeline: one source, one flow, validated end‑to‑end.

---

## Scalability and env-driven behavior

The system is designed to **scale beyond Linear** and to be **driven by configuration**, not hardcoded sources.

### Scalable by design

- **Adapter-style architecture:** A single “issue” abstraction (e.g. normalized fields: id, title, description, priority, labels, attachments, url). Linear is one adapter; later, Jira, Trello, Monday.com, etc. become other adapters that map their API into that same shape.
- **Prompt templates:** Different styles (e.g. “developer”, “analyst”, “generic”) so the same issue can produce prompts suited to different agents or workflows.
- **Multi-platform roadmap:** After Linear works well, new backends are added by implementing the same contract and wiring them via config, without changing the core “fetch → normalize → generate prompt → export” flow.

So the **software** is built to support multiple sources and formats from day one, even if the **first step** is Linear only.

### Driven by environment / config (IDs in env)

Which workspace, team, or project is used should **not** be hardcoded. It should be controlled by:

- **Environment variables** (e.g. `LINEAR_TEAM_ID`, `LINEAR_WORKSPACE_ID`, or platform-specific IDs for future backends).
- **Configuration** (e.g. config file or env that specifies which platform and which IDs to use).

So “which account/workspace/team” and “which project” come from **env IDs and config**, making it easy to:

- Use different Linear teams per environment (dev / staging / prod).
- Switch projects or workspaces without code changes.
- Later, select which platform (Linear vs Jira vs …) and which instance to use via the same kind of config.

That’s what “based on what we have in the env IDs” means here: **source and scope are determined by environment and configuration**, not by the code path.

---

## Summary

| Aspect | Description |
|--------|-------------|
| **Goal** | Generate prompts for agents (Cursor, Claude, etc.) to help developers write prompts from their backlog. |
| **First step** | Linear: fetch issues → generate structured prompts → preview/export. |
| **Scalability** | Adapter pattern + normalized issue model + pluggable backends (Jira, Trello, Monday, etc.). |
| **Config** | Which source and scope (workspace, team, project) are chosen via **env IDs and config**, not hardcoded. |

Amida is the layer between your project management tool and your AI agent: **issues in, prompts out.**

---

## Development

- **Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS.
- **Env:** Copy `.env.example` to `.env.local` and set `LINEAR_API_KEY` (and optionally `LINEAR_TEAM_ID`, `LINEAR_WORKSPACE_ID`). Scope is env-driven.
- **Commands:** `npm install` → `npm run dev` (Turbopack), `npm run build`, `npm run type-check`, `npm run lint`.
- **Structure:** `app/` (routes, layout), `components/` (UI, layout), `lib/` (adapters, prompt-generator, config, types). Adapters implement a single normalized issue shape; new platforms (Jira, Trello, etc.) plug in via the same contract.
