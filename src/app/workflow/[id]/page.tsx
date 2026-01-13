"use client";

import { Canvas } from "@/components/workflow/Canvas";
import { WorkflowSidebar } from "@/components/workflow/WorkflowSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { trpc } from "@/utils/trpc";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useWorkflowStore } from "@/store/workflowStore";
import { Loader2 } from "lucide-react";

export default function WorkflowPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: workflow, isLoading } = trpc.workflow.getById.useQuery({ id });
  const { setNodes, setEdges } = useWorkflowStore();

  useEffect(() => {
    if (workflow) {
      setNodes(workflow.nodes as any);
      setEdges(workflow.edges as any);
    }
  }, [workflow, setNodes, setEdges]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <WorkflowSidebar />
        <main className="flex-1">
          <Canvas workflowId={id} />
        </main>
      </div>
    </SidebarProvider>
  );
}
