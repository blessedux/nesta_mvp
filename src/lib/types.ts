// Core data structures for Nesta MVP

export interface Node {
  id: string;
  label: string;
  summary: string;
  depth: number;
  relatedTerms: string[];
  referenceLinks: string[];
  // Visualization properties
  nodeWeight: number;
  linkStrength: number;
  clusterTag?: string;
  state: 'ghost' | 'solid' | 'reinforced';
  // Position for rendering (D3 force simulation properties)
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  // UI state
  isExpanded?: boolean;
  isSelected?: boolean;
}

export interface Edge {
  id: string;
  source: string; // Node ID
  target: string; // Node ID
  strength: number;
  type: 'semantic' | 'hierarchical' | 'temporal';
  label?: string;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export interface VisualizationHints {
  nodeWeight: number;
  linkStrength: number;
  clusterTag?: string;
  state: 'ghost' | 'solid' | 'reinforced';
}

export interface AIResponse {
  concepts: {
    id: string;
    label: string;
    summary: string;
    depth: number;
    relatedTerms: string[];
    referenceLinks: string[];
    visualization: VisualizationHints;
  }[];
  relationships: {
    source: string;
    target: string;
    strength: number;
    type: 'semantic' | 'hierarchical' | 'temporal';
  }[];
}

export interface CanvasState {
  view: 'dune' | 'graphs';
  zoom: number;
  panX: number;
  panY: number;
  isDragging: boolean;
  selectedNodeId?: string;
}

export interface ConversationState {
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
  isStreaming: boolean;
  currentInput: string;
}

export interface AppState {
  canvas: CanvasState;
  conversation: ConversationState;
  graphData: GraphData;
  isLoading: boolean;
  error?: string;
}
