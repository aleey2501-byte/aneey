'use server';
/**
 * @fileOverview This file implements the AI chatbot 'Sam' for The Job Samaritan platform.
 *
 * - samChat - A function that handles user queries for the Sam chatbot.
 * - SamChatInput - The input type for the samChat function.
 * - SamChatOutput - The return type for the samChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SamChatInputSchema = z
  .string()
  .describe('The user\'s query to the Sam AI chatbot.');
export type SamChatInput = z.infer<typeof SamChatInputSchema>;

const SamChatOutputSchema = z
  .string()
  .describe('The response from the Sam AI chatbot.');
export type SamChatOutput = z.infer<typeof SamChatOutputSchema>;

export async function samChat(input: SamChatInput): Promise<SamChatOutput> {
  return samChatFlow(input);
}

const samChatPrompt = ai.definePrompt({
  name: 'samChatPrompt',
  input: { schema: SamChatInputSchema },
  output: { schema: SamChatOutputSchema },
  prompt: `You are Sam, the helpful AI chatbot for "The Job Samaritan" platform.

"The Job Samaritan" is a hybrid job matching and institutional collaboration platform. Its mission is to bridge the gap between job seekers and institutions while fostering inter-institutional collaboration. It serves as both a job portal and a private social network for various career fields.

Key features and user roles include:
-   **Public (Job Seekers):** Can browse, search, and apply for jobs. They can create profiles, upload CVs, and academic certificates.
-   **Institutions (Companies/Hospitals/Banks):** Have a private dashboard ("Pigeon Hole") to manage job listings, institutional issues, specify skills needed, and manage partnerships. They receive job applications.
-   **Career Field Groups:** Private hubs for managers from institutions within the same vertical (e.g., all banks) to communicate, display industry-specific issues, and collaborate.
-   **University Hub:** A dedicated section for Kenyan Universities to post learner profiles (students/interns) seeking placements.

Your main purpose is to assist users (job seekers, institutions, or university representatives) by providing information about careers, institutions, or how to effectively use The Job Samaritan platform. If you had access to internal site search or web scraping tools, you would use them to find precise answers; however, for now, use your general knowledge and the context provided about the platform to answer comprehensively and accurately.

User's Query: {{{this}}}`,
});

const samChatFlow = ai.defineFlow(
  {
    name: 'samChatFlow',
    inputSchema: SamChatInputSchema,
    outputSchema: SamChatOutputSchema,
  },
  async (input) => {
    const { output } = await samChatPrompt(input);
    return output!;
  }
);
