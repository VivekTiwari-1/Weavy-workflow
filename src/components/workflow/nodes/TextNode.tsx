"use client";

import { memo } from "react";
import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import { Textarea } from "@/components/ui/textarea";
import { useWorkflowStore } from "@/store/workflowStore";
import { TextNodeData } from "@/types/workflow";
import { Type } from "lucide-react";

function TextNode({ id, data }: NodeProps<Node<TextNodeData>>) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);

  return (
    <div className="bg-card border-2 border-border rounded-lg shadow-lg min-w-70">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/50">
        <Type className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">{data.label}</span>
      </div>

      <div className="p-4">
        <Textarea
          value={data.content}
          onChange={(e) => updateNodeData(id, { content: e.target.value })}
          placeholder="Enter text content..."
          className="min-h-25 resize-none max-w-40"
        />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="bg-purple-500! border-purple-300!"
      />
    </div>
  );
}

export default memo(TextNode);
