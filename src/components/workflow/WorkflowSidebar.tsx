"use client";

import { useState, useEffect } from "react";

import {
  ClockFading,
  ChevronDown,
  Type,
  ImageIcon,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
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
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import Image from "next/image";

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

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    // Store the node type for touch-based drag
    const touch = event.touches[0];
    const element = event.currentTarget;
    element.dataset.nodeType = type;
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onTouchStart={onTouchStart}
      className="flex items-center justify-center gap-2 px-2 py-4 md:py-6 border border-border rounded-lg cursor-grab active:cursor-grabbing transition-colors bg-card"
    >
      <div className="flex flex-col items-center justify-center gap-2 md:gap-3">
        {icon}
        <h3 className="text-xs">{label}</h3>
      </div>
    </div>
  );
};

export function WorkflowSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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

  // Mobile view
  if (isMobile) {
    return (
      <>
        {/* Mobile Menu Button */}
        <Button
          variant="secondary"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="fixed top-3 right-3 z-50 bg-card shadow-lg"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>

        {/* Mobile Overlay Menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm">
            <div className="fixed right-0 top-0 h-full w-[280px] bg-card border-l border-border shadow-xl overflow-y-auto">
              <div className="p-4 pt-16">
                {/* Logo and Dropdown */}
                <div className="mb-6 flex items-center justify-between">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="flex gap-1 p-1 cursor-pointer items-center">
                        <Image
                          src="/weavy_logo.svg"
                          width={20}
                          height={20}
                          alt="logo"
                        />
                        <ChevronDown className="h-6 w-6" />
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
                </div>

                {/* Quick Access Section */}
                <div className="mb-4">
                  <h2 className="text-lg font-semibold mb-3">Quick Access</h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Drag nodes to the canvas to add them
                  </p>
                </div>

                {/* Node Types Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {nodeTypes.map((nodeType) => (
                    <NodeTypeCard
                      key={nodeType.type}
                      type={nodeType.type}
                      label={nodeType.label}
                      icon={nodeType.icon}
                    />
                  ))}
                </div>

                {/* History Button */}
                <Button
                  variant="outline"
                  className="w-full mt-6 justify-start"
                  onClick={() => {
                    setIsOpen(!isOpen);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <ClockFading className="mr-2 h-4 w-4" />
                  History
                </Button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Desktop view (original)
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
