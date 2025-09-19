import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { AppState, Node, Edge, GraphData, CanvasState, ConversationState } from './types';

interface AppStore extends AppState {
  // Canvas actions
  setView: (view: 'dune' | 'graphs') => void;
  setZoom: (zoom: number) => void;
  setPan: (panX: number, panY: number) => void;
  setDragging: (isDragging: boolean) => void;
  selectNode: (nodeId?: string) => void;
  
  // Graph data actions
  addNode: (node: Node) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  removeNode: (nodeId: string) => void;
  addEdge: (edge: Edge) => void;
  removeEdge: (edgeId: string) => void;
  clearGraph: () => void;
  
  // Conversation actions
  addMessage: (role: 'user' | 'assistant', content: string) => void;
  setStreaming: (isStreaming: boolean) => void;
  setCurrentInput: (input: string) => void;
  clearMessages: () => void;
  
  // App state actions
  setLoading: (isLoading: boolean) => void;
  setError: (error?: string) => void;
  
  // Utility actions
  reset: () => void;
}

const initialState: AppState = {
  canvas: {
    view: 'dune',
    zoom: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
  },
  conversation: {
    messages: [],
    isStreaming: false,
    currentInput: '',
  },
  graphData: {
    nodes: [],
    edges: [],
  },
  isLoading: false,
};

export const useAppStore = create<AppStore>()(
  devtools(
    (set, get) => ({
      ...initialState,
      
      // Canvas actions
      setView: (view) =>
        set((state) => ({
          canvas: { ...state.canvas, view },
        })),
      
      setZoom: (zoom) =>
        set((state) => ({
          canvas: { ...state.canvas, zoom },
        })),
      
      setPan: (panX, panY) =>
        set((state) => ({
          canvas: { ...state.canvas, panX, panY },
        })),
      
      setDragging: (isDragging) =>
        set((state) => ({
          canvas: { ...state.canvas, isDragging },
        })),
      
      selectNode: (nodeId) =>
        set((state) => ({
          canvas: { ...state.canvas, selectedNodeId: nodeId },
        })),
      
      // Graph data actions
      addNode: (node) =>
        set((state) => ({
          graphData: {
            ...state.graphData,
            nodes: [...state.graphData.nodes, node],
          },
        })),
      
      updateNode: (nodeId, updates) =>
        set((state) => ({
          graphData: {
            ...state.graphData,
            nodes: state.graphData.nodes.map((node) =>
              node.id === nodeId ? { ...node, ...updates } : node
            ),
          },
        })),
      
      removeNode: (nodeId) =>
        set((state) => ({
          graphData: {
            ...state.graphData,
            nodes: state.graphData.nodes.filter((node) => node.id !== nodeId),
            edges: state.graphData.edges.filter(
              (edge) => edge.source !== nodeId && edge.target !== nodeId
            ),
          },
        })),
      
      addEdge: (edge) =>
        set((state) => ({
          graphData: {
            ...state.graphData,
            edges: [...state.graphData.edges, edge],
          },
        })),
      
      removeEdge: (edgeId) =>
        set((state) => ({
          graphData: {
            ...state.graphData,
            edges: state.graphData.edges.filter((edge) => edge.id !== edgeId),
          },
        })),
      
      clearGraph: () =>
        set((state) => ({
          graphData: { nodes: [], edges: [] },
        })),
      
      // Conversation actions
      addMessage: (role, content) =>
        set((state) => ({
          conversation: {
            ...state.conversation,
            messages: [
              ...state.conversation.messages,
              {
                id: crypto.randomUUID(),
                role,
                content,
                timestamp: new Date(),
              },
            ],
          },
        })),
      
      setStreaming: (isStreaming) =>
        set((state) => ({
          conversation: { ...state.conversation, isStreaming },
        })),
      
      setCurrentInput: (currentInput) =>
        set((state) => ({
          conversation: { ...state.conversation, currentInput },
        })),
      
      clearMessages: () =>
        set((state) => ({
          conversation: { ...state.conversation, messages: [] },
        })),
      
      // App state actions
      setLoading: (isLoading) =>
        set({ isLoading }),
      
      setError: (error) =>
        set({ error }),
      
      // Utility actions
      reset: () => set(initialState),
    }),
    {
      name: 'nesta-app-store',
    }
  )
);
