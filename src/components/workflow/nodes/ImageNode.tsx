"use client";

import { memo, useRef, useState } from "react";
import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/store/workflowStore";
import { ImageNodeData } from "@/types/workflow";
import { Image as ImageIcon, Upload, X } from "lucide-react";
import { NodeWrapper } from "../NodeWrapper";

function ImageNode({ id, data, selected }: NodeProps<Node<ImageNodeData>>) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | undefined>(data.previewUrl);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        updateNodeData(id, {
          previewUrl: base64,
          imageUrl: base64,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    setPreview(undefined);
    updateNodeData(id, { previewUrl: undefined, imageUrl: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <NodeWrapper id={id} selected={selected}>
      <div className="bg-card border-2 border-border rounded-lg shadow-lg min-w-70">
        <div className="bg-secondary/50 flex items-center gap-2 px-4 py-3 border-b border-border">
          <ImageIcon className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">File</span>
        </div>

        <div className="px-2 py-4">
          {preview ? (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-48 object-cover rounded-md"
              />
              <Button
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2"
                onClick={handleRemove}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div
                className="relative flex justify-center items-center flex-col border-2 border-dashed border-border rounded-md p-6 text-sm text-muted-foreground cursor-pointer transition"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="z-10 flex items-center flex-col gap-2">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Output Handle with Label */}
        <div className="absolute right-0 top-1/2 translate-x-1/2 group">
          <Handle
            type="source"
            position={Position.Right}
            id="output"
            className="bg-cyan-500! border-cyan-300!"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-popover text-popover-foreground px-2 py-1 rounded text-xs border border-border shadow-lg whitespace-nowrap">
              File
            </div>
          </div>
        </div>
      </div>
    </NodeWrapper>
  );
}

export default memo(ImageNode);
