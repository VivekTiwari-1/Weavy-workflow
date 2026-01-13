import { create } from "zustand";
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

interface WorkflowState {
  nodes: Node<NodeData>[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (type: "text" | "image" | "llm", position: XYPosition) => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  deleteNode: (nodeId: string) => void;
  setNodes: (nodes: Node<NodeData>[]) => void;
  setEdges: (edges: Edge[]) => void;
  reset: () => void;
}

let nodeIdCounter = 1;

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],

  onNodesChange: (changes: NodeChange[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes) as Node<NodeData>[],
    });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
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
  },

  addNode: (type, position) => {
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
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      ),
    });
  },

  setNodes: (nodes) => set({ nodes }),

  setEdges: (edges) => set({ edges }),

  reset: () => set({ nodes: [], edges: [] }),
}));
