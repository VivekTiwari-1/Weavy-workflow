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
import { isValidConnection, wouldCreateCycle } from "@/lib/dagValidation";
import { toast } from "sonner";

type NodeData = TextNodeData | ImageNodeData | LLMNodeData;

interface HistoryState {
  past: Array<{ nodes: Node<NodeData>[]; edges: Edge[] }>;
  future: Array<{ nodes: Node<NodeData>[]; edges: Edge[] }>;
}

interface WorkflowState {
  name: string;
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
  setName: (value: string) => void;
  setNodes: (nodes: Node<NodeData>[]) => void;
  setEdges: (edges: Edge[]) => void;
  reset: () => void;
  undo: () => void;
  redo: () => void;
  _saveToHistory: () => void;
}

let nodeIdCounter = 1;

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  name: "",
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

    // Check if connection would create a cycle (DAG validation)
    // if (wouldCreateCycle(get().edges, connection.source!, connection.target!)) {
    //   toast.error('Connection rejected: Would create a cycle', {
    //     description: 'Workflows must be directed acyclic graphs (no loops)',
    //   });
    //   return;
    // }

    // Validate type-safe connections
    const validation = isValidConnection(
      sourceNode,
      targetNode,
      sourceHandle,
      targetHandle
    );

    if (!validation.valid) {
      toast.error("Invalid connection", {
        description: validation.reason,
      });
      return;
    }

    // Check if this exact connection already exists
    const connectionExists = get().edges.some(
      (edge) =>
        edge.source === connection.source &&
        edge.target === connection.target &&
        edge.sourceHandle === sourceHandle &&
        edge.targetHandle === targetHandle
    );

    if (connectionExists) {
      toast.warning("Connection already exists");
      return;
    }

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

  setName: (value: string) => set({ name: value }),

  setNodes: (nodes) => {
    // Update the counter when loading nodes from database
    const maxCounter = getMaxCounterFromNodes(nodes);
    if (maxCounter >= nodeIdCounter) {
      nodeIdCounter = maxCounter + 1;
    }

    set({ nodes });
  },

  setEdges: (edges) => set({ edges }),

  reset: () => set({ nodes: [], edges: [] }),
}));

// Add helper function to get max counter from existing nodes
const getMaxCounterFromNodes = (nodes: Node<NodeData>[]): number => {
  let maxCounter = 0;

  nodes.forEach((node) => {
    // Extract number from IDs like "text-1", "image-2", "llm-3"
    const match = node.id.match(/-(\d+)$/);
    if (match) {
      const counter = parseInt(match[1], 10);
      if (counter > maxCounter) {
        maxCounter = counter;
      }
    }
  });

  return maxCounter;
};
