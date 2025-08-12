"use server";

import {
  adjustDifficulty as adjustDifficultyFlow,
  type AdjustDifficultyInput,
  type AdjustDifficultyOutput,
} from "@/ai/flows/adaptive-difficulty";

export async function adjustDifficulty(input: AdjustDifficultyInput): Promise<AdjustDifficultyOutput> {
  return await adjustDifficultyFlow(input);
}
