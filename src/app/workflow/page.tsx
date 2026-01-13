"use client";

import { Canvas } from "@/components/workflow/Canvas";
import { WorkflowSidebar } from "@/components/workflow/WorkflowSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function WorkflowPage() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <WorkflowSidebar />
        <main className="flex-1">
          <Canvas />
        </main>
      </div>
    </SidebarProvider>
  );
}
