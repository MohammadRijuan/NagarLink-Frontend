"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, type InputProps } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

type PasswordInputProps = Omit<InputProps, "type">;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        className={cn("pr-20", className)}
        type={isVisible ? "text" : "password"}
      />
      <Button
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        className="absolute right-1 top-1 min-h-9 px-2 text-xs"
        onClick={() => setIsVisible((visible) => !visible)}
        type="button"
        variant="quiet"
      >
        {isVisible ? (
          <EyeOff aria-hidden="true" size={16} />
        ) : (
          <Eye aria-hidden="true" size={16} />
        )}
        {isVisible ? "Hide" : "Show"}
      </Button>
    </div>
  );
}
