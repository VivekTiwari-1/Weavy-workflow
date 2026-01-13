"use client";

import { Handle, HandleProps, useHandleConnections } from "@xyflow/react";
import { useState } from "react";

interface CustomHandleProps extends HandleProps {
  label?: string;
  handleColor?: string;
}

export function CustomHandle({
  label,
  handleColor = "#fff",
  ...props
}: CustomHandleProps) {
  const connections = useHandleConnections({ type: props.type, id: props.id });
  const isConnected = connections.length > 0;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle
        {...props}
        style={{
          width: "12px",
          height: "12px",
          border: `2px solid ${handleColor}`,
          background: isConnected ? handleColor : "transparent",
          ...props.style,
        }}
      />
      {isHovered && label && (
        <div
          className={`absolute whitespace-nowrap text-[${handleColor.substring(
            1,
            handleColor.length - 1
          )}] px-2 py-1 rounded text-xs z-50`}
          style={{
            [props.position]: "10px",
            top: "50%",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
}
