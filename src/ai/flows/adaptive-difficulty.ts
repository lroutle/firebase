'use server';
/**
 * @fileOverview Implements adaptive difficulty scaling for the game.
 *
 * - adjustDifficulty - A function that adjusts the game difficulty based on player performance.
 * - AdjustDifficultyInput - The input type for the adjustDifficulty function.
 * - AdjustDifficultyOutput - The return type for the adjustDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustDifficultyInputSchema = z.object({
  score: z.number().describe('The player score.'),
  level: z.number().describe('The current level.'),
  livesRemaining: z.number().describe('The number of lives the player has remaining.'),
  enemiesRemaining: z.number().describe('The number of enemies remaining in the current level.'),
  accuracy: z.number().describe('The player accuracy (0 to 1).'),
});
export type AdjustDifficultyInput = z.infer<typeof AdjustDifficultyInputSchema>;

const AdjustDifficultyOutputSchema = z.object({
  gameSpeedMultiplier: z
    .number()
    .describe('Multiplier for game speed. Higher values increase the game speed.'),
  enemyFireRateMultiplier: z
    .number()
    .describe('Multiplier for enemy fire rate. Higher values increase the fire rate.'),
  enemyMovementPattern: z
    .string()
    .describe(
      'A description of the enemy movement pattern. Examples: aggressive, defensive, random.'
    ),
});
export type AdjustDifficultyOutput = z.infer<typeof AdjustDifficultyOutputSchema>;

export async function adjustDifficulty(input: AdjustDifficultyInput): Promise<AdjustDifficultyOutput> {
  return adjustDifficultyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adjustDifficultyPrompt',
  input: {schema: AdjustDifficultyInputSchema},
  output: {schema: AdjustDifficultyOutputSchema},
  prompt: `You are an expert game balancer, adept at creating engaging and challenging game experiences.

  Based on the current game state, suggest adjustments to the game difficulty to keep the player engaged without making the game too frustrating.

  Consider the following factors:
  - Player Score: {{{score}}}
  - Current Level: {{{level}}}
  - Lives Remaining: {{{livesRemaining}}}
  - Enemies Remaining: {{{enemiesRemaining}}}
  - Accuracy: {{{accuracy}}}

  Provide adjustments to the following:
  - gameSpeedMultiplier: A multiplier to adjust the overall game speed. Increase for higher difficulty, decrease for lower difficulty.
  - enemyFireRateMultiplier: A multiplier to adjust how frequently enemies fire. Increase for higher difficulty, decrease for lower difficulty.
  - enemyMovementPattern: A string describing the enemy movement pattern (e.g., aggressive, defensive, random).  Choose a pattern that is appropriate for the current game state and desired difficulty.

  Ensure that the adjustments create a balanced and enjoyable gaming experience.

  Output in JSON format:
  { 
    "gameSpeedMultiplier": 1.0,
    "enemyFireRateMultiplier": 1.0,
    "enemyMovementPattern": "random"
  }
`,
});

const adjustDifficultyFlow = ai.defineFlow(
  {
    name: 'adjustDifficultyFlow',
    inputSchema: AdjustDifficultyInputSchema,
    outputSchema: AdjustDifficultyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
