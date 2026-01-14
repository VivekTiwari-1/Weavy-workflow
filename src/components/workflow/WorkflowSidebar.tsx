"use client";

import { useState } from "react";

import {
  ClockFading,
  ChevronDown,
  Type,
  ImageIcon,
  Sparkles,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

// Menu items.
// const items = [
//   {
//     title: "Home",
//     url: "#",
//     icon: Home,
//   },
//   {
//     title: "Inbox",
//     url: "#",
//     icon: Inbox,
//   },
//   {
//     title: "Calendar",
//     url: "#",
//     icon: Calendar,
//   },
//   {
//     title: "Search",
//     url: "#",
//     icon: Search,
//   },
//   {
//     title: "Settings",
//     url: "#",
//     icon: Settings,
//   },
// ];

interface NodeTypeProps {
  type: "text" | "image" | "llm";
  label: string;
  icon: React.ReactNode;
}

const NodeTypeCard = ({ type, label, icon }: NodeTypeProps) => {
  const onDragStart = (event: React.DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData("application/reactflow", type);
    event.dataTransfer.effectAllowed = "move";
  };
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="flex items-center justify-center gap-2 px-2 py-6 border border-border rounded-lg cursor-grab active:cursor-grabbing transition-colors bg-card"
    >
      <div className="flex flex-col items-center justify-center gap-3">
        {icon}
        <h3 className="text-xs">{label}</h3>
      </div>
    </div>
  );
};

export function WorkflowSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const nodeTypes = [
    {
      type: "text" as const,
      label: "Text",
      icon: <Type className="w-4 h-4" />,
    },
    {
      type: "image" as const,
      label: "Image",
      icon: <ImageIcon className="w-4 h-4" />,
    },
    {
      type: "llm" as const,
      label: "Run Any LLM",
      icon: <Sparkles className="w-4 h-4" />,
    },
  ];

  return (
    <section className="relative">
      <div className="">
        <Sidebar>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="flex gap-1 p-1 cursor-pointer items-center">
                      <Image
                        src="/weavy_logo.svg"
                        width={20}
                        height={20}
                        alt="logo"
                      />
                      <ChevronDown className="h-10 w-10" />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="start">
                    <DropdownMenuItem>Back to file</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem>Create new file</DropdownMenuItem>

                      <DropdownMenuItem>Duplicate file</DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Share file</DropdownMenuItem>

                    <DropdownMenuSeparator />
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        Preferences
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem>
                            User scroll wheel zoom
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            Right-click to open menu
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            Option+drag for node suggestion
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      onClick={() => setIsOpen(!isOpen)}
                    >
                      <ClockFading size={20} />
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </div>
      <div
        className={`absolute z-50 left-14 bg-card border-l-[0.2px] min-h-screen ${
          isOpen ? "w-60" : "w-0"
        } transition-all duration-300 ease-in-out`}
      >
        <div
          className={`p-4 h-full overflow-y-auto ${
            isOpen ? "opacity-100" : "opacity-0"
          } transition-opacity duration-100 ease-out`}
        >
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-1">Quick Access</h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {nodeTypes.map((nodeType) => (
              <NodeTypeCard
                key={nodeType.type}
                type={nodeType.type}
                label={nodeType.label}
                icon={nodeType.icon}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
