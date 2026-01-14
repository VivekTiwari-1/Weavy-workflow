"use client";

import { useCallback, useEffect, useRef } from "react";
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
import { Redo2, Undo2 } from "lucide-react";
import { Button } from "../ui/button";

const nodeTypes = {
  text: TextNode,
  image: ImageNode,
  llm: LLMNode,
};

function FlowCanvas({ workflowId }: { workflowId: string }) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null);

  const {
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
  } = useWorkflowStore();

  const updateWorkflow = trpc.workflow.update.useMutation();

  // Debounced nodes and edges to avoid too many API calls
  const debouncedNodes = useDebounce(nodes, 1000);
  const debouncedEdges = useDebounce(edges, 1000);

  // Auto-save effect
  useEffect(() => {
    if (debouncedNodes.length > 0 || debouncedEdges.length > 0) {
      updateWorkflow.mutate({
        id: workflowId,
        nodes: debouncedNodes,
        edges: debouncedEdges,
      });
    }
  }, [debouncedNodes, debouncedEdges, workflowId]);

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
  }, [undo, redo]);

  return (
    <div ref={reactFlowWrapper} style={{ width: "100%", height: "100%" }}>
      {/* Undo/Redo Buttons */}
      <div className="absolute bottom-3 left-3/5 z-10 flex gap-2">
        <Button
          variant="secondary"
          size="icon"
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="cursor-pointer"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          className="cursor-pointer"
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
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        minZoom={0.1}
        maxZoom={4}
        fitView={false}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#2a2a2a"
        />
        <Controls
          position="bottom-center"
          className="flex flex-row bg-secondary text-black rounded-lg p-1 gap-1"
          orientation="horizontal"
        />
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
