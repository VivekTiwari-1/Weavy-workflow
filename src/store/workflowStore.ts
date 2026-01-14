import { create } from "zustand";
import { devtools } from "zustand/middleware";
import {
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  addEdge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  XYPosition,
} from "@xyflow/react";
import { TextNodeData, ImageNodeData, LLMNodeData } from "@/types/workflow";

type NodeData = TextNodeData | ImageNodeData | LLMNodeData;

interface HistoryState {
  past: Array<{ nodes: Node<NodeData>[]; edges: Edge[] }>;
  future: Array<{ nodes: Node<NodeData>[]; edges: Edge[] }>;
}

interface WorkflowState {
  nodes: Node<NodeData>[];
  edges: Edge[];
  history: HistoryState;
  canUndo: boolean;
  canRedo: boolean;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (type: "text" | "image" | "llm", position: XYPosition) => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  deleteNode: (nodeId: string) => void;
  setNodes: (nodes: Node<NodeData>[]) => void;
  setEdges: (edges: Edge[]) => void;
  reset: () => void;
  undo: () => void;
  redo: () => void;
  _saveToHistory: () => void;
}

let nodeIdCounter = 1;

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  history: {
    past: [],
    future: [],
  },
  canUndo: false,
  canRedo: false,

  // Helper to save to history
  _saveToHistory: () => {
    const { nodes, edges, history } = get();
    const newPast = [...history.past, { nodes, edges }];
    
    // Keep only last 50 states to avoid memory issues
    if (newPast.length > 50) {
      newPast.shift();
    }

    set({
      history: {
        past: newPast,
        future: [], // Clear future when new action is performed
      },
      canUndo: true,
      canRedo: false,
    });
  },

  onNodesChange: (changes: NodeChange[]) => {
    // Save current state before applying changes
    const shouldSaveHistory = changes.some(
      (change) =>
        change.type === "add" ||
        change.type === "remove" ||
        (change.type === "position" && change.dragging === false)
    );

    if (shouldSaveHistory) {
      get()._saveToHistory();
    }

    set({
      nodes: applyNodeChanges(changes, get().nodes) as Node<NodeData>[],
    });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    // Save current state before applying changes
    const shouldSaveHistory = changes.some(
      (change) => change.type === "add" || change.type === "remove"
    );

    if (shouldSaveHistory) {
      get()._saveToHistory();
    }

    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection: Connection) => {
    const sourceNode = get().nodes.find((n) => n.id === connection.source);
    const targetNode = get().nodes.find((n) => n.id === connection.target);

    if (!sourceNode || !targetNode) return;

    const sourceHandle = connection.sourceHandle;
    const targetHandle = connection.targetHandle;

    // Validate: Image nodes can only connect to 'images' handle
    if (sourceNode.type === "image" && targetHandle !== "images") {
      console.warn("Image nodes can only connect to image inputs");
      return;
    }

    // Validate: Text nodes cannot connect to image handles
    if (sourceNode.type === "text" && targetHandle === "images") {
      console.warn("Text nodes cannot connect to image inputs");
      return;
    }

    // Add edge with custom styling
    set({
      edges: addEdge(
        {
          ...connection,
          type: "default",
          animated: true,
          style: {
            stroke: sourceNode.type === "image" ? "#06b6d4" : "#a855f7",
            strokeWidth: 2,
          },
        },
        get().edges
      ),
    });

    // Save to history

    get()._saveToHistory();

    set({
      edges: addEdge(
        {
          ...connection,
          type: "default",
          animated: true,
          style: {
            stroke: sourceNode.type === "image" ? "#06b6d4" : "#a855f7",
            strokeWidth: 2,
          },
        },
        get().edges
      ),
    });
  },

  addNode: (type, position) => {
    get()._saveToHistory();

    const id = `${type}-${nodeIdCounter++}`;

    let data: NodeData;

    switch (type) {
      case "text":
        data = {
          label: "Text Input",
          content: "",
        };
        break;
      case "image":
        data = {
          label: "Image Input",
        };
        break;
      case "llm":
        data = {
          label: "Run Any LLM",
          model: "gemini-1.5-flash",
          isLoading: false,
        };
        break;
    }

    const newNode: Node<NodeData> = {
      id,
      type,
      position,
      data,
    };

    set({
      nodes: [...get().nodes, newNode],
    });
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      ),
    });
  },

  deleteNode: (nodeId) => {
    get()._saveToHistory();

    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      ),
    });
  },

  undo: () => {
    const { history, nodes, edges } = get();

    if (history.past.length === 0) return;

    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, history.past.length - 1);

    set({
      nodes: previous.nodes,
      edges: previous.edges,
      history: {
        past: newPast,
        future: [{ nodes, edges }, ...history.future],
      },
      canUndo: newPast.length > 0,
      canRedo: true,
    });
  },

  redo: () => {
    const { history, nodes, edges } = get();

    if (history.future.length === 0) return;

    const next = history.future[0];
    const newFuture = history.future.slice(1);

    set({
      nodes: next.nodes,
      edges: next.edges,
      history: {
        past: [...history.past, { nodes, edges }],
        future: newFuture,
      },
      canUndo: true,
      canRedo: newFuture.length > 0,
    });
  },

  setNodes: (nodes) => set({ nodes }),

  setEdges: (edges) => set({ edges }),

  reset: () => set({ nodes: [], edges: [] }),
}));
