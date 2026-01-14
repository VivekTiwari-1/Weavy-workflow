"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/store/workflowStore";
import { ReactNode } from "react";

interface NodeWrapperProps {
  id: string;
  children: ReactNode;
  selected?: boolean;
}

export function NodeWrapper({ id, children, selected }: NodeWrapperProps) {
  const deleteNode = useWorkflowStore((state) => state.deleteNode);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNode(id);
  };

  return (
    <div className="relative group">
      {children}
      {/* Delete Button - Shows on hover or when selected */}
      <div
        className={`absolute top-3 right-3 ${
          selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        } transition-opacity`}
      >
        <Button
          size="icon"
          className="h-6 w-6 bg-transparent text-white/70 hover:bg-destructive/10 cursor-pointer rounded-full shadow-lg"
          onClick={handleDelete}
        >
          <X className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
