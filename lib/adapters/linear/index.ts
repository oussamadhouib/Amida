/**
 * Linear adapter — v1 implementation.
 * Fetches issues via Linear GraphQL API and normalizes to NormalizedIssue.
 * Schema: https://linear.app/developers/graphql
 * Credentials and scope (team ID) from config/env.
 */

import type { PlatformAdapter } from "@/lib/adapters/base";
import type { NormalizedIssue } from "@/lib/types/issue";
import type { FetchIssuesConfig } from "@/lib/adapters/base";
import {
  fetchLinearIssues,
  fetchLinearIssue,
  fetchLinearViewer,
  type LinearIssueNode,
} from "./client";

export const LINEAR_PLATFORM_ID = "linear";

const PRIORITY_LABELS: Record<number, string> = {
  0: "No priority",
  1: "Urgent",
  2: "High",
  3: "Medium",
  4: "Low",
};

function mapLinearIssueToNormalized(node: LinearIssueNode): NormalizedIssue {
  return {
    id: node.id,
    identifier: node.identifier,
    title: node.title,
    description: node.description ?? null,
    priority: node.priority,
    priorityLabel: node.priorityLabel ?? PRIORITY_LABELS[node.priority] ?? "Unknown",
    url: node.url,
    createdAt: node.createdAt,
    updatedAt: node.updatedAt,
    state: node.state
      ? { name: node.state.name, type: node.state.type }
      : { name: "Unknown", type: "unknown" },
    assignee: node.assignee
      ? { name: node.assignee.name, email: node.assignee.email }
      : undefined,
    team: node.team
      ? { name: node.team.name, key: node.team.key }
      : { name: "Unknown", key: "N/A" },
    labels: node.labels?.nodes?.map((l) => ({
      name: l.name,
      color: l.color,
    })) ?? [],
    attachments: node.attachments?.nodes?.map((a) => ({
      id: a.id,
      title: a.title || "Untitled",
      url: a.url,
      subtitle: a.subtitle ?? undefined,
    })) ?? [],
  };
}

/**
 * Linear adapter. Requires LINEAR_API_KEY in env or credentials.
 * Team scope from config.teamId (e.g. env LINEAR_TEAM_ID).
 */
export class LinearAdapter implements PlatformAdapter {
  readonly platformId = LINEAR_PLATFORM_ID;

  async authenticate(credentials: Record<string, string>): Promise<boolean> {
    const apiKey =
      credentials.LINEAR_API_KEY ?? credentials.apiKey ?? credentials.linearApiKey;
    if (!apiKey || typeof apiKey !== "string") return false;
    try {
      await fetchLinearViewer(apiKey);
      return true;
    } catch {
      return false;
    }
  }

  async fetchIssues(config: FetchIssuesConfig): Promise<NormalizedIssue[]> {
    const apiKey = process.env.LINEAR_API_KEY;
    if (!apiKey) {
      throw new Error("LINEAR_API_KEY is required. Set it in .env.local");
    }

    const limit = Math.min(config.limit ?? 50, 100);
    const teamId = config.teamId ?? process.env.LINEAR_TEAM_ID;

    const nodes = await fetchLinearIssues(apiKey, {
      teamId,
      limit,
      orderBy: "updatedAt",
    });

    return nodes.map(mapLinearIssueToNormalized);
  }

  /**
   * Fetch a single issue by id (e.g. ENG-123 or UUID).
   * Uses LINEAR_API_KEY from env only.
   */
  async fetchIssue(issueId: string): Promise<NormalizedIssue | null> {
    const apiKey = process.env.LINEAR_API_KEY;
    if (!apiKey) {
      throw new Error("LINEAR_API_KEY is required. Set it in .env.local");
    }

    const node = await fetchLinearIssue(apiKey, issueId);
    if (!node) return null;

    return mapLinearIssueToNormalized(node);
  }
}
