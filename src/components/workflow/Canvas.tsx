"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  ReactFlowInstance,
  BackgroundVariant,
  Node,
  Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useWorkflowStore } from "@/store/workflowStore";
import TextNode from "./nodes/TextNode";
import ImageNode from "./nodes/ImageNode";
import LLMNode from "./nodes/LLMNode";
import { useDebounce } from "@/hooks/useDebounce";
import { trpc } from "@/utils/trpc";
import { Loader2, Redo2, Undo2 } from "lucide-react";
import { Button } from "../ui/button";
import { isValidConnection, wouldCreateCycle } from "@/lib/dagValidation";
import { formatDistanceToNow } from "date-fns";

const nodeTypes = {
  text: TextNode,
  image: ImageNode,
  llm: LLMNode,
};

function FlowCanvas({ workflowId }: { workflowId: string }) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const {
    name,
    nodes,
    edges,
    canUndo,
    canRedo,
    undo,
    redo,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    deleteNode,
  } = useWorkflowStore();

  const updateWorkflow = trpc.workflow.update.useMutation();
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Deep serialize to catch all changes
  const serializedState = useMemo(
    () => JSON.stringify({ nodes, edges }),
    [nodes, edges]
  );

  const debouncedState = useDebounce(serializedState, 1500);

  // Auto-save effect
  useEffect(() => {
    if (!debouncedState || nodes.length === 0) return;

    try {
      const { nodes: savedNodes, edges: savedEdges } =
        JSON.parse(debouncedState);

      updateWorkflow.mutate(
        {
          id: workflowId,
          nodes: savedNodes,
          edges: savedEdges,
        },
        {
          onSuccess: () => {
            setLastSaved(new Date());
          },
        }
      );
    } catch (error) {
      console.error("Failed to save workflow:", error);
    }
  }, [debouncedState, workflowId]);

  const onInit = useCallback((instance: ReactFlowInstance<Node<any>, Edge>) => {
    reactFlowInstance.current = instance;
  }, []);

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData("application/reactflow");

      if (typeof type === "undefined" || !type) {
        return;
      }

      if (!reactFlowInstance.current) {
        return;
      }

      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type as "text" | "image" | "llm", position);
    },
    [addNode]
  );

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Delete/Backspace key
      if (event.key === "Delete" || event.key === "Backspace") {
        const selectedNodes = nodes.filter((node) => node.selected);
        const selectedEdges = edges.filter((edge) => edge.selected);

        if (selectedNodes.length > 0 || selectedEdges.length > 0) {
          event.preventDefault();

          // Delete selected nodes (this will also delete connected edges via store)
          selectedNodes.forEach((node) => {
            deleteNode(node.id);
          });
        }
      }

      // Undo/Redo shortcuts
      if ((event.ctrlKey || event.metaKey) && event.key === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key === "y") {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo, nodes, edges, deleteNode]);

  return (
    <div ref={reactFlowWrapper} style={{ width: "100%", height: "100%" }}>
      {/* Workflow Name - Responsive positioning */}
      <div className="absolute top-3 left-3 md:left-28 z-10 py-1 px-3 md:px-4 bg-card border border-border rounded-2xl max-w-[calc(100%-6rem)] md:max-w-none">
        <p className="text-xs md:text-sm font-semibold truncate">{name}</p>
      </div>

      {/* Undo/Redo Buttons - Responsive positioning */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 md:left-3/5 md:translate-x-0 z-10 flex gap-2 flex-wrap justify-center md:justify-start">
        <div className="flex items-center gap-2">
          {updateWorkflow.isPending && (
            <div className="flex items-center gap-2 bg-card px-2 md:px-3 py-1.5 rounded-md border border-border">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Saving...
              </span>
            </div>
          )}
          {lastSaved && !updateWorkflow.isPending && (
            <div className="flex items-center gap-2 bg-card px-2 md:px-3 py-1.5 rounded-md border border-border">
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Saved {formatDistanceToNow(lastSaved, { addSuffix: true })}
              </span>
              <span className="text-xs text-muted-foreground sm:hidden">
                Saved
              </span>
            </div>
          )}
        </div>

        <Button
          variant="secondary"
          size={isMobile ? "icon" : "sm"}
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="cursor-pointer bg-card h-8 w-8 md:w-auto md:h-auto"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button
          variant="secondary"
          size={isMobile ? "icon" : "sm"}
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          className="cursor-pointer bg-card h-8 w-8 md:w-auto md:h-auto"
        >
          <Redo2 className="w-4 h-4" />
        </Button>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        defaultViewport={{ x: 0, y: 0, zoom: isMobile ? 0.5 : 1 }}
        minZoom={0.1}
        maxZoom={4}
        fitView={false}
        // Add connection validation
        isValidConnection={(connection) => {
          const sourceNode = nodes.find((n) => n.id === connection.source);
          const targetNode = nodes.find((n) => n.id === connection.target);

          if (!sourceNode || !targetNode) return false;

          // Check DAG
          if (wouldCreateCycle(edges, connection.source, connection.target)) {
            return false;
          }

          // Check type-safe connection
          const validation = isValidConnection(
            sourceNode,
            targetNode,
            connection.sourceHandle || null,
            connection.targetHandle || null
          );

          return validation.valid;
        }}
        connectionLineStyle={{
          stroke: "#94a3b8",
          strokeWidth: 2,
        }}
        // Better touch support for mobile
        panOnScroll={false}
        panOnDrag={true}
        zoomOnScroll={true}
        zoomOnPinch={true}
        zoomOnDoubleClick={!isMobile}
        selectNodesOnDrag={true}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={isMobile ? 15 : 20}
          size={1}
          color="#2a2a2a"
        />
        <Controls
          position="bottom-center"
          className="flex flex-row bg-secondary text-black rounded-lg p-1 gap-1 scale-90 md:scale-100"
          orientation="horizontal"
          showInteractive={false}
        />
        {/* Hide MiniMap on mobile to save space */}
        {!isMobile && (
          <MiniMap
            nodeColor={(node) => {
              switch (node.type) {
                case "text":
                  return "#a855f7";
                case "image":
                  return "#06b6d4";
                case "llm":
                  return "#eab308";
                default:
                  return "#94a3b8";
              }
            }}
            className="bg-card! border-border!"
          />
        )}
      </ReactFlow>
    </div>
  );
}

export function Canvas({ workflowId }: { workflowId: string }) {
  return (
    <ReactFlowProvider>
      <FlowCanvas workflowId={workflowId} />
    </ReactFlowProvider>
  );
}
