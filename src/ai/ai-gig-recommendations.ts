'use server';

/**
 * @fileOverview Provides AI-powered gig recommendations based on user profiles and past activity.
 *
 * - recommendGigs - A function that takes a user profile and search history as input and returns a list of recommended gigs.
 * - GigRecommendationInput - The input type for the recommendGigs function.
 * - GigRecommendationOutput - The return type for the recommendGigs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GigRecommendationInputSchema = z.object({
  profile: z
    .string()
    .describe('The user profile including skills, experience, and availability.'),
  searchHistory: z
    .string()
    .describe('The user search history on the platform.'),
});
export type GigRecommendationInput = z.infer<typeof GigRecommendationInputSchema>;

const GigRecommendationOutputSchema = z.object({
  recommendations: z.array(z.string()).describe('A list of recommended gigs based on the user profile and search history.'),
});
export type GigRecommendationOutput = z.infer<typeof GigRecommendationOutputSchema>;

export async function recommendGigs(input: GigRecommendationInput): Promise<GigRecommendationOutput> {
  return recommendGigsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gigRecommendationPrompt',
  input: {schema: GigRecommendationInputSchema},
  output: {schema: GigRecommendationOutputSchema},
  prompt: `You are a gig recommendation expert.

  Based on the student's profile and search history, recommend a list of gigs that match their skills and interests.

  Profile: {{{profile}}}
  Search History: {{{searchHistory}}}

  Consider the profile and search history to provide relevant and personalized recommendations.
  Return the recommendations in an array.
  `,
});

const recommendGigsFlow = ai.defineFlow(
  {
    name: 'recommendGigsFlow',
    inputSchema: GigRecommendationInputSchema,
    outputSchema: GigRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
