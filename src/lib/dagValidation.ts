import { Node, Edge } from "@xyflow/react";

export function wouldCreateCycle(
  edges: Edge[],
  sourceId: string,
  targetId: string
): boolean {
  // Create adjacency list from existing edges
  const adjacencyList = new Map<string, Set<string>>();

  edges.forEach((edge) => {
    if (!adjacencyList.has(edge.source)) {
      adjacencyList.set(edge.source, new Set());
    }
    adjacencyList.get(edge.source)!.add(edge.target);
  });

  // Add the proposed new edge
  if (!adjacencyList.has(sourceId)) {
    adjacencyList.set(sourceId, new Set());
  }
  adjacencyList.get(sourceId)!.add(targetId);

  // Use DFS to detect cycle
  const visited = new Set<string>();
  const recStack = new Set<string>();

  function hasCycleDFS(nodeId: string): boolean {
    if (!visited.has(nodeId)) {
      visited.add(nodeId);
      recStack.add(nodeId);

      const neighbors = adjacencyList.get(nodeId);
      if (neighbors) {
        for (const neighbor of neighbors) {
          if (!visited.has(neighbor) && hasCycleDFS(neighbor)) {
            return true;
          } else if (recStack.has(neighbor)) {
            return true;
          }
        }
      }
    }
    recStack.delete(nodeId);
    return false;
  }

  // Check all nodes
  const allNodes = new Set([...adjacencyList.keys()]);
  for (const node of allNodes) {
    if (hasCycleDFS(node)) {
      return true;
    }
  }

  return false;
}

export function isValidConnection(
  sourceNode: Node,
  targetNode: Node,
  sourceHandle: string | null,
  targetHandle: string | null
): { valid: boolean; reason?: string } {
  // Prevent self-connections
  if (sourceNode.id === targetNode.id) {
    return { valid: false, reason: "Cannot connect node to itself" };
  }

  // Type-safe connection rules
  const sourceType = sourceNode.type;
  const targetType = targetNode.type;

  // Image nodes can only connect to image handles
  if (sourceType === "image") {
    if (!targetHandle?.startsWith("image")) {
      return {
        valid: false,
        reason: "Image outputs can only connect to image inputs",
      };
    }
  }

  // Text nodes cannot connect to image handles
  if (sourceType === "text" && targetHandle?.startsWith("image")) {
    return {
      valid: false,
      reason: "Text outputs cannot connect to image inputs",
    };
  }

  // LLM output (text) cannot connect to image handles
  if (sourceType === "llm" && targetHandle?.startsWith("image")) {
    return {
      valid: false,
      reason: "Text outputs cannot connect to image inputs",
    };
  }

  // Only LLM nodes can have inputs
  if (targetType !== "llm") {
    return {
      valid: false,
      reason: "Only LLM nodes can receive inputs",
    };
  }

  return { valid: true };
}
