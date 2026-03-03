/**
 * Environment-driven configuration.
 * Which platform and which IDs (team, workspace) to use come from env, not code.
 */

const env = process.env;

export interface EnvConfig {
  /** Active platform: "linear" for v1 */
  platform: "linear";
  linear: {
    apiKey: string | undefined;
    teamId: string | undefined;
    workspaceId: string | undefined;
  };
  /** Max issues to fetch per request (default 50) */
  maxIssues: number;
}

function parseMaxIssues(): number {
  const raw = env.NEXT_PUBLIC_AMIDA_MAX_ISSUES ?? env.AMIDA_MAX_ISSUES ?? "50";
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 100) : 50;
}

/**
 * Read config from environment.
 * Server-only: do not expose LINEAR_API_KEY to client via NEXT_PUBLIC_*.
 */
export function getEnvConfig(): EnvConfig {
  return {
    platform: "linear",
    linear: {
      apiKey: env.LINEAR_API_KEY,
      teamId: env.LINEAR_TEAM_ID,
      workspaceId: env.LINEAR_WORKSPACE_ID,
    },
    maxIssues: parseMaxIssues(),
  };
}
