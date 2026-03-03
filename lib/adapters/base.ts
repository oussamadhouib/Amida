import type { NormalizedIssue } from "@/lib/types/issue";

/**
 * Configuration passed to adapters when fetching issues.
 * IDs (team, workspace, project) come from env or runtime config.
 */
export interface FetchIssuesConfig {
  teamId?: string;
  workspaceId?: string;
  limit?: number;
  /** Optional filters (label, status, assignee) — adapter-specific */
  filters?: Record<string, string | string[]>;
}

/**
 * Base contract for all platform adapters (Linear, Jira, Trello, etc.).
 * Enables scalable multi-platform support via a single abstraction.
 */
export interface PlatformAdapter {
  readonly platformId: string;

  /**
   * Validate credentials / env for this platform.
   * Does not perform a full API call unless needed.
   */
  authenticate(credentials: Record<string, string>): Promise<boolean>;

  /**
   * Fetch issues and normalize to NormalizedIssue[].
   * Scope (team, project) is driven by config, not hardcoded.
   */
  fetchIssues(config: FetchIssuesConfig): Promise<NormalizedIssue[]>;
}
