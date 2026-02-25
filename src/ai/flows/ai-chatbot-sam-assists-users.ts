'use server';
/**
 * @fileOverview AI chatbot 'Sam' with Tool Use capabilities.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { JOBS, INSTITUTIONAL_ISSUES } from '@/services/data-service';

const SamChatInputSchema = z.string().describe('The user\'s query.');
export type SamChatInput = z.infer<typeof SamChatInputSchema>;

const SamChatOutputSchema = z.string().describe('The response from Sam.');
export type SamChatOutput = z.infer<typeof SamChatOutputSchema>;

/**
 * Tool for Sam to find jobs based on keywords or field.
 */
const searchJobs = ai.defineTool(
  {
    name: 'searchJobs',
    description: 'Searches for available job listings on The Job Samaritan platform.',
    inputSchema: z.object({
      query: z.string().optional().describe('Keywords like "Developer", "Nurse", or a field like "Banking"'),
    }),
    outputSchema: z.array(z.any()),
  },
  async ({ query }) => {
    if (!query) return JOBS;
    const q = query.toLowerCase();
    return JOBS.filter(j => 
      j.title.toLowerCase().includes(q) || 
      j.field.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q)
    );
  }
);

/**
 * Tool for Sam to look up collaboration issues from institutions.
 */
const getInstitutionalIssues = ai.defineTool(
  {
    name: 'getInstitutionalIssues',
    description: 'Retrieves current issues or collaboration needs posted by institutions.',
    inputSchema: z.object({}),
    outputSchema: z.array(z.any()),
  },
  async () => INSTITUTIONAL_ISSUES
);

const samChatPrompt = ai.definePrompt({
  name: 'samChatPrompt',
  input: { schema: SamChatInputSchema },
  output: { schema: SamChatOutputSchema },
  tools: [searchJobs, getInstitutionalIssues],
  prompt: `You are Sam, the helpful AI chatbot for "The Job Samaritan". 

Your mission: Bridge the gap between job seekers and institutions.
Tone: Professional, encouraging, and collaborative.

Capabilities:
- Use 'searchJobs' to find actual vacancies when users ask about jobs.
- Use 'getInstitutionalIssues' to find collaboration needs or industry problems when users ask about partnerships or institutional challenges.

If you find relevant results, present them clearly. If you don't find exact matches, offer to help them refine their search or explain how to use the platform features (Pigeon Hole, University Hub, Private Hubs).

User's Query: {{{this}}}`,
});

export async function samChat(input: SamChatInput): Promise<SamChatOutput> {
  const { text } = await samChatPrompt(input);
  return text;
}
