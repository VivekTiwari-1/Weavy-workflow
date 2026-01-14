"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/utils/trpc";
import { Plus, Search, Workflow, Loader2, MoreVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { formatDistanceToNow } from "date-fns";

export default function Home() {
  const router = useRouter();
  const { user } = useUser();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState("");

  const { data: workflows, isLoading } = trpc.workflow.getAll.useQuery();

  const createWorkflow = trpc.workflow.create.useMutation({
    onSuccess: (data) => {
      router.push(`/workflow/${data.id}`);
    },
  });

  const deleteWorkflow = trpc.workflow.delete.useMutation({
    onSuccess: () => {
      window.location.reload();
    },
  });

  const handleCreateNew = () => {
    if (!workflowName.trim()) {
      return;
    }
    createWorkflow.mutate({
      name: workflowName,
    });
    setWorkflowName("");
    setIsCreateDialogOpen(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this workflow?")) {
      deleteWorkflow.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="flex">
        {/* Left Sidebar */}
        <aside className="min-h-screen w-64 border-r border-border p-4">
          <div className="flex items-center gap-4 mb-12">
            <UserButton />
            <h1 className="text-sm">{user?.fullName}</h1>
          </div>
          <Button
            size={"sm"}
            className="w-full justify-center bg-yellow-100 hover:bg-yellow-100/80 cursor-pointer mb-4"
            onClick={() => setIsCreateDialogOpen(true)}
            disabled={createWorkflow.isPending}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New File
          </Button>

          <nav className="space-y-1">
            <Button variant="ghost" className="w-full justify-start">
              <Workflow className="w-4 h-4 mr-2" />
              My Files
            </Button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto py-4 px-10">
          <div className="flex items-center justify-between py-8 border-b-[0.4px] border-border">
            <h1 className="text-sm">{user?.fullName}'s Workspace</h1>
            <Button
              size={"sm"}
              onClick={() => setIsCreateDialogOpen(true)}
              disabled={createWorkflow.isPending}
              className="bg-yellow-100 hover:bg-yellow-100/80 cursor-pointer"
            >
              {createWorkflow.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Create New File
                </>
              )}
            </Button>
          </div>

          <div className="max-w-7xl mx-auto py-10">
            {/* My Files Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm">My files</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Search" className="pl-9 w-64" />
                  </div>
                </div>
              </div>

              {/* Workflows Grid */}
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : workflows && workflows.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {workflows.map((workflow) => (
                    <div
                      key={workflow.id}
                      className="cursor-pointer border rounded-lg hover:border-primary transition-colors group"
                      onClick={() => router.push(`/workflow/${workflow.id}`)}
                    >
                      <div className="p-0">
                        <div className="aspect-video rounded-t-lg flex items-center justify-center">
                          <Workflow className="w-12 h-12 text-muted-foreground" />
                        </div>

                        <div className="p-4 bg-background rounded-b-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium truncate mb-1">
                                {workflow.name}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                Last edited{" "}
                                {formatDistanceToNow(
                                  new Date(workflow.updatedAt),
                                  {
                                    addSuffix: true,
                                  }
                                )}
                              </p>
                            </div>

                            <DropdownMenu>
                              <DropdownMenuTrigger
                                asChild
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="opacity-0 group-hover:opacity-100"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>

                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={(e) => handleDelete(workflow.id, e)}
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <Workflow className="w-16 h-16 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No workflows yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first workflow to get started
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      {/* Create Workflow Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Workflow</DialogTitle>
            <DialogDescription>
              Enter a name for your new workflow
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Workflow Name</Label>
              <Input
                id="name"
                placeholder="My Workflow"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleCreateNew();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                setWorkflowName("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateNew}
              disabled={!workflowName.trim() || createWorkflow.isPending}
              className="bg-yellow-100 text-black cursor-pointer"
            >
              {createWorkflow.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
