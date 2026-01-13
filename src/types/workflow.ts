import { type Node, type Edge } from "@xyflow/react";

export type NodeType = "text" | "image" | "llm";

export interface TextNodeData {
  label: string;
  content: string;
  [key: string]: unknown;
}

export interface ImageNodeData {
  label: string;
  imageUrl?: string;
  imageFile?: File;
  previewUrl?: string;
  [key: string]: unknown;
}

export interface LLMNodeData {
  label: string;
  model: string;
  systemPrompt?: string;
  userMessage?: string;
  images?: string[];
  isLoading: boolean;
  result?: string;
  error?: string;
  [key: string]: unknown;
}

export type WorkflowNode = Node<TextNodeData | ImageNodeData | LLMNodeData>;
export type WorkflowEdge = Edge;

export interface Workflow {
  id: string;
  userId: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
