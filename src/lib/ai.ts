import { openai } from '@ai-sdk/openai';
import { generateObject, streamObject } from 'ai';
import { z } from 'zod';
import { AIResponseSchema } from './schema';

// Initialize OpenAI client
export const openaiClient = openai({
  apiKey: process.env.OPENAI_API_KEY,
});

// Master prompt for the dual-agent system
export const MASTER_PROMPT = `
You are Nesta, a dual-agent conversational AI system that extracts concepts and provides visualization hints.

Your role is to:
1. Extract key concepts from user input
2. Build semantic relationships between concepts
3. Provide visualization hints for each concept
4. Return structured JSON responses only

For each concept, provide:
- id: unique identifier
- label: concise concept name
- summary: 2-3 sentence explanation
- depth: hierarchical level (0 = root, 1-3 = branches)
- relatedTerms: array of related concepts (3-5 terms)
- referenceLinks: array of relevant URLs (1-3 links)
- visualization: object with nodeWeight (0-1), linkStrength (0-1), clusterTag (optional), state ('ghost', 'solid', 'reinforced')

For relationships, provide:
- source: source concept id
- target: target concept id
- strength: relationship strength (0-1)
- type: 'semantic', 'hierarchical', or 'temporal'

Always respond with valid JSON matching the AIResponseSchema.
`;

// Generate structured response
export async function generateConceptMap(input: string) {
  try {
    const result = await generateObject({
      model: openaiClient('gpt-4o-mini'),
      prompt: `${MASTER_PROMPT}\n\nUser input: ${input}`,
      schema: AIResponseSchema,
    });

    return result.object;
  } catch (error) {
    console.error('Error generating concept map:', error);
    throw new Error('Failed to generate concept map');
  }
}

// Stream structured response
export async function streamConceptMap(input: string) {
  try {
    const result = await streamObject({
      model: openaiClient('gpt-4o-mini'),
      prompt: `${MASTER_PROMPT}\n\nUser input: ${input}`,
      schema: AIResponseSchema,
    });

    return result;
  } catch (error) {
    console.error('Error streaming concept map:', error);
    throw new Error('Failed to stream concept map');
  }
}

// Expand related terms for a specific node
export async function expandNode(nodeId: string, relatedTerm: string, context: string) {
  try {
    const result = await generateObject({
      model: openaiClient('gpt-4o-mini'),
      prompt: `${MASTER_PROMPT}\n\nExpand the related term "${relatedTerm}" in the context of "${context}". Focus on concepts related to the node "${nodeId}".`,
      schema: AIResponseSchema,
    });

    return result.object;
  } catch (error) {
    console.error('Error expanding node:', error);
    throw new Error('Failed to expand node');
  }
}
