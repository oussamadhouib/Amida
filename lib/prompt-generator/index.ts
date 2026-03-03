import type {
  NormalizedIssue,
  GeneratedPrompt,
  PromptTemplateStyle,
} from "@/lib/types/issue";

/**
 * Transforms normalized issues into AI-ready prompts.
 * Template style (developer, analyst, generic) controls the output format.
 */
export class PromptGeneratorService {
  constructor(
    private readonly templateStyle: PromptTemplateStyle = "developer",
  ) {}

  generatePrompt(issue: NormalizedIssue): string {
    const labels = issue.labels.map((l) => l.name);
    const attachments = issue.attachments;

    switch (this.templateStyle) {
      case "developer":
        return this.buildDeveloperPrompt(issue, labels, attachments);
      case "analyst":
        return this.buildAnalystPrompt(issue, labels, attachments);
      default:
        return this.buildGenericPrompt(issue, labels, attachments);
    }
  }

  private buildDeveloperPrompt(
    issue: NormalizedIssue,
    labels: string[],
    attachments: NormalizedIssue["attachments"],
  ): string {
    let prompt = `# Development Task: ${issue.identifier}\n\n${issue.title}\n\n${issue.priorityLabel}\n\n${issue.description ?? "No description provided."}\n\n`;
    prompt += labels.length > 0 ? `Labels: ${labels.join(", ")}\n\n` : "";
    if (attachments.length > 0) {
      attachments.forEach((att, i) => {
        prompt += `${i + 1}. [${att.title}](${att.url})\n`;
      });
    } else {
      prompt += "No documentation attached.\n";
    }
    prompt += `\n## Linear Issue URL\n${issue.url}\n\n---\n**AI Task**: Analyze this development task and provide implementation guidance.`;
    return prompt;
  }

  private buildAnalystPrompt(
    issue: NormalizedIssue,
    labels: string[],
    attachments: NormalizedIssue["attachments"],
  ): string {
    let prompt = `# Analysis Request: ${issue.identifier}\n\nTask Title: ${issue.title}\nPriority: ${issue.priorityLabel}\nCategories: ${labels.length > 0 ? labels.join(", ") : "General"}\n\n${issue.description ?? "No description provided."}\n\n`;
    if (attachments.length > 0) {
      attachments.forEach((att) => {
        prompt += `- ${att.title}: ${att.url}\n`;
      });
    } else {
      prompt += "None provided.\n";
    }
    prompt += `\n**Source**: ${issue.url}\n\n**AI Task**: Provide analytical insights and recommendations.`;
    return prompt;
  }

  private buildGenericPrompt(
    issue: NormalizedIssue,
    labels: string[],
    attachments: NormalizedIssue["attachments"],
  ): string {
    const attachmentList =
      attachments.length > 0
        ? attachments.map((a) => `- ${a.title}: ${a.url}`).join("\n")
        : "No attachments";
    return `Task ID: ${issue.identifier}\nTitle: ${issue.title}\nPriority: ${issue.priorityLabel}\nLabels: ${labels.length > 0 ? labels.join(", ") : "None"}\n\nDescription:\n${issue.description ?? "No description provided."}\n\nAttachments:\n${attachmentList}\n\nReference: ${issue.url}\n\nGenerate appropriate response or action items for this task.`;
  }

  generateBatch(issues: NormalizedIssue[]): GeneratedPrompt[] {
    return issues.map((issue) => ({
      issueId: issue.id,
      identifier: issue.identifier,
      title: issue.title,
      prompt: this.generatePrompt(issue),
    }));
  }

  exportToJSON(prompts: GeneratedPrompt[]): string {
    return JSON.stringify(prompts, null, 2);
  }

  exportToMarkdown(prompts: GeneratedPrompt[]): string {
    let md = `# Generated AI Prompts from Linear\n\nTotal Issues: ${prompts.length}\n\n---\n\n`;
    prompts.forEach((item, i) => {
      md += `## ${i + 1}. ${item.identifier} - ${item.title}\n\n${item.prompt}\n\n---\n\n`;
    });
    return md;
  }
}
