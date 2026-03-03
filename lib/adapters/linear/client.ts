/**
 * Linear GraphQL client.
 * Uses fetch to POST to https://api.linear.app/graphql.
 * Auth: Authorization: <API_KEY> (no "Bearer" prefix for API keys).
 * @see https://linear.app/developers/graphql
 */

import {
  ISSUES_QUERY,
  ISSUE_QUERY,
  VIEWER_QUERY,
  LINEAR_GRAPHQL_URL,
} from "./graphql";

export interface LinearGraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
    path?: string[];
    extensions?: Record<string, unknown>;
  }>;
}

export interface LinearIssuesData {
  issues: {
    nodes: LinearIssueNode[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface LinearIssueNode {
  id: string;
  identifier: string;
  title: string;
  description: string | null;
  priority: number;
  priorityLabel: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  state: {
    name: string;
    type: string;
  } | null;
  assignee: {
    name: string;
    email: string;
  } | null;
  team: {
    name: string;
    key: string;
  } | null;
  labels: {
    nodes: Array<{ name: string; color?: string }>;
  };
  attachments: {
    nodes: Array<{
      id: string;
      title: string;
      url: string;
      subtitle?: string | null;
    }>;
  };
}

export interface LinearIssueData {
  issue: LinearIssueNode | null;
}

export interface LinearViewerData {
  viewer: {
    id: string;
    name: string;
    email: string;
  };
}

/** Expiration in seconds for signed file URLs. Linear returns URLs with signatures so attachments are directly accessible without auth. */
const FILE_URLS_EXPIRE_IN = 3600; // 1 hour

async function linearGraphQL<T>(
  apiKey: string,
  query: string,
  variables?: Record<string, unknown>
): Promise<LinearGraphQLResponse<T>> {
  const res = await fetch(LINEAR_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiKey,
      "public-file-urls-expire-in": String(FILE_URLS_EXPIRE_IN),
    },
    body: JSON.stringify({ query, variables: variables ?? {} }),
  });

  const json = (await res.json()) as LinearGraphQLResponse<T>;

  if (!res.ok) {
    throw new Error(
      json.errors?.[0]?.message ?? `Linear API error: ${res.status}`
    );
  }

  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }

  return json;
}

export async function fetchLinearIssues(
  apiKey: string,
  options: {
    teamId?: string;
    limit?: number;
    orderBy?: "createdAt" | "updatedAt";
  } = {}
): Promise<LinearIssueNode[]> {
  const { teamId, limit = 50, orderBy = "updatedAt" } = options;

  const filter = teamId
    ? { team: { id: { eq: teamId } } }
    : undefined;

  const nodes: LinearIssueNode[] = [];
  let after: string | null = null;

  do {
    const variables: Record<string, unknown> = {
      first: Math.min(limit - nodes.length, 50),
      filter,
      orderBy,
    };
    if (after) variables.after = after;

    const res = await linearGraphQL<LinearIssuesData>(
      apiKey,
      ISSUES_QUERY,
      variables
    );

    const issueData = res.data?.issues;
    if (!issueData) break;

    nodes.push(...issueData.nodes);

    if (!issueData.pageInfo.hasNextPage || !issueData.pageInfo.endCursor) {
      break;
    }
    after = issueData.pageInfo.endCursor;
  } while (nodes.length < limit);

  return nodes;
}

export async function fetchLinearIssue(
  apiKey: string,
  issueId: string
): Promise<LinearIssueNode | null> {
  const res = await linearGraphQL<LinearIssueData>(apiKey, ISSUE_QUERY, {
    id: issueId,
  });
  return res.data?.issue ?? null;
}

export async function fetchLinearViewer(
  apiKey: string
): Promise<LinearViewerData["viewer"]> {
  const res = await linearGraphQL<LinearViewerData>(apiKey, VIEWER_QUERY);
  const viewer = res.data?.viewer;
  if (!viewer) throw new Error("Failed to fetch Linear viewer");
  return viewer;
}
