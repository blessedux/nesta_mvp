import { z } from 'zod';

// Zod schemas for runtime validation of AI responses

export const VisualizationHintsSchema = z.object({
  nodeWeight: z.number().min(0).max(1),
  linkStrength: z.number().min(0).max(1),
  clusterTag: z.string().optional(),
  state: z.enum(['ghost', 'solid', 'reinforced']),
});

export const ConceptSchema = z.object({
  id: z.string(),
  label: z.string(),
  summary: z.string(),
  depth: z.number().min(0).max(10),
  relatedTerms: z.array(z.string()),
  referenceLinks: z.array(z.string().url()),
  visualization: VisualizationHintsSchema,
});

export const RelationshipSchema = z.object({
  source: z.string(),
  target: z.string(),
  strength: z.number().min(0).max(1),
  type: z.enum(['semantic', 'hierarchical', 'temporal']),
});

export const AIResponseSchema = z.object({
  concepts: z.array(ConceptSchema),
  relationships: z.array(RelationshipSchema),
});

// Schema for streaming JSON deltas
export const StreamDeltaSchema = z.object({
  type: z.enum(['concept', 'relationship', 'complete']),
  data: z.union([ConceptSchema, RelationshipSchema, z.object({})]),
  isComplete: z.boolean().optional(),
});

// Validation functions
export function validateAIResponse(data: unknown): boolean {
  try {
    AIResponseSchema.parse(data);
    return true;
  } catch {
    return false;
  }
}

export function validateStreamDelta(data: unknown): boolean {
  try {
    StreamDeltaSchema.parse(data);
    return true;
  } catch {
    return false;
  }
}

// Type guards
export function isConcept(data: unknown): data is z.infer<typeof ConceptSchema> {
  try {
    ConceptSchema.parse(data);
    return true;
  } catch {
    return false;
  }
}

export function isRelationship(data: unknown): data is z.infer<typeof RelationshipSchema> {
  try {
    RelationshipSchema.parse(data);
    return true;
  } catch {
    return false;
  }
}
