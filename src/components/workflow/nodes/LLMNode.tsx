"use client";

import { memo, useState } from "react";
import { Handle, Position, NodeProps, useReactFlow, Node } from "@xyflow/react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWorkflowStore } from "@/store/workflowStore";
import { LLMNodeData } from "@/types/workflow";
import { Sparkles, Loader2 } from "lucide-react";
import { NodeWrapper } from "../NodeWrapper";

function LLMNode({ id, data, selected }: NodeProps<Node<LLMNodeData>>) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const { getEdges, getNodes } = useReactFlow();
  const [isRunning, setIsRunning] = useState(false);

  const handleModelChange = (value: string) => {
    updateNodeData(id, { model: value });
  };

  const collectInputs = () => {
    const edges = getEdges();
    const nodes = getNodes();

    let systemPrompt = "";
    let userMessage = "";
    const images: string[] = [];

    const incomingEdges = edges.filter((edge) => edge.target === id);

    incomingEdges.forEach((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source);
      if (!sourceNode) return;

      const targetHandle = edge.targetHandle;

      if (sourceNode.type === "text") {
        const content = (sourceNode.data as any).content || "";
        if (targetHandle === "system_prompt") {
          systemPrompt = content;
        } else if (targetHandle === "user_message") {
          userMessage = content;
        }
      } else if (sourceNode.type === "llm") {
        // Handle LLM node output
        const result = (sourceNode.data as any).result || "";
        if (targetHandle === "system_prompt") {
          systemPrompt = result;
        } else if (targetHandle === "user_message") {
          userMessage = result;
        }
      } else if (sourceNode.type === "image") {
        const imageUrl = (sourceNode.data as any).imageUrl;
        if (imageUrl && targetHandle === "images") {
          images.push(imageUrl);
        }
      }
    });

    console.log("Collected Inputs:", { systemPrompt, userMessage, images });

    return { systemPrompt, userMessage, images };
  };

  const handleRun = async () => {
    const { systemPrompt, userMessage, images } = collectInputs();

    if (!userMessage) {
      updateNodeData(id, {
        error: "User message is required",
        result: undefined,
      });
      return;
    }

    // console.log("Input: ", systemPrompt);

    setIsRunning(true);
    updateNodeData(id, {
      isLoading: true,
      error: undefined,
      result: undefined,
    });

    try {
      const response = await fetch("/api/llm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: data.model,
          systemPrompt,
          userMessage,
          images,
        }),
      });

      const result = await response.json();

      // console.log(result);

      if (!response.ok) {
        throw new Error(result.error || "Failed to execute LLM");
      }

      updateNodeData(id, {
        result: result.text,
        error: undefined,
        isLoading: false,
      });
    } catch (error) {
      updateNodeData(id, {
        error: error instanceof Error ? error.message : "An error occurred",
        isLoading: false,
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <NodeWrapper id={id} selected={selected}>
      <div className="bg-card border-2 border-border rounded-lg shadow-lg min-w-[320px] max-w-100">
        <div className="bg-secondary/50 flex items-center gap-2 px-4 py-3 border-b border-border">
          <Sparkles className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">{data.label}</span>
        </div>

        <div className="px-2 py-4 space-y-4">
          <div>
            {/* Content */}
            <div className="max-h-[50vh] scroll-auto overflow-auto text-sm text-muted-foreground mb-4 min-h-20 border border-secondary p-2">
              {data.result ? (
                <div className="">
                  <p className="text-xs text-muted-foreground mb-2">Result:</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {data.result}
                  </p>
                </div>
              ) : (
                <p>The generated text will appear here</p>
              )}
            </div>

            {data.error && (
              <div className="mb-4 rounded-md">
                <p className="text-sm text-destructive">
                  {/* {data.error.slice(0, 40)} */}
                  Something went wrong. Please try again.
                </p>
              </div>
            )}

            <Select value={data.model} onValueChange={handleModelChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select Model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini-3-flash-preview">
                  Gemini 3 Flash
                </SelectItem>
                <SelectItem value="gemini-2.5-flash">
                  Gemini 2.5 Flash
                </SelectItem>
                <SelectItem value="gemini-2.5-flash-lite">
                  Gemini 2.5 Flash Lite
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleRun}
            disabled={isRunning}
            className="bg-secondary/50 text-white/70 w-full cursor-pointer hover:bg-secondary/80"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Run Model
              </>
            )}
          </Button>

          {/* {data.result && (
          <div className="mt-4 p-3 bg-muted/50 rounded-md border border-border">
            <p className="text-xs text-muted-foreground mb-2">Result:</p>
            <p className="text-sm whitespace-pre-wrap">{data.result}</p>
          </div>
        )}

        {data.error && (
          <div className="mt-4 p-3 bg-destructive/10 rounded-md border border-destructive">
            <p className="text-xs text-destructive mb-1">Error:</p>
            <p className="text-sm text-destructive">{data.error}</p>
          </div>
        )} */}
        </div>

        <Handle
          type="target"
          position={Position.Left}
          id="user_message"
          style={{ top: "50%" }}
          className="bg-purple-500! border-purple-300!"
        />
        <Handle
          type="target"
          position={Position.Left}
          id="system_prompt"
          style={{ top: "35%" }}
          className="bg-purple-500! border-purple-300!"
        />
        <Handle
          type="target"
          position={Position.Left}
          id="images"
          style={{ top: "65%" }}
          className="bg-cyan-500! border-cyan-300!"
        />

        <Handle
          type="source"
          position={Position.Right}
          id="output"
          className="bg-purple-500! border-purple-300!"
        />
      </div>
    </NodeWrapper>
  );
}

export default memo(LLMNode);
