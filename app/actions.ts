"use server";

import { LinearAdapter } from "@/lib/adapters/linear";
import { PromptGeneratorService } from "@/lib/prompt-generator";
import type { GeneratedPrompt } from "@/lib/types/issue";

export interface GeneratePromptResult {
  success: true;
  prompt: GeneratedPrompt;
}

export interface GeneratePromptError {
  success: false;
  error: string;
}

export async function generatePromptFromLinear(
  formData: FormData
): Promise<GeneratePromptResult | GeneratePromptError> {
  const issueId = (formData.get("issueId") as string)?.trim();
  const template = (formData.get("template") as string) || "developer";

  if (!issueId) {
    return {
      success: false,
      error: "Issue ID is required (e.g. ENG-123).",
    };
  }

  if (!process.env.LINEAR_API_KEY) {
    return {
      success: false,
      error: "LINEAR_API_KEY is required. Set it in .env.local",
    };
  }

  try {
    const adapter = new LinearAdapter();
    const issue = await adapter.fetchIssue(issueId);

    if (!issue) {
      return {
        success: false,
        error: `Issue "${issueId}" not found. Check the ID (e.g. ENG-123).`,
      };
    }

    const generator = new PromptGeneratorService(
      template as "developer" | "analyst" | "generic"
    );
    const prompts = generator.generateBatch([issue]);
    const prompt = prompts[0]!;

    return {
      success: true,
      prompt,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate prompt";
    return {
      success: false,
      error: message,
    };
  }
}
