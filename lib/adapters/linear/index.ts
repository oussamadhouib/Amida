/**
 * Linear adapter — v1 implementation.
 * Fetches issues from Linear and normalizes them to NormalizedIssue.
 * Credentials and scope (team ID, etc.) are provided via config/env.
 */

import type { PlatformAdapter } from "@/lib/adapters/base";
import type { NormalizedIssue } from "@/lib/types/issue";
import type { FetchIssuesConfig } from "@/lib/adapters/base";

export const LINEAR_PLATFORM_ID = "linear";

/**
 * Linear adapter. Requires LINEAR_API_KEY in env or credentials.
 * Team/workspace scope from config.teamId (e.g. from env LINEAR_TEAM_ID).
 */
export class LinearAdapter implements PlatformAdapter {
  readonly platformId = LINEAR_PLATFORM_ID;

  async authenticate(credentials: Record<string, string>): Promise<boolean> {
    const apiKey = credentials.LINEAR_API_KEY ?? credentials.apiKey;
    if (!apiKey || typeof apiKey !== "string") return false;
    // Optional: light request to validate key (e.g. me { id }).
    return true;
  }

  async fetchIssues(config: FetchIssuesConfig): Promise<NormalizedIssue[]> {
    // TODO: inject @linear/sdk client and map response to NormalizedIssue[]
    // Team filter from config.teamId (env-driven).
    void config;
    return [];
  }
}
