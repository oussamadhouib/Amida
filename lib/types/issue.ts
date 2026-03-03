/**
 * Normalized issue shape used across all adapters.
 * Each platform (Linear, Jira, Trello, etc.) maps its API response to this type.
 */
export interface NormalizedIssue {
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
  };
  assignee?: {
    name: string;
    email: string;
  };
  team: {
    name: string;
    key: string;
  };
  labels: Array<{ name: string; color?: string }>;
  attachments: Array<{
    id: string;
    title: string;
    url: string;
    subtitle?: string;
  }>;
}

export interface GeneratedPrompt {
  issueId: string;
  identifier: string;
  title: string;
  prompt: string;
}

export type PromptTemplateStyle = "developer" | "analyst" | "generic";
