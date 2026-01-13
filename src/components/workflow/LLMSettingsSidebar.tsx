"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from '@/components/ui/checkbox';

interface LLMSettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  model: string;
  onModelChange: (model: string) => void;
  temperature?: number;
  onTemperatureChange?: (temp: number) => void;
  thinking?: boolean;
  onThinkingChange?: (thinking: boolean) => void;
}

export function LLMSettingsSidebar({
  isOpen,
  onClose,
  model,
  onModelChange,
  temperature = 0,
  onTemperatureChange,
  thinking = false,
  onThinkingChange,
}: LLMSettingsSidebarProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />

      {/* Sidebar */}
      <div className="fixed right-0 top-0 h-full w-80 bg-card border-l border-border shadow-2xl z-50 overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Any LLM</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 space-y-6">
          {/* Model Selection */}
          <div className="space-y-2">
            <Label>Model Name</Label>
            <Select value={model} onValueChange={onModelChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini-1.5-flash">
                  google/gemini-1.5-flash
                </SelectItem>
                <SelectItem value="gemini-1.5-pro">
                  google/gemini-1.5-pro
                </SelectItem>
                <SelectItem value="gemini-2.0-flash-exp">
                  google/gemini-2.0-flash-001
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Thinking Checkbox */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="thinking"
              checked={thinking}
              onCheckedChange={(checked) => onThinkingChange?.(checked as boolean)}
            />
            <Label htmlFor="thinking" className="text-sm cursor-pointer">
              Thinking
            </Label>
          </div>

          {/* Temperature Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Temperature</Label>
              <span className="text-sm text-muted-foreground">
                {temperature}
              </span>
            </div>
            <Slider
              value={[temperature]}
              onValueChange={(value) => onTemperatureChange?.(value[0])}
              min={0}
              max={2}
              step={0.1}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </>
  );
}
