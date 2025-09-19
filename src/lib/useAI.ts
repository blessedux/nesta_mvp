'use client';

import { useState } from 'react';
import { useAppStore } from './store';
import { AIResponse } from './types';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addNode, addEdge, addMessage, setStreaming, setLoading, setError: setStoreError } = useAppStore();

  const processAIResponse = (response: AIResponse) => {
    // Add concepts as nodes
    response.concepts.forEach((concept) => {
      const node = {
        id: concept.id,
        label: concept.label,
        summary: concept.summary,
        depth: concept.depth,
        relatedTerms: concept.relatedTerms,
        referenceLinks: concept.referenceLinks,
        nodeWeight: concept.visualization.nodeWeight,
        linkStrength: concept.visualization.linkStrength,
        clusterTag: concept.visualization.clusterTag,
        state: concept.visualization.state,
        x: Math.random() * 800 + 100, // Random position for now
        y: Math.random() * 600 + 100,
      };
      addNode(node);
    });

    // Add relationships as edges
    response.relationships.forEach((rel) => {
      const edge = {
        id: `${rel.source}-${rel.target}`,
        source: rel.source,
        target: rel.target,
        strength: rel.strength,
        type: rel.type,
      };
      addEdge(edge);
    });
  };

  const sendMessage = async (message: string) => {
    if (!message.trim()) return;

    setIsLoading(true);
    setError(null);
    setStreaming(true);
    setLoading(true);

    try {
      // Add user message
      addMessage('user', message);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.concepts || data.relationships) {
                processAIResponse(data as AIResponse);
              }
            } catch (e) {
              // Ignore parsing errors for partial data
            }
          }
        }
      }

      // Add assistant response
      addMessage('assistant', 'I\'ve analyzed your input and created a concept map. Explore the nodes to see the relationships!');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      setStoreError(errorMessage);
    } finally {
      setIsLoading(false);
      setStreaming(false);
      setLoading(false);
    }
  };

  const expandNode = async (nodeId: string, relatedTerm: string, context: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/expand', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nodeId, relatedTerm, context }),
      });

      if (!response.ok) {
        throw new Error('Failed to expand node');
      }

      const data = await response.json();
      processAIResponse(data);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      setStoreError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendMessage,
    expandNode,
    isLoading,
    error,
  };
}
