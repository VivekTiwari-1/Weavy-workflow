"use client";

import { memo } from "react";
import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import { Textarea } from "@/components/ui/textarea";
import { useWorkflowStore } from "@/store/workflowStore";
import { TextNodeData } from "@/types/workflow";
import { Type } from "lucide-react";
import { NodeWrapper } from "../NodeWrapper";

function TextNode({ id, data, selected }: NodeProps<Node<TextNodeData>>) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);

  return (
    <NodeWrapper id={id} selected={selected}>
      <div className="bg-card border-2 border-border rounded-lg shadow-lg min-w-70">
        <div className="bg-secondary/50 flex items-center gap-2 px-4 py-3 border-b border-border">
          <Type className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Prompt</span>
        </div>

        <div className="px-2 py-4">
          <Textarea
            value={data.content}
            onChange={(e) => updateNodeData(id, { content: e.target.value })}
            placeholder="Enter text content..."
            className="min-h-25 resize-none w-full max-w-72"
          />
        </div>

        {/* Output Handle with Label */}
        <div className="absolute right-0 top-1/2 translate-x-1/2 group">
          <Handle
            type="source"
            position={Position.Right}
            id="output"
            className="bg-purple-500! border-purple-300!"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-popover text-popover-foreground px-2 py-1 rounded text-xs border border-border shadow-lg whitespace-nowrap">
              Text
            </div>
          </div>
        </div>
      </div>
    </NodeWrapper>
  );
}

export default memo(TextNode);
