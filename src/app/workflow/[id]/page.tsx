"use client";

import { Canvas } from "@/components/workflow/Canvas";
import { WorkflowSidebar } from "@/components/workflow/WorkflowSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { trpc } from "@/utils/trpc";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useWorkflowStore } from "@/store/workflowStore";
import { Loader2 } from "lucide-react";
import { set } from "zod";

export default function WorkflowPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: workflow, isLoading } = trpc.workflow.getById.useQuery({ id });
  const { setName, setNodes, setEdges } = useWorkflowStore();

  useEffect(() => {
    if (workflow) {
      setName(workflow.name as string);
      setNodes(workflow.nodes as any);
      setEdges(workflow.edges as any);
    }
  }, [workflow, setNodes, setEdges]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="flex flex-col justify-center items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="text-sm text-gray-500">Please wait...</p>
        </div>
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
