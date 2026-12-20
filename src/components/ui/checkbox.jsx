"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

export function Checkbox({ className = "", ...props }) {
  return (
    <CheckboxPrimitive.Root className={`ui-checkbox ${className}`} {...props}>
      <CheckboxPrimitive.Indicator className="ui-checkbox-indicator">
        <Check aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
